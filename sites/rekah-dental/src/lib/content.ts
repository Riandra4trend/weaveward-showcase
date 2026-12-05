/** Markdown versions of the key pages for llms.txt and llms-full.txt, generated from the same data the pages use. */
import { formatRupiah, type LlmsDocument } from "@showcase/seo";
import { ARTICLES, GENERAL_INFO_NOTE } from "../data/articles";
import { CLINICS, CLOSED_DATES, DAY_NAMES, hoursSummary } from "../data/clinics";
import { DENTISTS, dentistClinics } from "../data/dentists";
import { FAQ_GROUPS } from "../data/faq";
import { PAYMENT_METHODS, PRICE_GROUPS } from "../data/pricing";
import { SITE } from "../data/site";
import { CONSULTATION, TREATMENTS } from "../data/treatments";

const price = (from: number, to?: number) => (to && to !== from ? `${formatRupiah(from)} to ${formatRupiah(to)}` : formatRupiah(from));
const list = (items: readonly string[]) => items.map((item) => `- ${item}`).join("\n");
const clinicArea = (slug: string) => CLINICS.find((clinic) => clinic.slug === slug)?.area ?? slug;

export const KEY_FACTS: string[] = [
	`Clinics: ${CLINICS.map((clinic) => `${clinic.name}, ${clinic.address.streetAddress}, ${clinic.address.addressLocality} ${clinic.address.postalCode} (${clinic.telephone})`).join("; ")}.`,
	...CLINICS.map((clinic) => `Opening hours, ${clinic.area}: ${hoursSummary(clinic)}. Lunch break 12:00 to 13:00, Fridays 11:30 to 13:00.`),
	`Closed on ${CLOSED_DATES.map((closure) => `${closure.date} (${closure.label})`).join(" and ")} at both clinics.`,
	`Emergency line ${SITE.emergencyPhone}, answered ${SITE.emergencyHours}. Same-day emergency slots at both clinics; emergency assessment with X-ray Rp 400.000.`,
	`Prices: general consultation ${formatRupiah(CONSULTATION.priceFrom)}; check-up Rp 350.000; check-up with scaling, polishing and X-rays Rp 650.000; metal braces from Rp 12.000.000; clear aligners from Rp 35.000.000; implants Rp 15.000.000 to Rp 25.000.000 per tooth.`,
	`Payment: ${PAYMENT_METHODS.slice(0, -1).map((method) => (method.name === "QRIS" ? method.name : method.name.toLowerCase())).join(", ")}. 0 percent instalments over 3, 6 or 12 months for orthodontics only, minimum Rp 3.000.000.`,
	"Insurance: no direct billing (no cashless service). Patients pay and claim back with an itemised receipt, diagnosis and treatment codes and a dentist's statement. BPJS Kesehatan cannot be used at Rekah.",
	"Booking: online for the next eight weeks with at least 90 minutes' notice; cancellations need 24 hours' notice and carry no fee.",
];

export function treatmentMarkdown(slug: string): string {
	const treatment = TREATMENTS.find((entry) => entry.slug === slug)!;
	const dentists = DENTISTS.filter((dentist) => (dentist.treatments as string[]).includes(slug)).map((dentist) => dentist.name);
	return [
		treatment.summary,
		"",
		`- Price: ${price(treatment.priceFrom, treatment.priceTo)} ${treatment.priceUnit}. ${treatment.priceNote}`,
		`- Duration: ${treatment.duration}`,
		`- Visits: ${treatment.visits}`,
		`- Provided by: ${dentists.join(", ")}`,
		"",
		"### What it is",
		"",
		treatment.intro.join("\n\n"),
		"",
		"### Who it is for",
		"",
		list(treatment.whoFor),
		"",
		"### Steps",
		"",
		treatment.steps.map((step, index) => `${index + 1}. ${step.title}: ${step.text}`).join("\n"),
		"",
		"### Aftercare",
		"",
		list(treatment.aftercare),
		"",
		"### FAQ",
		"",
		treatment.faq.map((item) => `**${item.question}** ${item.answer}`).join("\n\n"),
	].join("\n");
}

export function documents(): LlmsDocument[] {
	return [
		{
			title: "Home",
			path: "/",
			markdown: [SITE.description, "", "## Key facts", "", list(KEY_FACTS)].join("\n"),
		},
		...TREATMENTS.map((treatment) => ({ title: treatment.name, path: `/treatments/${treatment.slug}/`, markdown: treatmentMarkdown(treatment.slug) })),
		{
			title: "Prices and payment",
			path: "/pricing/",
			markdown: [
				...PRICE_GROUPS.flatMap((group) => [
					`### ${group.title}`,
					"",
					list(group.items.map((item) => `${item.name}: ${price(item.from, item.to)}${item.unit ? ` ${item.unit}` : ""}${item.note ? ` (${item.note})` : ""}`)),
					"",
				]),
				"### Payment methods",
				"",
				list(PAYMENT_METHODS.map((method) => `${method.name}: ${method.detail}`)),
			].join("\n"),
		},
		...CLINICS.map((clinic) => ({
			title: clinic.name,
			path: `/clinics/${clinic.slug}/`,
			markdown: [
				clinic.intro,
				"",
				`- Address: ${clinic.address.streetAddress}, ${clinic.address.addressLocality}, ${clinic.address.addressRegion} ${clinic.address.postalCode}`,
				`- Phone: ${clinic.telephone}; email: ${clinic.email}`,
				`- Hours: ${hoursSummary(clinic)}`,
				"",
				"### Facilities",
				"",
				list(clinic.facilities),
				"",
				"### Parking",
				"",
				list(clinic.parking),
				"",
				"### Accessibility",
				"",
				list(clinic.accessibility),
				"",
				"### Directions",
				"",
				list(clinic.directions.map((direction) => `${direction.mode}: ${direction.text}`)),
			].join("\n"),
		})),
		{
			title: "Dentists",
			path: "/dentists/",
			markdown: DENTISTS.map((dentist) =>
				[
					`### ${dentist.name}, ${dentist.role}`,
					"",
					dentist.summary,
					"",
					`- Clinics: ${dentistClinics(dentist).map(clinicArea).join(" and ")}`,
					`- Languages: ${dentist.languages.join(", ")}`,
					`- Focus: ${dentist.focusAreas.join("; ")}`,
					`- Weekly schedule: ${dentist.schedule.map((block) => `${DAY_NAMES[block.day]} ${block.start} to ${block.end} at ${clinicArea(block.clinic)}`).join("; ")}`,
					`- Profile: /dentists/${dentist.slug}/`,
				].join("\n"),
			).join("\n\n"),
		},
		...ARTICLES.map((article) => ({
			title: article.title,
			path: `/resources/${article.slug}/`,
			markdown: [
				`_${GENERAL_INFO_NOTE}_`,
				"",
				article.summary,
				"",
				"### Key points",
				"",
				list(article.keyPoints),
				"",
				...article.sections.flatMap((section) => [
					`### ${section.heading}`,
					"",
					section.paragraphs.join("\n\n"),
					...(section.list ? ["", section.ordered ? section.list.map((item, index) => `${index + 1}. ${item}`).join("\n") : list(section.list)] : []),
					"",
				]),
			].join("\n"),
		})),
		{
			title: "Frequently asked questions",
			path: "/faq/",
			markdown: FAQ_GROUPS.map((group) => [`### ${group.title}`, "", group.items.map((item) => `**${item.question}** ${item.answer}`).join("\n\n")].join("\n")).join("\n\n"),
		},
	];
}
