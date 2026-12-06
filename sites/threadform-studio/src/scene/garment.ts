/**
 * Garments from Threadform's cloth-simulated models (tools/garments/build.py in Blender: a flat
 * sewing pattern per garment, welded at the seams and hung on a hanger by the cloth solver, exported
 * as GLB in public/models/). Metres, y up, front facing +z, origin at the centre of the rail.
 *
 * Each garment type loads once and its geometries are shared by every instance (the home rack shows
 * eight garments of four types). Prints live in cloth space: for each zone an overlay mesh reuses the
 * garment's vertices, keeps the triangles of the right panel inside the zone, and gets its own print
 * uv from the pattern coordinates, so a print follows every fold.
 */
import {
	BufferAttribute,
	BufferGeometry,
	type CanvasTexture,
	Color,
	DoubleSide,
	FrontSide,
	Group,
	Mesh,
	MeshPhysicalMaterial,
	MeshStandardMaterial,
	CylinderGeometry,
	SphereGeometry,
	type Texture,
	Vector2,
} from "three";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { href } from "@showcase/seo";
import manifest from "../data/garment-models.json";
import { type GarmentId, PATTERNS, type ZoneId } from "../data/zones";
import { heatherMap, jerseyNormalMap, ribNormalMap } from "./fabric";

export type { GarmentId, ZoneId };

const ZONES: ZoneId[] = ["front", "back", "sleeve"];
/** Pattern centimetres per TEXCOORD_0 unit: one uv unit is two metres of cloth. */
const CLOTH_CM_PER_UV = 200;
/** Triangles this far outside a zone still join its overlay, so the uv clip (not the mesh) cuts the print. */
const ZONE_MARGIN_CM = 3;

/* ---------- textures shared by every garment ---------- */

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
	// TEXCOORD_0 is in cloth units, so repeats are tiles per two metres. The knit tile holds 48 loop columns:
	// at 3 cm a column is about 0.6 mm, real jersey scale, so it reads as a fine texture, never as stripes.
	// The rib tile holds 32 wales: at 6 cm a wale is about 2 mm, like a real 1x1 collar rib.
	jersey.repeat.set(CLOTH_CM_PER_UV / 3, CLOTH_CM_PER_UV / 3);
	rib.repeat.set(CLOTH_CM_PER_UV / 6, CLOTH_CM_PER_UV / 6);
	heather.repeat.set(CLOTH_CM_PER_UV / 4.7, CLOTH_CM_PER_UV / 4.7);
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

/* ---------- loading ---------- */

interface Bounds {
	min: [number, number, number];
	max: [number, number, number];
}

export interface GarmentAsset {
	id: GarmentId;
	cloth: BufferGeometry[];
	rib: BufferGeometry[];
	/** Hoodie drawstrings. */
	cord: BufferGeometry[];
	/** One overlay per zone; null when the zone has no triangles in this model. */
	overlays: Record<ZoneId, BufferGeometry | null>;
	bounds: Bounds;
	/** worldY = heightAboveHemCm / 100 + patternOffset */
	patternOffset: number;
}

export interface HangerAsset {
	bar: BufferGeometry[];
	hook: BufferGeometry[];
	railRadius: number;
	/** Highest point of the hook above the rail centre, metres. */
	hookTop: number;
}

// The models are packed by tools/garments/pack.mjs: quantized attributes, Meshopt compression.
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const garmentCache = new Map<GarmentId, Promise<GarmentAsset>>();
let hangerCache: Promise<HangerAsset> | undefined;

async function loadMeshes(file: string): Promise<{ name: string; node: string; geometry: BufferGeometry }[]> {
	const gltf = await loader.loadAsync(href(`/${file}`));
	const meshes: { name: string; node: string; geometry: BufferGeometry }[] = [];
	gltf.scene.updateMatrixWorld(true);
	gltf.scene.traverse((object) => {
		if (!(object instanceof Mesh)) return;
		const geometry = (object.geometry as BufferGeometry).clone();
		geometry.applyMatrix4(object.matrixWorld);
		const material = Array.isArray(object.material) ? object.material[0] : object.material;
		// A multi-primitive mesh becomes a group of meshes; the node name sits on the group.
		const node = object.parent && object.parent !== gltf.scene && !object.name ? object.parent.name : object.name;
		meshes.push({ name: material?.name ?? "", node, geometry });
		(object.geometry as BufferGeometry).dispose();
		material?.dispose();
	});
	return meshes;
}

export function loadGarmentAsset(id: GarmentId): Promise<GarmentAsset> {
	let promise = garmentCache.get(id);
	if (!promise) {
		const entry = manifest.garments[id];
		promise = loadMeshes(entry.file).then((meshes) => {
			const cloth: BufferGeometry[] = [];
			const rib: BufferGeometry[] = [];
			const cord: BufferGeometry[] = [];
			for (const mesh of meshes) (mesh.name === "rib" ? rib : mesh.name === "cord" ? cord : cloth).push(mesh.geometry);
			const main = meshes.find((mesh) => mesh.name === "cloth")?.geometry ?? cloth[0];
			const overlays = { front: null, back: null, sleeve: null } as Record<ZoneId, BufferGeometry | null>;
			if (main) for (const zone of ZONES) overlays[zone] = zoneOverlay(main, id, zone);
			return { id, cloth, rib, cord, overlays, bounds: entry.bounds as Bounds, patternOffset: entry.patternOffset };
		});
		promise.catch(() => garmentCache.delete(id));
		garmentCache.set(id, promise);
	}
	return promise;
}

export function loadHangerAsset(): Promise<HangerAsset> {
	if (!hangerCache) {
		hangerCache = loadMeshes(manifest.hanger.file).then((meshes) => {
			const hook = meshes.filter((mesh) => /hook/.test(`${mesh.node} ${mesh.name}`)).map((mesh) => mesh.geometry);
			for (const geometry of hook) {
				geometry.computeBoundingBox();
				hookTopCache = Math.max(hookTopCache, geometry.boundingBox?.max.y ?? 0);
			}
			return {
				bar: meshes.filter((mesh) => !/hook/.test(`${mesh.node} ${mesh.name}`)).map((mesh) => mesh.geometry),
				hook,
				railRadius: manifest.hanger.railRadius,
				hookTop: hookTopCache,
			};
		});
		hangerCache.catch(() => {
			hangerCache = undefined;
		});
	}
	return hangerCache;
}

/** The bounds of a garment type, available before its model loads. */
export function garmentBounds(id: GarmentId): Bounds {
	return manifest.garments[id].bounds as Bounds;
}

export const RAIL_RADIUS = manifest.hanger.railRadius;
/** Highest point of the hanger hook above the rail centre once the hanger has loaded; a close estimate before. */
let hookTopCache = manifest.hanger.railRadius + 0.006;
export function hookTop(): number {
	return hookTopCache;
}

/** Frees every cached model; the page is going away. */
function disposeAssets(): void {
	for (const promise of garmentCache.values()) {
		void promise.then((asset) => {
			for (const geometry of [...asset.cloth, ...asset.rib, ...asset.cord]) geometry.dispose();
			for (const zone of ZONES) asset.overlays[zone]?.dispose();
		});
	}
	garmentCache.clear();
	void hangerCache?.then((asset) => [...asset.bar, ...asset.hook].forEach((geometry) => geometry.dispose()));
	hangerCache = undefined;
	sharedHanger?.bar.dispose();
	sharedHanger?.hook.dispose();
	sharedHanger = undefined;
}
if (typeof window !== "undefined") {
	window.addEventListener("pagehide", (event) => {
		if (!event.persisted) disposeAssets();
	});
}

/* ---------- cloth-space print overlays ---------- */

/**
 * Builds the overlay for one zone from the garment's cloth geometry. The overlay shares the cloth's
 * position, normal, colour and cloth-scale uv buffers; only the index and the print uv (`uv1`) are new.
 */
function zoneOverlay(cloth: BufferGeometry, id: GarmentId, zone: ZoneId): BufferGeometry | null {
	const atlas = cloth.getAttribute("uv1");
	const sleeveChart = cloth.getAttribute("uv2");
	const index = cloth.getIndex();
	if (!atlas || !sleeveChart || !index) return null;
	const pattern = PATTERNS[id];
	const z = pattern.zones[zone];
	const count = atlas.count;
	const printUv = new Float32Array(count * 2);
	/** 0 off the zone's panel, 1 on the panel, 2 on the panel and near the zone. */
	const state = new Uint8Array(count);
	const halfW = z.width / 2 + ZONE_MARGIN_CM;
	const halfH = z.height / 2 + ZONE_MARGIN_CM;
	for (let i = 0; i < count; i++) {
		const su = sleeveChart.getX(i);
		const sv = sleeveChart.getY(i);
		const isSleeve = !(Math.abs(su) < 1e-4 && Math.abs(sv - 1) < 1e-4);
		let x: number;
		let y: number;
		if (zone === "sleeve") {
			// Wearer's left sleeve only. Seen from outside, the garment's front is on the canvas's left, the shoulder at the top.
			if (!isSleeve || su >= 0.5) continue;
			const around = (0.25 - su) * 400;
			const along = sv * 100;
			const centre = ("along" in z ? z.along : 0.5) * pattern.sleeveLength;
			x = -around;
			y = centre - along;
			printUv[i * 2] = 0.5 + x / z.width;
			printUv[i * 2 + 1] = 0.5 + y / z.height;
			state[i] = Math.abs(x) <= halfW && Math.abs(y) <= halfH ? 2 : 1;
		} else {
			if (isSleeve) continue;
			const u = atlas.getX(i);
			const back = u >= 0.5;
			if (back !== (zone === "back")) continue;
			x = (u - (back ? 0.75 : 0.25)) * 400;
			const above = (1 - atlas.getY(i)) * 160;
			y = above - ("y" in z ? z.y : 0);
			printUv[i * 2] = 0.5 + x / z.width;
			printUv[i * 2 + 1] = 0.5 + y / z.height;
			state[i] = Math.abs(x) <= halfW && Math.abs(y) <= halfH ? 2 : 1;
		}
	}
	const kept: number[] = [];
	for (let t = 0; t < index.count; t += 3) {
		const a = index.getX(t);
		const b = index.getX(t + 1);
		const c = index.getX(t + 2);
		const sa = state[a] ?? 0;
		const sb = state[b] ?? 0;
		const sc = state[c] ?? 0;
		if (sa && sb && sc && (sa === 2 || sb === 2 || sc === 2)) kept.push(a, b, c);
	}
	if (!kept.length) return null;
	const overlay = new BufferGeometry();
	for (const name of ["position", "normal", "color", "uv"]) {
		const attribute = cloth.getAttribute(name);
		if (attribute) overlay.setAttribute(name, attribute);
	}
	overlay.setAttribute("uv1", new BufferAttribute(printUv, 2));
	overlay.setIndex(kept);
	overlay.boundingSphere = cloth.boundingSphere;
	overlay.boundingBox = cloth.boundingBox;
	return overlay;
}

/* ---------- materials ---------- */

/** Cotton: rough with sheen and baked occlusion; the inside reads darker, as it does through a real neck opening. */
function fabricMaterial(normal: Texture, normalScale: number): MeshPhysicalMaterial {
	const material = new MeshPhysicalMaterial({
		color: "#ffffff",
		roughness: 0.93,
		metalness: 0,
		sheen: 0.7,
		sheenRoughness: 0.5,
		sheenColor: new Color("#ffffff"),
		normalMap: normal,
		normalScale: new Vector2(normalScale, normalScale),
		vertexColors: true,
		side: DoubleSide,
		envMapIntensity: 0.9,
	});
	// Inside faces (seen through the neck, the sleeve openings, the hem and the hood) read darker than the outside but
	// never black: their baked occlusion is floored, the colour dimmed, and a faint glow stands in for light through the cloth.
	material.onBeforeCompile = (shader) => {
		shader.fragmentShader = shader.fragmentShader
			.replace(
				"#include <color_fragment>",
				[
					"#if defined( USE_COLOR_ALPHA )",
					"\tvec3 occlusion = vColor.rgb;",
					"\tdiffuseColor.a *= vColor.a;",
					"#else",
					"\tvec3 occlusion = vColor;",
					"#endif",
					"\tdiffuseColor.rgb *= gl_FrontFacing ? occlusion : max(occlusion, vec3(0.6)) * 0.62;",
				].join("\n"),
			)
			.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n\tif (!gl_FrontFacing) totalEmissiveRadiance += diffuseColor.rgb * 0.07;");
	};
	return material;
}

/** Ink on cloth: maps the zone canvas through `uv1`, cut to the zone, keeps the knit and the occlusion. */
function inkMaterial(print: CanvasTexture, kit: FabricKit): MeshPhysicalMaterial {
	print.channel = 1;
	const material = new MeshPhysicalMaterial({
		map: print,
		transparent: true,
		depthWrite: false,
		polygonOffset: true,
		polygonOffsetFactor: -2,
		polygonOffsetUnits: -4,
		roughness: 0.86,
		sheen: 0.35,
		sheenRoughness: 0.7,
		normalMap: kit.jersey,
		normalScale: new Vector2(0.35, 0.35),
		vertexColors: true,
		side: FrontSide,
	});
	material.onBeforeCompile = (shader) => {
		shader.fragmentShader = shader.fragmentShader.replace(
			"#include <map_fragment>",
			"if (vMapUv.x < 0.0 || vMapUv.x > 1.0 || vMapUv.y < 0.0 || vMapUv.y > 1.0) discard;\n#include <map_fragment>",
		);
	};
	return material;
}

let sharedHanger: { bar: MeshStandardMaterial; hook: MeshStandardMaterial } | undefined;
function hangerMaterials(): { bar: MeshStandardMaterial; hook: MeshStandardMaterial } {
	sharedHanger ??= {
		bar: new MeshStandardMaterial({ color: "#151515", roughness: 0.42, metalness: 0.05 }),
		hook: new MeshStandardMaterial({ color: "#d9d9d6", roughness: 0.22, metalness: 1 }),
	};
	return sharedHanger;
}

/* ---------- the rail ---------- */

/** A polished clothes rail along x through the origin, with end stops when it is short enough to see its ends. */
export function createRail(length: number, ends = true): { group: Group; dispose(): void } {
	const group = new Group();
	const material = new MeshStandardMaterial({ color: "#cfcfcb", roughness: 0.18, metalness: 1 });
	const tube = new CylinderGeometry(RAIL_RADIUS, RAIL_RADIUS, length, 24, 1, false).rotateZ(Math.PI / 2);
	group.add(new Mesh(tube, material));
	const cap = new SphereGeometry(RAIL_RADIUS * 1.7, 20, 14);
	if (ends) {
		for (const side of [-1, 1]) {
			const stop = new Mesh(cap, material);
			stop.position.x = (side * length) / 2;
			group.add(stop);
		}
	}
	return {
		group,
		dispose() {
			tube.dispose();
			cap.dispose();
			material.dispose();
		},
	};
}

/* ---------- the garment ---------- */

export interface Garment {
	id: GarmentId;
	/** Root at the rail centre. */
	group: Group;
	/** Swings like a pendulum about the rail (rotation.z). Holds the hook. */
	swing: Group;
	/** Turns the hanger bar and the garment on the hook (rotation.y). */
	yaw: Group;
	bounds: Bounds;
	patternOffset: number;
	/** Cloth meshes, for picking. */
	meshes: Mesh[];
	setFabric(hex: string, heather: boolean): void;
	/** Matte for DTG, slightly glossy for plastisol screen print. */
	setInk(method: "dtg" | "screen"): void;
	/** Hides a zone's overlay when it has no ink, which saves a draw call. */
	setZoneVisible(zone: ZoneId, visible: boolean): void;
	dispose(): void;
}

/** Builds one garment on its hanger from loaded assets; geometries stay shared, materials are its own. */
export function createGarment(asset: GarmentAsset, hanger: HangerAsset, kit: FabricKit, prints: Record<ZoneId, CanvasTexture>): Garment {
	const group = new Group();
	const swing = new Group();
	const yaw = new Group();
	group.add(swing);
	swing.add(yaw);
	group.name = `garment-${asset.id}`;

	const hangerMat = hangerMaterials();
	for (const geometry of hanger.hook) swing.add(new Mesh(geometry, hangerMat.hook));
	for (const geometry of hanger.bar) yaw.add(new Mesh(geometry, hangerMat.bar));

	const cloth = fabricMaterial(kit.jersey, 0.35);
	const rib = fabricMaterial(kit.rib, 0.8);
	// Drawstrings: the cloth's colour a shade lighter, matte, ribbed, never printed.
	const cord = fabricMaterial(kit.rib, 0.6);
	cord.sheen = 0.2;
	cord.roughness = 0.97;
	const meshes: Mesh[] = [];
	for (const geometry of asset.cloth) meshes.push(new Mesh(geometry, cloth));
	for (const geometry of asset.rib) meshes.push(new Mesh(geometry, rib));
	for (const geometry of asset.cord) meshes.push(new Mesh(geometry, cord));
	yaw.add(...meshes);

	const inks: MeshPhysicalMaterial[] = [];
	const overlays = {} as Record<ZoneId, Mesh | undefined>;
	for (const zone of ZONES) {
		const geometry = asset.overlays[zone];
		if (!geometry) continue;
		const ink = inkMaterial(prints[zone], kit);
		inks.push(ink);
		const mesh = new Mesh(geometry, ink);
		mesh.renderOrder = 2;
		overlays[zone] = mesh;
		yaw.add(mesh);
	}

	return {
		id: asset.id,
		group,
		swing,
		yaw,
		bounds: asset.bounds,
		patternOffset: asset.patternOffset,
		meshes,
		setFabric(hex, heather) {
			const color = new Color(hex);
			const sheen = color.clone().lerp(new Color("#ffffff"), 0.18);
			for (const material of [cloth, rib]) {
				material.color.copy(color);
				material.sheenColor.copy(sheen);
				const map = heather ? kit.heather : null;
				if (material.map !== map) {
					material.map = map;
					material.needsUpdate = true;
				}
			}
			cord.color.copy(color).lerp(new Color("#ffffff"), 0.16);
			cord.sheenColor.copy(cord.color);
		},
		setInk(method) {
			for (const ink of inks) {
				ink.roughness = method === "screen" ? 0.55 : 0.86;
				ink.sheen = method === "screen" ? 0.1 : 0.35;
			}
		},
		setZoneVisible(zone, visible) {
			const mesh = overlays[zone];
			if (mesh) mesh.visible = visible;
		},
		dispose() {
			// Geometries and kit textures are shared; the print canvases belong to the caller.
			for (const material of [cloth, rib, cord, ...inks]) material.dispose();
			group.clear();
		},
	};
}
