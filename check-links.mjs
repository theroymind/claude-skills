#!/usr/bin/env node
// Fails when a relative link in a tracked Markdown file names a missing file or heading.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join, normalize } from "node:path";

const EXTERNAL_OR_PLACEHOLDER = /^[a-z][a-z+.-]*:|[<>{}$]/i;

const withoutCode = text => text.replace(/^( *)(```|~~~)[\s\S]*?^\1\2.*$/gm, "").replace(/`[^`\n]*`/g, "code");

const headingSlugs = text => {
	const seen = new Map();
	const slugs = new Set();
	const prose = text.replace(/^( *)(```|~~~)[\s\S]*?^\1\2.*$/gm, "");
	for (const [, heading] of prose.matchAll(/^#{1,6} +(.+?) *#*$/gm)) {
		const label = heading.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1");
		const slug = label.toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, "").trim().replace(/\s/g, "-");
		const repeats = seen.get(slug) ?? 0;
		seen.set(slug, repeats + 1);
		slugs.add(repeats ? `${slug}-${repeats}` : slug);
	}
	return slugs;
};

const problemWith = (file, link) => {
	const [path, anchor] = link.split("#");
	const target = path ? normalize(join(dirname(file), decodeURIComponent(path))) : file;
	if (!existsSync(target)) return "missing file";
	if (!anchor || statSync(target).isDirectory() || !target.endsWith(".md")) return null;
	return headingSlugs(readFileSync(target, "utf8")).has(anchor) ? null : "missing heading";
};

const root = execFileSync("git", ["rev-parse", "--show-toplevel"], { cwd: import.meta.dirname, encoding: "utf8" }).trim();
process.chdir(root);
const files = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard", "-z", "*.md"], { encoding: "utf8" })
	.split("\0")
	.filter(file => file && existsSync(file));

let linkCount = 0;
const problems = [];
for (const file of files) {
	for (const [, link] of withoutCode(readFileSync(file, "utf8")).matchAll(/\]\(([^)\s]+)\)/g)) {
		if (EXTERNAL_OR_PLACEHOLDER.test(link)) continue;
		linkCount += 1;
		const problem = problemWith(file, link);
		if (problem) problems.push(`${file}: ${link}: ${problem}`);
	}
}

if (problems.length) {
	console.error(problems.join("\n"));
	process.exit(1);
}
console.log(`${linkCount} links in ${files.length} files resolve`);
