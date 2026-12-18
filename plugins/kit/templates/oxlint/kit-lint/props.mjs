import { definition, isReactCall } from "./bindings.mjs";

function rendersJSX(node) {
	switch (node?.type) {
		case "JSXElement":
		case "JSXFragment":
			return true;
		case "ConditionalExpression":
			return rendersJSX(node.consequent) || rendersJSX(node.alternate);
		case "LogicalExpression":
			return rendersJSX(node.left) || rendersJSX(node.right);
		case "BlockStatement":
			return node.body.some((statement) => statement.type === "ReturnStatement" && rendersJSX(statement.argument));
		default:
			return false;
	}
}

export function componentProps(context, check) {
	if (!/\.[jt]sx$/.test(context.filename)) return {};
	const seen = new Set();
	const allowed = context.settings.kit?.allowProps ?? [];

	// Follow local input declarations once, without descending into a prop's own data.
	function visit(type) {
		if (!type || seen.has(type)) return;
		seen.add(type);
		switch (type.type) {
			case "TSTypeReference":
				return visit(definition(context, type.typeName));
			case "TSTypeAliasDeclaration":
				return visit(type.typeAnnotation);
			case "TSIntersectionType":
			case "TSUnionType":
				return type.types.forEach(visit);
			case "TSInterfaceDeclaration":
			case "TSTypeLiteral": {
				const members = type.type === "TSInterfaceDeclaration" ? type.body.body : type.members;
				for (const member of members) {
					if (member.type !== "TSPropertySignature" || member.key.type !== "Identifier") continue;
					const name = member.key.name;
					if (!allowed.includes(name)) check(member, name, member.typeAnnotation?.typeAnnotation);
				}
			}
		}
	}

	function component(fn) {
		const name = fn.parent.type === "VariableDeclarator" ? fn.parent.id.name : fn.id?.name;
		if (!/^[A-Z]/.test(name ?? "") || !rendersJSX(fn.body)) return;
		visit(fn.params[0]?.typeAnnotation?.typeAnnotation);
	}

	return {
		FunctionDeclaration: component,
		FunctionExpression: component,
		ArrowFunctionExpression: component,
		CallExpression(call) {
			if (!isReactCall(context, call, "forwardRef")) return;
			visit(call.typeArguments?.params[1]);
			visit(call.arguments[0]?.params?.[0]?.typeAnnotation?.typeAnnotation);
		},
	};
}
