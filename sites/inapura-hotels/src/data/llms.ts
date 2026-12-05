/** Shared facts and documents for /llms.txt and /llms-full.txt, built from the same data the pages use. */
import { AMENITIES } from "./amenities";
import { DESTINATIONS, HOTELS, areaOf, destination, fromPrice, hotelsIn, regionLowest } from "./catalog";
import { HELP_TOPICS } from "./help";
import { PAYMENT_METHODS, SITE } from "./site";
import { DEFAULT_CHECK_IN, DEFAULT_CHECK_OUT, formatDay, rupiah } from "../lib/pricing";

export const LLMS_SUMMARY = SITE.description;

export const LLMS_DETAILS = [
	`Prices: every price includes the room rate plus 21 percent tax and service (10 percent service, then 10 percent tax). Sample prices below are the lowest all-in rate per night for two adults, one room, ${formatDay(DEFAULT_CHECK_IN)} to ${formatDay(DEFAULT_CHECK_OUT)} 2026.`,
	"Cancellation: every flexible rate shows three stages, free cancellation until a date, then a partial charge (first night or half the stay), then no refund. Saver rates are 8 to 15 percent cheaper and non-refundable.",
	`Payment: ${Object.values(PAYMENT_METHODS).join("; ")}. No booking fees or card surcharges.`,
	"Honesty: no countdown timers; scarcity is shown only when the hotel's inventory has three or fewer rooms left.",
	`Support: ${SITE.hours}. Email ${SITE.email}, phone ${SITE.telephone}. Office: ${SITE.address.streetAddress}, ${SITE.address.addressLocality}, ${SITE.address.addressRegion} ${SITE.address.postalCode}.`,
];

export function hotelMarkdown(slug: string): string {
	const hotel = HOTELS.find((entry) => entry.slug === slug)!;
	const area = areaOf(hotel.region, hotel.area);
	const region = destination(hotel.region);
	const from = fromPrice(hotel);
	return [
		`${hotel.stars}-star ${hotel.type.toLowerCase()} in ${area.name}, ${region.name}. ${hotel.tagline}`,
		"",
		...hotel.description,
		"",
		`- Address: ${hotel.address.street}, ${hotel.address.locality}, ${hotel.address.province} ${hotel.address.postalCode}`,
		`- Guest score: ${hotel.rating}/10 from ${hotel.reviewCount} reviews (cleanliness ${hotel.scores.cleanliness}, location ${hotel.scores.location}, service ${hotel.scores.service}, value ${hotel.scores.value})`,
		`- From ${rupiah(from.perNight)} a night all-in`,
		`- Check-in from ${hotel.checkIn}, check-out until ${hotel.checkOut} (${region.timezone})`,
		`- Free cancellation until ${hotel.cancellation.freeDays} days before check-in on flexible rates; pay at the hotel: ${hotel.payAtHotel ? "yes" : "no"}; breakfast ${hotel.breakfastIncluded ? "included" : "optional"}`,
		`- Amenities: ${hotel.amenities.map((key) => AMENITIES[key].label).join(", ")}`,
		`- Rooms: ${hotel.rooms.map((room) => `${room.name} (${room.bed}, ${room.sizeM2} m2, up to ${room.maxGuests} guests)`).join("; ")}`,
		`- Nearby: ${hotel.landmarks.map((landmark) => `${landmark.name} ${landmark.km} km`).join(", ")}`,
		`- Children: ${hotel.policies.children} Deposit: ${hotel.policies.deposit} Pets: ${hotel.policies.pets}`,
	].join("\n");
}

export function destinationMarkdown(slug: string): string {
	const dest = DESTINATIONS.find((entry) => entry.slug === slug)!;
	return [
		...dest.intro,
		"",
		`Lowest all-in night on Inapura: ${rupiah(regionLowest(dest.slug))}. Airport: ${dest.airport}. Time zone: ${dest.timezone}.`,
		"",
		"Areas:",
		...dest.areas.map((area) => `- ${area.name}: ${area.bestFor}. ${area.description}`),
		"",
		`Best time to visit: ${dest.bestTime.summary}`,
		"",
		"Getting there:",
		...dest.gettingThere.map((line) => `- ${line}`),
		"",
		"Hotels:",
		...hotelsIn(dest.slug).map((hotel) => `- ${hotel.name} (${areaOf(hotel.region, hotel.area).name}), ${hotel.rating}/10, from ${rupiah(fromPrice(hotel).perNight)} a night all-in`),
		"",
		"FAQ:",
		...dest.faq.flatMap((item) => [`- Q: ${item.question}`, `  A: ${item.answer}`]),
	].join("\n");
}

export function helpMarkdown(): string {
	return HELP_TOPICS.flatMap((topic) => [`### ${topic.title}`, "", ...topic.items.flatMap((item) => [`- Q: ${item.question}`, `  A: ${item.answer}`]), ""]).join("\n");
}
