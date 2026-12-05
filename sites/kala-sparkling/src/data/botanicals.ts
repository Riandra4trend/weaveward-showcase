/**
 * Original botanical illustrations, one per flavour, as SVG path data in a 200 x 200 box.
 * The same shapes render as inline SVG in the pages and as Path2D on the can label canvas.
 */
export interface Shape {
	d: string;
	fill?: string;
	stroke?: string;
	width?: number;
	opacity?: number;
}

type Point = [number, number];

const r1 = (value: number) => Math.round(value * 10) / 10;
const pt = ([x, y]: Point) => `${r1(x)} ${r1(y)}`;
const polar = (cx: number, cy: number, radius: number, deg: number): Point => {
	const rad = (deg * Math.PI) / 180;
	return [cx + Math.cos(rad) * radius, cy + Math.sin(rad) * radius];
};

function circle(cx: number, cy: number, radius: number): string {
	return `M${r1(cx - radius)} ${r1(cy)}a${r1(radius)} ${r1(radius)} 0 1 0 ${r1(radius * 2)} 0a${r1(radius)} ${r1(radius)} 0 1 0 ${r1(-radius * 2)} 0Z`;
}

function ellipse(cx: number, cy: number, rx: number, ry: number, rotation = 0): string {
	const a = polar(cx, cy, rx, rotation);
	const b = polar(cx, cy, rx, rotation + 180);
	return `M${pt(a)}A${r1(rx)} ${r1(ry)} ${rotation} 1 0 ${pt(b)}A${r1(rx)} ${r1(ry)} ${rotation} 1 0 ${pt(a)}Z`;
}

/** A pointed leaf from a base point along an angle. */
function leaf(base: Point, length: number, width: number, deg: number): string {
	const tip = polar(base[0], base[1], length, deg);
	const mid = polar(base[0], base[1], length * 0.5, deg);
	const left = polar(mid[0], mid[1], width, deg - 90);
	const right = polar(mid[0], mid[1], width, deg + 90);
	return `M${pt(base)}Q${pt(left)} ${pt(tip)}Q${pt(right)} ${pt(base)}Z`;
}

function midrib(base: Point, length: number, deg: number): string {
	return `M${pt(base)}L${pt(polar(base[0], base[1], length * 0.9, deg))}`;
}

/** A rounded petal from a centre point along an angle. */
function petal(cx: number, cy: number, length: number, width: number, deg: number): string {
	const c: Point = [cx, cy];
	const along = (dist: number, side: number): Point => {
		const p = polar(cx, cy, dist, deg);
		return polar(p[0], p[1], side, deg + 90);
	};
	return `M${pt(c)}C${pt(along(length * 0.35, width))} ${pt(along(length * 1.08, width * 0.85))} ${pt(along(length, 0))}C${pt(
		along(length * 1.08, -width * 0.85),
	)} ${pt(along(length * 0.35, -width))} ${pt(c)}Z`;
}

/** One citrus segment between two radii and two angles. */
function wedge(cx: number, cy: number, inner: number, outer: number, from: number, to: number): string {
	const gap = 3.2;
	const a = polar(cx, cy, inner, from + gap * 1.6);
	const b = polar(cx, cy, outer, from + gap);
	const c = polar(cx, cy, outer, to - gap);
	const d = polar(cx, cy, inner, to - gap * 1.6);
	return `M${pt(a)}L${pt(b)}A${r1(outer)} ${r1(outer)} 0 0 1 ${pt(c)}L${pt(d)}Z`;
}

function bubbles(ink: string, spots: [number, number, number][]): Shape[] {
	return spots.map(([x, y, r]) => ({ d: circle(x, y, r), stroke: ink, width: 2.2 }));
}

function jaheLemon(): Shape[] {
	const ink = "#2A1C00";
	const shapes: Shape[] = [
		{ d: leaf([112, 70], 78, 17, -150), fill: "#2F6B2A", stroke: ink, width: 2.6 },
		{ d: midrib([112, 70], 78, -150), stroke: "#7DBA4F", width: 1.8 },
		{ d: leaf([128, 62], 70, 15, -62), fill: "#3F8236", stroke: ink, width: 2.6 },
		{ d: midrib([128, 62], 70, -62), stroke: "#8BC85C", width: 1.8 },
		{ d: circle(122, 86, 54), fill: "#FFDF4D", stroke: ink, width: 3 },
		{ d: circle(122, 86, 47), fill: "#FFF7D6" },
	];
	for (let i = 0; i < 10; i += 1) shapes.push({ d: wedge(122, 86, 7, 43, i * 36, (i + 1) * 36), fill: "#FFD23A" });
	shapes.push({ d: circle(122, 86, 4), fill: "#FFF7D6", stroke: ink, width: 1.5 });
	shapes.push({
		d: "M22 160C18 142 34 132 48 138C52 122 70 114 80 126C88 114 108 116 108 132C122 130 132 142 124 156C132 166 122 182 108 176C96 188 76 186 72 174C58 184 38 182 36 170C26 174 20 168 22 160Z",
		fill: "#E9B46A",
		stroke: ink,
		width: 3,
	});
	shapes.push({ d: "M48 150q7-5 14 0M78 140q6-6 13-1M92 164q7-4 13 1M60 168q5-4 11 0", stroke: "#9C6B2C", width: 2.2 });
	shapes.push({ d: circle(106, 150, 15), fill: "#F6D58F", stroke: ink, width: 2.6 });
	shapes.push({ d: "M100 146q6 6 12 0M99 155q7-4 14 1", stroke: "#C89A4E", width: 1.6 });
	return [...shapes, ...bubbles(ink, [[170, 150, 7], [182, 128, 4.5], [160, 176, 4], [36, 58, 5], [52, 38, 3.5]])];
}

function markisa(): Shape[] {
	const ink = "#2B1200";
	const shapes: Shape[] = [
		{ d: leaf([150, 40], 62, 16, 200), fill: "#2F6B2A", stroke: ink, width: 2.6 },
		{ d: midrib([150, 40], 62, 200), stroke: "#7DBA4F", width: 1.8 },
		{ d: "M150 40C168 30 178 44 170 54C164 62 152 56 158 48", stroke: "#3F8236", width: 2.6 },
		{ d: circle(134, 72, 44), fill: "#5B2A63", stroke: ink, width: 3 },
		{ d: ellipse(118, 56, 13, 7, -35), fill: "#8E5196" },
		{ d: circle(150, 90, 3), fill: "#8E5196" },
		{ d: circle(160, 70, 2.5), fill: "#8E5196" },
		{ d: ellipse(84, 128, 62, 56, -8), fill: "#5B2A63", stroke: ink, width: 3 },
		{ d: ellipse(84, 128, 55, 49, -8), fill: "#FFF1DC" },
		{ d: ellipse(84, 128, 47, 41, -8), fill: "#FFB12B" },
	];
	const seeds: Point[] = [];
	for (let ring = 0; ring < 2; ring += 1) {
		const count = ring === 0 ? 11 : 5;
		const radius = ring === 0 ? 30 : 13;
		for (let i = 0; i < count; i += 1) {
			const deg = (360 / count) * i + ring * 20;
			const p = polar(84, 128, radius, deg);
			seeds.push([p[0], p[1] * 0.92 + 10]);
		}
	}
	for (const [x, y] of seeds) {
		shapes.push({ d: circle(x, y, 6.2), fill: "#FF8A1F", opacity: 0.9 });
		shapes.push({ d: circle(x, y, 2.6), fill: ink });
	}
	return [...shapes, ...bubbles(ink, [[176, 132, 6], [186, 160, 4], [164, 186, 4.5], [30, 52, 5]])];
}

function rosella(): Shape[] {
	const ink = "#3A0019";
	const shapes: Shape[] = [
		{ d: "M134 194C132 176 132 166 136 150", stroke: "#2F6B2A", width: 4 },
		{ d: leaf([136, 180], 50, 13, -20), fill: "#2F6B2A", stroke: ink, width: 2.4 },
		{ d: midrib([136, 180], 50, -20), stroke: "#7DBA4F", width: 1.6 },
	];
	for (let i = 0; i < 5; i += 1) {
		const deg = -90 + (i - 2) * 22;
		shapes.push({ d: leaf([136, 156], 58, 11, deg), fill: i % 2 ? "#A30F3E" : "#C21A4E", stroke: ink, width: 2.4 });
	}
	shapes.push({ d: ellipse(136, 150, 18, 8), fill: "#8A0C33", stroke: ink, width: 2.4 });
	for (let i = 0; i < 5; i += 1) {
		shapes.push({ d: petal(68, 72, 46, 26, i * 72 - 90), fill: i % 2 ? "#FFC2DA" : "#FFB0CF", stroke: ink, width: 2.6 });
	}
	for (let i = 0; i < 5; i += 1) {
		const a = polar(68, 72, 10, i * 72 - 90);
		const b = polar(68, 72, 28, i * 72 - 90);
		shapes.push({ d: `M${pt(a)}L${pt(b)}`, stroke: "#C2185B", width: 2, opacity: 0.6 });
	}
	shapes.push({ d: circle(68, 72, 13), fill: "#7A0A3A", stroke: ink, width: 2.4 });
	shapes.push({ d: "M68 72L92 50", stroke: "#F4D35E", width: 3 });
	shapes.push({ d: circle(92, 50, 4.5), fill: "#FFD24A", stroke: ink, width: 1.6 });
	shapes.push({ d: circle(86, 56, 2.5), fill: "#FFD24A" });
	shapes.push({ d: circle(80, 61, 2.5), fill: "#FFD24A" });
	return [...shapes, ...bubbles(ink, [[176, 70, 6], [184, 96, 4], [26, 150, 5], [44, 176, 3.5], [168, 30, 4]])];
}

function seraiPandan(): Shape[] {
	const ink = "#04200F";
	const shapes: Shape[] = [];
	const pandan: [number, number, number][] = [
		[-128, 150, 13],
		[-108, 172, 14],
		[-90, 160, 13],
		[-72, 168, 14],
		[-54, 140, 12],
	];
	for (const [deg, length, width] of pandan) {
		shapes.push({ d: leaf([100, 192], length, width, deg), fill: "#2E8B47", stroke: ink, width: 2.6 });
		shapes.push({ d: midrib([100, 192], length, deg), stroke: "#7ED28F", width: 1.6 });
	}
	const grass: [number, number, number, number][] = [
		[64, -100, 150, 6],
		[70, -86, 166, 6],
		[58, -114, 120, 5],
	];
	for (const [x, deg, length, width] of grass) {
		shapes.push({ d: leaf([x, 176], length, width, deg), fill: "#C9DE68", stroke: ink, width: 2.2 });
	}
	shapes.push({ d: "M50 196L52 160C54 150 74 150 76 160L78 196Z", fill: "#EEF2CF", stroke: ink, width: 2.6 });
	shapes.push({ d: "M53 176L77 176", stroke: "#B07AA0", width: 5 });
	shapes.push({ d: "M54 186L76 186", stroke: "#C99BBA", width: 3 });
	shapes.push({ d: leaf([150, 120], 40, 14, -40), fill: "#1F6B36", stroke: ink, width: 2.4 });
	shapes.push({ d: leaf([150, 120], 34, 12, 30), fill: "#2E8B47", stroke: ink, width: 2.4 });
	shapes.push({ d: midrib([150, 120], 40, -40), stroke: "#7ED28F", width: 1.4 });
	return [...shapes, ...bubbles(ink, [[170, 62, 6], [182, 88, 4], [24, 70, 5], [36, 44, 3.5], [184, 160, 4.5]])];
}

export const ILLUSTRATIONS = {
	"jahe-lemon": jaheLemon(),
	markisa: markisa(),
	rosella: rosella(),
	"serai-pandan": seraiPandan(),
} as const satisfies Record<string, Shape[]>;
