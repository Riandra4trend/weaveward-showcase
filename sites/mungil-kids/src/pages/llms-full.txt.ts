import { llmsFullTxt, textResponse } from "@showcase/seo";
import type { APIRoute } from "astro";
import { CHECKLIST } from "../data/checklist";
import { FAQ } from "../data/faq";
import { CATEGORIES, CATEGORY_LABEL, COLLABS, collabProducts, newbornProducts, PRODUCTS, productsIn, reviewsFor } from "../data/products";
import { POLICY, SEASON, SITE } from "../data/site";
import { SIZE_CHART } from "../data/sizing";
import { STORIES } from "../data/stories";
import { productPath } from "../lib/catalog";
import { rateTable, rupiah } from "../lib/shipping";
import { WRAPS } from "../lib/store";

const sizeTable = [
	"| Size | Age | Height | Weight | Chest | Length |",
	"|---|---|---|---|---|---|",
	...SIZE_CHART.map((row) => `| ${row.id} | ${row.age} | ${row.height[0]} to ${row.height[1]} cm | ${row.weight[0]} to ${row.weight[1]} kg | ${row.chest} cm | ${row.length} cm |`),
].join("\n");

const list = (products: typeof PRODUCTS) => products.map((product) => `- ${product.name}: ${rupiah(product.price)}, sizes ${product.sizes.join(", ")}. ${product.short}`).join("\n");

export const GET: APIRoute = () =>
	textResponse(
		llmsFullTxt({
			name: SITE.name,
			summary: SITE.description,
			documents: [
				{
					title: "Home",
					path: "/",
					markdown: [
						SEASON.intro,
						...STORIES.map((story) => `### ${story.title.join(" ")}: ${story.subtitle}\n\n${story.overview}\n\n${story.feature}`),
					].join("\n\n"),
				},
				{ title: "The collection", path: "/shop/", markdown: list(PRODUCTS) },
				{ title: "Newborn line", path: "/newborn/", markdown: `Pieces for 0 to 6 months.\n\n${list(newbornProducts())}` },
				...CATEGORIES.map((category) => ({ title: category.label, path: `/category/${category.id}/`, markdown: `${category.blurb} Ages: ${category.ages}.\n\n${list(productsIn(category.id))}` })),
				...COLLABS.map((collab) => ({ title: collab.name, path: `/collaboration/${collab.id}/`, markdown: `${collab.intro}\n\n${collab.story.join("\n\n")}\n\n${list(collabProducts(collab.id))}` })),
				...PRODUCTS.map((product) => ({
					title: product.name,
					path: productPath(product),
					markdown: [
						`${CATEGORY_LABEL[product.category]}. ${rupiah(product.price)}. Sizes: ${product.sizes.join(", ")}${product.soldOut.length ? ` (sold out: ${product.soldOut.join(", ")})` : ""}. Colours: ${(product.variants?.map((variant) => variant.label) ?? product.colors).join(", ")}. Rated ${product.rating} from ${product.reviewCount} reviews.`,
						product.description,
						`Fit: ${product.fitNote}`,
						`Features:\n${product.features.map((feature) => `- ${feature}`).join("\n")}`,
						`Materials: ${product.materials.join("; ")}. Care: ${product.care.join("; ")}.`,
						`Reviews:\n${reviewsFor(product)
							.map((review) => `- ${review.rating}/5, ${review.author}, ${review.city}: ${review.body}`)
							.join("\n")}`,
					].join("\n\n"),
				})),
				{
					title: "Size finder and size guide",
					path: "/size-finder/",
					markdown: `Height decides the size, weight moves it up when it points to a bigger size, and age is the fallback. Within 2 cm of the top of a height range, the next size up is suggested.\n\n${sizeTable}`,
				},
				{
					title: "Gift box builder",
					path: "/gift-box/",
					markdown: `Pick three giftable pieces in any sizes; they are 10% off. Wraps: ${WRAPS.map((wrap) => `${wrap.label} ${rupiah(wrap.price)} (${wrap.detail})`).join("; ")}. Card messages up to 160 characters, written by hand. Prices never appear inside.`,
				},
				{
					title: "Newborn checklist",
					path: "/newborn-checklist/",
					markdown: CHECKLIST.map((group) => `### ${group.title}\n\n${group.intro}\n\n${group.items.map((item) => `- ${item.name}: ${item.quantity}. ${item.note}`).join("\n")}`).join("\n\n"),
				},
				{
					title: "Help and FAQ",
					path: "/help/",
					markdown: [
						`Shipping rates from Jakarta Barat, per kg:\n${rateTable()
							.map((rate) => `- ${rate.label}: from ${rupiah(rate.from)}, ${rate.days}`)
							.join("\n")}\n\nFree regular shipping up to Rp 30.000 from ${rupiah(POLICY.freeShippingThreshold)}.`,
						...FAQ.map((group) => `### ${group.title}\n\n${group.items.map((item) => `**${item.question}**\n\n${item.answer}`).join("\n\n")}`),
					].join("\n\n"),
				},
				{
					title: "About Mungil",
					path: "/about/",
					markdown:
						"Mungil began in 2019 at a kitchen table in Kembangan, Jakarta Barat, when the founder could not find a swaddle that stayed cool in a room without air conditioning. Fourteen people now cut, sew, wash and pack every piece in the same neighbourhood. Principles: cool before cute, easy at 3 am, honest sizing, fewer and better pieces.",
				},
			],
		}),
	);
