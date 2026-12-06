// Shared Playwright helpers for QA and captures. Uses the installed Microsoft
// Edge locally (no browser download); set PLAYWRIGHT_CHANNEL=chromium to use
// Playwright's own Chromium instead. WebGL runs on the machine's GPU, as it
// does for visitors; set SHOWCASE_SOFTWARE_GL=1 to force the SwiftShader
// software renderer on a machine without one.
import { chromium } from "playwright";
import sharp from "sharp";

/**
 * Captures the top `cssHeight` pixels of the page by scrolling one viewport at
 * a time and stitching ordinary viewport screenshots. Unlike a full-page
 * capture, every frame is painted the way a visitor sees it, so lazy images,
 * reveal-on-scroll content and WebGL render reliably even under the software
 * renderer. Sticky elements are flattened into the flow so headers do not
 * repeat, and fixed elements (floating bars, toasts) appear in the first frame only.
 * @returns {Promise<import("sharp").Sharp>}
 */
export async function stitchedScreenshot(page, { cssWidth, cssHeight, deviceScaleFactor }) {
	const viewportHeight = page.viewportSize()?.height ?? 900;
	await page.evaluate(() => {
		for (const element of document.querySelectorAll("body *")) {
			if (getComputedStyle(element).position !== "sticky") continue;
			element.style.setProperty("position", "relative", "important");
			element.style.setProperty("top", "auto", "important");
			element.style.setProperty("bottom", "auto", "important");
		}
		window.scrollTo(0, 0);
	});
	const tiles = [];
	let target = 0;
	for (let guard = 0; guard < 60; guard += 1) {
		const top = await page.evaluate((y) => {
			window.scrollTo(0, y);
			return window.scrollY;
		}, target);
		await page.waitForTimeout(450);
		await page.waitForFunction(() => Array.from(document.images).every((img) => img.complete), null, { timeout: 8000 }).catch(() => {});
		tiles.push({ input: await page.screenshot({ type: "png" }), left: 0, top: Math.round(top * deviceScaleFactor) });
		if (guard === 0) {
			await page.evaluate(() => {
				for (const element of document.querySelectorAll("body *")) {
					if (getComputedStyle(element).position === "fixed") element.style.setProperty("visibility", "hidden", "important");
				}
			});
		}
		if (top + viewportHeight >= cssHeight || (guard > 0 && top < target)) break;
		target = top + viewportHeight;
	}
	const width = Math.round(cssWidth * deviceScaleFactor);
	const height = Math.round(cssHeight * deviceScaleFactor);
	const placed = tiles.filter((tile) => tile.top < height);
	const canvas = await sharp({ create: { width, height, channels: 3, background: "#ffffff" } })
		.composite(await Promise.all(placed.map(async (tile) => {
			const room = height - tile.top;
			const meta = await sharp(tile.input).metadata();
			const input = meta.height > room ? await sharp(tile.input).extract({ left: 0, top: 0, width: meta.width, height: room }).toBuffer() : tile.input;
			return { input, left: 0, top: tile.top };
		})))
		.png()
		.toBuffer();
	return sharp(canvas);
}

export async function launchBrowser() {
	const channel = process.env.PLAYWRIGHT_CHANNEL ?? "msedge";
	return chromium.launch({
		channel: channel === "chromium" ? undefined : channel,
		headless: true,
		args:
			process.env.SHOWCASE_SOFTWARE_GL === "1"
				? ["--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--use-angle=swiftshader"]
				: ["--ignore-gpu-blocklist", "--use-angle=d3d11", "--enable-gpu"],
	});
}

/**
 * @param {import("playwright").Browser} browser
 * @param {{ width: number, height: number, deviceScaleFactor: number, isMobile: boolean, hasTouch: boolean }} device
 * @param {{ reducedMotion?: "reduce" | "no-preference", clock?: string }} [options]
 *   `clock` is an ISO date-time the page's clock starts from and then runs on,
 *   so screens that depend on the time of day (today's sales, slots) look the same on every run.
 */
export async function newDeviceContext(browser, device, options = {}) {
	const context = await browser.newContext({
		viewport: { width: device.width, height: device.height },
		deviceScaleFactor: device.deviceScaleFactor,
		isMobile: device.isMobile,
		hasTouch: device.hasTouch,
		reducedMotion: options.reducedMotion ?? "no-preference",
		locale: "en-ID",
		timezoneId: "Asia/Jakarta",
		colorScheme: "light",
	});
	if (options.clock) {
		await context.clock.install({ time: new Date(options.clock) });
		await context.clock.resume();
	}
	return context;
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
