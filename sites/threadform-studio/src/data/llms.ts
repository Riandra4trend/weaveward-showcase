/** The facts and page texts behind llms.txt and llms-full.txt, built from the same data the pages render. */
import { formatRupiah, type LlmsDocument, type LlmsSection } from "@showcase/seo";
import { COLORS, GARMENTS, METHODS, SIZES, TIERS, XXL_SURCHARGE, ZONES } from "./catalog";
import { BULK_TIERS, COURIERS, FABRIC_FACTS, FAQS, HOW_IT_WORKS, HOWTO_STEPS, PAYMENTS } from "./content";
import { GRAPHICS } from "./graphics";
import { PRODUCTS, productColorName } from "./products";
import { SITE } from "./site";

export const LLMS_DETAILS = [
	`Location: ${SITE.address.streetAddress}, ${SITE.address.addressLocality} ${SITE.address.postalCode}, ${SITE.address.addressRegion}, Indonesia. Studio open ${SITE.hours.map((hour) => `${hour.days}: ${hour.time}`).join("; ")}.`,
	`Contact: ${SITE.email}, ${SITE.telephone}. Bulk orders: ${SITE.bulkEmail}.`,
	`Garments: ${GARMENTS.map((garment) => `${garment.name} (${garment.weights.map((w) => `${w.label} ${formatRupiah(w.price)}`).join(", ")})`).join("; ")}. Blank prices before print.`,
	`Print pricing per piece: ${METHODS.map((method) => `${method.name} ${ZONES.map((zone) => `${zone.name.toLowerCase()} ${formatRupiah(method.zone[zone.id])}`).join(", ")}, minimum ${method.minimum} pc${method.minimum > 1 ? "s" : ""}, ${method.leadDays}`).join("; ")}.`,
	`Quantity tiers per design: ${TIERS.map((tier) => `${tier.label} ${tier.off ? `${Math.round(tier.off * 100)}% off` : "list price"}`).join(", ")}. XXL adds ${formatRupiah(XXL_SURCHARGE)} per piece.`,
	`Colours: ${COLORS.map((color) => color.name).join(", ")}. Sizes ${SIZES.join(", ")}.`,
	`Fabric: ${SITE.facts.fabric}.`,
	`Shipping: ${SITE.facts.shipping}. ${COURIERS.map((courier) => `${courier.name} ${courier.eta}, ${formatRupiah(courier.price)}`).join("; ")}. Free shipping over ${formatRupiah(SITE.facts.freeShipping)} with JNE REG or SiCepat REG.`,
	`Payment: ${PAYMENTS.map((payment) => (payment.options.length ? `${payment.name} (${payment.options.join(", ")})` : payment.name)).join(", ")}.`,
	`Returns: ${SITE.facts.returns}.`,
];

export const LLMS_SECTIONS: LlmsSection[] = [
	{
		title: "Design and buy",
		links: [
			{ title: "Customise a shirt in 3D", path: "/customize/", description: "The configurator: garment, weight, 10 colours, front, back and sleeve prints, DTG or screen print, sizes and live tier pricing" },
			{ title: "Shop drops", path: "/shop/", description: `${PRODUCTS.length} ready-made designs with filters and quick view` },
			{ title: "Bulk orders", path: "/bulk-orders/", description: "Price tiers, lead times and an enquiry form for communities and companies" },
			{ title: "Size guide", path: "/size-guide/", description: "Measurements per garment and a body measurement to size helper" },
		],
	},
	{
		title: "Products",
		links: PRODUCTS.map((product) => ({ title: product.name, path: `/products/${product.slug}/`, description: `${formatRupiah(product.price)}. ${product.summary}` })),
	},
	{
		title: "Studio",
		links: [
			{ title: "About the studio", path: "/about/", description: "The team, the Bandung studio and how a shirt is made" },
			{ title: "FAQ", path: "/faq/", description: "Printing, pricing, shipping, returns, fabric and care" },
			{ title: "Credits", path: "/credits/", description: "3D model, photo, font and library credits" },
		],
	},
];

const list = (items: readonly string[]) => items.map((item) => `- ${item}`).join("\n");

export const LLMS_DOCUMENTS: LlmsDocument[] = [
	{
		title: "Home",
		path: "/",
		markdown: [
			SITE.description,
			"### How it works",
			list(HOW_IT_WORKS.map((step) => `${step.title} (${step.meta}): ${step.body}`)),
			"### Fabric facts",
			list(FABRIC_FACTS.map((fact) => `${fact.value} ${fact.unit} ${fact.title}: ${fact.body}`)),
		].join("\n\n"),
	},
	{
		title: "Customise a shirt in 3D",
		path: "/customize/",
		markdown: [
			"The configurator shows the garment hanging on its hanger in 3D (drag to spin, wheel or pinch to zoom, front, back and side buttons) and updates the price live. The garments are Threadform's own: drafted as sewing patterns and hung by cloth simulation in Blender, with a hood, kangaroo pocket and drawstrings on the hoodie, so prints follow the real folds of the cloth.",
			"### Steps",
			list(HOWTO_STEPS.map((step, index) => `${index + 1}. ${step.name}: ${step.text}`)),
			"### Blanks",
			list(GARMENTS.flatMap((garment) => garment.weights.map((w) => `${garment.name}, ${w.label}: ${formatRupiah(w.price)}. ${garment.fit}`))),
			"### Print per zone, per piece",
			list(METHODS.flatMap((method) => ZONES.map((zone) => `${method.name}, ${zone.name}: ${formatRupiah(method.zone[zone.id])}`))),
			"### Quantity tiers",
			list(TIERS.map((tier) => `${tier.label}: ${tier.off ? `${Math.round(tier.off * 100)}% off` : "list price"}`)),
			"### Preset graphics",
			list(GRAPHICS.map((graphic) => `${graphic.name}: ${graphic.note}`)),
			"Uploads: PNG or JPG, read in the browser and kept on the device until the order. Text: Unbounded, Inter or Pirata Gothic, any ink colour, curve from smile to arch.",
		].join("\n\n"),
	},
	{
		title: "Shop drops",
		path: "/shop/",
		markdown: list(
			PRODUCTS.map((product) => {
				const garment = GARMENTS.find((item) => item.id === product.garment);
				return `${product.name} (${product.drop}): ${garment?.name}, ${product.weight} gsm, ${productColorName(product)}, ${formatRupiah(product.price)}, rated ${product.rating} from ${product.reviewCount} reviews. ${product.summary} Print: ${product.print}.`;
			}),
		),
	},
	{
		title: "Bulk orders",
		path: "/bulk-orders/",
		markdown: list(BULK_TIERS.map((tier) => `${tier.range}: ${tier.off}, ${tier.lead}. ${tier.note}`)),
	},
	{
		title: "Size guide",
		path: "/size-guide/",
		markdown: GARMENTS.map(
			(garment) =>
				`### ${garment.name}\n\nFlat measurements in cm (chest width, body length, sleeve):\n\n${list(SIZES.map((size) => `${size}: ${garment.chart[size].chest}, ${garment.chart[size].length}, ${garment.chart[size].sleeve}`))}`,
		).join("\n\n"),
	},
	{
		title: "FAQ",
		path: "/faq/",
		markdown: FAQS.map((faq) => `### ${faq.question}\n\n${faq.answer}`).join("\n\n"),
	},
];
