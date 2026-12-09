import { isAllowed, isComponentFile, propName, propType } from "./props.mjs";

const CONTENT_NAME = /^(render[A-Z]\w*|[a-z]\w*(Content|Items|Slot))$/;
const NODE_TYPES = new Set(["ReactNode", "ReactElement", "Element"]);

// `ReactNode`, `React.ReactNode`, `JSX.Element` and the like.
function isNodeType(type) {
	if (type?.type !== "TSTypeReference") return false;
	const typeName = type.typeName;
	const last = typeName.type === "TSQualifiedName" ? typeName.right.name : typeName.name;
	return NODE_TYPES.has(last);
}

export default {
	meta: {
		type: "suggestion",
		docs: { description: "Content goes in as children or a part, not through a renderer, node or item-array prop." },
		schema: [],
	},
	create(context) {
		if (!isComponentFile(context)) return {};
		return {
			TSPropertySignature(member) {
				const name = propName(member);
				if (!name || name === "children" || isAllowed(context, name)) return;
				if (!CONTENT_NAME.test(name) && !isNodeType(propType(member))) return;
				context.report({
					node: member,
					message: `\`${name}\` passes content through a prop. The caller composes it as children or a part.`,
				});
			},
		};
	},
};
