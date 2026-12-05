import { formatRupiah, llmsTxt, textResponse } from "@showcase/seo";
import type { APIRoute } from "astro";
import { FAQ } from "../data/faq";
import { CATEGORIES, PRODUCTS, productPath } from "../data/products";
import { POLICY, SITE } from "../data/site";

export const GET: APIRoute = () =>
	textResponse(
		llmsTxt({
			name: SITE.name,
			summary: SITE.description,
			details: [
				`Showroom: ${SITE.address.streetAddress}, ${SITE.address.addressLocality} ${SITE.address.postalCode}, Indonesia. ${SITE.hours}. Workshop: ${SITE.workshop}. Phone ${SITE.telephone}, email ${SITE.email}.`,
				`Prices in rupiah including 11% VAT, from ${formatRupiah(Math.min(...PRODUCTS.map((product) => product.price)))} to ${formatRupiah(Math.max(...PRODUCTS.map((product) => product.price)))}. ${PRODUCTS.filter((product) => product.model).length} of ${PRODUCTS.length} products have an interactive 3D model with augmented reality (View in your room).`,
				`Delivery: white-glove crews in ${POLICY.whiteGloveCities.join(", ")} for ${formatRupiah(POLICY.whiteGloveFee)} (other cities by freight ${formatRupiah(POLICY.whiteGloveFeeOutside)}), free over ${formatRupiah(POLICY.freeWhiteGloveFrom)}. Small items by ${POLICY.couriers.join(", ")} for ${formatRupiah(POLICY.courierFee)}, free over ${formatRupiah(POLICY.freeCourierFrom)}. Assembly ${formatRupiah(POLICY.assemblyFee)} per order.`,
				`Returns within ${POLICY.returnDays} days; ${POLICY.warrantyYears}-year warranty on solid teak frames. Payment: ${POLICY.payments.join(", ")}.`,
			],
			sections: [
				{
					title: "Shop",
					links: [
						{ title: "All furniture", path: "/shop/", description: "Every product with filters for room, material, price and 3D availability" },
						...CATEGORIES.map((category) => ({ title: category.label, path: `/shop/${category.key}/`, description: category.blurb })),
					],
				},
				{
					title: "Products",
					links: PRODUCTS.map((product) => ({
						title: product.name,
						path: productPath(product),
						description: `${formatRupiah(product.price)}, ${product.size.w} x ${product.size.d} x ${product.size.h} cm${product.model ? ", 3D and AR" : ""}. ${product.summary}`,
					})),
				},
				{
					title: "Plan and get inspired",
					links: [
						{ title: "Room planner", path: "/room-planner/", description: "Top-down planner with true-size footprints and walkway warnings, saved on the device" },
						{ title: "Shop the look", path: "/inspiration/", description: "Styled rooms from Jakarta and Bali with shoppable hotspots" },
					],
				},
				{
					title: "Help",
					links: [
						{ title: "FAQ", path: "/faq/", description: FAQ.map((group) => group.title).join(", ") },
						{ title: "About", path: "/about/", description: "The Jepara workshop, how pieces are made and the Kemang showroom" },
					],
				},
			],
			optional: [{ title: "Credits", path: "/credits/", description: "Licences for the 3D models and photographs" }],
		}),
	);
