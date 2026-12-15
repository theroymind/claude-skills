import layers from "./layers.mjs";
import noContentProps from "./no-content-props.mjs";
import noDerivedState from "./no-derived-state.mjs";
import noEnum from "./no-enum.mjs";
import noFlagProps from "./no-flag-props.mjs";
import noImperativeHandle from "./no-imperative-handle.mjs";
import noInlineSpacing from "./no-inline-spacing.mjs";
import noRawColour from "./no-raw-colour.mjs";
import noTextProps from "./no-text-props.mjs";
import uiBoundary from "./ui-boundary.mjs";

export default {
	meta: { name: "kit" },
	rules: {
		layers,
		"no-content-props": noContentProps,
		"no-derived-state": noDerivedState,
		"no-enum": noEnum,
		"no-flag-props": noFlagProps,
		"no-imperative-handle": noImperativeHandle,
		"no-inline-spacing": noInlineSpacing,
		"no-raw-colour": noRawColour,
		"no-text-props": noTextProps,
		"ui-boundary": uiBoundary,
	},
};
