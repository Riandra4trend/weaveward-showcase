import type { ImageMetadata } from "astro";
import { getImage } from "astro:assets";
import type { Product } from "../data/products";

const photos = import.meta.glob<{ default: ImageMetadata }>("../assets/photos/*.jpg", { eager: true });
const posters = import.meta.glob<{ default: ImageMetadata }>("../assets/posters/*.png", { eager: true });

/** A downloaded Pexels photo by file name, for example `photo("craft-carver")`. */
export function photo(name: string): ImageMetadata {
	const entry = photos[`../assets/photos/${name}.jpg`];
	if (!entry) throw new Error(`Missing photo src/assets/photos/${name}.jpg`);
	return entry.default;
}

/** The transparent poster rendered from a model (scripts/render-posters.mjs). */
export function poster(modelId: string): ImageMetadata {
	const entry = posters[`../assets/posters/${modelId}.png`];
	if (!entry) throw new Error(`Missing poster src/assets/posters/${modelId}.png; run scripts/render-posters.mjs`);
	return entry.default;
}

/** The product's main image: its model poster, or its first photo. */
export function productImage(product: Product): ImageMetadata {
	if (product.model) return poster(product.model);
	const first = product.photos[0];
	if (!first) throw new Error(`${product.slug} has neither a model nor a photo`);
	return photo(first);
}

/** An optimised WebP URL, for poster attributes, JSON-LD and Open Graph. */
export async function webpUrl(image: ImageMetadata, width = 800): Promise<string> {
	const result = await getImage({ src: image, width: Math.min(width, image.width), format: "webp", quality: 82 });
	return result.src;
}
