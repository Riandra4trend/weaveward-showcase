import { absoluteUrl, type JsonLdNode, nodeId } from "@showcase/seo";
import { type ArangEvent, eventDateTime } from "../data/events";
import { ITEM_TABS, type MenuItem, TASTING } from "../data/menu";
import { HOURS, SITE } from "../data/site";

export const MENU_ID = () => nodeId("/menu/", "menu");

/** Restaurant-only properties added to the layout's business node. */
export function restaurantExtra(image: string): JsonLdNode {
	return {
		servesCuisine: [...SITE.cuisine],
		priceRange: SITE.priceRange,
		acceptsReservations: absoluteUrl("/reserve/"),
		hasMenu: { "@id": MENU_ID(), url: absoluteUrl("/menu/") },
		currenciesAccepted: "IDR",
		paymentAccepted: SITE.payments.join(", "),
		geo: { "@type": "GeoCoordinates", ...SITE.geo },
		image: [image],
		openingHoursSpecification: HOURS.map((period) => ({
			"@type": "OpeningHoursSpecification",
			dayOfWeek: period.days.map((day) => `https://schema.org/${day}`),
			opens: period.opens,
			closes: period.closes === "24:00" ? "23:59" : period.closes,
			description: period.note,
		})),
		amenityFeature: [
			{ "@type": "LocationFeatureSpecification", name: "Private dining room for up to 18", value: true },
			{ "@type": "LocationFeatureSpecification", name: "Valet parking", value: true },
			{ "@type": "LocationFeatureSpecification", name: "Wheelchair accessible entrance", value: true },
		],
	};
}

function menuItemNode(item: MenuItem): JsonLdNode {
	const diets: string[] = [];
	if (item.vegan) diets.push("https://schema.org/VeganDiet");
	if (item.vegetarian) diets.push("https://schema.org/VegetarianDiet");
	return {
		"@type": "MenuItem",
		name: item.local ? `${item.name} (${item.local})` : item.name,
		description: item.description,
		offers: { "@type": "Offer", price: item.price.toFixed(0), priceCurrency: "IDR" },
		...(diets.length ? { suitableForDiet: diets } : {}),
	};
}

/** The full menu as Menu, MenuSection and MenuItem nodes. */
export function menuNode(): JsonLdNode {
	return {
		"@type": "Menu",
		"@id": MENU_ID(),
		name: `${SITE.name} menu`,
		url: absoluteUrl("/menu/"),
		inLanguage: "en-ID",
		hasMenuSection: [
			...ITEM_TABS.map((tab) => ({
				"@type": "MenuSection",
				name: tab.label,
				description: tab.intro,
				hasMenuSection: tab.sections.map((section) => ({
					"@type": "MenuSection",
					name: section.name,
					hasMenuItem: section.items.map(menuItemNode),
				})),
			})),
			{
				"@type": "MenuSection",
				name: "Tasting menu",
				description: TASTING.note,
				hasMenuItem: [
					{
						"@type": "MenuItem",
						name: TASTING.name,
						description: TASTING.courses.map((course) => course.name).join(", "),
						offers: { "@type": "Offer", price: TASTING.price.toFixed(0), priceCurrency: "IDR" },
					},
					{
						"@type": "MenuItem",
						name: `${TASTING.name}, vegetarian`,
						offers: { "@type": "Offer", price: TASTING.vegetarianPrice.toFixed(0), priceCurrency: "IDR" },
						suitableForDiet: "https://schema.org/VegetarianDiet",
					},
				],
			},
		],
	};
}

export function eventNode(event: ArangEvent, image: string): JsonLdNode {
	const path = `/events/${event.slug}/`;
	return {
		"@type": "Event",
		"@id": nodeId(path, "event"),
		name: event.name,
		description: event.summary,
		url: absoluteUrl(path),
		image: [image],
		startDate: eventDateTime(event.date, event.start),
		endDate: eventDateTime(event.date, event.end),
		eventStatus: "https://schema.org/EventScheduled",
		eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
		location: {
			"@type": "Place",
			name: SITE.name,
			address: { "@type": "PostalAddress", addressCountry: "ID", ...SITE.address },
			geo: { "@type": "GeoCoordinates", ...SITE.geo },
		},
		organizer: { "@id": nodeId("/", "organization") },
		performer: { "@type": "Person", name: event.host },
		maximumAttendeeCapacity: event.seats,
		remainingAttendeeCapacity: event.seatsLeft,
		offers: {
			"@type": "Offer",
			url: absoluteUrl(`/reserve/?event=${event.slug}`),
			price: event.price.toFixed(0),
			priceCurrency: "IDR",
			availability: event.seatsLeft > 0 ? "https://schema.org/LimitedAvailability" : "https://schema.org/SoldOut",
			validFrom: "2026-11-01T10:00:00+07:00",
		},
	};
}
