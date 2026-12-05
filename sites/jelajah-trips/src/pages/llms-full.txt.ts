import { formatRupiah, llmsFullTxt, textResponse } from "@showcase/seo";
import type { APIRoute } from "astro";
import { destination, DESTINATIONS, MONTHS_SHORT } from "../data/destinations";
import { categoryName, childAges, DIFFICULTY_LABEL, EXPERIENCES, tripFaq } from "../data/experiences";
import { HELP } from "../data/help";
import { operator, OPERATORS } from "../data/operators";
import { POLICIES, SITE } from "../data/site";

const list = (items: readonly string[]) => items.map((item) => `- ${item}`).join("\n");
const faq = (items: readonly { question: string; answer: string }[]) => items.map((item) => `### ${item.question}\n\n${item.answer}`).join("\n\n");

const home = `${SITE.tagline}

${SITE.description}

## Why Jelajah

${list([
	`Per-person prices already include every fee: ${POLICIES.pricing}`,
	"Every trip lists what is included and what is not",
	"A pickup checker tells you whether pickup reaches your hotel, when, and for what fee",
	`A live availability calendar shows seats left and the price for each date. ${POLICIES.seats}`,
	"A trip planner arranges saved trips into days and warns about overlaps and travel time between islands",
	"Difficulty, accessibility notes and what to bring on every trip",
	"Profiles of the local operators who run each trip",
])}

## Contact

${SITE.email}, ${SITE.telephone}, ${SITE.hours}. ${SITE.address.streetAddress}, ${SITE.address.addressLocality} ${SITE.address.postalCode}, Indonesia.`;

const destinationDocs = DESTINATIONS.map((place) => {
	const trips = EXPERIENCES.filter((item) => item.destination === place.slug);
	return {
		title: `${place.name} travel guide`,
		path: `/destinations/${place.slug}/`,
		markdown: `${place.intro}

- Province: ${place.province}
- Best months: ${place.bestMonths.map((month) => MONTHS_SHORT[month - 1]).join(", ")}
- Nearest airport: ${place.airport}
- Time zone: ${place.tz}
- Suggested stay: ${place.stayLength}

**Best season.** ${place.bestSeason}

**Getting there.** ${place.gettingThere}

**Where to stay.** ${place.whereToStay}

### Trips

${list(trips.map((item) => `${item.title}: ${item.durationLabel}, from ${formatRupiah(item.price.adult)} per adult`))}

${faq(place.faq)}`,
	};
});

const experienceDocs = EXPERIENCES.map((item) => {
	const place = destination(item.destination);
	const team = operator(item.operator);
	return {
		title: item.title,
		path: `/experiences/${item.slug}/`,
		markdown: `${item.description}

- Destination: ${place.name}, ${place.province}
- Categories: ${item.categories.map(categoryName).join(", ")}
- Duration: ${item.durationLabel}; starts ${item.slots.join(" or ")} ${place.tz}
- Group: ${item.group === "private" ? "private" : "small group"}, up to ${item.maxGroup}
- Prices per person, every fee included: adult ${formatRupiah(item.price.adult)}${item.price.child !== null ? `; child aged ${childAges(item)} ${formatRupiah(item.price.child)}` : ""}${item.price.infant !== null ? `; infant ${item.price.infant ? formatRupiah(item.price.infant) : "free"}` : ""}
- Rating: ${item.rating} from ${item.reviewCount} reviews
- Guide languages: ${item.languages.join(", ")}
- Difficulty: ${DIFFICULTY_LABEL[item.difficulty]}. ${item.difficultyNote}
- Cancellation: ${item.freeCancelHours ? `free up to ${item.freeCancelHours} hours before${item.halfRefundHours ? `, 50% up to ${item.halfRefundHours} hours before` : ""}` : "not refundable"}
- Operator: ${team.name}, ${team.base}
- Meeting point: ${item.meetingPoint.name}, ${item.meetingPoint.address}

### Itinerary

${list(item.itinerary.map((stop) => `${item.days > 1 ? `Day ${stop.day}, ` : ""}${stop.time} ${stop.title}: ${stop.detail}`))}

### Included

${list(item.included)}

### Not included

${list(item.excluded)}

### Pickup areas

${item.pickup.length ? list(item.pickup.map((area) => `${area.area}: ${area.time}, ${area.fee ? `${formatRupiah(area.fee)} per booking` : "included"}`)) : "No hotel pickup; the trip starts at the meeting point."}

### What to bring

${list(item.bring)}

### Accessibility

${list(item.accessibility)}

${faq(tripFaq(item, item.pickup.map((area) => area.area).join(", ")))}`,
	};
});

const operatorDocs = OPERATORS.map((team) => ({
	title: team.name,
	path: `/operators/${team.slug}/`,
	markdown: `${team.bio}\n\n- Based in ${team.base}, since ${team.founded}\n- ${team.guides} guides; languages: ${team.languages.join(", ")}\n\n${list(team.standards)}`,
}));

export const GET: APIRoute = () =>
	textResponse(
		llmsFullTxt({
			name: SITE.name,
			summary: SITE.description,
			documents: [
				{ title: "Home", path: "/", markdown: home },
				...destinationDocs,
				...experienceDocs,
				...operatorDocs,
				{ title: "Help and FAQ", path: "/help/", markdown: HELP.map((group) => `## ${group.title}\n\n${faq(group.items)}`).join("\n\n") },
			],
		}),
	);
