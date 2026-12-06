/**
 * Static renders exported from the site's own three.js scene by scripts/render-posters.mjs:
 * product fronts and backs, plain garments for the no-WebGL configurator and the hero posters.
 */
import type { ImageMetadata } from "astro";

const files = import.meta.glob<{ default: ImageMetadata }>("../assets/renders/*.png", { eager: true });

export const RENDERS: Record<string, ImageMetadata> = Object.fromEntries(
	Object.entries(files).map(([path, module]) => [path.split("/").pop()?.replace(".png", "") ?? path, module.default]),
);

