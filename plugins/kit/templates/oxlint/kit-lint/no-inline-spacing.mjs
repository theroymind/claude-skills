const SPACING = /^(margin|padding)(Top|Right|Bottom|Left|Inline|Block)?(Start|End)?$|^(gap|rowGap|columnGap)$/;

// A fixed value. Computed spacing, such as an indent per depth, is left alone.
function isFixed(value) {
	if (value.type === "Literal") return true;
	return value.type === "TemplateLiteral" && value.expressions.length === 0;
}

export default {
	meta: {
		type: "suggestion",
		docs: { description: "Spacing comes from a class, variant or token, not an inline style." },
		schema: [],
	},
	create(context) {
		return {
			JSXAttribute(attribute) {
				if (attribute.name.name !== "style") return;
				const style = attribute.value?.expression;
				if (style?.type !== "ObjectExpression") return;
				for (const property of style.properties) {
					if (property.type !== "Property" || property.key.type !== "Identifier") continue;
					if (!SPACING.test(property.key.name) || !isFixed(property.value)) continue;
					context.report({
						node: property,
						message: `Inline \`${property.key.name}\`. Use a class, variant or spacing token.`,
					});
				}
			},
		};
	},
};
