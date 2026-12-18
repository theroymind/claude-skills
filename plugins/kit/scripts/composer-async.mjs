import assert from "node:assert/strict";
import { test } from "node:test";
import {
	act, button, channel, design, edit, message, openApp, openChannel, openForward, press, selectRecipient,
} from "./composer-fixture.mjs";

const ada = { id: "ada", name: "Ada", handle: "ada", role: "member", avatarUrl: "/ada.jpg" };
const abby = { id: "abby", name: "Abby", handle: "abby", role: "member", avatarUrl: "/abby.jpg" };

const searchDelay = 150;
const refreshInterval = 60_000;

function expectSuggestion(user, scope = document) {
	const options = scope.querySelectorAll('[role="option"]');
	assert.equal(options.length, 1, `expected one suggestion for @${user.handle}`);
	assert.ok(options[0].textContent.includes(`@${user.handle}`), options[0].textContent);
}

for (const outcome of ["succeeds", "fails"]) {
	test(`@ab stays selectable when the earlier @a search ${outcome} last`, async t => {
		const { field, takeLoad, writes } = await openChannel(t);
		await edit(field, "@a");
		t.mock.timers.tick(searchDelay);
		const first = takeLoad("/api/channels/general/members?q=a");
		await edit(field, "@ab");
		t.mock.timers.tick(searchDelay);
		await takeLoad("/api/channels/general/members?q=ab").respond([abby]);
		expectSuggestion(abby);

		if (outcome === "succeeds") await first.respond([ada]);
		else await first.fail();
		expectSuggestion(abby);
		await act(async () => { press(field, "Enter"); });
		assert.equal(field.value, "@abby ");
		assert.equal(writes.length, 0);
	});
}

test("an earlier result cannot overwrite a repeated search for the same text", async t => {
	const { field, takeLoad } = await openChannel(t);
	await edit(field, "@a");
	t.mock.timers.tick(searchDelay);
	const first = takeLoad("/api/channels/general/members?q=a");
	await edit(field, "");
	await edit(field, "@a");
	t.mock.timers.tick(searchDelay);
	await takeLoad("/api/channels/general/members?q=a").respond([abby]);
	expectSuggestion(abby);
	await first.respond([ada]);
	expectSuggestion(abby);
});

test("Forward searches the new recipient even when the note stays the same", async t => {
	const { dialog, note, takeLoad } = await openForward(t, [channel, design]);
	await edit(note, "@a");
	t.mock.timers.tick(searchDelay);
	const general = takeLoad("/api/channels/general/members?q=a");
	await selectRecipient(dialog, design.id);
	t.mock.timers.tick(searchDelay);
	await takeLoad("/api/channels/design/members?q=a").respond([abby]);
	expectSuggestion(abby, dialog);
	await general.respond([ada]);
	expectSuggestion(abby, dialog);
});

test("Forward releases the previous recipient's suggestions and Tab while the next search loads", async t => {
	const { dialog, note, takeLoad } = await openForward(t, [channel, design]);
	await edit(note, "@a");
	t.mock.timers.tick(searchDelay);
	await takeLoad("/api/channels/general/members?q=a").respond([ada]);
	expectSuggestion(ada, dialog);
	await selectRecipient(dialog, design.id);
	t.mock.timers.tick(searchDelay);
	const next = takeLoad("/api/channels/design/members?q=a");
	assert.equal(dialog.querySelector('[role="option"]')?.textContent, undefined);
	await act(async () => { assert.equal(press(note, "Tab"), false); });
	assert.equal(note.value, "@a");
	await next.respond([abby]);
	await act(async () => { press(note, "Tab"); });
	assert.equal(note.value, "@abby ");
});

async function openWorkspace(t, channels) {
	const view = await openApp(t);
	await view.takeLoad("/api/channels").respond(channels);
	return view;
}

function banner() {
	return document.querySelector('[role="status"]')?.textContent ?? "";
}

test("a failed online status check reports uncertainty and the next poll can recover", async t => {
	const { takeLoad } = await openWorkspace(t, []);
	assert.equal(banner(), "");
	await takeLoad("/api/workspace/status").fail();
	assert.match(banner(), /Couldn't check the workspace status/);
	t.mock.timers.tick(refreshInterval);
	await takeLoad("/api/workspace/status").respond({ plan: "paid", isReadOnly: true });
	assert.match(banner(), /read-only/);
	t.mock.timers.tick(refreshInterval);
	await takeLoad("/api/workspace/status").fail();
	assert.match(banner(), /Couldn't check the workspace status/);
});

for (const outcome of ["succeeds", "fails"]) {
	test(`a slow first poll that ${outcome} cannot replace a newer read-only warning`, async t => {
		const { takeLoad } = await openWorkspace(t, []);
		const first = takeLoad("/api/workspace/status");
		t.mock.timers.tick(refreshInterval);
		await takeLoad("/api/workspace/status").respond({ plan: "paid", isReadOnly: true });
		assert.match(banner(), /read-only/);
		if (outcome === "succeeds") await first.respond({ plan: "paid", isReadOnly: false });
		else await first.fail();
		assert.match(banner(), /read-only/);
	});
}

test("a slow poll can still report status while the next poll is pending", async t => {
	const { takeLoad } = await openWorkspace(t, []);
	const first = takeLoad("/api/workspace/status");
	t.mock.timers.tick(refreshInterval);
	const second = takeLoad("/api/workspace/status");
	await first.respond({ plan: "paid", isReadOnly: true });
	assert.match(banner(), /read-only/);
	await second.respond({ plan: "paid", isReadOnly: false });
	assert.equal(banner(), "");
});

test("a failed channel list shows an error instead of an empty workspace", async t => {
	const { takeLoad } = await openApp(t);
	const pending = document.body.textContent;
	await takeLoad("/api/channels").fail();
	assert.match(pending, /Loading/);
	assert.match(document.querySelector('[role="alert"]')?.textContent ?? "", /Couldn't load your channels/);
	assert.doesNotMatch(document.body.textContent, /Loading/);
	assert.ok(!document.querySelector("textarea"));
});

test("switching channels leaves the old draft and pending requests behind", async t => {
	const { takeLoad } = await openWorkspace(t, [channel, design]);
	const general = takeLoad("/api/channels/general/messages");
	await edit(document.querySelector("textarea"), "only for general");
	await act(async () => button("#design").click());
	const field = document.querySelector("textarea");
	assert.equal(field.value, "");
	await takeLoad("/api/channels/design/messages").respond([{ ...message, channelId: design.id, text: "Design update" }]);
	await takeLoad("/api/channels/design/draft").respond({ text: "design draft" });
	assert.equal(field.value, "design draft");
	await takeLoad("/api/channels/general/draft").fail();
	await general.respond([message]);
	assert.equal(document.querySelector("textarea").value, "design draft");
	assert.equal(document.querySelector("ol p")?.textContent, "Design update");
	assert.equal(document.querySelector('[role="alert"]')?.textContent, undefined);
});

test("slash focuses the channel from the page and is released on unmount", async t => {
	const { field, unmount } = await openChannel(t);
	field.blur();
	assert.ok(document.activeElement === document.body);
	assert.equal(press(document.body, "/"), true);
	assert.ok(document.activeElement === field);
	await unmount();
	assert.ok(document.activeElement === document.body);
	assert.equal(press(document.body, "/"), false);
});

test("slash follows the sidebar from a channel to a DM and respects an active editor", async t => {
	const dm = { id: "direct", isDm: true, name: "direct", recipient: ada };
	const { unmount } = await openWorkspace(t, [channel, dm]);
	await act(async () => button("Ada").click());
	const field = document.querySelector("textarea");
	assert.equal(field.placeholder, "Message Ada");
	field.blur();
	assert.equal(press(document.body, "/"), true);
	assert.ok(document.activeElement === field);
	assert.equal(press(field, "/"), false);
	await unmount();
	assert.equal(press(document.body, "/"), false);
});

test("the channel and its open thread keep separate suggestions and shortcuts", async t => {
	const { field, takeLoad } = await openChannel(t);
	await edit(field, "@a");
	t.mock.timers.tick(searchDelay);
	const channelSearch = takeLoad("/api/channels/general/members?q=a");
	await act(async () => button("Reply").click());
	const thread = document.querySelector("aside");
	const reply = thread.querySelector("textarea");
	await edit(reply, "@ab");
	t.mock.timers.tick(searchDelay);
	await takeLoad("/api/channels/general/members?q=ab").respond([abby]);
	await channelSearch.respond([ada]);

	expectSuggestion(abby, thread);
	expectSuggestion(ada, document.querySelector("section"));
	reply.focus();
	assert.equal(press(reply, "/"), false);
	assert.ok(document.activeElement === reply);
	await act(async () => { press(reply, "Tab"); });
	assert.equal(reply.value, "@abby ");
	assert.equal(field.value, "@a");
	reply.blur();
	assert.equal(press(document.body, "/"), true);
	assert.ok(document.activeElement === field);
	await act(async () => { press(field, "Tab"); });
	assert.equal(field.value, "@ada ");
	assert.equal(reply.value, "@abby ");
});

async function openFirstThread(t) {
	const { takeLoad, writes } = await openWorkspace(t, [channel]);
	const other = { ...message, id: "m2", ts: "2", text: "Another topic" };
	await takeLoad("/api/channels/general/messages").respond([message, other]);
	const [first, second] = document.querySelectorAll("ol li");
	await act(async () => button("Reply", first).click());
	return {
		takeLoad, writes,
		firstReplies: takeLoad("/api/channels/general/messages?thread=1"),
		switchThread: () => act(async () => button("Reply", second).click()),
	};
}

test("a late reply list cannot hide the next thread's load failure", async t => {
	const { firstReplies, switchThread, takeLoad } = await openFirstThread(t);
	await switchThread();
	await takeLoad("/api/channels/general/messages?thread=2").fail();
	const thread = () => document.querySelector("aside");
	assert.match(thread().textContent, /Another topic/);
	assert.match(thread().querySelector('[role="alert"]')?.textContent, /Couldn't load replies/);
	await firstReplies.respond([{ ...message, id: "r1", threadTs: "1", text: "Earlier reply" }]);
	assert.match(thread().querySelector('[role="alert"]')?.textContent, /Couldn't load replies/);
	assert.doesNotMatch(thread().textContent, /Earlier reply|Loading|No messages yet/);
});

test("a pending reply stays in its own thread when the user opens another", async t => {
	const { firstReplies, switchThread, takeLoad, writes } = await openFirstThread(t);
	await firstReplies.respond([]);
	await edit(document.querySelector("aside textarea"), "For the first thread");
	await act(async () => button("Send", document.querySelector("aside")).click());
	assert.equal(writes.length, 1);
	assert.equal(writes[0].body.threadTs, "1");
	assert.equal(writes[0].body.text, "For the first thread");

	await switchThread();
	await takeLoad("/api/channels/general/messages?thread=2").respond([]);
	await edit(document.querySelector("aside textarea"), "For the second thread");
	await writes[0].respond({ ...message, ...writes[0].body, id: "r1", authorId: "me", ts: "3" });
	const thread = document.querySelector("aside");
	assert.match(thread.textContent, /Another topic/);
	assert.doesNotMatch(thread.textContent, /For the first thread/);
	assert.equal(thread.querySelector("textarea").value, "For the second thread");
	await act(async () => button("Send", thread).click());
	assert.equal(writes.length, 2);
	assert.equal(writes[1].body.threadTs, "2");
	await writes[1].respond({ ...message, ...writes[1].body, id: "r2", authorId: "me", ts: "4" });
	assert.equal(thread.querySelector("ol p")?.textContent, "For the second thread");
});
