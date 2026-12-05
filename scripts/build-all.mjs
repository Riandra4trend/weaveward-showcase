#!/usr/bin/env node
// Builds every project (or the ones named) one after another and prints a summary.
//
//   node scripts/build-all.mjs [slug ...]
import { spawnSync } from "node:child_process";
import path from "node:path";
import { listProjects, ROOT } from "./lib/projects.mjs";

const wanted = process.argv.slice(2);
const projects = listProjects().filter((project) => !wanted.length || wanted.includes(project.slug));
const results = [];

for (const project of projects) {
	const workspace = path.relative(ROOT, project.dir).replaceAll("\\", "/");
	const started = Date.now();
	console.log(`\n=== ${project.slug} (${workspace})`);
	const result = spawnSync("npm", ["run", "build", "-w", workspace], { cwd: ROOT, stdio: "inherit", shell: true });
	results.push({ slug: project.slug, ok: result.status === 0, seconds: Math.round((Date.now() - started) / 1000) });
}

console.log("\nBuild summary");
for (const result of results) console.log(`${result.ok ? "ok  " : "FAIL"} ${result.slug.padEnd(24)} ${result.seconds}s`);
process.exit(results.every((result) => result.ok) ? 0 : 1);
