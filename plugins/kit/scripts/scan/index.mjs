import { componentProps } from "../../templates/oxlint/kit-lint/props.mjs";
import { declarations } from "./declarations.mjs";
import { arrayFromKey, repeatedSwitch, setterInContext } from "./bindings.mjs";

function prop(matches, message) {
	return context => componentProps(context, (node, name, type) => {
		if (matches(name, type)) context.report({ node, message: `\`${name}\` ${message}` });
	});
}

const modeProp = prop(
	(name, type) => (name === "mode" || name === "kind") && type?.type === "TSUnionType" &&
		type.types.every(t => t.type === "TSLiteralType" && typeof t.literal.value === "string"),
	"selects a variant. Check whether each surface should supply its own behaviour.",
);

const mirrorCallback = prop(
	(name, type) => /^on[A-Z]\w*Change$/.test(name) && type?.type === "TSFunctionType" &&
		type.params[0]?.typeAnnotation?.typeAnnotation.type === "TSBooleanKeyword",
	"reports a boolean. Check whether a caller copies this state.",
);

// kit/no-flag-props already checks show/hide on the same inputs.
const shapeFlag = prop(
	(name, type) => /^(with|no)[A-Z]/.test(name) && type?.type === "TSBooleanKeyword",
	"may control a region. Check whether the caller could place it directly.",
);

function throughUnknown(context) {
	function assertion(node) {
		const inner = node.expression;
		if ((inner.type === "TSAsExpression" || inner.type === "TSTypeAssertion") &&
			inner.typeAnnotation.type === "TSUnknownKeyword") {
			context.report({ node, message: "Double assertion through unknown. Check the value at the boundary." });
		}
	}
	return { TSAsExpression: assertion, TSTypeAssertion: assertion };
}

// Oxlint includes unreadable files in its total. Only count files we actually visited.
function checked(context) {
	return { "Program:exit"(node) { context.report({ node, message: "checked" }); } };
}

function rule(create) {
	return { meta: { type: "suggestion", schema: [] }, create };
}

export default {
	meta: { name: "scan" },
	rules: {
		checked: rule(checked),
		declarations: rule(declarations),
		"through-unknown": rule(throughUnknown),
		"index-key": rule(arrayFromKey),
		"mode-prop": rule(modeProp),
		"mirror-callback": rule(mirrorCallback),
		"shape-flag": rule(shapeFlag),
		"setter-in-context": rule(setterInContext),
		"repeated-switch": rule(repeatedSwitch),
	},
};
