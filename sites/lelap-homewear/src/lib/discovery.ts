/** Facts and page text for llms.txt and llms-full.txt, built from the same data the pages render. */
import { formatRupiah, type LlmsDocument } from "@showcase/seo";
import { FAQ } from "../data/faq";
import { CATEGORIES, CATEGORY_LABEL, inCategory, inCollection, LAST_CHANCE_ENDS, PRODUCTS, productPath } from "../data/products";
import { RESELLERS } from "../data/resellers";
import { POLICY, SITE, TIERS } from "../data/site";
import { SIZE_CHARTS } from "../data/sizing";
import { STORY } from "../data/story";
import { COD_FEE } from "./orders";
import { CURRENCIES, RATES_UPDATED, tierPrice } from "./pricing";
import { COURIERS, zoneSummary } from "./shipping";

export const KEY_FACTS: string[] = [
	`Business: ${SITE.name} (${SITE.legalName}), a ${SITE.schemaType} founded in ${SITE.founded} in ${SITE.address.addressLocality}, Bali. ${SITE.workshop}. ${SITE.stockPoint}.`,
	`Products: ${PRODUCTS.length} homewear pieces in five categories (${CATEGORIES.map((c) => `${c.label} ${inCategory(c.id).length}`).join(", ")}), priced ${SITE.priceRange} at retail.`,
	`Reseller tiers, applied automatically by total pieces in the bag: ${TIERS.filter((t) => t.automatic).map((t) => `${t.name} ${t.min}+ pieces ${t.discount}% off`).join("; ")}. ${TIERS[3].name} (city agent) ${TIERS[3].min} pieces a month, ${TIERS[3].discount}% off, by application.`,
	`Shipping: from Denpasar, priced per kilogram by destination. ${POLICY.dispatch}. Free standard shipping (JNE REG, J&T Express, SiCepat, AnterAja) in Indonesia from ${formatRupiah(POLICY.freeShippingThreshold)}. GrabExpress Same Day in Denpasar and Badung, GoSend Same Day in Jakarta. J&T International and JNE International Express to Malaysia and Singapore.`,
	`Payment: QRIS, BCA, Mandiri, BNI and BRI virtual accounts, GoPay, OVO, DANA, ShopeePay, Visa, Mastercard and JCB cards, and cash on delivery in Indonesia up to ${formatRupiah(POLICY.codMax)} (fee ${formatRupiah(COD_FEE)}). Always charged in rupiah.`,
	`Currency display: IDR, MYR or SGD from one rate table (RM 1 = ${formatRupiah(CURRENCIES.MYR.rupiahPerUnit)}, S$ 1 = ${formatRupiah(CURRENCIES.SGD.rupiahPerUnit)}, updated ${RATES_UPDATED}).`,
	`Exchanges: free size exchange within ${POLICY.exchangeDays} days of delivery for unworn pieces; an uncut unboxing video is needed for claims. Promo code ${POLICY.promo.code}: ${POLICY.promo.note}.`,
	`Last Chance markdowns end ${new Date(LAST_CHANCE_ENDS).toUTCString()} (21 December 2026, 23.59 WITA).`,
	`Contact: ${SITE.email}, WhatsApp ${SITE.whatsapp}, telephone ${SITE.telephone}. Customer care ${SITE.hours}. Address ${SITE.address.streetAddress}, ${SITE.address.addressLocality} ${SITE.address.postalCode}.`,
];

const productLine = (p: (typeof PRODUCTS)[number]) => {
	const tiers = TIERS.filter((t) => t.automatic && t.discount).map((t) => `${t.name} ${formatRupiah(tierPrice(p.price, t.discount))}`);
	const was = p.compareAt ? ` (was ${formatRupiah(p.compareAt)})` : "";
	return `- **${p.name}**, ${formatRupiah(p.price)}${was}; ${tiers.join(", ")}. ${p.short}. ${p.fabric}. Colours: ${p.colors.map((c) => c.name).join(", ")}. Sizes: ${p.sizes.join(", ")}${p.soldOut.length ? ` (sold out: ${p.soldOut.join(", ")})` : ""}. Rated ${p.rating} from ${p.reviewCount} reviews.`;
};

export function fullDocuments(): LlmsDocument[] {
	return [
		{ title: "Home", path: "/", markdown: `${SITE.description}\n\n${KEY_FACTS.map((fact) => `- ${fact}`).join("\n")}` },
		{
			title: "Available items",
			path: "/shop/",
			markdown: `Filter at /shop/ with query parameters such as ?category=piyama&size=L&color=Lavender&fabric=Satin&price=100-170&type=nursing&sort=price-asc, or search at /search/?q=busui.\n\n${CATEGORIES.map((c) => `### ${c.label} (${c.local})\n\n${c.blurb}\n\n${inCategory(c.id).map(productLine).join("\n")}`).join("\n\n")}`,
		},
		...PRODUCTS.map((p) => ({
			title: p.name,
			path: productPath(p),
			markdown: `${p.description}\n\nPrice ${formatRupiah(p.price)}. Category: ${CATEGORY_LABEL[p.category]}. Sizes: ${p.sizes.join(", ")}. Weight ${p.weight} g.${p.model ? ` ${p.model}.` : ""}\n\nFeatures:\n${p.features.map((f) => `- ${f}`).join("\n")}\n\nMaterials and care:\n${[...p.materials, ...p.care].map((d) => `- ${d}`).join("\n")}`,
		})),
		{ title: "Best selling", path: "/best-selling/", markdown: [...PRODUCTS].sort((a, b) => b.sold - a.sold).slice(0, 10).map((p, i) => `${i + 1}. ${p.name}, ${p.sold} sold`).join("\n") },
		{ title: "Last chance to buy", path: "/last-chance/", markdown: inCollection("last-chance").map(productLine).join("\n") },
		{
			title: "Ibu dan Si Kecil capsule",
			path: "/collaboration/ibu-si-kecil/",
			markdown: `A mother-and-baby capsule designed with Bidan Komang Ariani, a midwife in Gianyar.\n\n${inCollection("ibu-si-kecil").map(productLine).join("\n")}`,
		},
		{
			title: "Reseller programme",
			path: "/reseller-programme/",
			markdown: `${TIERS.map((t) => `### ${t.name} (${t.english})\n\n${t.discount ? `${t.discount}% off` : "List price"}, ${t.automatic ? `from ${t.min} pieces, applied automatically` : `${t.min} pieces a month, by application`}.\n\n${t.perks.map((perk) => `- ${perk}`).join("\n")}`).join("\n\n")}\n\nApply with the form at /reseller-programme/#apply: name, WhatsApp, email, city, sales channels and expected monthly pieces.`,
		},
		{
			title: "Reseller locator",
			path: "/resellers/",
			markdown: RESELLERS.map((r) => `- ${r.shop} (${r.tier}), ${r.city}, ${r.area}, ${r.country}. Carries ${r.carries.join(", ")}. ${r.pickup}.${r.cod ? " COD." : ""} WhatsApp ${r.whatsapp}.`).join("\n"),
		},
		{
			title: "Help and FAQ",
			path: "/help/",
			markdown: `### Shipping per kilogram from Denpasar\n\n${zoneSummary().map((z) => `- ${z.label}: ${formatRupiah(z.from)} to ${formatRupiah(z.to)}, ${z.days}`).join("\n")}\n\n${COURIERS.map((c) => `- ${c.name}: ${c.note}`).join("\n")}\n\n${FAQ.map((g) => `### ${g.title}\n\n${g.items.map((i) => `**${i.question}**\n\n${i.answer}`).join("\n\n")}`).join("\n\n")}\n\n### Size guide\n\n${SIZE_CHARTS.map((chart) => `${chart.title}: ${chart.rows.map((row) => `${row.size} fits ${chart.measure} ${row.fits[0]} to ${row.fits[1]} cm`).join("; ")}.`).join("\n\n")}`,
		},
		{
			title: "About Lelap",
			path: "/about/",
			markdown: `${STORY.intro}\n\n${STORY.paragraphs.join("\n\n")}\n\n${STORY.numbers.map((n) => `- ${n.value}: ${n.label}`).join("\n")}\n\nPrinciples:\n${STORY.principles.map((p) => `- ${p.title}: ${p.text}`).join("\n")}`,
		},
	];
}
