#!/usr/bin/env node
// Renders the static can images from the site's own three.js scene: a front and a side view of each
// flavour plus the four-can line-up, saved as transparent PNGs in src/assets/cans/. They are the
// fallback for reduced motion and browsers without WebGL, and the product images in the shop.
//
//   npm run dev -w sites/kala-sparkling        (in another terminal)
//   npm run render:cans -w sites/kala-sparkling
import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { launchBrowser } from "../../../scripts/lib/browser.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(here, "../src/assets/cans");
const url = process.env.KALA_URL ?? "http://127.0.0.1:4413/weaveward-showcase/kala-sparkling/?export";
const flavors = ["jahe-lemon", "markisa", "rosella", "serai-pandan"];

const jobs = [
	...flavors.flatMap((subject) => [
		{ file: `${subject}-front`, request: { subject, side: "front", width: 1000, height: 1900 } },
		{ file: `${subject}-side`, request: { subject, side: "side", width: 1000, height: 1900 } },
	]),
	{ file: "lineup", request: { subject: "lineup", side: "front", width: 2600, height: 1700 } },
];

mkdirSync(outDir, { recursive: true });
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
page.on("pageerror", (error) => console.error(error.message));
await page.goto(url, { waitUntil: "networkidle" });
await page.waitForFunction(() => typeof window.kalaExport === "function", null, { timeout: 60000 });

// Render everything first: writing into src/ makes the dev server reload the page mid-run.
const renders = [];
for (const job of jobs) {
	const dataUrl = await page.evaluate((request) => window.kalaExport(request), job.request);
	renders.push({ job, png: Buffer.from(dataUrl.split(",")[1], "base64") });
}
await browser.close();

for (const { job, png } of renders) {
	// Trim the empty margin so every render shares the same tight crop, then keep a small even border.
	const trimmed = await sharp(png).trim({ threshold: 1 }).toBuffer();
	const meta = await sharp(trimmed).metadata();
	const pad = Math.round((meta.height ?? 1000) * 0.03);
	const file = path.join(outDir, `${job.file}.png`);
	const info = await sharp(trimmed)
		.extend({ top: pad, bottom: pad, left: pad, right: pad, background: { r: 0, g: 0, b: 0, alpha: 0 } })
		.png({ compressionLevel: 9, palette: false })
		.toFile(file);
	console.log(`${job.file}.png ${info.width}x${info.height}`);
}
