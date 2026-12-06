/** Plain-text facts for llms.txt and llms-full.txt, generated from the same data the pages render. */
import { formatRupiah } from "@showcase/seo";
import { FACILITIES, HIGHLIGHTS, MILESTONES, PLACES, PROGRESS, PROJECTS, TEAM } from "../data/content";
import { FAQ_GROUPS } from "../data/faq";
import { DEVELOPER, LEGAL, SITE } from "../data/site";
import { countByStatus, PODIUM, priceFrom, priceTo, typeCount, UNIT_TYPES, UNITS, VIEWS, type ViewKey } from "../data/units";
import { KPR_DEFAULTS, PAYMENT_PLANS } from "./finance";

const counts = countByStatus();

export const KEY_FACTS: string[] = [
	`Address: ${SITE.galleryName}, ${SITE.address.streetAddress}, ${SITE.address.addressLocality}, ${SITE.address.addressRegion} ${SITE.address.postalCode}. Open ${SITE.hours[0].days}, ${SITE.hours[0].opens} to ${SITE.hours[0].closes}; ${SITE.closedNote}. Phone ${SITE.telephone}, email ${SITE.salesEmail}.`,
	`Building: ${SITE.floors} floors, ${UNITS.length} residences. ${PODIUM.map((level) => `Level ${level.level}: ${level.use}`).join(". ")}. Levels 5 to 24 hold eight residences each; levels 25 and 26 hold two penthouses each.`,
	`Availability as of ${SITE.asOfLabel}: ${counts.available} available, ${counts.reserved} reserved, ${counts.sold} sold.`,
	`Unit types and prices (PPN included): ${UNIT_TYPES.map((type) => `${type.name} ${type.label}, ${type.size} m2, ${formatRupiah(priceFrom(type.code))} to ${formatRupiah(priceTo(type.code))} (${typeCount(type.code)} homes)`).join("; ")}.`,
	`Payment plans: ${PAYMENT_PLANS.map((plan) => `${plan.name}: ${plan.summary}`).join(" ")} Booking fee ${formatRupiah(LEGAL.bookingFee)} (${formatRupiah(LEGAL.penthouseBookingFee)} for a penthouse). ${LEGAL.bookingPolicy}`,
	`Prices and taxes: ${LEGAL.priceNote} BPHTB is generally 5 percent of the transaction value minus the regional tax-free allowance.`,
	`Legal status: ${LEGAL.status}`,
	`Construction: ${PROGRESS.overall} percent complete as of ${PROGRESS.updated}; current stage: ${PROGRESS.stage}. Handover planned ${SITE.handover}.`,
	`Location: ${HIGHLIGHTS.location.join("; ")}.`,
	`Sustainability features: ${HIGHLIGHTS.sustainability.join("; ")}. ${HIGHLIGHTS.sustainabilityNote}`,
	`Developer: ${DEVELOPER.name}, founded ${DEVELOPER.founded} in ${DEVELOPER.city}. All brand facts are fictional.`,
];

export function residencesMarkdown(): string {
	return UNIT_TYPES.map((type) => {
		const views = [...new Set(UNITS.filter((unit) => unit.type === type.code).flatMap((unit) => unit.views))] as ViewKey[];
		return [
			`### ${type.name}, ${type.label}`,
			"",
			type.summary,
			"",
			`- Size: ${type.size} m2 (internal ${type.internal} m2 plus ${type.balcony} m2 outdoor)`,
			`- Bedrooms: ${type.bedrooms}; bathrooms: ${type.bathrooms}; ceiling ${type.ceiling.toFixed(1)} m`,
			`- Price: ${formatRupiah(priceFrom(type.code))} to ${formatRupiah(priceTo(type.code))}`,
			`- Levels: ${type.floorsLabel}; ${typeCount(type.code)} homes`,
			`- Views: ${views.map((view) => VIEWS[view].label).join(", ")}`,
			`- Rooms: ${type.rooms.map((room) => `${room.name} ${room.w.toFixed(1)} x ${room.h.toFixed(1)} m`).join("; ")}`,
			...type.features.map((feature) => `- ${feature}`),
		].join("\n");
	}).join("\n\n");
}

export function locationMarkdown(): string {
	return [...PLACES]
		.sort((a, b) => a.minutes - b.minutes)
		.map((place) => `- ${place.name}: ${place.minutes} minutes ${place.mode === "walk" ? "on foot" : "by car"}, ${place.km} km. ${place.note}`)
		.join("\n");
}

export function facilitiesMarkdown(): string {
	return FACILITIES.map((facility) => `- ${facility.name} (${facility.level}): ${facility.body}`).join("\n");
}

export function progressMarkdown(): string {
	return MILESTONES.map((milestone) => `- ${milestone.date}, ${milestone.title} (${milestone.state === "done" ? "complete" : milestone.state === "current" ? "in progress" : "planned"}): ${milestone.body}`).join("\n");
}

export function developerMarkdown(): string {
	return [
		`${DEVELOPER.name} (fictional), founded ${DEVELOPER.founded} in ${DEVELOPER.city}.`,
		"",
		...PROJECTS.map((project) => `- ${project.name}, ${project.year}: ${project.kind}, ${project.place}, ${project.homes} homes`),
		"",
		...TEAM.map((member) => `- ${member.role}: ${member.name}. ${member.body}`),
	].join("\n");
}

export function faqMarkdown(): string {
	return FAQ_GROUPS.map((group) => [`### ${group.title}`, "", ...group.items.map((item) => `**${item.question}**\n\n${item.answer}\n`)].join("\n")).join("\n");
}

export function calculatorMarkdown(): string {
	return [
		"The KPR simulator uses the standard annuity formula. The instalment is set on the full tenor at the fixed rate, then recalculated once on the remaining balance at the floating rate when the fixed period ends.",
		"",
		`- Inputs: property price, down payment 10 to 70 percent, tenor 5 to 25 years, fixed rate and fixed period of 1, 2, 3 or 5 years, floating rate`,
		`- Example defaults: ${formatRupiah(KPR_DEFAULTS.price)}, ${KPR_DEFAULTS.downPaymentPercent} percent down, ${KPR_DEFAULTS.tenorYears} years, ${KPR_DEFAULTS.fixedRate} percent fixed for ${KPR_DEFAULTS.fixedYears} years, then ${KPR_DEFAULTS.floatingRate} percent`,
		"- Results are estimates; bank rates, fees, insurance and approval vary",
	].join("\n");
}
