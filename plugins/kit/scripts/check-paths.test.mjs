import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";

const script = join(import.meta.dirname, "check-paths.mjs");

function write(folder, files) {
	for (const [name, text] of Object.entries(files)) {
		mkdirSync(dirname(join(folder, name)), { recursive: true });
		writeFileSync(join(folder, name), text);
	}
}

function temporaryFolder(t) {
	const folder = mkdtempSync(join(tmpdir(), "check-paths-"));
	t.after(() => rmSync(folder, { recursive: true, force: true }));
	return folder;
}

function repo(t, files) {
	const root = temporaryFolder(t);
	execFileSync("git", ["init", "--quiet", root]);
	write(root, {
		"docs/plan.md": "# Plan",
		"sim/rocket/CLAUDE.md": "# Rocket",
		"sim/rocket/docs/landing-sites.md": "# Landing sites",
		...files,
	});
	return root;
}

function check(cwd, ...args) {
	const { status, stdout, stderr } = spawnSync(process.execPath, [script, ...args], { cwd, encoding: "utf8" });
	const problems = stderr.trim().split("\n").filter(Boolean).map((line) => line.split(": ").slice(0, 2).join(": "));
	return { status, problems, stdout };
}

function assertPasses(root, ...args) {
	const { status, problems } = check(root, ...args);
	assert.deepEqual(problems, []);
	assert.equal(status, 0);
}

test("a brief outside the repo fails on both paths that misled an agent", (t) => {
	const root = repo(t);
	const outside = temporaryFolder(t);
	write(outside, { "brief.md": "Read `sim/CLAUDE.md` and `docs/landing-sites.md`, then `sim/rocket/docs/landing-sites.md:1`." });
	const { status, problems } = check(outside, "--root", root, "brief.md");
	assert.equal(status, 1);
	assert.deepEqual(problems.map((problem) => problem.split(": ")[1]), ["sim/CLAUDE.md", "docs/landing-sites.md"]);
});

test("a path resolves from the repo root or the file's own folder", (t) => {
	assertPasses(repo(t, { "sim/rocket/notes.md": "See `docs/landing-sites.md`, `docs/plan.md` and `sim/rocket/`." }));
});

test("links fail on a missing file or heading", (t) => {
	const root = repo(t, { "README.md": "[a](docs/plan.md#plan) [b](docs/gone.md) [c](docs/plan.md#gone) [d](https://example.com/x)" });
	assert.deepEqual(check(root).problems, ["README.md: docs/gone.md", "README.md: docs/plan.md#gone"]);
});

test("code that is not clearly a repo path passes", (t) => {
	assertPasses(repo(t, {
		".gitignore": "docs/output/\n",
		"README.md": [
			"`make docs/gone` `docs/*.md` `docs/<name>.md` `docs/NAME.md` `docs/works_WORLD.txt` `origin/master` `gone.md`",
			"`https://example.com/docs/gone.md` `/docs/gone.md` `../docs/gone.md` `./gone` `docs/output/` `docs/output/shot.png`",
			"```\n`docs/gone.md`\n```",
		].join("\n"),
	}));
});

test("a path one note calls new passes in every note until work creates it", (t) => {
	const root = repo(t, {
		"docs/feature.md": "A new `sim/freight/` package owns windows.",
		"docs/task.md": "Test `sim/freight/windows.txt` in `sim/freight`. Leave `sim/freighter` alone.",
	});
	assert.deepEqual(check(root).problems, ["docs/task.md: sim/freighter"]);
});

test("a plugin's docs name paths of the project it is installed in", (t) => {
	assertPasses(repo(t, {
		"plugins/kit/.claude-plugin/plugin.json": "{}",
		"plugins/kit/references/artifacts.md": "Intent lives in `docs/intent.md`.",
	}));
});
