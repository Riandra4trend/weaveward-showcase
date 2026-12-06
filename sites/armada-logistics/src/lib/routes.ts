/**
 * Route geometry for the archipelago map: sea lanes follow hand-placed
 * waypoints through straits and seas, air routes arc between airports and
 * road routes run along Java's north coast. Everything is projected with the
 * same equirectangular projection as the dot map.
 */
import { HUB_BY_CODE } from "../data/hubs";
import { findLane } from "../data/network";
import { project } from "../data/map-dots";
import type { HubCode } from "../data/types";

export type LonLat = [number, number];
export type Point = { x: number; y: number };

/** Sea waypoints between hub pairs with a direct sailing, from the first hub to the second (excluding the hubs). */
const SEA_WAYPOINTS: Record<string, LonLat[]> = {
	"JKT-SUB": [
		[107.6, -5.6],
		[110.5, -5.8],
		[112.4, -6.6],
	],
	"JKT-MKS": [
		[108.6, -5.3],
		[113.5, -5.25],
		[117.4, -5.6],
	],
	"JKT-MDN": [
		[106.5, -4.8],
		[105.85, -2.6],
		[104.7, 0.2],
		[103.9, 1.25],
		[101.6, 2.45],
		[99.6, 3.6],
	],
	"JKT-BPN": [
		[109.2, -5.2],
		[113.6, -4.75],
		[116.4, -4.35],
		[117.55, -2.9],
		[117.25, -1.65],
	],
	"JKT-DJJ": [
		[109.5, -5.3],
		[115.8, -5.7],
		[120.6, -6.3],
		[125.1, -5.2],
		[128.1, -3.95],
		[130.2, -2.45],
		[130.9, -0.75],
		[133.4, -0.35],
		[136.4, -0.4],
		[138.6, -1.45],
	],
	"SUB-MKS": [
		[113.6, -6.6],
		[116.4, -6.4],
		[118.6, -5.6],
	],
	"SUB-BPN": [
		[113.4, -6.4],
		[115.6, -5.1],
		[116.75, -4.25],
		[117.6, -2.9],
		[117.25, -1.65],
	],
	"SUB-DJJ": [
		[113.8, -6.6],
		[118.2, -6.4],
		[121.2, -6.3],
		[125.1, -5.2],
		[128.1, -3.95],
		[130.2, -2.45],
		[130.9, -0.75],
		[133.4, -0.35],
		[136.4, -0.4],
		[138.6, -1.45],
	],
	"MKS-BPN": [
		[118.9, -4.2],
		[118.2, -2.7],
		[117.3, -1.65],
	],
	"MKS-DJJ": [
		[120.6, -6.2],
		[125.1, -5.2],
		[128.1, -3.95],
		[130.2, -2.45],
		[130.9, -0.75],
		[133.4, -0.35],
		[136.4, -0.4],
		[138.6, -1.45],
	],
	"SUB-MDN": [
		[112.4, -6.6],
		[110.5, -5.8],
		[107.6, -5.3],
		[106.5, -4.7],
		[105.85, -2.6],
		[104.7, 0.2],
		[103.9, 1.25],
		[101.6, 2.45],
		[99.6, 3.6],
	],
};

export function hubLonLat(code: HubCode): LonLat {
	const item = HUB_BY_CODE[code];
	return [item.lon, item.lat];
}

/** Longitude and latitude points of the sailing between two hubs, transhipping where the lane has no direct sailing. */
export function seaRoute(from: HubCode, to: HubCode): LonLat[] {
	const direct = SEA_WAYPOINTS[`${from}-${to}`];
	if (direct) return [hubLonLat(from), ...direct, hubLonLat(to)];
	const reverse = SEA_WAYPOINTS[`${to}-${from}`];
	if (reverse) return [hubLonLat(from), ...[...reverse].reverse(), hubLonLat(to)];
	const via = findLane(from, to)?.via;
	if (via) return [...seaRoute(from, via), ...seaRoute(via, to).slice(1)];
	return [hubLonLat(from), hubLonLat(to)];
}

/** Java road waypoints (north coast toll road), west to east. */
const PANTURA: LonLat[] = [
	[106.82, -6.2],
	[107.15, -6.31],
	[107.6, -6.5],
	[108.55, -6.73],
	[109.67, -6.89],
	[110.42, -6.97],
	[111.4, -6.95],
	[112.75, -7.26],
	[113.9, -7.65],
	[114.37, -8.15],
];

/** A road route between two points along Java, joining the north coast road where it helps. */
export function roadRoute(a: LonLat, b: LonLat): LonLat[] {
	const [west, east] = a[0] <= b[0] ? [a, b] : [b, a];
	const middle = PANTURA.filter(([lon]) => lon > west[0] + 0.35 && lon < east[0] - 0.35);
	const points = [west, ...middle, east];
	return a[0] <= b[0] ? points : points.reverse();
}

const toPoints = (route: LonLat[]): Point[] => route.map(([lon, lat]) => project(lon, lat));

const fmt = (value: number) => Math.round(value * 10) / 10;

/** A smooth SVG path through the points (Catmull-Rom converted to cubic Béziers). */
export function smoothPath(route: LonLat[]): string {
	const points = toPoints(route);
	if (points.length < 2) return "";
	if (points.length === 2) return `M${fmt(points[0]!.x)} ${fmt(points[0]!.y)}L${fmt(points[1]!.x)} ${fmt(points[1]!.y)}`;
	let d = `M${fmt(points[0]!.x)} ${fmt(points[0]!.y)}`;
	for (let index = 0; index < points.length - 1; index += 1) {
		const p0 = points[Math.max(0, index - 1)]!;
		const p1 = points[index]!;
		const p2 = points[index + 1]!;
		const p3 = points[Math.min(points.length - 1, index + 2)]!;
		const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
		const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
		d += `C${fmt(c1.x)} ${fmt(c1.y)} ${fmt(c2.x)} ${fmt(c2.y)} ${fmt(p2.x)} ${fmt(p2.y)}`;
	}
	return d;
}

/** An arc for air routes, bowed to the north by a share of its length. */
export function arcPath(a: LonLat, b: LonLat, bow = 0.18): string {
	const p = project(a[0], a[1]);
	const q = project(b[0], b[1]);
	const mx = (p.x + q.x) / 2;
	const my = (p.y + q.y) / 2;
	const dx = q.x - p.x;
	const dy = q.y - p.y;
	const length = Math.hypot(dx, dy);
	const nx = dy / (length || 1);
	const ny = -dx / (length || 1);
	const sign = ny < 0 ? 1 : -1;
	const cx = mx + nx * length * bow * sign;
	const cy = my + ny * length * bow * sign;
	return `M${fmt(p.x)} ${fmt(p.y)}Q${fmt(cx)} ${fmt(cy)} ${fmt(q.x)} ${fmt(q.y)}`;
}

/** Hubs with a direct sailing, for drawing the network once without duplicates. */
export const DIRECT_SEA_LANES: [HubCode, HubCode][] = Object.keys(SEA_WAYPOINTS)
	.filter((key) => key !== "SUB-MDN")
	.map((key) => key.split("-") as [HubCode, HubCode]);
