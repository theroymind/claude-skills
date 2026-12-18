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
	const column = node => node.getSourceFile().getLineAndCharacterOfPosition(node.getStart()).character + 1;
	const location = node => ({ at: at(node), column: column(node) });
	function excerpt(node) {
		const text = node.getText().replace(/\s+/g, " ");
		return text.length > 96 ? text.slice(0, 95) + "…" : text;
	}
	// Lexical context only. The left operand isn't guarded by its own result.
	function guards(node, fn) {
		const result = [];
		while (node !== fn) {
			const parent = node.parent;
			if (ts.isConditionalExpression(parent) && node !== parent.condition) {
				const test = parent.condition;
				result.push({ ...location(test), text: excerpt(test), when: node === parent.whenTrue ? "truthy" : "falsy" });
			}
			if (ts.isBinaryExpression(parent) && node === parent.right) {
				const when = { "&&": "truthy", "||": "falsy", "??": "nullish" }[parent.operatorToken.getText()];
				if (when) result.push({ ...location(parent.left), text: excerpt(parent.left), when });
			}
			node = parent;
		}
		return result.reverse();
	}
	function expression(node) {
		while (ts.isPropertyAccessExpression(node.parent) || ts.isCallExpression(node.parent)
			|| ts.isElementAccessExpression(node.parent) || ts.isPrefixUnaryExpression(node.parent)
			|| (ts.isBinaryExpression(node.parent) && !["&&", "||", "??"].includes(node.parent.operatorToken.getText()))) {
			if (node.parent.getWidth() > 96) break;
			node = node.parent;
		}
		return excerpt(node);
	}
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
			const binding = { component, prop, reads: [], possibleReads: [], uses: [], edges: [], parents: [], incoming: false };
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

	function transparent(expr) {
		return ts.isParenthesizedExpression(expr) || ts.isAsExpression(expr) || ts.isSatisfiesExpression?.(expr);
	}
	function unwrap(expr) {
		while (transparent(expr)) expr = expr.expression;
		return expr;
	}
	function emitsChild(child) {
		if (ts.isJsxExpression(child)) return !!child.expression;
		// JSX preserves inline spaces but drops indentation on otherwise blank lines.
		return !ts.isJsxText(child) || !/[\r\n]/.test(child.text) || /[^ \t\r\n]/.test(child.text);
	}
	function scan(component) {
		const { fn } = component;
		const param = fn.parameters[0]?.name;
		const bindings = new Map();
		const transfers = new Set();
		const attributes = new Map();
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
				else {
					const source = input(component, prop);
					if (part.initializer) source.defaultReason = `${at(part)} default may replace ${prop}`;
					bindings.set(symbol(part.name), source);
				}
			}
		}
		function origin(expr) {
			if (ts.isIdentifier(expr)) {
				const id = ts.isShorthandPropertyAssignment(expr.parent)
					? checker.getShorthandAssignmentValueSymbol(expr.parent) : symbol(expr);
				return bindings.get(id);
			}
			if (ts.isPropertyAccessExpression(expr) && ts.isIdentifier(expr.expression)
				&& bags.has(symbol(expr.expression)) && !excluded.has(expr.name.text)) {
				if (mutated.has(symbol(expr.expression))) {
					incomplete.add(`${at(expr)} mutated props`);
					return;
				}
				return input(component, expr.name.text);
			}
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
				// Recognizing the props object needs no expansion. Deferred keys still pay per input.
				if (ts.isIdentifier(expr) && bags.has(symbol(expr)) && !mutated.has(symbol(expr))) {
					bag = { node, order: ++order };
					return;
				}
				if (!expand(node)) return dynamic(node);
				if (active.has(expr)) return dynamic(node, "recursive spread");
				if (active.size >= 64) return dynamic(node, "spread expansion truncated at depth 64");
				active.add(expr);
				if (transparent(expr)) {
					spread(node, expr.expression);
				} else if (ts.isIdentifier(expr) && mutated.has(symbol(expr))) {
					dynamic(node, "mutated spread");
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
						else if (member.name && ts.isComputedPropertyName(member.name)
							&& (ts.isStringLiteralLike(member.name.expression) || ts.isNumericLiteral(member.name.expression))) {
							write(node, member.name.expression.text, member.initializer);
						}
						else dynamic(member);
					}
				} else dynamic(node);
				active.delete(expr);
			}
			for (const attr of attrs.properties) {
				if (ts.isJsxSpreadAttribute(attr)) spread(attr, attr.expression);
				else if (attr.name.getText() === "key") attributes.set(attr, { target: attrs.parent.tagName.getText() + ".key" });
				else write(attr, attr.name.getText(), attr.initializer?.expression);
			}

			const opening = attrs.parent;
			if (ts.isJsxOpeningElement(opening) && opening.parent.children.some(emitsChild)) {
				write(opening, "children");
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
				if (ts.isJsxAttribute(node)) attributes.set(node, { target: tag.getText() + "." + prop, possible });
				if (native) {
					if (source) read(source, node, tag.text + "." + prop, possible);
					return;
				}
				const edge = { node, attrs, caller: component, to: (target?.name ?? tag.getText()) + "." + prop, possible };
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
				// Emitted children block earlier writes without introducing a synthetic attribute site.
				if (value.node === attrs.parent) continue;
				const later = bag?.order > value.order && !excluded.has(prop);
				if (later && value.source?.prop === prop) {
					// The bag repeats a known value. Keep its site even if deferred expansion runs out.
					connect(prop, { ...bag, source: value.source });
				} else connect(prop, value, later ? bag : undefined);
			}
			if (bag) component.forwards.push(source => {
				const { prop } = source;
				const write = writes.get(prop);
				if (excluded.has(prop) || write?.order > bag.order || write?.source === source) return;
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
			if (target) {
				target = unwrap(target);
				if (node.operatorToken?.kind === ts.SyntaxKind.EqualsToken) transfers.add(target);
				if (ts.isPropertyAccessExpression(target) || ts.isElementAccessExpression(target)) target = unwrap(target.expression);
				if (ts.isIdentifier(target)) mutated.add(symbol(target));
			}
			if (!ts.isVariableDeclaration(node) || !node.initializer || !ts.isIdentifier(node.name)
				|| !(node.parent.flags & ts.NodeFlags.Const)) return;
			const expr = unwrap(node.initializer);
			constants.set(symbol(node.name), node.initializer);
			if (ts.isIdentifier(expr)) {
				const id = symbol(expr);
				if (!aliases.has(id)) aliases.set(id, []);
				aliases.get(id).push(node);
			}
		});
		// A direct write through any simple alias invalidates the whole object across this component.
		for (const id of mutated) {
			if (bindings.delete(id)) incomplete.add(`${at(fn)} mutated binding ${id.name}`);
			if (constants.has(id)) {
				const expr = unwrap(constants.get(id));
				if (ts.isIdentifier(expr)) mutated.add(symbol(expr));
			}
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
				transfers.add(unwrap(alias.initializer));
			}
		}

		function read(source, node, target, possible) {
			const label = at(node) + (target ? " " + target.split(".").at(-1) : "");
			source.uses.push({ node, target, possible });
			if (possible) source.possibleReads.push({ read: label, reason: possible });
			else source.reads.push(label);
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
					const attr = attributes.get(parent);
					read(source, node, attr?.target, attr?.possible);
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
		possible ??= dest?.defaultReason;
		if (remaining < 0) return;
		const relevant = !selected.length || touches || matches(node) || (dest && matches(dest.component.fn));
		if (!relevant && !upstream.has(dest)) return;
		if (dest) readCount += dest.reads.length + dest.possibleReads.length;
		remaining -= path.length + 1 + readCount;
		if (remaining < 0) {
			incomplete.add(`Traversal truncated at ${at(node)} (budget of ${limit} steps and reads)`);
			return;
		}
		const step = { ...location(node), to, reads: dest?.reads ?? [], edge };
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
		if (cycle) {
			step.unknown = "cycle";
			incomplete.add(`${at(node)} cycle at ${to}`);
		}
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

	// Prefix steps are shared. Intern only evidence retained by the filter and budget.
	const sites = [];
	const bindings = [];
	const siteIds = new Map();
	for (const path of paths) for (const step of path) {
		if (!step.edge) continue;
		const { attrs, caller, dest } = step.edge;
		delete step.edge;
		if (attrs && !siteIds.has(attrs)) {
			siteIds.set(attrs, sites.length);
			sites.push({
				...location(attrs.parent), caller: caller.name, declaration: location(caller.fn),
				guards: guards(attrs, caller.fn),
				args: attrs.properties.map(arg => ({
					...location(arg), text: excerpt(arg), name: arg.name?.getText(),
					literal: ts.isJsxAttribute(arg) && (!arg.initializer || ts.isStringLiteral(arg.initializer)),
				})),
			});
		}
		if (attrs) step.site = siteIds.get(attrs);
		if (!dest) continue;
		if (dest.id === undefined) {
			const { fn } = dest.component;
			dest.id = bindings.length;
			bindings.push({
				...location(fn), to: step.to,
				uses: dest.uses.map(({ node, target, possible }) => ({
					...location(node), target, possible, text: expression(node), guards: guards(node, fn),
				})),
			});
		}
		step.binding = dest.id;
	}
	return {
		check: "forwarded-props", config, typescript: ts.version, analyzed,
		exclude: parsed.raw.exclude ?? [],
		ignored: sources.filter(file => !files.has(file)).map(name).sort(),
		incomplete: [...incomplete].sort(), paths, sites, bindings,
		question: "Could the owner place this control directly, or does it belong to a shared interaction?",
	};
}

function review({ incomplete, paths, sites, bindings }) {
	const groups = new Map();
	for (const path of paths) {
		const key = JSON.stringify(path.map(step => [
			step.binding ?? [step.to, step.site], Boolean(step.possible), step.unknown,
		]));
		if (!groups.has(key)) groups.set(key, []);
		groups.get(key).push(path);
	}
	const lines = [`Paths ${paths.length} · Groups ${groups.size} · Source evidence only. Guards do not prove reachability.`];
	if (incomplete.length) {
		lines.unshift(`Coverage incomplete (${incomplete.length} project diagnostics)`);
		lines.push(...incomplete.filter(issue => /truncated|excluded, missing or unsupported/.test(issue)));
	}
	lines.push("Omit --review for JSON with every path, site, binding and diagnostic.");
	if (!paths.length) return lines.join("\n");
	const where = item => item.at + ":" + item.column;
	const context = item => item.guards.map(g => ` [${g.when} ${g.text} @ ${where(g)}]`).join("");
	const usesOf = step => bindings[step.binding]?.uses ?? [];
	const conditions = item => item?.guards.map(g => [g.text, g.when]);
	const guardsOf = path => JSON.stringify(path.map(step => conditions(sites[step.site])));
	function sampleUses(uses) {
		if (uses.length <= 4) return uses;
		const variants = new Map();
		for (const use of uses) {
			const key = JSON.stringify([Boolean(use.possible), conditions(use)]);
			if (!variants.has(key)) variants.set(key, use);
			if (variants.size === 4) break;
		}
		return [...new Set([...variants.values(), ...uses.slice(0, 4)])].slice(0, 4);
	}
	const consumers = new Map();
	for (const [path] of groups.values()) {
		const last = path.at(-1);
		const uses = usesOf(last);
		const use = uses.find(item => item.target) ?? uses[0];
		const status = last.unknown ? "unresolved" : last.possible || use?.possible ? "possible" : "confirmed";
		const place = (use ?? last).at.split("/").at(-1);
		const summary = last.unknown ?? use?.target ?? use?.text;
		const line = `${last.to} · ${status} · ${place} ${summary}${uses.length > 1 ? " +" + (uses.length - 1) : ""}`;
		const key = last.binding === undefined ? path : [last.binding, line].join(":");
		if (!consumers.has(key)) consumers.set(key, { line, count: 0 });
		consumers.get(key).count++;
	}
	lines.push("", "Consumers (one sample use each)");
	for (const { line, count } of consumers.values()) lines.push(count > 1 ? line + " · " + count + " routes" : line);
	lines.push("", "Details");
	function transfer(step) {
		const site = sites[step.site];
		if (!site) return step.to + " @ " + where(step);
		// Sibling arguments give context only, never infer a guard's value.
		const names = new Set(usesOf(step).flatMap(use => use.guards.flatMap(g => g.text.match(/[\w$]+/g) ?? [])));
		const siblings = site.args.filter(arg => arg.literal || names.has(arg.name)).slice(0, 4);
		const args = site.args.filter(arg => where(arg) === where(step) || siblings.includes(arg));
		const reason = step.possible ? " (possible, " + step.possible + ")" : "";
		return `${site.caller} @ ${where(step)} ${args.map(arg => arg.text).join(" ")}${context(site)}${reason}`;
	}
	for (const variants of groups.values()) {
		const [path] = variants;
		const last = path.at(-1);
		const status = last.unknown ? "unresolved, " + last.unknown : last.possible ? "possible" : "confirmed transfer";
		lines.push("", `${last.to} (${status})`);
		for (const step of path.toReversed()) {
			const uses = usesOf(step);
			for (const use of sampleUses(uses)) {
				const reason = use.possible ?? step.possible;
				const label = reason ? "possible, " + reason : "confirmed";
				const text = use.target ? use.target + " " + use.text : use.text;
				lines.push(`  ${step.to} ${label} @ ${where(use)} ${text}${context(use)}`);
			}
			if (uses.length > 4) lines.push(`  +${uses.length - 4} uses in JSON`);
		}
		lines.push(`  ${variants.length} × ${path.map(step => step.to).join(" → ")}`);
		for (const step of path) lines.push("    " + transfer(step));
		if (variants.length > 1) {
			const first = guardsOf(path);
			const guarded = variants.find(other => guardsOf(other) !== first);
			lines.push(guarded ? "  Render guards vary. Example differences" : "  Another path differs at");
			for (const [i, step] of (guarded ?? variants[1]).entries()) {
				if (step.site !== path[i].site || where(step) !== where(path[i])) lines.push("    " + transfer(step));
			}
		}
		if (variants.length > 2) lines.push(`  +${variants.length - 2} paths in JSON`);
	}
	return lines.join("\n");
}

try {
	const args = process.argv.slice(2);
	const human = args[0] === "--review";
	if (human) args.shift();
	const [config, ...changed] = args;
	if (!config) throw new Error("Usage: node trace-props.mjs [--review] tsconfig.json [changed.tsx ...]");
	const report = analyze(resolve(config), changed);
	console.log(human ? review(report) : JSON.stringify(report, null, 2));
} catch (error) {
	console.error(error.message);
	process.exitCode = 1;
}
