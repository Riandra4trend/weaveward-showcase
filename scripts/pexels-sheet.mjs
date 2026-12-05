#!/usr/bin/env node
// Builds one contact sheet of Pexels candidates, each tile labelled with its id,
// so photos can be compared in a single image before downloading the keepers.
//
//   node scripts/pexels-sheet.mjs .qa/sheets/batik.jpg 34402673 29625971 37233944 ...
import { mkdirSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const [outFile, ...ids] = process.argv.slice(2);
if (!outFile || !ids.length) {
	console.error("Usage: node scripts/pexels-sheet.mjs <out.jpg> <id> [<id> ...]");
	process.exit(2);
}

const TILE = 300;
const LABEL = 28;
const COLUMNS = Math.min(4, ids.length);
const rows = Math.ceil(ids.length / COLUMNS);

const tiles = await Promise.all(
	ids.map(async (id, index) => {
		const url = `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=600`;
		const response = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 weaveward-showcase" } });
		const image = response.ok
			? await sharp(Buffer.from(await response.arrayBuffer())).resize(TILE, TILE, { fit: "cover" }).toBuffer()
			: await sharp({ create: { width: TILE, height: TILE, channels: 3, background: "#ccc" } }).png().toBuffer();
		const label = Buffer.from(
			`<svg width="${TILE}" height="${LABEL}"><rect width="100%" height="100%" fill="#000"/><text x="8" y="20" font-family="Arial" font-size="16" fill="#fff">${index + 1}. ${id}${response.ok ? "" : " (missing)"}</text></svg>`,
		);
		return [
			{ input: image, left: (index % COLUMNS) * TILE, top: Math.floor(index / COLUMNS) * (TILE + LABEL) },
			{ input: label, left: (index % COLUMNS) * TILE, top: Math.floor(index / COLUMNS) * (TILE + LABEL) + TILE },
		];
	}),
);

mkdirSync(path.dirname(path.resolve(outFile)), { recursive: true });
await sharp({ create: { width: COLUMNS * TILE, height: rows * (TILE + LABEL), channels: 3, background: "#fff" } })
	.composite(tiles.flat())
	.jpeg({ quality: 78 })
	.toFile(outFile);
console.log(`Contact sheet with ${ids.length} photos: ${outFile}`);
