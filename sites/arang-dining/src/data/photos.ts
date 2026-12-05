import type { ImageMetadata } from "astro";

const files = import.meta.glob<{ default: ImageMetadata }>("../assets/photos/*.jpg", { eager: true });

/** Looks up a downloaded Pexels photo by its file name, for example `photo("hero-satay")`. */
export function photo(name: string): ImageMetadata {
	const entry = files[`../assets/photos/${name}.jpg`];
	if (!entry) throw new Error(`Missing photo src/assets/photos/${name}.jpg`);
	return entry.default;
}
