import path from "node:path";

// Paths are relative to the directory oxlint runs in. A relative import is resolved to that form;
// any other specifier (a package, an alias) is matched as written.
function importTargets(context, specifier) {
	if (!specifier.startsWith(".")) return [specifier];
	const resolved = path.resolve(path.dirname(context.filename), specifier);
	return [specifier, path.relative(context.cwd, resolved)];
}

function matchesAny(file, globs) {
	return globs.some((glob) => path.matchesGlob(file, glob));
}

export default {
	meta: {
		type: "problem",
		docs: { description: "UI primitives are display only: they import no data access or app state." },
		schema: [],
	},
	create(context) {
		const ui = context.settings.kit?.ui;
		if (!ui) return {};
		const file = path.relative(context.cwd, context.filename);
		if (!matchesAny(file, ui.files ?? [])) return {};

		function check(source) {
			if (!source || typeof source.value !== "string") return;
			const targets = importTargets(context, source.value);
			const forbidden = ui.forbiddenImports ?? [];
			if (!targets.some((target) => matchesAny(target, forbidden))) return;
			context.report({
				node: source,
				message: `UI primitive imports \`${source.value}\`, which is data access or app state. Pass the data in from the caller.`,
			});
		}

		return {
			ImportDeclaration: (node) => check(node.source),
			ExportNamedDeclaration: (node) => check(node.source),
			ExportAllDeclaration: (node) => check(node.source),
			ImportExpression: (node) => check(node.source),
		};
	},
};
