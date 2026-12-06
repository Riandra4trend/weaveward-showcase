/**
 * Renders transparent PNG posters from the site's own scene. scripts/render-posters.mjs opens
 * /customize/?export, calls window.threadformExport for each job and saves the results to
 * src/assets/renders/: product images, plain garments for the no-WebGL configurator and the
 * home story posters used when motion is reduced.
 */
import { colorById, ZONES } from "../data/catalog";
import { PRODUCTS, productDesign } from "../data/products";
import type { Design } from "../lib/design";
import { loadPrintFonts, whenImagesReady } from "./prints";
import { STEPS } from "./story";
import { GarmentViewer } from "./viewer";

export interface PosterRequest {
	design: Design;
	azimuth: number;
	polar?: number;
	width: number;
	height: number;
}

export async function renderPoster(request: PosterRequest): Promise<string> {
	await loadPrintFonts();
	const layers = ZONES.flatMap((zone) => request.design.zones[zone.id]);
	await whenImagesReady(layers, {}, colorById(request.design.color).hex);
	const canvas = document.createElement("canvas");
	canvas.style.cssText = `position:fixed;left:0;top:0;width:${request.width}px;height:${request.height}px;pointer-events:none;z-index:-1`;
	document.body.append(canvas);
	const viewer = new GarmentViewer(canvas, { preserveDrawingBuffer: true, pixelRatio: 1, fill: 0.9 });
	viewer.stage.resize();
	viewer.setDesign(request.design);
	viewer.fit();
	viewer.aim(request.azimuth, request.polar ?? Math.PI * 0.47);
	viewer.redrawPrints();
	viewer.stage.render();
	const url = canvas.toDataURL("image/png");
	viewer.dispose();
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
