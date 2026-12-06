#!/usr/bin/env node
// Captures every page in a project's showcase.json at laptop, iPad and phone
// sizes as WebP, for the Weaveward portfolio's page-design viewer. Writes
// .captures/<slug>/<page>-<device>.webp and a manifest.json describing each
// capture, the JSON-LD types found on the page and the discovery files.
//
//   node scripts/capture.mjs <slug>|--all [--out <dir>] [--quality 68]
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { launchBrowser, newDeviceContext, primePage, readJsonLd, stitchedScreenshot } from "./lib/browser.mjs";
import { DEVICES, listProjects, PAGES_ORIGIN, pageUrl, ROOT } from "./lib/projects.mjs";
import { startStaticServer } from "./lib/static-server.mjs";

const args = process.argv.slice(2);
const option = (name, fallback) => {
	const index = args.indexOf(`--${name}`);
	return index >= 0 ? args[index + 1] : fallback;
};
const outRoot = path.resolve(option("out", path.join(ROOT, ".captures")));
const quality = Number(option("quality", "60"));
const wanted = args.includes("--all") ? undefined : args.filter((arg, index) => !arg.startsWith("--") && !args[index - 1]?.startsWith("--"));

/** Longest capture per device in CSS pixels, so a page design stays a reasonable download. */
const MAX_CSS_HEIGHT = { laptop: 8000, tablet: 9000, mobile: 9000 };

/** Stored width per device: about 1.5 times the width each device frame is shown at on weaveward.com. */
const OUTPUT_WIDTH = { laptop: 1200, tablet: 820, mobile: 480 };

const projects = listProjects().filter((project) => !wanted || wanted.includes(project.slug));
if (!projects.length) {
	console.error("Usage: node scripts/capture.mjs <slug> [<slug>...] | --all [--out dir] [--quality 68]");
	process.exit(2);
}

const browser = await launchBrowser();
for (const project of projects) {
	if (!existsSync(project.distDir)) throw new Error(`${project.slug}: build it first (npm run build -w ${project.group}/${project.slug})`);
	const outDir = path.join(outRoot, project.slug);
	rmSync(outDir, { recursive: true, force: true });
	mkdirSync(outDir, { recursive: true });
	const server = await startStaticServer([{ prefix: project.basePath, dir: project.distDir }]);
	const baseUrl = `${server.origin}${project.basePath}`;
	const manifest = {
		slug: project.slug,
		name: project.name,
		kind: project.kind,
		category: project.category,
		liveUrl: `${PAGES_ORIGIN}${project.basePath}`,
		discovery: {},
		pages: [],
	};

	if (project.kind !== "app") {
		for (const file of ["robots.txt", "llms.txt", "llms-full.txt", "sitemap-index.xml"]) {
			const response = await fetch(new URL(file, baseUrl));
			manifest.discovery[file] = response.ok;
		}
	}

	for (const page of project.pages) {
		const entry = { key: page.key, name: page.name, path: page.path, summary: page.summary, images: {} };
		for (const device of DEVICES) {
			const context = await newDeviceContext(browser, device, { reducedMotion: page.motion ? "no-preference" : "reduce", clock: project.clock });
			const tab = await context.newPage();
			await tab.goto(pageUrl(baseUrl, page), { waitUntil: "networkidle", timeout: 120000 });
			await primePage(tab, { settleMs: page.settleMs ?? 900 });
			if (page.setup) {
				await tab.evaluate(page.setup);
				await tab.waitForTimeout(page.settleMs ?? 900);
			}
			if (device.key === "laptop" && project.kind !== "app") entry.jsonLdTypes = (await readJsonLd(tab)).types;

			if (page === project.pages[0]) {
				const viewport = await tab.screenshot({ type: "png" });
				await sharp(viewport)
					.resize({ width: device.width, height: device.height, fit: "cover", position: "top" })
					.png()
					.toFile(path.join(outDir, `cover-${device.key}.png`));
			}
			const fullHeight = await tab.evaluate(() => document.documentElement.scrollHeight);
			const viewportOnly = page.capture === "viewport";
			const cssHeight = viewportOnly ? device.height : Math.min(fullHeight, MAX_CSS_HEIGHT[device.key]);
			const image = viewportOnly
				? sharp(await tab.screenshot({ type: "png" }))
				: await stitchedScreenshot(tab, { cssWidth: device.width, cssHeight, deviceScaleFactor: device.deviceScaleFactor });
			const file = `${page.key}-${device.key}.webp`;
			const info = await image
				.resize({ width: OUTPUT_WIDTH[device.key] })
				.webp({ quality, effort: 5, smartSubsample: true })
				.toFile(path.join(outDir, file));
			entry.images[device.key] = { file, width: info.width, height: info.height, bytes: info.size, cssWidth: device.width };
			await context.close();
			console.log(`${project.slug} ${page.key} ${device.key} ${info.width}x${info.height} ${(info.size / 1024).toFixed(0)} KB`);
		}
		manifest.pages.push(entry);
	}

	writeFileSync(path.join(outDir, "manifest.json"), JSON.stringify(manifest, null, 2));
	await server.close();
}
await browser.close();
console.log(`Captures in ${path.relative(ROOT, outRoot) || outRoot}`);
