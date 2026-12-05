import { formatRupiah, llmsTxt, textResponse } from "@showcase/seo";
import type { APIRoute } from "astro";
import { CATEGORIES, PRODUCTS, productPath, productsIn } from "../data/products";
import { COURIERS, PAYMENT_METHODS, POLICY, SERVICE_CENTRES, SITE } from "../data/site";

export const GET: APIRoute = () =>
	textResponse(
		llmsTxt({
			name: SITE.name,
			summary: SITE.description,
			details: [
				`Address: ${SITE.address.streetAddress}, Kebayoran Baru, ${SITE.address.addressLocality} ${SITE.address.postalCode}. ${SITE.hoursText}. ${SITE.supportHours}. Phone ${SITE.telephone}, email ${SITE.email}.`,
				`Brands: Nyala (house brand, ${POLICY.warrantyHouseMonths}-month warranty), Ombak Acoustics and Kilat Labs (partner brands, ${POLICY.warrantyPartnerMonths}-month warranty). ${PRODUCTS.length} products priced from ${formatRupiah(Math.min(...PRODUCTS.map((p) => p.price)))} to ${formatRupiah(Math.max(...PRODUCTS.map((p) => p.price)))}.`,
				`Delivery: ships from Cikarang; orders before ${POLICY.dispatchCutoff} leave the same working day. Couriers: ${COURIERS.map((c) => `${c.name} ${formatRupiah(c.fee)}`).join(", ")}. GoSend Instant is Jakarta only, within 3 hours before ${POLICY.sameDayCutoff}. JNE REG and AnterAja are free from ${formatRupiah(POLICY.freeShippingFrom)}.`,
				`Returns: ${POLICY.returnDays} days from delivery for unopened or faulty items. Payment: ${PAYMENT_METHODS.map((m) => m.name).join(", ")}. 0% instalments for 3, 6 or 12 months on the ${POLICY.cardProgramme} (a fictional card programme) from ${formatRupiah(POLICY.instalmentMin)}.`,
				`Trade-in estimates are valid ${POLICY.tradeInValidDays} days. Service centres: ${SERVICE_CENTRES.map((c) => `${c.name} (${c.city})`).join(", ")}.`,
			],
			sections: [
				{
					title: "Shop",
					links: [
						{ title: "All products", path: "/shop/", description: "Every product with filters for brand, price, rating, battery life, connectivity and colour" },
						...CATEGORIES.map((category) => ({
							title: category.name,
							path: category.path,
							description: `${productsIn(category.key).length} products: ${category.blurb.toLowerCase()}`,
						})),
					],
				},
				{
					title: "Products",
					links: PRODUCTS.map((product) => ({
						title: `${product.name} (${product.brand})`,
						path: productPath(product),
						description: `${product.kind}, ${formatRupiah(product.price)}, rated ${product.rating} from ${product.reviewCount} ratings: ${product.tagline}`,
					})),
				},
				{
					title: "Services",
					links: [
						{ title: "Deals", path: "/deals/", description: "Time-boxed deals with exact start and end times in WIB" },
						{ title: "Compare", path: "/compare/", description: "Up to three products side by side with differences highlighted" },
						{ title: "Trade-in estimate", path: "/trade-in/", description: "Credit range for an old phone, tablet, laptop, watch or earbuds" },
						{ title: "Track an order", path: "/track/", description: "Order status timeline with sample order numbers" },
						{ title: "Support", path: "/support/", description: "Warranty registration, service centres by city and FAQ" },
					],
				},
			],
		}),
	);
