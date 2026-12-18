import { writeSync } from "node:fs";

// Collect only completed page tests. An early process exit may produce no summary.
export default async function* evidence(events) {
	const pages = [];
	for await (const { type, data } of events) {
		if (type === "test:pass" || type === "test:fail") {
			const name = /^(New Recipe|Edit|Suggest) /.exec(data.name)?.[1];
			pages.push({ name, passed: type === "test:pass" });
		}
		if (type === "test:summary") writeSync(3, JSON.stringify({ pages, counts: data.counts }));
	}
}
