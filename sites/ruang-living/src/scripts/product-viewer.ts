/**
 * The product page 3D stage: loading progress, error and no-WebGL fallbacks, colour variants
 * through model-viewer's variant API, a dimensions overlay, turntable and reset controls.
 */
import "@google/model-viewer";

interface Vec3 {
	x: number;
	y: number;
	z: number;
}

interface HotspotQuery {
	canvasPosition: Vec3;
}

type ModelViewer = HTMLElement & {
	loaded: boolean;
	variantName: string | null;
	availableVariants: string[];
	cameraOrbit: string;
	fieldOfView: string;
	canActivateAR: boolean;
	getBoundingBoxCenter(): Vec3;
	getDimensions(): Vec3;
	getCameraOrbit(): { theta: number; phi: number; radius: number };
	updateHotspot(config: { name: string; position: string }): void;
	queryHotspot(name: string): HotspotQuery | null;
	jumpCameraToGoal(): void;
};

const root = document.querySelector<HTMLElement>("[data-viewer]");
const viewer = root?.querySelector<ModelViewer>("[data-product-viewer]");

function hasWebGL(): boolean {
	try {
		const canvas = document.createElement("canvas");
		return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
	} catch {
		return false;
	}
}

if (root && viewer) {
	const status = root.querySelector<HTMLElement>("[data-viewer-status]");
	const progress = root.querySelector<HTMLElement>("[data-progress]");
	const progressBar = root.querySelector<HTMLElement>("[data-progress-bar]");
	const tools = root.querySelector<HTMLElement>(".viewer__tools");
	const showStatus = (message: string) => {
		if (!status) return;
		status.textContent = message;
		status.hidden = false;
	};

	if (!hasWebGL()) {
		showStatus("3D needs WebGL, which this browser has turned off. Here is a still render of the piece.");
		if (tools) tools.hidden = true;
	}

	viewer.addEventListener("progress", (event) => {
		const total = (event as unknown as CustomEvent<{ totalProgress: number }>).detail.totalProgress;
		if (progressBar) progressBar.style.transform = `scaleX(${total})`;
		if (total >= 1) progress?.classList.add("is-done");
	});

	viewer.addEventListener("error", () => {
		progress?.classList.add("is-done");
		if (tools) tools.hidden = true;
		showStatus("The 3D model could not load. Check your connection and reload the page; the render above shows the piece.");
	});

	/* ---------- Variants ---------- */

	const swatches = Array.from(document.querySelectorAll<HTMLInputElement>("[data-variant-input]"));
	const variantLabel = document.querySelector<HTMLElement>("[data-variant-label]");
	for (const input of swatches) {
		input.addEventListener("change", () => {
			if (!input.checked) return;
			viewer.variantName = input.value;
			if (variantLabel) variantLabel.textContent = input.dataset.label ?? input.value;
			document.dispatchEvent(new CustomEvent("variant:change", { detail: input.value }));
		});
	}

	/* ---------- Turntable and reset ---------- */

	const autorotate = root.querySelector<HTMLButtonElement>("[data-autorotate]");
	autorotate?.addEventListener("click", () => {
		const on = autorotate.getAttribute("aria-pressed") !== "true";
		autorotate.setAttribute("aria-pressed", String(on));
		viewer.toggleAttribute("auto-rotate", on);
		viewer.setAttribute("auto-rotate-delay", "0");
		viewer.setAttribute("rotation-per-second", "28deg");
	});

	root.querySelector<HTMLButtonElement>("[data-reset]")?.addEventListener("click", () => {
		viewer.cameraOrbit = viewer.dataset.initialOrbit ?? "auto auto auto";
		viewer.fieldOfView = "26deg";
	});

	/* ---------- Dimensions overlay ---------- */

	const dimensionsButton = root.querySelector<HTMLButtonElement>("[data-dimensions]");
	const svg = root.querySelector<SVGSVGElement>("[data-dim-lines]");
	const dimHotspots = Array.from(viewer.querySelectorAll<HTMLElement>(".dim-dot, .dim-label"));
	const lines = {
		width: svg?.querySelector<SVGLineElement>("[data-line=width]"),
		height: svg?.querySelector<SVGLineElement>("[data-line=height]"),
		depth: svg?.querySelector<SVGLineElement>("[data-line=depth]"),
	};
	let dimensionsOn = false;

	const placeDimensions = () => {
		const center = viewer.getBoundingBoxCenter();
		const size = viewer.getDimensions();
		// Height and depth run up the far side, where the stage has room for their labels.
		const { theta } = viewer.getCameraOrbit();
		const x = (size.x / 2) * (Math.sin(theta) >= 0 ? -1 : 1);
		const y = size.y / 2;
		const z = (size.z / 2) * (Math.cos(theta) >= 0 ? 1 : -1);
		const at = (dx: number, dy: number, dz: number) => `${center.x + dx}m ${center.y + dy}m ${center.z + dz}m`;
		viewer.updateHotspot({ name: "hotspot-dot-a", position: at(x, -y, z) });
		viewer.updateHotspot({ name: "hotspot-dot-b", position: at(x, y, z) });
		viewer.updateHotspot({ name: "hotspot-dot-c", position: at(-x, y, z) });
		viewer.updateHotspot({ name: "hotspot-dot-d", position: at(x, -y, -z) });
		viewer.updateHotspot({ name: "hotspot-dim-width", position: at(0, y * 1.18, z) });
		viewer.updateHotspot({ name: "hotspot-dim-height", position: at(x * 1.12, 0, z) });
		viewer.updateHotspot({ name: "hotspot-dim-depth", position: at(x * 1.12, -y, 0) });
	};

	const drawLine = (line: SVGLineElement | null | undefined, from: string, to: string) => {
		if (!line) return;
		const a = viewer.queryHotspot(from);
		const b = viewer.queryHotspot(to);
		if (!a || !b) return;
		line.setAttribute("x1", String(a.canvasPosition.x));
		line.setAttribute("y1", String(a.canvasPosition.y));
		line.setAttribute("x2", String(b.canvasPosition.x));
		line.setAttribute("y2", String(b.canvasPosition.y));
	};

	let drawQueued = false;
	const drawDimensions = () => {
		if (!dimensionsOn || drawQueued) return;
		drawQueued = true;
		placeDimensions();
		// Hotspot screen positions refresh on model-viewer's next render, so the lines follow two frames later.
		requestAnimationFrame(() =>
			requestAnimationFrame(() => {
				drawQueued = false;
				drawLine(lines.width, "hotspot-dot-b", "hotspot-dot-c");
				drawLine(lines.height, "hotspot-dot-a", "hotspot-dot-b");
				drawLine(lines.depth, "hotspot-dot-a", "hotspot-dot-d");
			}),
		);
	};

	const setDimensions = (on: boolean) => {
		dimensionsOn = on;
		dimensionsButton?.setAttribute("aria-pressed", String(on));
		for (const hotspot of dimHotspots) hotspot.hidden = !on;
		if (svg) svg.style.display = on ? "" : "none";
		if (on && viewer.loaded) drawDimensions();
	};

	dimensionsButton?.addEventListener("click", () => setDimensions(!dimensionsOn));
	viewer.addEventListener("camera-change", drawDimensions);
	viewer.addEventListener("load", () => {
		drawDimensions();
		const hint = document.querySelector<HTMLElement>("[data-ar-hint]");
		if (hint) hint.hidden = viewer.canActivateAR;
		const wanted = swatches.find((input) => input.checked)?.value;
		if (wanted && viewer.availableVariants.includes(wanted)) viewer.variantName = wanted;
	});
	window.addEventListener("resize", drawDimensions);
}
