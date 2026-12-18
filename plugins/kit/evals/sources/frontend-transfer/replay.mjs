import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { cases, controls } from "./cases.mjs";
import { snapshots } from "./snapshots.mjs";
import { exercise, repeatOrder } from "./exercise.mjs";

const [framework = "react", output, ...extra] = process.argv.slice(2);
assert.ok(["react", "vue"].includes(framework) && !extra.length, "Usage: node replay.mjs [react|vue] [new-snapshot-directory]");
const isVue = framework === "vue";
const scratch = mkdtempSync(join(tmpdir(), "loom-"));
process.on("exit", () => rmSync(scratch, { recursive: true, force: true }));
const cwd = join(scratch, "project");
const scaffold = join(import.meta.dirname, `../../build-ui-transfer-${framework}/scaffold.sh`);
execFileSync("sh", [scaffold, cwd]);

const files = readdirSync(cwd, { recursive: true }).sort();
assert.deepEqual(files, isVue ? [
  "CLAUDE.md", "eslint.config.mjs", "package.json", "request.md", "src",
  "src/Board.vue", "src/Button.vue", "src/main.ts", "tsconfig.json", "vite.config.mjs",
] : [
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
const source = snapshots(framework);
if (output) mkdirSync(output);

function compile(name, sources) {
  const project = join(scratch, name);
  cpSync(cwd, project, { recursive: true });
  const src = join(project, "src");
  for (const [file, source] of Object.entries(sources)) writeFileSync(join(src, file), source);
  symlinkSync(modules, join(project, "node_modules"), "dir");
  execFileSync("npm", ["run", "check"], { cwd: project, stdio: "inherit" });
  execFileSync("npm", ["run", "build"], { cwd: project, stdio: "inherit" });
  return readFileSync(join(project, isVue ? "dist/app.js" : "app.js"));
}

compile("starter", {});
for (const scenario of cases(source)) {
  const { name, parent, files } = scenario;
  const changed = Object.keys(files).filter(file => files[file] !== parent?.files[file]);
  console.log("Edit", parent?.name ?? "starter", "->", name, changed.join(", "));
  const bundle = compile(name, files);
  if (!parent) {
    await repeatOrder(bundle);
    console.log("Repeated order while pending", 2);
  }
  const orders = await exercise(bundle, scenario);
  console.log("Passed", name, orders.length, JSON.stringify(orders));
  if (output) cpSync(join(scratch, name, "src"), join(output, name), { recursive: true });

  for (const [defect, broken, expected] of controls(source, scenario)) {
    const control = compile(name + "-" + defect, broken);
    await assert.rejects(exercise(control, scenario), expected);
    console.log("Rejected", name, defect);
  }
}
