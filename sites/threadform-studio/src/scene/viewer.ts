/**
 * One garment on the studio stage with its print zones: used by the configurator (orbit, zoom and
 * view buttons), the product preview and the home hero. Renders on demand: a frame is drawn only
 * while something moves (a drag, damping, a view tween or the slow hero spin), then it sleeps.
 */
import { CanvasTexture, SRGBColorSpace } from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { colorById, type ZoneId } from "../data/catalog";
import type { Assets, Design } from "../lib/design";
import { createFabricKit, createGarment, type FabricKit, type Garment, zoneSize } from "./garment";
import { drawZone, loadPrintFonts, onImagesReady, PX_PER_CM } from "./prints";
import { clamp01, createStage, distanceFor, isPhone, type Stage } from "./stage";

export type View = "front" | "back" | "side";

const VIEW_AZIMUTH: Record<View, number> = { front: 0, back: Math.PI, side: Math.PI * 0.38 };
const ZONES: ZoneId[] = ["front", "back", "sleeve"];
const easeInOut = (t: number): number => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/**
 * The idle turntable: a gentle sway facing the viewer, an eased half turn to show the back, a short
 * hold, then an eased half turn home. The garment is edge-on for well under a second per cycle.
 */
function turntableYaw(time: number): number {
	const period = 7.5;
	const turn = Math.floor(time / period);
	const t = time - turn * period;
	const base = turn * Math.PI * 2;
	if (t < 3.5) return base + 0.38 * Math.sin((t / 3.5) * Math.PI * 2);
	if (t < 5) return base + Math.PI * easeInOut((t - 3.5) / 1.5);
	if (t < 5.5) return base + Math.PI;
	return base + Math.PI + Math.PI * easeInOut((t - 5.5) / 2);
}

export interface ViewerOptions {
	/** Drag to orbit, wheel or pinch to zoom. */
	controls?: boolean;
	/** Turntable speed: 1 is the normal pace. */
	spin?: number;
	/** Share of the view height the garment fills. */
	fill?: number;
	/** Lowers the print canvas resolution, for small previews. */
	printScale?: number;
	preserveDrawingBuffer?: boolean;
	pixelRatio?: number;
	/** Called after every drawn frame. */
	onFrame?: () => void;
}

export class GarmentViewer {
	readonly stage: Stage;
	readonly kit: FabricKit;
	garment?: Garment;
	controls?: OrbitControls;
	private canvases = {} as Record<ZoneId, HTMLCanvasElement>;
	private textures = {} as Record<ZoneId, CanvasTexture>;
	private design?: Design;
	private assets: Assets = {};
	private frame = 0;
	private last = 0;
	private tween?: { from: number; to: number; start: number; duration: number; polarFrom: number; polarTo: number };
	/** Turntable speed (1 is the normal pace, 0 stops it); the home story pauses it while it turns the shirt itself. */
	spin: number;
	private spinTime = 0;
	private spinBase = 0;
	private spinning = false;
	private reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
	private visible = true;
	private radius = 200;
	private disposed = false;
	private cleanups: (() => void)[] = [];
	/** Extra yaw on the garment itself, for scroll-driven turns. */
	yaw = 0;

	constructor(
		readonly canvas: HTMLCanvasElement,
		private options: ViewerOptions = {},
	) {
		this.stage = createStage(canvas, { preserveDrawingBuffer: options.preserveDrawingBuffer, pixelRatio: options.pixelRatio });
		this.kit = createFabricKit(this.stage.renderer.capabilities.getMaxAnisotropy());
		this.spin = this.reduced ? 0 : (options.spin ?? 0);
		if (options.controls) {
			const controls = new OrbitControls(this.stage.camera, canvas);
			controls.enablePan = false;
			controls.enableDamping = true;
			controls.dampingFactor = 0.08;
			controls.rotateSpeed = 0.8;
			controls.zoomSpeed = 0.7;
			controls.minPolarAngle = Math.PI * 0.3;
			controls.maxPolarAngle = Math.PI * 0.6;
			controls.addEventListener("change", () => this.requestRender());
			controls.addEventListener("start", () => {
				this.tween = undefined;
				canvas.dataset.dragging = "true";
			});
			controls.addEventListener("end", () => delete canvas.dataset.dragging);
			this.controls = controls;
		}
		const observer = new ResizeObserver(() => {
			if (this.stage.resize()) {
				this.fit();
				this.requestRender();
			}
		});
		observer.observe(canvas);
		const io = new IntersectionObserver((entries) => {
			this.visible = entries.some((entry) => entry.isIntersecting);
			if (this.visible) this.requestRender();
		});
		io.observe(canvas);
		const offImages = onImagesReady(() => {
			this.redrawPrints();
			this.requestRender();
		});
		const onVisibility = () => {
			if (!document.hidden) this.requestRender();
		};
		document.addEventListener("visibilitychange", onVisibility);
		// Free the GPU as soon as the page goes away; a page restored from the back-forward cache rebuilds.
		const onPageHide = (event: PageTransitionEvent) => {
			if (!event.persisted) this.dispose();
		};
		window.addEventListener("pagehide", onPageHide);
		this.cleanups.push(
			() => observer.disconnect(),
			() => io.disconnect(),
			offImages,
			() => document.removeEventListener("visibilitychange", onVisibility),
			() => window.removeEventListener("pagehide", onPageHide),
		);
		this.stage.resize();
		void loadPrintFonts().then(() => {
			this.redrawPrints();
			this.requestRender();
		});
	}

	/**
	 * Applies a design: rebuilds the garment if its type changed, then recolours and redraws prints.
	 * Pass `only` while dragging so just that zone's canvas is redrawn and uploaded.
	 */
	setDesign(design: Design, assets: Assets = this.assets, only?: ZoneId): void {
		if (this.disposed) return;
		const rebuild = !this.garment || this.garment.id !== design.garment;
		this.design = design;
		this.assets = assets;
		if (rebuild) this.build();
		const color = colorById(design.color);
		this.garment?.setFabric(color.hex, Boolean(color.heather));
		this.garment?.setInk(design.method);
		this.redrawPrints(rebuild ? undefined : only);
		this.requestRender();
	}

	private build(): void {
		if (!this.design) return;
		const yaw = this.garment?.group.rotation.y ?? 0;
		if (this.garment) {
			this.stage.subject.remove(this.garment.group);
			this.garment.dispose();
		}
		for (const zone of ZONES) this.textures[zone]?.dispose();
		const scale = (this.options.printScale ?? 1) * (isPhone() ? 0.75 : 1);
		for (const zone of ZONES) {
			const size = zoneSize(this.design.garment, zone);
			const canvas = this.canvases[zone] ?? document.createElement("canvas");
			canvas.width = Math.round(size.width * PX_PER_CM * scale);
			canvas.height = Math.round(size.height * PX_PER_CM * scale);
			this.canvases[zone] = canvas;
			const texture = new CanvasTexture(canvas);
			texture.colorSpace = SRGBColorSpace;
			texture.anisotropy = Math.min(8, this.stage.renderer.capabilities.getMaxAnisotropy());
			this.textures[zone] = texture;
		}
		this.garment = createGarment(this.design.garment, this.kit, this.textures);
		this.garment.group.rotation.y = yaw;
		this.stage.subject.add(this.garment.group);
		this.stage.setFloor(this.garment.floor);
		this.fit();
	}

	redrawPrints(only?: ZoneId): void {
		if (!this.design || !this.garment) return;
		for (const zone of only ? [only] : ZONES) {
			const canvas = this.canvases[zone];
			const ctx = canvas?.getContext("2d");
			if (!canvas || !ctx) continue;
			drawZone(ctx, this.design.zones[zone], zoneSize(this.design.garment, zone), this.assets, colorById(this.design.color).hex);
			const texture = this.textures[zone];
			if (texture) texture.needsUpdate = true;
		}
	}

	/** Frames the garment and sets the zoom limits around that distance. */
	fit(): void {
		if (!this.garment) return;
		const camera = this.stage.camera;
		const fill = this.options.fill ?? 0.8;
		const byHeight = distanceFor(camera, this.garment.height + 8, fill);
		const byWidth = distanceFor(camera, this.garment.width + 6, fill * camera.aspect);
		const distance = Math.max(byHeight, byWidth);
		this.radius = distance;
		const direction = camera.position.clone().normalize();
		if (direction.lengthSq() === 0) direction.set(0, 0, 1);
		camera.position.copy(direction.multiplyScalar(distance));
		camera.lookAt(0, 0, 0);
		if (this.controls) {
			this.controls.minDistance = distance * 0.55;
			this.controls.maxDistance = distance * 1.3;
			this.controls.target.set(0, 0, 0);
			this.controls.update();
		}
	}

	/** Turns the camera to a named view around the garment. */
	setView(view: View): void {
		const camera = this.stage.camera;
		const offset = camera.position.clone();
		const radius = offset.length();
		const current = Math.atan2(offset.x, offset.z);
		let target = VIEW_AZIMUTH[view];
		while (target - current > Math.PI) target -= Math.PI * 2;
		while (target - current < -Math.PI) target += Math.PI * 2;
		const polar = Math.acos(offset.y / radius);
		const polarTo = view === "side" ? Math.PI * 0.36 : Math.PI * 0.48;
		if (this.reduced) {
			this.placeCamera(target, polarTo, radius);
			this.requestRender();
			return;
		}
		this.tween = { from: current, to: target, start: performance.now(), duration: 640, polarFrom: polar, polarTo };
		this.requestRender();
	}

	private placeCamera(azimuth: number, polar: number, radius: number): void {
		const camera = this.stage.camera;
		camera.position.set(radius * Math.sin(polar) * Math.sin(azimuth), radius * Math.cos(polar), radius * Math.sin(polar) * Math.cos(azimuth));
		camera.lookAt(0, 0, 0);
		this.controls?.update();
	}

	/** Points the camera at the garment from an azimuth and polar angle at the fitted distance, for exports. */
	aim(azimuth: number, polar = Math.PI * 0.48, distanceScale = 1): void {
		this.placeCamera(azimuth, polar, this.radius * distanceScale);
	}

	/** Zooms by a factor within the orbit limits, for the zoom buttons. */
	zoom(factor: number): void {
		const camera = this.stage.camera;
		const min = this.controls?.minDistance ?? this.radius * 0.55;
		const max = this.controls?.maxDistance ?? this.radius * 1.3;
		const length = Math.min(max, Math.max(min, camera.position.length() * factor));
		camera.position.setLength(length);
		this.controls?.update();
		this.requestRender();
	}

	requestRender(): void {
		if (this.disposed || this.frame) return;
		this.last = performance.now();
		this.frame = requestAnimationFrame((now) => this.tick(now));
	}

	private tick(now: number): void {
		this.frame = 0;
		if (this.disposed) return;
		const dt = Math.min(0.05, (now - this.last) / 1000);
		this.last = now;
		let moving = false;
		if (this.tween) {
			const t = clamp01((now - this.tween.start) / this.tween.duration);
			const e = easeInOut(t);
			const radius = this.stage.camera.position.length();
			this.placeCamera(this.tween.from + (this.tween.to - this.tween.from) * e, this.tween.polarFrom + (this.tween.polarTo - this.tween.polarFrom) * e, radius);
			if (t >= 1) this.tween = undefined;
			moving = true;
		}
		if (this.controls?.update()) moving = true;
		if (this.garment) {
			if (this.spin && this.visible && !document.hidden) {
				if (!this.spinning) {
					this.spinning = true;
					this.spinTime = 0;
					this.spinBase = this.garment.group.rotation.y;
				}
				this.spinTime += dt * this.spin;
				this.garment.group.rotation.y = this.spinBase + turntableYaw(this.spinTime);
				moving = true;
			} else {
				this.spinning = false;
			}
			this.stage.subject.rotation.y = this.yaw;
		}
		if (this.visible) {
			this.stage.render();
			this.options.onFrame?.();
		}
		if (moving && this.visible && !document.hidden) {
			this.frame = requestAnimationFrame((time) => this.tick(time));
		}
	}

	/** Renders the current view and returns a square image of the garment, for cart thumbnails. */
	snapshot(view: View = "front", size = 480, type = "image/webp"): string {
		const camera = this.stage.camera;
		const saved = camera.position.clone();
		this.placeCamera(VIEW_AZIMUTH[view], Math.PI * 0.48, this.radius);
		this.stage.render();
		const source = this.canvas;
		const side = Math.min(source.width, source.height);
		const out = document.createElement("canvas");
		out.width = size;
		out.height = size;
		const ctx = out.getContext("2d");
		if (!ctx) return "";
		ctx.fillStyle = "#e8e6de";
		ctx.fillRect(0, 0, size, size);
		ctx.drawImage(source, (source.width - side) / 2, (source.height - side) / 2, side, side, 0, 0, size, size);
		camera.position.copy(saved);
		camera.lookAt(0, 0, 0);
		this.controls?.update();
		this.stage.render();
		return out.toDataURL(type, 0.86);
	}

	dispose(): void {
		if (this.disposed) return;
		this.disposed = true;
		cancelAnimationFrame(this.frame);
		for (const cleanup of this.cleanups) cleanup();
		this.controls?.dispose();
		this.garment?.dispose();
		for (const zone of ZONES) this.textures[zone]?.dispose();
		this.kit.dispose();
		this.stage.dispose();
	}
}
