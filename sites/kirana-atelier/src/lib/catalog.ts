import { href } from "@showcase/seo";
import { getImage } from "astro:assets";
import { photo } from "../data/photos";
import { CATEGORY_LABEL, PRODUCTS, type Product, type ProductImage } from "../data/products";
import type { CatalogItem } from "./bag";

const thumbCache = new Map<string, string>();

/** A small WebP thumbnail URL for client-rendered lists (bag, search, checkout). */
export async function thumbFor(image: ProductImage, width = 240): Promise<string> {
	const key = `${image.src}@${width}`;
	const cached = thumbCache.get(key);
	if (cached) return cached;
	const result = await getImage({ src: photo(image.src), width, format: "webp" });
	thumbCache.set(key, result.src);
	return result.src;
}

export const productPath = (product: Product) => `/products/${product.slug}/`;

let catalogPromise: Promise<CatalogItem[]> | null = null;

/** The compact catalogue embedded on every page for the bag, mini bag and search. */
export function buildCatalog(): Promise<CatalogItem[]> {
	catalogPromise ??= Promise.all(
		PRODUCTS.map(async (product) => ({
			sku: product.sku,
			slug: product.slug,
			name: product.name,
			url: href(productPath(product)),
			price: product.price,
			category: CATEGORY_LABEL[product.category],
			motifs: product.motifs,
			dyes: product.dyes,
			colors: product.colors,
			sizes: product.sizes,
			soldOut: product.soldOut,
			thumb: await thumbFor(product.images[0]),
			variants: await Promise.all(
				(product.variants ?? []).map(async (variant) => ({ label: variant.label, thumb: await thumbFor(product.images[variant.image]) })),
			),
		})),
	);
	return catalogPromise;
}
