import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { changes } from "./changes.mjs";
import { projectFiles, snapshot, writeTree } from "./project.mjs";

export const revisions = {
  current: "d9f531e7f0415723593a14ab2beb4eb688278064",
  revised: "f36f15547ef6676667a6a81a595c082a232a7290",
};

// Copy blobs from a fixed tree. Do not resolve Markdown links, install the
// plugin, export a directory wholesale or include scanner tests and examples.
function support(condition) {
  if (condition === "none") return {};
  assert.ok(Object.hasOwn(revisions, condition), "Unknown condition");
  const revision = revisions[condition];
  const files = [
    "skills/ui/SKILL.md", "skills/review/references/profile.md",
    "references/artifacts.md", "references/frontend-engineering.md",
    "rules/ts.md", "rules/tsx.md", "scripts/check-frontend.sh", "scripts/scan.mjs",
    "scripts/scan/bindings.mjs", "scripts/scan/declarations.mjs",
    "scripts/scan/index.mjs", "scripts/scan/oxlint.json", "templates/oxlint/README.md",
    ...["bindings", "index", "layers", "no-content-props", "no-derived-state", "no-enum",
      "no-flag-props", "no-imperative-handle", "no-inline-spacing", "no-raw-colour",
      "no-text-props", "props", "ui-boundary"].map(name => "templates/oxlint/kit-lint/" + name + ".mjs"),
  ];
  return Object.fromEntries(files.map(file => [
    "support/kit/" + file,
    execFileSync("git", ["cat-file", "blob", revision + ":plugins/kit/" + file], { cwd: import.meta.dirname }),
  ]));
}

export function stage(framework, step, input, destination) {
  const build = step === "build";
  assert.ok(build || Object.hasOwn(changes, step), "Unknown change");
  const sources = build ? undefined : snapshot(join(input, changes[step].parent));
  const project = projectFiles(framework, sources);
  project["request.md"] = build ? readFileSync(join(import.meta.dirname, "request.md")) : changes[step].prompt + "\n";
  const guidance = build ? support(input) : {};
  mkdirSync(destination, { mode: 0o700 });
  const git = spawnSync("git", ["rev-parse", "--git-dir"], {
    cwd: destination, env: { LC_ALL: "C", PATH: process.env.PATH }, encoding: "utf8",
  });
  assert.equal(git.status, 128, "Use a fresh directory outside Git");
  assert.match(git.stderr, /not a git repository/i);
  writeTree(join(destination, "project"), project);
  writeTree(destination, guidance);
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  assert.equal(args.length, 4, "Expected framework, build or change, condition or snapshot root, new directory");
  stage(...args);
}
