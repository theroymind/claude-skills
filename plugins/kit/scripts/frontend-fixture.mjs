import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, realpathSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, dirname, join } from "node:path";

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
	const scan = execFileSync(process.execPath, [join(scripts, "scan.mjs"), file], options);
	const result = spawnSync("bash", [join(scripts, "check-frontend.sh"), file, ...args], options);
	assert.ok(result.stdout.startsWith(scan), result.stderr || result.stdout);
	return { scan, status: result.status, lint: result.stdout.slice(scan.length) + result.stderr };
}

export function requireRules(cwd, ...rules) {
	const path = join(cwd, ".oxlintrc.json");
	const config = JSON.parse(readFileSync(path, "utf8").replace(/^\s*\/\/.*$/gm, ""));
	for (const rule of rules) config.rules[rule] = "error";
	writeFileSync(path, JSON.stringify(config));
}

export function compare(t, sources, ...required) {
	const cwd = project(t);
	if (required.length) requireRules(cwd, ...required);
	const files = Object.keys(sources);
	for (const file of files) {
		const path = join(cwd, "src", file);
		mkdirSync(dirname(path), { recursive: true });
		writeFileSync(path, sources[file] + "\n");
	}
	const { scan, lint, status } = check(cwd, "src", "--", "oxlint", "-f", "json", "src");
	assert.ok(scan.includes(` in ${files.length} file`), scan);
	const { diagnostics, number_of_files } = JSON.parse(lint);
	assert.equal(number_of_files, files.length);
	assert.equal(status, diagnostics.some(d => d.severity === "error") ? 1 : 0, lint);
	return { cwd, scan, diagnostics };
}

// Oxlint can resolve a sibling helper even when PATH is empty.
export function copyOxlintWithoutHelper(cwd) {
	const bin = process.env.PATH.split(delimiter).map(dir => join(dir, "oxlint")).find(existsSync);
	const modules = join(dirname(realpathSync(bin)), "..", "..");
	for (const pkg of ["oxlint", "@oxlint"]) {
		cpSync(join(modules, pkg), join(cwd, "node_modules", pkg), { recursive: true });
	}
}
