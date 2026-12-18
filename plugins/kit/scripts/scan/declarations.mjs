const kinds = {
	FunctionDeclaration: "function",
	ClassDeclaration: "class",
	TSInterfaceDeclaration: "interface",
	TSTypeAliasDeclaration: "type",
	TSEnumDeclaration: "enum",
};

export function declarations(context) {
	if (process.env.KIT_SCAN_DECLARATIONS !== "1") return {};
	return {
		"Program:exit"(program) {
			for (const statement of program.body) {
				const decl = statement.declaration ?? statement;
				const kind = decl.type === "VariableDeclaration" ? decl.kind : kinds[decl.type];
				if (!kind) continue;
				const prefix = statement.type === "ExportDefaultDeclaration" ? "export default " :
					statement.type === "ExportNamedDeclaration" ? "export " : "";
				for (const variable of context.sourceCode.getDeclaredVariables(decl)) {
					const id = variable.identifiers.find(id => id.range[0] >= decl.range[0] && id.range[1] <= decl.range[1]);
					if (!id || (decl.type !== "VariableDeclaration" && id !== decl.id)) continue;
					const lines = new Set(variable.references.filter(ref => !ref.init).map(ref => ref.identifier.loc.start.line));
					const uses = lines.size ? "other mentions on lines " + [...lines].join(", ") : "no other mentions";
					context.report({ node: id, message: `${prefix}${kind} ${id.name}, ${uses}` });
				}
			}
		},
	};
}
