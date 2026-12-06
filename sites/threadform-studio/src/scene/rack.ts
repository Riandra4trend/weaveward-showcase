/**
 * The home page clothes rack: every drop hangs on its hanger from one rail, turned side-on and packed
 * like clothes on a real rack, while the focused garment turns to face the visitor in room of its own.
 * Each garment is a pendulum on its hook: when the rail moves the garments lag, swing
 * and settle. Controls: drag or swipe with inertia and snap, horizontal wheel or trackpad, buttons and
 * arrow keys (wired by the host page through `next`, `prev` and `focus`), and a click on a garment.
 */
import { Mesh, Raycaster, Vector2 } from "three";
import { colorById, garmentById } from "../data/catalog";
import { PRODUCTS, productDesign } from "../data/products";
import type { Design } from "../lib/design";
import { createFabricKit, createGarment, createRail, type FabricKit, type Garment, garmentBounds, hookTop, loadGarmentAsset, loadHangerAsset } from "./garment";
import { createPrintSet, type PrintSet } from "./printset";
import { loadPrintFonts, onImagesReady } from "./prints";
import { createStage, isPhone, type Stage } from "./stage";

export interface RackItem {
	slug: string;
	name: string;
	design: Design;
	/** Garment, colour, weight and price for the line under the rail. */
	meta: string;
	price: number;
}

/** Rack order, picked for contrast between neighbours; the hero opens on the Kawung Tee. */
const RACK_ORDER = ["angklung-hoodie", "braga-long-sleeve", "ombak-boxy", "kota-kembang-tee", "kawung-tee", "tangkuban-boxy", "gunungan-hoodie", "dago-night-tee"];
export const RACK_START = 4;

export function rackItems(): RackItem[] {
	return RACK_ORDER.flatMap((slug) => {
		const product = PRODUCTS.find((item) => item.slug === slug);
		if (!product) return [];
		const garment = garmentById(product.garment);
		return [
			{
				slug,
				name: product.name,
				design: productDesign(product),
				meta: `${garment.name}, ${colorById(product.color).name}, ${product.weight} gsm`,
				price: product.price,
			},
		];
	});
}

export interface RackOptions {
	initial?: number;
	/** Garments slide in from the right on first view. */
	intro?: boolean;
	/** Pointer, wheel and click input on the canvas. */
	interactive?: boolean;
	preserveDrawingBuffer?: boolean;
	pixelRatio?: number;
	/** Called when the focused index changes, and once more with `settled` when the rail comes to rest. */
	onFocus?: (index: number, settled: boolean) => void;
	/** Called after the first frame is drawn. */
	onReady?: () => void;
}

interface Slot {
	item: RackItem;
	garment: Garment;
	prints: PrintSet;
	/** Front and back depth from the hanger plane and half the width, from the manifest. */
	front: number;
	back: number;
	halfWidth: number;
	/** Turn the focused garment to show its back when the back carries the print. */
	showBack: boolean;
	x: number;
	velocity: number;
	angle: number;
	angularVelocity: number;
	omega: number;
	phase: number;
}

const SIDE_YAW = (82 * Math.PI) / 180;
/** Clear space between the focused garment and its neighbours, metres. */
const FOCUS_MARGIN = 0.04;
/** Side-on garments press together like clothes on a full rail: their depths overlap this much at the tightest. */
const PRESS_MIN = 0.85;
/** On a wide stage the rack loosens to fill the rail, but never beyond this. */
const PRESS_MAX = 1.5;
/** Share of the stage width the rack spans on wide screens. */
const SPAN = 0.88;
/** Pendulum length to the garment's centre of mass, metres. */
const PENDULUM = 0.45;
const MAX_SWING = 0.2;
/** How much of the rail's acceleration reaches a garment through its hook (the hanger slides a little too). */
const COUPLING = 0.3;
const INTRO_SECONDS = 1.3;

const smooth = (t: number) => {
	const c = Math.min(1, Math.max(0, t));
	return c * c * (3 - 2 * c);
};
const easeOutCubic = (t: number) => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3;

export class Rack {
	readonly stage: Stage;
	readonly ready: Promise<void>;
	private kit: FabricKit;
	private slots: Slot[] = [];
	private rail = createRail(40, false);
	private focusNow: number;
	private focusVelocity = 0;
	private target: number;
	private dragging = false;
	private frame = 0;
	private idleTimer = 0;
	private last = 0;
	private time = 0;
	private introStart = -1;
	private visible = true;
	private disposed = false;
	private reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
	private lastIndex = -1;
	private settledIndex = -1;
	private press = 1;
	private viewHalfWidth = 1.5;
	private cleanups: (() => void)[] = [];
	private raycaster = new Raycaster();

	constructor(
		readonly canvas: HTMLCanvasElement,
		readonly items: RackItem[],
		private options: RackOptions = {},
	) {
		this.stage = createStage(canvas, { preserveDrawingBuffer: options.preserveDrawingBuffer, pixelRatio: options.pixelRatio, shadow: false });
		this.kit = createFabricKit(this.stage.renderer.capabilities.getMaxAnisotropy());
		this.focusNow = this.target = Math.min(items.length - 1, Math.max(0, options.initial ?? RACK_START));
		this.stage.subject.add(this.rail.group);
		this.ready = this.build();
		const resize = new ResizeObserver(() => {
			if (this.stage.resize()) {
				this.fit();
				this.requestRender();
			}
		});
		resize.observe(canvas);
		const io = new IntersectionObserver((entries) => {
			this.visible = entries.some((entry) => entry.isIntersecting);
			if (this.visible) this.requestRender();
		});
		io.observe(canvas);
		const onVisibility = () => {
			if (!document.hidden) this.requestRender();
		};
		document.addEventListener("visibilitychange", onVisibility);
		const onPageHide = (event: PageTransitionEvent) => {
			if (!event.persisted) this.dispose();
		};
		window.addEventListener("pagehide", onPageHide);
		const offImages = onImagesReady(() => {
			for (const slot of this.slots) this.drawPrints(slot);
			this.requestRender();
		});
		this.cleanups.push(
			() => resize.disconnect(),
			() => io.disconnect(),
			() => document.removeEventListener("visibilitychange", onVisibility),
			() => window.removeEventListener("pagehide", onPageHide),
			offImages,
		);
		if (options.interactive !== false) this.bindInput();
		this.stage.resize();
	}

	get index(): number {
		return Math.round(Math.min(this.items.length - 1, Math.max(0, this.target)));
	}

	focus(index: number): void {
		this.target = Math.min(this.items.length - 1, Math.max(0, Math.round(index)));
		this.settledIndex = -1;
		this.requestRender();
	}

	next(): void {
		this.focus(this.index + 1);
	}

	prev(): void {
		this.focus(this.index - 1);
	}

	/** Lays the rack out at rest and draws one frame immediately, for posters. */
	renderNow(): void {
		this.focusNow = this.target;
		this.focusVelocity = 0;
		for (const slot of this.slots) {
			slot.angle = 0;
			slot.angularVelocity = 0;
		}
		this.layout(0, false);
		this.stage.render();
	}

	private async build(): Promise<void> {
		const ids = [...new Set(this.items.map((item) => item.design.garment))];
		const [assets, hanger] = await Promise.all([Promise.all(ids.map((id) => loadGarmentAsset(id))), loadHangerAsset(), loadPrintFonts()]);
		if (this.disposed) return;
		const anisotropy = this.stage.renderer.capabilities.getMaxAnisotropy();
		const printScale = isPhone() ? 0.45 : 0.6;
		this.items.forEach((item, i) => {
			const asset = assets.find((entry) => entry.id === item.design.garment);
			if (!asset) return;
			const prints = createPrintSet(asset.id, printScale, anisotropy);
			const garment = createGarment(asset, hanger, this.kit, prints.textures);
			const color = colorById(item.design.color);
			garment.setFabric(color.hex, Boolean(color.heather));
			garment.setInk(item.design.method);
			const bounds = garmentBounds(asset.id);
			const slot: Slot = {
				item,
				garment,
				prints,
				front: Math.max(0.02, bounds.max[2]),
				back: Math.max(0.02, -bounds.min[2]),
				halfWidth: Math.max(Math.abs(bounds.min[0]), Math.abs(bounds.max[0])),
				showBack: item.design.zones.front.length === 0 && item.design.zones.back.length > 0,
				x: 0,
				velocity: 0,
				angle: 0,
				angularVelocity: 0,
				// Slightly different lengths, so the garments never swing in lockstep.
				omega: Math.sqrt(9.81 / (PENDULUM * (0.88 + ((i * 37) % 9) * 0.03))),
				phase: i * 1.7,
			};
			this.drawPrints(slot);
			this.stage.subject.add(garment.group);
			this.slots.push(slot);
		});
		this.fit();
		const intro = this.options.intro !== false && !this.reduced;
		this.introStart = intro ? -2 : -1;
		this.layout(0, false);
		for (const slot of this.slots) slot.velocity = 0;
		const firstFrame = Promise.withResolvers<void>();
		requestAnimationFrame(() => firstFrame.resolve());
		await firstFrame.promise;
		if (this.disposed) return;
		this.stage.render();
		this.options.onReady?.();
		this.options.onFocus?.(this.index, true);
		this.requestRender();
	}

	private drawPrints(slot: Slot): void {
		slot.prints.draw(slot.item.design, {});
		for (const zone of ["front", "back", "sleeve"] as const) slot.garment.setZoneVisible(zone, slot.item.design.zones[zone].length > 0);
	}

	/** Gap between garment i and i + 1 when both hang side-on, on the left of the focus (fronts facing right) or on the right. */
	private sideGap(i: number, side: "left" | "right"): number {
		const a = this.slots[i] as Slot;
		const b = this.slots[i + 1] as Slot;
		return (side === "left" ? a.front + b.back : a.back + b.front) * this.press;
	}

	/** Gap a focused garment needs from the neighbour on one side: its own half width plus the neighbour's depth facing it. */
	private focusGap(focused: Slot, neighbour: Slot): number {
		return focused.halfWidth + neighbour.front + FOCUS_MARGIN;
	}

	/**
	 * Frames the rack: on a wide stage the garments are as tall as the stage allows, from just under the rail
	 * to just above the product line, and the rack loosens to span most of the width; on a portrait phone
	 * the focused garment fills the view with its neighbours cut by the edges.
	 */
	private fit(): void {
		const camera = this.stage.camera;
		const bottom = Math.min(...this.items.map((item) => garmentBounds(item.design.garment).min[1])) - 0.02;
		const top = hookTop() + 0.03;
		// The page can keep a share of the stage free under the hems for the product line (--rack-reserve).
		const reserve = Math.min(0.5, Math.max(0, Number.parseFloat(getComputedStyle(this.canvas).getPropertyValue("--rack-reserve")) || 0));
		const tan = Math.tan((camera.fov * Math.PI) / 360);
		let distance = (top - bottom) / (1 - reserve) / 0.97 / 2 / tan;
		const focused = this.slots[this.index];
		const minHalfWidth = camera.aspect < 1 ? (focused?.halfWidth ?? 0.33) + 0.07 : 0.7;
		if (tan * distance * camera.aspect < minHalfWidth) distance = minHalfWidth / (tan * camera.aspect);
		this.viewHalfWidth = tan * distance * camera.aspect;
		const height = 2 * tan * distance;
		// Loosen the side-on spacing until the rack spans most of a wide stage, within real limits.
		if (this.slots.length > 2 && camera.aspect >= 1) {
			this.press = 1;
			let side = 0;
			for (let i = 0; i < this.slots.length - 1; i++) side += (this.sideGap(i, "left") + this.sideGap(i, "right")) / 2;
			const centre = Math.round((this.slots.length - 1) / 2);
			const focus = this.slots[centre] as Slot;
			const roomExtra = this.focusGap(focus, this.slots[centre - 1] as Slot) + this.focusGap(focus, this.slots[centre + 1] as Slot);
			const ends = ((this.slots[0] as Slot).back + (this.slots[this.slots.length - 1] as Slot).back) * 1.2;
			const avgPair = side / (this.slots.length - 1);
			const wanted = 2 * this.viewHalfWidth * SPAN - roomExtra - ends;
			this.press = Math.min(PRESS_MAX, Math.max(PRESS_MIN, wanted / (avgPair * (this.slots.length - 3))));
		} else {
			this.press = PRESS_MIN;
		}
		const centre = top - (height * 0.97) / 2 + (height * 0.03) / 2;
		camera.position.set(0, centre + 0.05, distance);
		camera.lookAt(0, centre, 0);
	}

	/** Positions every garment for the current focus; returns whether anything is still moving. */
	private layout(dt: number, physics: boolean): boolean {
		const n = this.slots.length;
		if (!n) return false;
		const f = this.focusNow;
		const focusShare = (k: number) => 1 - smooth(Math.abs(k - f));
		// Gaps between neighbours: side-on gaps blended by which side of the focus the pair hangs on, plus the focused garment's room.
		const xs: number[] = [0];
		for (let i = 0; i < n - 1; i++) {
			const a = this.slots[i] as Slot;
			const b = this.slots[i + 1] as Slot;
			const t = smooth(i + 1 - f);
			let gap = this.sideGap(i, "left") * (1 - t) + this.sideGap(i, "right") * t;
			gap += focusShare(i) * Math.max(0, this.focusGap(a, b) - gap);
			gap += focusShare(i + 1) * Math.max(0, this.focusGap(b, a) - gap);
			xs.push((xs[i] ?? 0) + gap);
		}
		const i0 = Math.min(n - 1, Math.max(0, Math.floor(f)));
		const i1 = Math.min(n - 1, i0 + 1);
		const anchor = (xs[i0] ?? 0) + ((xs[i1] ?? 0) - (xs[i0] ?? 0)) * (f - i0);
		let moving = false;
		let introRunning = false;
		const introTime = this.introStart >= 0 ? this.time - this.introStart : this.introStart === -2 ? 0 : Number.POSITIVE_INFINITY;
		this.slots.forEach((slot, i) => {
			const d = i - f;
			const reach = smooth(Math.abs(d));
			let x = (xs[i] ?? 0) - anchor;
			if (Number.isFinite(introTime)) {
				// Each garment starts just past the right edge of the stage, the nearest first, so the rail fills at once.
				const order = n - 1 - i;
				const t = (introTime - order * 0.05) / INTRO_SECONDS;
				if (t < 1) introRunning = true;
				const offscreen = Math.max(0, this.viewHalfWidth - x) + slot.halfWidth + 0.1;
				x += offscreen * (1 - easeOutCubic(t));
			}
			const side = d < 0 ? SIDE_YAW : -SIDE_YAW;
			const facing = slot.showBack ? (d <= 0 ? Math.PI : -Math.PI) : 0;
			const yaw = facing + (side - facing) * reach;
			const group = slot.garment.group;
			if (physics && dt > 0) {
				const velocity = (x - slot.x) / dt;
				const acceleration = Math.max(-30, Math.min(30, (velocity - slot.velocity) / dt));
				slot.velocity = velocity;
				const torque = -slot.omega * slot.omega * slot.angle - 1.8 * slot.angularVelocity - (COUPLING * acceleration) / PENDULUM;
				slot.angularVelocity += torque * dt;
				slot.angle = Math.max(-MAX_SWING, Math.min(MAX_SWING, slot.angle + slot.angularVelocity * dt));
				if (Math.abs(slot.angle) > 2e-4 || Math.abs(slot.angularVelocity) > 2e-3) moving = true;
			}
			slot.x = x;
			const idle = this.reduced ? 0 : 0.005 * Math.sin(this.time * slot.omega * 0.32 + slot.phase);
			// Every hook stays on the rail. The focused garment needs no step forward: its room is its own half width
			// plus the neighbour's depth, and a side-on neighbour's near sleeve projects away from the centre.
			group.position.set(x, 0, 0);
			slot.garment.yaw.rotation.y = yaw;
			slot.garment.swing.rotation.z = slot.angle + idle;
		});
		return moving || introRunning;
	}

	requestRender(): void {
		clearTimeout(this.idleTimer);
		this.idleTimer = 0;
		if (this.disposed || this.frame) return;
		this.last = performance.now();
		this.frame = requestAnimationFrame((now) => this.tick(now));
	}

	private tick(now: number): void {
		this.frame = 0;
		if (this.disposed || !this.slots.length) return;
		const dt = Math.min(0.05, (now - this.last) / 1000);
		this.last = now;
		this.time += dt;
		if (this.introStart === -2 && this.visible) this.introStart = this.time;
		let moving = false;
		let railMoving = this.dragging;
		if (!this.dragging) {
			// A critically damped spring carries the rail to the target garment.
			const stiffness = 70;
			const accel = stiffness * (this.target - this.focusNow) - 2 * Math.sqrt(stiffness) * this.focusVelocity;
			this.focusVelocity += accel * dt;
			this.focusNow += this.focusVelocity * dt;
			if (Math.abs(this.target - this.focusNow) < 5e-4 && Math.abs(this.focusVelocity) < 5e-3) {
				this.focusNow = this.target;
				this.focusVelocity = 0;
			} else {
				moving = true;
				railMoving = true;
			}
		} else {
			moving = true;
		}
		if (this.layout(dt, !this.reduced)) moving = true;
		const index = Math.round(Math.min(this.items.length - 1, Math.max(0, this.focusNow)));
		if (index !== this.lastIndex) {
			this.lastIndex = index;
			this.options.onFocus?.(index, false);
		}
		// Announce once the rail stops, without waiting for every pendulum to come to rest.
		if (!railMoving && this.settledIndex !== index) {
			this.settledIndex = index;
			this.options.onFocus?.(index, true);
		}
		if (this.visible) this.stage.render();
		// Idle sway keeps a gentle frame rate while the rack is on screen; everything else runs at full rate.
		if (this.visible && !document.hidden) {
			if (moving) this.frame = requestAnimationFrame((time) => this.tick(time));
			else if (!this.reduced) this.idleTimer = window.setTimeout(() => this.requestRender(), 40);
		}
	}

	/* ---------- input ---------- */

	private pick(clientX: number, clientY: number): number {
		const rect = this.canvas.getBoundingClientRect();
		const pointer = new Vector2(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
		this.raycaster.setFromCamera(pointer, this.stage.camera);
		const meshes: Mesh[] = this.slots.flatMap((slot) => slot.garment.meshes);
		const hit = this.raycaster.intersectObjects(meshes, false)[0];
		if (!hit) return -1;
		return this.slots.findIndex((slot) => slot.garment.meshes.includes(hit.object as Mesh));
	}

	private bindInput(): void {
		const canvas = this.canvas;
		const pxPerItem = () => Math.max(70, canvas.clientWidth / 9);
		let start: { x: number; y: number; focus: number; id: number } | null = null;
		let samples: { t: number; f: number }[] = [];
		let wheelTimer = 0;

		const settleFrom = (velocity: number) => {
			const projected = this.focusNow + velocity * 0.22;
			this.dragging = false;
			this.target = Math.min(this.items.length - 1, Math.max(0, Math.round(projected)));
			this.focusVelocity = velocity;
			this.settledIndex = -1;
			canvas.classList.remove("is-dragging");
			this.requestRender();
		};

		const onDown = (event: PointerEvent) => {
			if (event.button !== 0) return;
			start = { x: event.clientX, y: event.clientY, focus: this.focusNow, id: event.pointerId };
			samples = [{ t: performance.now(), f: this.focusNow }];
		};
		const onMove = (event: PointerEvent) => {
			if (!start || event.pointerId !== start.id) {
				if (event.pointerType === "mouse" && !start) {
					const hit = this.pick(event.clientX, event.clientY);
					canvas.style.cursor = hit >= 0 && hit !== this.index ? "pointer" : "grab";
				}
				return;
			}
			const dx = event.clientX - start.x;
			const dy = event.clientY - start.y;
			if (!this.dragging) {
				if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) return;
				this.dragging = true;
				canvas.setPointerCapture(event.pointerId);
				canvas.classList.add("is-dragging");
			}
			const max = this.items.length - 1;
			let f = start.focus - dx / pxPerItem();
			// Rubber band past either end of the rail.
			if (f < 0) f *= 0.35;
			if (f > max) f = max + (f - max) * 0.35;
			this.focusNow = f;
			const now = performance.now();
			samples.push({ t: now, f });
			samples = samples.filter((sample) => now - sample.t < 120);
			this.requestRender();
		};
		const onUp = (event: PointerEvent) => {
			if (!start || event.pointerId !== start.id) return;
			const moved = Math.hypot(event.clientX - start.x, event.clientY - start.y);
			if (this.dragging) {
				const first = samples[0];
				const lastSample = samples[samples.length - 1];
				const span = first && lastSample ? (lastSample.t - first.t) / 1000 : 0;
				const velocity = first && lastSample && span > 0.01 ? (lastSample.f - first.f) / span : 0;
				settleFrom(Math.max(-12, Math.min(12, velocity)));
			} else if (moved < 6) {
				const hit = this.pick(event.clientX, event.clientY);
				if (hit >= 0) this.focus(hit);
			}
			start = null;
		};
		const onCancel = () => {
			if (this.dragging) settleFrom(0);
			start = null;
		};
		const onWheel = (event: WheelEvent) => {
			// Only sideways scrolling moves the rail; vertical scrolling stays the page's.
			if (Math.abs(event.deltaX) <= Math.abs(event.deltaY) || Math.abs(event.deltaX) < 1) return;
			event.preventDefault();
			const scale = event.deltaMode === 1 ? 16 : 1;
			this.dragging = true;
			this.focusNow = Math.min(this.items.length - 0.6, Math.max(-0.4, this.focusNow + (event.deltaX * scale) / (pxPerItem() * 1.6)));
			this.requestRender();
			clearTimeout(wheelTimer);
			wheelTimer = window.setTimeout(() => settleFrom(0), 140);
		};

		canvas.addEventListener("pointerdown", onDown);
		canvas.addEventListener("pointermove", onMove);
		canvas.addEventListener("pointerup", onUp);
		canvas.addEventListener("pointercancel", onCancel);
		canvas.addEventListener("wheel", onWheel, { passive: false });
		this.cleanups.push(() => {
			canvas.removeEventListener("pointerdown", onDown);
			canvas.removeEventListener("pointermove", onMove);
			canvas.removeEventListener("pointerup", onUp);
			canvas.removeEventListener("pointercancel", onCancel);
			canvas.removeEventListener("wheel", onWheel);
			clearTimeout(wheelTimer);
		});
	}

	dispose(): void {
		if (this.disposed) return;
		this.disposed = true;
		cancelAnimationFrame(this.frame);
		clearTimeout(this.idleTimer);
		for (const cleanup of this.cleanups) cleanup();
		for (const slot of this.slots) {
			slot.garment.dispose();
			slot.prints.dispose();
		}
		this.rail.dispose();
		this.kit.dispose();
		this.stage.dispose();
	}
}
