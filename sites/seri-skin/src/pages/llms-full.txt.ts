import { formatRupiah, llmsFullTxt, textResponse } from "@showcase/seo";
import type { APIRoute } from "astro";
import { FAQ } from "../data/faq";
import { INGREDIENTS } from "../data/ingredients";
import { ARTICLES, articleMarkdown, articlePath } from "../data/journal";
import {
	categoryLabel,
	concernLabel,
	PRODUCTS,
	productBySlug,
	productPath,
	productsWithIngredient,
	ratingOf,
	skinTypeLabel,
} from "../data/products";
import { BUNDLES, bundlePrice, bundleValue } from "../data/routines";
import { COURIERS, PAYMENTS, SHIPPING_FACTS, SITE } from "../data/site";
import { QUESTIONS } from "../lib/quiz";
import { ingredientBySlug } from "../data/ingredients";

const home = [
	SITE.tagline,
	"",
	SITE.description,
	"",
	"### Store facts",
	`- Studio and pickup: ${SITE.address.streetAddress}, ${SITE.address.addressLocality} ${SITE.address.postalCode}`,
	`- Studio hours: ${SITE.studioHours}`,
	`- Customer care: ${SITE.customerCareHours}, ${SITE.email}, ${SITE.telephone}`,
	...SHIPPING_FACTS.map((fact) => `- ${fact}`),
	`- Couriers: ${COURIERS.map((courier) => `${courier.name} ${formatRupiah(courier.price)} (${courier.eta})`).join("; ")}`,
	`- Payments: ${PAYMENTS.map((payment) => payment.name).join(", ")}`,
].join("\n");

const shop = PRODUCTS.map((product) => {
	const rating = ratingOf(product);
	return `- [${product.name}](${productPath(product)}): ${categoryLabel(product.category)}; ${product.sizes.map((size) => `${size.label} ${formatRupiah(size.price)}`).join(", ")}; rated ${rating.value} (${rating.count}); concerns: ${product.concerns.map(concernLabel).join(", ")}; skin types: ${product.skinTypes.map(skinTypeLabel).join(", ")}`;
}).join("\n");

const productDocs = PRODUCTS.map((product) => {
	const rating = ratingOf(product);
	return {
		title: product.name,
		path: productPath(product),
		markdown: [
			product.description,
			"",
			`- Category: ${categoryLabel(product.category)}`,
			`- Sizes and prices: ${product.sizes.map((size) => `${size.label} ${formatRupiah(size.price)}`).join("; ")}`,
			`- Rating: ${rating.value} out of 5 from ${rating.count} ratings`,
			`- Suits: ${product.skinTypes.map(skinTypeLabel).join(", ")} skin`,
			`- Helps with: ${product.concerns.map(concernLabel).join(", ")}`,
			`- Texture: ${product.texture}. Fragrance: ${product.fragrance}. Finish: ${product.finish}`,
			"",
			"### Key ingredients",
			...product.keyIngredients.map((item) => `- ${ingredientBySlug(item.slug).name}: ${item.role}`),
			"",
			`### How to use (${product.howTo.when}, ${product.howTo.frequency})`,
			...product.howTo.steps.map((step, index) => `${index + 1}. ${step}`),
			"",
			`### Full ingredient list`,
			product.inci,
			"",
			`Pairs well with: ${product.pairs.map((slug) => productBySlug(slug).name).join(", ")}`,
		].join("\n"),
	};
});

const routines = BUNDLES.map(
	(bundle) =>
		`### ${bundle.name}\n${bundle.description}\n\n- Price: ${formatRupiah(bundlePrice(bundle))} instead of ${formatRupiah(bundleValue(bundle))} (${bundle.discount}% off)\n- Steps: ${bundle.items.map((slug) => productBySlug(slug).name).join(", then ")}`,
).join("\n\n");

const glossary = [...INGREDIENTS]
	.sort((a, b) => a.name.localeCompare(b.name))
	.map(
		(item) =>
			`### ${item.name} (${item.aka})\n${item.does}\n\n- Suits: ${item.suits}${item.local ? `\n- Sourced: ${item.local}` : ""}\n- Found in: ${productsWithIngredient(item.slug).map((product) => product.name).join(", ") || "not in the current range"}`,
	)
	.join("\n\n");

const quiz = [
	"Five questions build a morning and evening routine from the Seri Skin range, in order of use, which can be added to the bag in one tap.",
	"",
	...QUESTIONS.map((question, index) => `${index + 1}. ${question.title} Options: ${question.options.map((option) => option.label).join("; ")}`),
].join("\n");

const faq = FAQ.map((group) => `### ${group.title}\n\n${group.items.map((item) => `**${item.question}**\n${item.answer}`).join("\n\n")}`).join("\n\n");

export const GET: APIRoute = () =>
	textResponse(
		llmsFullTxt({
			name: SITE.name,
			summary: SITE.description,
			documents: [
				{ title: "Home", path: "/", markdown: home },
				{ title: "Shop", path: "/shop/", markdown: shop },
				...productDocs,
				{ title: "Skin quiz", path: "/skin-quiz/", markdown: quiz },
				{ title: "Routine bundles", path: "/routines/", markdown: routines },
				{ title: "Ingredient glossary", path: "/ingredients/", markdown: glossary },
				...ARTICLES.map((article) => ({ title: article.title, path: articlePath(article), markdown: `${article.dek}\n\nBy ${article.author.name}, ${article.author.role}. Published ${article.published}.\n\n${articleMarkdown(article)}` })),
				{ title: "FAQ", path: "/faq/", markdown: faq },
			],
		}),
	);
