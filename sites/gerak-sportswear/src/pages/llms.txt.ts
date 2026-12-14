import { llmsTxt, textResponse } from "@showcase/seo";
import type { APIRoute } from "astro";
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
						{ title: "All products", path: "/shop/", description: `All ${PRODUCTS.length} styles with filters for category, size, colour and price` },
						{ title: "New arrivals", path: "/new-arrivals/", description: "The latest drops, released on the first and third Friday of each month" },
						...CATEGORIES.map((category) => ({ title: category.label, path: `/shop/${category.id}/`, description: category.blurb })),
						{ title: "Search", path: "/search/?q=training", description: "Search by name, colour or fabric" },
					],
				},
				{
					title: "Products",
					links: PRODUCTS.map((product) => ({ title: product.name, path: `/products/${product.slug}/`, description: `Rp ${product.price.toLocaleString("id-ID")}, ${product.short}` })),
				},
				{
					title: "Community and wholesale",
					links: [
						{ title: "Community and run club", path: "/community/", description: "Weekly runs in Tasikmalaya and Jakarta, events and kitted teams" },
						{ title: "Team orders and wholesale", path: "/wholesale/", description: "Pack prices from 12 pieces and the team roster order form" },
						{ title: "About", path: "/about/", description: "The Tasikmalaya workshop, numbers and promises" },
					],
				},
				{
					title: "Help",
					links: [
						{ title: "Help, FAQ and size guide", path: "/help/", description: "Shipping rates by region, returns, payment, COD and a size converter" },
						{ title: "Track an order", path: "/track/", description: "Order status timeline from payment to delivery" },
					],
				},
			],
		}),
	);
