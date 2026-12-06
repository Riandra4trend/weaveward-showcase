import type { ImageMetadata } from "astro";
import type { PhotoKey } from "./types";

const files = import.meta.glob<{ default: ImageMetadata }>("../assets/photos/*.jpg", { eager: true });

const PHOTOS = Object.fromEntries(
	Object.entries(files).map(([path, mod]) => [path.replace(/^.*\/(.+)\.jpg$/, "$1"), mod.default]),
) as Record<PhotoKey, ImageMetadata>;

export function photo(key: PhotoKey): ImageMetadata {
	const image = PHOTOS[key];
	if (!image) throw new Error(`Unknown photo ${key}`);
	return image;
}
