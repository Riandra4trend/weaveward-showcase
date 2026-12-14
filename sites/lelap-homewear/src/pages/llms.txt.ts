import { llmsTxt, textResponse } from "@showcase/seo";
import type { APIRoute } from "astro";
import { CATEGORIES, PRODUCTS, productPath } from "../data/products";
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
						{ title: "Available items", path: "/shop/", description: `All ${PRODUCTS.length} pieces with filters for category, size, colour, fabric and price` },
						...CATEGORIES.map((c) => ({ title: c.label, path: `/category/${c.id}/`, description: c.blurb })),
						{ title: "Best selling", path: "/best-selling/", description: "Pieces ranked by number sold" },
						{ title: "Last chance to buy", path: "/last-chance/", description: "Final sizes at 26% to 34% off until 21 December 2026" },
						{ title: "Ibu dan Si Kecil capsule", path: "/collaboration/ibu-si-kecil/", description: "Mother-and-baby capsule with nursing daster, rompers and matching pairs" },
						{ title: "Search", path: "/search/", description: "Search by name, colour, fabric or size with ?q=" },
					],
				},
				{
					title: "Resellers",
					links: [
						{ title: "Reseller programme", path: "/reseller-programme/", description: "Tier prices, margin calculator and the application form" },
						{ title: "Reseller locator", path: "/resellers/", description: "Independent resellers by city in Indonesia, Malaysia and Singapore" },
					],
				},
				{
					title: "Help",
					links: [
						{ title: "Help and FAQ", path: "/help/", description: "Payment, COD, shipping rates, exchanges, nursing zips and the size guide" },
						{ title: "Track my order", path: "/track/", description: "Delivery timeline for an order placed on this device" },
						{ title: "About", path: "/about/", description: "The Denpasar story and the Solo workshops" },
					],
				},
			],
			optional: PRODUCTS.map((p) => ({ title: p.name, path: productPath(p), description: p.short })),
		}),
	);
