import path from "node:path";

const HEX = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

function isThemeFile(context) {
	const themeFiles = context.settings.kit?.themeFiles ?? [];
	const file = path.relative(context.cwd, context.filename);
	return themeFiles.some((glob) => path.matchesGlob(file, glob));
}

export default {
	meta: {
		type: "suggestion",
		docs: { description: "Colours come from theme tokens, not hex literals." },
		schema: [],
	},
	create(context) {
		if (isThemeFile(context)) return {};
		return {
			Literal(node) {
				if (typeof node.value !== "string" || !HEX.test(node.value)) return;
				context.report({ node, message: `Raw colour \`${node.value}\`. Use a theme token.` });
			},
		};
	},
};
