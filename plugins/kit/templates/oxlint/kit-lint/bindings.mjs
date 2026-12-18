// A value can share a name with a type. Only stop in the requested namespace.
function definitions(context, id, matches) {
	if (id?.type !== "Identifier" && id?.type !== "JSXIdentifier") return [];
	for (let scope = context.sourceCode.getScope(id); scope; scope = scope.upper) {
		const defs = scope.set.get(id.name)?.defs.filter(matches);
		if (defs?.length) return defs.map((def) => def.node);
	}
	return [];
}

export function typeDefinitions(context, id) {
	return definitions(context, id, (def) => def.isTypeDefinition);
}

export function definition(context, id) {
	return definitions(context, id, (def) => def.isVariableDefinition &&
		def.node.importKind !== "type" && def.parent?.importKind !== "type")[0];
}

export function isReactCall(context, call, name) {
	if (call?.type !== "CallExpression") return false;
	const { callee } = call;
	const member = callee.type === "MemberExpression";
	const spec = definition(context, member ? callee.object : callee);
	if (spec?.parent?.source?.value !== "react") return false;
	if (!member) return spec.type === "ImportSpecifier" && spec.imported.name === name;
	return !callee.computed && callee.property.name === name &&
		(spec.type === "ImportDefaultSpecifier" || spec.type === "ImportNamespaceSpecifier" ||
			(spec.type === "ImportSpecifier" && spec.imported.name === "default"));
}
