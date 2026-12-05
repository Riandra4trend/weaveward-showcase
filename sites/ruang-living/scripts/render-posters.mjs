#!/usr/bin/env node
// Renders one transparent poster per model with <model-viewer>, using the same
// lighting, exposure and shadow settings as the live viewers, so the poster a
// visitor sees before the model loads (or without WebGL) matches the 3D view.
//
//   node sites/ruang-living/scripts/render-posters.mjs
//
// Output: src/assets/posters/<model-id>.png
import { createReadStream, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const PROJECT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(PROJECT, "src/assets/posters");
const MODELS = JSON.parse(readFileSync(path.join(PROJECT, "src/data/models.json"), "utf8"));
const VIEWER = path.join(PROJECT, "node_modules/@google/model-viewer/dist/model-viewer.min.js");

const page = (model) => `<!doctype html>
<html><head><style>html,body{margin:0;background:transparent}model-viewer{width:1200px;height:1200px;--poster-color:transparent}</style>
<script type="module" src="/viewer.js"></script></head>
<body><model-viewer src="/models/${model.id}.glb" camera-orbit="${model.orbit}" field-of-view="26deg"${model.variant ? ` variant-name="${model.variant}"` : ""}
 shadow-intensity="1" shadow-softness="0.85" exposure="1.05" tone-mapping="neutral" environment-image="neutral"
 interaction-prompt="none"></model-viewer></body></html>`;

const server = http.createServer((req, res) => {
	const url = new URL(req.url ?? "/", "http://localhost");
	if (url.pathname === "/viewer.js") {
		res.writeHead(200, { "Content-Type": "text/javascript" });
		return createReadStream(VIEWER).pipe(res);
	}
	if (url.pathname.startsWith("/models/")) {
		const file = path.join(PROJECT, "public", url.pathname);
		if (existsSync(file)) {
			res.writeHead(200, { "Content-Type": "model/gltf-binary" });
			return createReadStream(file).pipe(res);
		}
	}
	const model = MODELS.find((candidate) => `/${candidate.id}` === url.pathname);
	if (model) {
		res.writeHead(200, { "Content-Type": "text/html" });
		return res.end(page(model));
	}
	res.writeHead(404);
	res.end();
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const origin = `http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch({
	channel: process.env.PLAYWRIGHT_CHANNEL === "chromium" ? undefined : "msedge",
	headless: true,
	args: ["--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--use-angle=swiftshader"],
});
mkdirSync(OUT, { recursive: true });
const only = process.argv.slice(2);
for (const model of MODELS.filter((candidate) => !only.length || only.includes(candidate.id))) {
	const tab = await browser.newPage({ viewport: { width: 1200, height: 1200 } });
	await tab.goto(`${origin}/${model.id}`);
	const dataUrl = await tab.evaluate(async () => {
		const viewer = document.querySelector("model-viewer");
		await customElements.whenDefined("model-viewer");
		if (!viewer.loaded) await new Promise((resolve) => viewer.addEventListener("load", resolve, { once: true }));
		await new Promise((resolve) => setTimeout(resolve, 1500));
		const blob = await viewer.toBlob({ mimeType: "image/png" });
		return new Promise((resolve) => {
			const reader = new FileReader();
			reader.onload = () => resolve(reader.result);
			reader.readAsDataURL(blob);
		});
	});
	writeFileSync(path.join(OUT, `${model.id}.png`), Buffer.from(dataUrl.split(",")[1], "base64"));
	console.log(`poster ${model.id}.png`);
	await tab.close();
}
await browser.close();
server.close();
