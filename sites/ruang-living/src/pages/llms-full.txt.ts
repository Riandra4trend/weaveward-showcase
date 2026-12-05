import { formatRupiah, llmsFullTxt, textResponse } from "@showcase/seo";
import type { APIRoute } from "astro";
import { FAQ } from "../data/faq";
import { LOOKS } from "../data/looks";
import { MODEL_CREDITS } from "../data/models";
import { categoryLabel, MATERIAL_LABELS, PRODUCTS, productBySlug, productPath } from "../data/products";
import { POLICY, SITE } from "../data/site";

const productMarkdown = PRODUCTS.map((product) =>
	[
		`### ${product.name}`,
		"",
		`- Price: ${formatRupiah(product.price)}`,
		`- Category: ${categoryLabel(product.category)}`,
		`- Size: ${product.size.w} cm wide, ${product.size.d} cm deep, ${product.size.h} cm high`,
		`- Materials: ${product.materials.map((key) => MATERIAL_LABELS[key]).join(", ")}`,
		`- 3D and AR: ${product.model ? "yes" : "no, photographs only"}`,
		...(product.variants ? [`- Colours: ${product.variants.map((variant) => variant.label).join(", ")}`] : []),
		`- Delivery: ${product.leadTime}`,
		`- Assembly: ${product.assembly.note}`,
		`- Rating: ${product.rating} out of 5 from ${product.ratingCount} reviews`,
		"",
		...product.description,
		"",
		...product.specs.map(([label, value]) => `- ${label}: ${value}`),
	].join("\n"),
).join("\n\n");

export const GET: APIRoute = () =>
	textResponse(
		llmsFullTxt({
			name: SITE.name,
			summary: SITE.description,
			documents: [
				{
					title: "Home",
					path: "/",
					markdown: `${SITE.tagline}. ${SITE.description}\n\nShowroom: ${SITE.address.streetAddress}, ${SITE.address.addressLocality}. ${SITE.hours}.\n\nWhite-glove delivery in ${POLICY.whiteGloveCities.join(", ")}, ${POLICY.returnDays}-day returns and a ${POLICY.warrantyYears}-year warranty on teak frames.`,
				},
				{ title: "Products", path: "/shop/", markdown: productMarkdown },
				{
					title: "Room planner",
					path: "/room-planner/",
					markdown:
						"Enter the room width and depth in centimetres (200 to 1200 cm). Add true-size footprints of sofas, chairs, poufs and planters, drag them into place, rotate them in 90 degree steps and move them with the arrow keys. The planner warns about overlaps, pieces outside the walls, a blocked door swing and walkways narrower than the chosen minimum (45, 60 or 90 cm). The layout is saved in the browser, and the whole layout can be added to the bag in one click.",
				},
				{
					title: "Shop the look",
					path: "/inspiration/",
					markdown: LOOKS.map((look) => `### ${look.title} (${look.room}, ${look.city})\n\n${look.story}\n\nPieces: ${look.spots.map((spot) => productBySlug(spot.slug).name).join(", ")}`).join("\n\n"),
				},
				{
					title: "FAQ",
					path: "/faq/",
					markdown: FAQ.map((group) => `### ${group.title}\n\n${group.items.map((item) => `**${item.question}**\n\n${item.answer}`).join("\n\n")}`).join("\n\n"),
				},
				{
					title: "About",
					path: "/about/",
					markdown: `${SITE.name} was founded in ${SITE.founded} by a Jakarta designer and a third-generation carver from Tahunan, Jepara. 38 makers build every piece from plantation teak aged 25 years or more, kiln dried to 10 to 12% moisture and joined by hand.`,
				},
				{
					title: "Credits",
					path: "/credits/",
					markdown: MODEL_CREDITS.map((credit) => `- ${credit.title} by ${credit.author}, ${credit.license}, ${credit.source} (used for ${credit.usedFor}, see ${productPath(PRODUCTS.find((product) => product.model === credit.id) ?? PRODUCTS[0]!)})`).join("\n"),
				},
			],
		}),
	);
