import { formatRupiah, llmsTxt, textResponse } from "@showcase/seo";
import type { APIRoute } from "astro";
import { ARTICLES, articlePath } from "../data/journal";
import { categoryLabel, fromPrice, PRODUCTS, productPath, ratingOf } from "../data/products";
import { BUNDLES, bundlePrice, bundleValue } from "../data/routines";
import { COURIERS, PAYMENTS, SHIPPING_FACTS, SITE } from "../data/site";

export const GET: APIRoute = () =>
	textResponse(
		llmsTxt({
			name: SITE.name,
			summary: SITE.description,
			details: [
				`Business type: online skincare store with a studio and pickup point at ${SITE.address.streetAddress}, ${SITE.address.addressLocality}. Studio hours: ${SITE.studioHours}. Customer care on WhatsApp and email: ${SITE.customerCareHours}.`,
				`Prices: ${SITE.priceRange}. ${PRODUCTS.length} products across cleansers, toners, serums, moisturisers, sunscreens and masks, plus ${BUNDLES.length} routine bundles that save 15 to 18%.`,
				...SHIPPING_FACTS,
				`Couriers: ${COURIERS.map((courier) => `${courier.name} (${courier.eta}, ${formatRupiah(courier.price)})`).join("; ")}.`,
				`Payment methods: ${PAYMENTS.map((payment) => payment.name).join(", ")}.`,
				"Claims are cosmetic only. Products are not medicines; anyone with a skin condition should see a doctor. Product pages show a clearly labelled sample BPOM notification number because the brand is fictional.",
			],
			sections: [
				{
					title: "Shop and tools",
					links: [
						{ title: "Shop", path: "/shop/", description: "Every product with filters for concern, skin type, category and key ingredient" },
						{ title: "Skin quiz", path: "/skin-quiz/", description: "Five questions that build a personalised morning and evening routine" },
						{ title: "Routine bundles", path: "/routines/", description: "Complete routines with their savings and bundle prices" },
						{ title: "Ingredient glossary", path: "/ingredients/", description: "A to Z of key ingredients: what each does, who it suits, which products contain it" },
						{ title: "FAQ", path: "/faq/", description: "Shipping, returns, payments, ingredients and quiz questions" },
					],
				},
				{
					title: "Products",
					links: PRODUCTS.map((product) => ({
						title: product.name,
						path: productPath(product),
						description: `${categoryLabel(product.category)}, from ${formatRupiah(fromPrice(product))}, rated ${ratingOf(product).value} from ${ratingOf(product).count} ratings. ${product.tagline}`,
					})),
				},
				{
					title: "Routine bundles",
					links: BUNDLES.map((bundle) => ({
						title: bundle.name,
						path: `/routines/#${bundle.slug}`,
						description: `${formatRupiah(bundlePrice(bundle))} instead of ${formatRupiah(bundleValue(bundle))}. ${bundle.tagline}`,
					})),
				},
				{
					title: "Journal",
					links: ARTICLES.map((article) => ({ title: article.title, path: articlePath(article), description: article.description })),
				},
			],
		}),
	);
