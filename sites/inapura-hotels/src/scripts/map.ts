/**
 * Pan, zoom, pins, clusters and labels for the SVG map rendered by
 * MapCanvas.astro. The SVG viewBox always matches the container's aspect
 * ratio, so map units convert to pixels with one linear step.
 */
import { project } from "../lib/geo";
import { escapeHtml } from "./ui";

export interface MapPin {
	id: string;
	lng: number;
	lat: number;
	/** Text inside the pin, for example "Rp 1,4 jt". */
	label: string;
	ariaLabel: string;
	/** Pins in the same group merge into one bubble when zoomed far out. */
	group?: string;
	groupLabel?: string;
	/** Draw a dot instead of a price label. */
	dot?: boolean;
}

interface Box {
	x: number;
	y: number;
	w: number;
	h: number;
}

interface GeoLabel {
	name: string;
	x: number;
	y: number;
	detail: 0 | 1 | 2;
	kind: "region" | "area" | "sea";
}

interface Options {
	onSelect?: (id: string | null) => void;
	onHover?: (id: string | null) => void;
	popup?: (id: string) => string;
	cluster?: boolean;
	/** Smallest span the map zooms to, in degrees. */
	minSpan?: number;
}

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export class MapView {
	readonly root: HTMLElement;
	private svg: SVGSVGElement;
	private labelsEl: HTMLElement;
	private pinsEl: HTMLElement;
	private world: Box;
	private vb: Box;
	private pins: MapPin[] = [];
	private pinEls = new Map<string, HTMLElement>();
	private labelEls: { el: HTMLElement; x: number; y: number; test: (zoom: number) => boolean }[] = [];
	private clustered = false;
	private selected: string | null = null;
	private popupEl: HTMLElement | null = null;
	private frame = 0;
	private options: Options;

	constructor(root: HTMLElement, options: Options = {}) {
		this.root = root;
		this.options = options;
		this.svg = root.querySelector("svg")!;
		this.labelsEl = root.querySelector("[data-map-labels]")!;
		this.pinsEl = root.querySelector("[data-map-pins]")!;
		const world = JSON.parse(root.dataset.world ?? "{}") as { x: number; y: number; width: number; height: number };
		this.world = { x: world.x, y: world.y, w: world.width, h: world.height };
		const [x, y, w, h] = (this.svg.getAttribute("viewBox") ?? "0 0 1 1").split(" ").map(Number);
		this.vb = { x: x!, y: y!, w: w!, h: h! };
		this.buildLabels();
		this.bindInput();
		new ResizeObserver(() => this.resize()).observe(root);
		this.resize();
	}

	private get size(): { w: number; h: number } {
		return { w: Math.max(1, this.root.clientWidth), h: Math.max(1, this.root.clientHeight) };
	}

	private get zoom(): number {
		return this.world.w / this.vb.w;
	}

	private buildLabels(): void {
		const geo = JSON.parse(this.root.querySelector("[data-map-geo]")?.textContent ?? "{}") as {
			labels: GeoLabel[];
			volcanoes: { name: string; x: number; y: number }[];
		};
		const make = (text: string, cls: string) => {
			const el = document.createElement("span");
			el.className = `ml ${cls}`;
			el.textContent = text;
			this.labelsEl.append(el);
			return el;
		};
		for (const label of geo.labels ?? []) {
			const test =
				label.kind === "sea"
					? (zoom: number) => zoom < 9
					: label.kind === "region"
						? (zoom: number) => zoom < 34
						: (zoom: number) => zoom >= (label.detail === 1 ? 22 : 60);
			this.labelEls.push({ el: make(label.name, `ml-${label.kind}`), x: label.x, y: label.y, test });
		}
		for (const volcano of geo.volcanoes ?? []) {
			this.labelEls.push({ el: make(volcano.name, "ml-volcano"), x: volcano.x, y: volcano.y + 6, test: (zoom) => zoom >= 6 && zoom < 70 });
		}
	}

	/** Replaces every pin. */
	setPins(pins: MapPin[]): void {
		this.pins = pins;
		if (this.selected && !pins.some((pin) => pin.id === this.selected)) this.select(null);
		this.renderPins(true);
	}

	private renderPins(force = false): void {
		const cluster = !!this.options.cluster && this.zoom < 16;
		if (!force && cluster === this.clustered) return;
		this.clustered = cluster;
		this.pinsEl.querySelectorAll(".pin").forEach((el) => el.remove());
		this.pinEls.clear();
		if (cluster) {
			const groups = new Map<string, MapPin[]>();
			for (const pin of this.pins) groups.set(pin.group ?? pin.id, [...(groups.get(pin.group ?? pin.id) ?? []), pin]);
			for (const [group, members] of groups) {
				const el = document.createElement("button");
				el.type = "button";
				el.className = "pin pin-cluster";
				const name = members[0]!.groupLabel ?? group;
				el.innerHTML = `${escapeHtml(name)}<small>${members.length} stay${members.length === 1 ? "" : "s"}</small>`;
				el.setAttribute("aria-label", `${name}: ${members.length} stays. Zoom in`);
				const lng = members.reduce((sum, pin) => sum + pin.lng, 0) / members.length;
				const lat = members.reduce((sum, pin) => sum + pin.lat, 0) / members.length;
				const point = project(lng, lat);
				el.dataset.x = String(point.x);
				el.dataset.y = String(point.y);
				el.addEventListener("click", (event) => {
					event.stopPropagation();
					this.fitTo(members);
				});
				this.pinsEl.append(el);
				this.pinEls.set(`group:${group}`, el);
			}
		} else {
			for (const pin of this.pins) {
				const el = document.createElement("button");
				el.type = "button";
				el.className = pin.dot ? "pin pin-dot" : "pin";
				el.textContent = pin.dot ? "" : pin.label;
				el.setAttribute("aria-label", pin.ariaLabel);
				const point = project(pin.lng, pin.lat);
				el.dataset.x = String(point.x);
				el.dataset.y = String(point.y);
				el.dataset.id = pin.id;
				if (pin.id === this.selected) el.classList.add("is-selected");
				el.addEventListener("click", (event) => {
					event.stopPropagation();
					this.select(pin.id);
					this.options.onSelect?.(pin.id);
				});
				el.addEventListener("pointerenter", () => this.options.onHover?.(pin.id));
				el.addEventListener("pointerleave", () => this.options.onHover?.(null));
				el.addEventListener("focus", () => this.options.onHover?.(pin.id));
				el.addEventListener("blur", () => this.options.onHover?.(null));
				this.pinsEl.append(el);
				this.pinEls.set(pin.id, el);
			}
		}
		this.place();
	}

	/** Positions labels, pins and the popup for the current view. */
	private place(): void {
		const { w, h } = this.size;
		const sx = w / this.vb.w;
		const sy = h / this.vb.h;
		const zoom = this.zoom;
		this.root.dataset.detail = zoom < 12 ? "0" : zoom < 50 ? "1" : "2";
		for (const label of this.labelEls) {
			const left = (label.x - this.vb.x) * sx;
			const top = (label.y - this.vb.y) * sy;
			const visible = label.test(zoom) && left > 40 && left < w - 40 && top > 14 && top < h - 14;
			label.el.hidden = !visible;
			if (visible) label.el.style.cssText = `left:${left}px;top:${top}px`;
		}
		for (const el of this.pinEls.values()) {
			const left = (Number(el.dataset.x) - this.vb.x) * sx;
			const top = (Number(el.dataset.y) - this.vb.y) * sy;
			el.style.left = `${left}px`;
			el.style.top = `${top}px`;
		}
		if (!this.clustered) this.declutter();
		if (this.popupEl && this.selected) {
			const pin = this.pins.find((candidate) => candidate.id === this.selected);
			if (pin) {
				const point = project(pin.lng, pin.lat);
				const left = Math.min(w - 130, Math.max(130, (point.x - this.vb.x) * sx));
				this.popupEl.style.left = `${left}px`;
				this.popupEl.style.top = `${Math.max(250, (point.y - this.vb.y) * sy)}px`;
			}
		}
	}

	/**
	 * Price pins that would overlap an earlier pin (list order wins) shrink to
	 * dots; hovering the card or focusing the dot brings the label back.
	 */
	private declutter(): void {
		const placed: { x1: number; x2: number; y1: number; y2: number }[] = [];
		for (const pin of this.pins) {
			const el = this.pinEls.get(pin.id);
			if (!el || pin.dot) continue;
			if (!el.dataset.w) {
				el.classList.remove("is-mini");
				el.dataset.w = String(el.offsetWidth || 72);
				el.dataset.h = String(el.offsetHeight || 32);
			}
			const left = Number.parseFloat(el.style.left);
			const top = Number.parseFloat(el.style.top);
			const w = Number(el.dataset.w);
			const h = Number(el.dataset.h) + 6;
			const box = { x1: left - w / 2 - 2, x2: left + w / 2 + 2, y1: top - h, y2: top };
			const hit = placed.some((b) => box.x1 < b.x2 && box.x2 > b.x1 && box.y1 < b.y2 && box.y2 > b.y1);
			el.classList.toggle("is-mini", hit);
			if (!hit) placed.push(box);
		}
	}

	private apply(): void {
		this.svg.setAttribute("viewBox", `${this.vb.x} ${this.vb.y} ${this.vb.w} ${this.vb.h}`);
		this.renderPins();
		this.place();
	}

	private clampBox(box: Box): Box {
		const { w, h } = this.size;
		const minW = (this.options.minSpan ?? 0.05) * 1000;
		const width = Math.min(this.world.w * 1.15, Math.max(minW, box.w));
		const height = (width * h) / w;
		const cx = Math.min(this.world.x + this.world.w, Math.max(this.world.x, box.x + box.w / 2));
		const cy = Math.min(this.world.y + this.world.h, Math.max(this.world.y, box.y + box.h / 2));
		return { x: cx - width / 2, y: cy - height / 2, w: width, h: height };
	}

	private animateTo(target: Box): void {
		cancelAnimationFrame(this.frame);
		const end = this.clampBox(target);
		if (reduceMotion) {
			this.vb = end;
			this.apply();
			return;
		}
		const start = { ...this.vb };
		const began = performance.now();
		const step = (now: number) => {
			const t = Math.min(1, (now - began) / 340);
			const e = 1 - (1 - t) ** 3;
			this.vb = {
				x: start.x + (end.x - start.x) * e,
				y: start.y + (end.y - start.y) * e,
				w: start.w + (end.w - start.w) * e,
				h: start.h + (end.h - start.h) * e,
			};
			this.apply();
			if (t < 1) this.frame = requestAnimationFrame(step);
		};
		this.frame = requestAnimationFrame(step);
	}

	private boxFor(pins: { lng: number; lat: number }[]): Box {
		if (!pins.length) return { ...this.world };
		const points = pins.map((pin) => project(pin.lng, pin.lat));
		const minX = Math.min(...points.map((p) => p.x));
		const maxX = Math.max(...points.map((p) => p.x));
		const minY = Math.min(...points.map((p) => p.y));
		const maxY = Math.max(...points.map((p) => p.y));
		const { w, h } = this.size;
		const aspect = w / h;
		let bw = Math.max(maxX - minX, 40) * 1.5;
		let bh = Math.max(maxY - minY, 40) * 1.6 + 30;
		if (bw / bh < aspect) bw = bh * aspect;
		else bh = bw / aspect;
		return { x: (minX + maxX) / 2 - bw / 2, y: (minY + maxY) / 2 - bh / 2 - bh * 0.04, w: bw, h: bh };
	}

	fit(animate = true): void {
		const box = this.boxFor(this.pins);
		if (animate) this.animateTo(box);
		else {
			this.vb = this.clampBox(box);
			this.apply();
		}
	}

	fitTo(pins: { lng: number; lat: number }[]): void {
		this.animateTo(this.boxFor(pins));
	}

	zoomBy(factor: number, anchor?: { px: number; py: number }): void {
		const { w, h } = this.size;
		const nw = this.vb.w / factor;
		const nh = this.vb.h / factor;
		if (!anchor) {
			const cx = this.vb.x + this.vb.w / 2;
			const cy = this.vb.y + this.vb.h / 2;
			this.animateTo({ x: cx - nw / 2, y: cy - nh / 2, w: nw, h: nh });
			return;
		}
		const rx = anchor.px / w;
		const ry = anchor.py / h;
		const ax = this.vb.x + rx * this.vb.w;
		const ay = this.vb.y + ry * this.vb.h;
		this.vb = this.clampBox({ x: ax - rx * nw, y: ay - ry * nh, w: nw, h: nh });
		this.apply();
	}

	resize(): void {
		const { w, h } = this.size;
		const cx = this.vb.x + this.vb.w / 2;
		const cy = this.vb.y + this.vb.h / 2;
		const height = (this.vb.w * h) / w;
		this.vb = { x: this.vb.x, y: cy - height / 2, w: this.vb.w, h: height };
		this.vb.x = cx - this.vb.w / 2;
		this.apply();
	}

	highlight(id: string | null): void {
		for (const [key, el] of this.pinEls) el.classList.toggle("is-hot", key === id);
	}

	select(id: string | null): void {
		this.selected = id;
		for (const [key, el] of this.pinEls) el.classList.toggle("is-selected", key === id);
		this.popupEl?.remove();
		this.popupEl = null;
		if (id && this.options.popup) {
			const pop = document.createElement("div");
			pop.className = "pin-pop";
			pop.innerHTML = this.options.popup(id);
			pop.addEventListener("pointerdown", (event) => event.stopPropagation());
			pop.querySelector("[data-pop-close]")?.addEventListener("click", () => {
				this.select(null);
				this.options.onSelect?.(null);
			});
			this.pinsEl.append(pop);
			this.popupEl = pop;
			const pin = this.pins.find((candidate) => candidate.id === id);
			if (pin) {
				const point = project(pin.lng, pin.lat);
				const inView = point.x > this.vb.x && point.x < this.vb.x + this.vb.w && point.y > this.vb.y && point.y < this.vb.y + this.vb.h;
				if (!inView || this.clustered) this.animateTo({ x: point.x - this.vb.w / 2, y: point.y - this.vb.h / 2, w: Math.min(this.vb.w, 400), h: this.vb.h });
			}
		}
		this.place();
	}


	private bindInput(): void {
		const pointers = new Map<number, { x: number; y: number }>();
		let pinchDistance = 0;
		let moved = 0;
		this.root.addEventListener("pointerdown", (event) => {
			if ((event.target as HTMLElement).closest(".pin, .map-controls, .pin-pop")) return;
			this.root.setPointerCapture(event.pointerId);
			pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
			moved = 0;
			this.root.classList.add("is-dragging");
		});
		this.root.addEventListener("pointermove", (event) => {
			const last = pointers.get(event.pointerId);
			if (!last) return;
			const { w } = this.size;
			if (pointers.size === 2) {
				pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
				const [a, b] = [...pointers.values()];
				const distance = Math.hypot(a!.x - b!.x, a!.y - b!.y);
				if (pinchDistance) {
					const rect = this.root.getBoundingClientRect();
					this.zoomBy(distance / pinchDistance, { px: (a!.x + b!.x) / 2 - rect.left, py: (a!.y + b!.y) / 2 - rect.top });
				}
				pinchDistance = distance;
				return;
			}
			const dx = event.clientX - last.x;
			const dy = event.clientY - last.y;
			moved += Math.abs(dx) + Math.abs(dy);
			pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
			const scale = this.vb.w / w;
			this.vb = this.clampBox({ ...this.vb, x: this.vb.x - dx * scale, y: this.vb.y - dy * scale });
			this.apply();
		});
		const end = (event: PointerEvent) => {
			pointers.delete(event.pointerId);
			pinchDistance = 0;
			if (!pointers.size) this.root.classList.remove("is-dragging");
			if (moved < 4 && event.type === "pointerup" && !(event.target as HTMLElement).closest(".pin, .map-controls, .pin-pop") && this.selected) {
				this.select(null);
				this.options.onSelect?.(null);
			}
		};
		this.root.addEventListener("pointerup", end);
		this.root.addEventListener("pointercancel", end);
		this.root.addEventListener(
			"wheel",
			(event) => {
				event.preventDefault();
				const rect = this.root.getBoundingClientRect();
				this.zoomBy(Math.exp(-event.deltaY * 0.0018), { px: event.clientX - rect.left, py: event.clientY - rect.top });
			},
			{ passive: false },
		);
		this.root.querySelectorAll<HTMLButtonElement>("[data-map-zoom]").forEach((button) =>
			button.addEventListener("click", () => this.zoomBy(Number(button.dataset.mapZoom) > 0 ? 1.8 : 1 / 1.8)),
		);
		this.root.querySelector("[data-map-fit]")?.addEventListener("click", () => this.fit());
	}
}
