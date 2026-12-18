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
		visit(node);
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
			if (id) components.set(id, { fn, name: node.name.text, inputs: new Map() });
		});
	}

	const inputs = [];
	function input(component, prop) {
		if (!component.inputs.has(prop)) {
			const binding = { component, prop, reads: [], edges: [], incoming: false };
			component.inputs.set(prop, binding);
			inputs.push(binding);
		}
		return component.inputs.get(prop);
	}

	const starts = [];
	for (const component of components.values()) scan(component);

	function scan(component) {
		const { fn } = component;
		const param = fn.parameters[0]?.name;
		const bindings = new Map();
		const transfers = new Set();
		const props = param && ts.isIdentifier(param) ? symbol(param) : undefined;
		if (param && ts.isObjectBindingPattern(param)) {
			for (const part of param.elements) {
				if (part.dotDotDotToken || !ts.isIdentifier(part.name)) continue;
				bindings.set(symbol(part.name), input(component, (part.propertyName ?? part.name).text));
			}
		}
		function origin(expr) {
			if (ts.isIdentifier(expr)) return bindings.get(symbol(expr));
			if (props && ts.isPropertyAccessExpression(expr) && ts.isIdentifier(expr.expression)
				&& symbol(expr.expression) === props) return input(component, expr.name.text);
		}
		function recordAttribute(node) {
			const tag = node.parent.parent.tagName;
			if (ts.isIdentifier(tag) && /^[a-z]/.test(tag.text)) return;
			const target = components.get(symbol(tag));
			const prop = node.name.getText();
			const expr = node.initializer?.expression;
			const source = expr && origin(expr);
			const edge = { node, to: (target?.name ?? tag.getText()) + "." + prop };
			if (target) {
				edge.dest = input(target, prop);
				edge.dest.incoming = true;
			} else incomplete.add(`${at(tag)} unresolved or unsupported ${tag.getText()}`);
			if (source) {
				source.edges.push(edge);
				transfers.add(expr);
			} else if (target) starts.push(edge);
		}

		// Nested callbacks can capture inputs. Nested components get their own scan.
		function visit(node) {
			if (node !== fn.body && (ts.isFunctionDeclaration(node) || ts.isVariableDeclaration(node))
				&& node.name && components.has(symbol(node.name))) return;
			if (ts.isVariableDeclaration(node) && node.initializer && ts.isIdentifier(node.name)
				&& node.parent.flags & ts.NodeFlags.Const) {
				const source = origin(node.initializer);
				if (source) {
					bindings.set(symbol(node.name), source);
					transfers.add(node.initializer);
				}
			}
			if (ts.isJsxSpreadAttribute(node)) {
				component.spread = true;
				incomplete.add(`${at(node)} unsupported spread`);
			}
			if (ts.isJsxAttribute(node) && node.name.text !== "key") recordAttribute(node);
			if (!transfers.has(node) && (ts.isIdentifier(node) || ts.isPropertyAccessExpression(node))) {
				const source = origin(node);
				if (source && node.parent.name !== node) {
					let parent = node.parent;
					while (parent !== fn && !ts.isJsxAttribute(parent)) parent = parent.parent;
					source.reads.push(at(node) + (parent === fn ? "" : " " + parent.name.getText()));
				}
			}
			ts.forEachChild(node, visit);
		}
		visit(fn.body);
	}

	const paths = [];
	const reached = new Set();
	function follow(edge, path, seen, touches) {
		const { node, to, dest } = edge;
		const column = node.getSourceFile().getLineAndCharacterOfPosition(node.getStart()).character + 1;
		const step = { at: at(node), column, to, reads: dest?.reads ?? [] };
		const next = [...path, step];
		const relevant = touches || selected.includes(name(node.getSourceFile()))
			|| (dest && selected.includes(name(dest.component.fn.getSourceFile())));
		if (dest) reached.add(dest);
		const cycle = dest && seen.has(dest);
		if (cycle) incomplete.add(`${at(node)} cycle at ${to}`);
		if (cycle || !dest?.edges.length) {
			if (selected.length && !relevant) return;
			if (next.length < 2 && !(dest?.component.spread && !step.reads.length)) return;
			if (!cycle && !step.reads.length) {
				step.unknown = dest ? at(dest.component.fn) + " no observed read" : "unresolved component";
				incomplete.add(`${to} ${step.unknown}`);
			}
			paths.push(next);
			return;
		}
		seen.add(dest);
		for (const child of dest.edges) follow(child, next, seen, relevant);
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
