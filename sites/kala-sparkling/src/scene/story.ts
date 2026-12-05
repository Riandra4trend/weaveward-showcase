/**
 * The home page scroll story. A tall track holds a sticky stage; ScrollTrigger maps the track to six
 * chapters (hero, four flavours, line-up) and Lenis smooths the wheel. The can turns to a new side in
 * every chapter, swaps its label with a liquid wipe when the flavour changes, and in the last chapter
 * the other three cans slide in and line up. Text and colour changes are time-based (about 600 ms)
 * so they feel deliberate at any scroll speed.
 */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { Color, Vector3 } from "three";
import { FLAVORS, type Flavor } from "../data/flavors";
import { CAN, type CanInstance, createCanKit, labelTexture } from "./can";
import { loadLabelFonts } from "./label";
import { clamp01, createStage, distanceFor, easeInOut, isPhone, lerp, viewHeight } from "./stage";

gsap.registerPlugin(ScrollTrigger);

const FRONT = -Math.PI / 4;
/** Which label panel faces the viewer in each chapter: front, illustration, numbers, small print, front, front. */
const SIDES = [0, 1, 2, 3, 0, 0];
/** The flavour on the hero can in each chapter. */
const CHAPTER_FLAVOR = [0, 0, 1, 2, 3, 3];
const LINEUP_CHAPTER = 5;

interface Layout {
	distance: number;
	/** World-space y of the can centre during the flavour chapters. */
	y: number;
	/** The hero chapter can: smaller and higher on portrait screens to leave room for the headline. */
	heroY: number;
	heroScale: number;
	lineupY: number;
	spacing: number;
	lineupScale: number;
	viewWidth: number;
}

export async function mountStory(root: HTMLElement): Promise<() => void> {
	const track = root.querySelector<HTMLElement>("[data-story-track]");
	const stageEl = root.querySelector<HTMLElement>("[data-story-stage]");
	const canvas = root.querySelector<HTMLCanvasElement>("[data-story-canvas]");
	const chapters = [...root.querySelectorAll<HTMLElement>("[data-chapter]")];
	const words = [...root.querySelectorAll<HTMLElement>("[data-story-word]")];
	const dots = [...root.querySelectorAll<HTMLButtonElement>("[data-story-dot]")];
	const marks = [...root.querySelectorAll<HTMLElement>("[data-story-mark]")];
	const lineupLabels = [...root.querySelectorAll<HTMLElement>("[data-lineup-label]")];
	const progressBar = root.querySelector<HTMLElement>("[data-story-progress]");
	if (!track || !stageEl || !canvas || chapters.length !== 6) throw new Error("Story markup incomplete");

	await loadLabelFonts();
	const phone = isPhone();
	const stage = createStage(canvas);
	const kit = createCanKit({ droplets: phone ? 90 : 180, quality: phone ? "low" : "high" });
	const anisotropy = stage.renderer.capabilities.getMaxAnisotropy();
	const textures = FLAVORS.map((flavor) => labelTexture(flavor, phone ? 1024 : 2048, anisotropy));
	const texture = (index: number) => {
		const value = textures[index];
		if (!value) throw new Error(`No label ${index}`);
		return value;
	};

	// The hero can changes flavour; the line-up adds the other three beside it.
	const hero = kit.make(texture(0));
	const others: CanInstance[] = [0, 1, 2].map((index) => kit.make(texture(index)));
	others.forEach((can) => {
		can.holder.visible = false;
		can.droplets.visible = false;
	});
	stage.scene.add(hero.holder, ...others.map((can) => can.holder));

	const rimTarget = new Color(FLAVORS[0]?.light ?? "#ffffff");
	const rimColorTarget = new Color(FLAVORS[0]?.color ?? "#ffffff");
	kit.rim.uRimColor.value.copy(rimTarget);
	stage.rimLeft.color.copy(rimColorTarget);

	let layout: Layout = computeLayout();
	let target = 0;
	let current = 0;
	let active = -1;
	let shownFlavor = 0;
	let wipe: gsap.core.Tween | null = null;
	let running = false;
	let lastTime = performance.now();
	let firstFrame = true;

	function computeLayout(): Layout {
		stage.resize();
		const aspect = stage.camera.aspect;
		const portrait = aspect < 0.85;
		const fraction = portrait ? (aspect < 0.6 ? 0.46 : 0.5) : 0.66;
		const distance = distanceFor(stage.camera, CAN.height, fraction);
		const height = viewHeight(stage.camera, distance);
		const viewWidth = height * aspect;
		// Portrait screens keep the can in the upper half so the chapter text sits below it.
		const centre = portrait ? 0.37 : 0.5;
		const y = (0.5 - centre) * height;
		const heroY = portrait ? (0.5 - 0.31) * height : y;
		const heroScale = portrait ? 0.86 : 1;
		const spacing = Math.min((viewWidth * (portrait ? (aspect < 0.6 ? 0.94 : 0.86) : 0.62)) / 4, CAN.radius * 2 * 1.55);
		const lineupScale = Math.min(1, spacing / (CAN.radius * 2 * 1.12), ((portrait ? 0.5 : 0.46) * height) / CAN.height);
		const lineupY = portrait ? 0 : -0.04 * height;
		return { distance, y, heroY, heroScale, lineupY, spacing, lineupScale, viewWidth };
	}

	const yawFor = (chapter: number) => FRONT - (Math.PI / 2) * (SIDES[chapter] ?? 0) - Math.PI * 2 * chapter + 0.32;

	function setChapter(next: number) {
		if (next === active) return;
		const previous = active;
		active = next;
		const flavorIndex = CHAPTER_FLAVOR[next] ?? 0;
		const flavor: Flavor | undefined = FLAVORS[flavorIndex];
		root.dataset.chapter = String(next);
		stageEl?.classList.toggle("is-lineup", next === LINEUP_CHAPTER);
		if (flavor) {
			stageEl?.style.setProperty("--glow", flavor.color);
			stageEl?.style.setProperty("--glow-deep", flavor.deep);
			rimTarget.set(next === LINEUP_CHAPTER ? "#fff1dc" : flavor.light);
			rimColorTarget.set(next === LINEUP_CHAPTER ? "#ffffff" : flavor.color);
		}
		dots.forEach((dot, index) => dot.setAttribute("aria-current", index === next ? "step" : "false"));
		if (progressBar) progressBar.style.setProperty("--p", String(next / (chapters.length - 1)));

		// Text: the old block fades out and rises 20 px, the new one enters a beat later.
		const outgoing = previous >= 0 ? chapters[previous] : undefined;
		const incoming = chapters[next];
		if (outgoing) {
			gsap.to(outgoing, { autoAlpha: 0, y: -20, duration: 0.32, ease: "power2.in", overwrite: true });
			const word = words[previous];
			if (word) gsap.to(word, { autoAlpha: 0, yPercent: -8, duration: 0.35, ease: "power2.in", overwrite: true });
		}
		if (incoming) {
			gsap.fromTo(incoming, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.6, delay: previous >= 0 ? 0.18 : 0, ease: "power3.out", overwrite: true });
			const parts = incoming.querySelectorAll("[data-stagger]");
			if (parts.length && previous >= 0) {
				gsap.fromTo(parts, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.5, delay: 0.26, stagger: 0.06, ease: "power3.out", overwrite: true });
			}
			const word = words[next];
			if (word) gsap.fromTo(word, { autoAlpha: 0, yPercent: 10 }, { autoAlpha: 1, yPercent: 0, duration: 0.7, delay: 0.12, ease: "power3.out", overwrite: true });
		}

		// Label: a liquid wipe to the new flavour.
		if (flavorIndex !== shownFlavor) {
			wipe?.kill();
			if (hero.wipe.uMix.value > 0) hero.label.map = hero.wipe.uMap2.value;
			hero.wipe.uMap2.value = texture(flavorIndex);
			hero.wipe.uMix.value = 0;
			hero.wipe.uEdge.value.set(FLAVORS[flavorIndex]?.light ?? "#ffffff");
			shownFlavor = flavorIndex;
			wipe = gsap.to(hero.wipe.uMix, {
				value: 1,
				duration: 0.9,
				ease: "power2.inOut",
				onComplete: () => {
					hero.label.map = texture(flavorIndex);
					hero.wipe.uMix.value = 0;
				},
			});
		}
	}

	function update(now: number) {
		const dt = Math.min(0.1, (now - lastTime) / 1000);
		lastTime = now;
		if (stage.resize()) layout = computeLayout();
		current += (target - current) * clamp01(dt * 7);
		if (Math.abs(target - current) < 0.0005) current = target;

		const index = Math.min(LINEUP_CHAPTER - 1, Math.floor(current));
		const local = easeInOut(clamp01((current - index - 0.12) / 0.76));
		const yaw = lerp(yawFor(index), yawFor(index + 1), local);
		const idle = Math.sin(now / 1600);
		const toLineup = index === LINEUP_CHAPTER - 1 ? local : current >= LINEUP_CHAPTER ? 1 : 0;

		// Hero can: centred, then moves to the fourth slot of the line-up.
		const slot = (position: number) => (position - 1.5) * layout.spacing;
		const restY = index === 0 ? lerp(layout.heroY, layout.y, local) : layout.y;
		const restScale = index === 0 ? lerp(layout.heroScale, 1, local) : 1;
		hero.holder.position.set(lerp(0, slot(3), toLineup), lerp(restY, layout.lineupY, toLineup) + idle * 0.12 * (1 - toLineup), 0);
		hero.holder.scale.setScalar(lerp(restScale, layout.lineupScale, toLineup));
		const heroTilt = active === 0 ? 0.1 : 0.04;
		hero.spinner.rotation.set(lerp(heroTilt, 0.03, toLineup) + idle * 0.015, lerp(yaw, yawFor(LINEUP_CHAPTER), toLineup) + idle * 0.04, lerp(-0.08, 0, toLineup), "XYZ");
		hero.droplets.visible = toLineup < 0.5;

		// The other flavours slide in from the left, one after another, spinning into place.
		others.forEach((can, order) => {
			const start = order * 0.12;
			const t = easeInOut(clamp01((toLineup - start) / (1 - 0.24)));
			can.holder.visible = t > 0.001;
			if (!can.holder.visible) return;
			const from = -layout.viewWidth * 0.75 - order * layout.spacing;
			can.holder.position.set(lerp(from, slot(order), t), layout.lineupY + (1 - t) * 1.5, lerp(-8, 0, t));
			can.holder.scale.setScalar(layout.lineupScale);
			can.spinner.rotation.set(0.03, FRONT + 0.32 - (1 - t) * Math.PI * 2.5 + idle * 0.04, 0, "XYZ");
		});

		kit.rim.uRimColor.value.lerp(rimTarget, clamp01(dt * 4));
		stage.rimLeft.color.lerp(rimColorTarget, clamp01(dt * 4));
		stage.camera.position.set(0, 0.6, layout.distance);
		stage.camera.lookAt(0, 0, 0);
		stage.render();
		if (toLineup > 0.95) placeLabels();

		if (firstFrame) {
			firstFrame = false;
			stageEl?.classList.add("is-ready");
		}
	}

	const projected = new Vector3();
	function placeLabels() {
		if (!canvas) return;
		const box = canvas.getBoundingClientRect();
		const cans = [...others, hero];
		lineupLabels.forEach((label, index) => {
			const can = cans[index];
			if (!can) return;
			projected.set(can.holder.position.x, can.holder.position.y - (CAN.height / 2) * layout.lineupScale - 0.6, 0).project(stage.camera);
			label.style.setProperty("--x", `${((projected.x + 1) / 2) * box.width}px`);
			label.style.setProperty("--y", `${((1 - projected.y) / 2) * box.height}px`);
		});
	}

	const tick = (time: number) => {
		if (running) update(time * 1000);
	};

	// Lenis smooths the wheel; ScrollTrigger reads its scroll position.
	const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.9 });
	lenis.on("scroll", ScrollTrigger.update);
	const lenisTick = (time: number) => lenis.raf(time * 1000);
	gsap.ticker.add(lenisTick);
	gsap.ticker.add(tick);
	gsap.ticker.lagSmoothing(0);

	chapters.forEach((chapter, index) => gsap.set(chapter, { autoAlpha: index === 0 ? 1 : 0 }));
	words.forEach((word, index) => gsap.set(word, { autoAlpha: index === 0 ? 1 : 0 }));

	const trigger = ScrollTrigger.create({
		trigger: track,
		start: "top top",
		end: "bottom bottom",
		onUpdate: (self) => {
			target = self.progress * (chapters.length - 1);
			setChapter(Math.round(target));
		},
		onRefresh: (self) => {
			target = self.progress * (chapters.length - 1);
		},
	});
	target = trigger.progress * (chapters.length - 1);
	current = target;
	setChapter(Math.round(target));

	const scrollToChapter = (index: number) => {
		const mark = marks[index];
		if (!mark) return;
		lenis.scrollTo(mark.getBoundingClientRect().top + window.scrollY, { duration: 1.4 });
	};
	const onDot = (event: Event) => scrollToChapter(Number((event.currentTarget as HTMLElement).dataset.storyDot));
	dots.forEach((dot) => dot.addEventListener("click", onDot));
	const onAnchor = (event: MouseEvent) => {
		const link = (event.target as Element).closest<HTMLAnchorElement>("a[data-chapter-link]");
		if (!link) return;
		event.preventDefault();
		scrollToChapter(Number(link.dataset.chapterLink));
	};
	root.addEventListener("click", onAnchor);

	// Render only while the story is on screen and the tab is visible.
	let onScreen = true;
	const sync = () => {
		const next = onScreen && !document.hidden;
		if (next && !running) lastTime = performance.now();
		running = next;
	};
	const observer = new IntersectionObserver(([entry]) => {
		onScreen = !!entry?.isIntersecting;
		sync();
	});
	observer.observe(track);
	document.addEventListener("visibilitychange", sync);
	running = true;

	return () => {
		running = false;
		gsap.ticker.remove(tick);
		gsap.ticker.remove(lenisTick);
		wipe?.kill();
		trigger.kill();
		lenis.destroy();
		observer.disconnect();
		document.removeEventListener("visibilitychange", sync);
		dots.forEach((dot) => dot.removeEventListener("click", onDot));
		root.removeEventListener("click", onAnchor);
		chapters.forEach((chapter) => gsap.set(chapter, { clearProps: "all" }));
		words.forEach((word) => gsap.set(word, { clearProps: "all" }));
		textures.forEach((value) => value.dispose());
		kit.dispose();
		stage.dispose();
		stageEl?.classList.remove("is-ready", "is-lineup");
	};
}
