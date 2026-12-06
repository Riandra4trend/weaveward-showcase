import { absoluteUrl, llmsFullTxt, textResponse } from "@showcase/seo";
import type { APIRoute } from "astro";
import { CATEGORIES } from "../data/categories";
import { PRODUCTS } from "../data/products";
import { RECIPES } from "../data/recipes";
import { SITE } from "../data/site";
import { faqMarkdown, KEY_FACTS, productLine } from "../lib/llms";

const fmt = (value: number) => (Number.isInteger(value) ? String(value) : value.toFixed(1).replace(/\.0$/, ""));

export const GET: APIRoute = () =>
	textResponse(
		llmsFullTxt({
			name: SITE.name,
			summary: SITE.description,
			documents: [
				{ title: "Key facts", path: "/", markdown: KEY_FACTS.map((fact) => `- ${fact}`).join("\n") },
				...CATEGORIES.map((category) => ({
					title: category.name,
					path: `/c/${category.key}/`,
					markdown: `${category.intro}\n\n${category.facts.map((fact) => `- ${fact}`).join("\n")}\n\n${PRODUCTS.filter((product) => product.category === category.key)
						.map((product) => `- [${productLine(product)}](${absoluteUrl(`/p/${product.slug}/`)}) Keeps ${product.keeps}. ${product.storage}`)
						.join("\n")}`,
				})),
				...RECIPES.map((recipe) => ({
					title: `Recipe: ${recipe.name}`,
					path: `/recipes/${recipe.slug}/`,
					markdown: `${recipe.intro}\n\nServes ${recipe.servings}. Prep ${recipe.prepMinutes} minutes, cook ${recipe.cookMinutes} minutes. ${recipe.nutrition.kcal} kcal per serving.\n\n#### Ingredients\n\n${recipe.ingredients
						.map((ingredient) => `- ${ingredient.qty ? `${fmt(ingredient.qty)}${ingredient.unit ? ` ${ingredient.unit}` : ""} ` : ""}${ingredient.item}${ingredient.note ? `, ${ingredient.note}` : ""}`)
						.join("\n")}\n\n#### Method\n\n${recipe.steps.map((step, index) => `${index + 1}. ${step.title}: ${step.text}`).join("\n")}`,
				})),
				{ title: "FAQ", path: "/faq/", markdown: faqMarkdown() },
			],
		}),
	);
