/** The three print canvases of one garment and their textures, redrawn from a design with drawZone. */
import { CanvasTexture, SRGBColorSpace } from "three";
import { colorById } from "../data/catalog";
import { type GarmentId, type ZoneId, zoneSize } from "../data/zones";
import type { Assets, Design } from "../lib/design";
import { drawZone, PX_PER_CM } from "./prints";

const ZONES: ZoneId[] = ["front", "back", "sleeve"];

export interface PrintSet {
	garment: GarmentId;
	textures: Record<ZoneId, CanvasTexture>;
	/** Redraws every zone, or just one while a print is being dragged. */
	draw(design: Design, assets: Assets, only?: ZoneId): void;
	dispose(): void;
}

export function createPrintSet(garment: GarmentId, scale: number, anisotropy: number): PrintSet {
	const textures = {} as Record<ZoneId, CanvasTexture>;
	for (const zone of ZONES) {
		const size = zoneSize(garment, zone);
		const canvas = document.createElement("canvas");
		canvas.width = Math.max(2, Math.round(size.width * PX_PER_CM * scale));
		canvas.height = Math.max(2, Math.round(size.height * PX_PER_CM * scale));
		const texture = new CanvasTexture(canvas);
		texture.colorSpace = SRGBColorSpace;
		texture.anisotropy = Math.min(8, anisotropy);
		textures[zone] = texture;
	}
	return {
		garment,
		textures,
		draw(design, assets, only) {
			for (const zone of only ? [only] : ZONES) {
				const texture = textures[zone];
				const canvas = texture.image as HTMLCanvasElement;
				const ctx = canvas.getContext("2d");
				if (!ctx) continue;
				drawZone(ctx, design.zones[zone], zoneSize(garment, zone), assets, colorById(design.color).hex);
				texture.needsUpdate = true;
			}
		},
		dispose() {
			for (const zone of ZONES) textures[zone].dispose();
		},
	};
}
