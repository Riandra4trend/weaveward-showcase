import { href } from "@showcase/seo";
import { getImage } from "astro:assets";
import { photo } from "../data/photos";
import { CATEGORY_LABEL, COLORS, isLowStock, PRODUCTS, type Product, type ProductImage, totalStock } from "../data/products";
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

/** The compact catalogue embedded on every page for the bag, mini bag, search, wishlist and checkout. */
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
			categoryId: product.category,
			sizes: product.sizes,
			isNew: product.isNew,
			lowStock: isLowStock(product),
			soldOut: totalStock(product) === 0,
			featured: product.featured,
			rating: product.rating,
			reviewCount: product.reviewCount,
			customPrint: Boolean(product.customPrint),
			pack: product.pack ?? null,
			short: product.short,
			keywords: [product.name, CATEGORY_LABEL[product.category], product.fabric, product.short, ...product.variants.map((v) => v.color)]
				.join(" ")
				.toLowerCase(),
			thumb: await thumbFor(product.images[0]),
			variants: await Promise.all(
				product.variants.map(async (variant) => ({
					id: variant.id,
					color: variant.color,
					hex: COLORS[variant.color],
					thumb: await thumbFor(product.images[variant.images[0]]),
					stock: variant.stock,
				})),
			),
		})),
	);
	return catalogPromise;
}
