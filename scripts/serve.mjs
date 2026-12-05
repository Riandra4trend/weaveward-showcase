#!/usr/bin/env node
// Serves the assembled _site/ (or every built dist/) exactly like GitHub Pages:
// http://127.0.0.1:<port>/weaveward-showcase/<slug>/
//
//   node scripts/serve.mjs [--port 4300]
import { existsSync } from "node:fs";
import path from "node:path";
import { listProjects, PAGES_PREFIX, ROOT } from "./lib/projects.mjs";
import { startStaticServer } from "./lib/static-server.mjs";

const portIndex = process.argv.indexOf("--port");
const port = portIndex >= 0 ? Number(process.argv[portIndex + 1]) : 4300;
const siteDir = path.join(ROOT, "_site");

const mounts = existsSync(siteDir)
	? [{ prefix: PAGES_PREFIX, dir: siteDir }]
	: listProjects()
			.filter((project) => existsSync(project.distDir))
			.map((project) => ({ prefix: project.basePath, dir: project.distDir }));

const server = await startStaticServer(mounts, port);
console.log(`Serving ${mounts.length === 1 && mounts[0].dir === siteDir ? "_site" : `${mounts.length} projects`} at ${server.origin}${PAGES_PREFIX}`);
