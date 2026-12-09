import { isAllowed, isComponentFile, propName, propType } from "./props.mjs";

const TEXT_PROPS = new Set(["title", "label", "description", "heading", "subtitle", "caption", "hint", "helperText", "emptyText"]);

export default {
	meta: {
		type: "suggestion",
		docs: { description: "Copy goes in as children of a part the caller places, not as a string prop." },
		schema: [],
	},
	create(context) {
		if (!isComponentFile(context)) return {};
		return {
			TSPropertySignature(member) {
				const name = propName(member);
				if (!TEXT_PROPS.has(name) || isAllowed(context, name)) return;
				if (propType(member)?.type !== "TSStringKeyword") return;
				context.report({
					node: member,
					message: `\`${name}\` is copy passed as a prop. The caller writes it as children, or as a native attribute such as aria-label.`,
				});
			},
		};
	},
};
