// Discovers showcase projects (sites/* and apps/*) from their showcase.json manifests.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const PAGES_PREFIX = "/weaveward-showcase/";
export const PAGES_ORIGIN = "https://riandra4trend.github.io";

/** Laptop, iPad and phone, the three layouts every project is designed and verified for. */
export const DEVICES = [
	{ key: "laptop", label: "Laptop", width: 1440, height: 900, deviceScaleFactor: 1, isMobile: false, hasTouch: false },
	{ key: "tablet", label: "iPad", width: 820, height: 1180, deviceScaleFactor: 1, isMobile: true, hasTouch: true },
	{ key: "mobile", label: "Mobile", width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
];

export function listProjects() {
	const projects = [];
	for (const group of ["sites", "apps"]) {
		const dir = path.join(ROOT, group);
		if (!existsSync(dir)) continue;
		for (const name of readdirSync(dir).sort()) {
			const manifestPath = path.join(dir, name, "showcase.json");
			if (!existsSync(manifestPath)) continue;
			const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
			projects.push({
				...manifest,
				group,
				dir: path.join(dir, name),
				distDir: path.join(dir, name, "dist"),
				basePath: `${PAGES_PREFIX}${manifest.slug}/`,
			});
		}
	}
	return projects;
}

export function findProject(slug) {
	const project = listProjects().find((candidate) => candidate.slug === slug);
	if (!project) {
		const known = listProjects()
			.map((candidate) => candidate.slug)
			.join(", ");
		throw new Error(`Unknown project "${slug}". Known: ${known}`);
	}
	return project;
}

/** The URL of a manifest page relative to the project's base, for example "shop/" or "#/pos". */
export function pageUrl(baseUrl, page) {
	const rel = page.path.replace(/^\//, "");
	return new URL(rel, baseUrl).href;
}
