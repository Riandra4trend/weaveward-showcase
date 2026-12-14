/** Facts and page text for llms.txt and llms-full.txt, built from the same data the pages render. */
import { formatRupiah, type LlmsDocument, type LlmsSection } from "@showcase/seo";
import { FAQ } from "../data/faq";
import { ARTICLES, articleMarkdown } from "../data/journal";
import { CATEGORIES, PRODUCTS } from "../data/products";
import { SELLERS, sellerBySlug } from "../data/sellers";
import { POLICY, SITE, VOUCHERS } from "../data/site";
import { HIJAB_SIZES, MEN_SIZES, WOMEN_SIZES } from "../data/sizing";
import { COURIERS } from "./shipping";

const tiers = (p: (typeof PRODUCTS)[number]) => p.tiers.map((t) => `${formatRupiah(t.price)} from ${t.min} pcs`).join(", ");

export const KEY_FACTS: string[] = [
	`Business: ${SITE.name}, an online modest-fashion marketplace (schema.org ${SITE.schemaType}) founded in ${SITE.founded}, based at ${SITE.address.streetAddress}, ${SITE.address.addressLocality}, ${SITE.address.addressRegion}.`,
	`Sellers: ${SELLERS.length} independent shops: ${SELLERS.map((s) => `${s.name} (${s.city})`).join(", ")}.`,
	`Catalogue: ${PRODUCTS.length} products in ${CATEGORIES.length} categories (${CATEGORIES.map((c) => c.label).join(", ")}), priced ${SITE.priceRange} retail.`,
	`Grosir: every product has a lower price from 6 pieces and a second tier from 1 lusin (12) or 1 kodi (20). ${POLICY.grosirRule}. The bag recalculates line prices by quantity.`,
	`Vouchers: ${VOUCHERS.map((v) => `${v.code}: ${v.description}${v.membersOnly ? " (Raya Members only)" : ""}`).join("; ")}.`,
	`Shipping: one parcel from ${SITE.hub}. ${POLICY.dispatch}. Couriers: ${COURIERS.map((c) => `${c.name} (${c.note})`).join("; ")}.`,
	`Payment: QRIS, BCA, Mandiri, BNI and BRI virtual accounts, GoPay, OVO, DANA, ShopeePay, Visa and Mastercard with 3-D Secure, and cash on delivery on Java up to ${formatRupiah(POLICY.codLimit)}.`,
	`Returns: free returns of unworn pieces with tags within ${POLICY.returnDays} days of delivery, from every seller.`,
	`Contact: ${SITE.email}, telephone ${SITE.telephone}, WhatsApp ${SITE.whatsapp}. ${SITE.hours}.`,
];

export function llmsSections(): LlmsSection[] {
	return [
		{
			title: "Shop",
			links: [
				{ title: "Shop all", path: "/shop/", description: "Every product with filters for category, type, seller, size, colour, price and kodi tier in the URL" },
				...CATEGORIES.map((c) => ({ title: c.label, path: `/category/${c.id}/`, description: c.intro })),
				{ title: "Search", path: "/search/?q=pashmina", description: "Search products and sellers by name, colour or city" },
				{ title: "Grosir prices", path: "/grosir/", description: "How grosir tiers work, a calculator and the full price list" },
			],
		},
		{
			title: "Sellers",
			links: [
				{ title: "Seller directory", path: "/sellers/", description: "All eight seller shops with ratings and specialties" },
				...SELLERS.map((s) => ({ title: s.name, path: `/sellers/${s.slug}/`, description: s.tagline })),
			],
		},
		{
			title: "Products",
			links: PRODUCTS.map((p) => ({ title: p.name, path: `/products/${p.slug}/`, description: `${formatRupiah(p.price)} retail, grosir ${tiers(p)}; ${sellerBySlug(p.seller).name}` })),
		},
		{
			title: "Help and company",
			links: [
				{ title: "Help, FAQ and size guide", path: "/help/", description: "Shipping, payment, returns, courier rates and size charts" },
				{ title: "Track an order", path: "/track/", description: "Order status timeline from payment to delivery" },
				{ title: "Raya Member", path: "/member/", description: "Free membership with a welcome voucher and points" },
				{ title: "About", path: "/about/", description: "The story of Busana Raya and how an order travels" },
				{ title: "Raya Journal", path: "/journal/", description: "Styling and grosir buying guides" },
			],
		},
	];
}

export function fullDocuments(): LlmsDocument[] {
	const productLine = (p: (typeof PRODUCTS)[number]) =>
		`- **${p.name}** by ${sellerBySlug(p.seller).name}: ${formatRupiah(p.price)} retail; grosir ${tiers(p)}. ${p.short}. Sizes: ${p.sizes.join(", ")}. Colours: ${p.colors.map((c) => c.name).join(", ")}. Rated ${p.rating} from ${p.reviewCount} reviews.`;
	return [
		{ title: "Home", path: "/", markdown: `${SITE.description}\n\n${KEY_FACTS.map((f) => `- ${f}`).join("\n")}` },
		{
			title: "Shop all",
			path: "/shop/",
			markdown: `Filter with query parameters such as ?cat=hijab&color=hijau&price=u50&kodi=1&sort=price-asc, or search with /search/?q=mukena.\n\n${CATEGORIES.map((c) => `### ${c.label}\n\n${c.intro}\n\n${PRODUCTS.filter((p) => p.category === c.id).map(productLine).join("\n")}`).join("\n\n")}`,
		},
		...PRODUCTS.map((p) => ({
			title: p.name,
			path: `/products/${p.slug}/`,
			markdown: `${p.description}\n\n- Seller: ${sellerBySlug(p.seller).name}, ${sellerBySlug(p.seller).city}\n- Retail price: ${formatRupiah(p.price)}${p.compareAt ? ` (was ${formatRupiah(p.compareAt)})` : ""}\n- Grosir: ${tiers(p)}\n- Sizes: ${p.sizes.join(", ")}${p.soldOut?.length ? ` (sold out: ${p.soldOut.join(", ")})` : ""}; ${p.sizeNote}\n- Colours: ${p.colors.map((c) => c.name).join(", ")}\n- Material: ${p.material}\n- Care: ${p.care.join("; ")}\n- Details: ${p.details.join("; ")}`,
		})),
		{
			title: "Seller directory",
			path: "/sellers/",
			markdown: SELLERS.map((s) => `### ${s.name}\n\n${s.about} ${s.story}\n\n- City: ${s.city}, ${s.region}; selling since ${s.since}; run by ${s.owner}\n- Rating ${s.rating} from ${s.ratingCount} buyers; ${s.responseTime.toLowerCase()}\n- Specialties: ${s.specialties.join(", ")}`).join("\n\n"),
		},
		{
			title: "Grosir prices",
			path: "/grosir/",
			markdown: `Every product has a grosir tier from 6 pieces and a second tier from 1 lusin (12) or 1 kodi (20). ${POLICY.grosirRule}.\n\n${PRODUCTS.map((p) => `- ${p.name}: retail ${formatRupiah(p.price)}; ${tiers(p)}`).join("\n")}`,
		},
		{
			title: "Help, FAQ and size guide",
			path: "/help/",
			markdown: `${FAQ.map((g) => `### ${g.title}\n\n${g.items.map((i) => `**${i.question}**\n\n${i.answer}`).join("\n\n")}`).join("\n\n")}\n\n### Size guide (cm)\n\n${WOMEN_SIZES.map((s) => `- Women ${s.size}: fits bust ${s.bust[0]} to ${s.bust[1]}, hip ${s.hip[0]} to ${s.hip[1]}; gamis length ${s.gamisLength}`).join("\n")}\n${MEN_SIZES.map((s) => `- Men ${s.size}: fits chest ${s.chest[0]} to ${s.chest[1]}; koko length ${s.length}`).join("\n")}\n${HIJAB_SIZES.map((s) => `- ${s.name}: ${s.size}`).join("\n")}`,
		},
		{ title: "Raya Journal", path: "/journal/", markdown: ARTICLES.map((a) => `- ${a.title}: ${a.dek}`).join("\n") },
		...ARTICLES.map((a) => ({ title: a.title, path: `/journal/${a.slug}/`, markdown: `By ${a.author}, ${a.authorRole}. Published ${a.date}.\n\n${articleMarkdown(a)}` })),
	];
}
