// Packs the garment models Blender exported for the web: quantized attributes and
// Meshopt compression, which three.js decodes without a worker or extra download.
// Run from the site folder after tools/garments/build.py:
//
//     node tools/garments/pack.mjs [tee boxy ...]
//
// It keeps a copy of each raw export in .qa/threadform-garments/raw, so packing twice
// never compresses an already packed file.
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const models = resolve(here, "..", "..", "public", "models");
const raw = resolve(here, "..", "..", "..", "..", ".qa", "threadform-garments", "raw");
mkdirSync(raw, { recursive: true });

const wanted = process.argv.slice(2);
const names = readdirSync(models)
	.filter((file) => file.endsWith(".glb"))
	.map((file) => file.slice(0, -4))
	.filter((name) => wanted.length === 0 || wanted.includes(name));

/** A packed file declares the Meshopt extension in its JSON chunk. */
function isPacked(path) {
	const data = readFileSync(path);
	return data.subarray(20, 20 + data.readUInt32LE(12)).toString("utf8").includes("EXT_meshopt_compression");
}

for (const name of names) {
	const target = join(models, `${name}.glb`);
	const source = join(raw, `${name}.glb`);
	if (!isPacked(target)) copyFileSync(target, source);
	if (!existsSync(source)) {
		console.error(`${name}: no raw export to pack, run build.py first`);
		process.exitCode = 1;
		continue;
	}
	// One command line for the shell, which is what finds npx on Windows; only the paths need quoting.
	const command = `npx --yes @gltf-transform/cli@4 meshopt "${source}" "${target}" --level medium --quantize-position 14 --quantize-normal 10 --quantize-texcoord 14 --quantize-color 8`;
	const result = spawnSync(command, { stdio: ["ignore", "ignore", "ignore"], shell: true });
	if (result.status !== 0) {
		console.error(`${name}: gltf-transform failed`);
		process.exitCode = 1;
		continue;
	}
	const before = statSync(source).size;
	const after = statSync(target).size;
	console.log(`${name}: ${(before / 1024).toFixed(0)} KB to ${(after / 1024).toFixed(0)} KB`);
}
