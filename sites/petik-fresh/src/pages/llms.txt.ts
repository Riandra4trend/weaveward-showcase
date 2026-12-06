import { llmsTxt, textResponse } from "@showcase/seo";
import type { APIRoute } from "astro";
import { SITE } from "../data/site";
import { CATEGORY_LINKS, KEY_FACTS, RECIPE_LINKS } from "../lib/llms";

export const GET: APIRoute = () =>
	textResponse(
		llmsTxt({
			name: SITE.name,
			summary: SITE.description,
			details: KEY_FACTS,
			sections: [
				{
					title: "Pages",
					links: [
						{ title: "Home", path: "/", description: "Delivery area and slot checker, weekly promos, aisles, this week's harvest, buy again and recipes" },
						{ title: "Delivery areas, slots and fees", path: "/delivery/", description: "Coverage by district, 2-hour windows, cut-offs, fees and the 24-hour freshness guarantee" },
						{ title: "FAQ", path: "/faq/", description: "Delivery, freshness, weighed items, substitutions, payment, bags and promo codes" },
						{ title: "Search", path: "/search/", description: "Typo-tolerant search across every product by English or Indonesian name" },
						{ title: "Recipes", path: "/recipes/", description: "Indonesian recipes with a servings scaler and add all ingredients to cart" },
					],
				},
				{ title: "Aisles", links: CATEGORY_LINKS },
				{ title: "Recipes", links: RECIPE_LINKS },
			],
			optional: [{ title: "Full product catalogue with prices", path: "/llms-full.txt" }],
		}),
	);
