/**
 * The design a customer builds in the configurator: garment, fabric, colour, print method, the
 * layers in each print zone and the size breakdown. Uploaded images live in a separate asset map
 * so history snapshots, share links and saved designs stay small.
 */
import { colorById, type GarmentId, garmentById, type MethodId, type SizeId, SIZES, type ZoneId } from "../data/catalog";

export type FontId = "unbounded" | "inter" | "pirata";

export const FONTS: Record<FontId, { name: string; family: string; weight: number; tracking: number }> = {
	unbounded: { name: "Unbounded", family: '"Unbounded Variable", sans-serif', weight: 800, tracking: -0.02 },
	inter: { name: "Inter", family: '"Inter Variable", sans-serif', weight: 700, tracking: -0.01 },
	pirata: { name: "Pirata Gothic", family: '"Pirata One", serif', weight: 400, tracking: 0 },
};

export interface Layer {
	id: string;
	kind: "graphic" | "upload" | "text";
	/** Preset graphic id. */
	graphic?: string;
	/** Key into the design's asset map for uploads. */
	asset?: string;
	text?: string;
	font?: FontId;
	/** -100 bends into a smile, 100 into an arch. */
	curve?: number;
	color: string;
	/** Centre offset from the middle of the zone, in cm; y grows downward. */
	x: number;
	y: number;
	scale: number;
	rotation: number;
}

export interface Design {
	v: 1;
	name: string;
	garment: GarmentId;
	weight: number;
	color: string;
	method: MethodId;
	zones: Record<ZoneId, Layer[]>;
	sizes: Record<SizeId, number>;
}

export type Assets = Record<string, string>;

export const emptySizes = (): Record<SizeId, number> => ({ S: 0, M: 0, L: 0, XL: 0, XXL: 0 });

export function defaultDesign(): Design {
	return {
		v: 1,
		name: "Untitled design",
		garment: "tee",
		weight: 240,
		color: "arang",
		method: "dtg",
		zones: { front: [], back: [], sleeve: [] },
		sizes: { ...emptySizes(), M: 1 },
	};
}

export const layerId = (): string => Math.random().toString(36).slice(2, 9);

export function presetLayer(graphic: string, colorId: string, overrides: Partial<Layer> = {}): Layer {
	return { id: layerId(), kind: "graphic", graphic, color: colorById(colorId).ink, x: 0, y: 0, scale: 1, rotation: 0, ...overrides };
}

export function textLayer(text: string, colorId: string, overrides: Partial<Layer> = {}): Layer {
	return { id: layerId(), kind: "text", text, font: "unbounded", curve: 0, color: colorById(colorId).ink, x: 0, y: 0, scale: 1, rotation: 0, ...overrides };
}

export const usedZones = (design: Design): ZoneId[] => (Object.keys(design.zones) as ZoneId[]).filter((zone) => design.zones[zone].length > 0);

export const totalPieces = (design: Design): number => SIZES.reduce((sum, size) => sum + (design.sizes[size] ?? 0), 0);

/* ---------- share links ---------- */

function toBase64Url(text: string): string {
	const bytes = new TextEncoder().encode(text);
	let binary = "";
	for (const byte of bytes) binary += String.fromCharCode(byte);
	return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

function fromBase64Url(value: string): string {
	const binary = atob(value.replaceAll("-", "+").replaceAll("_", "/"));
	return new TextDecoder().decode(Uint8Array.from(binary, (char) => char.charCodeAt(0)));
}

/** Encodes a design for the URL hash; uploaded images stay on the device that made them. */
export function encodeDesign(design: Design): { hash: string; droppedUploads: number } {
	let droppedUploads = 0;
	const zones = {} as Design["zones"];
	for (const zone of Object.keys(design.zones) as ZoneId[]) {
		zones[zone] = design.zones[zone].filter((layer) => {
			const keep = layer.kind !== "upload";
			if (!keep) droppedUploads++;
			return keep;
		});
	}
	return { hash: `d=${toBase64Url(JSON.stringify({ ...design, zones }))}`, droppedUploads };
}

/** Reads and sanitises a design from a hash such as `#d=...`; returns null for anything malformed. */
export function decodeDesign(hash: string): Design | null {
	const match = /(?:^#?|&)d=([A-Za-z0-9_-]+)/.exec(hash);
	if (!match?.[1]) return null;
	try {
		return sanitiseDesign(JSON.parse(fromBase64Url(match[1])));
	} catch {
		return null;
	}
}

const num = (value: unknown, fallback: number, min: number, max: number) =>
	typeof value === "number" && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;

export function sanitiseDesign(raw: unknown): Design | null {
	if (!raw || typeof raw !== "object") return null;
	const input = raw as Partial<Design>;
	const base = defaultDesign();
	const garment = (["tee", "boxy", "longsleeve", "hoodie"] as const).find((id) => id === input.garment) ?? base.garment;
	const zones = { front: [], back: [], sleeve: [] } as Design["zones"];
	for (const zone of Object.keys(zones) as ZoneId[]) {
		const layers = Array.isArray(input.zones?.[zone]) ? (input.zones?.[zone] as Layer[]) : [];
		zones[zone] = layers.slice(0, 4).flatMap((layer) => {
			if (!layer || !["graphic", "upload", "text"].includes(layer.kind)) return [];
			return [
				{
					id: typeof layer.id === "string" ? layer.id.slice(0, 12) : layerId(),
					kind: layer.kind,
					graphic: typeof layer.graphic === "string" ? layer.graphic.slice(0, 40) : undefined,
					asset: typeof layer.asset === "string" ? layer.asset.slice(0, 40) : undefined,
					text: typeof layer.text === "string" ? layer.text.slice(0, 28) : undefined,
					font: (["unbounded", "inter", "pirata"] as const).find((id) => id === layer.font),
					curve: num(layer.curve, 0, -100, 100),
					color: typeof layer.color === "string" && /^#[0-9a-f]{6}$/i.test(layer.color) ? layer.color : "#0d0d0d",
					x: num(layer.x, 0, -40, 40),
					y: num(layer.y, 0, -40, 40),
					scale: num(layer.scale, 1, 0.2, 2),
					rotation: num(layer.rotation, 0, -180, 180),
				},
			];
		});
	}
	const sizes = emptySizes();
	for (const size of SIZES) sizes[size] = Math.round(num(input.sizes?.[size], 0, 0, 999));
	return {
		v: 1,
		name: typeof input.name === "string" && input.name.trim() ? input.name.trim().slice(0, 40) : base.name,
		garment,
		weight: garmentById(garment).weights.find((w) => w.gsm === input.weight)?.gsm ?? garmentById(garment).weights[0]?.gsm ?? base.weight,
		color: typeof input.color === "string" ? colorById(input.color).id : base.color,
		method: input.method === "screen" ? "screen" : "dtg",
		zones,
		sizes,
	};
}
