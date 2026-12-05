/**
 * The flavour page viewer: one can you can drag to rotate (with inertia), zoom with the wheel, a pinch
 * or the buttons within limits, and that spins gently on its own when left alone.
 */
import { Color, type MeshPhysicalMaterial } from "three";
import { flavorBySlug } from "../data/flavors";
import { CAN, createCanKit, labelTexture } from "./can";
import { loadLabelFonts } from "./label";
import { clamp01, createStage, distanceFor, isPhone } from "./stage";

const FRONT_YAW = -Math.PI / 4 + 0.38;
const ZOOM_MIN = 0.85;
const ZOOM_MAX = 2.4;
const IDLE_DELAY = 2600;
const IDLE_SPEED = 0.32;

export async function mountViewer(root: HTMLElement): Promise<() => void> {
	const flavor = flavorBySlug(root.dataset.flavor ?? "");
	const canvas = root.querySelector<HTMLCanvasElement>("canvas[data-viewer-canvas]");
	if (!canvas) throw new Error("Viewer canvas missing");
	await loadLabelFonts();

	const phone = isPhone();
	const stage = createStage(canvas);
	const kit = createCanKit({ droplets: phone ? 140 : 260, quality: phone ? "low" : "high" });
	const texture = labelTexture(flavor, phone ? 1024 : 2048, stage.renderer.capabilities.getMaxAnisotropy());
	const can = kit.make(texture);
	can.droplets.visible = false;
	kit.rim.uRimColor.value.set(flavor.light);
	kit.rim.uRimStrength.value = 0.75;
	stage.rimLeft.color = new Color(flavor.color);
	stage.rimRight.color = new Color(flavor.light);
	stage.scene.add(can.holder);

	let yaw = FRONT_YAW;
	let pitch = 0.06;
	let velocity = 0;
	let zoom = 1;
	let zoomTarget = 1;
	let lastInteraction = -Infinity;
	let dropletScale = 0;
	let chilled = false;
	let running = false;
	let frame = 0;
	let last = performance.now();
	const pointers = new Map<number, { x: number; y: number }>();
	let pinchStart = 0;
	let pinchZoom = 1;
	const frameCamera = () => {
		const base = distanceFor(stage.camera, CAN.height * 1.12, 0.8);
		const fitWidth = distanceFor(stage.camera, CAN.radius * 2 * 2.2, Math.min(0.8, stage.camera.aspect));
		stage.camera.position.set(0, 1.2 / zoom, Math.max(base, fitWidth) / zoom);
		stage.camera.lookAt(0, -1.1 / zoom, 0);
	};

	const tick = (now: number) => {
		frame = requestAnimationFrame(tick);
		const dt = Math.min(0.05, (now - last) / 1000);
		last = now;
		if (stage.resize()) frameCamera();
		const idle = now - lastInteraction > IDLE_DELAY && pointers.size === 0;
		if (idle) velocity += (IDLE_SPEED - velocity) * clamp01(dt * 1.5);
		else if (pointers.size === 0) velocity *= Math.pow(0.04, dt);
		if (pointers.size === 0) yaw += velocity * dt;
		if (idle) pitch += (0.06 - pitch) * clamp01(dt * 1.2);
		zoom += (zoomTarget - zoom) * clamp01(dt * 10);
		dropletScale += ((chilled ? 1 : 0) - dropletScale) * clamp01(dt * 5);
		can.droplets.visible = dropletScale > 0.01;
		(can.droplets.material as MeshPhysicalMaterial).opacity = 0.38 * dropletScale;
		can.spinner.rotation.set(pitch, yaw, 0, "XYZ");
		can.holder.position.y = Math.sin(now / 1400) * 0.12;
		frameCamera();
		stage.render();
		if (!root.classList.contains("is-ready")) root.classList.add("is-ready");
	};

	const start = () => {
		if (running) return;
		running = true;
		last = performance.now();
		frame = requestAnimationFrame(tick);
	};
	const stop = () => {
		running = false;
		cancelAnimationFrame(frame);
	};

	const setZoom = (value: number): boolean => {
		const next = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, value));
		const changed = Math.abs(next - zoomTarget) > 0.0001;
		zoomTarget = next;
		lastInteraction = performance.now();
		return changed;
	};

	const onPointerDown = (event: PointerEvent) => {
		pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
		canvas.setPointerCapture(event.pointerId);
		velocity = 0;
		lastInteraction = performance.now();
		root.classList.add("is-dragging");
		if (pointers.size === 2) {
			const [a, b] = [...pointers.values()];
			pinchStart = Math.hypot(a.x - b.x, a.y - b.y);
			pinchZoom = zoomTarget;
		}
	};
	const onPointerMove = (event: PointerEvent) => {
		const previous = pointers.get(event.pointerId);
		if (!previous) return;
		const dx = event.clientX - previous.x;
		const dy = event.clientY - previous.y;
		pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
		lastInteraction = performance.now();
		if (pointers.size === 2) {
			const [a, b] = [...pointers.values()];
			setZoom(pinchZoom * (Math.hypot(a.x - b.x, a.y - b.y) / Math.max(1, pinchStart)));
			return;
		}
		const turn = dx * 0.012;
		yaw += turn;
		velocity = turn / 0.016;
		pitch = Math.min(0.45, Math.max(-0.35, pitch + dy * 0.006));
	};
	const onPointerUp = (event: PointerEvent) => {
		pointers.delete(event.pointerId);
		if (pointers.size === 0) root.classList.remove("is-dragging");
	};
	const onWheel = (event: WheelEvent) => {
		const changed = setZoom(zoomTarget * Math.exp(-event.deltaY * 0.0015));
		// At a limit the wheel scrolls the page again instead of being swallowed.
		if (changed) event.preventDefault();
	};
	const onKey = (event: KeyboardEvent) => {
		const actions: Record<string, () => void> = {
			ArrowLeft: () => (yaw -= 0.3),
			ArrowRight: () => (yaw += 0.3),
			ArrowUp: () => (pitch = Math.max(-0.35, pitch - 0.1)),
			ArrowDown: () => (pitch = Math.min(0.45, pitch + 0.1)),
			"+": () => setZoom(zoomTarget * 1.2),
			"=": () => setZoom(zoomTarget * 1.2),
			"-": () => setZoom(zoomTarget / 1.2),
			"0": () => reset(),
		};
		const action = actions[event.key];
		if (!action) return;
		event.preventDefault();
		velocity = 0;
		lastInteraction = performance.now();
		action();
	};
	const reset = () => {
		yaw = FRONT_YAW + Math.round((yaw - FRONT_YAW) / (Math.PI * 2)) * Math.PI * 2;
		pitch = 0.06;
		velocity = 0;
		setZoom(1);
	};

	canvas.addEventListener("pointerdown", onPointerDown);
	canvas.addEventListener("pointermove", onPointerMove);
	canvas.addEventListener("pointerup", onPointerUp);
	canvas.addEventListener("pointercancel", onPointerUp);
	canvas.addEventListener("wheel", onWheel, { passive: false });
	canvas.addEventListener("keydown", onKey);

	const buttons = root.querySelectorAll<HTMLButtonElement>("[data-viewer-action]");
	const onButton = (event: Event) => {
		const button = event.currentTarget as HTMLButtonElement;
		const action = button.dataset.viewerAction;
		velocity = 0;
		if (action === "zoom-in") setZoom(zoomTarget * 1.25);
		if (action === "zoom-out") setZoom(zoomTarget / 1.25);
		if (action === "reset") reset();
		if (action === "turn") {
			yaw += Math.PI / 2;
			lastInteraction = performance.now();
		}
		if (action === "chill") {
			chilled = !chilled;
			button.setAttribute("aria-pressed", String(chilled));
			lastInteraction = performance.now() - IDLE_DELAY;
		}
	};
	buttons.forEach((button) => button.addEventListener("click", onButton));

	const observer = new IntersectionObserver(([entry]) => (entry?.isIntersecting && !document.hidden ? start() : stop()));
	observer.observe(root);
	const onVisibility = () => (document.hidden ? stop() : start());
	document.addEventListener("visibilitychange", onVisibility);

	return () => {
		stop();
		observer.disconnect();
		document.removeEventListener("visibilitychange", onVisibility);
		buttons.forEach((button) => button.removeEventListener("click", onButton));
		canvas.removeEventListener("pointerdown", onPointerDown);
		canvas.removeEventListener("pointermove", onPointerMove);
		canvas.removeEventListener("pointerup", onPointerUp);
		canvas.removeEventListener("pointercancel", onPointerUp);
		canvas.removeEventListener("wheel", onWheel);
		canvas.removeEventListener("keydown", onKey);
		texture.dispose();
		kit.dispose();
		stage.dispose();
		root.classList.remove("is-ready");
	};
}
