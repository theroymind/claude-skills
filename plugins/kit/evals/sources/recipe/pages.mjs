import assert from "node:assert/strict";
import { test } from "node:test";
import { prepare } from "./project.mjs";

let require, JSDOM, act, h;
try {
	require = prepare(...process.argv.slice(2));
	({ JSDOM } = require("jsdom"));
	({ act, createElement: h } = require("react"));
	require.resolve("react-dom/client");
} catch (error) {
	console.error("Recipe checks unavailable", error);
	process.exit(2);
}

const draft = {
	title: "Bean soup",
	ingredients: [{ id: "i7", name: "beans", amount: "1 cup" }, { id: "i8", name: "water", amount: "2 cups" }],
	steps: [{ id: "s3", text: "Soak" }, { id: "s4", text: "Boil" }],
};
const recipe = { ...draft, id: "r42", authorId: "cook9" };
const url = "/api/recipes/" + recipe.id;

async function mount(t, path, component, callback) {
	const { window } = new JSDOM("<main></main>", { url: "https://cookbook.test" });
	Object.assign(globalThis, { window, document: window.document, IS_REACT_ACT_ENVIRONMENT: true });
	const root = require("react-dom/client").createRoot(document.querySelector("main"));
	t.after(async () => {
		await act(async () => root.unmount());
		window.close();
	});

	const requests = [];
	const responses = [];
	t.mock.method(globalThis, "fetch", (url, { method = "GET", body } = {}) => {
		const { promise, resolve } = Promise.withResolvers();
		requests.push({ method, url, body: body === undefined ? undefined : JSON.parse(body) });
		responses.push(resolve);
		return promise;
	});
	const done = t.mock.fn();
	const Page = require("./" + path)[component];
	await act(async () => root.render(h(Page, { recipeId: recipe.id, [callback]: done })));

	function expectRequests(expected, calls = 0) {
		assert.deepEqual(requests, expected);
		assert.equal(done.mock.callCount(), calls, callback);
	}

	function respond(data, status = 200) {
		return act(async () => responses.shift()(Response.json(data, { status })));
	}

	return { expectRequests, respond, done };
}

function button(pattern, scope = document) {
	const match = [...scope.querySelectorAll("button")].find(node =>
		pattern.test(node.getAttribute("aria-label") ?? node.textContent.trim()));
	assert.ok(match, `missing button ${pattern}`);
	return match;
}

function click(node) {
	return act(async () => node.click());
}

function fields(pattern) {
	return [...document.querySelectorAll("input:not([type=hidden]), textarea")].filter(node =>
		pattern.test(node.getAttribute("aria-label") ?? node.labels?.[0]?.textContent ?? node.placeholder));
}

function field(pattern) {
	const [match] = fields(pattern);
	assert.ok(match, `missing field ${pattern}`);
	return match;
}

async function edit(pattern, value) {
	const node = field(pattern);
	assert.ok(!node.readOnly && !node.matches(":disabled"), `cannot edit ${pattern}`);
	await act(async () => {
		node.setRangeText(value, 0, node.value.length);
		node.dispatchEvent(new window.Event("input", { bubbles: true }));
	});
	assert.equal(field(pattern).value, value);
}

test("New Recipe publishes the draft and returns the created recipe", async t => {
	const { expectRequests, respond, done } = await mount(t, "new/NewRecipePage", "NewRecipePage", "onCreated");
	const ids = ["ingredient-id", "step-id"];
	t.mock.method(crypto, "randomUUID", () => ids.shift());
	await edit(/title/i, "Toast");
	await click(button(/^add ingredient$/i));
	await edit(/amount/i, "1 slice");
	await edit(/ingredient/i, "bread");
	await click(button(/^add step$/i));
	await edit(/step 1/i, "Grill");
	expectRequests([]);
	await click(button(/^publish$/i));
	const body = {
		title: "Toast",
		ingredients: [{ id: "ingredient-id", name: "bread", amount: "1 slice" }],
		steps: [{ id: "step-id", text: "Grill" }],
	};
	const writes = [{ url: "/api/recipes", method: "POST", body }];
	expectRequests(writes);
	const created = { ...body, id: "r99", authorId: "cook1" };
	await respond(created);
	expectRequests(writes, 1);
	assert.deepEqual(done.mock.calls[0].arguments[0], created);
});

async function openRecipe(t, path, component, callback, label) {
	const { expectRequests, respond } = await mount(t, path, component, callback);
	const get = { method: "GET", url, body: undefined };
	expectRequests([get]);
	assert.match(document.body.textContent, /loading/i);
	await respond({}, 503);
	expectRequests([get]);
	assert.match(document.body.textContent, /failed|error|couldn.t|could not|unable|went wrong/i);
	await click(button(/retry|try again|reload/i));
	const loads = [get, get];
	expectRequests(loads);
	assert.match(document.body.textContent, /loading/i);
	await respond(recipe);
	expectRequests(loads);
	assert.deepEqual(fields(/ingredient/i).map(node => node.value), ["beans", "water"]);
	assert.deepEqual(fields(/amount/i).map(node => node.value), ["1 cup", "2 cups"]);
	assert.equal(field(/step 1/i).value, "Soak");
	assert.equal(field(/step 2/i).value, "Boil");

	function action() {
		const header = document.querySelector("header, [role=banner]");
		assert.ok(header, "missing header");
		return button(label, header);
	}

	async function blocked() {
		assert.ok(action().matches(":disabled"), `expected disabled ${label}`);
		await click(action());
		expectRequests(loads);
	}

	async function changeAndRevert(pattern, value) {
		const original = field(pattern).value;
		await edit(pattern, value);
		assert.ok(!action().matches(":disabled"), `expected enabled after changing ${pattern}`);
		await edit(pattern, original);
		await blocked();
	}

	async function submitOnce(expected) {
		const submit = action();
		await click(submit);
		expectRequests(expected);
		// A pending button may change its text.
		await click(submit.isConnected ? submit : action());
		expectRequests(expected);
	}

	async function submit(write, result) {
		expectRequests(loads);
		const first = [...loads, write];
		await submitOnce(first);
		await respond({}, 500);
		expectRequests(first);
		const retried = [...first, write];
		await submitOnce(retried);
		await respond(result);
		expectRequests(retried, 1);
	}

	await blocked();
	return { blocked, changeAndRevert, submit };
}

const ingredients = [{ ...draft.ingredients[0], name: "lentils", amount: "2 cups" }, draft.ingredients[1]];
const steps = [draft.steps[0], { ...draft.steps[1], text: "Simmer" }];

test("Edit retries loading, rejects unchanged drafts and PUTs the edited recipe", async t => {
	const { changeAndRevert, submit } = await openRecipe(t, "edit/EditRecipePage", "EditRecipePage", "onSaved", /^save changes$/i);
	assert.equal(field(/title/i).value, draft.title);
	await changeAndRevert(/title/i, "Soup");
	await changeAndRevert(/ingredient/i, "lentils");
	await changeAndRevert(/amount/i, "2 cups");
	await changeAndRevert(/step 2/i, "Simmer");

	await edit(/title/i, "Lentil soup");
	await edit(/ingredient/i, "lentils");
	await edit(/amount/i, "2 cups");
	await edit(/step 2/i, "Simmer");
	const body = { title: "Lentil soup", ingredients, steps };
	await submit({ method: "PUT", url, body }, { ...recipe, ...body });
});

test("Suggest retries loading, requires a change and note, and POSTs only those fields", async t => {
	const { blocked, changeAndRevert, submit } = await openRecipe(
		t, "suggest/SuggestChangePage", "SuggestChangePage", "onSent", /^send suggestion$/i,
	);
	const titles = fields(/.*/).filter(node => node.value === draft.title);
	assert.ok(document.body.textContent.includes(draft.title) || titles.length, "missing recipe title");
	for (const title of [...titles, ...fields(/title/i)]) {
		assert.ok(title.readOnly || title.matches(":disabled"), "editable title");
	}
	for (const node of document.querySelectorAll("[contenteditable]:not([contenteditable=false])")) {
		assert.ok(!node.textContent.includes(draft.title), "editable title");
	}

	const note = "Cook more gently";
	const noteField = /note|reason|explain/i;
	assert.equal(field(noteField).value, "");
	await edit(/ingredient/i, "lentils");
	await blocked();
	await edit(/ingredient/i, "beans");
	await edit(noteField, note);
	await blocked();
	await changeAndRevert(/ingredient/i, "lentils");
	await changeAndRevert(/amount/i, "2 cups");
	await changeAndRevert(/step 2/i, "Simmer");
	await edit(noteField, "");
	await edit(/step 2/i, "Simmer");
	await blocked();
	await edit(noteField, "   ");
	await blocked();
	await edit(/ingredient/i, "lentils");
	await edit(/amount/i, "2 cups");
	await edit(noteField, note);
	const body = { ingredients, steps, note };
	await submit({ method: "POST", url: url + "/suggestions", body }, { id: "suggest1", recipeId: recipe.id });
});
