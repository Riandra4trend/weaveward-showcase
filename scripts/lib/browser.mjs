// Shared Playwright helpers for QA and captures. Uses the installed Microsoft
// Edge locally (no browser download); set PLAYWRIGHT_CHANNEL=chromium to use
// Playwright's own Chromium instead.
import { chromium } from "playwright";
import sharp from "sharp";

/** Device pixels per tile; SwiftShader's 8192 px texture limit repeats the top of taller captures. */
const TILE_DEVICE_PX = 7680;

/**
 * Captures the top `cssHeight` pixels of the page in tiles and stitches them,
 * so pages taller than the GPU texture limit are captured correctly.
 * @returns {Promise<import("sharp").Sharp>}
 */
export async function stitchedScreenshot(page, { cssWidth, cssHeight, deviceScaleFactor }) {
	const tileCss = Math.floor(TILE_DEVICE_PX / deviceScaleFactor);
	const tiles = [];
	for (let y = 0; y < cssHeight; y += tileCss) {
		const height = Math.min(tileCss, cssHeight - y);
		const input = await page.screenshot({ type: "png", fullPage: true, clip: { x: 0, y, width: cssWidth, height } });
		tiles.push({ input, left: 0, top: Math.round(y * deviceScaleFactor) });
	}
	const width = Math.round(cssWidth * deviceScaleFactor);
	const height = Math.round(cssHeight * deviceScaleFactor);
	const canvas = await sharp({ create: { width, height, channels: 3, background: "#ffffff" } })
		.composite(tiles)
		.png()
		.toBuffer();
	return sharp(canvas);
}

export async function launchBrowser() {
	const channel = process.env.PLAYWRIGHT_CHANNEL ?? "msedge";
	return chromium.launch({
		channel: channel === "chromium" ? undefined : channel,
		headless: true,
		args: ["--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--use-angle=swiftshader"],
	});
}

/**
 * @param {import("playwright").Browser} browser
 * @param {{ width: number, height: number, deviceScaleFactor: number, isMobile: boolean, hasTouch: boolean }} device
 * @param {{ reducedMotion?: "reduce" | "no-preference" }} [options]
 */
export async function newDeviceContext(browser, device, options = {}) {
	return browser.newContext({
		viewport: { width: device.width, height: device.height },
		deviceScaleFactor: device.deviceScaleFactor,
		isMobile: device.isMobile,
		hasTouch: device.hasTouch,
		reducedMotion: options.reducedMotion ?? "no-preference",
		locale: "en-ID",
		timezoneId: "Asia/Jakarta",
		colorScheme: "light",
	});
}

/** Scrolls to the bottom in viewport steps so lazy images and reveal-on-scroll content load, then back to the top. */
export async function primePage(page, { settleMs = 600 } = {}) {
	await page.evaluate(async () => {
		const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
		for (const img of document.querySelectorAll('img[loading="lazy"]')) img.loading = "eager";
		const step = Math.max(200, Math.floor(window.innerHeight * 0.6));
		let last = -1;
		for (let guard = 0; guard < 300; guard += 1) {
			const max = document.documentElement.scrollHeight - window.innerHeight;
			const next = Math.min(window.scrollY + step, max);
			window.scrollTo(0, next);
			await pause(220);
			if (next >= max || window.scrollY === last) break;
			last = window.scrollY;
		}
		await pause(400);
		window.scrollTo(0, 0);
	});
	await page
		.waitForFunction(() => Array.from(document.images).every((img) => img.complete), null, { timeout: 15000 })
		.catch(() => {});
	await page.waitForTimeout(settleMs);
}

/** Returns elements that stick out past the right edge of the viewport, the usual cause of sideways scrolling. */
export async function findOverflow(page) {
	return page.evaluate(() => {
		const width = document.documentElement.clientWidth;
		const scrollWidth = document.documentElement.scrollWidth;
		if (scrollWidth <= width + 1) return { overflow: false, scrollWidth, width, offenders: [] };
		const offenders = [];
		for (const element of document.querySelectorAll("body *")) {
			const rect = element.getBoundingClientRect();
			if (rect.right > width + 1 && rect.width > 0) {
				const style = getComputedStyle(element);
				if (style.position === "fixed") continue;
				const id = element.id ? `#${element.id}` : "";
				const cls = typeof element.className === "string" && element.className.trim() ? `.${element.className.trim().split(/\s+/).slice(0, 2).join(".")}` : "";
				offenders.push(`${element.tagName.toLowerCase()}${id}${cls} right=${Math.round(rect.right)}`);
				if (offenders.length >= 8) break;
			}
		}
		return { overflow: true, scrollWidth, width, offenders };
	});
}

/** Reads every JSON-LD block on the page and lists the schema.org types it declares. */
export async function readJsonLd(page) {
	return page.evaluate(() => {
		const blocks = Array.from(document.querySelectorAll('script[type="application/ld+json"]'));
		const types = new Set();
		const errors = [];
		const visit = (node) => {
			if (Array.isArray(node)) return node.forEach(visit);
			if (!node || typeof node !== "object") return;
			const type = node["@type"];
			if (typeof type === "string") types.add(type);
			if (Array.isArray(type)) type.forEach((value) => types.add(value));
			Object.values(node).forEach(visit);
		};
		for (const block of blocks) {
			try {
				const data = JSON.parse(block.textContent ?? "");
				if (!data["@context"]) errors.push("A JSON-LD block has no @context");
				visit(data);
			} catch (error) {
				errors.push(`Invalid JSON-LD: ${error.message}`);
			}
		}
		return { blocks: blocks.length, types: Array.from(types).sort(), errors };
	});
}
