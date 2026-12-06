/**
 * The home hero: a styled room vignette rendered with three.js. Real glTF pieces from the
 * catalogue stand in front of a plaster wall with a clay arch, grounded by blurred contact
 * shadows. The camera drifts slowly and follows the pointer; hotspots track the pieces.
 */
import { gsap } from "gsap";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { GLTFLoader, type GLTFParser } from "three/addons/loaders/GLTFLoader.js";
import { HorizontalBlurShader } from "three/addons/shaders/HorizontalBlurShader.js";
import { VerticalBlurShader } from "three/addons/shaders/VerticalBlurShader.js";

interface Piece {
	key: string;
	url: string;
	position: [number, number, number];
	rotationY: number;
	/** KHR_materials_variants name to show, when the file has variants. */
	variant?: string;
	/** Where the hotspot sits, in world units. */
	anchor: [number, number, number];
}

const root = document.querySelector<HTMLElement>("[data-hero]");
const stage = root?.querySelector<HTMLElement>("[data-hero-stage]");

const SHADOW_LAYER = 1;
const WALL_Z = -1.25;

interface VariantsExtension {
	variants: { name: string }[];
}

interface MeshVariants {
	mappings: { material: number; variants: number[] }[];
}

/** Applies a KHR_materials_variants variant, which GLTFLoader leaves to the application. */
async function selectVariant(object: THREE.Object3D, parser: GLTFParser, name: string): Promise<void> {
	const extension = parser.json.extensions?.KHR_materials_variants as VariantsExtension | undefined;
	const index = extension?.variants.findIndex((variant) => variant.name === name) ?? -1;
	if (index < 0) return;
	const meshes: THREE.Mesh[] = [];
	object.traverse((child) => {
		if ((child as THREE.Mesh).isMesh && child.userData.gltfExtensions?.KHR_materials_variants) meshes.push(child as THREE.Mesh);
	});
	await Promise.all(
		meshes.map(async (mesh) => {
			const data = mesh.userData.gltfExtensions.KHR_materials_variants as MeshVariants;
			const mapping = data.mappings.find((candidate) => candidate.variants.includes(index));
			if (!mapping) return;
			mesh.material = await parser.getDependency("material", mapping.material);
			parser.assignFinalMaterial(mesh);
		}),
	);
}

function supportsWebGL(): boolean {
	try {
		const canvas = document.createElement("canvas");
		return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
	} catch {
		return false;
	}
}

function archShape(width: number, height: number): THREE.Shape {
	const r = width / 2;
	const shape = new THREE.Shape();
	shape.moveTo(-r, 0);
	shape.lineTo(-r, height - r);
	shape.absarc(0, height - r, r, Math.PI, 0, true);
	shape.lineTo(r, 0);
	shape.lineTo(-r, 0);
	return shape;
}

function buildRoom(scene: THREE.Scene): void {
	const plaster = new THREE.MeshStandardMaterial({ color: 0xeee8df, roughness: 0.95 });
	const wall = new THREE.Mesh(new THREE.PlaneGeometry(14, 6), plaster);
	wall.position.set(0, 3 - 0.01, WALL_Z);
	wall.receiveShadow = true;
	scene.add(wall);

	const arch = new THREE.Mesh(new THREE.ShapeGeometry(archShape(2.5, 2.55), 48), new THREE.MeshStandardMaterial({ color: 0xb4664a, roughness: 0.9 }));
	arch.position.set(0.05, 0, WALL_Z + 0.004);
	arch.receiveShadow = true;
	scene.add(arch);

	const niche = new THREE.Mesh(new THREE.ShapeGeometry(archShape(0.62, 1.05), 32), new THREE.MeshStandardMaterial({ color: 0x9a9c80, roughness: 0.9 }));
	niche.position.set(2.15, 0.9, WALL_Z + 0.004);
	niche.receiveShadow = true;
	scene.add(niche);

	const skirting = new THREE.Mesh(new THREE.BoxGeometry(14, 0.09, 0.02), new THREE.MeshStandardMaterial({ color: 0xe2d9cb, roughness: 0.8 }));
	skirting.position.set(0, 0.045, WALL_Z + 0.01);
	scene.add(skirting);

	const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), new THREE.MeshStandardMaterial({ color: 0xd3c5b0, roughness: 0.85 }));
	floor.rotation.x = -Math.PI / 2;
	floor.position.z = 2;
	floor.receiveShadow = true;
	scene.add(floor);

	const rug = new THREE.Mesh(new THREE.CircleGeometry(1.75, 96), new THREE.MeshStandardMaterial({ color: 0xe8e1d3, roughness: 1 }));
	rug.rotation.x = -Math.PI / 2;
	rug.scale.set(1.25, 0.8, 1);
	rug.position.set(-0.1, 0.003, 0.05);
	rug.receiveShadow = true;
	scene.add(rug);
}

/** Blurred contact shadows: render the pieces' depth from below, blur twice, project onto the floor. */
function contactShadows(renderer: THREE.WebGLRenderer, scene: THREE.Scene) {
	const width = 7;
	const depth = 4;
	const group = new THREE.Group();
	group.position.set(0, 0.006, -0.2);
	scene.add(group);

	const target = new THREE.WebGLRenderTarget(512, 512);
	target.texture.generateMipmaps = false;
	const blurTarget = new THREE.WebGLRenderTarget(512, 512);
	blurTarget.texture.generateMipmaps = false;

	const planeGeometry = new THREE.PlaneGeometry(width, depth).rotateX(Math.PI / 2);
	const plane = new THREE.Mesh(planeGeometry, new THREE.MeshBasicMaterial({ map: target.texture, transparent: true, depthWrite: false, opacity: 0.85 }));
	plane.renderOrder = 1;
	plane.scale.y = -1;
	group.add(plane);

	const blurPlane = new THREE.Mesh(planeGeometry);
	blurPlane.visible = false;
	group.add(blurPlane);

	const camera = new THREE.OrthographicCamera(-width / 2, width / 2, depth / 2, -depth / 2, 0, 1.1);
	camera.rotation.x = Math.PI / 2;
	camera.layers.set(SHADOW_LAYER);
	group.add(camera);

	const depthMaterial = new THREE.MeshDepthMaterial();
	depthMaterial.onBeforeCompile = (shader) => {
		shader.fragmentShader = shader.fragmentShader.replace(
			"gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );",
			"gl_FragColor = vec4( vec3( 0.0 ), ( 1.0 - fragCoordZ ) * 1.15 );",
		);
	};
	depthMaterial.depthTest = false;
	depthMaterial.depthWrite = false;

	const horizontal = new THREE.ShaderMaterial(HorizontalBlurShader);
	horizontal.depthTest = false;
	const vertical = new THREE.ShaderMaterial(VerticalBlurShader);
	vertical.depthTest = false;

	const blur = (amount: number) => {
		blurPlane.visible = true;
		blurPlane.material = horizontal;
		horizontal.uniforms.tDiffuse.value = target.texture;
		horizontal.uniforms.h.value = amount / 256;
		renderer.setRenderTarget(blurTarget);
		renderer.render(blurPlane, camera);
		blurPlane.material = vertical;
		vertical.uniforms.tDiffuse.value = blurTarget.texture;
		vertical.uniforms.v.value = amount / 256;
		renderer.setRenderTarget(target);
		renderer.render(blurPlane, camera);
		blurPlane.visible = false;
	};

	return () => {
		const background = scene.background;
		scene.background = null;
		scene.overrideMaterial = depthMaterial;
		const alpha = renderer.getClearAlpha();
		renderer.setClearAlpha(0);
		renderer.setRenderTarget(target);
		renderer.clear();
		renderer.render(scene, camera);
		scene.overrideMaterial = null;
		blur(2.2);
		blur(0.9);
		renderer.setRenderTarget(null);
		renderer.setClearAlpha(alpha);
		scene.background = background;
	};
}

async function start(rootEl: HTMLElement, stageEl: HTMLElement): Promise<void> {
	const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	const pieces: Piece[] = JSON.parse(stageEl.dataset.pieces ?? "[]");
	const hotspots = new Map<string, HTMLElement>();
	for (const el of rootEl.querySelectorAll<HTMLElement>("[data-hotspot]")) hotspots.set(el.dataset.hotspot ?? "", el);

	const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
	renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
	renderer.outputColorSpace = THREE.SRGBColorSpace;
	renderer.toneMapping = THREE.NeutralToneMapping;
	renderer.toneMappingExposure = 1.0;
	renderer.shadowMap.enabled = true;
	renderer.shadowMap.type = THREE.PCFShadowMap;
	renderer.domElement.className = "hero__canvas";
	renderer.domElement.setAttribute("aria-hidden", "true");

	const scene = new THREE.Scene();
	scene.background = new THREE.Color(0xeee8df);
	const pmrem = new THREE.PMREMGenerator(renderer);
	scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
	scene.environmentIntensity = 0.6;

	const sun = new THREE.DirectionalLight(0xfff8f0, 1.9);
	sun.position.set(3.2, 4.2, 3.4);
	sun.target.position.set(0, 0.4, -0.6);
	sun.castShadow = true;
	sun.shadow.mapSize.set(1024, 1024);
	sun.shadow.camera.left = -3.5;
	sun.shadow.camera.right = 3.5;
	sun.shadow.camera.top = 3;
	sun.shadow.camera.bottom = -1.5;
	sun.shadow.camera.near = 1;
	sun.shadow.camera.far = 12;
	sun.shadow.radius = 6;
	sun.shadow.bias = -0.0006;
	sun.shadow.normalBias = 0.02;
	scene.add(sun, sun.target);

	const glow = new THREE.SpotLight(0xffd6a8, 2.2, 3.2, 0.9, 0.85, 1.6);
	scene.add(glow, glow.target);

	scene.add(new THREE.HemisphereLight(0xffffff, 0xd0c4b2, 0.5));

	buildRoom(scene);

	const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 60);
	const target = new THREE.Vector3(0.05, 0.62, -0.35);

	const loader = new GLTFLoader();
	const loaded = await Promise.all(
		pieces.map(async (piece) => {
			const gltf = await loader.loadAsync(piece.url);
			const object = gltf.scene;
			if (piece.variant) await selectVariant(object, gltf.parser, piece.variant);
			const lights: THREE.Object3D[] = [];
			object.traverse((child) => {
				if ((child as THREE.Light).isLight) lights.push(child);
				const mesh = child as THREE.Mesh;
				if (mesh.isMesh) {
					mesh.castShadow = true;
					mesh.receiveShadow = true;
					mesh.layers.enable(SHADOW_LAYER);
				}
			});
			for (const light of lights) light.removeFromParent();
			object.position.set(...piece.position);
			object.rotation.y = piece.rotationY;
			scene.add(object);
			return { piece, object };
		}),
	);

	const lamp = loaded.find((entry) => entry.piece.key === "lamp");
	if (lamp) {
		const p = lamp.object.position;
		glow.position.set(p.x, p.y - 0.12, p.z + 0.18);
		glow.target.position.set(p.x, p.y - 1.4, WALL_Z);
		const bulb = new THREE.PointLight(0xffd6a8, 0.5, 1.6, 1.8);
		bulb.position.set(p.x, p.y - 0.15, p.z + 0.16);
		scene.add(bulb);
	}

	const renderShadows = contactShadows(renderer, scene);
	renderShadows();
	// Lights and furniture never move, so the sun's shadow map is drawn once, not every frame.
	renderer.shadowMap.autoUpdate = false;
	renderer.shadowMap.needsUpdate = true;

	stageEl.append(renderer.domElement);

	/* ---------- Framing ---------- */

	const base = { azimuth: -0.3, polar: 1.33, radius: 7 };
	const live = { azimuth: base.azimuth, polar: base.polar, radius: base.radius + (reduceMotion ? 0 : 1.6) };
	const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
	let width = 1;
	let height = 1;
	let shift = 0;

	const overlay = window.matchMedia("(min-width: 1024px)");
	const resize = () => {
		const rect = stageEl.getBoundingClientRect();
		width = Math.max(1, Math.round(rect.width));
		height = Math.max(1, Math.round(rect.height));
		renderer.setSize(width, height, false);
		camera.aspect = width / height;
		// Laptop: the copy overlays the left of the stage, so the room is framed into the right two thirds.
		const wide = overlay.matches && width / height > 1.25;
		const vertical = THREE.MathUtils.degToRad(camera.fov);
		const horizontal = 2 * Math.atan(Math.tan(vertical / 2) * camera.aspect);
		const sceneWidth = wide ? 4.4 : 4.1;
		const usable = wide ? 0.66 : 1;
		const fitWidth = sceneWidth / 2 / Math.tan((horizontal * usable) / 2);
		const fitHeight = (wide ? 2.2 : 1.9) / 2 / Math.tan(vertical / 2);
		base.radius = Math.max(fitWidth, fitHeight) * 1.02;
		target.set(wide ? 0.05 : 0.02, wide ? 0.62 : 0.86, -0.35);
		shift = wide ? -width * 0.17 : 0;
		if (shift) camera.setViewOffset(width, height, shift, 0, width, height);
		else camera.clearViewOffset();
		camera.updateProjectionMatrix();
		if (!gsap.isTweening(live)) live.radius = base.radius;
	};
	resize();
	new ResizeObserver(() => {
		resize();
		if (!running) frame(performance.now());
	}).observe(stageEl);

	/* On slow GPUs the scene stops drifting and only redraws when something changes. */
	let lowPower = false;
	let pending = false;
	const requestFrame = () => {
		if (running || pending) return;
		pending = true;
		requestAnimationFrame((now) => {
			pending = false;
			frame(now);
		});
	};

	stageEl.addEventListener("pointermove", (event) => {
		const rect = stageEl.getBoundingClientRect();
		pointer.tx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
		pointer.ty = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
		if (lowPower) {
			pointer.x = pointer.tx;
			pointer.y = pointer.ty;
			requestFrame();
		}
	});
	stageEl.addEventListener("pointerleave", () => {
		pointer.tx = 0;
		pointer.ty = 0;
		if (lowPower) {
			pointer.x = 0;
			pointer.y = 0;
			requestFrame();
		}
	});

	const projected = new THREE.Vector3();
	const placeHotspots = () => {
		for (const { piece } of loaded) {
			const el = hotspots.get(piece.key);
			if (!el) continue;
			projected.set(...piece.anchor).project(camera);
			const x = (projected.x * 0.5 + 0.5) * width;
			const y = (-projected.y * 0.5 + 0.5) * height;
			el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
		}
	};

	let running = false;
	let visible = true;
	const started = performance.now();

	const frame = (now: number) => {
		const t = (now - started) / 1000;
		pointer.x += (pointer.tx - pointer.x) * 0.05;
		pointer.y += (pointer.ty - pointer.y) * 0.05;
		const drift = reduceMotion || lowPower ? 0 : 1;
		const sway = reduceMotion ? 0 : 1;
		const azimuth = live.azimuth + drift * Math.sin(t * 0.13) * 0.05 + sway * pointer.x * 0.07;
		const polar = live.polar + drift * Math.sin(t * 0.09) * 0.015 + sway * pointer.y * 0.03;
		const radius = live.radius;
		camera.position.set(
			target.x + radius * Math.sin(polar) * Math.sin(azimuth),
			target.y + radius * Math.cos(polar),
			target.z + radius * Math.sin(polar) * Math.cos(azimuth),
		);
		camera.lookAt(target);
		renderer.render(scene, camera);
		placeHotspots();
	};

	const deltas: number[] = [];
	let last = 0;
	const loop = (now: number) => {
		if (!running) return;
		frame(now);
		if (last) deltas.push(now - last);
		last = now;
		if (deltas.length === 20) {
			const sorted = [...deltas].sort((a, b) => a - b);
			if ((sorted[10] ?? 0) > 40) {
				lowPower = true;
				running = false;
				renderer.setPixelRatio(1);
				resize();
				// Let the dolly-in finish on demand, then stay still until the pointer moves.
				gsap.to(live, { radius: base.radius, duration: 0.6, ease: "power2.out", onUpdate: requestFrame, overwrite: true });
				return;
			}
		}
		requestAnimationFrame(loop);
	};
	const play = () => {
		if (running || reduceMotion || lowPower || !visible || document.hidden) return;
		running = true;
		last = 0;
		requestAnimationFrame(loop);
	};
	const pause = () => {
		running = false;
	};

	new IntersectionObserver(([entry]) => {
		visible = Boolean(entry?.isIntersecting);
		if (visible) play();
		else pause();
	}).observe(stageEl);
	document.addEventListener("visibilitychange", () => (document.hidden ? pause() : play()));

	if (reduceMotion) {
		frame(0);
	} else {
		live.radius = base.radius + 1.6;
		// Time-based even when a slow GPU drops frames, so the dolly-in always finishes on time.
		gsap.ticker.lagSmoothing(0);
		gsap.to(live, { radius: base.radius, duration: 2.4, ease: "power3.out" });
		play();
	}

	stageEl.classList.add("is-ready");
	rootEl.classList.add("is-live");
}

if (root && stage) {
	if (supportsWebGL()) {
		start(root, stage).catch(() => {
			root.classList.add("is-static");
		});
	} else {
		root.classList.add("is-static");
	}
}
