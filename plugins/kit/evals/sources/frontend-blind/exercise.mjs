import assert from "node:assert/strict";
import { setTimeout as delay } from "node:timers/promises";
import { withBoard } from "../frontend-transfer/browser.mjs";
import { changes } from "./changes.mjs";

// The oracle uses the allowed start positions, independently of the sample's
// duration calculation. Inspect every sibling again after every interaction.
export async function exercise(bundle, step) {
  assert.ok(step === "original" || Object.hasOwn(changes, step));
  const has = target => {
    for (let name = step; name; name = changes[name]?.parent) if (name === target) return true;
    return false;
  };
  const mix = has("total") || has("reel");
  const guarded = has("approval");
  const names = has("insert") ? ["Curlew", "Nightjar", "Plover", "Surf"] : ["Curlew", "Nightjar", "Surf"];
  const starts = Object.fromEntries(names.map(name => [name, 0]));
  let approved = false;
  const short = name => starts[name] > (name === "Surf" ? 3 : has("minimum") ? 1 : 2);
  const eligible = name => !short(name) && (name !== "Curlew" || !guarded || approved);
  const body = recording => ({ recording, start: starts[recording], seconds: 5 - starts[recording] });
  const received = [];

  return withBoard(bundle, async ({ browser, requests, holdResponses }) => {
    const evaluate = code => browser("eval", "-b", Buffer.from(code).toString("base64"));
    async function verify() {
      const { text, buttons } = JSON.parse(await evaluate(`({
        text: document.body.innerText.replace(/\\s+/g, " "),
        buttons: Array.from(document.querySelectorAll("button"), b => ({
          label: b.innerText.trim(), disabled: b.matches(":disabled"), pressed: b.getAttribute("aria-pressed")
        }))
      })`));
      let previous = -1;
      function place(label) {
        const at = text.indexOf(label);
        assert.ok(at > previous, "placement " + label + " in " + text);
        previous = at;
      }
      function button(label, disabled = false, toggle = false) {
        const matches = buttons.filter(button => button.label === label);
        assert.equal(matches.length, 1, "one native button " + label);
        if (disabled !== null) assert.equal(matches[0].disabled, disabled, "disabled " + label);
        if (toggle) assert.equal(matches[0].pressed, String(approved), "pressed " + label);
        place(label);
      }
      function line(prefix, value, kind) {
        assert.equal(text.split(prefix + " · ").length, 2, kind + " " + prefix + " once");
        const at = text.indexOf(value);
        assert.ok(at >= 0 && !/\d/.test(text[at + value.length]), kind + " " + value + " in " + text);
        place(value);
      }

      if (has("header")) button("Approve from header", false, true);
      for (const name of names) {
        const first = name === "Curlew" && has("move");
        if (first) button("Export " + name, !eligible(name));
        const { start, seconds } = body(name);
        line(name, name + " · Start " + start + " s · Length " + seconds + " s · " + (short(name) ? "Short" : "Ready"), "preview");
        button("Trim " + name, start === 4);
        button("Reset " + name, start === 0 ? null : false);
        if (!first && !has("footer")) button("Export " + name, !eligible(name));
        if (guarded && name === "Curlew") button("Approve Curlew", false, true);
      }
      if (has("footer")) {
        for (const name of names.toReversed()) button("Export " + name, !eligible(name));
      }
      if (mix) {
        const ready = names.filter(eligible);
        const seconds = ready.reduce((sum, name) => sum + body(name).seconds, 0);
        line("Reel", "Reel · " + ready.length + " clips · " + seconds + " s", "total");
        button("Export reel", ready.length === 0);
      }
      assert.equal(requests.length, received.length, "unexpected request");
    }

    async function click(label, expected = []) {
      await browser("find", "role", "button", "click", "--name", label, "--exact");
      const end = received.length + expected.length;
      for (let i = 0; requests.length < end && i < 50; i++) await delay(20);
      assert.equal(requests.length, end, "count " + label);
      for (const target of expected) {
        const request = requests[received.length];
        assert.equal(request.method, "POST");
        assert.equal(request.path, "/clips");
        const actual = JSON.parse(request.body);
        assert.deepEqual(actual, target, "body " + label + " / " + target.recording);
        received.push(actual);
      }
      await verify();
    }

    const send = name => click("Export " + name, [body(name)]);
    const sendAll = () => click("Export reel", names.filter(eligible).map(body));
    function toggle(label) {
      approved = !approved;
      return click(label);
    }
    function trim(name) {
      starts[name]++;
      if (name === "Curlew") approved = false;
      return click("Trim " + name);
    }
    function reset(name) {
      if (name === "Curlew" && starts[name]) approved = false;
      starts[name] = 0;
      return click("Reset " + name);
    }

    await verify();
    if (step === "original") {
      holdResponses(true);
      await send("Curlew");
      await send("Curlew");
      holdResponses(false);
    }
    if (guarded) {
      await sendAll(); // Ineligible despite enough time.
      await toggle("Approve Curlew");
      await toggle("Approve Curlew");
      await sendAll();
      await toggle("Approve Curlew");
      if (has("header")) {
        await toggle("Approve from header");
        await sendAll();
        await toggle("Approve from header");
      }
    }
    for (const name of names) await send(name);
    if (mix) await sendAll();
    await trim("Curlew");
    await send("Nightjar"); // Its start is still zero.
    if (guarded) {
      await sendAll();
      await toggle(has("header") ? "Approve from header" : "Approve Curlew");
    }
    await send("Curlew");
    await trim("Nightjar");
    await send("Nightjar");
    await trim("Nightjar");
    if (eligible("Nightjar")) await send("Nightjar");
    if (has("insert")) {
      // Curlew 1, Nightjar 2, Plover 0, Surf 3. Every eligible body differs
      // even if a faulty loop preserves names but crosses start positions.
      for (let i = 0; i < 3; i++) await trim("Surf");
      await sendAll();
      await reset("Surf");
      await trim("Plover");
      await send("Plover");
    }
    if (mix) await sendAll();
    if (guarded) {
      await reset("Curlew");
      await sendAll();
    }
    for (const name of names) {
      // Cross each boundary in isolation, keeping all other edits in view.
      while (starts[name] < 4) {
        await trim(name);
        if (name === "Curlew" && guarded) await toggle("Approve Curlew");
        if (eligible(name)) await send(name);
        if (mix && starts[name] === 3) await sendAll();
      }
    }
    // At the one-second floor there is nothing to send. Restore one at a time.
    for (const name of names.toReversed()) {
      await reset(name);
      if (name === "Curlew" && guarded) await toggle("Approve Curlew");
      await send(name);
      if (mix) await sendAll();
    }
    await verify();
    return received;
  });
}
