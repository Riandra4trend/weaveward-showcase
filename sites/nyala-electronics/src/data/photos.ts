import type { ImageMetadata } from "astro";
import { getImage } from "astro:assets";

const files = import.meta.glob<{ default: ImageMetadata }>("../assets/photos/*.jpg", { eager: true });

/** Looks up a downloaded Pexels photo by file name, for example `photo("buds-pro")`. */
export function photo(name: string): ImageMetadata {
	const entry = files[`../assets/photos/${name}.jpg`];
	if (!entry) throw new Error(`Missing photo src/assets/photos/${name}.jpg`);
	return entry.default;
}

/** A small square WebP for the bag, compare table and order summaries. */
export async function thumb(name: string): Promise<string> {
	const image = await getImage({ src: photo(name), width: 240, height: 240, format: "webp", fit: "cover" });
	return image.src;
}

/** A 1200 px JPEG for Open Graph and JSON-LD images. */
export async function socialImage(name: string): Promise<string> {
	const image = await getImage({ src: photo(name), width: 1200, format: "jpg" });
	return image.src;
}
