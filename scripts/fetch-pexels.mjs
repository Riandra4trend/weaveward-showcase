#!/usr/bin/env node
// Downloads Pexels photos by id into a project's src/assets/photos/ and records
// credits in src/data/photo-credits.json. Astro then serves them as responsive
// AVIF/WebP through astro:assets.
//
//   node scripts/fetch-pexels.mjs sites/kirana-atelier hero-batik=34402673 shirt-indigo=29625971 [--width 2000]
//
// Find ids with the Pexels search page (https://www.pexels.com/search/<query>/):
// each result links to /photo/<slug>-<id>/. The Pexels licence allows free
// commercial use without attribution; we still keep a credit list.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { ROOT } from "./lib/projects.mjs";

const args = process.argv.slice(2);
const widthIndex = args.indexOf("--width");
const width = widthIndex >= 0 ? Number(args[widthIndex + 1]) : 2000;
const [projectArg, ...pairs] = args.filter((arg, index) => !arg.startsWith("--") && (widthIndex < 0 || index !== widthIndex + 1));
if (!projectArg || !pairs.length) {
	console.error("Usage: node scripts/fetch-pexels.mjs <project-dir> <name>=<pexelsId> [...] [--width 2000]");
	process.exit(2);
}

const projectDir = path.resolve(ROOT, projectArg);
const photoDir = path.join(projectDir, "src", "assets", "photos");
const creditsFile = path.join(projectDir, "src", "data", "photo-credits.json");
mkdirSync(photoDir, { recursive: true });
mkdirSync(path.dirname(creditsFile), { recursive: true });
const credits = existsSync(creditsFile) ? JSON.parse(readFileSync(creditsFile, "utf8")) : [];

for (const pair of pairs) {
	const [name, id] = pair.split("=");
	if (!name || !/^\d+$/.test(id ?? "")) throw new Error(`Expected name=<numeric id>, got "${pair}"`);
	const url = `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${width}`;
	const response = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 weaveward-showcase" } });
	if (!response.ok) throw new Error(`${name}: HTTP ${response.status} for ${url}`);
	const buffer = Buffer.from(await response.arrayBuffer());
	const file = path.join(photoDir, `${name}.jpg`);
	const info = await sharp(buffer).rotate().resize({ width, withoutEnlargement: true }).jpeg({ quality: 84, mozjpeg: true }).toFile(file);
	const credit = { file: `src/assets/photos/${name}.jpg`, source: "Pexels", id, page: `https://www.pexels.com/photo/${id}/` };
	const existing = credits.findIndex((entry) => entry.file === credit.file);
	if (existing >= 0) credits[existing] = credit;
	else credits.push(credit);
	console.log(`${name}.jpg ${info.width}x${info.height} ${(info.size / 1024).toFixed(0)} KB (pexels ${id})`);
}

credits.sort((a, b) => a.file.localeCompare(b.file));
writeFileSync(creditsFile, `${JSON.stringify(credits, null, 2)}\n`);
