/** Facts and page text for llms.txt and llms-full.txt, built from the same data the pages render. */
import { formatRupiah, type LlmsDocument } from "@showcase/seo";
import { EVENTS, STORY, TEAMS, WEEKLY_RUNS } from "../data/community";
import { FAQ } from "../data/faq";
import { CATEGORIES, CATEGORY_LABEL, PRODUCTS, totalStock } from "../data/products";
import { PAYMENT_LABELS, POLICY, SITE, WHOLESALE_TIERS } from "../data/site";
import { SIZE_CHART } from "../data/sizing";
import { COURIERS, ZONE_LABEL, type Zone } from "./shipping";

export const KEY_FACTS: string[] = [
	`Business: ${SITE.name}, a ${SITE.schemaType} founded in ${SITE.founded} with its own cutting, sewing and print workshop at ${SITE.address.streetAddress}, ${SITE.address.addressLocality} ${SITE.address.postalCode}, ${SITE.address.addressRegion}, Indonesia.`,
	`Products: ${PRODUCTS.length} styles in ${CATEGORIES.length} categories (${CATEGORIES.map((c) => c.label).join(", ")}), priced ${SITE.priceRange}. Sizes S to XXXL; caps and bags are one size.`,
	`Shipping: ${POLICY.dispatch}. Free JNE REG, J&T Express, SiCepat and AnterAja shipping on orders of ${formatRupiah(POLICY.freeShippingThreshold)} or more; otherwise Rp 7.000 to Rp 49.000. JNE YES next day Rp 15.000 to Rp 79.000. GoSend and GrabExpress Same Day in Jakarta Rp 32.000.`,
	`Returns: free size exchanges and returns of unworn pieces within ${POLICY.returnDays} days of delivery; printed names and numbers are exchanged only if faulty.`,
	`Payment: ${PAYMENT_LABELS.join(", ")}. QRIS and e-wallet requests stay open 15 minutes, virtual accounts 24 hours. COD adds ${formatRupiah(POLICY.codFee)} and is available up to ${formatRupiah(POLICY.codLimit)}.`,
	`Promotions: code ${POLICY.promo.code} takes ${POLICY.promo.percent}% off a first order. Name and number print on jerseys costs ${formatRupiah(POLICY.printPrice)} per piece.`,
	`Wholesale: ${WHOLESALE_TIERS.map((t) => `${t.name} from ${t.min} pieces, ${t.percent}% off (${t.note.toLowerCase()})`).join("; ")}. Printed team kits take 7 to 10 working days.`,
	`Customer service: ${SITE.hours}. WhatsApp ${SITE.whatsapp}, telephone ${SITE.telephone}, email ${SITE.email}, wholesale ${SITE.wholesaleEmail}.`,
];

const productMarkdown = () =>
	CATEGORIES.map((category) => {
		const rows = PRODUCTS.filter((p) => p.category === category.id).map(
			(p) =>
				`- **${p.name}** (${formatRupiah(p.price)}${p.compareAt ? `, was ${formatRupiah(p.compareAt)}` : ""}): ${p.short}. ${p.fabric}. Colours: ${p.variants.map((v) => v.color).join(", ")}. Sizes ${p.sizes.join(", ")}${totalStock(p) === 0 ? ", sold out" : ""}. Rated ${p.rating} from ${p.reviewCount} reviews. /products/${p.slug}/`,
		);
		return `### ${category.label}\n\n${category.intro}\n\n${rows.join("\n")}`;
	}).join("\n\n");

const zones = Object.keys(ZONE_LABEL).map(Number) as Zone[];

export function fullDocuments(): LlmsDocument[] {
	return [
		{ title: "Home", path: "/", markdown: `${SITE.description}\n\n${KEY_FACTS.map((fact) => `- ${fact}`).join("\n")}` },
		{
			title: "All products",
			path: "/shop/",
			markdown: `Filter the catalogue at /shop/ with query parameters: category (for example ?category=joggers,jerseys), size (?size=XL), color (?color=Cobalt), price (under-100, 100-150, 150-250, over-250), type (new or sale), stock=in and sort (featured, newest, popular, price-asc, price-desc, name-asc, name-desc). Search at /search/?q=lime.\n\n${productMarkdown()}`,
		},
		...PRODUCTS.map((p) => ({
			title: p.name,
			path: `/products/${p.slug}/`,
			markdown: `${p.description}\n\nPrice: ${formatRupiah(p.price)}${p.compareAt ? ` (was ${formatRupiah(p.compareAt)})` : ""}. Category: ${CATEGORY_LABEL[p.category]}. Fabric: ${p.fabric}. Fit: ${p.fit}. Weight ${p.weight} g.\n\nStock by colour and size:\n${p.variants.map((v) => `- ${v.color}: ${Object.entries(v.stock).map(([size, qty]) => `${size} ${qty === 0 ? "sold out" : `${qty} left`}`).join(", ")}`).join("\n")}\n\nDetails:\n${p.details.map((d) => `- ${d}`).join("\n")}\n\nCare:\n${p.care.map((d) => `- ${d}`).join("\n")}\n\nReviews (${p.rating} from ${p.reviewCount}):\n${p.reviews.map((r) => `- ${r.rating}/5, ${r.author}, ${r.city}: "${r.title}". ${r.body}`).join("\n")}`,
		})),
		{
			title: "Community and GERAK Run Club",
			path: "/community/",
			markdown: `Weekly runs, free for everyone:\n${WEEKLY_RUNS.map((r) => `- ${r.day} ${r.time}: ${r.place}, ${r.city}. ${r.distance}, ${r.pace}. ${r.note}.`).join("\n")}\n\nUpcoming events:\n${EVENTS.map((e) => `- ${e.name} (${e.kind}), ${e.start.slice(0, 10)} at ${e.place}, ${e.city}: ${e.summary} ${e.free ? "Free." : `Registration ${formatRupiah(e.price ?? 0)}.`} ${e.going} of ${e.capacity} places taken.`).join("\n")}\n\nTeams kitted recently:\n${TEAMS.map((t) => `- ${t.name}, ${t.city}: ${t.pieces} pieces, ${t.kit}`).join("\n")}`,
		},
		{
			title: "Team orders and wholesale",
			path: "/wholesale/",
			markdown: `${WHOLESALE_TIERS.map((t) => `- ${t.name}: ${t.min} pieces or more, ${t.percent}% off. ${t.note}.`).join("\n")}\n\nThe team order form takes the team name, contact, WhatsApp number, email, delivery city and date, the top and optional bottoms, print options (names, numbers, chest logo) and a roster with one row per player: name on the back (up to 12 letters), a unique number from 0 to 99, a top size and a bottom size. Team kits need at least 12 players and 14 days; reseller packs need 12 pieces across sizes. The live estimate shows the size breakdown and the tier discount.`,
		},
		{
			title: "About GERAK",
			path: "/about/",
			markdown: `${STORY.intro}\n\n${STORY.paragraphs.join("\n\n")}\n\n${STORY.numbers.map((n) => `- ${n.value} ${n.label}`).join("\n")}\n\nHow we make it:\n${STORY.process.map((p) => `- ${p.title}: ${p.text}`).join("\n")}\n\nPromises:\n${STORY.principles.map((p) => `- ${p.title}: ${p.text}`).join("\n")}`,
		},
		{
			title: "Help, FAQ and size guide",
			path: "/help/",
			markdown: `${FAQ.map((g) => `### ${g.title}\n\n${g.items.map((i) => `**${i.question}**\n\n${i.answer}`).join("\n\n")}`).join("\n\n")}\n\n### Size chart (body, cm)\n\n| Size | Chest | Waist | Hip | Height |\n|---|---|---|---|---|\n${SIZE_CHART.map((r) => `| ${r.size} | ${r.chest.join(" to ")} | ${r.waist.join(" to ")} | ${r.hip.join(" to ")} | ${r.height} |`).join("\n")}\n\n### Shipping rates from Tasikmalaya\n\n${zones.map((zone) => `- ${ZONE_LABEL[zone]}: ${COURIERS.flatMap((c) => (c.rates[zone] ? [`${c.name} ${formatRupiah(c.rates[zone]!.price)}`] : [])).join(", ")}`).join("\n")}`,
		},
	];
}
