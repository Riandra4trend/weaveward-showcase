import { formatRupiah, llmsTxt, textResponse } from "@showcase/seo";
import type { APIRoute } from "astro";
import { COLLECTIONS } from "../data/collections";
import { categoryPath, collectionPath, storyPath } from "../data/nav";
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
						{ title: "Shop all", path: "/shop/", description: `All ${PRODUCTS.length} pieces with filters for category, collection, finish, availability, price, colour and size` },
						...CATEGORIES.map((category) => ({ title: category.label, path: category.id === "kecil" ? "/sekar-kecil/" : categoryPath(category.id), description: category.blurb })),
						{ title: "Search", path: "/search/?q=voal", description: "Search the catalogue by motif, fabric or colour" },
					],
				},
				{
					title: "Collections and motif stories",
					links: [
						{ title: "All collections", path: "/collections/", description: "The three 2026 motif collections with their editorial stories" },
						...COLLECTIONS.map((collection) => ({ title: `${collection.name}, ${collection.season}`, path: collectionPath(collection.slug), description: collection.intro })),
						{ title: "Motif stories", path: "/motif-stories/", description: "How each collection's prints were drawn, with the meaning of every motif" },
						...COLLECTIONS.map((collection) => ({ title: collection.story.title, path: storyPath(collection.slug), description: collection.story.dek })),
					],
				},
				{
					title: "Products",
					links: PRODUCTS.map((product) => ({ title: product.name, path: productPath(product), description: `${formatRupiah(product.price)}, ${product.short}` })),
				},
				{
					title: "Studio and help",
					links: [
						{ title: "Live drop schedule", path: "/live/", description: "Daily lives at 10.00, 15.00 and 20.00 WIB with hosts, drops and reminders" },
						{ title: "Collaboration", path: "/collaboration/", description: "Capsules with a Doha boutique, a Bandung sewing group and an illustrator" },
						{ title: "Export and reseller", path: "/wholesale/", description: "Reseller and wholesale terms for Indonesia, Saudi Arabia and Qatar, with an enquiry form" },
						{ title: "About the studio", path: "/about/", description: "The Cihapit studio, the team and how a print is made" },
						{ title: "Help and FAQ", path: "/help/", description: "Shipping rates by zone, returns, payment, the size guide and live drop questions" },
					],
				},
			],
		}),
	);
