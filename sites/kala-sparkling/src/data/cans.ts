import type { ImageMetadata } from "astro";

/** Can renders exported from the site's own scene by scripts/render-cans.mjs. */
const renders = import.meta.glob<{ default: ImageMetadata }>("../assets/cans/*.png", { eager: true });

export function canRender(subject: string, side: "front" | "side" = "front"): ImageMetadata {
	const file = subject === "lineup" ? "lineup" : `${subject}-${side}`;
	const image = renders[`../assets/cans/${file}.png`]?.default;
	if (!image) throw new Error(`Missing can render ${file}.png: run npm run render:cans`);
	return image;
}
