import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, realpathSync, symlinkSync, writeFileSync } from "node:fs";
import { delimiter, dirname, join } from "node:path";
import test from "node:test";
import { project } from "./frontend-fixture.mjs";

function fixture(t) {
	const cwd = project(t, false);
	cpSync(join(import.meta.dirname, "../evals/sources/prop-tracing"), cwd, { recursive: true });
	const tsc = process.env.PATH.split(delimiter).map(dir => join(dir, "tsc")).find(existsSync);
	assert.ok(tsc, "missing fixture tsc on PATH");
	mkdirSync(join(cwd, "node_modules"));
	symlinkSync(join(dirname(realpathSync(tsc)), ".."), join(cwd, "node_modules/typescript"));
	return cwd;
}

function run(cwd, ...files) {
	const args = files[0] === "--review" ? [files.shift()] : [];
	return spawnSync(process.execPath, [join(import.meta.dirname, "trace-props.mjs"), ...args, "tsconfig.json", ...files],
		{ cwd, encoding: "utf8", maxBuffer: 4 * 1024 * 1024 });
}

function review(cwd, ...files) {
	const result = run(cwd, "--review", ...files);
	assert.equal(result.status, 0, result.stderr);
	return result.stdout;
}

function trace(cwd, ...files) {
	const result = run(cwd, ...files);
	assert.equal(result.status, 0, result.stderr);
	return JSON.parse(result.stdout);
}

test("middle filter preserves callers, aliases and separate local reads", t => {
	const cwd = fixture(t);
	const report = trace(cwd, "Workspace.tsx");
	assert.deepEqual(report, trace(cwd));
	assert.equal(report.check, "forwarded-props");
	assert.deepEqual(report.incomplete, []);
	assert.deepEqual(report.analyzed, ["App.tsx", "Direct.tsx", "List.tsx", "Workspace.tsx"]);
	assert.deepEqual(report.exclude, ["Ignored.tsx"]);
	assert.deepEqual(report.paths.map(path => path.map(({ site: _site, binding: _binding, ...step }) => step)), [
		[
			{ at: "App.tsx:5", column: 18, to: "Workspace.onToggleMute", reads: [] },
			{ at: "Workspace.tsx:9", column: 5, to: "Row.onMute", reads: ["List.tsx:3 onClick"] },
		],
		[
			{ at: "App.tsx:5", column: 38, to: "Workspace.currentUserId", reads: ["Workspace.tsx:7 key", "Workspace.tsx:8 className"] },
			{ at: "Workspace.tsx:10", column: 5, to: "Row.user", reads: ["List.tsx:4"] },
		],
	]);
	assert.deepEqual(trace(cwd, "Direct.tsx").paths, []);
	assert.doesNotMatch(review(cwd, "Direct.tsx"), /Consumers|Details/);
	assert.match(review(cwd, "Workspace.tsx"), /Workspace.tsx:8.*currentUserId === "me"/);
});

test("review keeps paired render variants and lexical guards on transfers and uses", t => {
	const cwd = fixture(t);
	writeFileSync(join(cwd, "Shelf.tsx"), `
function Shop() { return open ? <Shelf buy={one}/> : <Shelf gift buy={two}/> }
function Shelf({buy, gift}) { return ready && <Card free={gift} order={buy}/> }
function Card({free, order}) { return !busy && !free && <button onClick={() => order(id)}/> }
`);
	const { paths: all, sites, bindings } = trace(cwd, "Shelf.tsx");
	const paths = all.filter(([step]) => step.to === "Shelf.buy");
	assert.equal(paths.length, 2);
	assert.deepEqual(paths.map(([step]) => sites[step.site].guards[0].when), ["truthy", "falsy"]);
	assert.notEqual(paths[0][0].column, paths[1][0].column);
	const last = paths[0][1];
	assert.equal(sites[last.site].guards[0].text, "ready");
	const [use] = bindings[last.binding].uses;
	assert.equal(use.guards[0].text, "!busy && !free");
	assert.ok(use.guards[0].column > 0);
	const output = review(cwd, "Shelf.tsx", "Missing.tsx");
	assert.equal(output, review(cwd, "Shelf.tsx", "Missing.tsx"));
	assert.match(output, /incomplete.*Missing.tsx/is);
	assert.match(output, /Shop.*buy=\{one\}.*truthy.*open/);
	assert.match(output, /Shop.*gift.*buy=\{two\}.*falsy.*open/);
	assert.match(output, /free=\{gift\}/);
	assert.match(output, /order\(id\).*truthy.*!busy && !free/);
});

test("consumer index precedes details and a late guarded render stays visible", t => {
	const cwd = fixture(t);
	writeFileSync(join(cwd, "Grid.tsx"), `
function Start() { return <>${"{shown && <Tile id={value}/>} ".repeat(20)}{rare && <Tile id={special}/>}</> }
function Tile({id}) { return <Cell item={id}/> }
function Cell({item}) { return <>{item === active}</> }
`);
	const output = review(cwd, "Grid.tsx");
	assert.match(output.split("Details")[0], /Cell.item.*confirmed.*Grid.tsx:4.*item === active/);
	assert.match(output, /guards vary/);
	assert.match(output, /truthy rare/);
	assert.ok(output.length < 1500);
});

test("same-line native reads retain distinct columns and late guards", t => {
	const cwd = fixture(t);
	writeFileSync(join(cwd, "Keys.tsx"), `
function Row({save}) { return <Keys press={save}/> }
function Keys({press}) { return <>${"{locked && <button onClick={press}/>} ".repeat(8)}{fallback ?? <button onClick={press}/>}</> }
`);
	const { paths, bindings } = trace(cwd, "Keys.tsx");
	const uses = bindings[paths[0][1].binding].uses;
	assert.equal(new Set(uses.map(use => use.column)).size, 9);
	assert.match(review(cwd, "Keys.tsx"), /nullish fallback/);
});

test("consumer index counts route groups per binding and certainty without merging details", t => {
	const cwd = fixture(t);
	writeFileSync(join(cwd, "Routes.tsx"), `
function A({save}) { return <><End click={save}/><End click={save}/></> }
function B({run}) { return <End click={run}/> }
function C({go}) { return <End click={go} {...extra}/> }
function End({click}) { return <button onClick={click}/> }
`);
	const [index, details] = review(cwd, "Routes.tsx").split("Details");
	assert.equal(index.match(/End.click · confirmed/g)?.length, 1);
	assert.match(index, /confirmed.*2 routes/);
	assert.match(index, /End.click · possible/);
	assert.equal(details.match(/→ End.click/g)?.length, 3);
});

test("same spelling in different scopes keeps separate consumers", t => {
	const cwd = fixture(t);
	for (const name of ["A", "B"]) writeFileSync(join(cwd, name + ".tsx"), `
export function Start() { return <Relay send={act}/> }
function Relay({send}) { return <End click={send}/> }
function End({click}) { return hidden || <button onClick={click}/> }
`);
	const output = review(cwd, "A.tsx", "B.tsx");
	assert.equal(output.split("Details")[0].match(/End.click · confirmed/g)?.length, 2);
	assert.equal(output.match(/button.onClick.*falsy.*hidden/g)?.length, 2);
	assert.doesNotMatch(output, /Workspace/);
});

test("partial output retains known hops and is stable", t => {
	const cwd = fixture(t);
	writeFileSync(join(cwd, "Ignored.tsx"), "export {}");
	writeFileSync(join(cwd, "Broken.tsx"), `
import { Missing } from "./missing";
import { Workspace } from "./Workspace";
export function Caller({ id, extra }) {
  return <Workspace currentUserId={id} {...extra} onToggleMute={() => {}} />;
}
export function Rest({ ...props }) { return <button {...props} />; }
export function Start() { return <Rest onClick={() => {}} />; }
export function Relay({ id }) { return <Missing value={id} />; }
`);
	const report = trace(cwd, "Ignored.tsx", "Broken.tsx");
	assert.deepEqual(report, trace(cwd, "Ignored.tsx", "Broken.tsx"));
	assert.ok(report.paths.some(path => path.at(-1).to === "Row.user"));
	assert.ok(report.paths.some(path => path.at(-1).to === "Missing.value"));
	assert.ok(!report.paths.some(([step]) => step.to === "Rest.onClick"));
	assert.match(report.incomplete.join("\n"), /Ignored.tsx/);
	assert.match(report.incomplete.join("\n"), /Broken.tsx:5 .*spread/);
	assert.match(report.incomplete.join("\n"), /Broken.tsx:2 .*missing/);
});

test("only named inputs survive props, rest exclusions and renamed literal spreads", t => {
	const cwd = fixture(t);
	writeFileSync(join(cwd, "Flow.tsx"), `
function Start() { return <Relay {...{ save: act, omit: x, key: id }} /> }
function Relay(props) { return <Middle {...props} {...props} /> }
function Middle({ omit: ignored, ...rest }) {
  const attrs = { onClick: rest.save };
  return <><End {...attrs} /><button {...rest} />{list.map(rest => <Fake {...rest} />)}</>
}
function End({ ...rest }) { return <button {...rest} /> }
`);
	const { paths, incomplete } = trace(cwd, "Flow.tsx");
	assert.deepEqual(paths.map(path => path.map(step => step.to)), [
		["Relay.save", "Middle.save", "End.onClick"], ["Relay.omit", "Middle.omit"],
	]);
	assert.deepEqual(paths[0][1].reads, ["Flow.tsx:6 save"]);
	assert.deepEqual(paths[0][2].reads, ["Flow.tsx:8 onClick"]);
	assert.ok(paths[1][1].unknown);
	assert.match(incomplete.join("\n"), /Flow.tsx:6 .*spread/);
});

test("last writer wins and unknown overrides stay possible to the native read", t => {
	const cwd = fixture(t);
	writeFileSync(join(cwd, "Order.tsx"), `
function Start() { return <Relay action={act} /> }
function Relay({ action }) {
  return <><Mid onClick={action} {...dynamic} /><Mid {...dynamic} {...{action, onClick: action}} action={other} />
    <Mid onClick={action} {...{onClick: other}} /></>
}
function Mid(props) { return <End {...props} /> }
function End(props) { return <><button {...props} {...dynamic} />
  <button {...props} onClick={other} /><button {...dynamic} {...props} /></> }
`);
	const { paths } = trace(cwd, "Order.tsx");
	const routes = paths.filter(([step]) => step.to === "Relay.action");
	assert.equal(routes.length, 2);
	assert.deepEqual(routes[0].map(step => step.to), ["Relay.action", "Mid.onClick", "End.onClick"]);
	assert.deepEqual(routes[0][0].reads, []);
	assert.match(routes[0][1].possible, /Order.tsx:4/);
	assert.equal(routes[0][2].possible, routes[0][1].possible);
	assert.deepEqual(routes[0][2].reads, []);
	assert.equal(routes[0][2].possibleReads.length, 2);
	assert.deepEqual(routes[1][2].reads, ["Order.tsx:9 onClick"]);
	assert.match(routes[1][2].possibleReads[0].reason, /Order.tsx:8/);
	assert.match(review(cwd, "Order.tsx"), /possible.*spread may override/);
});

test("emitted children and computed literals replace earlier writes", t => {
	const cwd = fixture(t);
	writeFileSync(join(cwd, "Children.tsx"), `
function App() { return <Rail children="old"/> }
function Rail(props) { return <>
  <End {...props}>new</End>
  <End {...{children: props.children}}>{null}</End>
  <End {...{title: props.children, ["title"]: "new"}}/>
  <End {...props}>
    {/* empty */}
  </End>
  <End {...props}> </End>
</> }
function End({children, title}) { return <p>{children}{title}</p> }
`);
	const { paths, incomplete } = trace(cwd, "Children.tsx");
	assert.deepEqual(paths.map(path => path[1].at), ["Children.tsx:7"]);
	assert.deepEqual(incomplete, []);
});

test("defaulted inputs stay possible through later hops", t => {
	const cwd = fixture(t);
	writeFileSync(join(cwd, "Default.tsx"), `
function App() { return <><Shell action={undefined}/><Shell action={act}/></> }
function Shell({action = fallback}) { return <Mid run={action}/> }
function Mid({run}) { return <End perform={run}/> }
function End({perform}) { return <button onClick={perform}/> }
`);
	const { paths } = trace(cwd, "Default.tsx");
	assert.equal(paths.length, 2);
	for (const path of paths) {
		assert.match(path[2].possible, /default/);
		assert.deepEqual(path[2].reads, []);
	}
	assert.match(review(cwd, "Default.tsx"), /End.perform · possible/);
});

test("writes invalidate rest properties, reassigned parameters and wrapped aliases", t => {
	const cwd = fixture(t);
	writeFileSync(join(cwd, "Writes.tsx"), `
function App() { return <Start save={act}/> }
function Start({save}) { return <Relay save={save}/> }
function Relay({...rest}) { rest.save = other; return <End {...{click: rest.save}}/> }
function Reset(props) { props = other; return <End {...props}/> }
function Copy({save}) { const a = {save}; const b = (a); const c = b as Props; c.save = other; return <End {...a}/> }
function End({click, save}) { return <button onClick={click || save}/> }
`);
	const { paths, incomplete } = trace(cwd, "Writes.tsx");
	assert.deepEqual(paths.map(path => path.at(-1).to), ["Relay.save"]);
	assert.deepEqual(paths[0][1].reads, []);
	for (const line of [4, 5, 6]) assert.ok(incomplete.some(issue => issue.startsWith("Writes.tsx:" + line + " mutated")));
});

test("callback references retain only viable targets and local override reasons", t => {
	const cwd = fixture(t);
	writeFileSync(join(cwd, "Handlers.tsx"), `
function Relay({save}) { return <><Card save={save} {...unknown}/><Card save={save}/></> }
function Card({save}) { return <>
  <button onClick={() => save()} {...{onClick: other}}/>
  <button onClick={() => save()} {...extra}/>
</> }
`);
	const { bindings, paths } = trace(cwd, "Handlers.tsx");
	const uses = bindings[paths[0][1].binding].uses;
	assert.deepEqual(uses.map(use => use.target), [undefined, "button.onClick"]);
	assert.match(uses[1].possible, /Handlers.tsx:5/);
	const output = review(cwd, "Handlers.tsx");
	assert.match(output, /Card.save · possible.*button.onClick/);
	assert.doesNotMatch(output, /Card.save · confirmed/);
	for (const line of [2, 5]) assert.ok(output.includes("Handlers.tsx:" + line + " spread may override"));
});

test("aliases preserve shorthand identity and unsupported spreads keep the known prefix", t => {
	const cwd = fixture(t);
	writeFileSync(join(cwd, "Alias.tsx"), `
function Entry() { return <Panel save={act} /> }
function Panel(props) {
  const copy = props;
  const onClick = copy.save;
  const attrs = { onClick } as const;
  return <><Button {...attrs}/><Missing {...copy}/></>
}
function Button(props) { return <button {...transform(props)} /> }
`);
	const { paths, incomplete } = trace(cwd, "Alias.tsx");
	assert.deepEqual(paths.map(path => path.map(step => step.to)), [
		["Panel.save", "Button.onClick"], ["Panel.save", "Missing.save"],
	]);
	assert.ok(paths.every(([first, last]) => !first.reads.length && last.unknown));
	assert.match(incomplete.join("\n"), /Alias.tsx:9 unsupported spread/);
});

test("direct writes invalidate a spread object while untouched copies retain both render sites", t => {
	const cwd = fixture(t);
	writeFileSync(join(cwd, "Override.tsx"), `
function Entry() { return <Band save={go}/> }
function Band({save}) {
  const attrs = {onClick: save};
  attrs.onClick = other;
  const clean = {onClick: save};
  return <><Chip {...attrs}/><Chip {...attrs}/>
    <Chip {...clean}/><Chip {...clean}/></>
}
function Chip({onClick}) {return <button onClick={onClick}/>}
`);
	const { paths, incomplete } = trace(cwd, "Override.tsx");
	assert.deepEqual(paths.map(path => path.at(-1).at), ["Override.tsx:8", "Override.tsx:8"]);
	assert.notEqual(paths[0][1].column, paths[1][1].column);
	assert.match(incomplete.join("\n"), /Override.tsx:7 mutated spread/);
});

test("spread cycles keep the caller and key never becomes an input", t => {
	const cwd = fixture(t);
	writeFileSync(join(cwd, "Again.tsx"), `
function Entry() { return <Again key={id} value={v} /> }
function Again({ key, ...rest }) { return <><Leaf other={key}/><Again {...rest} /></> }
function Leaf({ other }) { return <div>{other}</div> }
`);
	const { paths, incomplete } = trace(cwd, "Again.tsx");
	assert.deepEqual(paths.map(path => path.map(step => step.to)), [["Again.value", "Again.value"]]);
	assert.match(incomplete.join("\n"), /cycle at Again.value/);
});

test("recursive and multiplying spreads stop with partial coverage", t => {
	const cwd = fixture(t);
	const copies = Array.from({ length: 20 }, (_, i) => `const a${i + 1} = {...a${i}, ...a${i}};`);
	writeFileSync(join(cwd, "Expand.tsx"), `
function Expand(props) {
  const cycle = {...cycle};
  const a0 = { ...props };
  ${copies.join("\n")}
  return <><Leaf {...cycle}/><Leaf {...a20}/></>;
}`);
	for (const name of ["Early.tsx", "Known.tsx"]) writeFileSync(join(cwd, name), `
export {};
function App() { return <Relay click={act}/> }
function Relay(props) { return <Leaf click={props.click} {...props}/> }
function Leaf({click}) { return <button onClick={click}/> }
`);
	const { paths, incomplete } = trace(cwd, "Early.tsx", "Known.tsx");
	assert.deepEqual(paths.map(path => path[1].reads), [["Early.tsx:5 onClick"], ["Known.tsx:5 onClick"]]);
	assert.match(incomplete.join("\n"), /recursive spread/);
	assert.match(incomplete.join("\n"), /spread expansion truncated/);
});

test("distinct render sites survive and recursion stops", t => {
	const cwd = fixture(t);
	writeFileSync(join(cwd, "Loop.tsx"), `
function Loop({ id }) {
  return <><Loop id={id} /><Loop id={id} /></>;
}
export function Caller() { return <Loop id="one" />; }
`);
	const report = trace(cwd, "Loop.tsx");
	assert.equal(report.paths.length, 2);
	assert.notDeepEqual(...report.paths);
	assert.match(report.incomplete.join("\n"), /cycle/);
});

test("configuration and compiler failures cannot look clean", t => {
	const cwd = project(t, false);
	function fails(pattern) {
		const result = run(cwd);
		assert.equal(result.status, 1);
		assert.equal(result.stdout, "");
		assert.match(result.stderr, pattern);
	}
	fails(/tsconfig.json/);
	writeFileSync(join(cwd, "tsconfig.json"), "{}");
	mkdirSync(join(cwd, "node_modules/typescript"), { recursive: true });
	writeFileSync(join(cwd, "node_modules/typescript/package.json"), '{"main":"missing.js"}');
	fails(/TypeScript/);
	const refs = fixture(t);
	writeFileSync(join(refs, "tsconfig.json"), '{"files":[],"references":[{"path":"./lib"}]}');
	assert.match(run(refs).stderr, /project references/);
});

for (const [config, diagnostic] of [
	[{ files: ["Direct.tsx", "Missing.tsx"] }, /Missing\.tsx/],
	[{ compilerOptions: { jsx: "preserve", jsxFactory: "1" } }, /jsxFactory/],
]) {
	test(`rejects invalid project with ${diagnostic}`, t => {
		const cwd = fixture(t);
		writeFileSync(join(cwd, "tsconfig.json"), JSON.stringify(config));
		const result = run(cwd);
		assert.equal(result.status, 1);
		assert.equal(result.stdout, "");
		assert.match(result.stderr, diagnostic);
	});
}

test("a render helper captures a later const through another alias", t => {
	const cwd = fixture(t);
	writeFileSync(join(cwd, "Later.tsx"), `
function Leaf({ onAction }) { return <button onClick={onAction} />; }
function Later({ onSave }) {
  function renderButton() {
    const action = save;
    return <Leaf onAction={action} />;
  }
  const save = onSave;
  return renderButton();
}
function Caller() { return <Later onSave={() => {}} />; }
`);
	const { paths, incomplete } = trace(cwd, "Later.tsx");
	assert.deepEqual(incomplete, []);
	assert.deepEqual(paths.map(path => path.map(step => step.to)), [["Later.onSave", "Leaf.onAction"]]);
	assert.deepEqual(paths[0][0].reads, []);
	assert.deepEqual(paths[0][1].reads, ["Later.tsx:2 onClick"]);
});

test("a named function expression has one input per prop", t => {
	const cwd = fixture(t);
	writeFileSync(join(cwd, "Named.tsx"), `
function Leaf({ action }) { return <button onClick={action} />; }
const Named = function Named({ save }) { return <Leaf action={save} />; };
function Caller() { return <Named save={() => {}} />; }
`);
	const { paths } = trace(cwd, "Named.tsx");
	assert.deepEqual(paths.map(path => path.map(step => step.at)), [["Named.tsx:4", "Named.tsx:3"]]);
});

test("repeated renders retain complete paths within a budget and skip unrelated branches", t => {
	const cwd = fixture(t);
	const levels = Array.from({ length: 10 }, (_, i) =>
		`function L${i}({ v }) { return <><L${i + 1} v={v}/><L${i + 1} v={v}/></>; }`);
	writeFileSync(join(cwd, "Cascade.tsx"), [
		"function Entry() { return <L0 v='yes' />; }", ...levels,
		"function L10({ v }) { return <>{v}</>; }",
	].join("\n"));
	const { paths, incomplete } = trace(cwd, "Cascade.tsx");
	assert.match(incomplete.join("\n"), /truncated/);
	assert.ok(paths.length > 0 && paths.length < 1024);
	assert.ok(paths.every(path => path.length === 11 && path.at(-1).reads[0] === "Cascade.tsx:12"));
	assert.equal(new Set(paths.map(path => JSON.stringify(path))).size, paths.length);
	const output = review(cwd, "Cascade.tsx");
	assert.match(output, /truncated/);
	assert.match(output, /JSON/);
	assert.ok(output.length < 3000);
	const filtered = trace(cwd, "List.tsx");
	assert.deepEqual(filtered.paths.map(path => path.map(step => step.at)), [
		["App.tsx:5", "Workspace.tsx:9"],
		["App.tsx:5", "Workspace.tsx:10"],
	]);
	assert.deepEqual(filtered.incomplete, []);
});
