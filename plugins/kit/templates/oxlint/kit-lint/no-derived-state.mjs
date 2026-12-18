import { definition, isReactCall } from "./bindings.mjs";

// Keep the expression grammar narrow. Arbitrary calls can read storage or start I/O.
function renderValue(node) {
	switch (node?.type) {
		case "Identifier":
			return !["localStorage", "sessionStorage", "window", "document"].includes(node.name);
		case "Literal":
			return true;
		case "MemberExpression":
			return !node.computed && renderValue(node.object);
		case "UnaryExpression":
			return node.operator !== "delete" && renderValue(node.argument);
		case "BinaryExpression":
		case "LogicalExpression":
			return renderValue(node.left) && renderValue(node.right);
		case "ConditionalExpression":
			return renderValue(node.test) && renderValue(node.consequent) && renderValue(node.alternate);
		case "CallExpression":
			return node.callee.type === "MemberExpression" && node.callee.property.name === "trim" &&
				node.arguments.length === 0 && renderValue(node.callee);
		default:
			return false;
	}
}

function onlySetsState(context, node) {
	switch (node.type) {
		case "BlockStatement":
			return node.body.length > 0 && node.body.every((part) => onlySetsState(context, part));
		case "IfStatement":
			return renderValue(node.test) && onlySetsState(context, node.consequent) &&
				(!node.alternate || onlySetsState(context, node.alternate));
		case "ExpressionStatement":
			return onlySetsState(context, node.expression);
		case "CallExpression": {
			const binding = definition(context, node.callee);
			if (binding?.type !== "VariableDeclarator" || binding.id.type !== "ArrayPattern") return false;
			const setter = binding.id.elements[1];
			return setter?.type === "Identifier" && setter.name === node.callee.name &&
				isReactCall(context, binding.init, "useState") && renderValue(node.arguments[0]);
		}
		default:
			return false;
	}
}

export default {
	meta: {
		type: "suggestion",
		docs: { description: "Derive values during render; don't mirror them into state with an effect." },
		schema: [],
	},
	create(context) {
		return {
			CallExpression(node) {
				if (!isReactCall(context, node, "useEffect")) return;
				const [effect, dependencies] = node.arguments;
				if (dependencies?.type !== "ArrayExpression" || dependencies.elements.length === 0) return;
				if (effect?.type !== "ArrowFunctionExpression" && effect?.type !== "FunctionExpression") return;
				if (!onlySetsState(context, effect.body)) return;
				context.report({
					node,
					message: "Effect only copies a value into state. Compute it during render, or reset state with `key`.",
				});
			},
		};
	},
};
