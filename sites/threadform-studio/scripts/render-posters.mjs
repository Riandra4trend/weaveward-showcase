#!/usr/bin/env node
// Renders the static garment images from the site's own three.js scene and saves them as trimmed,
// transparent PNGs in src/assets/renders/: a front and back of every product, plain garments for
// the no-WebGL configurator and the four home story posters used when motion is reduced.
//
//   npm run dev -w sites/threadform-studio        (in another terminal)
//   node sites/threadform-studio/scripts/render-posters.mjs
import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { launchBrowser } from "../../../scripts/lib/browser.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(here, "../src/assets/renders");
const base = process.env.THREADFORM_URL ?? "http://127.0.0.1:4415/weaveward-showcase/threadform-studio/";

mkdirSync(outDir, { recursive: true });
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
page.on("pageerror", (error) => console.error(error.message));
await page.goto(`${base}customize/?export`, { waitUntil: "load", timeout: 120000 });
await page.waitForFunction(() => typeof window.threadformExport === "function", null, { timeout: 120000 });

// The jobs come from the page so they use the same product and story data the site renders.
const { products, story } = await page.evaluate(() => window.threadformExportData());

const plain = (garment, color = "kapas") => ({ v: 1, name: "Plain", garment, weight: garment === "hoodie" ? 280 : 240, color, method: "dtg", zones: { front: [], back: [], sleeve: [] }, sizes: { S: 0, M: 1, L: 0, XL: 0, XXL: 0 } });

const list = [
	...products.flatMap((product) => [
		{ file: `${product.slug}-front`, request: { design: product.design, azimuth: 0.32, width: 900, height: 1000 } },
		{ file: `${product.slug}-back`, request: { design: product.design, azimuth: Math.PI - 0.3, width: 900, height: 1000 } },
	]),
	...["tee", "boxy", "longsleeve", "hoodie"].map((garment) => ({ file: `plain-${garment}`, request: { design: plain(garment), azimuth: 0, width: 900, height: 1000 } })),
	{ file: "story-hero", request: { design: story[0], azimuth: 0.38, width: 1100, height: 1100 } },
	{ file: "story-base", request: { design: story[2], azimuth: 0.42, width: 1000, height: 1000 } },
	{ file: "story-colour", request: { design: story[6], azimuth: -0.42, width: 1000, height: 1000 } },
	{ file: "story-print", request: { design: story[story.length - 1], azimuth: Math.PI - 0.45, width: 1000, height: 1000 } },
];

// Render everything first: writing into src/ makes the dev server reload the page mid-run.
const renders = [];
for (const job of list) {
	const dataUrl = await page.evaluate((request) => window.threadformExport(request), job.request);
	renders.push({ job, png: Buffer.from(dataUrl.split(",")[1], "base64") });
	console.log(`rendered ${job.file}`);
}
await browser.close();

for (const { job, png } of renders) {
	const trimmed = await sharp(png).trim({ threshold: 1 }).toBuffer();
	const meta = await sharp(trimmed).metadata();
	const pad = Math.round((meta.height ?? 1000) * 0.04);
	const info = await sharp(trimmed)
		.extend({ top: pad, bottom: pad, left: pad, right: pad, background: { r: 0, g: 0, b: 0, alpha: 0 } })
		.png({ compressionLevel: 9 })
		.toFile(path.join(outDir, `${job.file}.png`));
	console.log(`${job.file}.png ${info.width}x${info.height}`);
}
