import { isAllowed, isComponentFile, propName, propType } from "./props.mjs";

const FLAG_NAME = /^(show|hide)[A-Z]/;

export default {
	meta: {
		type: "suggestion",
		docs: { description: "The caller places or omits a part itself, not through a show/hide flag." },
		schema: [],
	},
	create(context) {
		if (!isComponentFile(context)) return {};
		return {
			TSPropertySignature(member) {
				const name = propName(member);
				if (!FLAG_NAME.test(name ?? "") || isAllowed(context, name)) return;
				if (propType(member)?.type !== "TSBooleanKeyword") return;
				context.report({
					node: member,
					message: `\`${name}\` shows or hides a region. The caller renders or omits that part itself.`,
				});
			},
		};
	},
};
