/** Facts and page lists for llms.txt and llms-full.txt, built from the same data the pages render. */
import { formatRupiah } from "@showcase/seo";
import { CATEGORIES } from "../data/categories";
import { DELIVERY_RULES, FAQ } from "../data/content";
import { PRODUCTS, WEIGHT_OPTIONS } from "../data/products";
import { RECIPES } from "../data/recipes";
import { POLICIES, SITE } from "../data/site";
import { AREAS, hourLabel } from "./delivery";
import { optionPrice, sizeLabel, unitPrice, weightLabel } from "./pricing";

export const KEY_FACTS: string[] = [
	`Business: ${SITE.name}, an online grocery (schema.org GroceryStore) with a dark store at ${SITE.address.streetAddress}, ${SITE.address.addressLocality} ${SITE.address.postalCode}. Packing and customer care: ${SITE.hours.label}. Phone ${SITE.telephone}, WhatsApp ${SITE.whatsapp}, email ${SITE.email}.`,
	`Delivery areas: ${AREAS.map((area) => `${area.name} (fee ${formatRupiah(area.fee)}, windows ${hourLabel(area.windows[0]!)} to ${hourLabel(area.windows[area.windows.length - 1]! + 2)}, order ${area.leadHours} hours ahead)`).join("; ")}.`,
	`Not covered yet: ${AREAS.flatMap((area) => area.districts.filter((district) => !district.covered).map((district) => `${district.name} (${area.name})`)).join(", ")}.`,
	`Slots: ${DELIVERY_RULES.join("; ")}.`,
	`Minimum order ${formatRupiah(POLICIES.minimumOrder)}. Free delivery over ${formatRupiah(POLICIES.freeDeliveryFrom)}. Paper bags ${formatRupiah(POLICIES.bagFee)} per order, returnable crates free. Promo code ${POLICIES.promo.code}: ${POLICIES.promo.percent} percent off groceries, up to ${formatRupiah(POLICIES.promo.cap)}.`,
	`Payment: ${POLICIES.payments.join(", ")}.`,
	`Freshness guarantee: ${POLICIES.freshness}`,
	`Weighed items: ${POLICIES.weighed}`,
	`Substitutions: ${POLICIES.substitution}`,
	`Growers: ${SITE.growers.map((grower) => `${grower.name} (${grower.region}) for ${grower.grows}`).join("; ")}.`,
];

export function productLine(product: (typeof PRODUCTS)[number]): string {
	const price =
		product.sellBy === "weight"
			? `${WEIGHT_OPTIONS.map((grams) => `${weightLabel(grams)} ${formatRupiah(optionPrice(product, grams))}`).join(", ")} (${unitPrice(product)})`
			: `${formatRupiah(product.price)} for ${sizeLabel(product)} (${unitPrice(product)})`;
	return `${product.name}${product.local ? ` (${product.local})` : ""}: ${price}${product.was ? `, promo, usually ${formatRupiah(product.was)}` : ""}. From ${product.originDetail}.`;
}

export const CATEGORY_LINKS = CATEGORIES.map((category) => ({
	title: category.name,
	path: `/c/${category.key}/`,
	description: `${PRODUCTS.filter((product) => product.category === category.key).length} products. ${category.intro}`,
}));

export const RECIPE_LINKS = RECIPES.map((recipe) => ({
	title: recipe.name,
	path: `/recipes/${recipe.slug}/`,
	description: `${recipe.summary} ${recipe.prepMinutes + recipe.cookMinutes} minutes, serves ${recipe.servings}.`,
}));

export function faqMarkdown(): string {
	return FAQ.map((group) => `### ${group.title}\n\n${group.items.map((item) => `**${item.question}**\n\n${item.answer}`).join("\n\n")}`).join("\n\n");
}
