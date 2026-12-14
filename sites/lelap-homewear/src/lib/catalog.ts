import { href } from "@showcase/seo";
import { getImage } from "astro:assets";
import { photo } from "../data/photos";
import { CATEGORY_LABEL, PRODUCTS, productPath } from "../data/products";
import type { CatalogItem } from "./store";

const thumbCache = new Map<string, string>();

/** A small WebP thumbnail URL for client-rendered lists (bag, wishlist, checkout, search). */
export async function thumbFor(src: string, width = 240): Promise<string> {
	const key = `${src}@${width}`;
	const cached = thumbCache.get(key);
	if (cached) return cached;
	const result = await getImage({ src: photo(src), width, format: "webp" });
	thumbCache.set(key, result.src);
	return result.src;
}

let catalogPromise: Promise<CatalogItem[]> | null = null;

/** The compact catalogue embedded on every page for the bag, wishlist and checkout. */
export function buildCatalog(): Promise<CatalogItem[]> {
	catalogPromise ??= Promise.all(
		PRODUCTS.map(async (product) => ({
			sku: product.sku,
			slug: product.slug,
			name: product.name,
			url: href(productPath(product)),
			price: product.price,
			compareAt: product.compareAt ?? null,
			category: CATEGORY_LABEL[product.category],
			sizes: product.sizes,
			soldOut: product.soldOut,
			colors: await Promise.all(
				product.colors.map(async (color) => ({
					name: color.name,
					hex: color.hex,
					thumb: color.image === undefined ? "" : await thumbFor(product.images[color.image].src),
				})),
			),
			thumb: await thumbFor(product.images[0].src),
			weight: product.weight,
			stock: product.stock,
			rating: product.rating,
			nursing: product.nursing,
		})),
	);
	return catalogPromise;
}
