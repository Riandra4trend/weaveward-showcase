import { formatRupiah, llmsTxt, textResponse } from "@showcase/seo";
import type { APIRoute } from "astro";
import { DESTINATIONS } from "../data/destinations";
import { EXPERIENCES } from "../data/experiences";
import { OPERATORS } from "../data/operators";
import { POLICIES, SITE } from "../data/site";

export const GET: APIRoute = () =>
	textResponse(
		llmsTxt({
			name: SITE.name,
			summary: SITE.description,
			details: [
				`Prices: ${POLICIES.pricing}`,
				`Cancellation: ${POLICIES.cancellation}`,
				`Weather: ${POLICIES.weather}`,
				`Availability: ${POLICIES.seats}`,
				`Payment: ${SITE.payments.join(", ")}.`,
				`Support: ${POLICIES.support} Email ${SITE.email}, phone ${SITE.telephone}. Office: ${SITE.address.streetAddress}, ${SITE.address.addressLocality} ${SITE.address.postalCode}.`,
			],
			sections: [
				{
					title: "Start here",
					links: [
						{ title: "Home", path: "/", description: "Search by destination, date and travellers; categories and trips of the season" },
						{ title: "All experiences", path: "/experiences/", description: `${EXPERIENCES.length} trips with filters for destination, category, duration, price, rating, language, group type, free cancellation and pickup` },
						{ title: "Destinations", path: "/destinations/", description: `${DESTINATIONS.length} destination guides with best season and getting there` },
						{ title: "Help and FAQ", path: "/help/", description: "Prices, pickup, cancellation, payment and what to expect on the day" },
					],
				},
				{
					title: "Destination guides",
					links: DESTINATIONS.map((place) => ({ title: place.name, path: `/destinations/${place.slug}/`, description: `${place.province}. ${place.tagline}` })),
				},
				{
					title: "Experiences",
					links: EXPERIENCES.map((item) => ({
						title: item.title,
						path: `/experiences/${item.slug}/`,
						description: `${item.durationLabel}, from ${formatRupiah(item.price.adult)} per adult, rated ${item.rating} from ${item.reviewCount} reviews${item.freeCancelHours ? `, free cancellation up to ${item.freeCancelHours} hours before` : ""}`,
					})),
				},
			],
			optional: [
				{ title: "Local operators", path: "/operators/", description: "Profiles of the teams that run every trip" },
				...OPERATORS.map((team) => ({ title: team.name, path: `/operators/${team.slug}/`, description: `${team.base}, since ${team.founded}` })),
			],
		}),
	);
