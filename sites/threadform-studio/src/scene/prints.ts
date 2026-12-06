/**
 * Draws a print zone's layers (preset graphics, uploads and curved text) into a canvas. The same
 * drawing feeds the 3D decal texture and the 2D placement map, so both always agree.
 */
import { graphicById, graphicSvg } from "../data/graphics";
import { type Assets, FONTS, type Layer } from "../lib/design";
import type { ZoneSize } from "../data/zones";

export const PX_PER_CM = 28;

/** Natural layer width at scale 1, as a share of the zone width. */
const BASE_WIDTH = 0.62;
/** Natural text size at scale 1, as a share of the zone width. */
const BASE_TEXT = 0.13;

const images = new Map<string, HTMLImageElement>();
const listeners = new Set<() => void>();

/** Called whenever an image a zone needs finishes loading, so callers can redraw. */
export function onImagesReady(callback: () => void): () => void {
	listeners.add(callback);
	return () => listeners.delete(callback);
}

function image(key: string, src: () => string): HTMLImageElement | undefined {
	let img = images.get(key);
	if (!img) {
		img = new Image();
		img.decoding = "async";
		img.onload = () => listeners.forEach((callback) => callback());
		img.src = src();
		images.set(key, img);
	}
	return img.complete && img.naturalWidth > 0 ? img : undefined;
}

const ORANGE = "#ff4f1f";

/** Second ink for preset graphics: orange, unless the ink or the garment already is orange. */
function accentFor(ink: string, garment: string): string {
	const dark = Number.parseInt(ink.slice(1, 3), 16) < 128;
	if (ink.toLowerCase() === ORANGE || garment.toLowerCase() === ORANGE) return dark ? "#f2f1ec" : "#0d0d0d";
	return ORANGE;
}

function graphicImage(layer: Layer, garment = "#1a1a1a"): { img?: HTMLImageElement; aspect: number } {
	const graphic = layer.graphic ? graphicById(layer.graphic) : undefined;
	if (!graphic) return { aspect: 1 };
	const accent = accentFor(layer.color, garment);
	const key = `g:${graphic.id}:${layer.color}:${accent}`;
	const img = image(key, () => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(graphicSvg(graphic, layer.color, accent))}`);
	return { img, aspect: graphic.height / graphic.width };
}

export interface LayerBox {
	/** Size in cm before rotation. */
	width: number;
	height: number;
}

/** Measures a layer in cm, the size the placement map uses for its selection box. */
export function measureLayer(ctx: CanvasRenderingContext2D, layer: Layer, zone: ZoneSize, assets: Assets): LayerBox {
	if (layer.kind === "text") {
		const fontSize = zone.width * BASE_TEXT * layer.scale;
		const font = FONTS[layer.font ?? "unbounded"];
		ctx.save();
		ctx.font = `${font.weight} ${fontSize * PX_PER_CM}px ${font.family}`;
		const text = layer.text || " ";
		const width = ctx.measureText(text).width / PX_PER_CM + text.length * font.tracking * fontSize;
		ctx.restore();
		const angle = ((layer.curve ?? 0) / 100) * Math.PI * 0.9;
		if (Math.abs(angle) < 0.02) return { width, height: fontSize * 1.1 };
		const radius = width / Math.abs(angle);
		return { width: 2 * radius * Math.sin(Math.min(Math.PI / 2, Math.abs(angle) / 2)) + fontSize * 0.6, height: radius * (1 - Math.cos(Math.abs(angle) / 2)) + fontSize * 1.2 };
	}
	const width = zone.width * BASE_WIDTH * layer.scale;
	if (layer.kind === "upload") {
		const src = layer.asset ? assets[layer.asset] : undefined;
		const img = src ? image(`u:${layer.asset}`, () => src) : undefined;
		const aspect = img ? img.naturalHeight / img.naturalWidth : 1;
		return { width, height: width * aspect };
	}
	return { width, height: width * graphicImage(layer).aspect };
}

function drawText(ctx: CanvasRenderingContext2D, layer: Layer, zone: ZoneSize): void {
	const font = FONTS[layer.font ?? "unbounded"];
	const size = zone.width * BASE_TEXT * layer.scale * PX_PER_CM;
	ctx.font = `${font.weight} ${size}px ${font.family}`;
	ctx.fillStyle = layer.color;
	ctx.textAlign = "center";
	ctx.textBaseline = "middle";
	const text = layer.text ?? "";
	const tracking = font.tracking * size;
	const angle = ((layer.curve ?? 0) / 100) * Math.PI * 0.9;
	const chars = [...text];
	const widths = chars.map((char) => ctx.measureText(char).width + tracking);
	const total = widths.reduce((sum, w) => sum + w, 0);
	if (Math.abs(angle) < 0.02) {
		let x = -total / 2;
		chars.forEach((char, i) => {
			const w = widths[i] ?? 0;
			ctx.fillText(char, x + w / 2, 0);
			x += w;
		});
		return;
	}
	const radius = total / Math.abs(angle);
	const arch = angle > 0 ? 1 : -1;
	// Centre the arc's bounding box on the layer origin.
	const sag = radius * (1 - Math.cos(Math.abs(angle) / 2));
	let phi = -Math.abs(angle) / 2;
	chars.forEach((char, i) => {
		const w = widths[i] ?? 0;
		const mid = phi + w / 2 / radius;
		ctx.save();
		ctx.translate(radius * Math.sin(mid), arch * (radius - radius * Math.cos(mid) - sag / 2));
		ctx.rotate(arch * mid);
		ctx.fillText(char, 0, 0);
		ctx.restore();
		phi += w / radius;
	});
}

/** Clears the canvas and draws every layer of one zone at PX_PER_CM. */
export function drawZone(ctx: CanvasRenderingContext2D, layers: readonly Layer[], zone: ZoneSize, assets: Assets, garment = "#1a1a1a"): void {
	const { width, height } = ctx.canvas;
	ctx.clearRect(0, 0, width, height);
	const scale = width / (zone.width * PX_PER_CM);
	for (const layer of layers) {
		ctx.save();
		ctx.scale(scale, scale);
		ctx.translate((zone.width / 2 + layer.x) * PX_PER_CM, (zone.height / 2 + layer.y) * PX_PER_CM);
		ctx.rotate((layer.rotation * Math.PI) / 180);
		if (layer.kind === "text") {
			drawText(ctx, layer, zone);
		} else {
			const box = measureLayer(ctx, layer, zone, assets);
			const img = layer.kind === "upload" ? (layer.asset && assets[layer.asset] ? image(`u:${layer.asset}`, () => assets[layer.asset as string] as string) : undefined) : graphicImage(layer, garment).img;
			if (img) {
				const w = box.width * PX_PER_CM;
				const h = box.height * PX_PER_CM;
				ctx.drawImage(img, -w / 2, -h / 2, w, h);
			}
		}
		ctx.restore();
	}
}

/** Canvas sized for a zone at full print resolution. */
export function zoneCanvas(zone: ZoneSize, scale = 1): HTMLCanvasElement {
	const canvas = document.createElement("canvas");
	canvas.width = Math.round(zone.width * PX_PER_CM * scale);
	canvas.height = Math.round(zone.height * PX_PER_CM * scale);
	return canvas;
}

/** Waits for the three type families so text layers never draw in a fallback face. */
export async function loadPrintFonts(): Promise<void> {
	if (!("fonts" in document)) return;
	await Promise.all(
		Object.values(FONTS).map((font) => document.fonts.load(`${font.weight} 48px ${font.family}`).catch(() => [])),
	);
}

/** Resolves once every image the given layers reference is decoded. */
export function whenImagesReady(layers: readonly Layer[], assets: Assets, garment = "#1a1a1a"): Promise<void> {
	const pending: Promise<unknown>[] = [];
	for (const layer of layers) {
		const key = layer.kind === "upload" ? `u:${layer.asset}` : layer.kind === "graphic" ? `g:${layer.graphic}:${layer.color}:${accentFor(layer.color, garment)}` : "";
		if (layer.kind === "graphic") graphicImage(layer, garment);
		if (layer.kind === "upload" && layer.asset && assets[layer.asset]) image(key, () => assets[layer.asset as string] as string);
		const img = images.get(key);
		if (img && !img.complete) pending.push(img.decode().catch(() => undefined));
	}
	return Promise.all(pending).then(() => undefined);
}
