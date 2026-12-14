import { href } from "@showcase/seo";
import { getImage } from "astro:assets";
import { photo } from "../data/photos";
import { CATEGORY_LABEL, PRODUCTS, type Product } from "../data/products";
import { sellerBySlug } from "../data/sellers";
import type { CatalogItem } from "./store";

const imageCache = new Map<string, Promise<string>>();

/** A WebP URL for a photo at one width, for JSON-LD, Open Graph and client-rendered lists. */
export function imageUrl(src: string, width = 240): Promise<string> {
	const key = `${src}@${width}`;
	let cached = imageCache.get(key);
	if (!cached) {
		cached = getImage({ src: photo(src), width, format: "webp" }).then((result) => result.src);
		imageCache.set(key, cached);
	}
	return cached;
}

export const productPath = (product: Product) => `/products/${product.slug}/`;
export const sellerPath = (slug: string) => `/sellers/${slug}/`;

let catalogPromise: Promise<CatalogItem[]> | null = null;

/** The compact catalogue embedded on every page for the bag, wishlist, drawer and checkout. */
export function buildCatalog(): Promise<CatalogItem[]> {
	catalogPromise ??= Promise.all(
		PRODUCTS.map(async (product) => {
			const seller = sellerBySlug(product.seller);
			return {
				sku: product.sku,
				slug: product.slug,
				name: product.name,
				url: href(productPath(product)),
				seller: seller.slug,
				sellerName: seller.name,
				sellerCity: seller.city,
				sellerUrl: href(sellerPath(seller.slug)),
				category: CATEGORY_LABEL[product.category],
				categoryId: product.category,
				price: product.price,
				compareAt: product.compareAt ?? null,
				tiers: product.tiers,
				sizes: product.sizes,
				soldOut: product.soldOut ?? [],
				colors: await Promise.all(
					product.colors.map(async (color) => ({
						name: color.name,
						hex: color.hex,
						thumb: color.image === undefined ? null : await imageUrl(product.images[color.image].src),
					})),
				),
				thumb: await imageUrl(product.images[0].src),
				weight: product.weight,
				stock: product.stock,
			};
		}),
	);
	return catalogPromise;
}
