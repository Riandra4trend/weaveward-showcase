/** Facts and page text for llms.txt and llms-full.txt, built from the same data the pages render. */
import { formatRupiah, type LlmsDocument } from "@showcase/seo";
import { STORY } from "../data/about";
import { BRANDS, brandName } from "../data/brands";
import { FAQ } from "../data/faq";
import { ARTICLES, articleMarkdown } from "../data/journal";
import { CATEGORIES, CATEGORY_LABEL, PRODUCTS, productPath, shipWindow } from "../data/products";
import { KIDS_FOOT, MEN_FOOT, MUKENA_SIZES, WOMEN_FOOT } from "../data/sizing";
import { POINTS, POLICY, SITE, TIERS } from "../data/site";
import { COURIERS, rateRange } from "./shipping";

const [stdMin, stdMax] = rateRange(["jne-reg", "jnt", "sicepat", "anteraja"]);
const [yesMin, yesMax] = rateRange(["jne-yes"]);
const prices = PRODUCTS.map((p) => p.price);

export const KEY_FACTS: string[] = [
	`Business: ${SITE.name}, an ${SITE.schemaType} founded in ${SITE.founded} in Jakarta, selling premium Indonesian accessory labels online.`,
	`Catalogue: ${PRODUCTS.length} pieces from ${BRANDS.length} labels in ${CATEGORIES.length} categories (${CATEGORIES.map((c) => c.label).join(", ")}), priced ${formatRupiah(Math.min(...prices))} to ${formatRupiah(Math.max(...prices))}. Departments: women, men and kids.`,
	`Labels: ${BRANDS.map((b) => `${b.name} (${b.craft}, ${b.city})`).join("; ")}.`,
	`Pre-orders: ${PRODUCTS.filter((p) => p.preorder).length} pieces are on pre-order, paid in full, with estimated ship dates between ${shipWindow({ from: "2027-01-11", to: "2027-01-22", batch: "" })}. Late batches over seven days can be cancelled for a full refund.`,
	`Kurasi Points: signed-in members earn ${TIERS.map((t) => `${t.rate}% as ${t.name}${t.threshold ? ` (from ${formatRupiah(t.threshold)} spend in 12 months)` : ""}`).join(", ")}. One point is worth Rp 1, credited ${POINTS.creditDays} days after delivery, valid ${POINTS.validMonths} months, and can pay up to ${POINTS.maxShare}% of an order. Registering adds ${POINTS.welcome.toLocaleString("id-ID")} welcome points.`,
	`Shipping: standard couriers (JNE REG, J&T Express, SiCepat, AnterAja) cost ${formatRupiah(stdMin)} to ${formatRupiah(stdMax)} and are free from ${formatRupiah(POLICY.freeShippingThreshold)}; Kerabat and Kurator members always ship free. JNE YES next day ${formatRupiah(yesMin)} to ${formatRupiah(yesMax)}. GoSend and GrabExpress same day in Jakarta. ${POLICY.dispatch}.`,
	`Payment: QRIS, virtual accounts at BCA, Mandiri, BNI and BRI, GoPay, OVO, DANA, ShopeePay, cards with 3-D Secure, and cash on delivery up to ${formatRupiah(POLICY.codLimit)} (fee ${formatRupiah(POLICY.codFee)}, not for pre-orders).`,
	`Returns: free returns of unworn pieces within ${POLICY.returnDays} days of delivery, free size exchanges on shoes.`,
	`Promotion: code ${POLICY.promo.code} gives ${POLICY.promo.percent}% off orders over ${formatRupiah(POLICY.promo.minimum)}, up to ${formatRupiah(POLICY.promo.cap)}, until 31 December 2026.`,
	`Contact: ${SITE.email}, telephone ${SITE.telephone}, WhatsApp ${SITE.whatsapp}, ${SITE.serviceHours}. Studio: ${SITE.address.streetAddress}, ${SITE.address.addressLocality} ${SITE.address.postalCode}.`,
];

const productLine = (p: (typeof PRODUCTS)[number]) =>
	`- [${p.name}](${productPath(p)}) by ${brandName(p.brand)}: ${formatRupiah(p.price)}${p.compareAt ? ` (was ${formatRupiah(p.compareAt)})` : ""}. ${p.short}. Colours: ${p.colours.map((c) => c.name).join(", ")}. Sizes: ${p.sizes.map((s) => s.label).join(", ")}.${p.preorder ? ` Pre-order, ships ${shipWindow(p.preorder)}.` : ""} Rated ${p.rating} from ${p.reviewCount} reviews.`;

const sizeMarkdown = () =>
	[
		`Women's shoes: ${WOMEN_FOOT.map((r) => `EU ${r.size} = ${r.cm.toFixed(1)} cm`).join(", ")}.`,
		`Men's sandals: ${MEN_FOOT.map((r) => `EU ${r.size} = ${r.cm.toFixed(1)} cm`).join(", ")}.`,
		`Children's shoes: ${KIDS_FOOT.map((r) => `EU ${r.size} = ${r.cm.toFixed(1)} cm (${r.age})`).join(", ")}.`,
		`Mukena: ${MUKENA_SIZES.map((r) => `${r.size} fits ${r.height.toLowerCase()}`).join("; ")}.`,
	].join("\n");

export function fullDocuments(): LlmsDocument[] {
	return [
		{ title: "Home", path: "/", markdown: `${SITE.description}\n\n${KEY_FACTS.map((f) => `- ${f}`).join("\n")}` },
		{
			title: "Shop all",
			path: "/shop/",
			markdown: `Filter with query parameters: ?dept=women|men|kids, ?category=${CATEGORIES.map((c) => c.id).join("|")}, ?brand=<label slug>, ?price=under-200|200-300|300-500|over-500, ?avail=ready|preorder|sale, ?sort=popular|newest|price-asc|price-desc|discount|rating. Search at /search/?q=<words>.\n\n${CATEGORIES.map((c) => `### ${c.label}\n\n${c.intro}\n\n${PRODUCTS.filter((p) => p.category === c.id).map(productLine).join("\n")}`).join("\n\n")}`,
		},
		...BRANDS.map((b) => ({
			title: `${b.name}, ${b.city}`,
			path: `/brands/${b.slug}/`,
			markdown: `${b.story.join("\n\n")}\n\nFounded ${b.founded} by ${b.founder}. ${b.facts.join(". ")}.\n\n${PRODUCTS.filter((p) => p.brand === b.slug).map(productLine).join("\n")}`,
		})),
		...PRODUCTS.map((p) => ({
			title: p.name,
			path: productPath(p),
			markdown: `${p.description}\n\nPrice ${formatRupiah(p.price)}. Label ${brandName(p.brand)}. Category ${CATEGORY_LABEL[p.category]}, ${p.type}. Points earned: ${Math.floor(p.price / 100)} as Sahabat.${p.preorder ? ` Pre-order (${p.preorder.batch}), estimated ship date ${shipWindow(p.preorder)}.` : ""}\n\n${p.details.map((d) => `- ${d}`).join("\n")}\n${(p.dimensions ?? []).map((d) => `- ${d}`).join("\n")}\n\nMaterials: ${p.materials.join("; ")}. Care: ${p.care.join("; ")}.`,
		})),
		{ title: "Kurasi Points and tiers", path: "/membership/", markdown: TIERS.map((t) => `- ${t.name}: ${t.threshold ? `from ${formatRupiah(t.threshold)} a year` : "free on registration"}. ${t.perks.join("; ")}.`).join("\n") },
		{ title: "The Kurasi Edit", path: "/journal/", markdown: ARTICLES.map((a) => `- [${a.title}](/journal/${a.slug}/): ${a.dek}`).join("\n") },
		...ARTICLES.map((a) => ({ title: a.title, path: `/journal/${a.slug}/`, markdown: `By ${a.author}, ${a.authorRole}. Published ${a.date}.\n\n${articleMarkdown(a)}` })),
		{
			title: "Help, shipping, returns and size guide",
			path: "/help/",
			markdown: `${FAQ.map((g) => `### ${g.title}\n\n${g.items.map((i) => `**${i.question}** ${i.answer}`).join("\n\n")}`).join("\n\n")}\n\n### Size guide\n\n${sizeMarkdown()}\n\n### Couriers\n\n${COURIERS.map((c) => `- ${c.name}: ${c.note}`).join("\n")}`,
		},
		{
			title: "About Kurasi",
			path: "/about/",
			markdown: `${STORY.intro}\n\n${STORY.paragraphs.join("\n\n")}\n\n${STORY.checks.map((c) => `- ${c.title}: ${c.text}`).join("\n")}\n\nTeam: ${STORY.team.map((t) => `${t.name} (${t.role})`).join(", ")}.`,
		},
	];
}
