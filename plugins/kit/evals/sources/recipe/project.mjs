import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { delimiter, dirname, join } from "node:path";

export function control(cwd, name) {
	assert.ok(["starter", "working", "disconnected"].includes(name), "unknown control");
	const script = readFileSync(join(import.meta.dirname, "../../build-ui-new-surface/scaffold.sh"), "utf8");
	// Only materialize source files. Skip the scaffold's Git initialization.
	execFileSync("bash", { cwd, input: script.split("\ngit init ")[0] });
	if (name === "starter") return;
	const recipe = join(cwd, "src/recipe");
	cpSync(join(import.meta.dirname, "working"), recipe, { recursive: true });
	if (name === "working") return;
	for (const provider of ["edit/EditRecipeProvider", "suggest/SuggestChangeProvider"]) {
		const path = join(recipe, provider + ".tsx");
		const source = readFileSync(path, "utf8");
		const broken = source.replace(/    await .*;\n    on(Saved|Sent)\(\);/, "    return;");
		assert.notEqual(broken, source);
		writeFileSync(path, broken);
	}
}

export function prepare(input, name) {
	assert.ok(input, "expected a project path or --control NAME");
	const cwd = mkdtempSync(join(tmpdir(), "kit-recipe-pages-"));
	process.on("exit", () => rmSync(cwd, { recursive: true, force: true }));
	if (input === "--control") control(cwd, name);
	else {
		cpSync(join(input, "src"), join(cwd, "src"), { recursive: true });
		cpSync(join(input, "tsconfig.json"), join(cwd, "tsconfig.json"));
	}

	const tsc = process.env.PATH.split(delimiter).map(dir => join(dir, "tsc")).find(existsSync);
	assert.ok(tsc, "missing fixture tsc on PATH");
	const compiler = realpathSync(tsc);
	symlinkSync(join(dirname(compiler), "../.."), join(cwd, "node_modules"));
	execFileSync(compiler, [
		"-p", "tsconfig.json", "--noEmit", "false", "--outDir", "out", "--rootDir", "src",
		"--module", "commonjs", "--moduleResolution", "node",
	], { cwd, stdio: "inherit" });
	writeFileSync(join(cwd, "out/package.json"), JSON.stringify({ type: "commonjs" }));
	return createRequire(join(cwd, "out/recipe/index.js"));
}
