#!/usr/bin/env node
// Builds every project and assembles the GitHub Pages artifact in _site/:
//   _site/index.html          the showcase landing page (from showcase/index.html)
//   _site/<slug>/             each project's dist/
//
//   node scripts/build-pages.mjs [--skip-build]
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { listProjects, PAGES_ORIGIN, PAGES_PREFIX, ROOT } from "./lib/projects.mjs";

const SITE_DIR = path.join(ROOT, "_site");
const LANDING_DIR = path.join(ROOT, "showcase");

if (!process.argv.includes("--skip-build")) {
	const result = spawnSync("node", ["scripts/build-all.mjs"], { cwd: ROOT, stdio: "inherit", shell: true });
	if (result.status !== 0) process.exit(result.status ?? 1);
}

rmSync(SITE_DIR, { recursive: true, force: true });
mkdirSync(SITE_DIR, { recursive: true });

const projects = listProjects();
for (const project of projects) {
	if (!existsSync(project.distDir)) throw new Error(`${project.slug} has no dist/; build it first`);
	cpSync(project.distDir, path.join(SITE_DIR, project.slug), { recursive: true });
}

cpSync(LANDING_DIR, SITE_DIR, { recursive: true, filter: (source) => !source.endsWith("index.html") });

const escape = (value) =>
	String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

const groups = [
	{ category: "E-commerce", title: "E-commerce", intro: "Twelve shops, from batik and babywear to coffee and electronics, each with its own design language." },
	{ category: "Travel", title: "Travel booking", intro: "Hotel and tour marketplaces with honest prices and clear policies." },
	{ category: "Business", title: "Business websites", intro: "Sites that book, quote, track and enrol, not just describe." },
	{ category: "3D", title: "3D experiences", intro: "Products you can turn, configure and scroll through in real time." },
	{ category: "Business app", title: "Business systems", intro: "Point of sale, CRM, order-to-cash and a parts shop with its back office, working in the browser." },
];

const card = (project) => {
	const thumb = existsSync(path.join(LANDING_DIR, "thumbs", `${project.slug}.webp`))
		? `<img src="thumbs/${project.slug}.webp" alt="${escape(project.name)} home page on a laptop" width="720" height="450" loading="lazy" decoding="async">`
		: `<span class="placeholder" aria-hidden="true">${escape(project.name.slice(0, 1))}</span>`;
	return `<li class="card">
	<a href="${project.slug}/" class="card-link">
		<span class="thumb">${thumb}</span>
		<span class="meta">
			<span class="name">${escape(project.name)}</span>
			<span class="tagline">${escape(project.tagline)}</span>
		</span>
	</a>
</li>`;
};

const sections = groups
	.map((group) => {
		const members = projects.filter((project) => project.category === group.category);
		if (!members.length) return "";
		return `<section class="group" aria-labelledby="g-${group.category.replace(/\W+/g, "-").toLowerCase()}">
	<header class="group-head">
		<h2 id="g-${group.category.replace(/\W+/g, "-").toLowerCase()}">${escape(group.title)} <span class="count">${members.length}</span></h2>
		<p>${escape(group.intro)}</p>
	</header>
	<ul class="grid">${members.map(card).join("\n")}</ul>
</section>`;
	})
	.join("\n");

const template = readFileSync(path.join(LANDING_DIR, "index.html"), "utf8");
const siteCount = projects.filter((project) => project.kind !== "app").length;
const appCount = projects.filter((project) => project.kind === "app").length;
writeFileSync(
	path.join(SITE_DIR, "index.html"),
	template
		.replaceAll("{{SECTIONS}}", sections)
		.replaceAll("{{SITE_COUNT}}", String(siteCount))
		.replaceAll("{{APP_COUNT}}", String(appCount))
		.replaceAll("{{CANONICAL}}", `${PAGES_ORIGIN}${PAGES_PREFIX}`),
);
writeFileSync(path.join(SITE_DIR, ".nojekyll"), "");
console.log(`Assembled ${projects.length} projects into ${path.relative(ROOT, SITE_DIR)}`);
