/** Facts and page text for llms.txt and llms-full.txt, built from the same data the pages render. */
import { formatRupiah, type LlmsDocument } from "@showcase/seo";
import { STORY, ARTISANS } from "../data/atelier";
import { FAQ } from "../data/faq";
import { ARTICLES, articleMarkdown } from "../data/journal";
import { LOOKBOOK_INTRO, LOOKS } from "../data/lookbook";
import { CATEGORIES, CATEGORY_LABEL, DYE_NOTES, MOTIFS, PRODUCTS, productBySlug } from "../data/products";
import { BOUTIQUES, POLICY, SITE } from "../data/site";
import { COURIERS } from "./shipping";

const hours = (store: (typeof BOUTIQUES)[number]) =>
	store.hours.map((entry) => `${entry.label} ${entry.opens.replace(":", ".")} to ${entry.closes.replace(":", ".")} WIB`).join("; ");

export const KEY_FACTS: string[] = [
	`Business: ${SITE.name}, a ${SITE.schemaType} founded in ${SITE.founded}. Workshop in Yogyakarta, boutiques in Jakarta and Yogyakarta.`,
	`Products: ${PRODUCTS.length} ready-to-wear pieces in four categories (${CATEGORIES.map((c) => c.label).join(", ")}), priced ${SITE.priceRange}.`,
	`Dyes: natural only. ${Object.entries(DYE_NOTES).map(([dye, note]) => `${dye}: ${note}`).join(". ")}.`,
	`Shipping: free JNE REG or SiCepat REG shipping on orders of ${formatRupiah(POLICY.freeShippingThreshold)} or more; otherwise Rp 11.000 to Rp 52.000. JNE YES next day Rp 22.000 to Rp 89.000. GoSend Same Day in Jakarta Rp 35.000. ${POLICY.dispatch}.`,
	`Returns: free returns of unworn pieces within ${POLICY.returnDays} days of delivery; free size exchanges.`,
	`Payment: QRIS, BCA and Mandiri virtual accounts, credit or debit card, GoPay and OVO.`,
	`Promotions: code ${POLICY.promo.code} gives ${POLICY.promo.percent}% off pieces. Gift wrap costs ${formatRupiah(POLICY.giftWrapPrice)}.`,
	...BOUTIQUES.map((store) => `${store.name}: ${store.streetAddress}, ${store.addressLocality} ${store.postalCode}. Hours: ${hours(store)}. Phone ${store.telephone}.`),
	`Contact: ${SITE.email}, telephone ${SITE.telephone}, WhatsApp ${SITE.whatsapp}.`,
];

const productMarkdown = () =>
	CATEGORIES.map((category) => {
		const rows = PRODUCTS.filter((p) => p.category === category.id).map(
			(p) =>
				`- **${p.name}** (${formatRupiah(p.price)}): ${p.short}. ${p.technique === "Hand-finished" ? "Hand-finished" : `Batik ${p.technique.toLowerCase()}`}, motif ${p.motifs.join(" or ")}, ${p.dyes.join(" and ")} dye. Sizes ${p.sizes.join(", ")}${p.soldOut.length ? ` (sold out: ${p.soldOut.join(", ")})` : ""}. Rated ${p.rating} from ${p.reviewCount} reviews.`,
		);
		return `### ${category.label}\n\n${rows.join("\n")}`;
	}).join("\n\n");

export function fullDocuments(): LlmsDocument[] {
	return [
		{
			title: "Home",
			path: "/",
			markdown: `${SITE.description}\n\n${KEY_FACTS.map((fact) => `- ${fact}`).join("\n")}\n\nThe making: each colour is a round of wax (nyanting with a canting or a copper cap), dye (celup in an indigo vat or soga bath) and lorot (boiling away the wax). A tulis kain takes four to six weeks; a cap shirt about five days.`,
		},
		{ title: "Shop the collection", path: "/shop/", markdown: `Filter by category, motif, dye, size, colour and price at /shop/ using query parameters such as ?category=dresses&dye=Indigo&max=2000000 or ?q=kawung.\n\n${productMarkdown()}` },
		...PRODUCTS.map((p) => ({
			title: p.name,
			path: `/products/${p.slug}/`,
			markdown: `${p.description}\n\nPrice: ${formatRupiah(p.price)}. Category: ${CATEGORY_LABEL[p.category]}. Sizes: ${p.sizes.join(", ")}.\n\nDetails:\n${p.details.map((d) => `- ${d}`).join("\n")}\n\nMaterials and care:\n${[...p.materials, ...p.care].map((d) => `- ${d}`).join("\n")}\n\nMotif story (${p.motifs[0]}): ${MOTIFS[p.motifs[0]].story}`,
		})),
		{
			title: "Lookbook",
			path: "/lookbook/",
			markdown: `${LOOKBOOK_INTRO.text}\n\n${LOOKS.map((look) => `- Look ${look.number}, ${look.title} (${look.place}): ${look.text} Pieces: ${look.hotspots.map((h) => productBySlug(h.product)?.name).join(", ")}.`).join("\n")}`,
		},
		{ title: "Journal", path: "/journal/", markdown: ARTICLES.map((a) => `- ${a.title}: ${a.dek}`).join("\n") },
		...ARTICLES.map((a) => ({ title: a.title, path: `/journal/${a.slug}/`, markdown: `By ${a.author}, ${a.authorRole}. Published ${a.date}.\n\n${articleMarkdown(a)}` })),
		{
			title: "About the atelier",
			path: "/about/",
			markdown: `${STORY.intro}\n\n${STORY.paragraphs.join("\n\n")}\n\n${STORY.numbers.map((n) => `- ${n.value} ${n.label}`).join("\n")}\n\nPrinciples:\n${STORY.principles.map((p) => `- ${p.title}: ${p.text}`).join("\n")}\n\nArtisans:\n${ARTISANS.map((a) => `- ${a.name}, ${a.role}`).join("\n")}`,
		},
		{
			title: "Boutiques",
			path: "/stores/",
			markdown: BOUTIQUES.map((s) => `### ${s.name}\n\n${s.summary}\n\n- Address: ${s.streetAddress}, ${s.addressLocality} ${s.postalCode}, ${s.addressRegion}\n- Hours: ${hours(s)}${s.slug === "senopati" ? "; closed Monday" : ""}\n- Phone: ${s.telephone}\n- Getting there: ${s.directions}\n- Services: ${s.services.join(", ")}`).join("\n\n"),
		},
		{
			title: "Help and FAQ",
			path: "/help/",
			markdown: `${COURIERS.map((c) => `- ${c.name}: ${c.note}`).join("\n")}\n\n${FAQ.map((g) => `### ${g.title}\n\n${g.items.map((i) => `**${i.question}**\n\n${i.answer}`).join("\n\n")}`).join("\n\n")}`,
		},
	];
}
