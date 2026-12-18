import { isReactCall, typeDefinitions } from "./bindings.mjs";

function rendersJSX(node) {
	switch (node?.type) {
		case "JSXElement":
		case "JSXFragment":
			return true;
		case "IfStatement":
		case "ConditionalExpression":
			return rendersJSX(node.consequent) || rendersJSX(node.alternate);
		case "LogicalExpression":
			return rendersJSX(node.left) || rendersJSX(node.right);
		case "BlockStatement":
			return node.body.some(rendersJSX);
		case "ReturnStatement":
			return rendersJSX(node.argument);
		case "SwitchStatement":
			return node.cases.some((branch) => branch.consequent.some(rendersJSX));
		case "TryStatement":
			return rendersJSX(node.block) || rendersJSX(node.handler?.body) || rendersJSX(node.finalizer);
		case "ForStatement":
		case "ForInStatement":
		case "ForOfStatement":
		case "WhileStatement":
		case "DoWhileStatement":
		case "LabeledStatement":
			return rendersJSX(node.body);
		default:
			return false;
	}
}

// The advisory scan also follows simple local aliases and nullable fields.
// Stop at a cycle, a generic or a type that needs the project checker.
function localPropType(context, type) {
	const seen = new Set();
	while (type && !seen.has(type)) {
		seen.add(type);
		if (type.type === "TSTypeReference" && !type.typeArguments) {
			const defs = typeDefinitions(context, type.typeName);
			if (defs.length !== 1 || defs[0].type !== "TSTypeAliasDeclaration" || defs[0].typeParameters) break;
			type = defs[0].typeAnnotation;
		} else if (type.type === "TSUnionType") {
			const values = type.types.filter(t => t.type !== "TSNullKeyword" && t.type !== "TSUndefinedKeyword");
			if (values.length !== 1) break;
			type = values[0];
		} else break;
	}
	return type;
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
				return typeDefinitions(context, type.typeName).forEach(visit);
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
					if (allowed.includes(name)) continue;
					const field = member.typeAnnotation?.typeAnnotation;
					check(member, name, context.settings.kit?.resolveLocalPropTypes ? localPropType(context, field) : field);
				}
			}
		}
	}

	function visitParameter(fn) {
		const param = fn?.params?.[0];
		const input = param?.type === "AssignmentPattern" ? param.left : param;
		visit(input?.typeAnnotation?.typeAnnotation);
	}

	function component(fn) {
		const name = fn.parent.type === "VariableDeclarator" ? fn.parent.id.name : fn.id?.name;
		if (!/^[A-Z]/.test(name ?? "") || !rendersJSX(fn.body)) return;
		visitParameter(fn);
	}

	return {
		FunctionDeclaration: component,
		FunctionExpression: component,
		ArrowFunctionExpression: component,
		CallExpression(call) {
			if (!isReactCall(context, call, "forwardRef")) return;
			visit(call.typeArguments?.params[1]);
			visitParameter(call.arguments[0]);
		},
	};
}
