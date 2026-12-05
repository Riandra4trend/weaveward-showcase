/**
 * A procedural 330 ml sleek can: LatheGeometry from a measured profile (domed base, chime, body,
 * tapered shoulder, neck, rolled rim, lid) plus an extruded pull tab. Units are centimetres.
 */
import {
	CanvasTexture,
	Color,
	CylinderGeometry,
	DoubleSide,
	ExtrudeGeometry,
	Group,
	InstancedMesh,
	LatheGeometry,
	type Material,
	Matrix4,
	Mesh,
	MeshBasicMaterial,
	MeshPhysicalMaterial,
	Object3D,
	PlaneGeometry,
	Quaternion,
	Shape,
	SphereGeometry,
	SRGBColorSpace,
	type Texture,
	Vector2,
	Vector3,
	type WebGLProgramParametersWithUniforms,
} from "three";
import type { Flavor } from "../data/flavors";
import { drawLabel } from "./label";

export const CAN = { radius: 2.9, height: 14.6, labelBottom: 1.05, labelTop: 12.75 } as const;

const v = (x: number, y: number) => new Vector2(x, y);

const BOTTOM_PROFILE = [
	v(0, 1.02),
	v(0.8, 0.96),
	v(1.5, 0.78),
	v(1.95, 0.46),
	v(2.12, 0.14),
	v(2.22, 0.01),
	v(2.38, 0.02),
	v(2.5, 0.13),
	v(2.63, 0.35),
	v(2.77, 0.63),
	v(2.87, 0.9),
	v(2.9, CAN.labelBottom),
];

const TOP_PROFILE = [
	v(2.9, CAN.labelTop),
	v(2.87, 13.04),
	v(2.77, 13.37),
	v(2.63, 13.67),
	v(2.51, 13.9),
	v(2.46, 14.05),
	v(2.48, 14.17),
	v(2.55, 14.25),
	v(2.59, 14.35),
	v(2.57, 14.45),
	v(2.5, 14.5),
	v(2.43, 14.45),
	v(2.4, 14.33),
	v(2.37, 14.1),
	v(2.28, 14.04),
	v(2.05, 14.08),
	v(1.2, 14.12),
	v(0, 14.13),
];

export interface RimUniforms {
	uRimColor: { value: Color };
	uRimStrength: { value: number };
}

export interface WipeUniforms {
	uMap2: { value: Texture | null };
	uMix: { value: number };
	uEdge: { value: Color };
}

/**
 * Adds a fresnel rim glow (the edge light of a back-lit can) and, for labels, a liquid wipe that swaps
 * one label texture for another from the bottom up.
 */
function patch(material: MeshPhysicalMaterial, rim: RimUniforms, wipe?: WipeUniforms): void {
	material.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
		Object.assign(shader.uniforms, rim, wipe ?? {});
		shader.fragmentShader = shader.fragmentShader
			.replace(
				"#include <common>",
				`#include <common>
uniform vec3 uRimColor;
uniform float uRimStrength;
${wipe ? "uniform sampler2D uMap2;\nuniform float uMix;\nuniform vec3 uEdge;" : ""}`,
			)
			.replace(
				"#include <map_fragment>",
				wipe
					? `float kalaGlow = 0.0;
#ifdef USE_MAP
	vec4 kalaA = texture2D( map, vMapUv );
	vec4 kalaB = texture2D( uMap2, vMapUv );
	float kalaEdge = uMix * 1.24 - 0.12 + sin( vMapUv.x * 6.2831853 * 4.0 ) * 0.018;
	float kalaM = 1.0 - smoothstep( kalaEdge - 0.02, kalaEdge + 0.02, vMapUv.y );
	kalaGlow = ( 1.0 - smoothstep( 0.0, 0.05, abs( vMapUv.y - kalaEdge ) ) ) * step( 0.001, uMix ) * step( uMix, 0.999 );
	diffuseColor *= mix( kalaA, kalaB, kalaM );
#endif`
					: "#include <map_fragment>",
			)
			.replace(
				"#include <emissivemap_fragment>",
				`#include <emissivemap_fragment>
float kalaRim = 1.0 - saturate( dot( normal, normalize( vViewPosition ) ) );
totalEmissiveRadiance += uRimColor * uRimStrength * pow( kalaRim, 3.0 );
${wipe ? "totalEmissiveRadiance += uEdge * kalaGlow * 1.6;" : ""}`,
			);
	};
	material.customProgramCacheKey = () => (wipe ? "kala-label" : "kala-metal");
}

export function labelTexture(flavor: Flavor, width: number, anisotropy: number): CanvasTexture {
	const texture = new CanvasTexture(drawLabel(flavor, width));
	texture.colorSpace = SRGBColorSpace;
	texture.anisotropy = anisotropy;
	return texture;
}

function brushedRoughness(): CanvasTexture {
	const canvas = document.createElement("canvas");
	canvas.width = 512;
	canvas.height = 64;
	const ctx = canvas.getContext("2d");
	if (ctx) {
		ctx.fillStyle = "rgb(200,200,200)";
		ctx.fillRect(0, 0, 512, 64);
		for (let i = 0; i < 900; i += 1) {
			const shade = 150 + Math.random() * 90;
			ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
			ctx.fillRect(Math.random() * 512, Math.random() * 64, 30 + Math.random() * 160, 1);
		}
	}
	const texture = new CanvasTexture(canvas);
	return texture;
}

function shadowTexture(): CanvasTexture {
	const canvas = document.createElement("canvas");
	canvas.width = 256;
	canvas.height = 256;
	const ctx = canvas.getContext("2d");
	if (ctx) {
		const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
		gradient.addColorStop(0, "rgba(0,0,0,0.75)");
		gradient.addColorStop(0.4, "rgba(0,0,0,0.3)");
		gradient.addColorStop(1, "rgba(0,0,0,0)");
		ctx.fillStyle = gradient;
		ctx.fillRect(0, 0, 256, 256);
	}
	return new CanvasTexture(canvas);
}

function tabShape(): Shape {
	const shape = new Shape();
	const w = 0.62;
	const top = 1.85;
	const bottom = -0.55;
	const r = 0.42;
	shape.moveTo(-w + r, bottom);
	shape.lineTo(w - r, bottom);
	shape.quadraticCurveTo(w, bottom, w, bottom + r);
	shape.lineTo(w, top - r);
	shape.quadraticCurveTo(w, top, w - r, top);
	shape.lineTo(-w + r, top);
	shape.quadraticCurveTo(-w, top, -w, top - r);
	shape.lineTo(-w, bottom + r);
	shape.quadraticCurveTo(-w, bottom, -w + r, bottom);
	const finger = new Shape();
	finger.absellipse(0, 1.12, 0.36, 0.42, 0, Math.PI * 2, false, 0);
	const rivet = new Shape();
	rivet.absellipse(0, 0.22, 0.24, 0.1, 0, Math.PI * 2, false, 0);
	shape.holes.push(finger, rivet);
	return shape;
}

export interface CanInstance {
	/** Positioned in the scene; carries the contact shadow. */
	holder: Group;
	/** Rotates and tilts the can around its centre. */
	spinner: Group;
	label: MeshPhysicalMaterial;
	wipe: WipeUniforms;
	droplets: InstancedMesh;
}

export interface CanKit {
	rim: RimUniforms;
	make(texture: Texture): CanInstance;
	dispose(): void;
}

/** Shared geometry and metal materials for every can in a scene. */
export function createCanKit(options: { droplets: number; quality: "high" | "low" }): CanKit {
	const segments = options.quality === "high" ? 128 : 72;
	const rim: RimUniforms = { uRimColor: { value: new Color("#ffffff") }, uRimStrength: { value: 0.9 } };

	const bottomGeometry = new LatheGeometry(BOTTOM_PROFILE, segments);
	const topGeometry = new LatheGeometry(TOP_PROFILE, segments);
	const labelGeometry = new LatheGeometry([v(CAN.radius, CAN.labelBottom), v(CAN.radius, CAN.labelTop)], segments);
	const uv = labelGeometry.attributes.uv;
	const position = labelGeometry.attributes.position;
	for (let i = 0; i < uv.count; i += 1) {
		uv.setY(i, (position.getY(i) - CAN.labelBottom) / (CAN.labelTop - CAN.labelBottom));
	}
	const tabGeometry = new ExtrudeGeometry(tabShape(), {
		depth: 0.05,
		bevelEnabled: true,
		bevelThickness: 0.02,
		bevelSize: 0.03,
		bevelSegments: 2,
		curveSegments: 24,
	});
	tabGeometry.rotateX(-Math.PI / 2);
	tabGeometry.translate(0, CAN.height - 0.44, 0);
	const rivetGeometry = new CylinderGeometry(0.17, 0.2, 0.09, 24);
	rivetGeometry.translate(0, CAN.height - 0.43, -0.22);
	const dropletGeometry = new SphereGeometry(1, 10, 8);
	const shadowGeometry = new PlaneGeometry(10, 10);
	shadowGeometry.rotateX(-Math.PI / 2);

	const roughness = brushedRoughness();
	const metal = new MeshPhysicalMaterial({
		color: new Color("#eceef2"),
		metalness: 1,
		roughness: 0.34,
		roughnessMap: roughness,
		anisotropy: 0.6,
		envMapIntensity: 1.9,
		side: DoubleSide,
	});
	patch(metal, rim);
	const tabMetal = new MeshPhysicalMaterial({
		color: new Color("#e2e5ea"),
		metalness: 1,
		roughness: 0.26,
		envMapIntensity: 1.9,
		side: DoubleSide,
	});
	patch(tabMetal, rim);
	const dropletMaterial = new MeshPhysicalMaterial({
		color: new Color("#ffffff"),
		metalness: 0,
		roughness: 0.04,
		clearcoat: 1,
		transparent: true,
		opacity: 0.38,
	});
	const shadowTex = shadowTexture();
	const shadowMaterial = new MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.85 });

	const labels: MeshPhysicalMaterial[] = [];
	const dropletMatrices: Matrix4[] = [];
	{
		const dummy = new Object3D();
		const up = new Vector3(0, 0, 1);
		let seed = 7;
		const random = () => {
			seed = (seed * 16807) % 2147483647;
			return (seed - 1) / 2147483646;
		};
		for (let i = 0; i < options.droplets; i += 1) {
			const angle = random() * Math.PI * 2;
			const height = CAN.labelBottom + 0.3 + Math.pow(random(), 0.8) * (CAN.labelTop - CAN.labelBottom - 0.6);
			const size = 0.05 + Math.pow(random(), 3) * 0.13;
			const normal = new Vector3(Math.sin(angle), 0, Math.cos(angle));
			dummy.position.set(normal.x * (CAN.radius + 0.005), height, normal.z * (CAN.radius + 0.005));
			dummy.quaternion.copy(new Quaternion().setFromUnitVectors(up, normal));
			dummy.scale.set(size, size * (1.05 + random() * 0.35), size * 0.42);
			dummy.updateMatrix();
			dropletMatrices.push(dummy.matrix.clone());
		}
	}

	return {
		rim,
		make(texture: Texture): CanInstance {
			const wipe: WipeUniforms = { uMap2: { value: texture }, uMix: { value: 0 }, uEdge: { value: new Color("#ffffff") } };
			const label = new MeshPhysicalMaterial({
				map: texture,
				metalness: 0.25,
				roughness: 0.38,
				envMapIntensity: 1.25,
				clearcoat: 0.9,
				clearcoatRoughness: 0.1,
			});
			patch(label, rim, wipe);
			labels.push(label);

			const pivot = new Group();
			pivot.position.y = -CAN.height / 2;
			pivot.add(new Mesh(bottomGeometry, metal), new Mesh(topGeometry, metal), new Mesh(labelGeometry, label));
			pivot.add(new Mesh(tabGeometry, tabMetal), new Mesh(rivetGeometry, tabMetal));
			const droplets = new InstancedMesh(dropletGeometry, dropletMaterial, Math.max(1, dropletMatrices.length));
			dropletMatrices.forEach((matrix, index) => droplets.setMatrixAt(index, matrix));
			droplets.count = dropletMatrices.length;
			droplets.visible = dropletMatrices.length > 0;
			pivot.add(droplets);

			const spinner = new Group();
			spinner.add(pivot);
			const holder = new Group();
			const shadow = new Mesh(shadowGeometry, shadowMaterial);
			shadow.position.y = -CAN.height / 2 - 0.02;
			shadow.renderOrder = -1;
			holder.add(shadow, spinner);
			return { holder, spinner, label, wipe, droplets };
		},
		dispose() {
			for (const geometry of [bottomGeometry, topGeometry, labelGeometry, tabGeometry, rivetGeometry, dropletGeometry, shadowGeometry]) {
				geometry.dispose();
			}
			const materials: Material[] = [metal, tabMetal, dropletMaterial, shadowMaterial, ...labels];
			for (const material of materials) material.dispose();
			roughness.dispose();
			shadowTex.dispose();
		},
	};
}
