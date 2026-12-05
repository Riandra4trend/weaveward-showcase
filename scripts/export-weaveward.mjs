#!/usr/bin/env node
// Copies a project's captures into the Weaveward repository for its portfolio
// study and prepares everything the study needs:
//   <weaveward>/public/work/<study>/pages/<page>-<device>.webp   page designs
//   <weaveward>/public/work/<study>/cover-<device>.png           cover inputs (laptop, iPad, phone viewports)
//   showcase/thumbs/<slug>.webp                                  landing page thumbnail
//   .captures/<slug>/frontmatter.yaml                            liveUrl, sourceUrl, discovery and pageDesigns
//
//   node scripts/export-weaveward.mjs <slug>[=<study-slug>] ... [--weaveward ../Weaveward]
// Run `node scripts/capture.mjs <slug>` first.
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { findProject, PAGES_ORIGIN, ROOT } from "./lib/projects.mjs";

const SOURCE_URL = "https://github.com/Riandra4trend/weaveward-showcase";
const args = process.argv.slice(2);
const weavewardIndex = args.indexOf("--weaveward");
const weaveward = path.resolve(ROOT, weavewardIndex >= 0 ? args[weavewardIndex + 1] : "../Weaveward");
const targets = args.filter((arg, index) => !arg.startsWith("--") && (weavewardIndex < 0 || index !== weavewardIndex + 1));
if (!targets.length || !existsSync(path.join(weaveward, "content", "work"))) {
	console.error("Usage: node scripts/export-weaveward.mjs <slug>[=<study-slug>] ... [--weaveward <path to Weaveward>]");
	process.exit(2);
}

/** The cover generator expects each device's first screen at exactly these sizes. */
const COVER_SCREENS = {
	laptop: { width: 1440, height: 900 },
	tablet: { width: 820, height: 1180 },
	mobile: { width: 390, height: 844 },
};

const yamlString = (value) => JSON.stringify(String(value));

for (const target of targets) {
	const [slug, studySlug = slug] = target.split("=");
	const project = findProject(slug);
	const captureDir = path.join(ROOT, ".captures", slug);
	const manifestFile = path.join(captureDir, "manifest.json");
	if (!existsSync(manifestFile)) throw new Error(`${slug}: run node scripts/capture.mjs ${slug} first`);
	const manifest = JSON.parse(readFileSync(manifestFile, "utf8"));

	const studyDir = path.join(weaveward, "public", "work", studySlug);
	const pagesDir = path.join(studyDir, "pages");
	rmSync(pagesDir, { recursive: true, force: true });
	mkdirSync(pagesDir, { recursive: true });

	let bytes = 0;
	for (const page of manifest.pages) {
		for (const image of Object.values(page.images)) {
			copyFileSync(path.join(captureDir, image.file), path.join(pagesDir, image.file));
			bytes += image.bytes;
		}
	}

	const home = manifest.pages[0];
	for (const [device, size] of Object.entries(COVER_SCREENS)) {
		const image = home.images[device];
		const source = sharp(path.join(captureDir, image.file));
		const scale = image.width / image.cssWidth;
		const crop = { left: 0, top: 0, width: image.width, height: Math.min(image.height, Math.round(size.height * scale)) };
		await source
			.extract(crop)
			.resize(size.width, size.height, { fit: "cover", position: "top" })
			.png()
			.toFile(path.join(studyDir, `cover-${device}.png`));
	}

	const thumbDir = path.join(ROOT, "showcase", "thumbs");
	mkdirSync(thumbDir, { recursive: true });
	await sharp(path.join(studyDir, "cover-laptop.png"))
		.resize(720, 450)
		.webp({ quality: 78 })
		.toFile(path.join(thumbDir, `${slug}.webp`));

	const lines = [`liveUrl: ${yamlString(`${PAGES_ORIGIN}${project.basePath}`)}`, `sourceUrl: ${yamlString(`${SOURCE_URL}/tree/main/${project.group}/${slug}`)}`];
	if (project.kind !== "app") {
		lines.push("discovery:");
		for (const [key, file] of [
			["llmsTxt", "llms.txt"],
			["llmsFullTxt", "llms-full.txt"],
			["sitemap", "sitemap-index.xml"],
			["robots", "robots.txt"],
		]) {
			if (manifest.discovery[file]) lines.push(`  ${key}: ${yamlString(`${PAGES_ORIGIN}${project.basePath}${file}`)}`);
		}
	}
	lines.push("pageDesigns:");
	for (const page of manifest.pages) {
		lines.push(`  - page: ${yamlString(page.name)}`, `    path: ${yamlString(page.path)}`, `    summary: ${yamlString(page.summary ?? "")}`);
		if (page.jsonLdTypes?.length) lines.push(`    jsonLd: [${page.jsonLdTypes.map(yamlString).join(", ")}]`);
		for (const device of ["laptop", "tablet", "mobile"]) {
			const image = page.images[device];
			lines.push(`    ${device}: { src: ${yamlString(`/work/${studySlug}/pages/${image.file}`)}, width: ${image.width}, height: ${image.height} }`);
		}
	}
	writeFileSync(path.join(captureDir, "frontmatter.yaml"), `${lines.join("\n")}\n`);
	console.log(`${slug} -> public/work/${studySlug}: ${manifest.pages.length} pages, ${(bytes / 1024 / 1024).toFixed(1)} MB of page designs, covers and thumbnail ready`);
}
