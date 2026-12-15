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

run("no-text-props", {
	valid: [
		{ filename: component, code: "type Props = { children: React.ReactNode; 'aria-label': string };" },
		{ filename: component, code: "type Props = { title: Movie };" },
		{ filename: path.join(cwd, "src/api.ts"), code: "type User = { title: string };" },
		{ filename: component, code: "type Props = { label: string };", settings: { kit: { allowProps: ["label"] } } },
	],
	invalid: [
		{ filename: component, code: "type Props = { title?: string };", errors: 1 },
		{ filename: component, code: "interface Props { label: string; description: string }", errors: 2 },
	],
});

run("no-content-props", {
	valid: [{ filename: component, code: "type Props = { children: ReactNode; onSelect: () => void; items: Row[] };" }],
	invalid: [
		{
			filename: component,
			code: "type Props = { renderFooter: () => ReactNode; headerContent?: React.ReactNode; toolbarItems: Item[]; icon: JSX.Element };",
			errors: 4,
		},
	],
});

run("no-flag-props", {
	valid: [{ filename: component, code: "type Props = { isOpen: boolean; showFrom: Date };" }],
	invalid: [{ filename: component, code: "type Props = { showTitle?: boolean; hideToolbar: boolean };", errors: 2 }],
});

run("no-raw-colour", {
	valid: [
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
		{
			filename: primitive,
			settings: ui,
			code: "import { getUser } from '../api'; import { create } from 'zustand'; export { useDraft } from '../composer/state/draft';",
			errors: 3,
		},
	],
});

run("no-derived-state", {
	valid: [
		"useEffect(() => { const saved = localStorage.getItem(key); if (saved) setText(saved); }, [key]);",
		"useEffect(() => { setStatus('loading'); load(id).then(setData); }, [id]);",
		"useEffect(() => { const timer = setInterval(tick, 1000); return () => clearInterval(timer); }, []);",
		"useEffect(() => { setReady(true); }, []);",
	],
	invalid: [
		{ code: "useEffect(() => { setIsEmpty(text.trim() === ''); }, [text]);", errors: 1 },
		{ code: "useEffect(() => { if (initialText !== undefined) setText(initialText); }, [initialText]);", errors: 1 },
		{ code: "React.useEffect(() => setCount(items.length), [items]);", errors: 1 },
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
	valid: [{ filename: component, code: "const value = useContext(SessionContext);" }],
	invalid: [
		{ filename: component, code: "useImperativeHandle(ref, () => ({ finish }));", errors: 1 },
		{ filename: component, code: "React.useImperativeHandle(ref, () => ({ reset }), []);", errors: 1 },
	],
});
