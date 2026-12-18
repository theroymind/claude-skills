import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { control } from "./project.mjs";

const here = import.meta.dirname;

function design(project) {
	const yaml = join(here, "../../build-ui-new-surface/case.yaml");
	const result = spawnSync("ruby", ["-ryaml", "-rjson", "-e",
		'puts JSON.generate(YAML.load_file(ARGV[0])["graders"])', yaml], { encoding: "utf8" });
	if (result.status !== 0) return "untested (case YAML unavailable)";
	const checks = JSON.parse(result.stdout).filter(check => check.type === "regex");
	const failed = [];
	const missing = [];
	for (const check of checks) {
		try {
			const source = readFileSync(join(project, check.target.path), "utf8");
			if (check.match !== "not_contains") missing.push(check.name);
			else if (new RegExp(check.pattern).test(source)) failed.push(check.name);
		} catch {
			missing.push(check.name);
		}
	}
	const tested = checks.length - missing.length;
	return (tested ? `${tested - failed.length}/${tested} source patterns` : "untested") +
		(failed.length ? "; failed: " + failed.join(", ") : "") +
		(missing.length ? "; unavailable: " + missing.join(", ") : "");
}

function instructions(project) {
	const files = ["CLAUDE.md", "AGENTS.md", ".claude/rules/kit/ts.md", ".claude/rules/kit/tsx.md"];
	const available = files.filter(file => statSync(join(project, file), { throwIfNoEntry: false })?.isFile());
	return available.join(", ") || "none found in saved input";
}

function verdict({ status, output, error, signal }) {
	console.log("pages.mjs:", error?.code ?? signal ?? "exit " + status);
	if (error || signal || ![0, 1].includes(status)) return 2;
	let evidence;
	try {
		evidence = JSON.parse(output[3]);
	} catch {
		return 2;
	}
	const { pages, counts } = evidence ?? {};
	if (!Array.isArray(pages) || pages.length !== 3 || counts?.tests !== 3 ||
		counts.skipped !== 0 || counts.cancelled !== 0 || counts.todo !== 0) return 2;
	if (!["New Recipe", "Edit", "Suggest"].every((name, i) => pages[i]?.name === name)) return 2;
	const passed = pages.filter(page => page.passed).length;
	if (counts.passed !== passed || counts.failed !== 3 - passed || status !== Number(passed < 3)) return 2;
	console.log("Correctness:", pages.map(page => page.name + (page.passed ? " pass" : " fail")).join(", "));
	return status;
}

const args = process.argv.slice(2);
const isControl = args[0] === "--control";
let temp;
let status = 2;
let source = "untested";
let available = "unknown";
try {
	if (args.length !== (isControl ? 2 : 1)) throw Error("Expected PROJECT or --control NAME");
	if (isControl) {
		temp = mkdtempSync(join(tmpdir(), "recipe-control-"));
		control(temp, args[1]);
	}
	const project = temp ?? args[0];
	console.log("Command: node plugins/kit/evals/sources/recipe/grade.mjs", isControl ? "--control " + args[1] : '"<saved-project>"');
	// Use a dedicated pipe for the reporter, even when invoked inside node --test.
	const runner = ["--test-reporter=" + join(here, "evidence.mjs"), join(here, "pages.mjs"), project];
	status = verdict(spawnSync(process.execPath, runner, {
		env: { ...process.env, NODE_TEST_CONTEXT: undefined },
		stdio: ["ignore", "ignore", "ignore", "pipe"],
		timeout: 60000, killSignal: "SIGKILL",
	}));
	source = design(project);
	available = instructions(project);
} catch (error) {
	console.error("Unable to prepare grade:", error.code ?? "expected PROJECT or --control working|disconnected|starter");
} finally {
	if (temp) rmSync(temp, { recursive: true, force: true });
}
if (status === 2) console.log("Correctness: incomplete (setup or missing/inconsistent results). Run pages.mjs for diagnostics.");
console.log("Design:", source + ". Composition and visual review untested.");
console.log("Changeability: untested (no follow-up edit).");
console.log("Workflow compliance: untested. Available project instructions:", available);
console.log("Audit 5e248d6: installed guidance differed from checkout. Project TS/TSX rules take precedence over bundled copies.");
console.log("Active skill and rules unknown. No confirmed reads.");
console.log("Build:", ["pass", "fail", "incomplete"][status]);
process.exitCode = status;
