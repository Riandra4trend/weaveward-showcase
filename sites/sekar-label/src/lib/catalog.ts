import { href } from "@showcase/seo";
import { getImage } from "astro:assets";
import { photo } from "../data/photos";
import { CATEGORY_LABEL, PRODUCTS, productPath, type ProductImage } from "../data/products";
import type { CatalogItem } from "./types";

const thumbCache = new Map<string, string>();

/** A small WebP thumbnail URL for client-rendered lists (bag, search, wishlist, checkout). */
export async function thumbFor(image: ProductImage, width = 240): Promise<string> {
	const key = `${image.src}@${width}`;
	const cached = thumbCache.get(key);
	if (cached) return cached;
	const result = await getImage({ src: photo(image.src), width, format: "webp" });
	thumbCache.set(key, result.src);
	return result.src;
}

let catalogPromise: Promise<CatalogItem[]> | null = null;

/** The compact catalogue embedded on every page for the bag, wishlist and instant search. */
export function buildCatalog(): Promise<CatalogItem[]> {
	catalogPromise ??= Promise.all(
		PRODUCTS.map(async (product) => {
			const thumb = await thumbFor(product.images[0]);
			return {
				sku: product.sku,
				slug: product.slug,
				name: product.name,
				url: href(productPath(product)),
				price: product.price,
				compareAt: product.compareAt ?? null,
				category: CATEGORY_LABEL[product.category],
				categoryId: product.category,
				collection: product.collection ?? null,
				finish: product.finish,
				sizing: product.sizing,
				sizes: product.sizes,
				soldOutSizes: product.soldOutSizes,
				colours: await Promise.all(
					product.colours.map(async (colour) => ({
						name: colour.name,
						hex: colour.hex,
						stock: colour.stock,
						thumb: colour.image !== undefined ? await thumbFor(product.images[colour.image]) : thumb,
					})),
				),
				thumb,
				rating: product.rating,
				reviewCount: product.reviewCount,
				weight: product.weight,
				keywords: [product.motif ?? "", product.material, product.finish, product.short, ...product.colours.map((c) => c.name)].join(" "),
			};
		}),
	);
	return catalogPromise;
}
