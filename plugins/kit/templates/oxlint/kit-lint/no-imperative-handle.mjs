export default {
	meta: {
		type: "problem",
		docs: { description: "A component shares state through a provider above its readers, not through a ref handle." },
		schema: [],
	},
	create(context) {
		return {
			CallExpression(node) {
				const callee = node.callee.type === "MemberExpression" ? node.callee.property : node.callee;
				if (callee.type !== "Identifier" || callee.name !== "useImperativeHandle") return;
				context.report({
					node,
					message: "`useImperativeHandle` lets a caller drive this component's state. Lift the state to a provider above both, and expose named actions through context.",
				});
			},
		};
	},
};
