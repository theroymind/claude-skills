import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, realpathSync, symlinkSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { delimiter, dirname, join } from "node:path";
import { before } from "node:test";
import { project } from "./frontend-fixture.mjs";

// As in the tracer tests, use the scratch install behind npm's tsc on PATH.
const tsc = process.env.PATH.split(delimiter).map(dir => join(dir, "tsc")).find(existsSync);
assert.ok(tsc, "missing fixture tsc on PATH");
const compiler = realpathSync(tsc);
const require = createRequire(compiler);
const { JSDOM } = require("jsdom");
const { act, createElement: h } = require("react");
export { act };

let ChannelView, App;

before(t => {
	const source = process.env.COMPOSER_FIXTURE || join(import.meta.dirname, "../evals/sources/composer/after");
	const cwd = project(t, false);
	symlinkSync(join(dirname(compiler), "../.."), join(cwd, "node_modules"));
	cpSync(join(source, "src"), join(cwd, "src"), { recursive: true });
	cpSync(join(source, "tsconfig.json"), join(cwd, "tsconfig.json"));
	execFileSync(compiler, [
		"-p", "tsconfig.json", "--noEmit", "false", "--outDir", "out", "--module", "commonjs", "--moduleResolution", "node",
	], { cwd, stdio: "inherit" });
	// The app imports the sidebar stylesheet. This DOM harness doesn't load styles.
	writeFileSync(join(cwd, "out/sidebar/sidebar.css"), "");
	ChannelView = require(join(cwd, "out/channel/ChannelView")).ChannelView;
	App = require(join(cwd, "out/app/App")).App;
});

export const channel = { id: "general", name: "general", isDm: false };
export const design = { id: "design", name: "design", isDm: false };
export const message = { id: "m1", channelId: channel.id, text: "Original", authorId: "sam", attachments: [], ts: "1" };

function mockApi(t, deferDrafts) {
	const loads = [];
	const writes = [];
	t.mock.method(globalThis, "fetch", async (url, { method = "GET", body }) => {
		if (url.endsWith("/typing") || (method === "PUT" && url.endsWith("/draft"))) return Response.json({});
		if (method === "GET" && !deferDrafts && url.includes("/draft")) return Response.json({ text: "" });
		const { promise, resolve, reject } = Promise.withResolvers();
		const request = {
			url, method,
			respond: data => act(async () => resolve(Response.json(data))),
			fail: () => act(async () => reject(new Error("offline"))),
		};
		if (method === "GET") loads.push(request);
		else writes.push({ ...request, body: JSON.parse(body) });
		return promise;
	});

	function takeLoad(url) {
		const index = loads.findIndex(load => load.url === url);
		assert.ok(index >= 0, `missing GET ${url}`);
		return loads.splice(index, 1)[0];
	}

	return { writes, takeLoad };
}

async function mount(t, element, { deferDrafts = false } = {}) {
	// A leaked window listener must only affect the test that installed it.
	const { window } = new JSDOM("<main></main>", { url: "https://relay.test" });
	Object.assign(globalThis, {
		window, document: window.document, localStorage: window.localStorage, IS_REACT_ACT_ENVIRONMENT: true,
		EventSource: class { addEventListener() {} close() {} },
	});
	Object.defineProperty(globalThis, "navigator", { configurable: true, value: window.navigator });
	const { createRoot } = require("react-dom/client");
	const root = createRoot(document.querySelector("main"));
	const unmount = () => act(async () => root.unmount());
	t.after(async () => {
		await unmount();
		window.close();
	});

	t.mock.timers.enable({ apis: ["setTimeout", "setInterval"] });
	const api = mockApi(t, deferDrafts);
	await act(async () => root.render(element));
	return { ...api, unmount };
}

export function openApp(t) {
	const currentUser = { id: "me", name: "Alex", handle: "alex", avatarUrl: "/alex.jpg", role: "member" };
	return mount(t, h(App, { currentUser, onUpgrade() {}, onStartCall() {} }), { deferDrafts: true });
}

export async function openChannel(t, channels = [channel]) {
	const view = await mount(t, h(ChannelView, { channel, channels, currentUserId: "me" }));
	await view.takeLoad("/api/channels/general/messages").respond([message]);
	return { ...view, field: document.querySelector("textarea") };
}

export function button(name, scope = document) {
	const match = [...scope.querySelectorAll("button")].find(element =>
		(element.getAttribute("aria-label") ?? element.textContent) === name);
	assert.ok(match, `missing ${name} button`);
	return match;
}

export function edit(field, text) {
	return act(async () => {
		field.setRangeText(text, 0, field.value.length);
		field.dispatchEvent(new window.Event("input", { bubbles: true }));
	});
}

export function press(target, key) {
	const event = new window.KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
	target.dispatchEvent(event);
	return event.defaultPrevented;
}

export async function openForward(t, channels) {
	const view = await openChannel(t, channels);
	await act(async () => button("Forward").click());
	const dialog = document.querySelector('[role="dialog"]');
	return { ...view, dialog, note: dialog.querySelector("textarea"), forward: button("Forward", dialog) };
}

export function selectRecipient(dialog, id) {
	const picker = dialog.querySelector("select");
	return act(async () => {
		picker.value = id;
		picker.dispatchEvent(new window.Event("change", { bubbles: true }));
	});
}
