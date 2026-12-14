import { llmsTxt, textResponse } from "@showcase/seo";
import type { APIRoute } from "astro";
import { BRANDS } from "../data/brands";
import { ARTICLES } from "../data/journal";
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
						{ title: "Shop all", path: "/shop/", description: `All ${PRODUCTS.length} pieces with filters for department, category, label, price and pre-order` },
						...CATEGORIES.map((c) => ({ title: c.label, path: `/category/${c.id}/`, description: c.intro })),
						{ title: "Pre-order", path: "/collections/pre-order/", description: "Pieces from the next workshop batches with estimated ship dates" },
						{ title: "New arrivals", path: "/collections/new-arrivals/", description: "Pieces added since mid November 2026" },
						{ title: "Year-end sale", path: "/collections/sale/", description: "Reduced pieces, up to 30% off until 31 December 2026" },
						{ title: "Kurasi Live", path: "/collections/live/", description: "Live prices from the Thursday 19.00 WIB studio session" },
						{ title: "Search", path: "/search/", description: "Search pieces and labels with ?q=" },
					],
				},
				{
					title: "Labels",
					links: [
						{ title: "Brand directory", path: "/brands/", description: `All ${BRANDS.length} labels from A to Z` },
						...BRANDS.map((b) => ({ title: b.name, path: `/brands/${b.slug}/`, description: `${b.craft}, ${b.city}, since ${b.founded}` })),
					],
				},
				{
					title: "Membership and help",
					links: [
						{ title: "Kurasi Points and tiers", path: "/membership/", description: "1% to 3% back in points, Sahabat, Kerabat and Kurator tiers" },
						{ title: "Help centre", path: "/help/", description: "Payment, shipping rates, pre-orders, returns, points and size guides" },
						{ title: "About Kurasi", path: "/about/", description: "How the buying team chooses labels" },
					],
				},
				{
					title: "The Kurasi Edit",
					links: [{ title: "Journal", path: "/journal/", description: "Trend reports and guides" }, ...ARTICLES.map((a) => ({ title: a.title, path: `/journal/${a.slug}/`, description: a.dek }))],
				},
			],
			optional: PRODUCTS.map((p) => ({ title: p.name, path: productPath(p), description: p.short })),
		}),
	);
