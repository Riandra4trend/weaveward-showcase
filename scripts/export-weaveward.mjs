#!/usr/bin/env node
// Copies a project's captures into the Weaveward repository for its portfolio
// study and prepares everything the study needs:
//   <weaveward>/public/work/<study>/pages/<page>-<device>.webp   page designs
//   <weaveward>/public/work/<study>/cover-<device>.webp          cover inputs (laptop, iPad and phone viewports at full size)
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

	for (const device of ["laptop", "tablet", "mobile"]) {
		await sharp(path.join(captureDir, `cover-${device}.png`))
			.webp({ quality: 86, effort: 5 })
			.toFile(path.join(studyDir, `cover-${device}.webp`));
	}

	const thumbDir = path.join(ROOT, "showcase", "thumbs");
	mkdirSync(thumbDir, { recursive: true });
	await sharp(path.join(captureDir, "cover-laptop.png"))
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
		const curated = project.pages.find((candidate) => candidate.key === page.key)?.jsonLd;
		const types = curated?.length ? curated : (page.jsonLdTypes ?? []);
		if (types.length) lines.push(`    jsonLd: [${types.map(yamlString).join(", ")}]`);
		for (const device of ["laptop", "tablet", "mobile"]) {
			const image = page.images[device];
			lines.push(`    ${device}: { src: ${yamlString(`/work/${studySlug}/pages/${image.file}`)}, width: ${image.width}, height: ${image.height} }`);
		}
	}
	writeFileSync(path.join(captureDir, "frontmatter.yaml"), `${lines.join("\n")}\n`);
	console.log(`${slug} -> public/work/${studySlug}: ${manifest.pages.length} pages, ${(bytes / 1024 / 1024).toFixed(1)} MB of page designs, covers and thumbnail ready`);
}
