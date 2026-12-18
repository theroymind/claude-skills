import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, cpSync, mkdirSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { check, copyOxlintWithoutHelper, project, requireRules } from "./frontend-fixture.mjs";

const composer = "MessageComposer.tsx";

function composerProject(t) {
	const cwd = project(t);
	cpSync(join(import.meta.dirname, "../evals/sources/composer/before/src/composer", composer), join(cwd, composer));
	return cwd;
}

test("strict project lint keeps rule violations and the scan reports onEmptyChange once", (t) => {
	const cwd = composerProject(t);
	requireRules(cwd, "kit/no-flag-props", "react/no-array-index-key");
	const { scan, status, lint } = check(cwd, composer, "--", "oxlint", "-f", "json", composer);
	assert.equal(status, 1, lint);
	const { diagnostics } = JSON.parse(lint);
	assert.ok(diagnostics.some(({ code, severity }) => severity === "error" && code === "kit(no-flag-props)"));
	assert.ok(diagnostics.some(({ code, severity }) => severity === "error" && code === "react(no-array-index-key)"));
	assert.deepEqual(scan.match(/^.*: mirror-callback:/gm), ["MessageComposer.tsx:42: mirror-callback:"]);
	assert.match(scan, /: repeated-switch:/);
});

test("without kit-lint the full scan includes overlapping and scan-only checks on one line", (t) => {
	const cwd = project(t, false);
	writeFileSync(join(cwd, "Props.tsx"), `type Props = { title: string; onEmptyChange: (empty: boolean) => void };
export function Editor(props: Props) { return <input/>; }`);
	const { scan, status, lint } = check(cwd, "Props.tsx");
	assert.equal(status, 0);
	assert.equal(lint, "");
	assert.match(scan, /:1: text-prop:/);
	assert.match(scan, /:1: mirror-callback:/);
	assert.match(scan, /scan: 2 candidates in 1 files?\b/);
});

test("passing lint leaves scan-only checks and partially covered flags visible", (t) => {
	const cwd = project(t);
	writeFileSync(join(cwd, "Draft.tsx"), `import { createContext, useState } from "react";
type Draft = {
	mode: 'write' | 'edit';
	withToolbar: boolean;
	onEmptyChange: (empty: boolean) => void;
};
const DraftContext = createContext(null);
function Editor(props: Draft) {
  const [text, update] = useState("");
  return <DraftContext value={{ text, update }} />;
}
`);
	const { scan, status, lint } = check(cwd, "Draft.tsx", "--", "oxlint", "-f", "json", "Draft.tsx");
	assert.equal(status, 0, lint);
	assert.deepEqual(JSON.parse(lint).diagnostics, []);
	for (const name of ["mode-prop", "shape-flag", "mirror-callback", "setter-in-context"]) {
		assert.ok(scan.includes(`: ${name}:`), scan);
	}
});

test("clean input completes both passes", (t) => {
	const cwd = project(t);
	writeFileSync(join(cwd, "Clean.tsx"), "export default () => <button>Save</button>;\n");
	const { scan, status, lint } = check(cwd, "Clean.tsx", "--", "oxlint", "-f", "json", "Clean.tsx");
	assert.equal(status, 0, lint);
	assert.match(scan, /scan: no candidates/);
	assert.deepEqual(JSON.parse(lint).diagnostics, []);
});

test("a missing lint command preserves scan evidence and fails even on clean TSX", (t) => {
	const cwd = project(t, false);
	writeFileSync(join(cwd, "Clean.tsx"), "export default () => <>Save</>;\n");
	const { scan, status, lint } = check(cwd, "Clean.tsx", "--", "./missing-lint");
	assert.match(scan, /scan: no candidates in 1 files?\b/);
	assert.ok(status > 0, lint);
	assert.match(lint, /missing-lint/);
	assert.doesNotMatch(lint, /"diagnostics"/);
});

test("a broken lint configuration also exits 1 but preserves the failure reason and full scan", (t) => {
	const { scan, status, lint } = check(composerProject(t), composer, "--", "oxlint", "-f", "json", "-c", "missing.json", composer);
	assert.equal(status, 1, lint);
	assert.match(lint, /missing\.json/);
	assert.doesNotMatch(lint, /"diagnostics"/);
	assert.match(scan, /:42: mirror-callback:/);
});

function wrapper(cwd, args, env = process.env) {
	return spawnSync("bash", [join(import.meta.dirname, "check-frontend.sh"), ...args], {
		cwd, env, encoding: "utf8",
	});
}

const failingCommand = ["--", "sh", "-c", "echo project-output; echo project-error >&2; exit 7"];

test("literal paths, overlapping targets and excluded inputs have deterministic coverage", t => {
	const cwd = project(t, false);
	const names = ["with space", "tab\there", "a:b", "a'b", 'a"b', "-option", "line\nbreak", "[brackets]"];
	for (const name of names) writeFileSync(join(cwd, name + ".ts"), "export enum State { Idle }");
	for (const file of ["types.d.ts", "a.test.tsx", "b.spec.ts", "c.stories.jsx", "notes.md"]) {
		writeFileSync(join(cwd, file), "enum Hidden { One }");
	}
	mkdirSync(join(cwd, "node_modules"));
	writeFileSync(join(cwd, "node_modules/ignore.ts"), "enum Hidden { One }");
	symlinkSync(".", join(cwd, "loop"));
	const result = wrapper(cwd, [".", "-option.ts", "./a:b.ts"]);
	assert.equal(result.status, 0, result.stderr);
	assert.equal(result.stdout, wrapper(cwd, ["a:b.ts", "."]).stdout);
	assert.match(result.stdout, /8 candidates in 8 files, 7 excluded/);
	assert.equal(result.stdout.match(/:1: enum:/g).length, names.length);
	assert.match(result.stdout, /"line\\nbreak\.ts":1: enum/);
	assert.match(result.stdout, /a:b\.ts:1: enum/);
	const empty = wrapper(cwd, ["types.d.ts"]);
	assert.equal(empty.status, 0);
	assert.match(empty.stdout, /no \.ts, \.tsx or \.jsx files/);
	assert.doesNotMatch(empty.stdout, /no candidates/);
});

test("discovery and parse failures preserve good evidence and the project command", t => {
	const cwd = project(t, false);
	writeFileSync(join(cwd, "Good.ts"), "const item = items!.current;");
	writeFileSync(join(cwd, "Broken.ts"), "const broken = {");
	writeFileSync(join(cwd, "Suppressed.ts"), "/* oxlint-disable */\nenum Hidden { Yes }");
	const args = [".", "Missing.ts"];
	const solo = wrapper(cwd, args);
	assert.equal(solo.status, 1);
	assert.match(solo.stdout, /Good\.ts:1: non-null/);
	assert.match(solo.stderr, /Broken\.ts: .*Expected/);
	assert.match(solo.stderr, /Missing\.ts: .*ENOENT/);
	assert.match(solo.stderr, /Suppressed\.ts: no completion/);
	assert.match(solo.stderr, /incomplete .*1 candidate in 1 file, 0 excluded, 3 failed/);
	assert.doesNotMatch(solo.stdout, /no candidates/);
	const combined = wrapper(cwd, [...args, ...failingCommand]);
	assert.equal(combined.status, 7);
	assert.equal(combined.stdout, solo.stdout + "project-output\n");
	assert.equal(combined.stderr, solo.stderr + "project-error\n");
	assert.equal(wrapper(cwd, [...args, "--", "true"]).status, 0);
});

test("unreadable files and untraversable directories cannot produce a clean scan", t => {
	const cwd = project(t, false);
	const file = join(cwd, "Hidden.ts");
	const dir = join(cwd, "private");
	writeFileSync(file, "enum Missing { One }");
	mkdirSync(dir);
	writeFileSync(join(dir, "AlsoHidden.ts"), "enum Missing { Two }");
	if (process.getuid() === 0) return t.skip("Unix root bypasses permission checks");
	chmodSync(file, 0);
	chmodSync(dir, 0);
	try {
		const result = wrapper(cwd, ["."]);
		assert.equal(result.status, 1);
		assert.match(result.stderr, /Hidden\.ts: .*EACCES/);
		assert.match(result.stderr, /private: .*EACCES/);
		assert.match(result.stderr, /incomplete .*0 files, 0 excluded, 2 failed/);
		assert.doesNotMatch(result.stdout, /no candidates|no \.ts/);
	} finally {
		chmodSync(file, 0o600);
		chmodSync(dir, 0o700);
	}
	assert.match(wrapper(cwd, ["."]).stdout, /2 candidates in 2 files/);
});

test("missing Node or Oxlint never skips a project command, and local Oxlint works off PATH", t => {
	const cwd = project(t, false);
	writeFileSync(join(cwd, "Probe.ts"), "export enum Probe { One }");
	const bin = join(cwd, "bin");
	mkdirSync(bin);
	for (const tool of ["bash", "sh", "dirname"]) {
		symlinkSync(tool === "dirname" ? "/usr/bin/dirname" : "/bin/" + tool, join(bin, tool));
	}
	const env = { PATH: bin };
	for (const tool of ["Node.js", "Oxlint"]) {
		const alone = wrapper(cwd, ["Probe.ts"], env);
		assert.ok(alone.status > 0);
		assert.ok(alone.stderr.includes(tool), alone.stderr);
		assert.doesNotMatch(alone.stdout, /no candidates/);
		const combined = wrapper(cwd, ["Probe.ts", ...failingCommand], env);
		assert.equal(combined.status, 7);
		assert.equal(combined.stdout, "project-output\n");
		assert.match(combined.stderr, /project-error/);
		if (tool === "Node.js") symlinkSync(process.execPath, join(bin, "node"));
	}
	copyOxlintWithoutHelper(cwd);
	const local = wrapper(cwd, ["Probe.ts"], env);
	assert.equal(local.status, 0, local.stderr);
	assert.match(local.stdout, /Probe\.ts:1: enum/);
});

test("the advisory pass covers explicit inputs while project lint keeps ignores and nested rules", t => {
	const cwd = project(t);
	const nested = join(cwd, "src/feature");
	mkdirSync(nested, { recursive: true });
	writeFileSync(join(cwd, "src/Ignored.ts"), "const name = user!.name;");
	writeFileSync(join(nested, ".oxlintrc.json"), JSON.stringify({
		categories: { correctness: "off" }, rules: { "no-debugger": "error" },
	}));
	writeFileSync(join(nested, "Nested.ts"), "enum State { Ready }\ndebugger;");
	const result = check(cwd, "src", "--", "oxlint", "--ignore-pattern", "src/Ignored.ts", "-f", "json", "src");
	assert.match(result.scan, /Ignored\.ts:1: non-null/);
	assert.match(result.scan, /Nested\.ts:1: enum/);
	assert.match(result.scan, /2 candidates in 2 files/);
	assert.equal(result.status, 1);
	const report = JSON.parse(result.lint);
	assert.equal(report.number_of_files, 1);
	assert.deepEqual(report.diagnostics.map(d => d.code), ["eslint(no-debugger)"]);
});
