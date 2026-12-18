import { componentProps } from "./props.mjs";

const TEXT_PROPS = new Set(["title", "label", "description", "heading", "subtitle", "caption", "hint", "helperText", "emptyText"]);

export default {
	meta: {
		type: "suggestion",
		docs: { description: "Copy goes in as children of a part the caller places, not as a string prop." },
		schema: [],
	},
	create(context) {
		return componentProps(context, (member, name, type) => {
			if (!TEXT_PROPS.has(name)) return;
			if (type?.type !== "TSStringKeyword") return;
			context.report({
				node: member,
				message: `\`${name}\` is copy passed as a prop. The caller writes it as children, or as a native attribute such as aria-label.`,
			});
		});
	},
};
