import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, realpathSync, writeFileSync } from "node:fs";
import { delimiter, dirname, join } from "node:path";
import { test } from "node:test";
import { project } from "./frontend-fixture.mjs";

const floating = "typescript/no-floating-promises";
const unsafe = "typescript/no-unsafe-type-assertion";

function controls(t) {
	const cwd = project(t);
	writeFileSync(join(cwd, "tsconfig.json"), JSON.stringify({
		compilerOptions: { strict: true, target: "ES2022", types: [] },
	}));
	const sources = {
		"Floating.ts": 'Promise.reject(new Error("lost"));',
		"Handled.ts": `
			Promise.reject(new Error()).catch(console.error);
			async function save() { await Promise.reject(new Error()); }
			void Promise.reject(new Error());
		`,
		"Json.ts": 'const user = JSON.parse("{}") as { name: string };',
		"Dom.ts": "function targetOf(e: Event) { return e.target as Node; }",
		"Checked.ts": `
			const data: unknown = JSON.parse("{}");
			if (data && typeof data === "object" && "name" in data && typeof data.name === "string") {
				data.name.trim();
			}
			function checked(e: Event) { return e.target instanceof Node ? e.target : null; }
		`,
		"Compiler.ts": 'const count: number = "wrong";',
	};
	for (const [file, source] of Object.entries(sources)) writeFileSync(join(cwd, file), source);
	return { cwd, files: Object.keys(sources) };
}

test("typed mode, rule selection and compiler diagnostics are independent", (t) => {
	const { cwd, files } = controls(t);
	function lint(expected, ...flags) {
		const result = spawnSync("oxlint", ["-f", "json", ...flags, ...files], { cwd, encoding: "utf8" });
		assert.equal(result.status, expected.length ? 1 : 0, result.stderr || result.stdout);
		const { diagnostics, number_of_files } = JSON.parse(result.stdout);
		assert.equal(number_of_files, files.length);
		assert.deepEqual(diagnostics.map(d => [d.filename, d.code]).sort(), expected.toSorted());
	}
	const promises = [["Floating.ts", "typescript(no-floating-promises)"]];
	const assertions = [["Dom.ts", "typescript(no-unsafe-type-assertion)"], ["Json.ts", "typescript(no-unsafe-type-assertion)"]];
	lint([]);
	lint([], "-D", floating, "-D", unsafe);
	lint([], "--type-aware");
	lint(promises, "--type-aware", "-D", floating);
	lint(assertions, "--type-aware", "-D", unsafe);
	lint([...promises, ...assertions], "--type-aware", "-D", floating, "-D", unsafe);
	lint([["Compiler.ts", "typescript(TS2322)"]], "--type-aware", "--type-check");

	const compiler = spawnSync("tsc", ["--noEmit"], { cwd, encoding: "utf8" });
	assert.equal(compiler.status, 2);
	assert.match(compiler.stdout.trim(), /^Compiler\.ts\(1,7\): error TS2322: [^\n]+$/);
});

test("typed lint without its helper fails setup", (t) => {
	const { cwd, files } = controls(t);
	// Oxlint can resolve a sibling helper even when PATH is empty.
	const bin = process.env.PATH.split(delimiter).map(dir => join(dir, "oxlint")).find(existsSync);
	const modules = join(dirname(realpathSync(bin)), "..", "..");
	for (const pkg of ["oxlint", "@oxlint"]) {
		cpSync(join(modules, pkg), join(cwd, "node_modules", pkg), { recursive: true });
	}
	const result = spawnSync(process.execPath, [
		"node_modules/oxlint/bin/oxlint", "--type-aware", "-D", floating, ...files,
	], { cwd, encoding: "utf8", env: { ...process.env, PATH: "" } });
	assert.equal(result.status, 1);
	assert.match(result.stdout + result.stderr, /Failed to find type-aware linter executable/);
});
