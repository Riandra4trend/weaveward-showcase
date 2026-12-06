/**
 * The home page scroll story: one garment on a sticky stage that spins slowly, then changes base,
 * colour and print as the reader scrolls through three chapters. GSAP ScrollTrigger reports progress;
 * a short tween smooths it; the viewer renders only while something moves.
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Color } from "three";
import { colorById } from "../data/catalog";
import type { Design, Layer } from "../lib/design";
import { GarmentViewer } from "./viewer";

interface Step {
	at: number;
	chapter: number;
	/** Which option chip lights up in the chapter text. */
	pick?: string;
	design: Design;
}

const layer = (id: string, values: Omit<Layer, "id">): Layer => ({ id, ...values });
const sizes = { S: 0, M: 1, L: 0, XL: 0, XXL: 0 };
const blank = { front: [], back: [], sleeve: [] };
const base = (garment: Design["garment"], color: string, zones: Design["zones"] = blank): Design => ({
	v: 1,
	name: "Story",
	garment,
	weight: garment === "hoodie" ? 280 : 240,
	color,
	method: "dtg",
	zones,
	sizes,
});

const printed: Design["zones"] = {
	front: [layer("s1", { kind: "text", text: "THREADFORM", font: "unbounded", curve: 0, color: "#f2f1ec", x: 0, y: -10, scale: 0.9, rotation: 0 })],
	back: [layer("s2", { kind: "graphic", graphic: "ombak", color: "#f2f1ec", x: 0, y: -2, scale: 1.45, rotation: 0 })],
	sleeve: [layer("s3", { kind: "text", text: "BDG", font: "unbounded", curve: 0, color: "#ff4f1f", x: 0, y: 0, scale: 2.2, rotation: 0 })],
};

export const STEPS: Step[] = [
	{ at: 0, chapter: 0, design: base("tee", "arang", { front: [layer("h1", { kind: "graphic", graphic: "bandung-block", color: "#f2f1ec", x: 0, y: -4, scale: 1.35, rotation: 0 })], back: [], sleeve: [] }) },
	{ at: 0.13, chapter: 1, pick: "tee", design: base("tee", "kapas") },
	{ at: 0.21, chapter: 1, pick: "boxy", design: base("boxy", "kapas") },
	{ at: 0.29, chapter: 1, pick: "longsleeve", design: base("longsleeve", "kapas") },
	{ at: 0.36, chapter: 1, pick: "hoodie", design: base("hoodie", "kapas") },
	{ at: 0.43, chapter: 2, pick: "heather", design: base("hoodie", "heather") },
	{ at: 0.5, chapter: 2, pick: "blaze", design: base("hoodie", "blaze") },
	{ at: 0.57, chapter: 2, pick: "hutan", design: base("hoodie", "hutan") },
	{ at: 0.63, chapter: 2, pick: "laut", design: base("hoodie", "laut") },
	{ at: 0.69, chapter: 3, pick: "front", design: base("boxy", "arang", { ...blank, front: printed.front }) },
	{ at: 0.77, chapter: 3, pick: "back", design: base("boxy", "arang", { ...blank, front: printed.front, back: printed.back }) },
	{ at: 0.86, chapter: 3, pick: "sleeve", design: base("boxy", "arang", printed) },
];

/** Garment yaw for the print chapter: front, then the back, then the left sleeve, then a three-quarter finish. */
function printYaw(progress: number): number {
	const keys = [
		[0.69, 0],
		[0.74, 0],
		[0.82, Math.PI],
		[0.88, Math.PI * 1.5],
		[0.96, Math.PI * 1.88],
	] as const;
	if (progress <= keys[0][0]) return 0;
	for (let i = 1; i < keys.length; i++) {
		const [p1, y1] = keys[i] as readonly [number, number];
		const [p0, y0] = keys[i - 1] as readonly [number, number];
		if (progress <= p1) {
			const t = (progress - p0) / (p1 - p0);
			return y0 + (y1 - y0) * (t * t * (3 - 2 * t));
		}
	}
	return keys[keys.length - 1][1];
}

export function initStory(section: HTMLElement, canvas: HTMLCanvasElement): () => void {
	gsap.registerPlugin(ScrollTrigger);
	// Tweens follow real time even when a slow GPU drops frames, so the shirt never lags behind the chapter text.
	gsap.ticker.lagSmoothing(0);
	const viewer = new GarmentViewer(canvas, { spin: 1, fill: 0.76 });
	const spin = viewer.spin;
	let index = -1;
	let yawTarget = 0;
	let easing = 0;
	let colorTween: gsap.core.Tween | undefined;
	let scaleTween: gsap.core.Tween | undefined;

	const apply = (next: number) => {
		const step = STEPS[next];
		if (!step || next === index) return;
		const previous = STEPS[index];
		index = next;
		section.dataset.chapter = String(step.chapter);
		section.querySelectorAll<HTMLElement>("[data-pick]").forEach((chip) => chip.classList.toggle("is-on", chip.dataset.pick === step.pick));
		// A newer step always wins over tweens still running from a step the reader scrolled past.
		colorTween?.kill();
		scaleTween?.kill();
		const garmentChanged = !previous || previous.design.garment !== step.design.garment;
		const colorChanged = previous && previous.design.color !== step.design.color && !garmentChanged;
		viewer.setDesign(step.design);
		const group = viewer.garment?.group;
		if (garmentChanged && group && previous) {
			group.scale.setScalar(0.86);
			scaleTween = gsap.to(group.scale, { x: 1, y: 1, z: 1, duration: 0.55, ease: "back.out(2.2)", onUpdate: () => viewer.requestRender() });
		}
		if (colorChanged && previous && viewer.garment) {
			const from = new Color(colorById(previous.design.color).hex);
			const to = new Color(colorById(step.design.color).hex);
			const mix = { t: 0 };
			const heather = Boolean(colorById(step.design.color).heather);
			viewer.garment.setFabric(`#${from.getHexString()}`, heather);
			colorTween = gsap.to(mix, {
				t: 1,
				duration: 0.45,
				ease: "power2.out",
				onUpdate: () => {
					viewer.garment?.setFabric(`#${from.clone().lerp(to, mix.t).getHexString()}`, heather);
					viewer.requestRender();
				},
			});
		}
	};

	/** Eases the garment toward the scroll-driven yaw during the print chapter. */
	const ease = () => {
		easing = 0;
		const group = viewer.garment?.group;
		if (!group || viewer.spin) return;
		const delta = yawTarget - group.rotation.y;
		group.rotation.y += delta * 0.14;
		viewer.requestRender();
		if (Math.abs(delta) > 0.002) easing = requestAnimationFrame(ease);
	};

	const update = (progress: number) => {
		let next = 0;
		STEPS.forEach((step, i) => {
			if (progress >= step.at) next = i;
		});
		apply(next);
		const group = viewer.garment?.group;
		if (!group) return;
		if (progress >= 0.69) {
			if (viewer.spin) {
				// Leave the idle spin at the nearest whole turn so the print chapter starts from the front.
				viewer.spin = 0;
				group.rotation.y = ((group.rotation.y % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2) - Math.PI;
			}
			yawTarget = printYaw(progress);
			if (!easing) easing = requestAnimationFrame(ease);
		} else if (!viewer.spin && spin) {
			viewer.spin = spin;
			viewer.requestRender();
		}
		const bar = section.querySelector<HTMLElement>("[data-story-progress]");
		if (bar) bar.style.transform = `scaleX(${progress})`;
	};

	const smooth = { p: 0 };
	const trigger = ScrollTrigger.create({
		trigger: section,
		start: "top top",
		end: "bottom bottom",
		onUpdate: (self) => {
			gsap.to(smooth, { p: self.progress, duration: 0.35, ease: "power2.out", overwrite: true, onUpdate: () => update(smooth.p) });
		},
	});
	update(trigger.progress);
	section.classList.add("is-live");

	return () => {
		trigger.kill();
		colorTween?.kill();
		scaleTween?.kill();
		cancelAnimationFrame(easing);
		viewer.dispose();
	};
}
