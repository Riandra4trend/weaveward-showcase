/** Facts and page text for llms.txt and llms-full.txt, built from the same data the pages render. */
import { formatRupiah, type LlmsDocument } from "@showcase/seo";
import { FAQ } from "../data/faq";
import { BEST_SELLERS, CATEGORIES, CATEGORY_LABEL, COLLABS, PRODUCTS, SALE_PRODUCTS, discountPercent, soldOutSizes } from "../data/products";
import { BOUTIQUES, POLICY, SALE, SITE } from "../data/site";
import { STORY } from "../data/story";
import { hoursText } from "./hours";
import { COURIERS, ZONE_LABEL, type Zone } from "./shipping";

const prices = PRODUCTS.map((p) => p.price);

export const KEY_FACTS: string[] = [
	`Business: ${SITE.legalName} (${SITE.name}), a womenswear ${SITE.schemaType} founded in ${SITE.founded} with its own sewing workshop in Bekasi Timur, Jawa Barat.`,
	`Products: ${PRODUCTS.length} styles in ${CATEGORIES.length} categories (${CATEGORIES.map((c) => c.label).join(", ")}), priced ${formatRupiah(Math.min(...prices))} to ${formatRupiah(Math.max(...prices))}. Sizes S to XXL, plus all size (fits S to L) and jumbo (fits XL to XXXL).`,
	`Sale: ${SALE.name}, ${SALE.label}, up to ${SALE.upTo}% off ${SALE_PRODUCTS.length} styles; ends 14 December 2026 at 23.59 WIB. Sale pieces can be exchanged for size but not refunded.`,
	`Shipping: from Bekasi with JNE REG, J&T Express, SiCepat, AnterAja, JNE YES, and GoSend or GrabExpress same day in Jakarta and Bekasi. Standard shipping is free from ${formatRupiah(POLICY.freeShippingThreshold)}. ${POLICY.dispatch}.`,
	`Returns: size exchanges and refunds on full-price pieces within ${POLICY.returnDays} days of delivery, unworn with tags.`,
	`Payment: QRIS, BCA, Mandiri, BNI and BRI virtual accounts, GoPay, OVO, DANA, ShopeePay, Visa and Mastercard, and cash on delivery with J&T or SiCepat up to ${formatRupiah(POLICY.codLimit)}.`,
	`Voucher: ${POLICY.promo.code} gives ${POLICY.promo.percent}% off orders from ${formatRupiah(POLICY.promo.minimum)}.`,
	...BOUTIQUES.map((s) => `${s.name}: ${s.streetAddress}, ${s.addressLocality}, ${s.addressRegion} ${s.postalCode}. Hours: ${hoursText(s)}${s.slug === "jakarta" ? "; closed Monday" : ""}. Phone ${s.telephone}.`),
	`Customer care: WhatsApp ${SITE.whatsapp}, email ${SITE.email}, every day 08.00 to 21.00 WIB.`,
];

const productLine = (p: (typeof PRODUCTS)[number]) => {
	const sold = soldOutSizes(p);
	const sale = p.compareAt ? ` (was ${formatRupiah(p.compareAt)}, ${discountPercent(p)}% off until 14 December)` : "";
	return `- **${p.name}**, ${formatRupiah(p.price)}${sale}: ${p.short}. ${p.fabric}. Colours ${p.colors.map((c) => c.name).join(", ")}. Sizes ${p.sizes.join(", ")}${sold.length ? ` (sold out: ${sold.join(", ")})` : ""}. Rated ${p.rating} from ${p.reviewCount} reviews. /products/${p.slug}/`;
};

export function fullDocuments(): LlmsDocument[] {
	return [
		{ title: "Home", path: "/", markdown: `${SITE.description}\n\n${KEY_FACTS.map((fact) => `- ${fact}`).join("\n")}` },
		{
			title: "Available items",
			path: "/shop/",
			markdown: `Filter with query parameters: category (${CATEGORIES.map((c) => c.id).join(", ")}), size, color, price (under-130, 130-170, 170-210, over-210), type (featured, sale, new), stock=low, sort (best, newest, rating, price-asc, price-desc, name) and q. Example: /shop/?category=kulot&size=XL&sort=price-asc\n\n${CATEGORIES.map((c) => `### ${c.label}\n\n${c.intro}\n\n${PRODUCTS.filter((p) => p.category === c.id).map(productLine).join("\n")}`).join("\n\n")}`,
		},
		{ title: "Best selling", path: "/best-selling/", markdown: BEST_SELLERS.slice(0, 10).map((p, i) => `${i + 1}. ${p.name}, ${p.sold.toLocaleString("id-ID")} sold, ${formatRupiah(p.price)}`).join("\n") },
		{ title: SALE.name, path: "/sale/", markdown: `${SALE.label}. Ends 14 December 2026 at 23.59 WIB.\n\n${SALE_PRODUCTS.map(productLine).join("\n")}` },
		...COLLABS.map((c) => ({
			title: `${c.name}: ${c.title}`,
			path: `/collaboration/${c.slug}/`,
			markdown: `${c.dek} Launched ${c.launched}. Partner: ${c.partner}, ${c.partnerRole}.\n\n${c.story.join("\n\n")}\n\nPieces:\n${PRODUCTS.filter((p) => p.collab === c.slug).map(productLine).join("\n")}`,
		})),
		...PRODUCTS.map((p) => ({
			title: p.name,
			path: `/products/${p.slug}/`,
			markdown: `${p.description}\n\nPrice: ${formatRupiah(p.price)}${p.compareAt ? ` (was ${formatRupiah(p.compareAt)})` : ""}. Category: ${CATEGORY_LABEL[p.category]}. Fabric: ${p.fabric}. Weight ${p.weight} g. Colours: ${p.colors.map((c) => c.name).join(", ")}. Sizes: ${p.sizes.join(", ")}. ${p.model}.\n\nDetails:\n${p.details.map((d) => `- ${d}`).join("\n")}\n\nCare:\n${p.care.map((d) => `- ${d}`).join("\n")}\n\nRated ${p.rating} from ${p.reviewCount} reviews.`,
		})),
		{
			title: "Store locator",
			path: "/stores/",
			markdown: BOUTIQUES.map((s) => `### ${s.name}\n\n${s.summary}\n\n- Address: ${s.streetAddress}, ${s.addressLocality}, ${s.addressRegion} ${s.postalCode}\n- Hours: ${hoursText(s)}${s.slug === "jakarta" ? "; closed Monday" : ""}\n- Phone: ${s.telephone}\n- Getting there: ${s.directions}\n- Services: ${s.services.join(", ")}`).join("\n\n"),
		},
		{
			title: "About Rayana",
			path: "/about/",
			markdown: `${STORY.intro}\n\n${STORY.paragraphs.join("\n\n")}\n\n${STORY.numbers.map((n) => `- ${n.value} ${n.label}`).join("\n")}\n\nHow it is made:\n${STORY.process.map((s) => `- ${s.title}: ${s.text}`).join("\n")}`,
		},
		{
			title: "Help, FAQ and size guide",
			path: "/help/",
			markdown: `Courier rates from Bekasi:\n${COURIERS.map((c) => `- ${c.name} (${c.note}): ${Object.entries(c.rates).map(([zone, rate]) => `${ZONE_LABEL[Number(zone) as Zone]} ${formatRupiah(rate.price)}`).join("; ")}`).join("\n")}\n\n${FAQ.map((g) => `### ${g.title}\n\n${g.items.map((i) => `**${i.question}**\n\n${i.answer}`).join("\n\n")}`).join("\n\n")}`,
		},
		{ title: "Track your order", path: "/track/", markdown: `Enter the order number (format RY-YYMMDD-NNNN) and the email or WhatsApp number used at checkout to see the status timeline: payment, packing in Bekasi, courier hand-over with tracking number, in transit, out for delivery and delivered.` },
	];
}
