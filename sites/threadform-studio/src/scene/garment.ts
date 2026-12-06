/**
 * Procedural garments in centimetres: a torso built from rings whose superellipse cross-section,
 * shoulder slope and scooped neckline are keyframed per garment, sleeves swept along a bending
 * centre line, rib collars, cuffs and hem bands, and for the hoodie a hood, kangaroo pocket and
 * drawstrings. Prints are DecalGeometry projections onto the body and the wearer's left sleeve.
 */
import {
	BufferGeometry,
	CanvasTexture,
	CatmullRomCurve3,
	Color,
	DoubleSide,
	Euler,
	Float32BufferAttribute,
	FrontSide,
	Group,
	Matrix4,
	Mesh,
	MeshPhysicalMaterial,
	MeshStandardMaterial,
	SphereGeometry,
	type Texture,
	TubeGeometry,
	Vector2,
	Vector3,
} from "three";
import { DecalGeometry } from "three/addons/geometries/DecalGeometry.js";
import { heatherMap, jerseyNormalMap, ribNormalMap } from "./fabric";

export type GarmentId = "tee" | "boxy" | "longsleeve" | "hoodie";
export type ZoneId = "front" | "back" | "sleeve";

/** Print areas in centimetres; the same numbers size the 2D placement map. */
export interface ZoneSize {
	width: number;
	height: number;
}

interface BodyKey {
	s: number;
	y: number;
	a: number;
	bf: number;
	bb: number;
	dipF: number;
	dipB: number;
	n: number;
}

interface SleeveSpec {
	length: number;
	/** Angles below horizontal at the root and at the opening, in degrees. */
	angle0: number;
	angle1: number;
	r0: number;
	d0: number;
	r1: number;
	d1: number;
	/** How far the root sits inside the body, so the armhole seam is hidden. */
	inset: number;
	cuff: number;
}

interface GarmentSpec {
	body: BodyKey[];
	sleeve: SleeveSpec;
	hemBand: number;
	collar: boolean;
	hood: boolean;
	zones: Record<ZoneId, ZoneSize & { y: number; along?: number }>;
}

const SPECS: Record<GarmentId, GarmentSpec> = {
	tee: {
		body: [
			{ s: 0, y: 0, a: 26.4, bf: 12.2, bb: 11.6, dipF: 0, dipB: 0, n: 2.5 },
			{ s: 0.33, y: 24, a: 25.8, bf: 12.2, bb: 11.8, dipF: 0, dipB: 0, n: 2.5 },
			{ s: 0.62, y: 47, a: 26.8, bf: 12.8, bb: 12, dipF: 0, dipB: 0, n: 2.45 },
			{ s: 0.78, y: 60, a: 24.6, bf: 11, bb: 10.4, dipF: 2.2, dipB: 0.3, n: 2.35 },
			{ s: 0.88, y: 67.6, a: 21.6, bf: 8.6, bb: 8, dipF: 6.6, dipB: 0.8, n: 2.2 },
			{ s: 0.95, y: 70.4, a: 14.6, bf: 7.4, bb: 6.9, dipF: 8, dipB: 1.3, n: 2.05 },
			{ s: 1, y: 72, a: 9.2, bf: 6.9, bb: 6.2, dipF: 8.6, dipB: 1.6, n: 2 },
		],
		sleeve: { length: 24, angle0: 32, angle1: 36, r0: 10.4, d0: 8.6, r1: 8.6, d1: 6.6, inset: 3, cuff: 0 },
		hemBand: 0,
		collar: true,
		hood: false,
		zones: { front: { width: 28, height: 34, y: 43 }, back: { width: 30, height: 40, y: 45 }, sleeve: { width: 9, height: 9, y: 0, along: 0.62 } },
	},
	boxy: {
		body: [
			{ s: 0, y: 0, a: 29.6, bf: 13.4, bb: 12.8, dipF: 0, dipB: 0, n: 2.7 },
			{ s: 0.36, y: 23, a: 29.6, bf: 13.4, bb: 13, dipF: 0, dipB: 0, n: 2.7 },
			{ s: 0.6, y: 40, a: 30, bf: 13.8, bb: 13, dipF: 0, dipB: 0, n: 2.65 },
			{ s: 0.78, y: 55.6, a: 29, bf: 11.6, bb: 11, dipF: 2.4, dipB: 0.3, n: 2.5 },
			{ s: 0.88, y: 62.4, a: 25, bf: 8.8, bb: 8.2, dipF: 6.4, dipB: 0.8, n: 2.3 },
			{ s: 0.95, y: 65, a: 16, bf: 7.6, bb: 7, dipF: 7.8, dipB: 1.3, n: 2.05 },
			{ s: 1, y: 66.4, a: 9.8, bf: 7.2, bb: 6.4, dipF: 8.2, dipB: 1.6, n: 2 },
		],
		sleeve: { length: 25, angle0: 38, angle1: 44, r0: 12.6, d0: 9.6, r1: 10.6, d1: 7.6, inset: 2.4, cuff: 0 },
		hemBand: 0,
		collar: true,
		hood: false,
		zones: { front: { width: 30, height: 34, y: 38 }, back: { width: 32, height: 40, y: 39 }, sleeve: { width: 9, height: 9, y: 0, along: 0.6 } },
	},
	longsleeve: {
		body: [
			{ s: 0, y: 0, a: 26, bf: 12, bb: 11.4, dipF: 0, dipB: 0, n: 2.45 },
			{ s: 0.33, y: 24, a: 25.4, bf: 12, bb: 11.6, dipF: 0, dipB: 0, n: 2.45 },
			{ s: 0.62, y: 47, a: 26.2, bf: 12.6, bb: 11.8, dipF: 0, dipB: 0, n: 2.4 },
			{ s: 0.78, y: 60, a: 24, bf: 10.8, bb: 10.2, dipF: 2.2, dipB: 0.3, n: 2.3 },
			{ s: 0.88, y: 67.6, a: 21.2, bf: 8.6, bb: 8, dipF: 6.6, dipB: 0.8, n: 2.2 },
			{ s: 0.95, y: 70.4, a: 14.4, bf: 7.4, bb: 6.9, dipF: 8, dipB: 1.3, n: 2.05 },
			{ s: 1, y: 72, a: 9, bf: 6.9, bb: 6.2, dipF: 8.4, dipB: 1.6, n: 2 },
		],
		sleeve: { length: 60, angle0: 44, angle1: 74, r0: 9.6, d0: 8, r1: 5.4, d1: 4.6, inset: 3, cuff: 7 },
		hemBand: 0,
		collar: true,
		hood: false,
		zones: { front: { width: 28, height: 34, y: 43 }, back: { width: 30, height: 40, y: 45 }, sleeve: { width: 8, height: 24, y: 0, along: 0.42 } },
	},
	hoodie: {
		body: [
			{ s: 0, y: 6, a: 28.4, bf: 13.6, bb: 13, dipF: 0, dipB: 0, n: 2.55 },
			{ s: 0.3, y: 26, a: 28, bf: 13.6, bb: 13.2, dipF: 0, dipB: 0, n: 2.55 },
			{ s: 0.58, y: 46, a: 28.6, bf: 14, bb: 13.2, dipF: 0, dipB: 0, n: 2.5 },
			{ s: 0.76, y: 59, a: 26.4, bf: 12, bb: 11.4, dipF: 2, dipB: 0.3, n: 2.4 },
			{ s: 0.88, y: 67, a: 23, bf: 9.6, bb: 9, dipF: 5.4, dipB: 0.8, n: 2.25 },
			{ s: 0.95, y: 69.6, a: 16, bf: 8.6, bb: 8.2, dipF: 6.4, dipB: 1.2, n: 2.1 },
			{ s: 1, y: 71, a: 11, bf: 8.2, bb: 7.6, dipF: 6.8, dipB: 1.4, n: 2 },
		],
		sleeve: { length: 60, angle0: 46, angle1: 74, r0: 11, d0: 9.4, r1: 6.4, d1: 5.4, inset: 3, cuff: 8 },
		hemBand: 6,
		collar: false,
		hood: true,
		zones: { front: { width: 28, height: 22, y: 47 }, back: { width: 32, height: 38, y: 40 }, sleeve: { width: 8, height: 24, y: 0, along: 0.42 } },
	},
};

export function zoneSize(garment: GarmentId, zone: ZoneId): ZoneSize {
	const { width, height } = SPECS[garment].zones[zone];
	return { width, height };
}

/* ---------- interpolation ---------- */

type Channel = Exclude<keyof BodyKey, "s">;
const CHANNELS: Channel[] = ["y", "a", "bf", "bb", "dipF", "dipB", "n"];

/** Monotone cubic (Fritsch and Carlson) interpolation of every body channel, so profiles never overshoot. */
function bodySampler(keys: BodyKey[]): (s: number) => Omit<BodyKey, "s"> {
	const xs = keys.map((key) => key.s);
	const tangents = new Map<Channel, number[]>();
	for (const channel of CHANNELS) {
		const ys = keys.map((key) => key[channel]);
		const deltas = xs.slice(0, -1).map((x, i) => ((ys[i + 1] ?? 0) - (ys[i] ?? 0)) / ((xs[i + 1] ?? 1) - x));
		const m = ys.map((_, i) => {
			if (i === 0) return deltas[0] ?? 0;
			if (i === ys.length - 1) return deltas[i - 1] ?? 0;
			const d0 = deltas[i - 1] ?? 0;
			const d1 = deltas[i] ?? 0;
			return d0 * d1 <= 0 ? 0 : (2 * d0 * d1) / (d0 + d1);
		});
		tangents.set(channel, m);
	}
	return (s: number) => {
		let i = 0;
		while (i < xs.length - 2 && s > (xs[i + 1] ?? 1)) i++;
		const x0 = xs[i] ?? 0;
		const x1 = xs[i + 1] ?? 1;
		const h = x1 - x0;
		const t = Math.min(1, Math.max(0, (s - x0) / h));
		const h00 = 2 * t ** 3 - 3 * t ** 2 + 1;
		const h10 = t ** 3 - 2 * t ** 2 + t;
		const h01 = -2 * t ** 3 + 3 * t ** 2;
		const h11 = t ** 3 - t ** 2;
		const out = {} as Omit<BodyKey, "s">;
		for (const channel of CHANNELS) {
			const m = tangents.get(channel) ?? [];
			const k0 = keys[i];
			const k1 = keys[i + 1];
			if (!k0 || !k1) continue;
			out[channel] = h00 * k0[channel] + h10 * h * (m[i] ?? 0) + h01 * k1[channel] + h11 * h * (m[i + 1] ?? 0);
		}
		return out;
	};
}

const sgnPow = (value: number, power: number) => Math.sign(value) * Math.abs(value) ** power;
const gauss = (x: number, centre: number, width: number) => Math.exp(-(((x - centre) / width) ** 2));

/* ---------- geometry ---------- */

/** Builds a quad grid from rows of points; closed rows get a duplicated seam column with averaged normals. */
function gridGeometry(rows: Vector3[][], closed: boolean): BufferGeometry {
	const rowCount = rows.length;
	const n = rows[0]?.length ?? 0;
	const cols = closed ? n + 1 : n;
	const positions = new Float32Array(rowCount * cols * 3);
	const uvs = new Float32Array(rowCount * cols * 2);
	let perimeter = 0;
	for (const row of rows) {
		for (let j = 1; j < cols; j++) perimeter += (row[j % n] as Vector3).distanceTo(row[j - 1] as Vector3);
	}
	perimeter /= rowCount;
	let v = 0;
	for (let i = 0; i < rowCount; i++) {
		const row = rows[i] as Vector3[];
		if (i > 0) {
			const prev = rows[i - 1] as Vector3[];
			let sum = 0;
			for (let j = 0; j < n; j += 4) sum += (row[j] as Vector3).distanceTo(prev[j] as Vector3);
			v += sum / Math.ceil(n / 4);
		}
		for (let j = 0; j < cols; j++) {
			const p = row[j % n] as Vector3;
			const k = i * cols + j;
			positions.set([p.x, p.y, p.z], k * 3);
			uvs.set([(j / (cols - 1)) * perimeter, v], k * 2);
		}
	}
	const index: number[] = [];
	for (let i = 0; i < rowCount - 1; i++) {
		for (let j = 0; j < cols - 1; j++) {
			const a = i * cols + j;
			const b = a + 1;
			const c = a + cols;
			const d = c + 1;
			index.push(a, c, b, b, c, d);
		}
	}
	const geometry = new BufferGeometry();
	geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
	geometry.setAttribute("uv", new Float32BufferAttribute(uvs, 2));
	geometry.setIndex(index);
	geometry.computeVertexNormals();
	if (closed) {
		const normals = geometry.getAttribute("normal");
		for (let i = 0; i < rowCount; i++) {
			const first = i * cols;
			const last = first + cols - 1;
			const nx = normals.getX(first) + normals.getX(last);
			const ny = normals.getY(first) + normals.getY(last);
			const nz = normals.getZ(first) + normals.getZ(last);
			const len = Math.hypot(nx, ny, nz) || 1;
			normals.setXYZ(first, nx / len, ny / len, nz / len);
			normals.setXYZ(last, nx / len, ny / len, nz / len);
		}
	}
	return geometry;
}

/** Mirrors across x = 0 and restores the triangle winding so the outside stays the outside. */
function mirrorX(geometry: BufferGeometry): BufferGeometry {
	const mirrored = geometry.clone();
	mirrored.applyMatrix4(new Matrix4().makeScale(-1, 1, 1));
	const index = mirrored.getIndex();
	if (index) {
		for (let i = 0; i < index.count; i += 3) {
			const b = index.getX(i + 1);
			index.setX(i + 1, index.getX(i + 2));
			index.setX(i + 2, b);
		}
	}
	return mirrored;
}

const AROUND = 112;

function ringPoint(k: Omit<BodyKey, "s">, theta: number, out: Vector3, inflate = 0): Vector3 {
	const c = Math.cos(theta);
	const s = Math.sin(theta);
	const b = s >= 0 ? k.bf : k.bb;
	const x = k.a * sgnPow(c, 2 / k.n);
	const z = b * sgnPow(s, 2 / k.n);
	const front = Math.max(0, s) ** 2;
	const back = Math.max(0, -s) ** 2;
	const y = k.y - k.dipF * front - k.dipB * back;
	const len = Math.hypot(x / k.a, z / b) || 1;
	return out.set(x + ((x / k.a) / len) * inflate, y, z + ((z / b) / len) * inflate);
}

function bodyRows(sample: (s: number) => Omit<BodyKey, "s">, from: number, to: number, count: number): Vector3[][] {
	const rows: Vector3[][] = [];
	for (let i = 0; i <= count; i++) {
		const s = from + ((to - from) * i) / count;
		const key = sample(s);
		const row: Vector3[] = [];
		for (let j = 0; j < AROUND; j++) {
			const theta = (j / AROUND) * Math.PI * 2;
			const c = Math.cos(theta);
			const sn = Math.sin(theta);
			// Gentle drape: hem ripple, folds under the arms and soft drag lines across the chest and back.
			const hem = 0.42 * Math.max(0, 1 - s / 0.28) * Math.sin(5 * theta + 0.7);
			const underarm = 0.55 * gauss(Math.abs(c), 1, 0.22) * gauss(s, 0.56, 0.1) * Math.sin(s * 60 + theta);
			const drag = 0.26 * gauss(s, 0.5, 0.18) * Math.sin(theta * 7 + s * 16) * (1 - Math.abs(c) * 0.6);
			const backFold = 0.32 * Math.max(0, -sn) * gauss(s, 0.3, 0.2) * Math.sin(theta * 4 + 1.2);
			row.push(ringPoint(key, theta, new Vector3(), hem + underarm + drag + backFold));
		}
		rows.push(row);
	}
	return rows;
}

interface SleeveFrame {
	centre: Vector3;
	up: Vector3;
	dir: Vector3;
	r: number;
	d: number;
}

/** Centre line and cross-section of the wearer's left sleeve (+x), root to opening. */
function sleeveFrames(spec: GarmentSpec, sample: (s: number) => Omit<BodyKey, "s">, count: number): SleeveFrame[] {
	const sl = spec.sleeve;
	const shoulder = sample(0.88);
	const shoulderPoint = new Vector3(shoulder.a - 0.6, shoulder.y, 0);
	const a0 = (sl.angle0 * Math.PI) / 180;
	const a1 = (sl.angle1 * Math.PI) / 180;
	const up0 = new Vector3(Math.sin(a0), Math.cos(a0), 0);
	// Start the sleeve below the shoulder line and inside the body, so its crown never pokes above the shoulder.
	const root = shoulderPoint.clone().addScaledVector(up0, -sl.r0 * 1.06);
	root.x -= sl.inset;
	const frames: SleeveFrame[] = [];
	const centre = root.clone();
	const step = (sl.length + sl.inset) / count;
	for (let i = 0; i <= count; i++) {
		const t = i / count;
		const angle = a0 + (a1 - a0) * (t * t * (3 - 2 * t));
		const dir = new Vector3(Math.cos(angle), -Math.sin(angle), 0);
		const up = new Vector3(Math.sin(angle), Math.cos(angle), 0);
		if (i > 0) centre.addScaledVector(dir, step);
		const ease = t ** 0.8;
		frames.push({ centre: centre.clone(), up, dir, r: sl.r0 + (sl.r1 - sl.r0) * ease, d: sl.d0 + (sl.d1 - sl.d0) * ease });
	}
	return frames;
}

function sleeveRows(frames: SleeveFrame[], from: number, to: number, rib: boolean): Vector3[][] {
	const back = new Vector3(0, 0, -1);
	const rows: Vector3[][] = [];
	for (let i = from; i <= to; i++) {
		const f = frames[i] as SleeveFrame;
		const t = i / (frames.length - 1);
		const row: Vector3[] = [];
		for (let j = 0; j < AROUND / 2; j++) {
			const phi = (j / (AROUND / 2)) * Math.PI * 2;
			const c = Math.cos(phi);
			const s = Math.sin(phi);
			// Compression folds on the underside near the armpit, and a slight twist toward the opening.
			const folds = rib ? 0 : 0.42 * Math.max(0, -c) * gauss(t, 0.3, 0.2) * Math.sin(t * 46 + phi * 2) + 0.18 * Math.sin(phi * 3 + t * 9);
			const r = f.r + folds;
			const d = f.d + folds * 0.7;
			row.push(f.centre.clone().addScaledVector(f.up, r * c).addScaledVector(back, d * s));
		}
		rows.push(row);
	}
	return rows;
}

/* ---------- materials ---------- */

export interface FabricKit {
	jersey: Texture;
	rib: Texture;
	heather: Texture;
	dispose(): void;
}

export function createFabricKit(maxAnisotropy = 4): FabricKit {
	const jersey = jerseyNormalMap();
	const rib = ribNormalMap();
	const heather = heatherMap();
	for (const texture of [jersey, rib, heather]) texture.anisotropy = Math.min(8, maxAnisotropy);
	return {
		jersey,
		rib,
		heather,
		dispose() {
			jersey.dispose();
			rib.dispose();
			heather.dispose();
		},
	};
}

/** Cotton: rough, with sheen; the inside of the garment reads darker, as it does through a real neck opening. */
function fabricMaterial(normal: Texture, repeat: Vector2, normalScale: number): MeshPhysicalMaterial {
	const map = normal.clone();
	map.repeat.copy(repeat);
	map.needsUpdate = true;
	const material = new MeshPhysicalMaterial({
		color: "#ffffff",
		roughness: 0.94,
		metalness: 0,
		sheen: 0.7,
		sheenRoughness: 0.5,
		sheenColor: new Color("#ffffff"),
		normalMap: map,
		normalScale: new Vector2(normalScale, normalScale),
		side: DoubleSide,
		envMapIntensity: 0.9,
	});
	material.onBeforeCompile = (shader) => {
		shader.fragmentShader = shader.fragmentShader.replace(
			"#include <map_fragment>",
			"#include <map_fragment>\n\tdiffuseColor.rgb *= gl_FrontFacing ? 1.0 : 0.58;",
		);
	};
	return material;
}

/* ---------- the garment ---------- */

export interface ZonePlacement {
	position: Vector3;
	orientation: Euler;
	size: Vector3;
	target: "body" | "sleeve";
}

export interface Garment {
	id: GarmentId;
	group: Group;
	/** Height of the garment's bounding box, for camera fitting. */
	height: number;
	width: number;
	/** Distance from the group origin down to the floor the shadow sits on. */
	floor: number;
	setFabric(hex: string, heather: boolean): void;
	/** Matte for DTG, slightly glossy for plastisol screen print. */
	setInk(method: "dtg" | "screen"): void;
	dispose(): void;
}

const tmp = new Vector3();

export function createGarment(id: GarmentId, kit: FabricKit, prints: Record<ZoneId, CanvasTexture>): Garment {
	const spec = SPECS[id];
	const sample = bodySampler(spec.body);
	const group = new Group();
	const inner = new Group();
	group.add(inner);

	const tile = 1 / 7;
	const fabric = fabricMaterial(kit.jersey, new Vector2(tile, tile), 0.5);
	const ribMat = fabricMaterial(kit.rib, new Vector2(tile * 1.6, tile * 1.6), 0.9);
	const collarMat = fabricMaterial(kit.rib, new Vector2(90, 1), 0.85);
	const fabrics = [fabric, ribMat, collarMat];
	const geometries: BufferGeometry[] = [];
	const add = (geometry: BufferGeometry, material: MeshPhysicalMaterial | MeshStandardMaterial) => {
		geometries.push(geometry);
		const mesh = new Mesh(geometry, material);
		inner.add(mesh);
		return mesh;
	};

	// Body, with a rib hem band underneath on the hoodie.
	const body = add(gridGeometry(bodyRows(sample, 0, 1, 72), true), fabric);
	if (spec.hemBand > 0) {
		const bottom = sample(0);
		const rows: Vector3[][] = [];
		for (let i = 0; i <= 6; i++) {
			const t = i / 6;
			const key = { ...bottom, y: spec.hemBand * t, a: bottom.a - 1.8 + 1.6 * t, bf: bottom.bf - 1 + 0.9 * t, bb: bottom.bb - 1 + 0.9 * t };
			rows.push(Array.from({ length: AROUND }, (_, j) => ringPoint(key, (j / AROUND) * Math.PI * 2, new Vector3())));
		}
		add(gridGeometry(rows, true), ribMat);
	} else {
		const hem = Array.from({ length: AROUND }, (_, j) => ringPoint(sample(0), (j / AROUND) * Math.PI * 2, new Vector3(), 0.15));
		add(new TubeGeometry(new CatmullRomCurve3(hem, true), 220, 0.34, 8, true), fabric);
	}

	// Sleeves: the left one is built, the right one mirrored.
	const frames = sleeveFrames(spec, sample, 40);
	const cuffStart = spec.sleeve.cuff > 0 ? Math.round(40 * (1 - spec.sleeve.cuff / (spec.sleeve.length + spec.sleeve.inset))) : 40;
	const leftSleeve = gridGeometry(sleeveRows(frames, 0, cuffStart, false), true);
	const sleeveMesh = add(leftSleeve, fabric);
	add(mirrorX(leftSleeve), fabric);
	if (spec.sleeve.cuff > 0) {
		const cuff = gridGeometry(
			sleeveRows(
				frames.map((f, i) => (i >= cuffStart ? { ...f, r: f.r - 0.5, d: f.d - 0.4 } : f)),
				cuffStart,
				40,
				true,
			),
			true,
		);
		add(cuff, ribMat);
		add(mirrorX(cuff), ribMat);
	} else {
		const end = frames[frames.length - 1] as SleeveFrame;
		const back = new Vector3(0, 0, -1);
		const ring = Array.from({ length: 64 }, (_, j) => {
			const phi = (j / 64) * Math.PI * 2;
			return end.centre.clone().addScaledVector(end.up, (end.r + 0.12) * Math.cos(phi)).addScaledVector(back, (end.d + 0.12) * Math.sin(phi));
		});
		const hemTube = new TubeGeometry(new CatmullRomCurve3(ring, true), 96, 0.32, 6, true);
		add(hemTube, fabric);
		add(mirrorX(hemTube), fabric);
	}

	// Collar: a rib band following the scooped neckline.
	const neck = sample(1);
	if (spec.collar) {
		const ring = Array.from({ length: 96 }, (_, j) => {
			ringPoint(neck, (j / 96) * Math.PI * 2, tmp, 0.35);
			return tmp.clone().setY(tmp.y + 0.55);
		});
		add(new TubeGeometry(new CatmullRomCurve3(ring, true), 240, 0.95, 10, true), collarMat);
	}

	// Hood, kangaroo pocket and drawstrings.
	const trims: MeshStandardMaterial[] = [];
	if (spec.hood) {
		const rows: Vector3[][] = [];
		const gap = 1.08;
		const thetaMax = 0.8 * Math.PI;
		const centre = new Vector3(0, neck.y + 7.2, -7.6);
		const tilt = new Matrix4().makeRotationX(-0.42);
		const shape = (theta: number, phi: number, out: Vector3, grow = 0) => {
			const taper = 1 - 0.14 * Math.cos(theta);
			out.set(
				(13.4 + grow) * Math.sin(theta) * Math.sin(phi) * taper,
				(15.6 + grow) * Math.cos(theta),
				-(14.2 + grow) * Math.sin(theta) * Math.cos(phi),
			);
			return out.applyMatrix4(tilt).add(centre);
		};
		for (let i = 0; i <= 36; i++) {
			const theta = 0.02 + (thetaMax - 0.02) * (i / 36);
			const row: Vector3[] = [];
			for (let j = 0; j <= 48; j++) {
				const phi = -Math.PI + gap + ((2 * Math.PI - 2 * gap) * j) / 48;
				row.push(shape(theta, phi, new Vector3()));
			}
			rows.push(row);
		}
		add(gridGeometry(rows, false), fabric);
		const edge: Vector3[] = [];
		for (let i = 36; i >= 0; i--) edge.push(shape(0.02 + (thetaMax - 0.02) * (i / 36), -Math.PI + gap, new Vector3(), 0.2));
		for (let i = 0; i <= 36; i++) edge.push(shape(0.02 + (thetaMax - 0.02) * (i / 36), Math.PI - gap, new Vector3(), 0.2));
		add(new TubeGeometry(new CatmullRomCurve3(edge), 200, 0.85, 8, false), ribMat);

		// The front of the body at a given height and x, for anything sewn onto it.
		const frontZ = (x: number, y: number) => {
			let lo = 0;
			let hi = 1;
			for (let k = 0; k < 24; k++) {
				const mid = (lo + hi) / 2;
				const key = sample(mid);
				if (key.y - key.dipF < y) lo = mid;
				else hi = mid;
			}
			const key = sample(lo);
			return key.bf * Math.max(0, 1 - Math.abs(x / key.a) ** key.n) ** (1 / key.n);
		};
		const pocketRows: Vector3[][] = [];
		for (let i = 0; i <= 14; i++) {
			const v = i / 14;
			const y = spec.hemBand + 3 + 21 * v;
			const half = 17.5 - 6 * v;
			const row: Vector3[] = [];
			for (let j = 0; j <= 30; j++) {
				const u = (j / 30) * 2 - 1;
				const x = u * half;
				const edgeFall = Math.min(1, (1 - Math.abs(u)) * 7, v * 9, (1 - v) * 9);
				row.push(new Vector3(x, y, frontZ(x, y) + 0.1 + 0.85 * Math.sqrt(Math.max(0, edgeFall))));
			}
			pocketRows.push(row);
		}
		add(gridGeometry(pocketRows.map((row) => [...row].reverse()), false), fabric);
		const rim = [
			...(pocketRows[0] as Vector3[]).slice(1).reverse().map((p) => p.clone()),
			...pocketRows.map((row) => (row[0] as Vector3).clone()),
			...(pocketRows[pocketRows.length - 1] as Vector3[]).slice(1),
			...pocketRows.map((row) => (row[row.length - 1] as Vector3).clone()).reverse().slice(1),
		].map((p) => p.setZ(frontZ(p.x, p.y) + 0.45));
		add(new TubeGeometry(new CatmullRomCurve3(rim), 160, 0.42, 6, false), fabric);

		const cordMat = new MeshStandardMaterial({ color: "#efece4", roughness: 0.8 });
		const tipMat = new MeshStandardMaterial({ color: "#c9c6bd", roughness: 0.35, metalness: 0.8 });
		for (const side of [-1, 1]) {
			const points: Vector3[] = [];
			for (let k = 0; k <= 12; k++) {
				const y = neck.y - neck.dipF - 0.4 - 16 * (k / 12);
				const x = side * (4.2 + 0.8 * Math.sin(k * 0.5));
				points.push(new Vector3(x, y, frontZ(x, y) + 0.7));
			}
			add(new TubeGeometry(new CatmullRomCurve3(points), 48, 0.42, 8, false), cordMat);
			const tipGeometry = new SphereGeometry(0.5, 12, 8);
			tipGeometry.scale(1, 3.2, 1);
			const tip = add(tipGeometry, tipMat);
			tip.position.copy(points[points.length - 1] as Vector3).add(new Vector3(0, -1.2, 0));
		}
		trims.push(cordMat, tipMat);
	}

	// Print zones as decals projected onto the body and the left sleeve.
	const z = spec.zones;
	const front = sample(0.5);
	const placements: Record<ZoneId, ZonePlacement> = {
		front: {
			position: new Vector3(0, z.front.y, front.bf * 0.5),
			orientation: new Euler(0, 0, 0),
			size: new Vector3(z.front.width, z.front.height, front.bf * 1.3),
			target: "body",
		},
		back: {
			position: new Vector3(0, z.back.y, -front.bb * 0.5),
			orientation: new Euler(0, Math.PI, 0),
			size: new Vector3(z.back.width, z.back.height, front.bb * 1.3),
			target: "body",
		},
		sleeve: (() => {
			const index = Math.round((frames.length - 1) * (z.sleeve.along ?? 0.6));
			const f = frames[index] as SleeveFrame;
			// Look at the sleeve from the outside: z along the outer surface normal, y back up the arm.
			const zAxis = f.up.clone();
			const yAxis = f.dir.clone().negate();
			const xAxis = new Vector3().crossVectors(yAxis, zAxis).normalize();
			yAxis.crossVectors(zAxis, xAxis).normalize();
			const orientation = new Euler().setFromRotationMatrix(new Matrix4().makeBasis(xAxis, yAxis, zAxis));
			return {
				position: f.centre.clone().addScaledVector(zAxis, f.r * 0.5),
				orientation,
				size: new Vector3(z.sleeve.width, z.sleeve.height, f.r * 1.2),
				target: "sleeve" as const,
			};
		})(),
	};

	const inkMaterials: MeshPhysicalMaterial[] = [];
	inner.updateMatrixWorld(true);
	for (const zone of ["front", "back", "sleeve"] as ZoneId[]) {
		const placement = placements[zone];
		const mesh = placement.target === "body" ? body : sleeveMesh;
		const geometry = new DecalGeometry(mesh, placement.position, placement.orientation, placement.size);
		const normal = kit.jersey.clone();
		normal.repeat.set(placement.size.x * tile, placement.size.y * tile);
		normal.needsUpdate = true;
		const ink = new MeshPhysicalMaterial({
			map: prints[zone],
			transparent: true,
			depthWrite: false,
			polygonOffset: true,
			polygonOffsetFactor: -4,
			roughness: 0.86,
			sheen: 0.4,
			sheenRoughness: 0.7,
			normalMap: normal,
			normalScale: new Vector2(0.35, 0.35),
			side: FrontSide,
		});
		inkMaterials.push(ink);
		add(geometry, ink);
	}

	// Centre the garment: origin in the middle of its height, floor just under the hem.
	const top = spec.hood ? neck.y + 24 : neck.y + 1.6;
	const height = top;
	inner.position.y = -height / 2;
	const width = (frames[frames.length - 1]?.centre.x ?? 30) * 2 + 16;

	return {
		id,
		group,
		height,
		width,
		floor: -height / 2 - 2.5,
		setFabric(hex, heather) {
			const color = new Color(hex);
			const sheen = color.clone().lerp(new Color("#ffffff"), 0.18);
			for (const material of [fabric, ribMat, collarMat]) {
				material.color.copy(color);
				material.sheenColor.copy(sheen);
				const map = heather ? kit.heather : null;
				if (material.map !== map) {
					material.map = map;
					if (map) {
						const tiled = map.clone();
						tiled.repeat.set(tile * 1.5, tile * 1.5);
						tiled.needsUpdate = true;
						material.map = tiled;
					}
					material.needsUpdate = true;
				}
			}
		},
		setInk(method) {
			for (const ink of inkMaterials) {
				ink.roughness = method === "screen" ? 0.55 : 0.86;
				ink.sheen = method === "screen" ? 0.1 : 0.4;
			}
		},
		dispose() {
			for (const geometry of geometries) geometry.dispose();
			for (const material of fabrics) {
				material.normalMap?.dispose();
				material.map?.dispose();
				material.dispose();
			}
			// The print canvases belong to the caller and outlive the garment; only the ink's own normal map goes.
			for (const material of inkMaterials) {
				material.normalMap?.dispose();
				material.dispose();
			}
			for (const material of trims) material.dispose();
		},
	};
}
