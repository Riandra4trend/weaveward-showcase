#!/usr/bin/env node
// Renders the static images from the site's own three.js scene and saves them as trimmed,
// transparent PNGs in src/assets/renders/: a front and back of every product on its hanger, plain
// garments for the no-WebGL configurator, the home story posters and two rack posters (wide and
// medium and narrow) for reduced motion and browsers without WebGL.
//
//   npm run build -w sites/threadform-studio
//   npm run render:posters -w sites/threadform-studio
//   npm run build -w sites/threadform-studio        (again, so the new images ship)
//
// It serves the built dist/ like GitHub Pages; set THREADFORM_URL to use a running dev server instead.
import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { launchBrowser } from "../../../scripts/lib/browser.mjs";
import { startStaticServer } from "../../../scripts/lib/static-server.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(here, "../src/assets/renders");
const basePath = "/weaveward-showcase/threadform-studio/";
let server;
let base = process.env.THREADFORM_URL;
if (!base) {
	server = await startStaticServer([{ prefix: basePath, dir: path.resolve(here, "../dist") }]);
	base = `${server.origin}${basePath}`;
}

mkdirSync(outDir, { recursive: true });
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
page.on("pageerror", (error) => console.error(error.message));
page.on("console", (message) => message.type() === "error" && console.error(message.text()));
await page.goto(`${base}customize/?export`, { waitUntil: "load", timeout: 120000 });
await page.waitForFunction(() => typeof window.threadformExport === "function", null, { timeout: 120000 });

// The jobs come from the page so they use the same product and story data the site renders.
const { products, story } = await page.evaluate(() => window.threadformExportData());
const plain = (garment, color = "kapas") => ({ v: 1, name: "Plain", garment, weight: garment === "hoodie" ? 280 : 240, color, method: "dtg", zones: { front: [], back: [], sleeve: [] }, sizes: { S: 0, M: 1, L: 0, XL: 0, XXL: 0 } });

const garmentJobs = [
	...products.flatMap((product) => [
		{ file: `${product.slug}-front`, request: { design: product.design, azimuth: 0.32, width: 900, height: 1000 } },
		{ file: `${product.slug}-back`, request: { design: product.design, azimuth: Math.PI - 0.3, width: 900, height: 1000 } },
	]),
	...["tee", "boxy", "longsleeve", "hoodie"].map((garment) => ({ file: `plain-${garment}`, request: { design: plain(garment), azimuth: 0, width: 900, height: 1000 } })),
	{ file: "story-base", request: { design: story[1], azimuth: 0.42, width: 1000, height: 1000 } },
	{ file: "story-colour", request: { design: story[5], azimuth: -0.42, width: 1000, height: 1000 } },
	{ file: "story-print", request: { design: story[story.length - 1], azimuth: Math.PI - 0.45, width: 1000, height: 1000 } },
];
const rackJobs = [
	{ file: "rack-wide", request: { width: 2400, height: 950, reserve: 0.31 } },
	{ file: "rack-medium", request: { width: 1640, height: 1040, reserve: 0 } },
	{ file: "rack-narrow", request: { width: 900, height: 980, reserve: 0 } },
];

// Render everything first, then write: writing into src/ would reload a dev server mid-run.
const renders = [];
for (const job of garmentJobs) {
	const dataUrl = await page.evaluate((request) => window.threadformExport(request), job.request);
	renders.push({ job, png: Buffer.from(dataUrl.split(",")[1], "base64"), trim: true });
	console.log(`rendered ${job.file}`);
}
for (const job of rackJobs) {
	const dataUrl = await page.evaluate((request) => window.threadformExportRack(request), job.request);
	renders.push({ job, png: Buffer.from(dataUrl.split(",")[1], "base64"), trim: false });
	console.log(`rendered ${job.file}`);
}
await browser.close();
await server?.close();

for (const { job, png, trim } of renders) {
	let image = sharp(png);
	if (trim) {
		const trimmed = await image.trim({ threshold: 1 }).toBuffer();
		const meta = await sharp(trimmed).metadata();
		const pad = Math.round((meta.height ?? 1000) * 0.04);
		image = sharp(trimmed).extend({ top: pad, bottom: pad, left: pad, right: pad, background: { r: 0, g: 0, b: 0, alpha: 0 } });
	}
	const info = await image.png({ compressionLevel: 9 }).toFile(path.join(outDir, `${job.file}.png`));
	console.log(`${job.file}.png ${info.width}x${info.height}`);
}
