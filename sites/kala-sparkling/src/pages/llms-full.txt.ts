import { formatRupiah, llmsFullTxt, textResponse } from "@showcase/seo";
import type { APIRoute } from "astro";
import { FAQS } from "../data/faqs";
import { COMPARISON, FLAVORS, VOLUME_ML } from "../data/flavors";
import { BUNDLES, PACKS } from "../data/products";
import { POLICY, SITE } from "../data/site";
import { STOCKISTS } from "../data/stockists";

const home = [
	"Real fruit. Real spice. Real fizz.",
	"",
	`Kala is a low-sugar sparkling drink made with Indonesian fruit and spice: four flavours in ${VOLUME_ML} ml cans, 25 to 40 kcal and 4 to 7 g of sugar each, from ${formatRupiah(PACKS[0]?.price ?? 0)} a can.`,
	"",
	"## Sugar per 330 ml can",
	"",
	"| Drink | Sugar | Energy |",
	"|---|---|---|",
	...FLAVORS.map((flavor) => `| Kala ${flavor.name} | ${flavor.sugar} g | ${flavor.kcal} kcal |`),
	...COMPARISON.map((row) => `| ${row.name} | ${row.sugar} g | ${row.kcal} kcal |`),
].join("\n");

const flavorDocs = FLAVORS.map((flavor) => ({
	title: `Kala ${flavor.name} (${flavor.english})`,
	path: `/flavors/${flavor.slug}/`,
	markdown: [
		flavor.summary,
		"",
		`- Per ${VOLUME_ML} ml can: ${flavor.kcal} kcal, ${flavor.sugar} g sugar, ${flavor.carbs} g carbohydrate, ${flavor.sodium} mg sodium, no caffeine`,
		`- ${flavor.juice}`,
		`- Ingredients: ${flavor.ingredients}`,
		`- Prices: ${PACKS.map((pack) => `${pack.label} ${formatRupiah(pack.price)}`).join(", ")}`,
		"",
		"### Tasting notes",
		"",
		...flavor.notes.map((note) => `- ${note}`),
		"",
		"### Botanicals",
		"",
		...flavor.botanicals.map((botanical) => `- ${botanical.local} (${botanical.name}), ${botanical.origin}: ${botanical.note}`),
		"",
		"### Pairings",
		"",
		...flavor.pairings.map((pairing) => `- ${pairing.dish}: ${pairing.why}`),
		"",
		`Serve: ${flavor.serve}`,
	].join("\n"),
}));

const shop = [
	`Single flavours: ${PACKS.map((pack) => `${pack.label} ${formatRupiah(pack.price)}`).join(", ")}.`,
	"",
	...BUNDLES.map((bundle) => `- ${bundle.name}, ${bundle.detail}: ${formatRupiah(bundle.price)}. ${bundle.description} Contents: ${bundle.contents}.`),
	"",
	`Shipping: ${formatRupiah(POLICY.javaFlat)} on Java, ${formatRupiah(POLICY.outerFlat)} elsewhere, free from ${formatRupiah(POLICY.freeShippingFrom)}; GoSend Same Day ${formatRupiah(POLICY.sameDay)} in Jakarta and Bandung. ${POLICY.dispatch}`,
	`Payment: ${POLICY.payments.join(", ")}.`,
	`Returns: ${POLICY.returns}`,
].join("\n");

const stockists = STOCKISTS.map((stockist) => `- ${stockist.name} (${stockist.type}), ${stockist.address}. ${stockist.hours}.`).join("\n");

const faq = FAQS.map((item) => `### ${item.question}\n\n${item.answer}`).join("\n\n");

export const GET: APIRoute = () =>
	textResponse(
		llmsFullTxt({
			name: SITE.name,
			summary: SITE.description,
			documents: [
				{ title: "Home", path: "/", markdown: home },
				...flavorDocs,
				{ title: "Shop", path: "/shop/", markdown: shop },
				{
					title: "Our story",
					path: "/story/",
					markdown: `Kala means time in Bahasa Indonesia. Founded in ${SITE.founded} in Bandung by Sekar Prameswari and Bima Aditya. Every botanical comes from a named grower region: ginger from Boyolali, lemons from Batu, passion fruit from Berastagi, roselle from Bondowoso, cinnamon from Kerinci, lemongrass from Bogor and pandan from Tabanan. Prices are agreed before planting and paid within 14 days. Botanicals are brewed whole, blended with a little cane sugar and canned within 48 hours at the brewhouse on ${SITE.address.streetAddress}, Bandung.`,
				},
				{ title: "Stockists", path: "/stockists/", markdown: stockists },
				{ title: "FAQ", path: "/faq/", markdown: faq },
			],
		}),
	);
