#!/usr/bin/env node
// Deploys projects that name a `domain` in showcase.json to their own Weaveward
// subdomain (for example gerak.weaveward.com) as a Cloudflare Worker that only
// serves static assets. Each project is built at the root of its domain
// (SITE_URL=https://<domain>, BASE_PATH=/), copied to .cloudflare/<slug>/site
// and deployed with a generated wrangler.json; the Worker is attached to the
// domain as a Workers custom domain, so Cloudflare creates the DNS record and
// certificate. dist/ is rebuilt afterwards for the GitHub Pages base path, so
// QA, captures and build:pages keep working.
//
//   node scripts/deploy-cloudflare.mjs <slug> [<slug>...] | --all [--dry-run]
//
// Wrangler must be signed in to the Cloudflare account that holds the
// weaveward.com zone (`npx wrangler login`, or CLOUDFLARE_API_TOKEN with
// Workers Scripts edit, Workers Routes edit and Zone read).
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { listProjects, ROOT } from "./lib/projects.mjs";

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const wanted = args.filter((arg) => !arg.startsWith("--"));
const projects = listProjects().filter((project) => project.domain && (args.includes("--all") || wanted.includes(project.slug)));
const unknown = wanted.filter((slug) => !projects.some((project) => project.slug === slug));
if (unknown.length) {
	console.error(`No showcase.json with a "domain" for: ${unknown.join(", ")}`);
	process.exit(2);
}
if (!projects.length) {
	console.error("Usage: node scripts/deploy-cloudflare.mjs <slug> [<slug>...] | --all [--dry-run]");
	process.exit(2);
}

/** Matches the date the Weaveward Worker is pinned to; static assets need no newer runtime. */
const COMPATIBILITY_DATE = "2026-12-01";

const run = (command, commandArgs, env = {}) => {
	const result = spawnSync(command, commandArgs, { cwd: ROOT, stdio: "inherit", shell: true, env: { ...process.env, ...env } });
	if (result.status !== 0) throw new Error(`${command} ${commandArgs.join(" ")} failed with exit code ${result.status}`);
};

for (const project of projects) {
	const workspace = path.relative(ROOT, project.dir).replaceAll("\\", "/");
	const outDir = path.join(ROOT, ".cloudflare", project.slug);
	console.log(`\n=== ${project.slug} -> https://${project.domain}/`);

	run("npm", ["run", "build", "-w", workspace], { SITE_URL: `https://${project.domain}`, BASE_PATH: "/" });
	rmSync(outDir, { recursive: true, force: true });
	mkdirSync(outDir, { recursive: true });
	cpSync(project.distDir, path.join(outDir, "site"), { recursive: true });
	writeFileSync(
		path.join(outDir, "wrangler.json"),
		`${JSON.stringify(
			{
				name: `showcase-${project.slug}`,
				compatibility_date: COMPATIBILITY_DATE,
				workers_dev: false,
				preview_urls: false,
				assets: {
					directory: "./site",
					html_handling: "auto-trailing-slash",
					// The apps route with a hash, so every path is the app shell; the sites ship their own 404 page.
					not_found_handling: project.kind === "app" ? "single-page-application" : "404-page",
				},
				routes: [{ pattern: project.domain, custom_domain: true }],
			},
			null,
			"\t",
		)}\n`,
	);

	try {
		if (dryRun) console.log(`dry run: built ${path.relative(ROOT, outDir)}; skipping wrangler deploy`);
		else run("npx", ["--yes", "wrangler@4", "deploy", "--config", path.join(outDir, "wrangler.json")]);
	} finally {
		run("npm", ["run", "build", "-w", workspace]);
	}
	if (!existsSync(project.distDir)) throw new Error(`${project.slug}: dist/ missing after the GitHub Pages rebuild`);
}
