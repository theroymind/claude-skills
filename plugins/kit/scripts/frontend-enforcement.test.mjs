import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, realpathSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { check, project, requireRules } from "./frontend-fixture.mjs";

const file = "Draft.tsx";
const badType = 'export const count: number = "1";';
const clean = "export default () => <>Save</>;";
const flag = { source: "export function Draft({ showToolbar }: { showToolbar: boolean }) { return showToolbar ? <>Toolbar</> : null; }", rule: "kit(no-flag-props)", candidate: "shape-flag" };
const cases = [
	{ name: "string assigned to number", source: badType, typeError: "TS2322" },
	{ name: "explicit any", source: "export const count: any = 1;", rule: "typescript(no-explicit-any)", candidate: "any" },
	{ name: "project forbids flag props", strictFlags: true, ...flag },
	{ name: "missing lint config", source: clean, missingConfig: "missing.json" },
	{ name: "clean implementation", source: clean },
];

// Never inherit the caller's repository, hooks, signing settings or identity.
const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith("GIT_")));
env.GIT_CONFIG_NOSYSTEM = "1";
env.GIT_CONFIG_GLOBAL = "/dev/null";
env.GIT_AUTHOR_NAME = env.GIT_COMMITTER_NAME = "Fixture";
env.GIT_AUTHOR_EMAIL = env.GIT_COMMITTER_EMAIL = "fixture@example.invalid";
env.CHECK_FRONTEND = join(import.meta.dirname, "check-frontend.sh");

function run(cwd, expected, ...command) {
	const { status, stdout, stderr, error } = spawnSync(command[0], command.slice(1), { cwd, env, encoding: "utf8" });
	if (error) throw error;
	assert.equal(status, expected, `${command.join(" ")}\n${stdout}${stderr}`);
	return stdout + stderr;
}

function task(t, { source, missingConfig, strictFlags }) {
	const repo = realpathSync(project(t));
	if (strictFlags) requireRules(repo, "kit/no-flag-props");
	const tree = join(repo, ".claude/worktrees/task");
	const scripts = { typecheck: "tsc --noEmit", lint: missingConfig ? `oxlint -c ${missingConfig}` : "oxlint" };
	const compilerOptions = { strict: true, jsx: "preserve", types: [], skipLibCheck: true };
	writeFileSync(join(repo, "package.json"), JSON.stringify({ private: true, scripts }));
	writeFileSync(join(repo, "tsconfig.json"), JSON.stringify({ compilerOptions, files: [file] }));
	// A project-supplied gate. Kit installs no hook and chooses no command here.
	writeFileSync(join(repo, "pre-commit"), `#!/bin/sh
set -e
npm run --silent typecheck -- --listFiles
exec bash "$CHECK_FRONTEND" Draft.tsx -- npm run --silent lint -- -f json Draft.tsx
`, { mode: 0o755 });
	run(repo, 0, "git", "init", "-q", "--template=", "-b", "main");
	run(repo, 0, "git", "add", ".");
	run(repo, 0, "git", "commit", "-qm", "base");
	run(repo, 0, "git", "worktree", "add", "-q", "-b", "task", tree);
	writeFileSync(join(tree, file), source + "\n");
	run(tree, 0, "git", "add", file);
	return { repo, tree };
}

const lint = ["npm", "run", "--silent", "lint", "--", "-f", "json", file];

function verifyCommands(tree, { typeError, rule, missingConfig, candidate, severity = "error" }) {
	const types = run(tree, typeError ? 2 : 0, "npm", "run", "--silent", "typecheck", "--", "--listFiles");
	assert.ok(types.split("\n").includes(join(tree, file)), types);
	if (typeError) assert.match(types, /Draft\.tsx\(1,14\): error TS2322: Type 'string' is not assignable to type 'number'/);

	const status = missingConfig || (rule && severity === "error") ? 1 : 0;
	const direct = run(tree, status, ...lint);
	const combined = check(tree, file, "--", ...lint);
	assert.equal(combined.status, status, combined.lint);
	if (candidate) assert.ok(combined.scan.includes(`${file}:1: ${candidate}:`), combined.scan);
	else assert.match(combined.scan, /scan: no candidates in 1 files?\b/);

	if (missingConfig) {
		assert.match(direct, /Failed to parse config .*missing\.json.*NotFound/);
		assert.doesNotMatch(direct, /"diagnostics"/);
		assert.equal(combined.lint, direct);
		return;
	}
	const { number_of_files, diagnostics } = JSON.parse(direct);
	assert.equal(number_of_files, 1);
	const wrapped = JSON.parse(combined.lint);
	assert.equal(wrapped.number_of_files, 1);
	assert.deepEqual(wrapped.diagnostics, diagnostics);
	assert.deepEqual(diagnostics.map(d => [d.code, d.filename, d.severity]), rule ? [[rule, file, severity]] : []);
}

test("the default flag warning survives the wrapper with status zero", t => {
	const { tree } = task(t, flag);
	verifyCommands(tree, { ...flag, severity: "warning" });
});

const landScript = join(import.meta.dirname, "land.sh");
const land = ["sh", landScript, "task"];
const commit = ["commit", "-qm", "draft"];

function advanceTarget(repo) {
	run(repo, 0, "git", "commit", "--allow-empty", "-qm", "advance main");
}

function verifyGate(output, tree, failure) {
	assert.ok(output.includes(join(tree, file)), output);
	if (failure) {
		assert.ok(output.includes(failure), output);
		return;
	}
	assert.match(output, /scan: no candidates in 1 files?\b/);
	assert.match(output, /"number_of_files":\s*1\b/);
}

function head(cwd) {
	return run(cwd, 0, "git", "rev-parse", "HEAD");
}

function verifyBlocked(repo, tree, target, taskHead) {
	assert.equal(head(repo), target);
	assert.equal(head(tree), taskHead);
	assert.equal(run(tree, 0, "git", "branch", "--show-current"), "task\n");
}

function retryAfterFailure(repo, tree, target, failure, missingConfig) {
	const rejected = head(tree);
	const retry = run(repo, 1, ...land, "./pre-commit");
	verifyGate(retry, tree, failure);
	verifyBlocked(repo, tree, target, rejected);

	assert.match(run(repo, 1, ...land), /gate command required/);
	verifyBlocked(repo, tree, target, rejected);

	if (missingConfig) run(tree, 0, "git", "mv", ".oxlintrc.json", missingConfig);
	else writeFileSync(join(tree, file), clean + "\n");
	run(tree, 0, "git", "commit", "-qam", "fix verification failure");
	const corrected = head(tree);
	assert.match(run(repo, 1, ...land), /gate command required/);
	verifyBlocked(repo, tree, target, corrected);

	verifyGate(run(repo, 0, ...land, "./pre-commit"), tree);
	assert.equal(head(repo), corrected);
}

for (const fixture of cases) {
	test(fixture.name, (t) => {
		const { repo, tree } = task(t, fixture);
		verifyCommands(tree, fixture);

		const failure = fixture.typeError ?? fixture.missingConfig ?? fixture.rule;
		const status = failure ? 1 : 0;
		const hook = run(tree, status, "git", "-c", `core.hooksPath=${tree}`, ...commit);
		verifyGate(hook, tree, failure);
		if (failure) {
			assert.equal(head(tree), head(repo));
			run(tree, 0, "git", ...commit);
		}

		advanceTarget(repo);
		const target = head(repo);
		const landing = run(repo, status, ...land, "./pre-commit");
		assert.match(landing, /running the gates on the rebased tree/);
		verifyGate(landing, tree, failure);
		if (failure) {
			assert.match(landing, /the gates failed/);
			assert.equal(head(repo), target);
			assert.equal(run(tree, 0, "git", "rev-parse", "HEAD^"), target);
			retryAfterFailure(repo, tree, target, failure, fixture.missingConfig);
		}
		assert.equal(run(repo, 0, "git", "show", "HEAD:" + file), clean + "\n");
		assert.equal(existsSync(tree), false);
		run(repo, 1, "git", "show-ref", "--verify", "--quiet", "refs/heads/task");
		t.diagnostic(failure
			? `${failure} blocked the hook, landing and retry. Only the verified correction landed.`
			: "Typecheck, scan, lint, hook and rebased landing passed.");
	});
}

function landTypeError(t, { moved, gate }) {
	const { repo, tree } = task(t, { source: badType });
	run(tree, 0, "git", ...commit);
	if (moved) advanceTarget(repo);
	const output = run(repo, 0, ...land, ...gate);
	assert.equal(run(repo, 0, "git", "show", "HEAD:" + file), badType + "\n");
	return output;
}

test("an unchanged target skips even a supplied gate", (t) => {
	const output = landTypeError(t, { moved: false, gate: ["./pre-commit"] });
	assert.doesNotMatch(output, /running the gates|Draft\.tsx/);
});

test("pending gates stay with their task when another task lands", (t) => {
	const { repo, tree } = task(t, { source: clean });
	run(tree, 0, "git", ...commit);
	advanceTarget(repo);
	assert.match(run(repo, 1, ...land, "false"), /the gates failed/);
	const rejected = head(tree);

	const other = join(repo, ".claude/worktrees/other");
	run(repo, 0, "git", "worktree", "add", "-q", "-b", "other", other);
	run(other, 0, "git", "commit", "--allow-empty", "-qm", "independent change");
	const target = head(other);
	run(repo, 0, "sh", landScript, "other", "false");

	assert.match(run(repo, 1, ...land), /gate command required/);
	verifyBlocked(repo, tree, target, rejected);
	assert.match(run(repo, 1, ...land, "false"), /the gates failed/);
	assert.equal(run(tree, 0, "git", "rev-parse", "HEAD^"), target);
	const rebased = head(tree);
	assert.match(run(repo, 1, ...land), /gate command required/);
	verifyBlocked(repo, tree, target, rebased);
});

test("land finds Codex worktrees and refuses ambiguous names", (t) => {
	const { repo, tree } = task(t, { source: clean });
	run(tree, 0, "git", ...commit);
	const landed = head(tree);
	const codex = join(repo, ".codex/worktrees/task");
	run(repo, 0, "git", "worktree", "add", "-q", "-b", "other", codex);
	assert.match(run(repo, 1, ...land), /ambiguous worktree/);
	assert.notEqual(head(repo), landed);
	run(repo, 0, "git", "worktree", "remove", codex);
	run(repo, 0, "git", "worktree", "move", tree, codex);
	run(repo, 0, ...land);
	assert.equal(head(repo), landed);
	assert.equal(existsSync(codex), false);
});

test("a session whose own worktree sits beside its tasks can land them", (t) => {
	const { repo, tree } = task(t, { source: clean });
	run(tree, 0, "git", ...commit);
	const landed = head(tree);
	const session = join(repo, ".claude/worktrees/session");
	run(repo, 0, "git", "worktree", "add", "-q", "-b", "session", session);

	assert.match(run(tree, 1, ...land), /called from the worktree being landed/);
	run(session, 0, ...land);
	assert.equal(head(session), landed);
	assert.notEqual(head(repo), landed);
});

test("a moved target lands a type error when the caller omits the gate", (t) => {
	const output = landTypeError(t, { moved: true, gate: [] });
	assert.doesNotMatch(output, /running the gates|Draft\.tsx/);
});

test("a lint-only gate runs after rebase and lets the type error land", (t) => {
	const output = landTypeError(t, { moved: true, gate: ["bash", env.CHECK_FRONTEND, file, "--", ...lint] });
	assert.match(output, /running the gates on the rebased tree/);
	assert.match(output, /scan: no candidates in 1 files?\b/);
	assert.match(output, /"number_of_files":\s*1\b/);
});
