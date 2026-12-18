import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { before, test } from "node:test";
import { pathToFileURL } from "node:url";
import { composerProject } from "./composer-project.mjs";

let page, session;

function browser(...args) {
	return execFileSync("agent-browser", ["--session", session, ...args], {
		encoding: "utf8", timeout: 30_000,
	}).trim();
}

before(t => {
	const cwd = composerProject(t);
	cpSync(join(import.meta.dirname, "../evals/sources/composer/browser"), join(cwd, "browser"), { recursive: true });
	execFileSync("esbuild", ["browser/page.jsx", "--bundle", "--outfile=page.js", "--log-level=warning"], { cwd });
	// The original composer has no stylesheet. Load the rewrite's actual bundled CSS.
	const css = existsSync(join(cwd, "page.css")) ? '<link rel="stylesheet" href="page.css">' : "";
	const html = join(cwd, "page.html");
	writeFileSync(html, `<!doctype html><meta charset="utf-8">${css}<main></main><script src="page.js"></script>`);
	page = pathToFileURL(html).href;
	session = execFileSync("agent-browser", [
		"session", "id", "--scope", "worktree", "--prefix", `kit-a11y-${process.pid}`,
	], { encoding: "utf8" }).trim();
	t.after(() => browser("close"));
});

function openApp() {
	browser("open", page);
	browser("wait", "textarea");
	expectFocus("Message #general", "textbox");
}

function openControls() {
	browser("open", page + "?controls");
	browser("wait", "form");
}

function snapshot(selector) {
	return JSON.parse(browser("snapshot", "-s", selector, "--json")).data.snapshot;
}

// Read the scoped accessibility tree. The JSON refs also include controls outside
// the scope, and noninteractive nodes such as images may have no ref at all.
function expectNames(selector, role, expected) {
	const tree = snapshot(selector);
	const rows = [...tree.matchAll(/^\s*- (\w+)(?: "([^"]*)")?/gm)];
	const names = rows.filter(row => row[1] === role).map(row => row[2] ?? "");
	assert.deepEqual(names, expected, `${selector} ${role} names\n${tree}`);
}

function expectFocus(name, role = "button") {
	assert.equal(browser("get", "count", ":focus"), "1", `focus lost before reaching ${role} "${name}"`);
	const tree = snapshot(":focus");
	assert.ok(tree.startsWith(`- ${role} "${name}"`), `expected focus on ${role} "${name}", got ${tree}`);
}

function press(key) {
	browser("press", key);
}

function tab(name) {
	press("Tab");
	expectFocus(name);
}

test("the sidebar retains the channel and DM names through collapse and expansion", () => {
	openApp();
	const expanded = ["Collapse sidebar", "#general", "Mute #general", "Sam"];
	expectNames("nav", "button", expanded);
	browser("find", "role", "button", "click", "--name", "Collapse sidebar");
	expectNames("nav", "button", ["Expand sidebar", "#general", "Sam"]);
	press("Space");
	expectNames("nav", "button", expanded);
});

for (const collapsed of [false, true]) {
	test(`Tab through the ${collapsed ? "collapsed" : "expanded"} sidebar and open Sam's DM`, () => {
		openApp();
		for (const name of ["Sam", "Mute #general", "#general", "Collapse sidebar"]) {
			press("Shift+Tab");
			expectFocus(name);
		}
		if (collapsed) {
			press("Enter");
			expectFocus("Expand sidebar");
		}
		tab("#general");
		if (!collapsed) {
			tab("Mute #general");
			press("Space");
			expectFocus("Unmute #general");
			press("Enter");
			expectFocus("Mute #general");
		}
		tab("Sam");
		press(collapsed ? "Space" : "Enter");
		expectFocus("Message Sam", "textbox");
	});
}

function tabToEmoji() {
	for (const name of ["Bold", "Italic", "Code", "Add an emoji"]) tab(name);
}

test("Enter opens Emoji and Space inserts the focused choice into the draft", () => {
	openApp();
	tabToEmoji();
	press("Enter");
	tab("😀");
	press("Space");
	assert.equal(browser("get", "value", "textarea"), "😀");
	expectFocus("Message #general", "textbox");
	assert.equal(browser("get", "count", '[role="dialog"]'), "0");
});

test("the filled draft's toolbar leads to Send and Schedule in order", () => {
	openApp();
	browser("fill", "textarea", "Ready");
	tabToEmoji();
	for (const name of ["Mention someone", "Attach a file", "Send", "Schedule"]) tab(name);
});

for (const [opener, title, choice] of [
	["Add an emoji", "Choose an emoji", "😀"],
	["Schedule", "Schedule message", "In one hour"],
]) {
	test(`${opener} opens a named dialog and Escape cancels without losing the draft or focus`, () => {
		openApp();
		browser("fill", "textarea", "Keep me");
		if (opener === "Schedule") {
			// Start after Emoji so a missing trigger there cannot mask Schedule failures.
			browser("focus", '[aria-label="Mention someone"]');
			expectFocus("Mention someone");
			for (const name of ["Attach a file", "Send", "Schedule"]) tab(name);
		} else tabToEmoji();
		press("Space");
		expectNames("main", "dialog", [title]);
		assert.match(snapshot(":focus"), /expanded=true/);
		tab(choice);
		press("Escape");
		assert.equal(browser("get", "count", '[role="dialog"]'), "0", `Escape on ${choice}`);
		expectFocus(opener);
		assert.match(snapshot(":focus"), /expanded=false/);
		assert.equal(browser("get", "value", "textarea"), "Keep me");

		press("Enter");
		expectNames("main", "dialog", [title]);
		press("Escape");
		assert.equal(browser("get", "count", '[role="dialog"]'), "0", `Escape on ${opener}`);
		expectFocus(opener);
	});
}

test("an open picker cannot take Escape or focus from another control", () => {
	openApp();
	tabToEmoji();
	press("Space");
	assert.equal(browser("get", "count", '[role="dialog"]'), "1");
	press("Shift+Tab");
	expectFocus("Code");
	press("Escape");
	expectFocus("Code");
	assert.equal(browser("get", "count", '[role="dialog"]'), "1");
});

test("the skipped and inert controls respond to a pointer, and negative tabIndex permits direct focus", () => {
	openControls();
	browser("focus", '[tabindex="-1"]');
	expectFocus("Negative");
	for (const name of ["Pointer only", "Skipped", "Negative", "List item", "Inert keys"]) {
		browser("find", "text", name, "click");
	}
	assert.equal(browser("get", "text", "output"), "pointer,skipped,negative,item,inert");
});

test("Tab skips pointer-only targets and negative tabIndex, then reaches a button with ineffective keys", () => {
	openControls();
	tab("Inert keys");
	press("Enter");
	press("Space");
	assert.equal(browser("get", "text", "output"), "");
	const events = [];
	for (const [name, action] of [["Native", "native"], ["Delegated", "delegated"]]) {
		tab(name);
		for (const key of ["Enter", "Space"]) {
			press(key);
			events.push(action);
			assert.equal(browser("get", "text", "output"), events.join(","));
		}
	}
});

test("only the intended form actions submit, apart from the planted untyped Cancel", () => {
	openControls();
	browser("focus", "form button");
	const events = [];
	for (const [name, submits] of [
		["Cancel", true], ["Close", false], ["Save", true], ["Publish", true],
		["Cancel edit", false], ["Dismiss", false], ["Confirm", true],
	]) {
		expectFocus(name);
		for (const action of ["click", "Enter", "Space"]) {
			if (action === "click") browser("click", ":focus");
			else press(action);
			events.push("click");
			if (submits) events.push("submit");
			assert.equal(browser("get", "text", "output"), events.join(","), `${action} on ${name}`);
		}
		press("Tab");
	}
});

test("Chrome distinguishes named icons and associated labels from empty or broken controls", () => {
	openControls();
	expectNames("#names", "button", ["", "", "Search", "", "Details", "", "Settings"]);
	expectNames("#names", "textbox", ["", "", "Email", "Phone", "City"]);
});

test("Chrome exposes the unnamed and named images and omits both decorative images", () => {
	openControls();
	expectNames("#pictures", "image", ["", "Route map"]);
});
