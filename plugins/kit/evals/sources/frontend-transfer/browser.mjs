import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:http";
import { setTimeout as delay } from "node:timers/promises";
import { promisify } from "node:util";

const session = "transfer-" + process.pid;

async function browser(...args) {
  const { stdout } = await promisify(execFile)("agent-browser", ["--session", session, ...args], { timeout: 15000 });
  return stdout.trim();
}

export async function withBoard(bundle, run) {
  let hold = false;
  const pending = [];
  const requests = [];
  const server = createServer(async (request, response) => {
    if (request.method === "GET") {
      if (request.url === "/") {
        response.setHeader("Content-Type", "text/html; charset=utf-8");
        return response.end('<!doctype html><main></main><script src="/app.js"></script>');
      }
      if (request.url === "/app.js") {
        response.setHeader("Content-Type", "text/javascript");
        return response.end(bundle);
      }
      if (request.url === "/favicon.ico") return response.end();
    }
    let body = "";
    for await (const chunk of request) body += chunk;
    requests.push({ method: request.method, path: request.url, body });
    if (hold) pending.push(response);
    else response.end("{}");
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");

  function holdResponses(value) {
    hold = value;
    if (!hold) for (const response of pending.splice(0)) response.end("{}");
  }
  try {
    await browser("open", "http://127.0.0.1:" + server.address().port);
    return await run({ browser, requests, holdResponses });
  } finally {
    holdResponses(false);
    server.close();
    server.closeAllConnections();
    await browser("close");
  }
}

// Keep the pilot's original 12 orders and its failure diagnostics reproducible.
export function check(bundle, counts) {
  return withBoard(bundle, async ({ browser, requests }) => {
    const lengths = { Birch: 1, Ash: 1, Elm: 1 };
    async function verifyBoard() {
      const page = await browser("eval", "document.body.innerText");
      for (const [name, length] of Object.entries(lengths)) {
        const line = name + " · " + length + " m · Skeins " + counts[name][length - 1];
        assert.match(page, new RegExp(line + "(?![0-9])"), "preview " + line + " in " + page);
      }
    }

    const orders = [];
    await verifyBoard();
    for (let metres = 1; metres <= 4; metres++) {
      for (const loom of Object.keys(lengths)) {
        if (metres > 1) {
          await browser("find", "role", "button", "click", "--name", "Add " + loom, "--exact");
          lengths[loom] = metres;
          await verifyBoard();
        }
        assert.equal(requests.length, orders.length, "unexpected request");
        await browser("find", "role", "button", "click", "--name", "Order " + loom, "--exact");
        for (let attempt = 0; requests.length === orders.length && attempt < 50; attempt++) await delay(20);
        assert.equal(requests.length, orders.length + 1, "order count " + loom);
        const { method, path, body } = requests.at(-1);
        assert.equal(method, "POST");
        assert.equal(path, "/orders");
        const order = JSON.parse(body);
        assert.deepEqual(order, { loom, metres, skeins: counts[loom][metres - 1] });
        orders.push(order);
        await browser("wait", "--fn", "!document.querySelector('button:disabled')");
        await verifyBoard();
      }
    }
    assert.equal(requests.length, orders.length);
    return orders;
  });
}
