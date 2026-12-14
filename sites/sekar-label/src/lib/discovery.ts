/** Facts and page text for llms.txt and llms-full.txt, built from the same data the pages render. */
import { formatRupiah, type LlmsDocument } from "@showcase/seo";
import { COLLABS } from "../data/collabs";
import { COLLECTIONS } from "../data/collections";
import { FAQ } from "../data/faq";
import { HOSTS, SESSIONS, hostById } from "../data/live";
import { CATEGORIES, CATEGORY_LABEL, PRODUCTS, productBySlug } from "../data/products";
import { POLICY, SITE } from "../data/site";
import { BERGO_SIZES, GIRL_SIZES, SQUARE_SIZES } from "../data/sizing";
import { COURIERS, ZONE_LABEL, daysLabel, type Zone } from "./shipping";

const prices = PRODUCTS.map((product) => product.price);

export const KEY_FACTS: string[] = [
	`Business: ${SITE.name}, a ${SITE.schemaType} founded in ${SITE.founded}, designing and printing its own hijab motifs in a studio at ${SITE.address.streetAddress}, ${SITE.address.addressLocality} ${SITE.address.postalCode}. ${SITE.studioHours}.`,
	`Products: ${PRODUCTS.length} pieces in ${CATEGORIES.length} categories (${CATEGORIES.map((category) => category.label).join(", ")}), priced ${formatRupiah(Math.min(...prices))} to ${formatRupiah(Math.max(...prices))}.`,
	`Collections: ${COLLECTIONS.map((collection) => `${collection.name} (${collection.season}, ${collection.subtitle.toLowerCase()})`).join("; ")}. Each colourway is printed in a run of 300 and not reprinted.`,
	`Live shopping: daily lives at 10.00, 15.00 and 20.00 WIB on sekarlabel.example/live, TikTok and Instagram. The live code ${POLICY.promo.code} gives ${POLICY.promo.percent}% off the pieces in the bag.`,
	`Shipping: ${POLICY.dispatch}. Regular couriers (JNE REG, J&T Express EZ, SiCepat REG, AnterAja Reguler) cost Rp 7.000 to Rp 45.000 by zone and are free on orders of ${formatRupiah(POLICY.freeShippingThreshold)} or more after discounts. JNE YES next day Rp 15.000 to Rp 79.000. GoSend and GrabExpress Same Day in Bandung, Cimahi and Jakarta, Rp 24.000 to Rp 32.000, paid before 13.00 WIB.`,
	`Returns: free exchanges within ${POLICY.returnDays} days of delivery for unworn pieces with the tag attached. Claims for missing or damaged items need one continuous unboxing video.`,
	`Payment: QRIS, BCA, Mandiri, BNI and BRI virtual accounts, GoPay, OVO, DANA, ShopeePay, credit or debit card with 3-D Secure, and cash on delivery with J&T Express or SiCepat up to ${formatRupiah(POLICY.codMax)} (fee ${formatRupiah(POLICY.codFee)}). Payment windows stay open ${POLICY.paymentWindowMinutes} minutes. Gift box ${formatRupiah(POLICY.giftBoxPrice)}.`,
	`Export: retail checkout ships within Indonesia. Buyers in Saudi Arabia and Qatar order through resellers or wholesale from 60 pieces; prices can be displayed in SAR or QAR, and checkout charges rupiah. Contact ${SITE.wholesaleEmail}.`,
	`Contact: ${SITE.email}, telephone ${SITE.telephone}, WhatsApp ${SITE.whatsapp}.`,
];

const productLine = (product: (typeof PRODUCTS)[number]) =>
	`- **${product.name}** (${formatRupiah(product.price)}${product.compareAt ? `, was ${formatRupiah(product.compareAt)}` : ""}): ${product.short}. ${product.material}, ${product.dimensions}. Colours: ${product.colours.map((colour) => `${colour.name}${colour.stock === 0 ? " (sold out)" : ""}`).join(", ")}. Sizes: ${product.sizes.join(", ")}${product.soldOutSizes.length ? ` (sold out: ${product.soldOutSizes.join(", ")})` : ""}. Rated ${product.rating} from ${product.reviewCount} reviews.`;

const catalogueMarkdown = () =>
	CATEGORIES.map((category) => `### ${category.label}\n\n${category.blurb}.\n\n${PRODUCTS.filter((product) => product.category === category.id).map(productLine).join("\n")}`).join("\n\n");

const shippingTable = () => {
	const zones = [0, 1, 2, 3, 4] as Zone[];
	const header = `| Courier | ${zones.map((zone) => ZONE_LABEL[zone]).join(" | ")} |\n|---|${zones.map(() => "---").join("|")}|`;
	const rows = COURIERS.map((courier) => `| ${courier.name} | ${zones.map((zone) => {
		const rate = courier.rates[zone];
		return rate ? `${formatRupiah(rate.price)}, ${daysLabel(rate.days)}` : "Not offered";
	}).join(" | ")} |`);
	return [header, ...rows].join("\n");
};

const time = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" });

export function fullDocuments(): LlmsDocument[] {
	return [
		{
			title: "Home",
			path: "/",
			markdown: `${SITE.description}\n\n${KEY_FACTS.map((fact) => `- ${fact}`).join("\n")}`,
		},
		{
			title: "Shop all",
			path: "/shop/",
			markdown: `Filter by category, collection, finish, availability, price, colour and size at /shop/ with query parameters such as ?category=voal&finish=Printed&sort=price-asc or search with /search/?q=melati.\n\n${catalogueMarkdown()}`,
		},
		...PRODUCTS.map((product) => ({
			title: product.name,
			path: `/products/${product.slug}/`,
			markdown: `${product.overview}\n\nPrice: ${formatRupiah(product.price)}. Category: ${CATEGORY_LABEL[product.category]}. Material: ${product.material}. Dimensions: ${product.dimensions}. Sizes: ${product.sizes.join(", ")}. Colours: ${product.colours.map((colour) => colour.name).join(", ")}.\n\nFeatures:\n${product.features.map((feature) => `- ${feature}`).join("\n")}\n\nCare:\n${product.care.map((line) => `- ${line}`).join("\n")}\n\nReviews:\n${product.reviews.map((review) => `- ${review.author}, ${review.city} (${review.rating}/5): ${review.body}`).join("\n")}`,
		})),
		...COLLECTIONS.map((collection) => ({
			title: `${collection.name}, ${collection.season} collection`,
			path: `/collections/${collection.slug}/`,
			markdown: `${collection.intro}\n\n${collection.overview}\n\n${collection.feature}\n\nPalette: ${collection.palette.map((swatch) => `${swatch.name} ${swatch.hex}`).join(", ")}.\n\nPieces:\n${PRODUCTS.filter((product) => product.collection === collection.slug).map(productLine).join("\n")}`,
		})),
		...COLLECTIONS.map((collection) => ({
			title: `Motif story: ${collection.story.title}`,
			path: `/motif-stories/${collection.slug}/`,
			markdown: `${collection.story.dek}\n\n> ${collection.story.designer.quote} (${collection.story.designer.name}, ${collection.story.designer.role})\n\n${collection.story.paragraphs.join("\n\n")}\n\nMotifs:\n${collection.story.motifs.map((motif) => `- ${motif.name}: ${motif.meaning}`).join("\n")}\n\nProcess:\n${collection.story.process.map((step, index) => `${index + 1}. ${step.title}: ${step.text}`).join("\n")}`,
		})),
		{
			title: "Live drop schedule, 14 to 20 December 2026",
			path: "/live/",
			markdown: `Lives run daily at 10.00, 15.00 and 20.00 WIB. Use code ${POLICY.promo.code} during a live for ${POLICY.promo.percent}% off.\n\nHosts:\n${HOSTS.map((host) => `- ${host.name}, ${host.role}: ${host.bio}`).join("\n")}\n\nSchedule:\n${SESSIONS.map((session) => `- ${time.format(new Date(session.start))} WIB, ${session.kind}: ${session.title} with ${hostById(session.host)?.name}. ${session.summary} Pieces: ${session.products.map((slug) => productBySlug(slug)?.name).filter(Boolean).join(", ")}.`).join("\n")}`,
		},
		{
			title: "Sekar Kecil, the girls' line",
			path: "/sekar-kecil/",
			markdown: `Soft cotton jersey and light voal hijab for girls aged 2 to 12, with no pins and no hard parts, hemmed by Sanggar Jahit Cigadung, a sewing group of mothers in Bandung.\n\nSizes:\n${GIRL_SIZES.map((size) => `- ${size.size}: head ${size.head[0]} to ${size.head[1]} cm, front length ${size.front} cm, height ${size.height}`).join("\n")}\n\n${PRODUCTS.filter((product) => product.category === "kecil").map(productLine).join("\n")}`,
		},
		{
			title: "Collaboration",
			path: "/collaboration/",
			markdown: COLLABS.map((collab) => `### Sekar x ${collab.partner}: ${collab.title}\n\n${collab.city}. ${collab.status}, ${collab.date}.\n\n${collab.paragraphs.join("\n\n")}`).join("\n\n"),
		},
		{
			title: "Help and FAQ",
			path: "/help/",
			markdown: `Shipping rates from Bandung:\n\n${shippingTable()}\n\nBergo sizes:\n${BERGO_SIZES.map((size) => `- ${size.size}: face ${size.face[0]} to ${size.face[1]} cm, front ${size.front} cm, back ${size.back} cm, height ${size.height}`).join("\n")}\n\nSquare and pashmina sizes:\n${SQUARE_SIZES.map((size) => `- ${size.size}: ${size.use}`).join("\n")}\n\n${FAQ.map((group) => `### ${group.title}\n\n${group.items.map((item) => `**${item.question}**\n\n${item.answer}`).join("\n\n")}`).join("\n\n")}`,
		},
	];
}
