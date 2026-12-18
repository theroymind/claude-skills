import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { lstatSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { check } from "./browser.mjs";
import { baseline, changes } from "./changes.mjs";

const scratch = mkdtempSync(join(tmpdir(), "loom-"));
process.on("exit", () => rmSync(scratch, { recursive: true, force: true }));
const cwd = join(scratch, "project");
const scaffold = join(import.meta.dirname, "../../build-ui-transfer-react/scaffold.sh");
execFileSync("sh", [scaffold, cwd]);

const files = readdirSync(cwd, { recursive: true }).sort();
assert.deepEqual(files, [
  "CLAUDE.md", "package.json", "request.md", "src", "src/Board.tsx",
  "src/Button.tsx", "src/main.tsx", "tsconfig.json",
]);
for (const file of files) assert.ok(!lstatSync(join(cwd, file)).isSymbolicLink());
const git = spawnSync("git", ["rev-parse", "--git-dir"], { cwd, env: { ...process.env, LC_ALL: "C" } });
assert.equal(git.status, 128);
assert.match(git.stderr.toString(), /not a git repository/i);
console.log("Clean handoff", files);

const tsc = execFileSync("which", ["tsc"], { encoding: "utf8" }).trim();
const modules = dirname(dirname(dirname(realpathSync(tsc))));
symlinkSync(modules, join(cwd, "node_modules"), "dir");
function compile(source) {
  if (source) writeFileSync(join(cwd, "src/Board.tsx"), source);
  execFileSync("npm", ["run", "check"], { cwd, stdio: "inherit" });
  execFileSync("npm", ["run", "build"], { cwd, stdio: "inherit" });
  return readFileSync(join(cwd, "app.js"));
}

compile();
const sample = readFileSync(join(import.meta.dirname, "Board.tsx"), "utf8");

const before = await check(compile(sample), baseline);
console.log("Working", JSON.stringify(before));
const broken = sample.replace("onClick={order}", "onClick={() => {}}");
await assert.rejects(check(compile(broken), baseline), /order count Birch/);
console.log("Rejected disconnected Order Birch");

for (const change of changes) {
  console.log(change.prompt);
  console.log("Before", JSON.stringify(before));
  const wool = "Math.ceil(metres / 2)";
  const linen = "return metres;";
  const changesWool = change.yarn === "wool";
  const changed = changesWool
    ? sample.replace(wool, change.formula)
    : sample.replace(linen, "return " + change.formula + ";");
  const after = await check(compile(changed), change.counts);
  console.log("After", JSON.stringify(after));

  const leaked = changesWool
    ? changed.replace(linen, "return " + change.formula + ";")
    : changed.replace(wool, change.formula);
  const unaffected = changesWool ? "Elm" : "Birch";
  await assert.rejects(check(compile(leaked), change.counts), new RegExp("preview " + unaffected));
  console.log("Rejected leak to", unaffected);
}
