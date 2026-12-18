import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, realpathSync, symlinkSync } from "node:fs";
import { createRequire } from "node:module";
import { delimiter, dirname, join } from "node:path";
import { after, before, test } from "node:test";
import { project } from "./frontend-fixture.mjs";

// As in the tracer tests, use the scratch install behind npm's tsc on PATH.
const tsc = process.env.PATH.split(delimiter).map(dir => join(dir, "tsc")).find(existsSync);
assert.ok(tsc, "missing fixture tsc on PATH");
const compiler = realpathSync(tsc);
const require = createRequire(compiler);
const { JSDOM } = require("jsdom");
const { window } = new JSDOM("<main></main>", { url: "https://relay.test" });
Object.assign(globalThis, {
	window, document: window.document, localStorage: window.localStorage, IS_REACT_ACT_ENVIRONMENT: true,
	EventSource: class { addEventListener() {} close() {} },
});
after(() => window.close());

const { act, createElement: h } = require("react");
const { createRoot } = require("react-dom/client");
let ChannelView;

before(t => {
	const source = process.env.COMPOSER_FIXTURE || join(import.meta.dirname, "../evals/sources/composer/after");
	const cwd = project(t, false);
	symlinkSync(join(dirname(compiler), "../.."), join(cwd, "node_modules"));
	cpSync(join(source, "src"), join(cwd, "src"), { recursive: true });
	cpSync(join(source, "tsconfig.json"), join(cwd, "tsconfig.json"));
	execFileSync(compiler, [
		"-p", "tsconfig.json", "--noEmit", "false", "--outDir", "out", "--module", "commonjs", "--moduleResolution", "node",
	], { cwd, stdio: "inherit" });
	ChannelView = require(join(cwd, "out/channel/ChannelView")).ChannelView;
});

const channel = { id: "general", name: "general", isDm: false };
const message = { id: "m1", channelId: channel.id, text: "Original", authorId: "sam", attachments: [], ts: "1" };

async function openChannel(t, channels = [channel]) {
	const writes = [];
	t.mock.method(globalThis, "fetch", async (url, { method = "GET", body }) => {
		if (url.endsWith("/draft")) return Response.json({ text: "" });
		if (url.endsWith("/typing")) return Response.json({});
		if (method === "GET" && url === "/api/channels/general/messages") return Response.json([message]);
		const request = Promise.withResolvers();
		writes.push({ method, url, body: JSON.parse(body), ...request });
		return request.promise;
	});
	localStorage.clear();
	const root = createRoot(document.querySelector("main"));
	t.after(() => act(async () => root.unmount()));
	await act(async () => root.render(h(ChannelView, { channel, channels, currentUserId: "me" })));
	return { writes, field: document.querySelector("textarea") };
}

function button(name, scope = document) {
	const match = [...scope.querySelectorAll("button")].find(element =>
		(element.getAttribute("aria-label") ?? element.textContent) === name);
	assert.ok(match, `missing ${name} button`);
	return match;
}

function edit(field, text) {
	return act(async () => {
		field.setRangeText(text, 0, field.value.length);
		field.dispatchEvent(new window.Event("input", { bubbles: true }));
	});
}

function enter(field) {
	field.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }));
}

async function expectBlocked(field, submit, writes) {
	assert.equal(submit.disabled, true);
	await act(async () => {
		submit.click();
		enter(field);
	});
	assert.equal(writes.length, 0);
}

function expectPost(write, expected) {
	const body = { channelId: channel.id, attachments: [], ...expected };
	assert.equal(write.method, "POST");
	assert.equal(write.url, `/api/channels/${body.channelId}/messages`);
	assert.deepEqual(write.body, body);
}

function succeed(write) {
	const sent = { ...message, ...write.body, id: "m2", authorId: "me" };
	return act(async () => write.resolve(Response.json(sent)));
}

function fail(write) {
	return act(async () => write.reject(new Error("offline")));
}

test("Send and Enter reject empty and whitespace-only messages", async t => {
	const { writes, field } = await openChannel(t);
	for (const text of ["", "   "]) {
		await edit(field, text);
		await expectBlocked(field, button("Send"), writes);
	}
});

test("a click followed immediately by Enter sends exactly once", async t => {
	const { writes, field } = await openChannel(t);
	await edit(field, "hello");
	assert.equal(button("Send").disabled, false);
	await act(async () => {
		button("Send").click();
		enter(field);
	});
	assert.equal(writes.length, 1);
	expectPost(writes[0], { text: "hello" });
	assert.equal(button("Send").disabled, true);
	await succeed(writes[0]);
	assert.equal(field.value, "");
});

test("failed Send leaves the draft and an error, then Enter retries it", async t => {
	const { writes, field } = await openChannel(t);
	await edit(field, "keep me");
	await act(async () => button("Send").click());
	assert.equal(writes.length, 1);
	expectPost(writes[0], { text: "keep me" });
	await fail(writes[0]);
	assert.equal(field.value, "keep me");
	assert.ok(document.querySelector('[role="alert"]')?.textContent.trim());
	assert.equal(button("Send").disabled, false);

	await act(async () => enter(field));
	assert.equal(writes.length, 2);
	expectPost(writes[1], { text: "keep me" });
	await succeed(writes[1]);
	assert.equal(field.value, "");
	assert.equal(button("Send").disabled, true);
	assert.equal(document.querySelector('[role="alert"]'), null);
});

for (const [outcome, finish] of [["succeeds", succeed], ["fails", fail]]) {
	test(`newer edits survive when the pending send ${outcome}`, async t => {
		const { writes, field } = await openChannel(t);
		await edit(field, "first");
		await act(async () => enter(field));
		assert.equal(writes.length, 1);
		expectPost(writes[0], { text: "first" });

		await edit(field, "second");
		assert.equal(button("Send").disabled, true);
		await act(async () => enter(field));
		assert.equal(writes.length, 1);
		await finish(writes[0]);
		assert.equal(field.value, "second");
		assert.equal(button("Send").disabled, false);

		await act(async () => button("Send").click());
		assert.equal(writes.length, 2);
		expectPost(writes[1], { text: "second" });
		await succeed(writes[1]);
	});
}

async function openForward(t, channels) {
	const { writes } = await openChannel(t, channels);
	await act(async () => button("Forward").click());
	const dialog = document.querySelector('[role="dialog"]');
	return { writes, dialog, note: dialog.querySelector("textarea"), forward: button("Forward", dialog) };
}

for (const via of ["click", "Enter"]) {
	test(`Forward by ${via} needs no note for the selected recipient`, async t => {
		const destination = { id: "design", name: "design", isDm: false };
		const { writes, dialog, note, forward } = await openForward(t, [channel, destination]);
		const picker = dialog.querySelector("select");
		await act(async () => {
			picker.value = destination.id;
			picker.dispatchEvent(new window.Event("change", { bubbles: true }));
		});
		assert.equal(note.value, "");
		if (via === "click") {
			assert.equal(forward.disabled, false);
			await act(async () => forward.click());
		} else {
			await act(async () => enter(note));
		}
		assert.equal(writes.length, 1);
		expectPost(writes[0], { channelId: destination.id, forwardMessageId: message.id, text: "" });
		assert.equal(forward.disabled, true);
		await succeed(writes[0]);
		assert.equal(document.querySelector('[role="dialog"]'), null);
	});
}

test("Forward and Enter require a recipient even with a note", async t => {
	const { writes, dialog, note, forward } = await openForward(t, []);
	for (const text of ["", "please read"]) {
		await edit(note, text);
		await expectBlocked(note, forward, writes);
		assert.ok(dialog.isConnected);
	}
});
