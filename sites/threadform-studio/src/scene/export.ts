/**
 * Renders transparent PNG posters from the site's own scene. scripts/render-posters.mjs opens
 * /customize/?export on the built site, calls window.threadformExport or window.threadformExportRack
 * for each job and saves the results to src/assets/renders/: product images, plain garments for the
 * no-WebGL configurator, the home story posters and the rack posters used when motion is reduced.
 */
import { colorById, ZONES } from "../data/catalog";
import { PRODUCTS, productDesign } from "../data/products";
import type { Design } from "../lib/design";
import { loadPrintFonts, whenImagesReady } from "./prints";
import { Rack, rackItems } from "./rack";
import { STEPS } from "./story";
import { GarmentViewer } from "./viewer";

export interface PosterRequest {
	design: Design;
	azimuth: number;
	polar?: number;
	width: number;
	height: number;
}

function offscreenCanvas(width: number, height: number): HTMLCanvasElement {
	const canvas = document.createElement("canvas");
	canvas.style.cssText = `position:fixed;left:0;top:0;width:${width}px;height:${height}px;max-width:none;pointer-events:none;z-index:-1`;
	document.body.append(canvas);
	return canvas;
}

export async function renderPoster(request: PosterRequest): Promise<string> {
	await loadPrintFonts();
	const layers = ZONES.flatMap((zone) => request.design.zones[zone.id]);
	await whenImagesReady(layers, {}, colorById(request.design.color).hex);
	const canvas = offscreenCanvas(request.width, request.height);
	const viewer = new GarmentViewer(canvas, { preserveDrawingBuffer: true, pixelRatio: 1, fill: 0.92 });
	viewer.stage.resize();
	await viewer.setDesign(request.design);
	viewer.fit();
	viewer.aim(request.azimuth, request.polar ?? Math.PI * 0.47);
	viewer.redrawPrints();
	viewer.stage.render();
	const url = canvas.toDataURL("image/png");
	viewer.dispose();
	canvas.remove();
	return url;
}

/** The rack at rest with one garment in focus, as the hero shows it before it moves. */
export async function renderRackPoster(request: { width: number; height: number; focus?: number; reserve?: number }): Promise<string> {
	await loadPrintFonts();
	await Promise.all(PRODUCTS.map((product) => whenImagesReady(ZONES.flatMap((zone) => product.zones[zone.id]), {}, colorById(product.color).hex)));
	const canvas = offscreenCanvas(request.width, request.height);
	// The same free band under the hems as the live stage, so the poster and the first frame line up.
	canvas.style.setProperty("--rack-reserve", String(request.reserve ?? 0));
	const rack = new Rack(canvas, rackItems(), { initial: request.focus, intro: false, interactive: false, preserveDrawingBuffer: true, pixelRatio: 1 });
	await rack.ready;
	rack.renderNow();
	const url = canvas.toDataURL("image/png");
	rack.dispose();
	canvas.remove();
	return url;
}

/** The designs the poster script renders: every product and every story step. */
export function exportData(): { products: { slug: string; design: Design }[]; story: Design[] } {
	return {
		products: PRODUCTS.map((product) => ({ slug: product.slug, design: productDesign(product) })),
		story: STEPS.map((step) => step.design),
	};
}
