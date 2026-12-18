import { definition, isReactCall } from "../../templates/oxlint/kit-lint/bindings.mjs";

// react/no-array-index-key covers .map but misses Array.from's mapper.
export function arrayFromKey(context) {
	return {
		JSXAttribute(attr) {
			const id = attr.value?.expression;
			if (attr.name.name !== "key" || id?.type !== "Identifier") return;
			const fn = definition(context, id);
			if (fn?.params?.[1]?.name !== id.name) return;
			const call = fn.parent;
			if (call.type !== "CallExpression" || call.arguments[1] !== fn) return;
			const { callee } = call;
			if (callee.type !== "MemberExpression" || callee.computed || callee.property.name !== "from" ||
				callee.object.name !== "Array" || definition(context, callee.object)) return;
			context.report({ node: id, message: "Array.from index used as a key. Check stability when rows move." });
		},
	};
}

// Different functions can branch on unrelated parameters of the same name.
export function repeatedSwitch(context) {
	const groups = new Map();
	function record(id) {
		if (id.type !== "Identifier" || !["mode", "kind"].includes(id.name)) return;
		const binding = definition(context, id);
		if (!binding) return;
		if (!groups.has(binding)) groups.set(binding, { mode: [], kind: [] });
		groups.get(binding)[id.name].push(id);
	}
	return {
		BinaryExpression(node) {
			if (node.operator !== "===" && node.operator !== "!==") return;
			if (typeof node.right.value === "string") record(node.left);
			if (typeof node.left.value === "string") record(node.right);
		},
		SwitchStatement(node) { record(node.discriminant); },
		"Program:exit"() {
			for (const { mode, kind } of groups.values()) {
				for (const sites of [mode, kind]) {
					if (sites.length < 3) continue;
					const [node] = sites;
					const lines = sites.map(site => site.loc.start.line).join(", ");
					context.report({ node, message: `${sites.length} branches on \`${node.name}\` at lines ${lines}. Check which decisions belong together.` });
				}
			}
		},
	};
}

// Follow immutable local aliases only. A named action wrapping the setter is a different API.
function initializer(context, node) {
	const seen = new Set();
	while (node?.type === "Identifier" && !seen.has(node)) {
		seen.add(node);
		const binding = definition(context, node);
		if (binding?.type !== "VariableDeclarator" || binding.parent.kind !== "const" ||
			binding.id.type !== "Identifier") break;
		node = binding.init;
	}
	return node;
}

export function setterInContext(context) {
	function inspect(expression) {
		const node = initializer(context, expression);
		if (node?.type !== "Identifier") return;
		const binding = definition(context, node);
		if (binding?.type !== "VariableDeclarator" || binding.id.type !== "ArrayPattern" ||
			binding.id.elements[1]?.name !== node.name || !isReactCall(context, binding.init, "useState")) return;
		context.report({ node: expression, message: `Provider value references the useState setter \`${node.name}\`. Would a named action protect the state?` });
	}

	return {
		JSXOpeningElement(tag) {
			const name = tag.name.type === "JSXMemberExpression" && tag.name.property.name === "Provider"
				? tag.name.object : tag.name;
			if (name.type !== "JSXIdentifier" || /^[a-z]/.test(name.name)) return;
			const binding = definition(context, name);
			if (binding?.type !== "VariableDeclarator" || !isReactCall(context, binding.init, "createContext")) return;
			const attr = tag.attributes.findLast(a => a.type === "JSXSpreadAttribute" || a.name.name === "value");
			const value = initializer(context, attr?.value?.expression);
			if (value?.type === "ObjectExpression") {
				// Later fields win. A dynamic key or spread can replace any earlier field.
				const seen = new Set();
				for (const field of value.properties.toReversed()) {
					if (field.type !== "Property" || field.computed) break;
					const key = field.key.name ?? field.key.value;
					if (!seen.has(key)) inspect(field.value);
					seen.add(key);
				}
			} else if (value) inspect(attr.value.expression);
		},
	};
}
