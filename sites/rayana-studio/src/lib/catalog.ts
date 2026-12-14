import { href } from "@showcase/seo";
import { getImage } from "astro:assets";
import { photo } from "../data/photos";
import { CATEGORY_LABEL, PRODUCTS, type Product } from "../data/products";
import type { CatalogItem } from "./store";

const thumbCache = new Map<string, string>();

/** A small WebP thumbnail URL for client-rendered lists (bag, search, checkout). */
export async function thumbFor(src: string, width = 240): Promise<string> {
	const key = `${src}@${width}`;
	const cached = thumbCache.get(key);
	if (cached) return cached;
	const result = await getImage({ src: photo(src), width, format: "webp" });
	thumbCache.set(key, result.src);
	return result.src;
}

export const productPath = (product: Product) => `/products/${product.slug}/`;

let catalogPromise: Promise<CatalogItem[]> | null = null;

/** The compact catalogue embedded on every page for the bag, wishlist, search and checkout. */
export function buildCatalog(): Promise<CatalogItem[]> {
	catalogPromise ??= Promise.all(
		PRODUCTS.map(async (product) => {
			const thumb = await thumbFor(product.images[0].src);
			return {
				sku: product.sku,
				slug: product.slug,
				name: product.name,
				url: href(productPath(product)),
				price: product.price,
				compareAt: product.compareAt ?? 0,
				category: CATEGORY_LABEL[product.category],
				sizes: product.sizes,
				stock: product.stock,
				weight: product.weight,
				thumb,
				colors: await Promise.all(
					product.colors.map(async (color) => ({
						name: color.name,
						hex: color.hex,
						soldOut: color.soldOut ?? [],
						thumb: color.image === undefined ? thumb : await thumbFor(product.images[color.image].src),
					})),
				),
			};
		}),
	);
	return catalogPromise;
}
