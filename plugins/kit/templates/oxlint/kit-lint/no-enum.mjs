export default {
	meta: {
		type: "suggestion",
		docs: { description: "Closed sets are an `as const` object and the union derived from it, not an enum." },
		schema: [],
	},
	create(context) {
		return {
			TSEnumDeclaration(node) {
				context.report({
					node,
					message: "Enum. Use an `as const` object and derive the union: `type Status = (typeof STATUS)[keyof typeof STATUS]`.",
				});
			},
		};
	},
};
