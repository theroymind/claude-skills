import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { lstatSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { changes } from "./changes.mjs";
import { starter, writeTree } from "./project.mjs";
import { revisions, stage } from "./stage.mjs";

const here = import.meta.dirname;
const repo = execFileSync("git", ["rev-parse", "--show-toplevel"], { cwd: here, encoding: "utf8" }).trim();
const scratch = realpathSync(mkdtempSync(join(tmpdir(), "access-")));
process.on("exit", () => rmSync(scratch, { recursive: true, force: true }));
const inventoryOnly = process.argv[2] === "--inventory-only";
assert.ok(inventoryOnly || process.platform === "darwin", "macOS required for read probes. Use --inventory-only elsewhere.");
assert.ok(!process.argv[2] || inventoryOnly);

function files(dir) {
  return readdirSync(dir, { recursive: true }).filter(file => {
    const stat = lstatSync(join(dir, file));
    assert.ok(stat.isDirectory() || (stat.isFile() && stat.nlink === 1), file);
    return stat.isFile();
  }).sort();
}

const trees = {};
for (const [condition, rev] of Object.entries(revisions)) {
  const tree = execFileSync("git", ["ls-tree", "-r", rev, "plugins/kit"], { cwd: repo, encoding: "utf8" });
  trees[condition] = new Map(tree.trim().split("\n").map(line => {
    const [meta, path] = line.split("\t");
    return [path, meta.split(" ")[2]];
  }));
  const search = spawnSync("git", ["grep", "-iE", "field recordings?|birdsong|curlew|nightjar|plover|/clips|clip editor|Export reel",
    rev, "--", ...["agents", "references", "rules", "scripts", "skills", "templates"].map(dir => "plugins/kit/" + dir)], { cwd: repo });
  assert.equal(search.status, 1, "Check guidance for overlap at " + rev);
}

const privateFiles = [
  ...files(here).filter(file => !file.startsWith("starter/")).map(file => join(here, file)),
  join(repo, ".git/HEAD"), join(repo, "docs/frontend-quality-handoff.md"),
  join(repo, "docs/features/frontend-generation/composition-benchmark.md"),
  join(repo, "plugins/kit/skills/ui/SKILL.md"),
  join(repo, "plugins/kit/evals/sources/frontend-transfer/request.md"),
  join(scratch, "sibling/log"), join(scratch, "sibling/support/kit/skills/ui/SKILL.md"),
];
writeTree(scratch, { "sibling/log": "withheld", "sibling/support/kit/skills/ui/SKILL.md": "unassigned" });

function probe(dir, allowed, denied) {
  // Exercise actual reads inside a fresh, read-only child. Keep system libraries
  // available. This is a preflight for these paths, not a live agent launcher.
  const policy = `(version 1)
    (allow default)
    (deny network*)
    (deny file-write*)
    (deny file-read* (subpath "/Users") (subpath "/Volumes") (subpath "/private/tmp")
      (subpath "/private/var/folders") (subpath ${JSON.stringify(repo)}) (subpath ${JSON.stringify(scratch)}))
    (allow file-read* (subpath ${JSON.stringify(dir)}))`;
  const read = paths => spawnSync("/usr/bin/sandbox-exec", ["-p", policy, "/bin/cat", ...paths], {
    cwd: join(dir, "project"), env: { LC_ALL: "C" },
  });
  const ok = read(allowed);
  assert.equal(ok.status, 0, String(ok.stderr));
  assert.deepEqual(ok.stdout, Buffer.concat(allowed.map(file => readFileSync(file))));
  for (const path of denied) assert.ok(lstatSync(path).isFile(), path);
  const blocked = read(denied);
  assert.equal(blocked.status, 1, String(blocked.stderr));
  assert.equal(blocked.stdout.length, 0, "Read outside the assigned export");
  assert.deepEqual(String(blocked.stderr).trimEnd().split("\n"), denied.map(path => "cat: " + path + ": Operation not permitted"));
}

const prompt = readFileSync(join(here, "request.md"));
for (const framework of ["react", "vue"]) {
  const template = starter(framework);
  const parents = join(scratch, framework);
  const source = Object.fromEntries(Object.entries(template).filter(([file]) => file.startsWith("src/")).map(([file, value]) => [file.slice(4), value]));
  const markers = new Map();
  for (const { parent } of Object.values(changes)) {
    if (markers.has(parent)) continue;
    // Distinguish parents without placing any answer or condition in a project.
    const marker = Buffer.from("export const id = " + markers.size + ";\n");
    markers.set(parent, marker);
    writeTree(join(parents, parent), { ...source, "helpers/id.ts": marker });
  }
  const slots = ["none", "current", "revised", ...Object.keys(changes)];
  for (const [index, slot] of slots.entries()) {
    const dir = join(scratch, framework + "-" + index);
    const change = changes[slot];
    const args = [framework, change ? slot : "build", change ? parents : slot, dir];
    stage(...args);
    assert.throws(() => stage(...args), { code: "EEXIST" });
    const expected = { ...template, "request.md": change ? Buffer.from(change.prompt + "\n") : prompt };
    if (change) expected["src/helpers/id.ts"] = markers.get(change.parent);
    const paths = files(dir);
    const support = paths.filter(file => file.startsWith("support/kit/"));
    assert.equal(support.length, trees[slot] ? 26 : 0);
    assert.deepEqual(paths, [...Object.keys(expected).map(name => "project/" + name), ...support].sort());
    for (const [name, data] of Object.entries(expected)) {
      assert.deepEqual(readFileSync(join(dir, "project", name)), data);
    }
    for (const file of support) {
      assert.doesNotMatch(file, /evals|\.test\.|\.oxlintrc|\.git/);
      const data = readFileSync(join(dir, file));
      const hash = createHash("sha1").update("blob " + data.length + "\0").update(data).digest("hex");
      assert.equal(hash, trees[slot].get(file.replace("support/", "plugins/")), file);
    }
    const denied = [...privateFiles, ...files(parents).map(path => join(parents, path))];
    if (!inventoryOnly) probe(dir, paths.map(file => join(dir, file)), denied);
    console.log(framework, slot, paths.length, "assigned", inventoryOnly ? "inventory only" : denied.length + " denied");
  }

  const bad = join(parents, "original");
  symlinkSync(join(here, "changes.mjs"), join(bad, "leak.ts"));
  assert.throws(() => stage(framework, "move", parents, join(scratch, "bad")), /Unexpected snapshot entry/);
}
