import assert from "node:assert/strict";
import { lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

export function starter(framework) {
  assert.ok(["react", "vue"].includes(framework), "Expected react or vue");
  const base = join(import.meta.dirname, "starter");
  const files = framework === "react"
    ? ["src/Board.tsx", "src/Button.tsx", "src/main.tsx"]
    : ["eslint.config.mjs", "vite.config.mjs", "src/Board.vue", "src/Button.vue", "src/main.ts"];
  const project = { "CLAUDE.md": readFileSync(join(base, "CLAUDE.md")) };
  for (const name of ["package.json", "tsconfig.json", ...files]) {
    project[name] = readFileSync(join(base, framework, name));
  }
  return project;
}

// A snapshot is the entire src tree. Never overlay the previous revision's
// files, package scripts, local caches, agent notes or a linked working tree.
export function snapshot(dir) {
  const files = {};
  assert.ok(lstatSync(dir).isDirectory(), "Expected a source directory");
  function collect(path) {
    for (const entry of readdirSync(join(dir, path), { withFileTypes: true })) {
      const file = join(path, entry.name);
      assert.ok(!entry.name.startsWith(".") && entry.name !== "node_modules", file);
      if (entry.isDirectory()) collect(file);
      else {
        assert.ok(entry.isFile() && lstatSync(join(dir, file)).nlink === 1 &&
          /\.(tsx?|jsx?|vue|css)$/.test(file), "Unexpected snapshot entry " + file);
        files[file] = readFileSync(join(dir, file));
      }
    }
  }
  collect("");
  return files;
}

export function writeTree(dir, files) {
  for (const [name, contents] of Object.entries(files)) {
    const path = join(dir, name);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, contents, { flag: "wx" });
  }
}

export function projectFiles(framework, sources) {
  const project = starter(framework);
  if (!sources) return project;
  for (const path of Object.keys(project)) {
    if (!path.startsWith("src/")) continue;
    const original = path.slice(4);
    if (!original.startsWith("Board.")) {
      assert.deepEqual(sources[original], project[path], "Changed starter file " + path);
    }
    delete project[path];
  }
  for (const [name, contents] of Object.entries(sources)) project["src/" + name] = contents;
  return project;
}
