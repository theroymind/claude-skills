// Stop at the nearest binding, including parameters that shadow imports or setters.
export function definition(context, id) {
	if (id?.type !== "Identifier") return;
	for (let scope = context.sourceCode.getScope(id); scope; scope = scope.upper) {
		const binding = scope.set.get(id.name);
		if (binding) return binding.defs[0]?.node;
	}
}

export function isReactCall(context, call, name) {
	if (call?.type !== "CallExpression") return false;
	const { callee } = call;
	const member = callee.type === "MemberExpression";
	const spec = definition(context, member ? callee.object : callee);
	if (spec?.parent?.source?.value !== "react" || spec.parent.importKind === "type" || spec.importKind === "type") return false;
	if (!member) return spec.type === "ImportSpecifier" && spec.imported.name === name;
	return !callee.computed && callee.property.name === name &&
		(spec.type === "ImportDefaultSpecifier" || spec.type === "ImportNamespaceSpecifier");
}
