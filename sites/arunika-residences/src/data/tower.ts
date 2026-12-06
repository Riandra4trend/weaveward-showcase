/**
 * Floor positions measured on the hero photo (src/assets/photos/tower-dusk.jpg,
 * 2000 x 2667 px). Each value is the slab line at the centre of the facade,
 * read from the balcony slab bands; the facade curves away from the camera,
 * so every line sags towards the tower edges by a little less on lower floors.
 */

export const PHOTO = { width: 2000, height: 2667 } as const;

/** The part of the photo the floor picker shows: the tower with a little sky. */
export const CROP = { x: 440, y: 600, w: 1150, h: 1700 } as const;

/** Left and right edges of the facade, and the axis the floor lines curve around. */
export const FACADE = { left: 640, right: 1385, axis: 1040 } as const;

/** Slab lines from the roof of level 26 down to the floor of level 5. */
export const SLAB_LINES = [
	715, 828, 940, 1013, 1073, 1133, 1193, 1253, 1313, 1374, 1435, 1496, 1557, 1619, 1681, 1743, 1805, 1868, 1932, 1995, 2071, 2142, 2211,
] as const;

const TOP_LINE = SLAB_LINES[0];
const BOTTOM_LINE = SLAB_LINES[SLAB_LINES.length - 1];

/** How far a slab line drops at the facade edges, larger near the roof. */
function sag(y: number): number {
	const t = (y - TOP_LINE) / (BOTTOM_LINE - TOP_LINE);
	return 42 * (1 - t) + 8 * t;
}

/** The y position of a slab line at a given x on the photo. */
export function slabY(lineY: number, x: number): number {
	const half = Math.max(FACADE.axis - FACADE.left, FACADE.right - FACADE.axis);
	const u = (x - FACADE.axis) / half;
	return lineY + sag(lineY) * u * u;
}

/** Floor number for the band between SLAB_LINES[index] and SLAB_LINES[index + 1]. */
export function floorAtIndex(index: number): number {
	return 26 - index;
}

const STEPS = 16;

/** SVG path data for one floor band, following both curved slab lines. */
export function floorBandPath(floor: number): string {
	const index = 26 - floor;
	const top = SLAB_LINES[index];
	const bottom = SLAB_LINES[index + 1];
	const points: string[] = [];
	for (let step = 0; step <= STEPS; step += 1) {
		const x = FACADE.left + ((FACADE.right - FACADE.left) * step) / STEPS;
		points.push(`${x.toFixed(1)} ${slabY(top, x).toFixed(1)}`);
	}
	for (let step = STEPS; step >= 0; step -= 1) {
		const x = FACADE.left + ((FACADE.right - FACADE.left) * step) / STEPS;
		points.push(`${x.toFixed(1)} ${slabY(bottom, x).toFixed(1)}`);
	}
	return `M${points.join("L")}Z`;
}

/** Path data for a single slab line, used for the band's top and bottom rules. */
export function slabPath(lineY: number): string {
	const points: string[] = [];
	for (let step = 0; step <= STEPS; step += 1) {
		const x = FACADE.left + ((FACADE.right - FACADE.left) * step) / STEPS;
		points.push(`${x.toFixed(1)} ${slabY(lineY, x).toFixed(1)}`);
	}
	return `M${points.join("L")}`;
}
