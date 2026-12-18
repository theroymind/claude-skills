import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { copyOxlintWithoutHelper, project } from "./frontend-fixture.mjs";

const floating = "typescript/no-floating-promises";
const unsafe = "typescript/no-unsafe-type-assertion";

function controls(t) {
	const cwd = project(t);
	writeFileSync(join(cwd, "tsconfig.json"), JSON.stringify({
		compilerOptions: { strict: true, target: "ES2022", types: [] },
	}));
	const sources = {
		"Floating.ts": 'Promise.reject(new Error("lost"));',
		"AllowedByDefault.ts": `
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

function callbackProject(t) {
	const cwd = project(t);
	writeFileSync(join(cwd, "tsconfig.json"), JSON.stringify({
		compilerOptions: { strict: true, target: "ES2022", module: "commonjs", types: [] },
	}));
	const callbacks = {
		Returned: "() => request()",
		Concise: "() => void request()",
		Block: "() => { void request(); }",
		SuccessOnly: "() => { void request().then(done); }",
		CleanupOnly: "() => { void request().finally(done); }",
		Caught: "() => void request().catch(report)",
		CaughtBlock: "() => { void request().catch(report); }",
		TwoHandlers: "() => { void request().then(done, report); }",
		Rethrow: "() => { void request().catch(error => { throw error; }); }",
		Internal: "() => { void save(); }",
		InternalConcise: "() => void save()",
		Sync: "() => void done()",
		Empty: "() => void 0",
	};
	for (const [name, callback] of Object.entries(callbacks)) {
		writeFileSync(join(cwd, name + ".ts"), `
			export {};
			const request = () => Promise.reject(new Error("offline"));
			function done() {}
			function report(error: unknown) { console.log(String(error)); }
			async function save() { try { await request(); } catch (error) { report(error); } }
			const click: () => void = ${callback};
			click();
		`);
	}
	return { cwd, names: Object.keys(callbacks) };
}

test("compare strict promise warnings with actual callback failures", t => {
	const { cwd, names } = callbackProject(t);
	execFileSync("tsc", [], { cwd });
	const failures = [];
	const reported = [];
	for (const name of names) {
		const run = spawnSync(process.execPath, ["--unhandled-rejections=strict", name + ".js"], { cwd, encoding: "utf8" });
		if (run.error) throw run.error;
		if (run.stdout.trim() === "Error: offline") reported.push(name);
		if (run.status === 0) continue;
		assert.equal(run.status, 1, run.stderr);
		assert.match(run.stderr, /^Error: offline$/m);
		failures.push(name);
	}
	assert.deepEqual(failures, ["Returned", "Concise", "Block", "SuccessOnly", "CleanupOnly", "Rethrow"]);
	assert.deepEqual(reported, ["Caught", "CaughtBlock", "TwoHandlers", "Internal", "InternalConcise"]);

	// Record what the pinned rules see, independently of which rejections escaped.
	writeFileSync(join(cwd, "audit.json"), JSON.stringify({
		extends: ["./.oxlintrc.json"],
		rules: {
			[floating]: ["warn", { ignoreVoid: false }],
			"typescript/no-misused-promises": "warn",
		},
	}));
	const files = names.map(name => name + ".ts");
	const output = execFileSync("oxlint", ["--type-aware", "-c", "audit.json", "-f", "json", ...files], { cwd });
	const { diagnostics, number_of_files } = JSON.parse(output);
	assert.equal(number_of_files, files.length);
	assert.deepEqual(diagnostics.map(d => [d.filename, d.code, d.severity]).sort(), [
		["Block.ts", "typescript(no-floating-promises)", "warning"],
		["CleanupOnly.ts", "typescript(no-floating-promises)", "warning"],
		["Internal.ts", "typescript(no-floating-promises)", "warning"],
		["Returned.ts", "typescript(no-misused-promises)", "warning"],
		["SuccessOnly.ts", "typescript(no-floating-promises)", "warning"],
	]);
});

test("typed lint without its helper fails setup", (t) => {
	const { cwd, files } = controls(t);
	copyOxlintWithoutHelper(cwd);
	const result = spawnSync(process.execPath, [
		"node_modules/oxlint/bin/oxlint", "--type-aware", "-D", floating, ...files,
	], { cwd, encoding: "utf8", env: { ...process.env, PATH: "" } });
	assert.equal(result.status, 1);
	assert.match(result.stdout + result.stderr, /Failed to find type-aware linter executable/);
});
