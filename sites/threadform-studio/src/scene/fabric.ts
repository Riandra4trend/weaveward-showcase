/**
 * Generated cloth textures: a single-jersey knit normal map (the V-shaped loops of a cotton tee),
 * a rib knit normal map for collars, cuffs and hem bands, and a heather speckle for marl colours.
 * Everything is drawn into canvases at runtime, so no texture files ship with the site.
 */
import { CanvasTexture, LinearSRGBColorSpace, RepeatWrapping, SRGBColorSpace, type Texture } from "three";

function mulberry32(seed: number): () => number {
	let a = seed;
	return () => {
		a |= 0;
		a = (a + 0x6d2b79f5) | 0;
		let t = Math.imul(a ^ (a >>> 15), 1 | a);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

/** Converts a height field into a tangent-space normal map texture. */
function heightToNormal(height: Float32Array, size: number, strength: number): CanvasTexture {
	const canvas = document.createElement("canvas");
	canvas.width = size;
	canvas.height = size;
	const ctx = canvas.getContext("2d");
	if (!ctx) throw new Error("2D canvas unavailable");
	const image = ctx.createImageData(size, size);
	const at = (x: number, y: number) => height[((y + size) % size) * size + ((x + size) % size)] ?? 0;
	for (let y = 0; y < size; y++) {
		for (let x = 0; x < size; x++) {
			const dx = (at(x - 1, y) - at(x + 1, y)) * strength;
			const dy = (at(x, y - 1) - at(x, y + 1)) * strength;
			const len = Math.hypot(dx, dy, 1);
			const i = (y * size + x) * 4;
			image.data[i] = ((dx / len) * 0.5 + 0.5) * 255;
			image.data[i + 1] = ((-dy / len) * 0.5 + 0.5) * 255;
			image.data[i + 2] = ((1 / len) * 0.5 + 0.5) * 255;
			image.data[i + 3] = 255;
		}
	}
	ctx.putImageData(image, 0, 0);
	const texture = new CanvasTexture(canvas);
	texture.wrapS = RepeatWrapping;
	texture.wrapT = RepeatWrapping;
	texture.colorSpace = LinearSRGBColorSpace;
	texture.anisotropy = 4;
	return texture;
}

/** Single jersey: columns of interlocking V loops plus a little fibre noise. */
export function jerseyNormalMap(size = 512): CanvasTexture {
	const random = mulberry32(240);
	const height = new Float32Array(size * size);
	const columns = 48;
	const cw = size / columns;
	const rh = cw * 0.86;
	const noise = new Float32Array(size * size).map(() => random());
	for (let y = 0; y < size; y++) {
		for (let x = 0; x < size; x++) {
			const u = (x % cw) / cw - 0.5;
			const v = (y % rh) / rh;
			const slant = (v - 0.5) * 0.36;
			const left = Math.exp(-((u + 0.22 + slant) ** 2) / 0.012);
			const right = Math.exp(-((u - 0.22 - slant) ** 2) / 0.012);
			const loop = Math.max(left, right) * (0.75 + 0.25 * Math.sin(v * Math.PI));
			height[y * size + x] = loop + ((noise[y * size + x] ?? 0) - 0.5) * 0.16;
		}
	}
	return heightToNormal(height, size, 1.6);
}

/** 1x1 rib: raised vertical wales for collars, cuffs and hem bands. */
export function ribNormalMap(size = 256): CanvasTexture {
	const random = mulberry32(12);
	const height = new Float32Array(size * size);
	const wales = 32;
	for (let y = 0; y < size; y++) {
		for (let x = 0; x < size; x++) {
			const u = (x / size) * wales;
			const rib = Math.pow(Math.abs(Math.sin(u * Math.PI)), 0.7);
			height[y * size + x] = rib + (random() - 0.5) * 0.08;
		}
	}
	return heightToNormal(height, size, 2.2);
}

/** Heather marl: horizontal fibre streaks around a mid grey, multiplied by the garment colour. */
export function heatherMap(size = 512): Texture {
	const canvas = document.createElement("canvas");
	canvas.width = size;
	canvas.height = size;
	const ctx = canvas.getContext("2d");
	if (!ctx) throw new Error("2D canvas unavailable");
	ctx.fillStyle = "#e6e6e6";
	ctx.fillRect(0, 0, size, size);
	const random = mulberry32(7);
	for (let i = 0; i < 5200; i++) {
		const light = random() > 0.5;
		const shade = light ? 255 : 150 + Math.floor(random() * 50);
		ctx.fillStyle = `rgba(${shade},${shade},${shade},${0.35 + random() * 0.4})`;
		const w = 4 + random() * 22;
		ctx.fillRect(random() * size, random() * size, w, 1 + random() * 1.4);
	}
	const texture = new CanvasTexture(canvas);
	texture.wrapS = RepeatWrapping;
	texture.wrapT = RepeatWrapping;
	texture.colorSpace = SRGBColorSpace;
	texture.anisotropy = 4;
	return texture;
}
