/**
 * Renderer, studio lighting, a RoomEnvironment through PMREM and a real contact shadow (the garment's
 * depth seen from the floor, blurred twice) shared by the hero, the configurator, product previews
 * and the poster export.
 */
import {
	Color,
	DirectionalLight,
	Group,
	HemisphereLight,
	Mesh,
	MeshBasicMaterial,
	MeshDepthMaterial,
	NeutralToneMapping,
	type Object3D,
	OrthographicCamera,
	PerspectiveCamera,
	PlaneGeometry,
	PMREMGenerator,
	Scene,
	ShaderMaterial,
	type Texture,
	WebGLRenderer,
	WebGLRenderTarget,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { HorizontalBlurShader } from "three/addons/shaders/HorizontalBlurShader.js";
import { VerticalBlurShader } from "three/addons/shaders/VerticalBlurShader.js";

export interface Stage {
	renderer: WebGLRenderer;
	scene: Scene;
	camera: PerspectiveCamera;
	/** Holds whatever should cast the contact shadow. */
	subject: Group;
	/** Moves the shadow plane to the floor height under the subject. */
	setFloor(y: number): void;
	resize(): boolean;
	render(): void;
	dispose(): void;
}

export const isPhone = (): boolean => matchMedia("(pointer: coarse)").matches && Math.min(screen.width, screen.height) < 600;

const SHADOW_SIZE = 120;
const SHADOW_HEIGHT = 26;

export function createStage(canvas: HTMLCanvasElement, options: { preserveDrawingBuffer?: boolean; pixelRatio?: number } = {}): Stage {
	const renderer = new WebGLRenderer({
		canvas,
		antialias: true,
		alpha: true,
		preserveDrawingBuffer: options.preserveDrawingBuffer ?? false,
		powerPreference: "high-performance",
	});
	renderer.setPixelRatio(options.pixelRatio ?? Math.min(window.devicePixelRatio || 1, isPhone() ? 1.5 : 2));
	renderer.toneMapping = NeutralToneMapping;
	renderer.toneMappingExposure = 1;
	renderer.setClearColor(0x000000, 0);

	const scene = new Scene();
	const pmrem = new PMREMGenerator(renderer);
	const room = new RoomEnvironment();
	const environment: Texture = pmrem.fromScene(room, 0.04).texture;
	scene.environment = environment;
	scene.environmentIntensity = 0.42;
	room.traverse((object: Object3D) => {
		if (object instanceof Mesh) {
			object.geometry.dispose();
			(object.material as MeshBasicMaterial).dispose();
		}
	});
	pmrem.dispose();

	const camera = new PerspectiveCamera(28, 1, 10, 900);
	camera.position.set(0, 4, 200);

	// Studio: a warm key from the upper left, a cool fill from the right and a rim that separates the shoulders.
	const key = new DirectionalLight(new Color("#fff3e4"), 2.6);
	key.position.set(-60, 90, 110);
	const fill = new DirectionalLight(new Color("#e8eeff"), 0.35);
	fill.position.set(90, 20, 60);
	const rim = new DirectionalLight(new Color("#ffffff"), 2.2);
	rim.position.set(30, 70, -120);
	const sky = new HemisphereLight(new Color("#ffffff"), new Color("#8f8a7e"), 0.3);
	scene.add(key, fill, rim, sky);

	const subject = new Group();
	scene.add(subject);

	// Contact shadow, after the three.js contact shadow example.
	const shadowGroup = new Group();
	scene.add(shadowGroup);
	const target = new WebGLRenderTarget(512, 512);
	target.texture.generateMipmaps = false;
	const blurTarget = new WebGLRenderTarget(512, 512);
	blurTarget.texture.generateMipmaps = false;
	const planeGeometry = new PlaneGeometry(SHADOW_SIZE, SHADOW_SIZE).rotateX(Math.PI / 2);
	const planeMaterial = new MeshBasicMaterial({ map: target.texture, opacity: 0.78, transparent: true, depthWrite: false });
	const plane = new Mesh(planeGeometry, planeMaterial);
	plane.renderOrder = 1;
	plane.scale.y = -1;
	const blurPlane = new Mesh(planeGeometry);
	blurPlane.visible = false;
	shadowGroup.add(plane, blurPlane);
	const shadowCamera = new OrthographicCamera(-SHADOW_SIZE / 2, SHADOW_SIZE / 2, SHADOW_SIZE / 2, -SHADOW_SIZE / 2, 0, SHADOW_HEIGHT);
	shadowCamera.rotation.x = Math.PI / 2;
	shadowGroup.add(shadowCamera);
	const depthMaterial = new MeshDepthMaterial();
	depthMaterial.onBeforeCompile = (shader) => {
		shader.fragmentShader = shader.fragmentShader.replace(
			"gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );",
			"gl_FragColor = vec4( vec3( 0.05, 0.04, 0.03 ), pow( 1.0 - fragCoordZ, 1.6 ) * 1.4 );",
		);
	};
	depthMaterial.depthTest = false;
	depthMaterial.depthWrite = false;
	const hBlur = new ShaderMaterial(HorizontalBlurShader);
	hBlur.depthTest = false;
	const vBlur = new ShaderMaterial(VerticalBlurShader);
	vBlur.depthTest = false;

	const blur = (amount: number) => {
		blurPlane.visible = true;
		blurPlane.material = hBlur;
		hBlur.uniforms.tDiffuse = { value: target.texture };
		hBlur.uniforms.h = { value: amount / 256 };
		renderer.setRenderTarget(blurTarget);
		renderer.render(blurPlane, shadowCamera);
		blurPlane.material = vBlur;
		vBlur.uniforms.tDiffuse = { value: blurTarget.texture };
		vBlur.uniforms.v = { value: amount / 256 };
		renderer.setRenderTarget(target);
		renderer.render(blurPlane, shadowCamera);
		blurPlane.visible = false;
	};

	const renderShadow = () => {
		plane.visible = false;
		const clearAlpha = renderer.getClearAlpha();
		renderer.setClearAlpha(0);
		scene.overrideMaterial = depthMaterial;
		renderer.setRenderTarget(target);
		renderer.clear();
		renderer.render(scene, shadowCamera);
		scene.overrideMaterial = null;
		blur(2.4);
		blur(0.9);
		renderer.setRenderTarget(null);
		renderer.setClearAlpha(clearAlpha);
		plane.visible = true;
	};

	let width = 0;
	let height = 0;
	return {
		renderer,
		scene,
		camera,
		subject,
		setFloor(y) {
			shadowGroup.position.y = y;
		},
		resize() {
			const w = canvas.clientWidth;
			const h = canvas.clientHeight;
			if (!w || !h || (w === width && h === height)) return false;
			width = w;
			height = h;
			renderer.setSize(w, h, false);
			camera.aspect = w / h;
			camera.updateProjectionMatrix();
			return true;
		},
		render() {
			renderShadow();
			renderer.render(scene, camera);
		},
		dispose() {
			target.dispose();
			blurTarget.dispose();
			planeGeometry.dispose();
			planeMaterial.dispose();
			depthMaterial.dispose();
			hBlur.dispose();
			vBlur.dispose();
			environment.dispose();
			renderer.dispose();
		},
	};
}

/** Camera distance at which an object `size` units tall fills `fraction` of the view height. */
export function distanceFor(camera: PerspectiveCamera, size: number, fraction: number): number {
	return size / fraction / 2 / Math.tan((camera.fov * Math.PI) / 360);
}

export const clamp01 = (t: number): number => Math.min(1, Math.max(0, t));
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
