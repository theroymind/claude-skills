// Run with `node --test kit-lint/` once oxlint is installed.
import path from "node:path";
import { describe, it } from "node:test";
import { RuleTester } from "oxlint/plugins-dev";
import plugin from "./index.mjs";

RuleTester.describe = describe;
RuleTester.it = it;

const cwd = import.meta.dirname;
const tester = new RuleTester({ cwd, languageOptions: { parserOptions: { lang: "tsx" } } });
const component = path.join(cwd, "src/Thing.tsx");
const run = (name, tests) => tester.run(name, plugin.rules[name], tests);

for (const rule of ["no-text-props", "no-content-props", "no-flag-props"]) {
	const fields = "{ title: string; lineItems: Row[]; showPrices: boolean }";
	const inline = `const Panel = (props: ${fields}) => <div/>;`;
	run(rule, {
		valid: [
			{ filename: component, code: `type Props = ${fields}; function Panel(p: { data: Props }) { return <div/>; }` },
			{ filename: component, code: `function format(data: ${fields}) { return data.title; }` },
			{ filename: component, code: `type Input = ${fields}; function Panel<Input>(p: Input) { return <div/>; }` },
			{ filename: component, code: `import { forwardRef } from 'other'; const Panel = forwardRef<Ref, ${fields}>(render);` },
			{ filename: component, code: `function Panel(p: ${fields}) { function render() { return <div/>; } return null; }` },
			{ filename: component, code: `type Input = ${fields}; function outer() {
				interface Input { id: number } function Panel(p: Input) { return <div/>; }
			}` },
			{ filename: component, code: inline, settings: { kit: { allowProps: ["title", "lineItems", "showPrices"] } } },
		],
		invalid: [
			{ filename: component, code: inline, errors: 1 },
			{ filename: component, code: `function Panel(p: ${fields}) { if (p.showPrices) { return <div/>; } return null; }`, errors: 1 },
			{ filename: component, code: `function Panel(p: ${fields}) { switch (p.title) { case 'a': return <></>; default: return null; } }`, errors: 1 },
			{ filename: component, code: `const Panel = (p: ${fields} = defaults) => <div/>;`, errors: 1 },
			{ filename: component, code: `import { forwardRef } from 'react';
				const Panel = forwardRef(({ title }: ${fields} = defaults, ref) => <div/>);`, errors: 1 },
			{ filename: component, code: `interface Input { id: number } interface Input ${fields}
				function Panel(p: Input) { return <div/>; }`, errors: 1 },
			{ filename: component, code: `type Input = ${fields}; function Panel(Input: Input) { return <div/>; }`, errors: 1 },
			{ filename: component, code: `function Panel(p: Panel) { return <div/>; } type Panel = ${fields};`, errors: 1 },
			{ filename: component, code: `import { forwardRef as wrap } from 'react'; type Input = Other & ${fields};
				const Panel = wrap<Ref, Input>((props, ref) => <div/>);`, errors: 1 },
		],
	});
}

run("no-text-props", {
	valid: [
		{ filename: component, code: "type Props = { children: React.ReactNode; 'aria-label': string }; function Panel(props: Props) { return <div/>; }" },
		{ filename: component, code: "type Props = { title: Movie }; function Panel(props: Props) { return <div/>; }" },
		{ filename: path.join(cwd, "src/api.ts"), code: "type User = { title: string };" },
		{ filename: component, code: "type Props = { label: string }; function Panel(props: Props) { return <div/>; }", settings: { kit: { allowProps: ["label"] } } },
	],
	invalid: [
		{ filename: component, code: "type Props = { title?: string }; function Panel(props: Props) { return <div/>; }", errors: 1 },
		{ filename: component, code: "interface Props { label: string; description: string } function Panel(props: Props) { return <div/>; }", errors: 2 },
	],
});

run("no-content-props", {
	valid: [{ filename: component, code: "type Props = { children: ReactNode; onSelect: () => void; items: Row[] }; function Panel(props: Props) { return <div/>; }" }],
	invalid: [
		{
			filename: component,
			code: "type Props = { renderFooter: () => ReactNode; headerContent?: React.ReactNode; toolbarItems: Item[]; icon: JSX.Element }; function Panel(props: Props) { return <div/>; }",
			errors: 4,
		},
	],
});

run("no-flag-props", {
	valid: [{ filename: component, code: "type Props = { isOpen: boolean; showFrom: Date }; function Panel(props: Props) { return <div/>; }" }],
	invalid: [{ filename: component, code: "type Props = { showTitle?: boolean; hideToolbar: boolean }; function Panel(props: Props) { return <div/>; }", errors: 2 }],
});

run("no-raw-colour", {
	valid: [
		{ filename: component, code: "const link = <a href={'#abc'} />;" },
		{ filename: component, code: "const tag = '#general'; const color = 'var(--danger)';" },
		{ filename: path.join(cwd, "src/theme/tokens.ts"), code: "const danger = '#e01e5a';", settings: { kit: { themeFiles: ["src/theme/**"] } } },
	],
	invalid: [{ filename: component, code: "const a = '#fff'; const b = '#E01E5A';", errors: 2 }],
});

run("no-inline-spacing", {
	valid: [{ filename: component, code: "const a = <div style={{ paddingLeft: depth * 12, cursor: 'pointer' }} />;" }],
	invalid: [{ filename: component, code: "const a = <div style={{ padding: '8px 16px', gap: 12, marginTop: `4px` }} />;", errors: 3 }],
});

run("no-enum", {
	valid: [{ code: "const STATUS = { open: 'open' } as const;" }],
	invalid: [{ code: "enum Status { Open }", errors: 1 }, { code: "export const enum Status { Open }", errors: 1 }],
});

const ui = { kit: { ui: { files: ["src/ui/**"], forbiddenImports: ["src/api", "src/**/state/**", "zustand"] } } };
const primitive = path.join(cwd, "src/ui/Button.tsx");

run("ui-boundary", {
	valid: [
		{ filename: primitive, settings: ui, code: "import { Icon } from './Icon'; import { useId } from 'react';" },
		{ filename: path.join(cwd, "src/app/App.tsx"), settings: ui, code: "import { getUser } from '../api';" },
		{ filename: primitive, code: "import { getUser } from '../api';" },
	],
	invalid: [
		{ filename: primitive, settings: { kit: { ui: { files: ["src/ui/**"], forbiddenImports: ["src/**/*Context"] } } },
			code: "import { Dialog } from './DialogContext';", errors: 1 },
		{
			filename: primitive,
			settings: ui,
			code: "import { getUser } from '../api'; import { create } from 'zustand'; export { useDraft } from '../composer/state/draft';",
			errors: 3,
		},
	],
});

for (const imports of ["type React = string; import React from 'react';", "import { default as React } from 'react';"]) {
	const code = `${imports}
		const Panel = React.forwardRef<Ref, { showSave: boolean }>((p, ref) => {
			const [, change] = React.useState(false);
			React.useEffect(() => change(p.showSave), [p.showSave]);
			React.useImperativeHandle(ref, init);
			return <div/>;
		});`;
	for (const rule of ["no-flag-props", "no-derived-state", "no-imperative-handle"]) {
		run(rule, { valid: [], invalid: [{ filename: component, code, errors: 1 }] });
	}
}

const hooks = "import React, { useEffect, useState } from 'react'; ";
const state = hooks + "const [, setText] = useState(''); ";
const measure = "import { useRef as ref, useState, useEffect } from 'react'; const box = ref(null); const [, recordHeight] = useState(0); ";
run("no-derived-state", {
	valid: [
		measure + "useEffect(() => { if (box.current) recordHeight(box.current.offsetHeight); }, [text]);",
		measure + "useEffect(() => { if (box.current) recordHeight(height); }, [height]);",
		measure + "useEffect(() => recordHeight(box.current.offsetHeight), [text]);",
		state + "useEffect(() => { const saved = localStorage.getItem(key); if (saved) setText(saved); }, [key]);",
		state + "useEffect(() => setText(localStorage.getItem(key)), [key]);",
		state + "useEffect(() => { setText('loading'); fetch(id).then(setText); }, [id]);",
		state + "useEffect(() => setText(fetch(id)), [id]);",
		state + "useEffect(() => setText(Date.now() - start), [start]);",
		hooks + "const [setText, change] = useState(); useEffect(() => setText(value), [value]);",
		"import { useState, useEffect } from 'other'; const [, setText] = useState(); useEffect(() => setText(value), [value]);",
		state + "useEffect(() => setText(value), []);",
		state + "function helper(setText) { useEffect(() => setText(value), [value]); }",
		state + "function helper(useEffect) { useEffect(() => setText(value), [value]); }",
		hooks + "function helper(useState) { const [, setText] = useState(); useEffect(() => setText(value), [value]); }",
		state + "other.useEffect(() => setText(value), [value]);",
		state + "useEffect(() => setFocus(field), [field]);",
	],
	invalid: [
		{ code: measure + "function copy(box) { useEffect(() => recordHeight(box.current.offsetHeight), [box]); }", errors: 1 },
		{ code: state + "useEffect(() => { if (initialText !== undefined) setText(initialText); }, [initialText]);", errors: 1 },
		{ code: hooks + "const [, change] = React.useState(); React.useEffect(() => change(items.length), [items]);", errors: 1 },
		{ code: `import { useEffect as effect, useState as state } from 'react';
			const [, change] = state(true);
			effect(() => change(text.trim() === '' && attachments.length === 0), [text, attachments]);`, errors: 1 },
	],
});

const layered = {
	kit: {
		aliases: { "@/": "src/" },
		layers: [
			{ name: "app", files: "src/app/**" },
			{ name: "pages", files: "src/pages/**", isolated: true },
			{ name: "modules", files: "src/modules/**" },
			{ name: "components", files: "src/components/**" },
		],
	},
};
const page = path.join(cwd, "src/pages/results/Results.tsx");
const module_ = path.join(cwd, "src/modules/review/queue.ts");

run("layers", {
	valid: [
		{ filename: page, settings: layered, code: "import { Row } from './Row'; import { queue } from '../../modules/review/queue'; import { Button } from '@/components/ui/button'; import { useId } from 'react';" },
		{ filename: module_, settings: layered, code: "import { clip } from '../sprite/clip'; import('@/components/Shell');" },
		{ filename: path.join(cwd, "src/app/router.tsx"), settings: layered, code: "import { Results } from '../pages/results/Results';" },
		{ filename: path.join(cwd, "src/main.tsx"), settings: layered, code: "import { App } from './app/App';" },
		{ filename: page, code: "import { title } from '../experiments/title';" },
	],
	invalid: [
		{ filename: page, settings: layered, code: "import { title } from '../experiments/title'; import { router } from '@/app/router';", errors: 2 },
		{ filename: module_, settings: layered, code: "import { Results } from '../../pages/results/Results'; export * from '@/app/session';", errors: 2 },
		{ filename: path.join(cwd, "src/components/Shell.tsx"), settings: layered, code: "import { queue } from '../modules/review/queue';", errors: 1 },
	],
});

run("no-imperative-handle", {
	valid: [
		"import { useImperativeHandle } from 'other'; useImperativeHandle(ref, init);",
		"import React from 'react'; function f(React) { React.useImperativeHandle(ref, init); }",
		"import { useImperativeHandle as expose } from 'react'; function f(expose) { expose(ref, init); }",
		"import type { default as React } from 'react'; React.useImperativeHandle(ref, init);",
		"import { type default as React } from 'react'; React.useImperativeHandle(ref, init);",
		"other.useImperativeHandle(ref, init);",
	],
	invalid: [
		{ code: "import { useImperativeHandle as expose } from 'react'; expose(ref, init);", errors: 1 },
		{ code: "import * as R from 'react'; R.useImperativeHandle(ref, init);", errors: 1 },
	],
});
