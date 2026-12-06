#!/usr/bin/env node
// Quality gate for one project: serves its built dist/ like GitHub Pages, opens
// every page in showcase.json at laptop, iPad and phone sizes, and checks
// layout, errors, accessibility and search/AI discovery. Screenshots land in
// .qa/<slug>/ for visual review.
//
//   node scripts/qa.mjs <slug> [--build] [--pages home,shop] [--devices laptop,mobile] [--no-full] [--no-axe]
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { findOverflow, launchBrowser, newDeviceContext, primePage, readJsonLd, stitchedScreenshot } from "./lib/browser.mjs";
import { DEVICES, findProject, pageUrl, ROOT } from "./lib/projects.mjs";
import { startStaticServer } from "./lib/static-server.mjs";

const args = process.argv.slice(2);
const slug = args.find((arg) => !arg.startsWith("--"));
const flag = (name) => args.includes(`--${name}`);
const option = (name) => {
	const index = args.indexOf(`--${name}`);
	return index >= 0 ? args[index + 1]?.split(",") : undefined;
};

if (!slug) {
	console.error("Usage: node scripts/qa.mjs <slug> [--build] [--pages a,b] [--devices laptop,tablet,mobile] [--no-full] [--no-axe]");
	process.exit(2);
}

const project = findProject(slug);
const isApp = project.kind === "app";

if (flag("build") || !existsSync(project.distDir)) {
	const result = spawnSync("npm", ["run", "build", "-w", path.relative(ROOT, project.dir).replaceAll("\\", "/")], {
		cwd: ROOT,
		stdio: "inherit",
		shell: true,
	});
	if (result.status !== 0) process.exit(result.status ?? 1);
}

const outDir = path.join(ROOT, ".qa", slug);
rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

const onlyPages = option("pages");
const onlyDevices = option("devices");
const pages = project.pages.filter((page) => !onlyPages || onlyPages.includes(page.key));
const devices = DEVICES.filter((device) => !onlyDevices || onlyDevices.includes(device.key));

const server = await startStaticServer([{ prefix: project.basePath, dir: project.distDir }]);
const baseUrl = `${server.origin}${project.basePath}`;
const browser = await launchBrowser();
const report = { slug, baseUrl, site: [], pages: [] };
let failures = 0;

const fail = (bucket, message) => bucket.errors.push(message);

if (!isApp) {
	for (const file of ["robots.txt", "llms.txt", "llms-full.txt", "sitemap-index.xml"]) {
		const response = await fetch(new URL(file, baseUrl));
		const body = response.ok ? await response.text() : "";
		const entry = { file, status: response.status, errors: [] };
		if (!response.ok) fail(entry, `${file} returned ${response.status}`);
		if (file === "llms.txt" && response.ok && !body.startsWith("# ")) fail(entry, "llms.txt must start with an H1 line");
		if (file === "robots.txt" && response.ok && !body.includes("Sitemap:")) fail(entry, "robots.txt has no Sitemap line");
		failures += entry.errors.length;
		report.site.push(entry);
	}
}

for (const page of pages) {
	for (const device of devices) {
		const entry = { page: page.key, device: device.key, url: pageUrl(baseUrl, page), errors: [], warnings: [] };
		const context = await newDeviceContext(browser, device, { clock: project.clock });
		const tab = await context.newPage();
		const origin = new URL(baseUrl).origin;
		tab.on("console", (message) => {
			if (message.type() === "error") entry.errors.push(`console: ${message.text().slice(0, 300)}`);
		});
		tab.on("pageerror", (error) => entry.errors.push(`pageerror: ${error.message.slice(0, 300)}`));
		tab.on("response", (response) => {
			if (response.status() >= 400 && response.url().startsWith(origin)) entry.errors.push(`${response.status()} ${response.url()}`);
		});
		tab.on("requestfailed", (request) => {
			if (request.url().startsWith(origin)) entry.errors.push(`failed ${request.url()} ${request.failure()?.errorText ?? ""}`);
		});

		try {
			const response = await tab.goto(entry.url, { waitUntil: "networkidle", timeout: 90000 });
			if (!response || response.status() >= 400) entry.errors.push(`HTTP ${response?.status() ?? "no response"}`);
			await primePage(tab, { settleMs: page.settleMs ?? 600 });
			if (page.setup) {
				await tab.evaluate(page.setup);
				await tab.waitForTimeout(page.settleMs ?? 600);
			}

			const overflow = await findOverflow(tab);
			if (overflow.overflow) {
				entry.errors.push(`horizontal overflow ${overflow.scrollWidth}px > ${overflow.width}px: ${overflow.offenders.join(", ")}`);
			}

			const tapTargets = await tab.evaluate(() =>
				Array.from(document.querySelectorAll("a[href], button, input, select, textarea, [role=button]"))
					.filter((el) => {
						const rect = el.getBoundingClientRect();
						const style = getComputedStyle(el);
						return rect.width > 0 && rect.height > 0 && style.visibility !== "hidden" && (rect.width < 24 || rect.height < 24);
					})
					.slice(0, 5)
					.map((el) => `${el.tagName.toLowerCase()} "${(el.textContent || el.getAttribute("aria-label") || "").trim().slice(0, 30)}"`),
			);
			if (device.isMobile && tapTargets.length) entry.warnings.push(`small tap targets (<24px): ${tapTargets.join(", ")}`);

			if (device.key === "laptop") {
				const meta = await tab.evaluate(() => ({
					lang: document.documentElement.lang,
					title: document.title,
					description: document.querySelector('meta[name="description"]')?.getAttribute("content") ?? "",
					canonical: document.querySelector('link[rel="canonical"]')?.getAttribute("href") ?? "",
					robots: document.querySelector('meta[name="robots"]')?.getAttribute("content") ?? "",
					h1: document.querySelectorAll("h1").length,
					noAlt: Array.from(document.images)
						.filter((img) => !img.hasAttribute("alt"))
						.map((img) => img.currentSrc || img.src)
						.slice(0, 5),
					unlabeled: Array.from(document.querySelectorAll("input:not([type=hidden]), select, textarea"))
						.filter((el) => !el.labels?.length && !el.getAttribute("aria-label") && !el.getAttribute("aria-labelledby"))
						.map((el) => el.getAttribute("name") || el.id || el.tagName.toLowerCase())
						.slice(0, 5),
				}));
				entry.meta = meta;
				if (!meta.lang) fail(entry, "html has no lang attribute");
				if (meta.h1 !== 1) fail(entry, `expected exactly one h1, found ${meta.h1}`);
				if (meta.noAlt.length) fail(entry, `images without alt: ${meta.noAlt.join(", ")}`);
				if (meta.unlabeled.length) fail(entry, `form fields without a label: ${meta.unlabeled.join(", ")}`);
				if (!isApp) {
					if (meta.title.length < 10 || meta.title.length > 70) entry.warnings.push(`title is ${meta.title.length} chars (aim for 30-65)`);
					if (meta.description.length < 50 || meta.description.length > 170) {
						entry.warnings.push(`meta description is ${meta.description.length} chars (aim for 70-160)`);
					}
					if (!/^https?:\/\//.test(meta.canonical)) fail(entry, "missing absolute canonical URL");
					if (!meta.robots) fail(entry, "missing meta robots");
					const jsonLd = await readJsonLd(tab);
					entry.jsonLd = jsonLd;
					if (!jsonLd.blocks) fail(entry, "no JSON-LD (application/ld+json) block");
					for (const error of jsonLd.errors) fail(entry, error);
					for (const expected of page.jsonLd ?? []) {
						if (!jsonLd.types.includes(expected)) fail(entry, `JSON-LD is missing @type ${expected} listed in showcase.json`);
					}
				}
				if (!flag("no-axe")) {
					const axe = await new AxeBuilder({ page: tab }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
					const serious = axe.violations.filter((violation) => ["serious", "critical"].includes(violation.impact ?? ""));
					for (const violation of serious) {
						fail(entry, `axe ${violation.impact} ${violation.id} x${violation.nodes.length}: ${violation.nodes[0]?.target.join(" ")}`);
					}
					for (const violation of axe.violations.filter((candidate) => !serious.includes(candidate))) {
						entry.warnings.push(`axe ${violation.impact} ${violation.id} x${violation.nodes.length}`);
					}
				}
			}

			const shot = path.join(outDir, `${page.key}-${device.key}.jpg`);
			await tab.screenshot({ path: shot, type: "jpeg", quality: 70 });
			if (!flag("no-full") && page.capture !== "viewport") {
				const cssHeight = Math.min(await tab.evaluate(() => document.documentElement.scrollHeight), 16000);
				const full = await stitchedScreenshot(tab, { cssWidth: device.width, cssHeight, deviceScaleFactor: device.deviceScaleFactor });
				await full.jpeg({ quality: 60 }).toFile(path.join(outDir, `${page.key}-${device.key}-full.jpg`));
			}
		} catch (error) {
			entry.errors.push(`exception: ${error.message.split("\n")[0]}`);
		}

		failures += entry.errors.length;
		report.pages.push(entry);
		await context.close();
		const status = entry.errors.length ? "FAIL" : "ok  ";
		console.log(`${status} ${page.key.padEnd(18)} ${device.key.padEnd(7)} ${entry.errors.length} errors, ${entry.warnings.length} warnings`);
		for (const message of entry.errors) console.log(`       x ${message}`);
		for (const message of entry.warnings) console.log(`       ! ${message}`);
	}
}

for (const entry of report.site) {
	console.log(`${entry.errors.length ? "FAIL" : "ok  "} ${entry.file.padEnd(18)} HTTP ${entry.status}`);
	for (const message of entry.errors) console.log(`       x ${message}`);
}

await browser.close();
await server.close();
writeFileSync(path.join(outDir, "report.json"), JSON.stringify(report, null, 2));
console.log(`\nScreenshots and report: ${path.relative(ROOT, outDir)}`);
console.log(failures ? `QA failed with ${failures} error(s)` : "QA passed");
process.exit(failures ? 1 : 0);
