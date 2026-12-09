// Shared by the rules that judge a component's props by name and type.
// They read every type member in a .tsx file, as `scan.sh` does: props types, context values and item types alike.

export function isComponentFile(context) {
	return /\.[jt]sx$/.test(context.filename);
}

export function propName(member) {
	if (member.key.type === "Identifier") return member.key.name;
	return null;
}

export function isAllowed(context, name) {
	const allowProps = context.settings.kit?.allowProps ?? [];
	return allowProps.includes(name);
}

export function propType(member) {
	return member.typeAnnotation?.typeAnnotation ?? null;
}
