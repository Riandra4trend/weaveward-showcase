/**
 * Renders transparent PNGs of the cans from the same scene the site uses. `scripts/render-cans.mjs`
 * calls `window.kalaExport` on a page opened with `?export` and saves the results to src/assets/cans/,
 * which become the static fallback for reduced motion and browsers without WebGL.
 */
import { Color } from "three";
import { FLAVORS, flavorBySlug } from "../data/flavors";
import { CAN, createCanKit, labelTexture } from "./can";
import { loadLabelFonts } from "./label";
import { createStage, distanceFor } from "./stage";

export interface ExportRequest {
	/** One flavour, or "lineup" for all four side by side. */
	subject: string;
	side: "front" | "side";
	width: number;
	height: number;
}

const YAW = { front: -Math.PI / 4 + 0.38, side: -Math.PI / 4 - Math.PI / 2 + 0.3 } as const;

export async function renderCanPng(request: ExportRequest): Promise<string> {
	await loadLabelFonts();
	const canvas = document.createElement("canvas");
	const stage = createStage(canvas, { preserveDrawingBuffer: true, pixelRatio: 1 });
	stage.renderer.setSize(request.width, request.height, false);
	stage.camera.aspect = request.width / request.height;
	stage.camera.updateProjectionMatrix();
	const kit = createCanKit({ droplets: 0, quality: "high" });
	const lineup = request.subject === "lineup";
	const flavors = lineup ? FLAVORS : [flavorBySlug(request.subject)];
	const textures = flavors.map((flavor) => labelTexture(flavor, 2048, stage.renderer.capabilities.getMaxAnisotropy()));
	const accent = flavors[flavors.length - 1] ?? FLAVORS[0];
	if (!accent) throw new Error("No flavour");
	kit.rim.uRimColor.value.set(lineup ? "#fff4e0" : accent.light);
	kit.rim.uRimStrength.value = 0.8;
	stage.rimLeft.color = new Color(lineup ? "#ffffff" : accent.color);
	stage.rimRight.color = new Color(lineup ? "#ffffff" : accent.light);

	const spacing = CAN.radius * 2 * 1.32;
	textures.forEach((texture, index) => {
		const can = kit.make(texture);
		can.spinner.rotation.set(0.05, YAW[request.side] + (lineup ? (index - 1.5) * -0.12 : 0), 0, "XYZ");
		if (lineup) can.holder.position.x = (index - (flavors.length - 1) / 2) * spacing;
		stage.scene.add(can.holder);
	});
	const fitHeight = distanceFor(stage.camera, CAN.height * 1.08, 0.94);
	const fitWidth = distanceFor(stage.camera, (lineup ? spacing * 4 : CAN.radius * 2) * 1.08, 0.94 * stage.camera.aspect);
	stage.camera.position.set(0, 1.4, Math.max(fitHeight, fitWidth));
	stage.camera.lookAt(0, 0, 0);
	stage.render();
	const url = canvas.toDataURL("image/png");
	textures.forEach((texture) => texture.dispose());
	kit.dispose();
	stage.dispose();
	return url;
}
