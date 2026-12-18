import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, realpathSync, symlinkSync, writeFileSync } from "node:fs";
import { delimiter, dirname, join } from "node:path";
import test from "node:test";
import { project } from "./frontend-fixture.mjs";

function fixture(t) {
	const cwd = project(t, false);
	cpSync(join(import.meta.dirname, "../evals/sources/prop-tracing"), cwd, { recursive: true });
	const tsc = process.env.PATH.split(delimiter).map(dir => join(dir, "tsc")).find(existsSync);
	assert.ok(tsc, "missing fixture tsc on PATH");
	mkdirSync(join(cwd, "node_modules"));
	symlinkSync(join(dirname(realpathSync(tsc)), ".."), join(cwd, "node_modules/typescript"));
	return cwd;
}

function run(cwd, ...files) {
	return spawnSync(process.execPath, [join(import.meta.dirname, "trace-props.mjs"), "tsconfig.json", ...files],
		{ cwd, encoding: "utf8", maxBuffer: 4 * 1024 * 1024 });
}

function trace(cwd, ...files) {
	const result = run(cwd, ...files);
	assert.equal(result.status, 0, result.stderr);
	return JSON.parse(result.stdout);
}

test("middle filter preserves callers, aliases and separate local reads", t => {
	const cwd = fixture(t);
	const report = trace(cwd, "Workspace.tsx");
	assert.deepEqual(report, trace(cwd));
	assert.equal(report.check, "forwarded-props");
	assert.deepEqual(report.incomplete, []);
	assert.deepEqual(report.analyzed, ["App.tsx", "Direct.tsx", "List.tsx", "Workspace.tsx"]);
	assert.deepEqual(report.exclude, ["Ignored.tsx"]);
	assert.deepEqual(report.paths, [
		[
			{ at: "App.tsx:5", column: 18, to: "Workspace.onToggleMute", reads: [] },
			{ at: "Workspace.tsx:9", column: 5, to: "Row.onMute", reads: ["List.tsx:3 onClick"] },
		],
		[
			{ at: "App.tsx:5", column: 38, to: "Workspace.currentUserId", reads: ["Workspace.tsx:7 key", "Workspace.tsx:8 className"] },
			{ at: "Workspace.tsx:10", column: 5, to: "Row.user", reads: ["List.tsx:4"] },
		],
	]);
	assert.deepEqual(trace(cwd, "Direct.tsx").paths, []);
});

test("partial output retains known hops and is stable", t => {
	const cwd = fixture(t);
	writeFileSync(join(cwd, "Ignored.tsx"), "export {}");
	writeFileSync(join(cwd, "Broken.tsx"), `
import { Missing } from "./missing";
import { Workspace } from "./Workspace";
export function Caller({ id, extra }) {
  return <Workspace currentUserId={id} {...extra} onToggleMute={() => {}} />;
}
export function Rest({ ...props }) { return <button {...props} />; }
export function Start() { return <Rest onClick={() => {}} />; }
export function Relay({ id }) { return <Missing value={id} />; }
`);
	const report = trace(cwd, "Ignored.tsx", "Broken.tsx");
	assert.deepEqual(report, trace(cwd, "Ignored.tsx", "Broken.tsx"));
	assert.ok(report.paths.some(path => path.at(-1).to === "Row.user"));
	assert.ok(report.paths.some(path => path.at(-1).to === "Missing.value"));
	assert.ok(report.paths.some(([step]) => step.to === "Rest.onClick" && step.unknown));
	assert.match(report.incomplete.join("\n"), /Ignored.tsx/);
	assert.match(report.incomplete.join("\n"), /Broken.tsx:5 .*spread/);
	assert.match(report.incomplete.join("\n"), /Broken.tsx:2 .*missing/);
});

test("distinct render sites survive and recursion stops", t => {
	const cwd = fixture(t);
	writeFileSync(join(cwd, "Loop.tsx"), `
function Loop({ id }) {
  return <><Loop id={id} /><Loop id={id} /></>;
}
export function Caller() { return <Loop id="one" />; }
`);
	const report = trace(cwd, "Loop.tsx");
	assert.equal(report.paths.length, 2);
	assert.notDeepEqual(...report.paths);
	assert.match(report.incomplete.join("\n"), /cycle/);
});

test("configuration and compiler failures cannot look clean", t => {
	const cwd = project(t, false);
	function fails(pattern) {
		const result = run(cwd);
		assert.equal(result.status, 1);
		assert.equal(result.stdout, "");
		assert.match(result.stderr, pattern);
	}
	fails(/tsconfig.json/);
	writeFileSync(join(cwd, "tsconfig.json"), "{}");
	mkdirSync(join(cwd, "node_modules/typescript"), { recursive: true });
	writeFileSync(join(cwd, "node_modules/typescript/package.json"), '{"main":"missing.js"}');
	fails(/TypeScript/);
	const refs = fixture(t);
	writeFileSync(join(refs, "tsconfig.json"), '{"files":[],"references":[{"path":"./lib"}]}');
	assert.match(run(refs).stderr, /project references/);
});

for (const [config, diagnostic] of [
	[{ files: ["Direct.tsx", "Missing.tsx"] }, /Missing\.tsx/],
	[{ compilerOptions: { jsx: "preserve", jsxFactory: "1" } }, /jsxFactory/],
]) {
	test(`rejects invalid project with ${diagnostic}`, t => {
		const cwd = fixture(t);
		writeFileSync(join(cwd, "tsconfig.json"), JSON.stringify(config));
		const result = run(cwd);
		assert.equal(result.status, 1);
		assert.equal(result.stdout, "");
		assert.match(result.stderr, diagnostic);
	});
}

test("a render helper captures a later const through another alias", t => {
	const cwd = fixture(t);
	writeFileSync(join(cwd, "Later.tsx"), `
function Leaf({ onAction }) { return <button onClick={onAction} />; }
function Later({ onSave }) {
  function renderButton() {
    const action = save;
    return <Leaf onAction={action} />;
  }
  const save = onSave;
  return renderButton();
}
function Caller() { return <Later onSave={() => {}} />; }
`);
	const { paths, incomplete } = trace(cwd, "Later.tsx");
	assert.deepEqual(incomplete, []);
	assert.deepEqual(paths.map(path => path.map(step => step.to)), [["Later.onSave", "Leaf.onAction"]]);
	assert.deepEqual(paths[0][0].reads, []);
	assert.deepEqual(paths[0][1].reads, ["Later.tsx:2 onClick"]);
});

test("a named function expression has one input per prop", t => {
	const cwd = fixture(t);
	writeFileSync(join(cwd, "Named.tsx"), `
function Leaf({ action }) { return <button onClick={action} />; }
const Named = function Named({ save }) { return <Leaf action={save} />; };
function Caller() { return <Named save={() => {}} />; }
`);
	const { paths } = trace(cwd, "Named.tsx");
	assert.deepEqual(paths.map(path => path.map(step => step.at)), [["Named.tsx:4", "Named.tsx:3"]]);
});

test("repeated renders retain complete paths within a budget and skip unrelated branches", t => {
	const cwd = fixture(t);
	const levels = Array.from({ length: 10 }, (_, i) =>
		`function L${i}({ v }) { return <><L${i + 1} v={v}/><L${i + 1} v={v}/></>; }`);
	writeFileSync(join(cwd, "Cascade.tsx"), [
		"function Entry() { return <L0 v='yes' />; }", ...levels,
		"function L10({ v }) { return <>{v}</>; }",
	].join("\n"));
	const { paths, incomplete } = trace(cwd, "Cascade.tsx");
	assert.match(incomplete.join("\n"), /truncated/);
	assert.ok(paths.length > 0 && paths.length < 1024);
	assert.ok(paths.every(path => path.length === 11 && path.at(-1).reads[0] === "Cascade.tsx:12"));
	assert.equal(new Set(paths.map(path => JSON.stringify(path))).size, paths.length);
	const filtered = trace(cwd, "List.tsx");
	assert.deepEqual(filtered.paths.map(path => path.map(step => step.at)), [
		["App.tsx:5", "Workspace.tsx:9"],
		["App.tsx:5", "Workspace.tsx:10"],
	]);
	assert.deepEqual(filtered.incomplete, []);
});
