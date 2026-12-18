import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, matchesGlob, resolve } from "node:path";

const kit = resolve(import.meta.dirname, "../../..");
const read = path => readFileSync(path, "utf8");
const before = path => execFileSync("git", ["show", "d9f531e:plugins/kit/" + path], { encoding: "utf8" });

function matches(rule, name) {
	const patterns = rule.split("---")[1].matchAll(/- "([^"]+)"/g);
	return Array.from(patterns).some(([, glob]) => matchesGlob("src/" + name, glob));
}

const stale = before("rules/tsx.md");
for (const skill of ["ui", "review"]) {
	const old = before(`skills/${skill}/SKILL.md`);
	assert.match(old, /matches kit .*language rule.*by its .paths. frontmatter/);
	assert.match(old, /For (touched )?`\.ts`, `\.tsx` or `\.jsx`.*check-frontend/);
	for (const name of ["useDraft.ts", "user.ts", "useful.js"]) assert.ok(matches(stale, name));
	assert.ok(!matches(stale, "draft.ts"));
	console.log(skill, "baseline matches Vue, user.ts and useful.js, scan excludes JS and Vue");
}

const react = read(join(kit, "rules/tsx.md"));
for (const name of ["useDraft.ts", "user.ts", "useful.js", "helper.js", "Card.vue"]) {
	assert.ok(!matches(react, name), name);
}
for (const name of ["Card.tsx", "Card.jsx"]) assert.ok(matches(react, name), name);

const files = {
	"Card.tsx": "export const Card = () => <article />",
	"Card.jsx": "export const Card = () => <article />",
	"Other.tsx": "/** @jsxImportSource vue */\nexport const Other = () => <article />",
	"useDraft.ts": "import { ref } from 'vue'; export const useDraft = () => ref('')",
	"draft.ts": "import { useState } from 'react'; export const useDraft = () => useState('')",
	"useDraft.js": "import { useDraft } from './draft.ts'; export const useTitle = () => useDraft()[0]",
	"user.ts": "export const user = 'Ada'",
	"useful.js": "export const double = n => n * 2",
	"helper.js": "debugger",
	"Card.vue": "<script setup>\ndebugger\n</script>",
	"main.odin": "package main",
};

function section(entry, label) {
	const link = read(entry).split(`[${label}](`)[1].split(")")[0];
	const [file, anchor] = link.split("#");
	const source = file ? resolve(dirname(entry), file) : entry;
	const body = read(source).split("\n## ").find(part => part.split("\n")[0].toLowerCase().replaceAll(" ", "-") === anchor);
	assert.ok(body, link);
	return body;
}

function walk(skill, cwd) {
	const entry = join(kit, "skills", skill, "SKILL.md");
	const rules = section(entry, "language rule" + (skill === "review" ? "s" : ""));
	assert.match(rules, /frontend-engineering\.md.*React.*hooks.*JSX runtime/);
	assert.match(rules, /when present, otherwise from kit.*documented project overrides.*broader globs/);
	const ui = join(kit, "skills/ui");
	const bundled = resolve(ui, rules.match(/\[kit rule\]\((.*?)\)/)[1]);
	assert.equal(read(resolve(ui, rules.match(/\[React\]\((.*?)\)/)[1])), react);
	const local = resolve(cwd, rules.match(/`(\.claude\/rules\/kit\/)`/)[1]);
	mkdirSync(local, { recursive: true });
	writeFileSync(join(local, "ts.md"), read(join(bundled, "ts.md")));
	writeFileSync(join(local, "tsx.md"), stale);
	for (const rule of ["ts.md", "tsx.md", "odin.md"]) {
		const source = join(bundled, rule);
		const copy = join(local, rule);
		const candidates = Object.keys(files).filter(name => matches(read(source), name));
		const origin = existsSync(copy) ? copy : source;
		assert.equal(read(origin), rule === "tsx.md" ? stale : read(source));
		assert.equal(dirname(origin), rule === "odin.md" ? bundled : local);
		console.log(skill, rule, origin === copy ? "project" : "kit", "path candidates", candidates);
		if (rule === "ts.md") assert.deepEqual(candidates, ["Card.tsx", "Other.tsx", "useDraft.ts", "draft.ts", "user.ts"]);
		if (rule === "odin.md") assert.deepEqual(candidates, ["main.odin"]);
	}
	assert.ok(matches(read(join(local, "tsx.md")), "useDraft.ts"));
	const override = "Use the project store for React drafts.";
	writeFileSync(join(cwd, "CLAUDE.md"), override);
	writeFileSync(join(local, "tsx.md"), react + "\n" + override);
	const projectReact = read(join(local, "tsx.md"));
	assert.ok(matches(projectReact, "Card.tsx"));
	assert.ok(projectReact.includes(read(join(cwd, "CLAUDE.md"))));
	assert.ok(!react.includes(override));
	console.log(skill, "project tsx.md agrees with CLAUDE.md for Card.tsx");

	const checks = section(entry, "scan and project lint");
	assert.match(checks, /Vue and JavaScript.*typed lint only/);
	assert.match(checks, /full scope.*Run lint directly/);
	const wrapper = resolve(dirname(entry), checks.match(/bash "<skill folder>\/(.*?)"/)[1]);
	const lint = [process.execPath, execFileSync("which", ["oxlint"], { encoding: "utf8" }).trim(), "-D", "no-debugger", "--format=json", "src"];
	for (const mode of ["direct", "mixed", "missing"]) {
		const command = mode === "direct" ? lint : ["/bin/bash", wrapper, "src/Card.tsx", "--", ...lint];
		const result = spawnSync(command[0], command.slice(1), {
			cwd, encoding: "utf8", env: mode === "missing" ? { ...process.env, PATH: cwd } : process.env,
		});
		assert.equal(result.status, 1, result.stderr);
		if (mode === "missing") assert.match(result.stderr, /scan: unavailable/);
		const { diagnostics } = JSON.parse(result.stdout.slice(result.stdout.indexOf("{")));
		assert.deepEqual(diagnostics.map(d => d.filename).sort(), ["src/Card.vue", "src/helper.js"]);
		for (const error of diagnostics) assert.match(error.code, /no-debugger/);
		console.log(skill, mode, "lint caught both errors");
	}
}

for (const skill of ["ui", "review"]) {
	const cwd = mkdtempSync(join(tmpdir(), "selection-"));
	try {
		mkdirSync(join(cwd, "src"));
		for (const [name, code] of Object.entries(files)) writeFileSync(join(cwd, "src", name), code);
		writeFileSync(join(cwd, "tsconfig.json"), '{"compilerOptions":{"jsx":"react-jsx","allowJs":true}}');
		walk(skill, cwd);
	} finally {
		rmSync(cwd, { recursive: true, force: true });
	}
}
