/**
 * One garment hanging from a short piece of rail on the studio stage, with its print zones: used by
 * the configurator (orbit, zoom and view buttons), the product preview, the home story and the poster
 * export. Models load asynchronously; the newest design always wins, and the old garment stays on
 * screen until the new one is ready. Renders on demand: frames are drawn only while something moves
 * (a drag, damping, a view tween, the turntable or the hanger settling), then it sleeps.
 */
import type { Group } from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { colorById } from "../data/catalog";
import type { ZoneId } from "../data/zones";
import type { Assets, Design } from "../lib/design";
import { createFabricKit, createGarment, createRail, type FabricKit, type Garment, type GarmentAsset, type HangerAsset, hookTop, loadGarmentAsset, loadHangerAsset } from "./garment";
import { createPrintSet, type PrintSet } from "./printset";
import { loadPrintFonts, onImagesReady } from "./prints";
import { clamp01, createStage, distanceFor, isPhone, type Stage } from "./stage";

export type View = "front" | "back" | "side";

const VIEW_AZIMUTH: Record<View, number> = { front: 0, back: Math.PI, side: Math.PI * 0.38 };
const ZONES: ZoneId[] = ["front", "back", "sleeve"];
const easeInOut = (t: number): number => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/** Pendulum of a garment on its hook: about 1.3 s per swing, lightly damped. */
const SWING_OMEGA = 4.8;
const SWING_DAMPING = 1.3;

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
	/** Share of the view height the garment and hanger fill. */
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
	private prints?: PrintSet;
	private rail?: { group: Group; dispose(): void };
	private design?: Design;
	private assets: Assets = {};
	private loadToken = 0;
	private frame = 0;
	private last = 0;
	private tween?: { from: number; to: number; start: number; duration: number; polarFrom: number; polarTo: number };
	/** Turntable speed (1 is the normal pace, 0 stops it); the home story pauses it while it turns the shirt itself. */
	spin: number;
	private spinTime = 0;
	private spinBase = 0;
	private spinning = false;
	private swingAngle = 0;
	private swingVelocity = 0;
	private reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
	private visible = true;
	private radius = 2.4;
	private targetY = -0.35;
	private disposed = false;
	private cleanups: (() => void)[] = [];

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
			controls.minPolarAngle = Math.PI * 0.32;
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
	 * Applies a design. When the garment type changes, its model loads first and the current garment
	 * stays on screen until then; a design applied later always wins. Pass `only` while a print is being
	 * dragged so just that zone's canvas is redrawn. Resolves once the design is on screen.
	 */
	async setDesign(design: Design, assets: Assets = this.assets, only?: ZoneId): Promise<void> {
		if (this.disposed) return;
		this.design = design;
		this.assets = assets;
		// Every call takes a ticket, so a model still loading for an older design never replaces a newer one.
		const token = ++this.loadToken;
		if (!this.garment || this.garment.id !== design.garment) {
			const [asset, hanger] = await Promise.all([loadGarmentAsset(design.garment), loadHangerAsset()]);
			if (this.disposed || token !== this.loadToken || !this.design) return;
			this.build(asset, hanger);
			// A fresh garment has blank canvases: draw every zone, whatever the last call asked for.
			this.apply();
			return;
		}
		this.apply(only);
	}

	private apply(only?: ZoneId): void {
		const design = this.design;
		if (!design || !this.garment || this.garment.id !== design.garment) return;
		const color = colorById(design.color);
		this.garment.setFabric(color.hex, Boolean(color.heather));
		this.garment.setInk(design.method);
		this.redrawPrints(only);
		this.requestRender();
	}

	private build(asset: GarmentAsset, hanger: HangerAsset): void {
		const previous = this.garment;
		const yaw = previous?.yaw.rotation.y ?? 0;
		if (previous) {
			this.stage.subject.remove(previous.group);
			previous.dispose();
		}
		this.prints?.dispose();
		const scale = (this.options.printScale ?? 1) * (isPhone() ? 0.75 : 1);
		this.prints = createPrintSet(asset.id, scale, this.stage.renderer.capabilities.getMaxAnisotropy());
		this.garment = createGarment(asset, hanger, this.kit, this.prints.textures);
		this.garment.yaw.rotation.y = yaw;
		this.stage.subject.add(this.garment.group);
		this.rail?.dispose();
		if (this.rail) this.stage.subject.remove(this.rail.group);
		const { min, max } = asset.bounds;
		this.rail = createRail(Math.max(max[0] - min[0], 0.5) + 0.22);
		this.stage.subject.add(this.rail.group);
		this.stage.setFloor(min[1] - 0.05);
		// A new garment lands on the rail and settles, unless motion is unwelcome.
		if (previous && !this.reduced) this.swingVelocity = 0.35;
		this.fit();
	}

	redrawPrints(only?: ZoneId): void {
		if (!this.design || !this.garment || !this.prints || this.prints.garment !== this.design.garment) return;
		this.prints.draw(this.design, this.assets, only);
		for (const zone of only ? [only] : ZONES) this.garment.setZoneVisible(zone, this.design.zones[zone].length > 0);
	}

	/** Frames the hanging garment from the hook to the hem and sets the zoom limits around that distance. */
	fit(): void {
		if (!this.garment) return;
		const camera = this.stage.camera;
		const { min, max } = this.garment.bounds;
		const top = hookTop() + 0.02;
		const height = top - min[1];
		const width = Math.max(Math.abs(min[0]), Math.abs(max[0])) * 2 + 0.24;
		const fill = this.options.fill ?? 0.8;
		const distance = Math.max(distanceFor(camera, height, fill), distanceFor(camera, width, fill * camera.aspect));
		this.radius = distance;
		this.targetY = (top + min[1]) / 2;
		const offset = camera.position.clone().setY(camera.position.y - (this.controls?.target.y ?? this.targetY));
		if (offset.lengthSq() < 1e-6) offset.set(0, 0, 1);
		offset.setLength(distance);
		camera.position.set(offset.x, offset.y + this.targetY, offset.z);
		camera.lookAt(0, this.targetY, 0);
		if (this.controls) {
			this.controls.minDistance = distance * 0.5;
			this.controls.maxDistance = distance * 1.3;
			this.controls.target.set(0, this.targetY, 0);
			this.controls.update();
		}
	}

	/** Turns the camera to a named view around the garment. */
	setView(view: View): void {
		const offset = this.stage.camera.position.clone().setY(this.stage.camera.position.y - this.targetY);
		const radius = offset.length();
		const current = Math.atan2(offset.x, offset.z);
		let target = VIEW_AZIMUTH[view];
		while (target - current > Math.PI) target -= Math.PI * 2;
		while (target - current < -Math.PI) target += Math.PI * 2;
		const polar = Math.acos(offset.y / radius);
		const polarTo = view === "side" ? Math.PI * 0.42 : Math.PI * 0.48;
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
		camera.position.set(radius * Math.sin(polar) * Math.sin(azimuth), this.targetY + radius * Math.cos(polar), radius * Math.sin(polar) * Math.cos(azimuth));
		camera.lookAt(0, this.targetY, 0);
		this.controls?.update();
	}

	/** Points the camera at the garment from an azimuth and polar angle at the fitted distance, for exports. */
	aim(azimuth: number, polar = Math.PI * 0.48, distanceScale = 1): void {
		this.placeCamera(azimuth, polar, this.radius * distanceScale);
	}

	/** Zooms by a factor within the orbit limits, for the zoom buttons. */
	zoom(factor: number): void {
		const camera = this.stage.camera;
		const min = this.controls?.minDistance ?? this.radius * 0.5;
		const max = this.controls?.maxDistance ?? this.radius * 1.3;
		const offset = camera.position.clone().setY(camera.position.y - this.targetY);
		offset.setLength(Math.min(max, Math.max(min, offset.length() * factor)));
		camera.position.set(offset.x, offset.y + this.targetY, offset.z);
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
			const offset = this.stage.camera.position.clone().setY(this.stage.camera.position.y - this.targetY);
			this.placeCamera(this.tween.from + (this.tween.to - this.tween.from) * e, this.tween.polarFrom + (this.tween.polarTo - this.tween.polarFrom) * e, offset.length());
			if (t >= 1) this.tween = undefined;
			moving = true;
		}
		if (this.controls?.update()) moving = true;
		const garment = this.garment;
		if (garment) {
			if (this.spin && this.visible && !document.hidden) {
				if (!this.spinning) {
					this.spinning = true;
					this.spinTime = 0;
					this.spinBase = garment.yaw.rotation.y;
				}
				this.spinTime += dt * this.spin;
				garment.yaw.rotation.y = this.spinBase + turntableYaw(this.spinTime);
				moving = true;
			} else {
				this.spinning = false;
			}
			if (Math.abs(this.swingAngle) > 1e-4 || Math.abs(this.swingVelocity) > 1e-4) {
				const accel = -SWING_OMEGA * SWING_OMEGA * this.swingAngle - SWING_DAMPING * this.swingVelocity;
				this.swingVelocity += accel * dt;
				this.swingAngle += this.swingVelocity * dt;
				garment.swing.rotation.z = this.swingAngle;
				moving = true;
			}
		}
		if (this.visible) {
			this.stage.render();
			// Only frames with a garment count: the poster stays until the model is on screen.
			if (garment) this.options.onFrame?.();
		}
		if (moving && this.visible && !document.hidden) {
			this.frame = requestAnimationFrame((time) => this.tick(time));
		}
	}

	/** Renders a view and returns a square image of the garment, for cart thumbnails. */
	snapshot(view: View = "front", size = 480, type = "image/webp"): string {
		const camera = this.stage.camera;
		const saved = camera.position.clone();
		const swing = this.garment?.swing.rotation.z ?? 0;
		if (this.garment) this.garment.swing.rotation.z = 0;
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
		if (this.garment) this.garment.swing.rotation.z = swing;
		camera.position.copy(saved);
		camera.lookAt(0, this.targetY, 0);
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
		this.prints?.dispose();
		this.rail?.dispose();
		this.kit.dispose();
		this.stage.dispose();
	}
}
