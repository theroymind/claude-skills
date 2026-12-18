import assert from "node:assert/strict";
import { setTimeout as delay } from "node:timers/promises";
import { withBoard } from "./browser.mjs";

async function expectTraffic(requests, offset, expected, label) {
  const end = offset + expected.length;
  for (let attempt = 0; requests.length < end && attempt < 50; attempt++) await delay(20);
  assert.equal(requests.length, end, "order count " + label);
  return requests.slice(offset).map(({ method, path, body }, index) => {
    const order = expected[index];
    assert.equal(method, "POST");
    assert.equal(path, "/orders");
    const received = JSON.parse(body);
    assert.deepEqual(received, order, `payload ${label} at ${order.metres} m / ${order.loom}`);
    return received;
  });
}

// A response must not be needed to accept the next click.
export function repeatOrder(bundle) {
  return withBoard(bundle, async ({ browser, requests, holdResponses }) => {
    holdResponses(true);
    const first = { loom: "Birch", metres: 1, skeins: 1 };
    const order = () => browser("find", "role", "button", "click", "--name", "Order Birch", "--exact");
    await order();
    await expectTraffic(requests, 0, [first], "first click");
    const locked = await browser("eval", '[...document.querySelectorAll("button:disabled")].some(b => b.innerText === "Order Birch")');
    assert.equal(locked, "false", "locked while pending");
    await order();
    await expectTraffic(requests, 1, [first], "repeat click");
    holdResponses(false);
  });
}

function verifyLayout({ text, buttons, pressed }, orders, scenario, ready) {
  const labels = [];
  const expectButton = label => {
    labels.push(label);
    assert.ok(text.includes(label), "missing " + label);
    return text.indexOf(label);
  };
  const state = "Birch calibration · " + (ready ? "Ready" : "Required");
  let previous = -1;
  if (scenario.toolbar) {
    previous = expectButton("Calibrate Birch from toolbar");
    assert.ok(text.indexOf(state) >= 0 && text.indexOf(state) < previous, "calibration state in toolbar");
  }
  if (scenario.bar) {
    const bar = orders.map(order => "Order " + order.loom);
    assert.deepEqual(buttons.slice(0, bar.length), bar, "bar order");
    for (const label of bar) expectButton(label);
    assert.ok(text.indexOf(bar.at(-1)) < text.indexOf("Birch ·"), "bar before previews");
  }

  for (const order of orders) {
    const { loom, metres } = order;
    const units = "spools" in order ? "Spools " + order.spools : "Skeins " + order.skeins;
    const line = loom + " · " + metres + " m · " + units;
    const preview = text.indexOf(line);
    assert.ok(preview >= 0 && !/\d/.test(text[preview + line.length]), "preview " + line + " in " + text);
    assert.equal(text.split(loom + " · ").length, 2, "one preview " + loom);
    const first = scenario.birchFirst && loom === "Birch";
    const above = first ? expectButton("Order " + loom) : preview;
    assert.ok(previous < above && above <= preview, "placement " + loom);
    const add = expectButton("Add " + loom);
    assert.ok(preview < add, "local Add " + loom);
    previous = add;
    if (!scenario.bar && !first) {
      const orderPosition = expectButton("Order " + loom);
      assert.ok(orderPosition > preview, "local Order " + loom);
      previous = Math.max(previous, orderPosition);
    }
    if (scenario.calibration && loom === "Birch") {
      const toggle = expectButton("Calibrate Birch");
      // The toolbar label starts with the same words. The local control follows Add.
      previous = scenario.toolbar ? text.lastIndexOf("Calibrate Birch") : toggle;
      assert.ok(previous > add, "local calibration");
      assert.ok(text.lastIndexOf(state) > add && text.lastIndexOf(state) < previous, "calibration state at Birch");
      assert.deepEqual(pressed, Array(scenario.toolbar ? 2 : 1).fill(String(ready)), "calibration pressed");
      assert.equal(text.split(state).length - 1, scenario.toolbar ? 2 : 1, "calibration state " + state);
    }
  }
  if (scenario.batch) {
    const metres = orders.reduce((sum, order) => sum + order.metres, 0);
    const skeins = orders.reduce((sum, order) => sum + order.skeins, 0);
    const total = "All looms · " + metres + " m · Skeins " + skeins;
    assert.ok(text.indexOf(total) > previous && !/\d/.test(text[text.indexOf(total) + total.length]), "total " + total);
    assert.equal(text.split("All looms · ").length, 2, "one total");
    expectButton("Order all");
  }
  assert.deepEqual(buttons.toSorted(), labels.toSorted(), "native controls");
}

export function exercise(bundle, scenario) {
  const { counts } = scenario;
  const looms = Object.keys(counts);
  const lengths = Object.fromEntries(looms.map(loom => [loom, 1]));
  let ready = !scenario.calibration;
  const orders = [];

  function body(loom) {
    const metres = lengths[loom];
    const count = counts[loom][metres - 1];
    return scenario.silk && loom === "Oak" ? { loom, metres, spools: count } : { loom, metres, skeins: count };
  }

  return withBoard(bundle, async ({ requests, browser }) => {
    async function verify() {
      const page = JSON.parse(await browser("eval", `({
        text: document.body.innerText,
        buttons: Array.from(document.querySelectorAll("button"), button => button.innerText),
        pressed: Array.from(document.querySelectorAll("button[aria-pressed]"), button => button.getAttribute("aria-pressed"))
      })`));
      verifyLayout(page, looms.map(body), scenario, ready);
      assert.equal(requests.length, orders.length, "unexpected traffic");
    }

    async function click(label, expected = []) {
      await browser("find", "role", "button", "click", "--name", label, "--exact");
      const received = await expectTraffic(requests, orders.length, expected, label);
      orders.push(...received);
      await verify();
    }

    const eligible = loom => ready || loom !== "Birch";
    const order = loom => click("Order " + loom, eligible(loom) ? [body(loom)] : []);
    const batch = () => click("Order all", looms.filter(eligible).map(body));
    async function advance(loom, target) {
      while (lengths[loom] < target) {
        lengths[loom]++;
        await click("Add " + loom);
        if (loom === "Birch" && lengths.Birch === 2) await order("Ash");
        await order(loom);
      }
    }

    await verify();
    if (scenario.calibration) {
      await order("Birch");
      await batch();
      ready = true;
      await click("Calibrate Birch");
    }
    for (const loom of looms) await order(loom);
    await advance("Birch", 3);
    await advance("Ash", 2);
    if (counts.Oak) await advance("Oak", 4);
    if (scenario.batch) await batch(); // Birch 3, Ash 2, Elm 1, Oak 4 when present.
    if (scenario.toolbar) {
      ready = false;
      await click("Calibrate Birch from toolbar");
      await order("Birch");
      await batch();
      ready = true;
      await click("Calibrate Birch from toolbar");
      await order("Birch");
      await batch();
    }
    for (const loom of looms) await advance(loom, counts[loom].length);
    return orders;
  });
}
