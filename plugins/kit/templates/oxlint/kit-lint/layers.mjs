import path from "node:path";

// Layers are listed top first. Paths are relative to the directory oxlint runs in.
// A relative import is resolved to that form. An alias is expanded through `settings.kit.aliases`.
// Anything else is a package, which no layer owns.
function importTarget(context, specifier, aliases) {
	if (specifier.startsWith(".")) {
		return path.relative(context.cwd, path.resolve(path.dirname(context.filename), specifier));
	}
	const alias = Object.keys(aliases).find((prefix) => specifier.startsWith(prefix));
	return alias ? path.normalize(aliases[alias] + specifier.slice(alias.length)) : null;
}

function layerOf(file, layers) {
	return layers.findIndex((layer) => path.matchesGlob(file, layer.files));
}

// The folder directly under a layer's root: `src/pages/results/Row.tsx` is in slice `results`.
function sliceOf(file, layer) {
	const root = layer.files.slice(0, layer.files.indexOf("*"));
	return file.slice(root.length).split(path.sep)[0];
}

export default {
	meta: {
		type: "problem",
		docs: { description: "A file imports from its own layer or a layer below, and never from a sibling slice of an isolated layer." },
		schema: [],
	},
	create(context) {
		const layers = context.settings.kit?.layers ?? [];
		const aliases = context.settings.kit?.aliases ?? {};
		const file = path.relative(context.cwd, context.filename);
		const own = layerOf(file, layers);
		if (own === -1) return {};

		function check(source) {
			if (!source || typeof source.value !== "string") return;
			const target = importTarget(context, source.value, aliases);
			if (target === null) return;
			const other = layerOf(target, layers);
			if (other === -1) return;
			if (other < own) {
				context.report({
					node: source,
					message: `\`${layers[own].name}\` imports \`${source.value}\` from \`${layers[other].name}\`, a layer above it. Move what is shared down, or pass it in from the caller.`,
				});
				return;
			}
			if (other === own && layers[own].isolated && sliceOf(file, layers[own]) !== sliceOf(target, layers[own])) {
				context.report({
					node: source,
					message: `\`${source.value}\` is in another slice of \`${layers[own].name}\`. Move what both use to a layer below.`,
				});
			}
		}

		return {
			ImportDeclaration: (node) => check(node.source),
			ExportNamedDeclaration: (node) => check(node.source),
			ExportAllDeclaration: (node) => check(node.source),
			ImportExpression: (node) => check(node.source),
		};
	},
};
