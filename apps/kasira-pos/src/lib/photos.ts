const files = import.meta.glob<string>("../assets/photos/*.jpg", { eager: true, import: "default", query: "?url" });

/** Product photos keyed by file name without extension, for example "latte". */
export const PHOTOS: Record<string, string> = Object.fromEntries(
	Object.entries(files).map(([path, url]) => [path.split("/").pop()?.replace(/\.jpg$/, "") ?? path, url]),
);

export const PHOTO_KEYS = Object.keys(PHOTOS).sort();

export function photoUrl(key: string | undefined): string | undefined {
	return key ? PHOTOS[key] : undefined;
}
