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
	assert.deepEqual(hits.scan, files.filter((file) => cases[file].verdict === "flag"));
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
export function reset(arg: string) {
  return empty;
}
// empty
function inspect(empty: number) { return empty; }`);
	writeFileSync(join(cwd, "Separate.ts"), `export type Receipt = { id: string };
export const endpoint = "/api";
export function theme() { return "dark"; }`);
	assert.match(check(cwd, ".").scan, /scan: no candidates in 2 files/);
	const inventory = execFileSync("bash", [join(import.meta.dirname, "check-frontend.sh"), "."], {
		cwd, encoding: "utf8", env: { ...process.env, KIT_SCAN_DECLARATIONS: "1" },
	});
	assert.match(inventory, /Related\.ts:1: declarations: type Draft, other mentions on lines 2$/m);
	assert.match(inventory, /Related\.ts:2: declarations: const empty, other mentions on lines 4$/m);
	assert.match(inventory, /Related\.ts:3: declarations: export function reset,/);
	assert.doesNotMatch(inventory, /function (arg|empty),/);
	for (const name of ["type Receipt", "const endpoint", "function theme"]) {
		assert.ok(inventory.includes(`: declarations: export ${name}, no other mentions`), inventory);
	}
});

test("the template blocks mouse-only divs and explicit any", t => {
	const { diagnostics } = compare(t, {
		"Action.tsx": "export const action = <div onClick={save}>Save</div>;",
		"Name.ts": "export const name = (data: any) => data.name.trim();",
	});
	assert.deepEqual(diagnostics.map(d => [d.code, d.severity]).sort(), [
		["jsx-a11y(click-events-have-key-events)", "error"],
		["jsx-a11y(no-static-element-interactions)", "error"],
		["typescript(no-explicit-any)", "error"],
	]);
});

test("project errors can block every advisory or disabled template case", t => {
	const sources = {
		"Rows.tsx": "export const list = rows.map((row, i) => <input key={i} defaultValue={row}/>);",
		"Name.ts": "export const name = (input: string | null) => input!.trim();",
		"Invoice.tsx": `export function Invoice(p: {title: string; lineItems: number[]; showNegative: boolean}) {
			const total = p.lineItems.reduce((a, b) => a + b, 0);
			return <p>{p.title}{p.showNegative ? total : Math.abs(total)}</p>;
		}`,
		"Focus.ts": "import {useImperativeHandle} from 'react'; useImperativeHandle(ref, () => ({focus}));",
		"Draft.ts": "import {useState, useEffect} from 'react'; const [, edit] = useState(name); useEffect(() => edit(name), [name]);",
		"Dialog.tsx": "export function Body(){return <div/>} export function Footer(){return <footer/>}",
		"Link.tsx": 'const hash = "#abc"; export const link = <a href={hash} style={{gap: "var(--space-2)"}}>Go</a>;',
		"Status.ts": 'export enum Status { Paid = "paid" }',
		"ui/User.ts": 'import type {User} from "../api";',
		"modules/load.ts": 'export {page} from "../pages/home";',
	};
	const warnings = [
		"react/no-array-index-key", "typescript/no-non-null-assertion",
		"kit/no-text-props", "kit/no-content-props", "kit/no-flag-props",
		"kit/no-imperative-handle", "kit/no-derived-state",
	];
	const strict = [...warnings, "react/no-multi-comp", "kit/no-raw-colour", "kit/no-inline-spacing",
		"kit/no-enum", "kit/ui-boundary", "kit/layers"];
	const defaults = compare(t, sources);
	const projectRules = compare(t, sources, ...strict);
	assert.equal(projectRules.scan, defaults.scan);
	for (const [result, rules, severity] of [[defaults, warnings, "warning"], [projectRules, strict, "error"]]) {
		assert.deepEqual(result.diagnostics.map(d => [d.code, d.severity]).sort(),
			rules.map(rule => [rule.replace("/", "(") + ")", severity]).sort());
	}
});

test("all 16 advisory signals work without a project config and stay separate from project policy", (t) => {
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
  if (mode !== 'full') return null;
  return <ul hidden={mode === "small"}>{Array.from(rows, (row, position) => <li key={position} onClick={save} onKeyDown={handle} style={{ padding: depth * 8 }}>{row}</li>)}</ul>;
}
function Choices() { return <div style={{ margin: 4 }}/>; }`,
		"Broadcast.tsx": `import {createContext, useState} from "react";
const Channel = createContext(null);
function Broadcast() {
  const [count, updateCount] = useState(0);
  return <Channel.Provider value={{ count, updateCount }}/>;
}`,
		"Unrelated.ts": `export function theme(mode: string) { return mode === 'dark' ? dark : light; }
export function network(mode: string) { return mode === 'offline' ? cached : live; }`,
		"theme/tokens.tsx": 'export const accent = "#fff";',
		"Draft.ts": `const Draft = createContext<{ setName: (name: string) => void } | null>(null);
enum State { Idle }
const name = draft!.name;
const id = input as unknown as string;`,
	};
	const { cwd, scan, diagnostics } = compare(t, sources,
		"kit/no-enum", "kit/no-inline-spacing", "react/no-multi-comp");
	const bare = project(t, false);
	cpSync(join(cwd, "src"), join(bare, "src"), { recursive: true });
	const fallback = check(bare, "src");
	assert.deepEqual(fallback, { scan, status: 0, lint: "" });
	assert.doesNotMatch(scan, /Unrelated\.ts:|Draft\.ts:1: setter-in-context/);
	assert.match(scan, /List\.tsx:11: repeated-switch: 3 branches/);
	assert.match(scan, /Broadcast\.tsx:5: setter-in-context: .*updateCount/);
	assert.match(scan, /List\.tsx:13: index-key: Array.from/);
	assert.doesNotMatch(scan, /List\.tsx:13: inline-style/);
	const checks = new Set([...scan.matchAll(/^src\/.*?:\d+: ([\w-]+):/gm)].map((match) => match[1]));
	assert.deepEqual(checks, new Set([
		"any", "click-on-static", "content-prop", "enum", "index-key", "inline-style",
		"mirror-callback", "mode-prop", "non-null", "raw-colour", "ref-handle", "repeated-switch",
		"setter-in-context", "several-components", "shape-flag", "text-prop",
	]));
	assert.deepEqual(diagnostics.map((d) => d.code).sort(), [
		"kit(no-enum)", "kit(no-imperative-handle)", "kit(no-inline-spacing)",
		"react(no-multi-comp)", "typescript(no-non-null-assertion)",
	]);
});

test("under strict project rules, local data, fragments and dialog state pass while colours, data imports and React handles fail", (t) => {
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
	}, "kit/no-raw-colour", "kit/ui-boundary", "kit/no-imperative-handle");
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
	}, "react/no-deriving-state-in-effects", "react/set-state-in-effect");
	const files = (rule) => diagnostics.filter((d) => d.code === rule).map((d) => d.filename).sort();
	assert.deepEqual(files("kit(no-derived-state)"), ["src/Copy.tsx", "src/Rename.tsx"]);
	assert.deepEqual(files("react(no-deriving-state-in-effects)"), ["src/Copy.tsx", "src/Rename.tsx"]);
	assert.deepEqual(files("react(set-state-in-effect)"), ["src/Copy.tsx", "src/Fetch.tsx", "src/Rename.tsx", "src/Storage.tsx"]);
});

test("only the setter actually supplied to a local React context earns a candidate", t => {
	const cwd = project(t, false);
	writeFileSync(join(cwd, "Counter.tsx"), `import { createContext as make, useState as state } from "react";
const Count = make(null);
function Counter() {
  const [count, update] = state(0);
  const setCount = () => update(count + 1);
  const alias = update;
  const api = { count, setCount };
  const raw = { count, change: alias };
  const render = (update: () => void) => <Count value={{ update }}/>;
  return <>
    <Count.Provider value={api} />
    <Count.Provider value={raw} />
    <Count value={{ update }} />
    <Count value={{ update, update: setCount }} />
    <Count value={{ update }} {...props} />
    <Other value={{ update }} />
  </>;
}`);
	const { scan } = check(cwd, "Counter.tsx");
	assert.deepEqual(scan.match(/^.*: setter-in-context:/gm), [
		"Counter.tsx:8: setter-in-context:", "Counter.tsx:13: setter-in-context:",
	]);
});

test("branch groups and list indices use local bindings, including inside closures", t => {
	const cwd = project(t, false);
	writeFileSync(join(cwd, "List.tsx"), `function List({mode, kind, index}) {
  if (mode === "card" || "small" === mode) return null;
  const render = (mode) => mode === "edit";
  if (kind === "regular") return null;
  switch (kind) { case "pin": break; }
  const hidden = () => kind !== "special";
  return <>
    {Array.from(rows, (row, i) => <div key={index}/>)}
    {Array.from(rows, (row, i) => rows.map((i) => <div key={i}/>))}
    {Array.from(rows, (row, renamed) => <div key={renamed}/>)}
  </>;
}`);
	const { scan } = check(cwd, "List.tsx");
	assert.match(scan, /repeated-switch: 3 branches on .kind. at lines 4, 5, 6/);
	assert.doesNotMatch(scan, /branches on .mode/);
	assert.deepEqual(scan.match(/^.*: index-key:/gm), ["List.tsx:10: index-key:"]);
});

test("the scan stops at cycles, generic types and shadowing when resolving local aliases", t => {
	const cwd = project(t, false);
	writeFileSync(join(cwd, "Toolbar.tsx"), `type Visible = boolean;
type Local = Visible | null;
type Loop = Loop;
type Generic<T> = boolean;
function Toolbar<Visible>(props: {
  showSearch: Visible;
  showMenu: Loop;
  hideTools: Generic<number>;
  showTitle: Local;
}) { return <div/>; }`);
	const { scan } = check(cwd, "Toolbar.tsx");
	assert.deepEqual(scan.match(/^.*: shape-flag:/gm), ["Toolbar.tsx:9: shape-flag:"]);
});
