// Flags an effect that does nothing but call state setters, optionally behind an `if`:
//   useEffect(() => { setIsEmpty(text.trim() === ""); }, [text]);
// An effect that also reads storage, fetches, subscribes or returns a cleanup is left to review.

const SETTER = /^set[A-Z]/;

function isSetterCall(statement) {
	if (statement?.type !== "ExpressionStatement") return false;
	const call = statement.expression;
	return call.type === "CallExpression" && call.callee.type === "Identifier" && SETTER.test(call.callee.name);
}

function onlySetsState(statement) {
	if (!statement) return true;
	if (statement.type === "BlockStatement") return statement.body.length > 0 && statement.body.every(onlySetsState);
	if (statement.type === "IfStatement") return onlySetsState(statement.consequent) && onlySetsState(statement.alternate);
	return isSetterCall(statement);
}

function isUseEffect(callee) {
	if (callee.type === "Identifier") return callee.name === "useEffect";
	return callee.type === "MemberExpression" && callee.property.name === "useEffect";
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
				if (!isUseEffect(node.callee)) return;
				const [effect, dependencies] = node.arguments;
				if (dependencies?.type !== "ArrayExpression" || dependencies.elements.length === 0) return;
				if (effect?.type !== "ArrowFunctionExpression" && effect?.type !== "FunctionExpression") return;
				const body = effect.body.type === "BlockStatement" ? effect.body : { type: "ExpressionStatement", expression: effect.body };
				if (!onlySetsState(body)) return;
				context.report({
					node,
					message: "Effect only copies a value into state. Compute it during render, or reset state with `key`.",
				});
			},
		};
	},
};
