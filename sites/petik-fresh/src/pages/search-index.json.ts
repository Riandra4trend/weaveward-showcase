/** The compact catalogue the browser loads on first search focus, for suggestions and "Buy again". */
import { href } from "@showcase/seo";
import type { APIRoute } from "astro";
import { CATEGORIES, categoryByKey } from "../data/categories";
import { PRODUCTS } from "../data/products";
import { RECIPES } from "../data/recipes";
import { lineSeed } from "../lib/photos";
import { optionWas, unitPrice } from "../lib/pricing";
import type { IndexProduct, SearchIndex } from "../lib/search";

export const GET: APIRoute = async () => {
	const products = await Promise.all(
		PRODUCTS.map(async (product): Promise<IndexProduct> => {
			const aisle = categoryByKey[product.category].name;
			const line = await lineSeed(product);
			return {
				line,
				local: product.local,
				aisle,
				unit: unitPrice(product),
				was: optionWas(product),
				text: [product.name, product.local, product.brand, aisle, product.sub, product.origin, ...product.tags].join(" "),
				rank: product.rank,
			};
		}),
	);
	const index: SearchIndex = {
		products,
		aisles: CATEGORIES.map((category) => ({
			name: category.name,
			href: href(`/c/${category.key}/`),
			text: [category.name, category.short, ...category.subcategories].join(" "),
		})),
		recipes: RECIPES.map((recipe) => ({
			name: recipe.name,
			href: href(`/recipes/${recipe.slug}/`),
			text: [recipe.name, recipe.local, recipe.region, ...recipe.keywords].join(" "),
		})),
	};
	return new Response(JSON.stringify(index), { headers: { "Content-Type": "application/json; charset=utf-8" } });
};
