import assert from "node:assert/strict";
import { cpSync, existsSync, realpathSync, symlinkSync } from "node:fs";
import { delimiter, dirname, join } from "node:path";
import { project } from "./frontend-fixture.mjs";

// Resolve React, TypeScript and the test tools from the same disposable install.
const tsc = process.env.PATH.split(delimiter).map(dir => join(dir, "tsc")).find(existsSync);
assert.ok(tsc, "missing fixture tsc on PATH");
export const compiler = realpathSync(tsc);

export function composerProject(t) {
	const source = process.env.COMPOSER_FIXTURE || join(import.meta.dirname, "../evals/sources/composer/after");
	const cwd = project(t, false);
	symlinkSync(join(dirname(compiler), "../.."), join(cwd, "node_modules"));
	cpSync(join(source, "src"), join(cwd, "src"), { recursive: true });
	cpSync(join(source, "tsconfig.json"), join(cwd, "tsconfig.json"));
	return cwd;
}
