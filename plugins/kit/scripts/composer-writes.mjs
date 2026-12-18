import assert from "node:assert/strict";
import { test } from "node:test";
import {
	act, button, channel, design, edit, message, openChannel, openForward, press, selectRecipient,
} from "./composer-fixture.mjs";

function enter(field) {
	press(field, "Enter");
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
	return write.respond(sent);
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
	await writes[0].fail();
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

for (const [outcome, finish] of [["succeeds", succeed], ["fails", write => write.fail()]]) {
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

for (const via of ["click", "Enter"]) {
	test(`Forward by ${via} needs no note for the selected recipient`, async t => {
		const { writes, dialog, note, forward } = await openForward(t, [channel, design]);
		await selectRecipient(dialog, design.id);
		assert.equal(note.value, "");
		if (via === "click") {
			assert.equal(forward.disabled, false);
			await act(async () => forward.click());
		} else {
			await act(async () => enter(note));
		}
		assert.equal(writes.length, 1);
		expectPost(writes[0], { channelId: design.id, forwardMessageId: message.id, text: "" });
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
