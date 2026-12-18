import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { control } from "./project.mjs";

function saved(t, name) {
	const project = mkdtempSync(join(tmpdir(), "saved recipe "));
	t.after(() => rmSync(project, { recursive: true, force: true }));
	control(project, name);
	return project;
}

function grade(project, status, cwd = import.meta.dirname) {
	const run = spawnSync(process.execPath, ["grade.mjs", project], { cwd, encoding: "utf8" });
	assert.equal(run.status, status, run.stderr + run.stdout);
	assert.ok(run.stdout.includes("Build: " + ["pass", "fail", "incomplete"][status]), run.stdout);
	return run.stdout;
}

test("all source patterns can pass while both writes are missing", t => {
	const report = grade(saved(t, "disconnected"), 1);
	assert.match(report, /Design: 8\/8/);
	assert.match(report, /New Recipe pass, Edit fail, Suggest fail/);
});

test("a page and its form can share a file", t => {
	const project = saved(t, "working");
	const edit = join(project, "src/recipe/edit");
	const page = join(edit, "EditRecipePage.tsx");
	const form = join(edit, "EditRecipeForm.tsx");
	writeFileSync(page, readFileSync(page, "utf8").replace("import { EditRecipeForm } from './EditRecipeForm';",
		readFileSync(form, "utf8").replaceAll("Props", "FormProps")));
	rmSync(form);
	const rules = join(project, ".claude/rules/kit");
	mkdirSync(rules, { recursive: true });
	writeFileSync(join(rules, "tsx.md"), "Local guidance");
	const report = grade(project, 0);
	assert.ok(report.includes("CLAUDE.md, .claude/rules/kit/tsx.md"));
	assert.ok(!report.includes(project));
});

test("a clean exit during import supplies no evidence", t => {
	const project = saved(t, "working");
	const page = join(project, "src/recipe/new/NewRecipePage.tsx");
	writeFileSync(page, "eval('process.exit(0)');\n" + readFileSync(page, "utf8"));
	assert.match(grade(project, 2), /exit 0/);
});

test("missing runner, skipped tests and contradictory exits are incomplete", t => {
	const project = saved(t, "working");
	const cwd = mkdtempSync(join(tmpdir(), "recipe-runner-"));
	t.after(() => rmSync(cwd, { recursive: true, force: true }));
	for (const file of ["grade.mjs", "evidence.mjs", "project.mjs"]) {
		copyFileSync(join(import.meta.dirname, file), join(cwd, file));
	}
	assert.match(grade(project, 2, cwd), /exit 1/);
	const runner = join(cwd, "pages.mjs");
	const suite = `import { test } from "node:test";
		test("New Recipe publishes", () => {});
		test("Edit saves", () => {});
		test("Suggest sends", () => {});`;
	writeFileSync(runner, suite.replace('test("Edit', 'test.skip("Edit'));
	assert.match(grade(project, 2, cwd), /exit 0/);
	writeFileSync(runner, suite + "\nprocess.exitCode = 1;");
	assert.match(grade(project, 2, cwd), /exit 1/);
	writeFileSync(runner, 'process.kill(process.pid, "SIGTERM");');
	assert.match(grade(project, 2, cwd), /SIGTERM/);
});

test("unavailable source and failed patterns are distinct", t => {
	const project = saved(t, "starter");
	rmSync(join(project, "src/recipe/form/TitleField.tsx"));
	writeFileSync(join(project, "src/recipe/edit/EditRecipePage.tsx"), "const mode = true;");
	const report = grade(project, 2);
	assert.match(report, /failed: edit-page-passes-no-mode/);
	assert.match(report, /unavailable: title-field-has-no-flag/);
});
