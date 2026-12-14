import { href } from "@showcase/seo";
import { getImage } from "astro:assets";
import { brandName } from "../data/brands";
import { photo } from "../data/photos";
import { CATEGORY_LABEL, PRODUCTS, type Product, productPath, shipWindow } from "../data/products";
import type { CatalogItem } from "./store";

const thumbCache = new Map<string, string>();

/** A small WebP thumbnail URL for client-rendered lists (bag, checkout, payment, tracking). */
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
		PRODUCTS.map(async (product: Product) => ({
			sku: product.sku,
			slug: product.slug,
			name: product.name,
			brand: product.brand,
			brandName: brandName(product.brand),
			url: href(productPath(product)),
			price: product.price,
			compareAt: product.compareAt ?? null,
			category: CATEGORY_LABEL[product.category],
			type: product.type,
			colours: await Promise.all(
				product.colours.map(async (colour) => ({ name: colour.name, thumb: await thumbFor(product.images[colour.images[0]].src) })),
			),
			sizes: product.sizes,
			thumb: await thumbFor(product.images[0].src),
			preorder: product.preorder ? shipWindow(product.preorder) : null,
			earlyAccess: product.earlyAccess?.opensToAll ?? null,
		})),
	);
	return catalogPromise;
}
