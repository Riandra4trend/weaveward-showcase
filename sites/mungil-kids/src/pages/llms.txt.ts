import { llmsTxt, textResponse } from "@showcase/seo";
import type { APIRoute } from "astro";
import { CATEGORIES, COLLABS, PRODUCTS, productsIn } from "../data/products";
import { POLICY, SITE } from "../data/site";
import { COD_FEE, rateTable, rupiah } from "../lib/shipping";
import { productPath } from "../lib/catalog";

export const GET: APIRoute = () => {
	const rates = rateTable()
		.map((rate) => `${rate.label} from ${rupiah(rate.from)} per kg, ${rate.days}`)
		.join("; ");
	return textResponse(
		llmsTxt({
			name: SITE.name,
			summary: SITE.description,
			details: [
				`Location: ${SITE.address.streetAddress}, ${SITE.address.addressLocality} ${SITE.address.postalCode}, ${SITE.address.addressRegion}, Indonesia. Online store only; the studio is a workroom. Customer care Monday to Friday 09:00 to 17:00 and Saturday 09:00 to 14:00 WIB. Phone ${SITE.telephone}, WhatsApp ${SITE.whatsapp}, email ${SITE.email}.`,
				`Range: ${PRODUCTS.length} pieces from ${rupiah(Math.min(...PRODUCTS.map((p) => p.price)))} to ${rupiah(Math.max(...PRODUCTS.map((p) => p.price)))}. Sizes by age: 0-3M, 3-6M, 6-12M, 12-18M, 18-24M, 2Y, 3Y, 4Y, 5Y and 6Y, each with a height and weight range. Fabrics: bamboo viscose, cotton, muslin, cotton knit, corduroy, chambray and a linen blend. Every piece is washed once before it ships.`,
				`Shipping: ${POLICY.dispatch}. Couriers JNE REG and YES, J&T Express, SiCepat, AnterAja, and GoSend or GrabExpress Same Day in Jakarta. Regular shipping is free up to Rp 30.000 from ${rupiah(POLICY.freeShippingThreshold)}. Rates: ${rates}.`,
				`Payment: QRIS (15 minutes to pay), BCA, Mandiri, BNI and BRI virtual accounts (24 hours), GoPay, OVO, DANA and ShopeePay (10 minutes), Visa, Mastercard and JCB cards with 3-D Secure, and cash on delivery in Jakarta, Bogor, Depok, Tangerang, Bekasi and Bandung for a ${rupiah(COD_FEE)} fee.`,
				`Policies: free size exchange within ${POLICY.exchangeDays} days for unworn pieces with tags; refunds within ${POLICY.returnDays} days; used swaddles and sleepwear cannot be returned for hygiene reasons. First order code ${POLICY.promoCode} takes ${POLICY.promoPercent}% off single pieces. Gift boxes: three pieces 10% off plus a wrap from Rp 20.000 to Rp 45.000 and a handwritten card.`,
			],
			sections: [
				{
					title: "Shop",
					links: [
						{ title: "The collection", path: "/shop/", description: `All ${PRODUCTS.length} pieces with filters for age size, colour, fabric and price` },
						{ title: "Newborn line", path: "/newborn/", description: "Swaddles, sleepsuits and first rompers for 0 to 6 months" },
						...CATEGORIES.map((category) => ({ title: category.label, path: `/category/${category.id}/`, description: `${productsIn(category.id).length} pieces, ${category.ages.toLowerCase()}` })),
						...COLLABS.map((collab) => ({ title: collab.name, path: `/collaboration/${collab.id}/`, description: collab.intro })),
					],
				},
				{
					title: "Tools",
					links: [
						{ title: "Size finder", path: "/size-finder/", description: "Age, height and weight to the right Mungil size" },
						{ title: "Gift box builder", path: "/gift-box/", description: "Pick three pieces, choose a wrap and write a card, 10% off" },
						{ title: "Newborn checklist", path: "/newborn-checklist/", description: "What to buy before birth and how many, with a due date planner" },
					],
				},
				{
					title: "Help",
					links: [
						{ title: "Help, size guide and FAQ", path: "/help/", description: "Size chart, shipping rates, exchanges, payment and care" },
						{ title: "About Mungil", path: "/about/", description: "The Kembangan studio, how pieces are made and the team's principles" },
					],
				},
			],
			optional: PRODUCTS.map((product) => ({ title: product.name, path: productPath(product), description: `${rupiah(product.price)}, ${product.sizes[0]} to ${product.sizes[product.sizes.length - 1]}, ${product.fabric.toLowerCase()}` })),
		}),
	);
};
