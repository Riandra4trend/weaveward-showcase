import type { ImageMetadata } from "astro";

/** Every Pexels photo in src/assets/photos, keyed by file name without extension. */
const files = import.meta.glob<{ default: ImageMetadata }>("../assets/photos/*.jpg", { eager: true });

const PHOTOS: Record<string, ImageMetadata> = Object.fromEntries(
	Object.entries(files).map(([path, module]) => [path.split("/").pop()!.replace(/\.jpg$/, ""), module.default]),
);

export function photo(name: string): ImageMetadata {
	const image = PHOTOS[name];
	if (!image) throw new Error(`Missing photo src/assets/photos/${name}.jpg`);
	return image;
}
