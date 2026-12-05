import { formatRupiah, llmsFullTxt, textResponse } from "@showcase/seo";
import type { APIRoute } from "astro";
import { DEALS, dealState, formatWib } from "../data/deals";
import { SUPPORT_FAQ } from "../data/faq";
import { CATEGORIES, getProduct, PRODUCTS, type Product, productPath, productsIn } from "../data/products";
import { COURIERS, PAYMENT_METHODS, POLICY, SERVICE_CENTRES, SITE } from "../data/site";

function productMarkdown(product: Product): string {
	const variants = product.colours.map((colour) => colour.name).join(", ");
	const options = product.option ? `\n- ${product.option.label}: ${product.option.values.map((value) => `${value.label}${value.delta ? ` (+${formatRupiah(value.delta)})` : ""}`).join(", ")}` : "";
	const specs = product.specs.map((group) => `#### ${group.group}\n\n${group.items.map(([label, value]) => `- ${label}: ${value}`).join("\n")}`).join("\n\n");
	return [
		`### ${product.name} (${product.brand})`,
		"",
		`${product.kind}. ${product.description}`,
		"",
		`- Price: ${formatRupiah(product.price)}, or ${formatRupiah(Math.ceil(product.price / 12))} a month for 12 months at 0%`,
		`- Colours: ${variants}${options}`,
		`- Rating: ${product.rating} out of 5 from ${product.reviewCount} ratings`,
		`- Warranty: ${product.warrantyMonths} months`,
		`- In the box: ${product.inBox.join("; ")}`,
		"",
		specs,
	].join("\n");
}

const documents = [
	{
		title: "About Nyala",
		path: "/",
		markdown: [
			SITE.description,
			"",
			`- Flagship: ${SITE.address.streetAddress}, Kebayoran Baru, ${SITE.address.addressLocality} ${SITE.address.postalCode}`,
			`- Hours: ${SITE.hoursText}`,
			`- Support: ${SITE.supportHours}, ${SITE.telephone}, ${SITE.supportEmail}`,
			`- Warranty: ${POLICY.warrantyHouseMonths} months on Nyala, ${POLICY.warrantyPartnerMonths} months on Ombak Acoustics and Kilat Labs`,
			`- Returns: ${POLICY.returnDays} days from delivery`,
			`- Free delivery: JNE REG and AnterAja from ${formatRupiah(POLICY.freeShippingFrom)}`,
		].join("\n"),
	},
	{
		title: "Delivery and payment",
		path: "/support/",
		markdown: [
			"Couriers:",
			"",
			...COURIERS.map((courier) => `- ${courier.name}: ${formatRupiah(courier.fee)}, ${courier.days[1] === 0 ? "same day" : `${courier.days[0]} to ${courier.days[1]} working days`}, ${courier.note}`),
			"",
			"Payment methods:",
			"",
			...PAYMENT_METHODS.map((method) => `- ${method.name}: ${method.note}`),
			"",
			"Service centres:",
			"",
			...SERVICE_CENTRES.map((centre) => `- ${centre.name}, ${centre.address}. ${centre.hours}. ${centre.phone}`),
		].join("\n"),
	},
	{
		title: "Deals",
		path: "/deals/",
		markdown: DEALS.map((deal) => {
			const product = getProduct(deal.slug);
			return `- ${product.name}: ${formatRupiah(product.price - deal.discount)} instead of ${formatRupiah(product.price)} (${deal.title}), ${formatWib(deal.starts)} to ${formatWib(deal.ends)}, status at build time: ${dealState(deal)}`;
		}).join("\n"),
	},
	{
		title: "Frequently asked questions",
		path: "/support/#faq",
		markdown: SUPPORT_FAQ.map((group) => `### ${group.topic}\n\n${group.items.map((item) => `**${item.question}**\n\n${item.answer}`).join("\n\n")}`).join("\n\n"),
	},
	...CATEGORIES.map((category) => ({
		title: category.name,
		path: category.path,
		markdown: [category.intro, "", ...productsIn(category.key).map(productMarkdown)].join("\n\n"),
	})),
];

export const GET: APIRoute = () =>
	textResponse(
		llmsFullTxt({
			name: SITE.name,
			summary: `${SITE.description} ${PRODUCTS.length} products in ${CATEGORIES.length} categories.`,
			documents: [...documents, { title: "All product pages", path: "/shop/", markdown: PRODUCTS.map((product) => `- ${product.name}: ${productPath(product)}`).join("\n") }],
		}),
	);
