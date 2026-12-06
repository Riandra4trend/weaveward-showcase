/** Markdown for llms.txt and llms-full.txt, generated from the same data the pages render. */
import { formatRupiah, type LlmsDocument } from "@showcase/seo";
import { HOME_FAQS, QUOTE_STEPS, TRACK_FAQS } from "./faqs";
import { hubAddress, HUB_BY_CODE, HUBS } from "./hubs";
import { INDUSTRIES } from "./industries";
import { ARTICLES } from "./insights";
import { CAREER_FAQS, ROLES } from "./careers";
import { CITIES, LANES } from "./network";
import { SERVICES } from "./services";
import { SITE } from "./site";
import { SHIPMENTS } from "./tracking";
import { daysLabel } from "../lib/pricing";
import type { Faq } from "./types";

const faqMarkdown = (items: readonly Faq[]) => items.map((item) => `### ${item.question}\n\n${item.answer}`).join("\n\n");
const table = (columns: readonly string[], rows: readonly (readonly string[])[]) =>
	[`| ${columns.join(" | ")} |`, `| ${columns.map(() => "---").join(" | ")} |`, ...rows.map((row) => `| ${row.join(" | ")} |`)].join("\n");

export const LLMS_DETAILS = [
	`${SITE.legalName} (fictional), founded ${SITE.foundingDate}, head office at ${SITE.address.streetAddress}, ${SITE.address.addressLocality}. Customer desk ${SITE.telephone}, ${SITE.serviceHours}. Sales ${SITE.salesTelephone}, ${SITE.salesEmail}.`,
	`Hubs: ${HUBS.map((item) => `${item.city} (${item.port}, ${item.code})`).join(", ")}. ${LANES.length} hub-to-hub sea lanes with ${LANES.reduce((total, lane) => total + lane.sailingsPerWeek, 0)} sailings a week in total. Trucking covers Java and Bali. Fulfilment centres in Cikarang (18,000 m²) and Surabaya Margomulyo (12,000 m²).`,
	"Pricing rules: air chargeable weight is the greater of actual weight and L x W x H in cm / 6000, rounded up to 0.5 kg, minimum 10 kg. Trucking LTL uses / 4000 (1 CBM = 250 kg), minimum 50 kg. Sea LCL is charged per W/M (greater of CBM and gross tonnes), minimum 1 W/M. PPN 11% applies to freight, surcharges and add-ons; cargo insurance is 0.2% of declared value, minimum Rp 100.000, outside PPN. Published rates are valid 1 December 2026 to 31 March 2027.",
	`Payment: ${SITE.payment}.`,
	"Dangerous goods: classes 1 and 7 only through the project desk after a survey; other classes with the MSDS, a DG declaration and a DG surcharge. Lithium batteries by air need the UN38.3 test summary.",
];

export function llmsDocuments(): LlmsDocument[] {
	const docs: LlmsDocument[] = [];
	docs.push({
		title: "Home",
		path: "/",
		markdown: [SITE.description, ...LLMS_DETAILS, "## Frequently asked questions", faqMarkdown(HOME_FAQS)].join("\n\n"),
	});
	docs.push({
		title: "Services",
		path: "/services/",
		markdown: SERVICES.map((item) => `- [${item.name}](/services/${item.slug}/) (${item.code}): ${item.tagline}`).join("\n"),
	});
	for (const item of SERVICES) {
		docs.push({
			title: item.name,
			path: `/services/${item.slug}/`,
			markdown: [
				item.intro,
				"## Key facts",
				item.keyFacts.map((fact) => `- ${fact.label}: ${fact.value}`).join("\n"),
				"## What it covers",
				item.covers.map((cover) => `- **${cover.title}**: ${cover.body}`).join("\n"),
				`## ${item.transit.caption}`,
				table(item.transit.columns, item.transit.rows),
				item.transit.note,
				"## Documents needed",
				item.documents.map((doc) => `- **${doc.name}**: ${doc.note}`).join("\n"),
				"## Cargo limits",
				item.limits.map((limit) => `- ${limit.label}: ${limit.value}`).join("\n"),
				"## Questions",
				faqMarkdown(item.faqs),
			].join("\n\n"),
		});
	}
	docs.push({
		title: "Instant quote",
		path: "/quote/",
		markdown: [
			`The quote tool prices sea LCL, sea FCL, trucking LTL, trucking FTL and air cargo between ${CITIES.length} cities: ${CITIES.map((city) => city.name).join(", ")}.`,
			"## Steps",
			QUOTE_STEPS.map((step, index) => `${index + 1}. **${step.name}**: ${step.text}`).join("\n"),
			"## Add-ons",
			`- Cargo insurance: 0.2% of declared value, minimum ${formatRupiah(100_000)}, no PPN\n- Packing: wooden crating ${formatRupiah(450_000)} per CBM (minimum ${formatRupiah(250_000)}), lashing ${formatRupiah(600_000)} per container, stretch wrap ${formatRupiah(400_000)} per truck\n- Customs and permit handling: ${formatRupiah(1_250_000)}\n- Door pickup and door delivery: priced by distance from the hub and by weight`,
		].join("\n\n"),
	});
	docs.push({
		title: "Track a shipment",
		path: "/track/",
		markdown: [
			"Tracking numbers look like ARM-2611-4082. The page shows a status timeline with local times (WIB, WITA, WIT) and places, the current position on the route map, and proof of delivery once delivered.",
			"## Sample numbers",
			SHIPMENTS.map((item) => `- ${item.number}: ${item.service}, ${item.origin.city} to ${item.destination.city}, status ${item.status}`).join("\n"),
			"## Questions",
			faqMarkdown(TRACK_FAQS),
		].join("\n\n"),
	});
	docs.push({
		title: "Network",
		path: "/network/",
		markdown: [
			...HUBS.map((item) =>
				[
					`## ${item.name} (${item.code})`,
					item.note,
					`- Address: ${hubAddress(item)}`,
					`- Port and airport: ${item.port}; ${item.airport}`,
					`- Hours: ${item.hours}`,
					`- Phone: ${item.telephone}; email ${item.email}`,
					`- Services: ${item.services.join(", ")}`,
				].join("\n"),
			),
			"## Lanes",
			table(
				["Lane", "Sea port to port", "Sailings a week", "Routing", "Air"],
				LANES.map((lane) => [
					`${HUB_BY_CODE[lane.a].city} to ${HUB_BY_CODE[lane.b].city}`,
					daysLabel(lane.seaDays),
					String(lane.sailingsPerWeek),
					lane.via ? `via ${HUB_BY_CODE[lane.via].city}` : "Direct",
					daysLabel(lane.airDays),
				]),
			),
		].join("\n\n"),
	});
	docs.push({
		title: "Industries",
		path: "/industries/",
		markdown: INDUSTRIES.map((item) =>
			[`## ${item.name}`, item.body, item.solutions.map((solution) => `- ${solution.challenge}: ${solution.answer}`).join("\n")].join("\n\n"),
		).join("\n\n"),
	});
	for (const item of ARTICLES) {
		docs.push({
			title: item.title,
			path: `/insights/${item.slug}/`,
			markdown: [
				`By ${item.author.name}, ${item.author.role}. Published ${item.datePublished}.`,
				`**Key takeaway:** ${item.keyTakeaway}`,
				...item.sections.map((section) =>
					[
						`## ${section.heading}`,
						...section.paragraphs,
						section.list ? section.list.map((entry) => `- ${entry}`).join("\n") : "",
						section.example
							? [`**${section.example.title}**`, section.example.lines.map((line) => `- ${line.label}: ${line.value}`).join("\n"), `- **${section.example.result.label}: ${section.example.result.value}**`].join("\n\n")
							: "",
					]
						.filter(Boolean)
						.join("\n\n"),
				),
				"## Questions",
				faqMarkdown(item.faqs),
			].join("\n\n"),
		});
	}
	docs.push({
		title: "Careers",
		path: "/careers/",
		markdown: [
			"Sample roles at a fictional company; applications on this site are not sent or stored.",
			...ROLES.map((role) =>
				[
					`## ${role.title}, ${HUB_BY_CODE[role.hub].city}`,
					role.summary,
					`- Team: ${role.team}`,
					`- Salary: ${formatRupiah(role.salary.min)} to ${formatRupiah(role.salary.max)} per month`,
					`- Posted ${role.datePosted}, closes ${role.validThrough}`,
				].join("\n"),
			),
			"## Questions",
			faqMarkdown(CAREER_FAQS),
		].join("\n\n"),
	});
	docs.push({
		title: "Contact",
		path: "/contact/",
		markdown: [
			`Customer desk ${SITE.telephone} (${SITE.serviceHours}), email ${SITE.email}. Sales ${SITE.salesTelephone}, ${SITE.salesEmail}.`,
			HUBS.map((item) => `- ${item.city}: ${item.telephone}, ${item.email}, ${item.hours}`).join("\n"),
		].join("\n\n"),
	});
	return docs;
}
