import { isReactCall } from "./bindings.mjs";

export default {
	meta: {
		type: "problem",
		docs: { description: "Keep action wiring explicit." },
		schema: [],
	},
	create(context) {
		return {
			CallExpression(node) {
				if (!isReactCall(context, node, "useImperativeHandle")) return;
				context.report({
					node,
					message: "`useImperativeHandle` lets a caller drive this component's state. Wire the action directly for one owner. Use a scoped provider when independently placed parts need to coordinate.",
				});
			},
		};
	},
};
