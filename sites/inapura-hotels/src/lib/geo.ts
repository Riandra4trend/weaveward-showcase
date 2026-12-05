/**
 * Simplified geography for Inapura's own SVG map: hand-traced coastlines of
 * Java, Madura, Bali, Lombok, Sumbawa and western Flores, the main roads around
 * each destination, volcanoes and place labels. Coordinates are [lng, lat].
 * One equirectangular projection serves every zoom level, so pins, coasts and
 * labels always line up.
 */

export type LngLat = readonly [number, number];

/** Map units per degree; x is scaled by cos(7.5 degrees) to keep shapes true near the equator. */
const UNITS = 1000;
const COS = Math.cos((7.5 * Math.PI) / 180);
const ORIGIN_LNG = 105;
const ORIGIN_LAT = -5.5;

export function project(lng: number, lat: number): { x: number; y: number } {
	return { x: (lng - ORIGIN_LNG) * UNITS * COS, y: (ORIGIN_LAT - lat) * UNITS };
}

/** The whole map, in map units. */
export const WORLD = { x: -60, y: -120, width: (122 - ORIGIN_LNG) * UNITS * COS + 120, height: 4200 };

export const LAND: Record<string, LngLat[]> = {
	java: [
		[105.22, -6.78], [105.45, -6.62], [105.62, -6.4], [105.83, -6.25], [105.88, -6.05], [106.0, -5.93], [106.15, -6.0], [106.35, -6.02],
		[106.55, -6.03], [106.68, -6.07], [106.73, -6.095], [106.78, -6.1], [106.8, -6.112], [106.83, -6.118], [106.855, -6.12], [106.875, -6.105],
		[106.9, -6.1], [106.94, -6.09], [107.0, -6.03], [107.05, -5.94], [107.15, -5.96], [107.35, -6.05], [107.6, -6.15], [107.85, -6.2],
		[108.1, -6.25], [108.32, -6.25], [108.4, -6.4], [108.55, -6.7], [108.75, -6.8], [109.15, -6.85], [109.6, -6.86], [110.1, -6.9],
		[110.42, -6.95], [110.6, -6.8], [110.7, -6.55], [110.9, -6.4], [111.1, -6.55], [111.35, -6.7], [111.7, -6.75], [112.05, -6.88],
		[112.4, -6.88], [112.55, -6.9], [112.65, -7.1], [112.71, -7.19], [112.75, -7.205], [112.8, -7.24], [112.83, -7.3], [112.84, -7.4],
		[112.82, -7.55], [112.9, -7.62], [113.2, -7.72], [113.6, -7.7], [113.95, -7.7], [114.25, -7.7], [114.45, -7.8], [114.38, -8.0],
		[114.36, -8.3], [114.42, -8.55], [114.55, -8.72], [114.3, -8.62], [113.95, -8.55], [113.6, -8.45], [113.25, -8.35], [112.9, -8.4],
		[112.6, -8.42], [112.2, -8.35], [111.7, -8.3], [111.2, -8.25], [110.7, -8.15], [110.3, -8.02], [110.0, -7.9], [109.6, -7.78],
		[109.2, -7.72], [108.8, -7.75], [108.6, -7.7], [108.2, -7.75], [107.8, -7.7], [107.4, -7.5], [106.9, -7.4], [106.45, -7.05],
		[106.35, -6.95], [105.95, -6.85], [105.55, -6.85],
	],
	madura: [
		[112.7, -7.05], [112.72, -6.9], [113.0, -6.88], [113.4, -6.88], [113.8, -6.9], [114.1, -6.95], [114.1, -7.1], [113.8, -7.15],
		[113.4, -7.22], [113.0, -7.22], [112.8, -7.15],
	],
	bali: [
		[114.43, -8.1], [114.6, -8.12], [114.85, -8.18], [115.03, -8.16], [115.1, -8.1], [115.35, -8.1], [115.55, -8.2], [115.71, -8.37],
		[115.6, -8.48], [115.45, -8.55], [115.38, -8.58], [115.33, -8.62], [115.29, -8.66], [115.265, -8.7], [115.25, -8.735], [115.225, -8.76],
		[115.235, -8.785], [115.236, -8.81], [115.2, -8.838], [115.15, -8.852], [115.09, -8.843], [115.1, -8.81], [115.14, -8.79], [115.16, -8.77],
		[115.16, -8.745], [115.166, -8.72], [115.153, -8.693], [115.135, -8.665], [115.11, -8.645], [115.087, -8.625], [115.0, -8.55], [114.95, -8.5],
		[114.8, -8.42], [114.6, -8.38], [114.47, -8.25],
	],
	penida: [[115.45, -8.68], [115.6, -8.67], [115.63, -8.75], [115.55, -8.82], [115.46, -8.78]],
	lombok: [
		[116.08, -8.4], [116.25, -8.28], [116.45, -8.22], [116.65, -8.3], [116.72, -8.5], [116.62, -8.75], [116.55, -8.88], [116.38, -8.925],
		[116.3, -8.912], [116.25, -8.902], [116.15, -8.88], [116.0, -8.87], [115.85, -8.8], [115.82, -8.73], [115.95, -8.72], [116.06, -8.74],
		[116.07, -8.62], [116.07, -8.57], [116.052, -8.52], [116.04, -8.49], [116.05, -8.45],
	],
	sumbawa: [
		[116.85, -8.5], [116.95, -8.35], [117.3, -8.4], [117.7, -8.35], [117.95, -8.1], [118.3, -8.05], [118.7, -8.2], [119.05, -8.25],
		[119.15, -8.55], [118.95, -8.8], [118.6, -8.75], [118.2, -8.85], [117.8, -9.05], [117.4, -9.0], [117.0, -8.95], [116.8, -8.8],
	],
	komodo: [[119.38, -8.5], [119.52, -8.47], [119.56, -8.6], [119.48, -8.75], [119.37, -8.7], [119.34, -8.6]],
	rinca: [[119.63, -8.6], [119.76, -8.62], [119.77, -8.76], [119.64, -8.8], [119.6, -8.7]],
	flores: [
		[119.95, -8.35], [119.905, -8.4], [119.882, -8.44], [119.872, -8.465], [119.874, -8.49], [119.878, -8.51], [119.862, -8.54], [119.842, -8.57],
		[119.82, -8.62], [119.8, -8.7], [119.85, -8.8], [120.0, -8.85], [120.4, -8.85], [120.8, -8.85], [121.3, -8.9], [121.3, -8.6],
		[120.8, -8.4], [120.4, -8.3], [120.1, -8.3],
	],
};

/** Small islands drawn as circles: [lng, lat, radius in degrees]. */
export const ISLETS: readonly [number, number, number][] = [
	[116.04, -8.352, 0.014],
	[116.058, -8.35, 0.01],
	[116.08, -8.36, 0.011],
	[119.58, -8.66, 0.022],
	[119.835, -8.475, 0.006],
	[119.77, -8.49, 0.01],
	[119.8, -8.42, 0.014],
	[115.44, -8.67, 0.012],
];

export const ROADS: readonly LngLat[][] = [
	// Bali: Ubud to Denpasar, the bypass to Nusa Dua, Canggu shortcut, Bali Mandara toll road
	[[115.262, -8.507], [115.255, -8.55], [115.24, -8.6], [115.22, -8.65]],
	[[115.22, -8.65], [115.19, -8.69], [115.172, -8.73], [115.175, -8.76], [115.2, -8.78], [115.225, -8.8]],
	[[115.122, -8.645], [115.15, -8.67], [115.17, -8.69], [115.2, -8.665], [115.22, -8.65]],
	[[115.262, -8.69], [115.245, -8.72], [115.225, -8.745], [115.205, -8.77]],
	[[115.172, -8.79], [115.13, -8.81], [115.1, -8.83]],
	// Jakarta: Thamrin, Sudirman, Kemang and the inner ring road
	[[106.823, -6.17], [106.823, -6.2], [106.812, -6.225], [106.8, -6.245]],
	[[106.81, -6.245], [106.813, -6.27]],
	[[106.74, -6.12], [106.77, -6.17], [106.79, -6.21], [106.83, -6.245], [106.87, -6.23], [106.88, -6.18], [106.86, -6.14], [106.8, -6.13]],
	// Yogyakarta: Malioboro to Prawirotaman, ring road, road to Borobudur
	[[110.367, -7.783], [110.366, -7.8], [110.37, -7.818]],
	[[110.3, -7.76], [110.37, -7.75], [110.43, -7.77], [110.42, -7.83], [110.36, -7.84], [110.3, -7.8], [110.3, -7.76]],
	[[110.36, -7.76], [110.3, -7.7], [110.24, -7.64], [110.205, -7.61]],
	// Bandung: Dago to Lembang, toll road west
	[[107.619, -6.9], [107.618, -6.87], [107.62, -6.84], [107.618, -6.812]],
	[[107.619, -6.9], [107.55, -6.91], [107.45, -6.88]],
	// Surabaya: Tunjungan to Darmo
	[[112.738, -7.245], [112.74, -7.262], [112.737, -7.29], [112.732, -7.31]],
	// Malang: Malang to Batu
	[[112.63, -7.98], [112.6, -7.94], [112.56, -7.9], [112.527, -7.871]],
	// Lombok: Senggigi coast road, Mataram to the airport and Kuta
	[[116.045, -8.492], [116.06, -8.54], [116.08, -8.58], [116.12, -8.59]],
	[[116.12, -8.59], [116.2, -8.68], [116.276, -8.757], [116.28, -8.85], [116.29, -8.895]],
	// Labuan Bajo: harbour, Waecicu and the airport
	[[119.877, -8.47], [119.879, -8.497], [119.886, -8.51], [119.89, -8.486]],
];

export const VOLCANOES: readonly { name: string; lng: number; lat: number }[] = [
	{ name: "Mount Agung", lng: 115.508, lat: -8.343 },
	{ name: "Mount Batur", lng: 115.375, lat: -8.242 },
	{ name: "Mount Rinjani", lng: 116.457, lat: -8.411 },
	{ name: "Mount Merapi", lng: 110.446, lat: -7.541 },
	{ name: "Mount Bromo", lng: 112.953, lat: -7.942 },
	{ name: "Tangkuban Perahu", lng: 107.6, lat: -6.76 },
];

/** Place labels: `detail` 0 shows on the archipelago view, 1 from destination scale, 2 from neighbourhood scale. */
export const LABELS: readonly { name: string; lng: number; lat: number; detail: 0 | 1 | 2; kind: "region" | "area" | "sea" }[] = [
	{ name: "Java Sea", lng: 109.6, lat: -6.1, detail: 0, kind: "sea" },
	{ name: "Indian Ocean", lng: 110.6, lat: -8.75, detail: 0, kind: "sea" },
	{ name: "Flores Sea", lng: 119.0, lat: -7.7, detail: 0, kind: "sea" },
	{ name: "Jakarta", lng: 106.84, lat: -6.32, detail: 0, kind: "region" },
	{ name: "Bandung", lng: 107.62, lat: -7.0, detail: 0, kind: "region" },
	{ name: "Yogyakarta", lng: 110.37, lat: -7.92, detail: 0, kind: "region" },
	{ name: "Surabaya", lng: 112.74, lat: -7.36, detail: 0, kind: "region" },
	{ name: "Malang", lng: 112.63, lat: -8.08, detail: 0, kind: "region" },
	{ name: "Bali", lng: 115.15, lat: -8.33, detail: 0, kind: "region" },
	{ name: "Lombok", lng: 116.35, lat: -8.6, detail: 0, kind: "region" },
	{ name: "Labuan Bajo", lng: 120.05, lat: -8.6, detail: 0, kind: "region" },
	{ name: "Ubud", lng: 115.263, lat: -8.52, detail: 1, kind: "area" },
	{ name: "Seminyak", lng: 115.175, lat: -8.69, detail: 1, kind: "area" },
	{ name: "Canggu", lng: 115.14, lat: -8.638, detail: 1, kind: "area" },
	{ name: "Kuta", lng: 115.18, lat: -8.72, detail: 2, kind: "area" },
	{ name: "Denpasar", lng: 115.22, lat: -8.64, detail: 1, kind: "area" },
	{ name: "Sanur", lng: 115.255, lat: -8.69, detail: 2, kind: "area" },
	{ name: "Jimbaran", lng: 115.175, lat: -8.778, detail: 2, kind: "area" },
	{ name: "Nusa Dua", lng: 115.215, lat: -8.81, detail: 1, kind: "area" },
	{ name: "Uluwatu", lng: 115.115, lat: -8.835, detail: 1, kind: "area" },
	{ name: "Menteng", lng: 106.836, lat: -6.192, detail: 2, kind: "area" },
	{ name: "SCBD", lng: 106.8, lat: -6.228, detail: 2, kind: "area" },
	{ name: "Kemang", lng: 106.822, lat: -6.268, detail: 2, kind: "area" },
	{ name: "Kota Tua", lng: 106.813, lat: -6.137, detail: 2, kind: "area" },
	{ name: "Malioboro", lng: 110.355, lat: -7.79, detail: 2, kind: "area" },
	{ name: "Prawirotaman", lng: 110.38, lat: -7.823, detail: 2, kind: "area" },
	{ name: "Borobudur", lng: 110.204, lat: -7.6, detail: 1, kind: "area" },
	{ name: "Dago", lng: 107.632, lat: -6.87, detail: 2, kind: "area" },
	{ name: "Lembang", lng: 107.632, lat: -6.81, detail: 2, kind: "area" },
	{ name: "Tunjungan", lng: 112.75, lat: -7.258, detail: 2, kind: "area" },
	{ name: "Darmo", lng: 112.746, lat: -7.29, detail: 2, kind: "area" },
	{ name: "Batu", lng: 112.515, lat: -7.86, detail: 1, kind: "area" },
	{ name: "Senggigi", lng: 116.06, lat: -8.49, detail: 1, kind: "area" },
	{ name: "Gili Trawangan", lng: 116.04, lat: -8.335, detail: 1, kind: "area" },
	{ name: "Mataram", lng: 116.11, lat: -8.585, detail: 1, kind: "area" },
	{ name: "Kuta Mandalika", lng: 116.29, lat: -8.88, detail: 1, kind: "area" },
	{ name: "Waecicu", lng: 119.888, lat: -8.465, detail: 2, kind: "area" },
	{ name: "Komodo", lng: 119.45, lat: -8.6, detail: 1, kind: "area" },
	{ name: "Rinca", lng: 119.69, lat: -8.7, detail: 1, kind: "area" },
];

/** Closed, smoothed SVG path through the points (Catmull-Rom converted to cubic Bezier). */
export function smoothPath(points: readonly LngLat[], closed = true): string {
	const p = points.map(([lng, lat]) => project(lng, lat));
	const n = p.length;
	if (n < 3) return "";
	const at = (i: number) => (closed ? p[(i + n) % n]! : p[Math.max(0, Math.min(n - 1, i))]!);
	const r = (v: number) => Math.round(v * 10) / 10;
	let d = `M${r(p[0]!.x)} ${r(p[0]!.y)}`;
	const segments = closed ? n : n - 1;
	for (let i = 0; i < segments; i += 1) {
		const p0 = at(i - 1);
		const p1 = at(i);
		const p2 = at(i + 1);
		const p3 = at(i + 2);
		const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
		const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
		d += `C${r(c1.x)} ${r(c1.y)} ${r(c2.x)} ${r(c2.y)} ${r(p2.x)} ${r(p2.y)}`;
	}
	return closed ? `${d}Z` : d;
}

export function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
	const rad = Math.PI / 180;
	const dLat = (b.lat - a.lat) * rad;
	const dLng = (b.lng - a.lng) * rad;
	const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
	return 6371 * 2 * Math.asin(Math.sqrt(h));
}
