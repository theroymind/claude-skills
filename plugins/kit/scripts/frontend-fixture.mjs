import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const scripts = import.meta.dirname;
const template = join(scripts, "../templates/oxlint");

export function project(t, withLint = true) {
	const cwd = mkdtempSync(join(tmpdir(), "kit-frontend-"));
	t.after(() => rmSync(cwd, { recursive: true, force: true }));
	if (withLint) {
		cpSync(join(template, ".oxlintrc.json"), join(cwd, ".oxlintrc.json"));
		cpSync(join(template, "kit-lint"), join(cwd, "kit-lint"), { recursive: true });
	}
	return cwd;
}

export function check(cwd, file, ...args) {
	const options = { cwd, encoding: "utf8" };
	const scan = execFileSync("sh", [join(scripts, "scan.sh"), file], options);
	const result = spawnSync("bash", [join(scripts, "check-frontend.sh"), file, ...args], options);
	assert.ok(result.stdout.startsWith(scan), result.stderr || result.stdout);
	return { scan, status: result.status, lint: result.stdout.slice(scan.length) + result.stderr };
}
