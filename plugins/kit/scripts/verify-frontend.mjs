import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, renameSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { check, copyOxlintWithoutHelper, project, requireRules } from "./frontend-fixture.mjs";

const guide = readFileSync(join(import.meta.dirname, "../templates/oxlint/README.md"), "utf8");
const [plain, javascript, typed] = [...guide.matchAll(/```json\n([\s\S]*?)\n```/g)].map(match => JSON.parse(match[1]).scripts);

function fixture(t, source, scripts = plain) {
	const cwd = project(t, scripts !== javascript);
	const write = (path, text) => writeFileSync(join(cwd, path), text);
	mkdirSync(join(cwd, "src"));
	const js = scripts === javascript;
	write(js ? "src/count.js" : "src/count.tsx", source);
	if (!js) write("tsconfig.json", JSON.stringify({
		compilerOptions: { jsx: "react-jsx", strict: true, target: "ES2022", types: [], skipLibCheck: true },
		include: ["src"],
	}));
	write("package.json", JSON.stringify({
		private: true,
		type: "module",
		scripts: {
			lint: "node --check src/count.js",
			build: js ? "cp -R src dist" : "tsc --noCheck --jsx react-jsx --target es2022 --outDir dist src/count.tsx",
			test: "node count.test.js",
			...scripts,
		},
	}));
	write("count.test.js", 'import assert from "node:assert/strict"; import { count } from "./dist/count.js"; assert.equal(count, 1);');
	return cwd;
}

function verify(cwd, status = 0) {
	const result = check(cwd, "src", "--", "npm", "run", "verify");
	assert.equal(result.status, status, result.lint);
	return result;
}

const clean = "export const count = 1;";

test("plain verification covers source and tests with typed lint skipped", t => {
	const cwd = fixture(t, clean);
	const { scan, lint } = verify(cwd);
	assert.match(scan, /no candidates in 1 file/);
	assert.match(lint, /node count.test.js/);
	const report = execFileSync("npm", ["run", "--silent", "lint", "--", "-f", "json"], { cwd });
	assert.equal(JSON.parse(report).number_of_files, 1);
	assert.doesNotMatch(lint, /--type-aware/);
});

test("advisory evidence survives a passing gate", t => {
	const { scan } = verify(fixture(t, clean + "\nexport const label = count as unknown as string;"));
	assert.match(scan, /count.tsx:2: any: Double assertion through unknown/);
});

test("an enum blocks verification only when the project forbids it", t => {
	const cwd = fixture(t, clean + "\nexport enum State { Ready }");
	assert.match(verify(cwd).lint, /node count.test.js/);
	requireRules(cwd, "kit/no-enum");
	assert.match(verify(cwd, 1).lint, /kit\(no-enum\)/);
});

for (const [name, source, diagnostic, status] of [
	["compiler", "export const count: string = 1;", /TS2322/, 2],
	["test assertion", "export const count = 2;", /ERR_ASSERTION/, 1],
]) {
	test(name + " blocks verification", t => {
		assert.match(verify(fixture(t, source), status).lint, diagnostic);
	});
}

test("missing local tsconfig fails even with a valid parent project", t => {
	const parent = project(t, false);
	writeFileSync(join(parent, "base.ts"), "export const base = 0;");
	writeFileSync(join(parent, "tsconfig.json"), '{"files":["base.ts"]}');
	const cwd = join(parent, "app");
	renameSync(fixture(t, clean), cwd);
	renameSync(join(cwd, "tsconfig.json"), join(cwd, "unused.json"));
	assert.match(verify(cwd, 1).lint, /TS5058.*tsconfig.json/);
});

test("build cannot write its output", t => {
	const cwd = fixture(t, clean);
	writeFileSync(join(cwd, "dist"), "");
	assert.match(verify(cwd, 2).lint, /TS5033/);
});

for (const command of ["lint", "lint:typed"]) {
	test(command + " discovers nested rules and covers both files", t => {
		const cwd = fixture(t, clean, { ...plain, ...typed });
		const dir = join(cwd, "src/feature");
		mkdirSync(dir);
		writeFileSync(join(dir, ".oxlintrc.json"), '{"extends":["../../.oxlintrc.json"],"rules":{"no-debugger":"error"}}');
		writeFileSync(join(dir, "log.ts"), "export function show() { debugger; }");
		const result = check(cwd, "src", "--", "npm", "run", "--silent", command, "--", "-f", "json");
		assert.equal(result.status, 1, result.lint);
		const report = JSON.parse(result.lint);
		assert.equal(report.number_of_files, 2);
		assert.deepEqual(report.diagnostics.map(d => d.code), ["eslint(no-debugger)"]);
	});

	test(command + " fails setup without root config", t => {
		const cwd = fixture(t, clean, { ...plain, ...typed });
		renameSync(join(cwd, ".oxlintrc.json"), join(cwd, "unused.json"));
		const result = check(cwd, "src", "--", "npm", "run", "--silent", command);
		assert.equal(result.status, 1, result.lint);
		assert.match(result.lint, /Failed to parse config .*NotFound/);
	});
}

test("JavaScript verification runs without kit-lint or TypeScript", t => {
	const cwd = fixture(t, clean, javascript);
	symlinkSync(process.execPath, join(cwd, "node"));
	symlinkSync(execFileSync("which", ["npm"], { encoding: "utf8" }).trim(), join(cwd, "npm"));
	const lint = execFileSync("npm", ["run", "verify"], {
		cwd, encoding: "utf8", env: { ...process.env, PATH: cwd + ":/usr/bin:/bin" },
	});
	assert.match(check(cwd, "src").scan, /no \.ts, \.tsx or \.jsx files/);
	assert.match(lint, /node --check src\/count.js/);
	assert.match(lint, /node count.test.js/);
	assert.doesNotMatch(lint, /tsc|oxlint/);
});

test("opted-in floating promises block while unsafe assertions warn", t => {
	const scripts = { ...plain, ...typed };
	const failure = fixture(t, clean + "\nPromise.resolve(1);", scripts);
	assert.match(verify(failure, 1).lint, /no-floating-promises\)/);
	const warning = fixture(t, clean + '\nexport const data = JSON.parse("{}") as { name: string };', scripts);
	assert.match(verify(warning).lint, /no-unsafe-type-assertion\)/);
});

test("adopted typed lint cannot silently skip a missing helper", t => {
	const cwd = fixture(t, clean, { ...plain, ...typed });
	copyOxlintWithoutHelper(cwd);
	// npm adds ancestor bin directories. Isolate the actual linter from their helpers.
	mkdirSync(join(cwd, "node_modules/.bin"));
	writeFileSync(join(cwd, "node_modules/.bin/oxlint"),
		'#!/bin/sh\nPATH="" exec "' + process.execPath + '" node_modules/oxlint/bin/oxlint "$@"\n', { mode: 0o755 });
	assert.match(verify(cwd, 1).lint, /Failed to find type-aware linter executable/);
});
