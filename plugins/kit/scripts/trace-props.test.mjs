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
		{ cwd, encoding: "utf8" });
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
