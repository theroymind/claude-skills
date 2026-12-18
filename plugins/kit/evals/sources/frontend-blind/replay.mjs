import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { changes } from "./changes.mjs";
import { exercise } from "./exercise.mjs";
import { projectFiles, snapshot, starter, writeTree } from "./project.mjs";
import { references } from "./reference.mjs";

const [framework, deps, output, step, ...extra] = process.argv.slice(2);
assert.ok(deps && !extra.length, "Usage: node replay.mjs react|vue dependency-directory [new-export-directory | source-directory step]");
const modules = realpathSync(join(deps, "node_modules"));
const project = starter(framework);
const pkg = JSON.parse(project["package.json"]);
for (const [name, version] of Object.entries({ ...pkg.dependencies, ...pkg.devDependencies })) {
  assert.equal(JSON.parse(readFileSync(join(modules, name, "package.json"))).version, version, name);
}

const scratch = mkdtempSync(join(tmpdir(), "replay-"));
process.on("exit", () => rmSync(scratch, { recursive: true, force: true }));
let checks = 0;
function compile(files) {
  const cwd = join(scratch, String(++checks));
  writeTree(cwd, files);
  symlinkSync(modules, join(cwd, "node_modules"), "dir"); // Offline host only.
  for (const command of ["check", "build"]) {
    execFileSync("npm", ["run", command], { cwd, stdio: "inherit" });
  }
  return { bundle: readFileSync(join(cwd, framework === "vue" ? "dist/app.js" : "app.js")), cwd };
}

async function verify(name, files) {
  const { bundle, cwd } = compile(files);
  const traffic = await exercise(bundle, name);
  console.log("Passed", name, traffic.length, JSON.stringify(traffic));
  if (!step && output) writeTree(join(resolve(output), name), snapshot(join(cwd, "src")));
}

if (step) {
  await verify(step, projectFiles(framework, snapshot(output)));
} else {
  if (output) mkdirSync(output);
  compile(project);
  const { local, snapshots, controls } = references(framework);
  function sample(files) {
    return { ...project, ...Object.fromEntries(Object.entries(files).map(([key, value]) => ["src/" + key, value])) };
  }
  for (const [name, files] of snapshots()) {
    console.log("Input", name, changes[name]?.parent ?? "starter");
    await verify(name, sample(files));
    if (name === "original") {
      const traffic = await exercise(compile(sample(local)).bundle, name);
      console.log("Passed local", traffic.length, JSON.stringify(traffic));
    }
    for (const [reason, broken, expected] of controls(name, files)) {
      const { bundle } = compile(sample(broken));
      await assert.rejects(exercise(bundle, name), { name: "AssertionError", message: expected });
      console.log("Rejected", name, reason);
    }
  }
}
console.log("Project checks and builds", checks);
