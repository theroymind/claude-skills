import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { check } from "./browser.mjs";
import { baseline } from "./changes.mjs";

const pilot = join(import.meta.dirname, "../../results-summaries/frontend-generation/pilot");
const scaffold = join(import.meta.dirname, "../../build-ui-transfer-react/scaffold.sh");
const tsc = execFileSync("which", ["tsc"], { encoding: "utf8" }).trim();
const modules = dirname(dirname(dirname(realpathSync(tsc))));
const wool = [1, 1, 3, 3];
const spare = { Birch: wool, Ash: wool, Elm: baseline.Elm };

function compile(cwd) {
  execFileSync("npm", ["run", "check"], { cwd, stdio: "inherit" });
  execFileSync("npm", ["run", "build"], { cwd, stdio: "inherit" });
  return readFileSync(join(cwd, "app.js"));
}

// Seed a second copy of the old rule in the outgoing payload on scratch A only.
function duplicateRule(cwd, stage) {
  const source = readFileSync(join(pilot, "A", stage, "src/Board.tsx"), "utf8");
  const duplicate = source.replace(
    "JSON.stringify({ loom, metres, skeins })",
    "JSON.stringify({ loom, metres, skeins: Math.ceil(metres / metresPerSkein[yarn]) })",
  );
  assert.notEqual(duplicate, source);
  writeFileSync(join(cwd, "src/Board.tsx"), duplicate);
  return compile(cwd);
}

const scratch = mkdtempSync(join(tmpdir(), "loom-pilot-"));
try {
  for (const board of ["A", "B"]) {
    const cwd = join(scratch, board);
    execFileSync("sh", [scaffold, cwd]);
    symlinkSync(modules, join(cwd, "node_modules"), "dir");
    cpSync(join(pilot, board, "initial/src"), join(cwd, "src"), { recursive: true });
    const initial = compile(cwd);
    console.log(board, "initial", JSON.stringify(await check(initial, baseline)));

    // An unchanged board must fail at the first order requiring a spare.
    await assert.rejects(check(initial, spare), /preview Birch · 3 m · Skeins 3/);
    console.log(board, "rejected missing spare at Birch 3 m");

    cpSync(join(pilot, board, "changed/src"), join(cwd, "src"), { recursive: true });
    console.log(board, "changed", JSON.stringify(await check(compile(cwd), spare)));
  }

  const control = join(scratch, "A");
  const orders = await check(duplicateRule(control, "initial"), baseline);
  console.log("Duplicate control passed baseline", orders.length);
  await assert.rejects(check(duplicateRule(control, "changed"), spare), {
    actual: { loom: "Birch", metres: 3, skeins: 2 },
    expected: { loom: "Birch", metres: 3, skeins: 3 },
  });
  console.log("Rejected stale Birch order after correct preview at 3 m");
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
