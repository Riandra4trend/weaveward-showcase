import { href } from "@showcase/seo";
import { getImage } from "astro:assets";
import { photo } from "../data/photos";
import { categoryLabel, PRODUCTS, productPath } from "../data/products";
import { BUNDLES, bundlePrice, bundleValue } from "../data/routines";
import type { ClientCatalog } from "./bag";

let cached: ClientCatalog | undefined;

const thumb = async (name: string): Promise<string> =>
	(await getImage({ src: photo(name), width: 240, height: 300, fit: "cover", format: "webp" })).src;

/** The small catalogue the bag, drawer, quiz and checkout scripts read from the page. */
export async function buildCatalog(): Promise<ClientCatalog> {
	if (cached) return cached;
	const products: ClientCatalog["products"] = {};
	for (const product of PRODUCTS) {
		products[product.slug] = {
			name: product.name,
			category: categoryLabel(product.category),
			url: href(productPath(product)),
			image: await thumb(product.photo),
			sizes: product.sizes,
		};
	}
	const bundles: ClientCatalog["bundles"] = {};
	for (const bundle of BUNDLES) {
		bundles[bundle.slug] = {
			name: bundle.name,
			url: href(`/routines/#${bundle.slug}`),
			image: await thumb(bundle.photo),
			price: bundlePrice(bundle),
			value: bundleValue(bundle),
			items: bundle.items.map((slug) => products[slug]?.name ?? slug),
		};
	}
	cached = { products, bundles };
	return cached;
}
