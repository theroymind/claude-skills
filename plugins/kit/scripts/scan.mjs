import { spawnSync } from "node:child_process";
import { accessSync, constants, readdirSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { basename, dirname, join, relative, resolve } from "node:path";

// Keep the review vocabulary independent of Oxlint's diagnostic codes.
const checks = {
	"react(no-multi-comp)": "several-components",
	"react(no-array-index-key)": "index-key",
	"jsx-a11y(no-static-element-interactions)": "click-on-static",
	"jsx-a11y(no-noninteractive-element-interactions)": "click-on-static",
	"jsx-a11y(click-events-have-key-events)": "click-on-static",
	"typescript(no-explicit-any)": "any",
	"typescript(no-non-null-assertion)": "non-null",
	"kit(no-enum)": "enum",
	"kit(no-text-props)": "text-prop",
	"kit(no-content-props)": "content-prop",
	"kit(no-flag-props)": "shape-flag",
	"kit(no-raw-colour)": "raw-colour",
	"kit(no-inline-spacing)": "inline-style",
	"kit(no-imperative-handle)": "ref-handle",
	"scan(through-unknown)": "any",
};

const files = new Set();
const excluded = new Set();
const failures = new Map();
const candidates = [];
const completed = new Set();

function display(text) {
	return /\p{Cc}/u.test(text) ? JSON.stringify(text) : text;
}

function discover(path, entry) {
	try {
		// Only follow a symlink when explicitly selected. Never recurse through directory links.
		const info = entry ?? statSync(path);
		const name = basename(path);
		if (info.isDirectory() && !["node_modules", "dist", "build", ".git"].includes(name)) {
			for (const child of readdirSync(path, { withFileTypes: true })) discover(join(path, child.name), child);
		} else if (info.isFile() && /\.(tsx?|jsx)$/.test(name) && !/\.(test|spec|stories)\.|\.d\.ts$/.test(name)) {
			accessSync(path, constants.R_OK);
			files.add(path);
		} else {
			excluded.add(path);
		}
	} catch (error) {
		failures.set(path, error.message);
	}
}

// npm scripts add .bin to PATH, but the kit wrapper also runs directly in a project.
function oxlint() {
	const project = createRequire(resolve("package.json"));
	try {
		const pkg = project.resolve("oxlint/package.json");
		return [process.execPath, join(dirname(pkg), "bin/oxlint")];
	} catch (error) {
		if (error.code !== "MODULE_NOT_FOUND") throw error;
		return ["oxlint"];
	}
}

function analyze(paths) {
	const [bin, ...args] = oxlint();
	const config = join(import.meta.dirname, "scan/oxlint.json");
	const run = spawnSync(bin, [...args, "-c", config, "--no-ignore", "-f", "json", ...paths], {
		encoding: "utf8", maxBuffer: 32 * 1024 * 1024,
	});
	if (run.error?.code === "ENOENT") throw new Error("unavailable (install in project or provide on PATH)");
	if (run.error) throw run.error;
	if (run.stderr) process.stderr.write(run.stderr);
	let report;
	try {
		report = JSON.parse(run.stdout);
	} catch {
		throw new Error(run.stdout.trim() || `Oxlint failed (${run.signal ?? run.status})`);
	}

	let hasErrors = false;
	for (const diagnostic of report.diagnostics) {
		const { code, filename, message, severity, labels } = diagnostic;
		const path = filename && resolve(filename);
		if (severity === "error" || !files.has(path)) {
			failures.set(path ?? "Oxlint", message);
			hasErrors = true;
		} else if (code === "scan(checked)") {
			completed.add(path);
		} else {
			const check = checks[code] ?? code.replace(/^scan\((.*)\)$/, "$1");
			const { line, column } = labels[0].span;
			candidates.push({ path, line, column, check, message });
		}
	}
	if (run.status !== 0 && !hasErrors) throw new Error(`Oxlint failed (${run.signal ?? run.status})`);
	for (const path of paths) {
		if (!completed.has(path) && !failures.has(path)) failures.set(path, "no completion marker (skipped or suppressed)");
	}
}

function report() {
	candidates.sort((a, b) => a.path.localeCompare(b.path) || a.line - b.line || a.column - b.column ||
		a.check.localeCompare(b.check) || a.message.localeCompare(b.message));
	for (const { path, line, check, message } of candidates) {
		console.log(`${display(relative(".", path))}:${line}: ${check}: ${display(message)}`);
	}
	for (const [path, reason] of failures) {
		completed.delete(path);
		console.error(`scan: ${display(relative(".", path))}: ${display(reason)}`);
	}
	const counts = `${completed.size} file${completed.size === 1 ? "" : "s"}, ${excluded.size} excluded`;
	const findings = `${candidates.length} candidate${candidates.length === 1 ? "" : "s"}`;
	if (failures.size) {
		console.error(`scan: incomplete (${findings} in ${counts}, ${failures.size} failed)`);
		process.exitCode = 1;
	} else if (!files.size) {
		console.log(`scan: no .ts, .tsx or .jsx files in the paths given (${counts})`);
	} else {
		console.log(`scan: ${candidates.length ? findings : "no candidates"} in ${counts}`);
	}
}

const targets = process.argv.slice(2);
if (!targets.length || targets.includes("")) {
	console.error("usage: node scan.mjs PATH...");
	process.exitCode = 2;
} else {
	for (const target of targets) discover(resolve(target));
	const paths = [...files].sort();
	try {
		// Bound argv for large trees. All rules inspect one file at a time.
		for (let start = 0; start < paths.length; start += 128) analyze(paths.slice(start, start + 128));
	} catch (error) {
		failures.set("Oxlint", error.message);
	}
	report();
}
