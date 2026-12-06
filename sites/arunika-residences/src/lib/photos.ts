import type { ImageMetadata } from "astro";

const modules = import.meta.glob<{ default: ImageMetadata }>("../assets/photos/*.jpg", { eager: true });

const byName = Object.fromEntries(
	Object.entries(modules).map(([file, module]) => [file.split("/").pop()!.replace(/\.jpg$/, ""), module.default]),
);

/** Looks up a downloaded Pexels photo by the name it was saved under; fails the build if it is missing. */
export function photo(name: string): ImageMetadata {
	const image = byName[name];
	if (!image) throw new Error(`Missing photo "${name}" in src/assets/photos`);
	return image;
}
