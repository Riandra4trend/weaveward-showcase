import { formatRupiah, llmsTxt, textResponse } from "@showcase/seo";
import type { APIRoute } from "astro";
import { FLAVORS, VOLUME_ML } from "../data/flavors";
import { BUNDLES, PACKS } from "../data/products";
import { POLICY, SITE } from "../data/site";
import { CITIES, STOCKISTS } from "../data/stockists";

export const GET: APIRoute = () =>
	textResponse(
		llmsTxt({
			name: SITE.name,
			summary: SITE.description,
			details: [
				`Flavours: ${FLAVORS.map((flavor) => `${flavor.name} (${flavor.english.toLowerCase()}, ${flavor.kcal} kcal, ${flavor.sugar} g sugar per ${VOLUME_ML} ml can)`).join("; ")}. No artificial sweeteners, colours or caffeine.`,
				`Prices: ${PACKS.map((pack) => `${pack.label} ${formatRupiah(pack.price)}`).join(", ")} per flavour. Bundles: ${BUNDLES.map((bundle) => `${bundle.name} (${bundle.detail}) ${formatRupiah(bundle.price)}`).join("; ")}.`,
				`Shipping: JNE REG or SiCepat REG, ${formatRupiah(POLICY.javaFlat)} on Java and ${formatRupiah(POLICY.outerFlat)} elsewhere, free from ${formatRupiah(POLICY.freeShippingFrom)}. GoSend Same Day ${formatRupiah(POLICY.sameDay)} in Jakarta and Bandung. ${POLICY.dispatch}`,
				`Returns: ${POLICY.returns}`,
				`Shelf life: ${POLICY.shelfLife}`,
				`Payment: ${POLICY.payments.join(", ")}.`,
				`Stockists: ${STOCKISTS.length} venues in ${CITIES.join(", ")}. Tap room: ${SITE.address.streetAddress}, ${SITE.address.addressLocality}, Tuesday to Sunday 10.00 to 20.00.`,
				`Contact: ${SITE.email}, ${SITE.telephone}, ${SITE.serviceHours}. Wholesale: ${SITE.wholesaleEmail}, from five cases of 24 cans.`,
			],
			sections: [
				{
					title: "Pages",
					links: [
						{ title: "Home", path: "/", description: "The 3D scroll story of the four flavours, ingredients, a sugar comparison, bundles and FAQ" },
						{ title: "Shop", path: "/shop/", description: "Single cans, 6 and 12-packs per flavour and mixed bundles with prices" },
						{ title: "Our story", path: "/story/", description: "How Kala began, the growers behind each botanical and how it is brewed" },
						{ title: "Stockists", path: "/stockists/", description: "Cafes, restaurants and grocers selling Kala, filterable by city, type and flavour" },
						{ title: "FAQ", path: "/faq/", description: "Sugar, ingredients, shelf life, shipping, payment, damaged cans and wholesale" },
					],
				},
				{
					title: "Flavours",
					links: FLAVORS.map((flavor) => ({
						title: `Kala ${flavor.name}`,
						path: `/flavors/${flavor.slug}/`,
						description: `${flavor.english}: ${flavor.kcal} kcal, ${flavor.sugar} g sugar, tasting notes, botanicals, nutrition facts and pack prices`,
					})),
				},
			],
		}),
	);
