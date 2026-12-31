#!/usr/bin/env node
// Fails when a Markdown file links to a missing file or heading, or names a missing repo path in backticks.
// Usage: check-paths.mjs [--root REPO] [FILE...]. Without files, checks every Markdown file git doesn't ignore.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join, normalize, relative, resolve } from "node:path";
import { parseArgs } from "node:util";

const EXTERNAL_OR_PLACEHOLDER_LINK = /^[a-z][a-z+.-]*:|[<>{}$]/i;
const PATH_WITH_FOLDER = /^[\w.@-]+(\/[\w.@-]+)*\/?$/;
const RELATIVE_IMPORT = /^\.\.?\//;
const LINE_NUMBERS = /:\d+(-\d+)?$/;
const PLACEHOLDER_WORD = /(?<![A-Za-z])(?!(?:AGENTS|CHANGELOG|CLAUDE|LICENSE|README|SKILL|VERSIONS)(?![A-Za-z]))[A-Z]{2,}(?![A-Za-z])/;

const withoutFences = text => text.replace(/^( *)(```|~~~)[\s\S]*?^\1\2.*$/gm, "");
const withoutCode = text => withoutFences(text).replace(/`[^`\n]*`/g, "code");

const headingSlugs = text => {
	const seen = new Map();
	const slugs = new Set();
	for (const [, heading] of withoutFences(text).matchAll(/^#{1,6} +(.+?) *#*$/gm)) {
		const label = heading.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1");
		const slug = label.toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, "").trim().replace(/\s/g, "-");
		const repeats = seen.get(slug) ?? 0;
		seen.set(slug, repeats + 1);
		slugs.add(repeats ? `${slug}-${repeats}` : slug);
	}
	return slugs;
};

const linkProblem = (file, link) => {
	const [path, anchor] = link.split("#");
	const target = path ? resolve(dirname(file), decodeURIComponent(path)) : file;
	if (!existsSync(target)) return "missing file";
	if (!anchor || statSync(target).isDirectory() || !target.endsWith(".md")) return null;
	return headingSlugs(readFileSync(target, "utf8")).has(anchor) ? null : "missing heading";
};

const foldersOf = files => {
	const folders = new Set();
	for (const file of files) {
		for (let folder = dirname(file); folder !== "."; folder = dirname(folder)) folders.add(folder);
	}
	return folders;
};

const isInPlugin = file => {
	for (let folder = dirname(file); folder !== dirname(folder); folder = dirname(folder)) {
		if (existsSync(join(folder, ".claude-plugin/plugin.json"))) return true;
	}
	return false;
};

const newPathsIn = text => [...withoutFences(text).matchAll(/\bnew `([^`\n]+?)\/?`/gi)].map(([, path]) => path);

const { values, positionals } = parseArgs({ options: { root: { type: "string", default: "." } }, allowPositionals: true });
const root = execFileSync("git", ["rev-parse", "--show-toplevel"], { cwd: values.root, encoding: "utf8" }).trim();
const givenFiles = positionals.map(file => {
	const fromRoot = relative(root, resolve(file));
	return fromRoot.startsWith("..") ? resolve(file) : fromRoot;
});
process.chdir(root);

const repoFiles = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard", "-z"], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 })
	.split("\0")
	.filter(file => file && existsSync(file));
const repoFolders = foldersOf(repoFiles);
const repoNotes = repoFiles.filter(file => file.endsWith(".md"));
const files = givenFiles.length ? givenFiles : repoNotes;

const newPaths = [...new Set([...repoNotes, ...files])].flatMap(file => newPathsIn(readFileSync(file, "utf8")));
const isNew = path => newPaths.some(newPath => `${path}/`.startsWith(`${newPath}/`));
const isIgnored = path => spawnSync("git", ["check-ignore", "--quiet", path]).status === 0;

// A path is the repo's only when its first folder is one, so package names, branches and lint rules pass.
const possibleTargets = (file, path) => {
	const [firstFolder] = path.split("/");
	// A plugin's own docs describe the project it is installed in, never the repo that holds it.
	const bases = isInPlugin(file) ? [dirname(file)] : [".", dirname(file)];
	return bases.filter(base => repoFolders.has(join(base, firstFolder))).map(base => normalize(join(base, path)));
};

const isMissingPath = (file, code) => {
	const path = code.replace(LINE_NUMBERS, "");
	if (!PATH_WITH_FOLDER.test(path) || PLACEHOLDER_WORD.test(path) || RELATIVE_IMPORT.test(path)) return false;
	const targets = possibleTargets(file, path);
	return targets.length > 0 && !isNew(path) && !targets.some(target => existsSync(target) || isIgnored(target));
};

let linkCount = 0;
const problems = [];
for (const file of files) {
	const text = readFileSync(file, "utf8");
	for (const [, link] of withoutCode(text).matchAll(/\]\(([^)\s]+)\)/g)) {
		if (EXTERNAL_OR_PLACEHOLDER_LINK.test(link)) continue;
		linkCount += 1;
		const problem = linkProblem(file, link);
		if (problem) problems.push(`${file}: ${link}: ${problem}`);
	}
	for (const [, code] of withoutFences(text).matchAll(/`([^`\n]+)`/g)) {
		if (isMissingPath(file, code)) problems.push(`${file}: ${code}: missing path. Fix it, or write "new" before one that work will create.`);
	}
}

if (problems.length) {
	console.error(problems.join("\n"));
	process.exit(1);
}
console.log(`${linkCount} links and every repo path in ${files.length} files resolve`);
