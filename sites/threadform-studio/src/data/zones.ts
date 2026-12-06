/**
 * Print zones per garment, read from garment-spec.json (the same file the Blender pattern builder
 * uses), so the 2D placement map, the price and the cloth-space prints always agree. Centimetres.
 */
import spec from "./garment-spec.json";

export type GarmentId = "tee" | "boxy" | "longsleeve" | "hoodie";
export type ZoneId = "front" | "back" | "sleeve";

export interface ZoneSize {
	width: number;
	height: number;
}

interface PanelZone extends ZoneSize {
	/** Centre of the zone above the hem. */
	y: number;
}

interface SleeveZone extends ZoneSize {
	/** Centre of the zone down the sleeve, as a share of the sleeve length. */
	along: number;
}

export interface GarmentPattern {
	label: string;
	length: number;
	sleeveLength: number;
	zones: { front: PanelZone; back: PanelZone; sleeve: SleeveZone };
}

export const PATTERNS = spec.garments as Record<GarmentId, GarmentPattern>;

export function zoneSize(garment: GarmentId, zone: ZoneId): ZoneSize {
	const { width, height } = PATTERNS[garment].zones[zone];
	return { width, height };
}
