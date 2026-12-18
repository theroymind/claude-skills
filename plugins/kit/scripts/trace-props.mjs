import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, relative, resolve } from "node:path";

function analyze(config, changed) {
	if (!existsSync(config)) throw new Error(`Missing config: ${config}`);
	let ts;
	try {
		ts = createRequire(config)("typescript");
	} catch (error) {
		throw new Error(`Cannot load project TypeScript from ${config}: ${error.message}`);
	}
	const root = dirname(config);
	const message = d => ts.flattenDiagnosticMessageText(d.messageText, " ");
	const parsed = ts.getParsedCommandLineOfConfigFile(config, {}, {
		...ts.sys,
		onUnRecoverableConfigFileDiagnostic(d) { throw new Error(message(d)); },
	});
	if (parsed.projectReferences?.length) throw new Error("Unsupported project references. Select one leaf tsconfig.");
	if (parsed.errors.length) throw new Error(parsed.errors.map(message).join("\n"));
	const program = ts.createProgram(parsed.fileNames, parsed.options);
	const errors = program.getOptionsDiagnostics().filter(d => d.category === ts.DiagnosticCategory.Error);
	if (errors.length) throw new Error(errors.map(message).join("\n"));
	const checker = program.getTypeChecker();
	const sources = program.getSourceFiles().filter(file =>
		!file.isDeclarationFile && !program.isSourceFileFromExternalLibrary(file));
	const files = new Set(sources.filter(file => file.fileName.endsWith(".tsx")));
	if (!files.size) throw new Error(`No TSX files in ${config}`);
	const name = file => relative(root, file.fileName);
	const analyzed = [...files].map(name).sort();
	const selected = changed.map(path => relative(root, resolve(root, path)));
	const incomplete = new Set();
	for (const path of selected) {
		if (!analyzed.includes(path)) incomplete.add(`${path} excluded, missing or unsupported`);
	}
	const at = node => {
		const file = node.getSourceFile();
		return name(file) + ":" + (file.getLineAndCharacterOfPosition(node.getStart()).line + 1);
	};
	function symbol(node) {
		const sym = checker.getSymbolAtLocation(node);
		return sym?.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(sym) : sym;
	}
	function walk(node, visit) {
		if (visit(node) === false) return;
		ts.forEachChild(node, child => walk(child, visit));
	}

	// Index definitions before inspecting calls, including calls through import aliases.
	const components = new Map();
	for (const file of sources) {
		for (const stmt of file.statements) {
			if (stmt.moduleSpecifier && !symbol(stmt.moduleSpecifier)) {
				incomplete.add(`${at(stmt)} unresolved ${stmt.moduleSpecifier.getText()}`);
			}
		}
		if (!files.has(file)) continue;
		for (const d of program.getSyntacticDiagnostics(file)) incomplete.add(`${name(file)} ${message(d)}`);
		walk(file, node => {
			const fn = ts.isVariableDeclaration(node) ? node.initializer : node;
			if (!fn || !(ts.isFunctionDeclaration(fn) || ts.isArrowFunction(fn) || ts.isFunctionExpression(fn))) return;
			if (!fn.body || !node.name || !ts.isIdentifier(node.name) || !/^[A-Z]/.test(node.name.text)) return;
			const id = symbol(node.name);
			if (!id || components.has(id)) return;
			const component = { fn, name: node.name.text, inputs: new Map() };
			components.set(id, component);
			if (ts.isFunctionExpression(fn) && fn.name) components.set(symbol(fn.name), component);
		});
	}

	const inputs = [];
	function input(component, prop) {
		if (!component.inputs.has(prop)) {
			const binding = { component, prop, reads: [], possibleReads: [], edges: [], parents: [], incoming: false };
			component.inputs.set(prop, binding);
			inputs.push(binding);
		}
		return component.inputs.get(prop);
	}

	const starts = [];
	const limit = 8192;
	let spreadBudget = limit;
	function expand(node) {
		if (--spreadBudget === -1) incomplete.add(`${at(node)} spread expansion truncated at ${limit}`);
		return spreadBudget >= 0;
	}
	for (const component of new Set(components.values())) scan(component);

	// Forward only observed names. Iteration includes inputs introduced by earlier spreads.
	for (const source of inputs) {
		for (const forward of source.component.forwards) {
			if (!expand(source.component.fn)) break;
			forward(source);
		}
	}

	function scan(component) {
		const { fn } = component;
		const param = fn.parameters[0]?.name;
		const bindings = new Map();
		const transfers = new Set();
		component.forwards = [];
		const bags = new Set();
		const excluded = new Set(["key"]);
		if (param && ts.isIdentifier(param)) bags.add(symbol(param));
		if (param && ts.isObjectBindingPattern(param)) {
			for (const part of param.elements) {
				if (part.dotDotDotToken) {
					if (!excluded.has(undefined)) bags.add(symbol(part.name));
					continue;
				}
				const prop = (part.propertyName ?? part.name).text;
				if (prop === "key") continue;
				excluded.add(prop);
				if (!prop || !ts.isIdentifier(part.name)) incomplete.add(`${at(part)} unsupported binding`);
				else bindings.set(symbol(part.name), input(component, prop));
			}
		}
		function origin(expr) {
			if (ts.isIdentifier(expr)) {
				const id = ts.isShorthandPropertyAssignment(expr.parent)
					? checker.getShorthandAssignmentValueSymbol(expr.parent) : symbol(expr);
				return bindings.get(id);
			}
			if (ts.isPropertyAccessExpression(expr) && ts.isIdentifier(expr.expression)
				&& bags.has(symbol(expr.expression)) && !excluded.has(expr.name.text)) return input(component, expr.name.text);
		}

		const constants = new Map();
		const mutated = new Set();
		// A component has one props object (or its rest). Only the last copy of
		// that object, last named write and last unknown spread can win a key.
		function collectWrites(attrs) {
			const writes = new Map();
			let order = 0;
			let bag, unknown;
			function dynamic(node, reason = "unsupported spread") {
				unknown = { node, order: ++order };
				incomplete.add(`${at(node)} ${reason}`);
			}
			function write(node, prop, expr) {
				if (prop === "key") return;
				const source = expr && origin(expr);
				if (source) transfers.add(expr);
				writes.set(prop, { node, source, order: ++order });
			}
			const active = new Set();
			function spread(node, expr) {
				if (!expand(node)) return dynamic(node);
				if (active.has(expr)) return dynamic(node, "recursive spread");
				if (active.size >= 64) return dynamic(node, "spread expansion truncated at depth 64");
				active.add(expr);
				if (ts.isParenthesizedExpression(expr) || ts.isAsExpression(expr) || ts.isSatisfiesExpression?.(expr)) {
					spread(node, expr.expression);
				} else if (ts.isIdentifier(expr) && mutated.has(symbol(expr))) {
					dynamic(node, "mutated spread");
				} else if (ts.isIdentifier(expr) && bags.has(symbol(expr))) {
					bag = { node, order: ++order };
				} else if (ts.isIdentifier(expr) && constants.has(symbol(expr))) {
					spread(node, constants.get(symbol(expr)));
				} else if (ts.isObjectLiteralExpression(expr)) {
					for (const member of expr.properties) {
						if (!expand(node)) {
							dynamic(node);
							break;
						}
						if (ts.isSpreadAssignment(member)) spread(node, member.expression);
						else if (ts.isShorthandPropertyAssignment(member)) write(node, member.name.text, member.name);
						else if (member.name?.text !== undefined) write(node, member.name.text, member.initializer);
						else dynamic(member);
					}
				} else dynamic(node);
				active.delete(expr);
			}
			for (const attr of attrs.properties) {
				if (ts.isJsxSpreadAttribute(attr)) spread(attr, attr.expression);
				else write(attr, attr.name.getText(), attr.initializer?.expression);
			}

			return { writes, bag, unknown };
		}

		function recordAttributes(attrs) {
			const tag = attrs.parent.tagName;
			const native = ts.isIdentifier(tag) && /^[a-z]/.test(tag.text);
			const target = native ? undefined : components.get(symbol(tag));
			const { writes, bag, unknown } = collectWrites(attrs);
			function connect(prop, { node, order, source }, override) {
				const later = unknown?.order > order ? unknown : override;
				const possible = later && `${at(later.node)} spread may override ${prop}`;
				if (native) {
					if (!source) return;
					const read = at(node) + " " + prop;
					if (possible) source.possibleReads.push({ read, reason: possible });
					else source.reads.push(read);
					return;
				}
				const edge = { node, to: (target?.name ?? tag.getText()) + "." + prop, possible };
				if (target) {
					edge.dest = input(target, prop);
					edge.dest.incoming = true;
				} else incomplete.add(`${at(tag)} unresolved or unsupported ${tag.getText()}`);
				if (source) {
					source.edges.push(edge);
					if (target) edge.dest.parents.push(source);
				} else if (target) starts.push(edge);
			}
			for (const [prop, value] of writes) {
				const later = bag?.order > value.order && !excluded.has(prop);
				if (later && value.source?.prop === prop) continue;
				connect(prop, value, later ? bag : undefined);
			}
			if (bag) component.forwards.push(source => {
				const { prop } = source;
				if (excluded.has(prop) || writes.get(prop)?.order > bag.order) return;
				connect(prop, { ...bag, source });
			});
		}

		// Nested callbacks can capture inputs. Nested components get their own scan.
		function walkBody(visit) {
			walk(fn.body, node => {
				if ((ts.isFunctionDeclaration(node) || ts.isVariableDeclaration(node))
					&& node.name && components.has(symbol(node.name))) return false;
				visit(node);
			});
		}

		// A callback can capture a const declared later. Propagate aliases in binding order.
		const aliases = new Map();
		walkBody(node => {
			let target;
			if (ts.isBinaryExpression(node) && node.operatorToken.kind >= ts.SyntaxKind.FirstAssignment
				&& node.operatorToken.kind <= ts.SyntaxKind.LastAssignment) target = node.left;
			if (ts.isDeleteExpression(node)) target = node.expression;
			if (ts.isPostfixUnaryExpression(node) || (ts.isPrefixUnaryExpression(node)
				&& [ts.SyntaxKind.PlusPlusToken, ts.SyntaxKind.MinusMinusToken].includes(node.operator))) target = node.operand;
			if (target && (ts.isPropertyAccessExpression(target) || ts.isElementAccessExpression(target))
				&& ts.isIdentifier(target.expression)) mutated.add(symbol(target.expression));
			if (!ts.isVariableDeclaration(node) || !node.initializer || !ts.isIdentifier(node.name)
				|| !(node.parent.flags & ts.NodeFlags.Const)) return;
			const expr = node.initializer;
			constants.set(symbol(node.name), expr);
			if (ts.isIdentifier(expr)) {
				const id = symbol(expr);
				if (!aliases.has(id)) aliases.set(id, []);
				aliases.get(id).push(node);
			}
		});
		// A direct write through any simple alias invalidates the whole object across this component.
		for (const id of mutated) {
			const expr = constants.get(id);
			if (expr && ts.isIdentifier(expr)) mutated.add(symbol(expr));
			for (const alias of aliases.get(id) ?? []) mutated.add(symbol(alias.name));
		}
		for (const id of bags) {
			for (const alias of aliases.get(id) ?? []) bags.add(symbol(alias.name));
		}
		for (const [id, expr] of constants) {
			if (ts.isIdentifier(expr)) continue;
			const source = origin(expr);
			if (source) {
				bindings.set(id, source);
				transfers.add(expr);
			}
		}
		// Map iteration includes newly bound aliases.
		for (const [id, source] of bindings) {
			for (const alias of aliases.get(id) ?? []) {
				bindings.set(symbol(alias.name), source);
				transfers.add(alias.initializer);
			}
		}

		walkBody(node => {
			if (ts.isJsxAttributes(node)) recordAttributes(node);
		});
		walkBody(node => {
			if (!transfers.has(node) && (ts.isIdentifier(node) || ts.isPropertyAccessExpression(node))) {
				const source = origin(node);
				if (source && node.parent.name !== node) {
					let parent = node.parent;
					while (parent !== fn && !ts.isJsxAttribute(parent)) parent = parent.parent;
					source.reads.push(at(node) + (parent === fn ? "" : " " + parent.name.getText()));
				}
			}
		});
	}

	// Before touching a selected file, follow only inputs that can reach one.
	const matches = node => selected.includes(name(node.getSourceFile()));
	const upstream = new Set(selected.length ? inputs.filter(source => matches(source.component.fn)) : []);
	for (const source of upstream) {
		for (const parent of source.parents) upstream.add(parent);
	}

	const paths = [];
	// Charge for each copied prefix, even if it never produces a path.
	let remaining = limit;

	const reached = new Set();
	function follow(edge, path, seen, touches, readCount = 0, possible = edge.possible) {
		const { node, to, dest } = edge;
		if (remaining < 0) return;
		const relevant = !selected.length || touches || matches(node) || (dest && matches(dest.component.fn));
		if (!relevant && !upstream.has(dest)) return;
		if (dest) readCount += dest.reads.length + dest.possibleReads.length;
		remaining -= path.length + 1 + readCount;
		if (remaining < 0) {
			incomplete.add(`Traversal truncated at ${at(node)} (budget of ${limit} steps and reads)`);
			return;
		}
		const column = node.getSourceFile().getLineAndCharacterOfPosition(node.getStart()).character + 1;
		const step = { at: at(node), column, to, reads: dest?.reads ?? [] };
		if (possible) {
			step.possible = possible;
			step.reads = [];
		}
		if (dest && (dest.possibleReads.length || (possible && dest.reads.length))) {
			step.possibleReads = [...dest.possibleReads];
			if (possible) for (const read of dest.reads) step.possibleReads.push({ read, reason: possible });
		}
		const next = [...path, step];
		if (dest) reached.add(dest);
		const cycle = dest && seen.has(dest);
		if (cycle) incomplete.add(`${at(node)} cycle at ${to}`);
		if (cycle || !dest?.edges.length) {
			if (!relevant) return;
			if (next.length < 2) return;
			if (!cycle && !step.reads.length && !step.possibleReads) {
				step.unknown = dest ? at(dest.component.fn) + " no observed read" : "unresolved component";
				incomplete.add(`${to} ${step.unknown}`);
			}
			paths.push(next);
			return;
		}
		seen.add(dest);
		for (const child of dest.edges) {
			if (remaining < 0) break;
			follow(child, next, seen, relevant, readCount, possible ?? child.possible);
		}
		seen.delete(dest);
	}
	function fromInput(source) {
		const { component, prop } = source;
		follow({ node: component.fn, to: component.name + "." + prop, dest: source }, [], new Set());
	}
	for (const edge of starts) follow(edge, [], new Set());
	for (const source of inputs) if (!source.incoming && source.edges.length) fromInput(source);
	// A closed cycle may have no external caller.
	for (const source of inputs) if (!reached.has(source) && source.edges.length) fromInput(source);
	return {
		check: "forwarded-props", config, typescript: ts.version, analyzed,
		exclude: parsed.raw.exclude ?? [],
		ignored: sources.filter(file => !files.has(file)).map(name).sort(),
		incomplete: [...incomplete].sort(), paths,
		question: "Could the owner place this control directly, or does it belong to a shared interaction?",
	};
}

try {
	const [config, ...changed] = process.argv.slice(2);
	if (!config) throw new Error("Usage: node trace-props.mjs tsconfig.json [changed.tsx ...]");
	console.log(JSON.stringify(analyze(resolve(config), changed), null, 2));
} catch (error) {
	console.error(error.message);
	process.exitCode = 1;
}
