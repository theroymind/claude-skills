import { componentProps } from "./props.mjs";

const FLAG_NAME = /^(show|hide)[A-Z]/;

export default {
	meta: {
		type: "suggestion",
		docs: { description: "The caller places or omits a part itself, not through a show/hide flag." },
		schema: [],
	},
	create(context) {
		return componentProps(context, (member, name, type) => {
			if (!FLAG_NAME.test(name)) return;
			if (type?.type !== "TSBooleanKeyword") return;
			context.report({
				node: member,
				message: `\`${name}\` shows or hides a region. The caller renders or omits that part itself.`,
			});
		});
	},
};
