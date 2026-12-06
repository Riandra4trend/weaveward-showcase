import { href } from "@showcase/seo";
import type { ImageMetadata } from "astro";
import { getImage } from "astro:assets";
import type { Product } from "../data/products";
import type { CartLine } from "../scripts/store";
import { optionPrice, sizeLabel } from "./pricing";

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

const thumbs = new Map<string, Promise<string>>();

/** A 160 px square WebP for carts, suggestions and order history; cached per photo across the build. */
export function thumbUrl(name: string): Promise<string> {
	let pending = thumbs.get(name);
	if (!pending) {
		pending = getImage({ src: photo(name), width: 160, height: 160, fit: "cover", format: "webp", quality: 72 }).then((image) => image.src);
		thumbs.set(name, pending);
	}
	return pending;
}

/** What a cart line needs before the shopper picks a quantity and substitution preference. */
export type LineSeed = Omit<CartLine, "qty" | "sub">;

/** The data a cart line needs, serialised onto quick-add buttons and recipe ingredients. */
export async function lineSeed(product: Product, grams?: number): Promise<LineSeed> {
	const weight = product.sellBy === "weight" ? (grams ?? product.defaultGrams ?? 500) : undefined;
	return {
		id: weight ? `${product.slug}@${weight}` : product.slug,
		slug: product.slug,
		name: product.name,
		size: sizeLabel(product, weight),
		grams: weight,
		weighed: product.sellBy === "weight",
		price: optionPrice(product, weight),
		href: href(`/p/${product.slug}/`),
		thumb: product.photo ? await thumbUrl(product.photo) : undefined,
		art: product.photo ? undefined : product.art,
	};
}
