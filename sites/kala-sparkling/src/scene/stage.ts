/**
 * Renderer, environment and lights shared by the scroll story, the flavour viewer and the PNG export.
 * Chrome needs something to reflect, so the scene environment is a RoomEnvironment through PMREM.
 */
import {
	ACESFilmicToneMapping,
	Color,
	DirectionalLight,
	type Material,
	Mesh,
	PerspectiveCamera,
	PMREMGenerator,
	Scene,
	type Texture,
	WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

export interface Stage {
	renderer: WebGLRenderer;
	scene: Scene;
	camera: PerspectiveCamera;
	rimLeft: DirectionalLight;
	rimRight: DirectionalLight;
	/** Fits the drawing buffer to the canvas box; returns true when the size changed. */
	resize(): boolean;
	render(): void;
	dispose(): void;
}

export const isPhone = (): boolean => matchMedia("(pointer: coarse)").matches && Math.min(screen.width, screen.height) < 600;

export function createStage(canvas: HTMLCanvasElement, options: { preserveDrawingBuffer?: boolean; pixelRatio?: number } = {}): Stage {
	const renderer = new WebGLRenderer({
		canvas,
		antialias: true,
		alpha: true,
		powerPreference: "high-performance",
		preserveDrawingBuffer: options.preserveDrawingBuffer ?? false,
	});
	renderer.setPixelRatio(options.pixelRatio ?? Math.min(window.devicePixelRatio || 1, isPhone() ? 1.5 : 2));
	renderer.toneMapping = ACESFilmicToneMapping;
	renderer.toneMappingExposure = 1.05;
	renderer.setClearColor(0x000000, 0);

	const scene = new Scene();
	const pmrem = new PMREMGenerator(renderer);
	const room = new RoomEnvironment();
	const environment: Texture = pmrem.fromScene(room, 0.04).texture;
	room.traverse((object) => {
		if (!(object instanceof Mesh)) return;
		object.geometry.dispose();
		const materials: Material[] = Array.isArray(object.material) ? object.material : [object.material];
		for (const material of materials) material.dispose();
	});

	const camera = new PerspectiveCamera(26, 1, 1, 400);
	camera.position.set(0, 0, 40);

	const key = new DirectionalLight(new Color("#fff4e6"), 1.4);
	key.position.set(6, 9, 12);
	const rimLeft = new DirectionalLight(new Color("#ffffff"), 7);
	rimLeft.position.set(-9, 5, -10);
	const rimRight = new DirectionalLight(new Color("#ffffff"), 5);
	rimRight.position.set(9, 2, -10);
	scene.add(key, rimLeft, rimRight);

	let width = 0;
	let height = 0;

	return {
		renderer,
		scene,
		camera,
		rimLeft,
		rimRight,
		resize() {
			const box = canvas.getBoundingClientRect();
			const w = Math.max(1, Math.round(box.width));
			const h = Math.max(1, Math.round(box.height));
			if (w === width && h === height) return false;
			width = w;
			height = h;
			renderer.setSize(w, h, false);
			camera.aspect = w / h;
			camera.updateProjectionMatrix();
			return true;
		},
		render() {
			renderer.render(scene, camera);
		},
		dispose() {
			environment.dispose();
			pmrem.dispose();
			renderer.dispose();
			renderer.forceContextLoss();
		},
	};
}

/** Camera distance at which an object `size` units tall fills `fraction` of the view height. */
export function distanceFor(camera: PerspectiveCamera, size: number, fraction: number): number {
	const half = (camera.fov * Math.PI) / 360;
	return size / fraction / (2 * Math.tan(half));
}

/** World-space height of the view at `distance` from the camera. */
export function viewHeight(camera: PerspectiveCamera, distance: number): number {
	return 2 * distance * Math.tan((camera.fov * Math.PI) / 360);
}

export const easeInOut = (t: number): number => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const clamp01 = (t: number): number => Math.min(1, Math.max(0, t));
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
