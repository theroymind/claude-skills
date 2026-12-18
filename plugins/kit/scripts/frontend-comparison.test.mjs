import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, realpathSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { delimiter, join } from "node:path";
import { test } from "node:test";
import { check, compare, project } from "./frontend-fixture.mjs";

// npm exec puts tsc on PATH without adding its package to this checkout.
function fixtureCompiler(path = process.env.PATH) {
	const tsc = path.split(delimiter).map((dir) => join(dir, "tsc")).find(existsSync);
	if (!tsc) throw new Error("TypeScript probe unavailable (missing tsc on PATH)");
	return createRequire(realpathSync(tsc))("typescript");
}

const panel = "export function Panel({ showToolbar }: Props) { return showToolbar ? <>Toolbar</> : null; }";

const cases = {
	"Spaced.tsx": { verdict: "flag", source: `type Props = { showToolbar: boolean };\n${panel}` },
	"Compact.tsx": { verdict: "flag", source: `type Props = { showToolbar:boolean };\n${panel}` },
	"Split.tsx": { verdict: "flag", source: `type Props = { showToolbar:\n  boolean };\n${panel}` },
	"Comment.tsx": { verdict: "clear", source: "// showToolbar: boolean\nexport function Panel() { return null; }" },
	"Alias.tsx": { verdict: "flag", source: `type Visible = boolean;\ntype Props = { showToolbar: Visible };\n${panel}` },
	"Data.tsx": { verdict: "clear", source: "type ServerResponse = { showToolbar: boolean };\nexport function Panel() { return null; }" },
};

// The original probe asked about any property signature. Also try just the
// first parameter of the known Panel function. Neither probe infers UI intent.
function probe(ts, paths) {
	const program = ts.createProgram(paths, { strict: true, types: [], skipLibCheck: true, jsx: ts.JsxEmit.Preserve });
	const errors = ts.getPreEmitDiagnostics(program);
	if (errors.length) {
		const { code, messageText } = errors[0];
		throw new Error(`TypeScript probe incomplete (TS${code}) ${ts.flattenDiagnosticMessageText(messageText, "\n")}`);
	}
	const checker = program.getTypeChecker();
	const isBoolean = (type) => Boolean(type.flags & ts.TypeFlags.Boolean);

	return paths.map((path) => {
		const file = program.getSourceFile(path);
		function hasMember(node) {
			if (ts.isPropertySignature(node) && node.name.getText(file) === "showToolbar") {
				return isBoolean(checker.getTypeAtLocation(node));
			}
			return ts.forEachChild(node, hasMember);
		}
		const component = file.statements.find((node) => ts.isFunctionDeclaration(node) && node.name?.text === "Panel");
		const [props] = component.parameters;
		const prop = props && checker.getTypeAtLocation(props).getProperty("showToolbar");
		const booleanProp = prop ? isBoolean(checker.getTypeOfSymbolAtLocation(prop, props)) : false;
		return { member: Boolean(hasMember(file)), booleanProp };
	});
}

test("compare shape-flag, kit/no-flag-props and TypeScript with the six design verdicts", (t) => {
	const files = Object.keys(cases);
	const sources = Object.fromEntries(files.map((file) => [file, cases[file].source]));
	const { cwd, scan, diagnostics } = compare(t, sources);
	const results = probe(fixtureCompiler(), files.map((file) => join(cwd, "src", file)));
	const lines = scan.split("\n");
	const hits = { scan: [], lint: [], member: [], booleanProp: [] };
	for (const [index, file] of files.entries()) {
		const observed = {
			scan: lines.some((line) => line.startsWith(`src/${file}:`) && line.includes(": shape-flag:")),
			lint: diagnostics.some((d) => d.filename === `src/${file}` && d.code === "kit(no-flag-props)"),
			...results[index],
		};
		for (const [tool, hit] of Object.entries(observed)) {
			if (hit) hits[tool].push(file);
		}
		t.diagnostic(`${file} expected ${cases[file].verdict}, observed ${JSON.stringify(observed)}`);
	}
	// Pin today's misses and false positives independently of the design verdicts.
	assert.deepEqual(hits.scan, ["Spaced.tsx", "Comment.tsx", "Data.tsx"]);
	assert.deepEqual(hits.lint, ["Spaced.tsx", "Compact.tsx", "Split.tsx"]);
	assert.deepEqual(hits.member, ["Spaced.tsx", "Compact.tsx", "Split.tsx", "Alias.tsx", "Data.tsx"]);
	assert.deepEqual(hits.booleanProp, files.filter((file) => cases[file].verdict === "flag"));
});

test("a missing compiler cannot produce an empty set of boolean members", (t) => {
	assert.throws(() => fixtureCompiler(project(t, false)), /unavailable .*missing tsc/);
});

test("imported props need the surrounding files, and unresolved imports leave the probe incomplete", (t) => {
	const { cwd, scan, diagnostics } = compare(t, {
		"Panel.tsx": `import type { Props } from "./contract";\n${panel}`,
		"contract.ts": "type Visible = boolean; export type Props = { showToolbar: Visible };",
		"Broken.tsx": `import type { Props } from "./missing";\n${panel}`,
	});
	assert.doesNotMatch(scan, /: shape-flag:/);
	assert.deepEqual(diagnostics, []);
	const ts = fixtureCompiler();
	assert.deepEqual(probe(ts, [join(cwd, "src/Panel.tsx")]), [{ member: false, booleanProp: true }]);
	assert.throws(() => probe(ts, [join(cwd, "src/Broken.tsx")]), /incomplete .*TS2307.*missing/);
});

test("declaration inventory shows local mentions and independent exports only on request", (t) => {
	const cwd = project(t, false);
	writeFileSync(join(cwd, "Related.ts"), `type Draft = { text: string };
const empty: Draft = { text: "" };
export function reset() {
  return empty;
}`);
	writeFileSync(join(cwd, "Separate.ts"), `export type Receipt = { id: string };
export const endpoint = "/api";
export function theme() { return "dark"; }`);
	assert.match(check(cwd, ".").scan, /scan: no candidates in 2 files/);
	const inventory = execFileSync("bash", [join(import.meta.dirname, "check-frontend.sh"), "."], {
		cwd, encoding: "utf8", env: { PATH: "/bin:/usr/bin", KIT_SCAN_DECLARATIONS: "1" },
	});
	assert.match(inventory, /Related\.ts:1: declarations: type Draft, other mentions on lines 2$/m);
	assert.match(inventory, /Related\.ts:2: declarations: const empty, other mentions on lines 4$/m);
	assert.match(inventory, /Related\.ts:3: declarations: export function reset,/);
	for (const name of ["type Receipt", "const endpoint", "function theme"]) {
		assert.ok(inventory.includes(`: declarations: export ${name}, no other mentions`), inventory);
	}
});

test("16 default scan signals survive without kit-lint, including deliberate exceptions and lint misses", (t) => {
	const sources = {
		"List.tsx": `import { useImperativeHandle as expose } from "react";
type Props = {
  title: string | null;
  icon: ReactNode | null;
  withToolbar: boolean;
  mode: 'full' | 'small';
  onEmptyChange: (empty: boolean) => void;
};
function Rows({ mode }: Props) {
  expose(ref, () => ({ save }));
  if (mode === 'small') return null;
  return Array.from(rows, (row, i) => <li key={i} onClick={save} onKeyDown={handle} style={{ padding: depth * 8 }}>{row}</li>);
}
function Choices() { return choices.map(choice => <li key={choice.id}>{choice.name}</li>); }`,
		"Unrelated.ts": `export function theme(mode: string) { return mode === 'dark' ? dark : light; }
export function network(mode: string) { return mode === 'offline' ? cached : live; }`,
		"theme/tokens.tsx": 'export const accent = "#fff";',
		"Draft.ts": `const Draft = createContext<{ setName: (name: string) => void } | null>(null);
enum State { Idle }
const name = draft!.name;
const id = input as unknown as string;`,
	};
	const { cwd, scan, diagnostics } = compare(t, sources);
	const bare = project(t, false);
	cpSync(join(cwd, "src"), join(bare, "src"), { recursive: true });
	const fallback = check(bare, "src");
	assert.deepEqual(fallback, { scan, status: 0, lint: "" });
	assert.match(scan, /Unrelated\.ts:1: repeated-switch: .*3 across/);
	const checks = new Set([...scan.matchAll(/^src\/.*?:\d+: ([\w-]+):/gm)].map((match) => match[1]));
	assert.deepEqual(checks, new Set([
		"any", "click-on-static", "content-prop", "enum", "index-key", "inline-style",
		"mirror-callback", "mode-prop", "non-null", "raw-colour", "ref-handle", "repeated-switch",
		"setter-in-context", "several-components", "shape-flag", "text-prop",
	]));
	assert.deepEqual(diagnostics.map((d) => d.code).sort(), ["kit(no-enum)", "kit(no-imperative-handle)", "typescript(no-non-null-assertion)"]);
});

test("local data, fragments and dialog state pass while colours, data imports and React handles fail", (t) => {
	const contract = "type Contract = { title: string; lineItems: LineItem[]; showPrices: boolean };";
	const dialog = "export const Dialog = createContext({ open() {} });";
	const trigger = `import { Dialog } from "./DialogContext";
export function Trigger() { return <button onClick={useContext(Dialog).open}>Open</button>; }`;
	const { diagnostics } = compare(t, {
		"Contract.tsx": contract,
		"Contract.ts": contract,
		"Anchor.tsx": 'export const link = <a href="#abc">Open</a>;',
		"ui/DialogContext.ts": dialog,
		"ui/DialogControls.ts": dialog,
		"ui/Trigger.tsx": trigger,
		"ui/Renamed.tsx": trigger.replace("DialogContext", "DialogControls"),
		"ui/Data.tsx": 'import { load } from "../api";',
		"Colour.tsx": 'export const ink = "#abc";',
		"Handle.tsx": "import { useImperativeHandle } from 'react'; useImperativeHandle(ref, () => ({save}));",
		"Caller.tsx": "const save = () => draftRef.current?.save();",
		"Approval.tsx": "export function Editor({requiresApproval}: {requiresApproval: boolean}) { return requiresApproval && <Approval/>; }",
		"Bundle.tsx": "export function Layout({config}) { return <Button onClick={config.onSave} disabled={!config.canSave}/>; }",
		"Panel.tsx": "export function Panel({currentUserId, onClose}) { return <Messages currentUserId={currentUserId} onClose={onClose}/>; }",
		"Actions.tsx": "export function Dialog() { return <DialogFooter><ForwardMessageDialogActions/></DialogFooter>; }",
	});
	assert.deepEqual(diagnostics.map((d) => `${d.filename} ${d.code}`).sort(), [
		"src/Colour.tsx kit(no-raw-colour)",
		"src/Handle.tsx kit(no-imperative-handle)",
		"src/ui/Data.tsx kit(ui-boundary)",
	]);
	assert.match(diagnostics.find((d) => d.code === "kit(no-imperative-handle)").message, /direct.*scoped provider/i);
});

test("compare the kit effect heuristic with both React rules on derived values and external effects", (t) => {
	function effect(body) {
		return `import { useEffect, useState } from "react";
export function Panel({ field }) {
  ${body}
  return <></>;
}`;
	}
	const copy = "const [ready, setReady] = useState(false); useEffect(() => { setReady(field.trim() === ''); }, [field]);";
	const { diagnostics } = compare(t, {
		"Focus.tsx": effect("function setFocus(field) { field.focus(); } useEffect(() => setFocus(field), [field]);"),
		"Copy.tsx": effect(copy),
		"Rename.tsx": effect(copy.replaceAll("setReady", "changeReady")),
		"Storage.tsx": effect(`const [text, setText] = useState('');
  useEffect(() => { const saved = localStorage.getItem(field); if (saved) setText(saved); }, [field]);`),
		"Fetch.tsx": effect(`const [status, setStatus] = useState('');
  useEffect(() => { setStatus('loading'); fetch(field).then(setStatus); }, [field]);`),
	}, "-D", "react/no-deriving-state-in-effects", "-D", "react/set-state-in-effect");
	const files = (rule) => diagnostics.filter((d) => d.code === rule).map((d) => d.filename).sort();
	assert.deepEqual(files("kit(no-derived-state)"), ["src/Copy.tsx", "src/Rename.tsx"]);
	assert.deepEqual(files("react(no-deriving-state-in-effects)"), ["src/Copy.tsx", "src/Rename.tsx"]);
	assert.deepEqual(files("react(set-state-in-effect)"), ["src/Copy.tsx", "src/Fetch.tsx", "src/Rename.tsx", "src/Storage.tsx"]);
});
