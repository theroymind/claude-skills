import assert from "node:assert/strict";
import { cpSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { check, project } from "./frontend-fixture.mjs";

const composer = "MessageComposer.tsx";

function composerProject(t) {
	const cwd = project(t);
	cpSync(join(import.meta.dirname, "../evals/sources/composer/before/src/composer", composer), join(cwd, composer));
	return cwd;
}

test("kit-lint keeps rule violations and the scan reports onEmptyChange once", (t) => {
	const { scan, status, lint } = check(composerProject(t), composer, "--", "oxlint", "-f", "json", composer);
	assert.equal(status, 1, lint);
	const { diagnostics } = JSON.parse(lint);
	assert.ok(diagnostics.some(({ code }) => code === "kit(no-flag-props)"));
	assert.ok(diagnostics.some(({ code }) => code === "react(no-array-index-key)"));
	assert.deepEqual(scan.match(/^.*: mirror-callback:/gm), ["MessageComposer.tsx:42: mirror-callback:"]);
	assert.match(scan, /: repeated-switch:/);
});

test("without kit-lint the full scan includes overlapping and scan-only checks on one line", (t) => {
	const cwd = project(t, false);
	writeFileSync(join(cwd, "Props.tsx"), "type Props = { title: string; onEmptyChange: (empty: boolean) => void };\n");
	const { scan, status, lint } = check(cwd, "Props.tsx");
	assert.equal(status, 0);
	assert.equal(lint, "");
	assert.match(scan, /:1: text-prop:/);
	assert.match(scan, /:1: mirror-callback:/);
	assert.match(scan, /scan: 2 candidates in 1 files?\b/);
});

test("passing lint leaves scan-only checks and partially covered flags visible", (t) => {
	const cwd = project(t);
	writeFileSync(join(cwd, "Draft.tsx"), `type Draft = {
	mode: 'write' | 'edit';
	withToolbar: boolean;
	onEmptyChange: (empty: boolean) => void;
	setDraft: (value: string) => void;
};
const DraftContext = createContext<Draft | null>(null);
`);
	const { scan, status, lint } = check(cwd, "Draft.tsx", "--", "oxlint", "-f", "json", "Draft.tsx");
	assert.equal(status, 0, lint);
	assert.deepEqual(JSON.parse(lint).diagnostics, []);
	for (const name of ["mode-prop", "shape-flag", "mirror-callback", "setter-in-context"]) {
		assert.ok(scan.includes(`: ${name}:`), scan);
	}
});

test("clean input completes both passes", (t) => {
	const cwd = project(t);
	writeFileSync(join(cwd, "Clean.tsx"), "export default () => <button>Save</button>;\n");
	const { scan, status, lint } = check(cwd, "Clean.tsx", "--", "oxlint", "-f", "json", "Clean.tsx");
	assert.equal(status, 0, lint);
	assert.match(scan, /scan: no candidates/);
	assert.deepEqual(JSON.parse(lint).diagnostics, []);
});

test("a missing lint command preserves scan evidence and fails even on clean TSX", (t) => {
	const cwd = project(t, false);
	writeFileSync(join(cwd, "Clean.tsx"), "export default () => <>Save</>;\n");
	const { scan, status, lint } = check(cwd, "Clean.tsx", "--", "./missing-lint");
	assert.match(scan, /scan: no candidates in 1 files?\b/);
	assert.ok(status > 0, lint);
	assert.match(lint, /missing-lint/);
	assert.doesNotMatch(lint, /"diagnostics"/);
});

test("a broken lint configuration also exits 1 but preserves the failure reason and full scan", (t) => {
	const { scan, status, lint } = check(composerProject(t), composer, "--", "oxlint", "-f", "json", "-c", "missing.json", composer);
	assert.equal(status, 1, lint);
	assert.match(lint, /missing\.json/);
	assert.doesNotMatch(lint, /"diagnostics"/);
	assert.match(scan, /:42: mirror-callback:/);
});
