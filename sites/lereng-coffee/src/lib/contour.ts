/**
 * Procedural topographic contour lines: each "hill" is a set of concentric,
 * noisy rings, smoothed into closed curves. Seeded, so every build draws the
 * same slopes.
 */

function mulberry32(seed: number) {
	let state = seed >>> 0;
	return () => {
		state = (state + 0x6d2b79f5) >>> 0;
		let t = state;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

function closedCurve(points: [number, number][]): string {
	const n = points.length;
	const at = (i: number) => points[(i + n) % n]!;
	let d = `M${at(0)[0].toFixed(1)},${at(0)[1].toFixed(1)}`;
	for (let i = 0; i < n; i += 1) {
		const p0 = at(i - 1);
		const p1 = at(i);
		const p2 = at(i + 1);
		const p3 = at(i + 2);
		d += `C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)},${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)},${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
	}
	return `${d}Z`;
}

export interface ContourOptions {
	width: number;
	height: number;
	seed?: number;
	/** Hill centres as fractions of width and height. */
	hills?: { x: number; y: number; rings?: number; step?: number }[];
	rings?: number;
	step?: number;
}

export function contourPaths(options: ContourOptions): string[] {
	const { width, height, seed = 7, rings = 14, step = 26 } = options;
	const random = mulberry32(seed);
	const hills = options.hills ?? [
		{ x: 0.22, y: 0.35 },
		{ x: 0.78, y: 0.7 },
	];
	const paths: string[] = [];
	const samples = 72;
	for (const hill of hills) {
		const cx = hill.x * width;
		const cy = hill.y * height;
		const harmonics = Array.from({ length: 4 }, (_, index) => ({
			k: index + 2,
			amp: (0.05 + random() * 0.09) / (index + 1),
			phase: random() * Math.PI * 2,
		}));
		const stretch = 0.75 + random() * 0.5;
		const ringCount = hill.rings ?? rings;
		const ringStep = hill.step ?? step;
		for (let ring = 1; ring <= ringCount; ring += 1) {
			const radius = ring * ringStep + random() * 4;
			// Rings drift a little with height, the way real contour lines lean downhill.
			const drift = ring * 2.2;
			const points: [number, number][] = [];
			for (let s = 0; s < samples; s += 1) {
				const theta = (s / samples) * Math.PI * 2;
				let noise = 1;
				for (const h of harmonics) noise += h.amp * Math.sin(h.k * theta + h.phase + ring * 0.08);
				const r = radius * noise;
				points.push([cx + Math.cos(theta) * r * stretch + drift, cy + Math.sin(theta) * r]);
			}
			paths.push(closedCurve(points));
		}
	}
	return paths;
}
