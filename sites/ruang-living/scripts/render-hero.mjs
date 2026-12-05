#!/usr/bin/env node
// Renders the still images of the home hero scene from the built site: the
// wide still for laptops and the tall still for tablets and phones. They are
// shown while the scene loads and when WebGL is unavailable.
//
//   npm run build -w sites/ruang-living && node sites/ruang-living/scripts/render-hero.mjs
//
// Output: src/assets/posters/hero-wide.jpg and hero-tall.jpg
import path from "node:path";
import { fileURLToPath } from "node:url";
import { launchBrowser } from "../../../scripts/lib/browser.mjs";
import { startStaticServer } from "../../../scripts/lib/static-server.mjs";

const PROJECT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BASE = "/weaveward-showcase/ruang-living/";
const OUT = path.join(PROJECT, "src/assets/posters");

const shots = [
	{ name: "hero-wide", viewport: { width: 1600, height: 900 }, scale: 1.2, isMobile: false },
	{ name: "hero-tall", viewport: { width: 390, height: 844 }, scale: 2.3, isMobile: true },
];

const server = await startStaticServer([{ prefix: BASE, dir: path.join(PROJECT, "dist") }]);
const browser = await launchBrowser();
for (const shot of shots) {
	const context = await browser.newContext({ viewport: shot.viewport, deviceScaleFactor: shot.scale, isMobile: shot.isMobile, reducedMotion: "reduce" });
	const page = await context.newPage();
	page.on("pageerror", (error) => console.error(error.message));
	await page.goto(`${server.origin}${BASE}`, { waitUntil: "networkidle" });
	await page.waitForSelector("[data-hero-stage].is-ready", { timeout: 120000 });
	await page.addStyleTag({ content: ".hotspot,.hero__hint,.hero__still,.hero__copy,.hero__legend,.hcard{visibility:hidden!important}" });
	await page.waitForTimeout(1500);
	await page.locator("[data-hero-stage] canvas").screenshot({ path: path.join(OUT, `${shot.name}.jpg`), type: "jpeg", quality: 88 });
	console.log(`still ${shot.name}.jpg`);
	await context.close();
}
await browser.close();
await server.close();
