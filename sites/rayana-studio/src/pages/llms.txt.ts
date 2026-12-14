import { llmsTxt, textResponse } from "@showcase/seo";
import type { APIRoute } from "astro";
import { CATEGORIES, COLLABS, PRODUCTS, BEST_SELLERS } from "../data/products";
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
						{ title: "Available items", path: "/shop/", description: `All ${PRODUCTS.length} styles with filters for category, size, colour, price and sort in the URL` },
						{ title: "Best selling", path: "/best-selling/", description: "Styles ranked by units sold" },
						{ title: "Last Chance To Buy", path: "/sale/", description: "Final pieces at up to 35% off, 12 to 14 December 2026, with a countdown" },
						{ title: "Search", path: "/search/", description: "Search by name, category, fabric or colour with ?q=" },
						...CATEGORIES.map((c) => ({ title: c.label, path: `/category/${c.id}/`, description: c.intro.split(". ")[0] })),
					],
				},
				{
					title: "Collaborations",
					links: COLLABS.map((c) => ({ title: `${c.name}: ${c.title}`, path: `/collaboration/${c.slug}/`, description: c.dek })),
				},
				{
					title: "Best-selling products",
					links: BEST_SELLERS.slice(0, 8).map((p) => ({ title: p.name, path: `/products/${p.slug}/`, description: p.short })),
				},
				{
					title: "Service",
					links: [
						{ title: "Store locator", path: "/stores/", description: "Bekasi, Jakarta (Tebet) and Bandung stores with hours and open status" },
						{ title: "Help, FAQ and size guide", path: "/help/", description: "Payment, shipping rates, exchanges, size finder and rayon care" },
						{ title: "Track your order", path: "/track/", description: "Order status timeline and courier tracking number" },
						{ title: "About", path: "/about/", description: "The Bekasi workshop, how pieces are made and who makes them" },
					],
				},
			],
			optional: PRODUCTS.filter((p) => !BEST_SELLERS.slice(0, 8).includes(p)).map((p) => ({ title: p.name, path: `/products/${p.slug}/`, description: p.short })),
		}),
	);
