import { href } from "@showcase/seo";
import { getImage } from "astro:assets";
import { photo } from "../data/photos";
import { CATEGORY_LABEL, PRODUCTS, type Product, type ProductImage } from "../data/products";
import type { CatalogItem } from "./store";

const thumbCache = new Map<string, string>();

/** A small WebP thumbnail URL for client-rendered lists (bag, search, wishlist, checkout). */
export async function thumbFor(image: ProductImage, width = 320): Promise<string> {
	const key = `${image.src}@${width}`;
	const cached = thumbCache.get(key);
	if (cached) return cached;
	const result = await getImage({ src: photo(image.src), width, format: "webp" });
	thumbCache.set(key, result.src);
	return result.src;
}

export const productPath = (product: Product) => `/products/${product.slug}/`;

let catalogPromise: Promise<CatalogItem[]> | null = null;

/** The compact catalogue embedded on every page for the bag, wishlist, search and gift box. */
export function buildCatalog(): Promise<CatalogItem[]> {
	catalogPromise ??= Promise.all(
		PRODUCTS.map(async (product) => ({
			sku: product.sku,
			slug: product.slug,
			name: product.name,
			kind: product.kind,
			url: href(productPath(product)),
			price: product.price,
			category: CATEGORY_LABEL[product.category],
			categoryId: product.category,
			fabric: product.fabric,
			colors: product.colors,
			sizes: product.sizes,
			soldOut: product.soldOut,
			lowStock: product.lowStock,
			thumb: await thumbFor(product.images[0] as ProductImage),
			variants: await Promise.all(
				(product.variants ?? []).map(async (variant) => ({ label: variant.label, thumb: await thumbFor(product.images[variant.image] as ProductImage) })),
			),
			weight: product.weight,
			rating: product.rating,
			reviewCount: product.reviewCount,
			isNew: product.isNew,
			newborn: product.newborn,
			giftable: product.giftable,
			featured: product.featured,
			added: product.added,
			collab: product.collab ?? "",
			short: product.short,
		})),
	);
	return catalogPromise;
}

/** The absolute-path social image for a product page. */
export async function socialImage(image: ProductImage): Promise<string> {
	const result = await getImage({ src: photo(image.src), width: 1200, format: "jpeg" });
	return result.src;
}
