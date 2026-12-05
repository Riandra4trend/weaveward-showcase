import { formatRupiah, llmsTxt, textResponse } from "@showcase/seo";
import type { APIRoute } from "astro";
import { ARTICLES } from "../data/journal";
import { CATEGORIES, PRODUCTS } from "../data/products";
import { SITE } from "../data/site";
import { KEY_FACTS } from "../lib/discovery";

export const GET: APIRoute = () =>
	textResponse(
		llmsTxt({
			name: SITE.name,
			summary: SITE.description,
			details: KEY_FACTS,
			sections: [
				{
					title: "Shop",
					links: [
						{ title: "Shop the collection", path: "/shop/", description: `All ${PRODUCTS.length} pieces with filters for category, motif, dye, size, colour and price` },
						...CATEGORIES.map((category) => ({ title: category.label, path: `/shop/?category=${category.id}`, description: category.blurb })),
					],
				},
				{
					title: "Products",
					links: PRODUCTS.map((product) => ({ title: product.name, path: `/products/${product.slug}/`, description: `${formatRupiah(product.price)}, ${product.short}` })),
				},
				{
					title: "Atelier",
					links: [
						{ title: "About the atelier and artisans", path: "/about/", description: "Our Yogyakarta workshop, the people and our principles" },
						{ title: "Boutiques", path: "/stores/", description: "Senopati, Jakarta and Prawirotaman, Yogyakarta, with hours and directions" },
						{ title: "Lookbook", path: "/lookbook/", description: "Tide and Bark, Autumn 2026, with shoppable looks" },
						{ title: "Help and FAQ", path: "/help/", description: "Shipping rates, 14-day returns, exchanges, care and sizing" },
					],
				},
				{
					title: "Journal",
					links: ARTICLES.map((article) => ({ title: article.title, path: `/journal/${article.slug}/`, description: article.dek })),
				},
			],
		}),
	);
