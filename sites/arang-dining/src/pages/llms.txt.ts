import { formatRupiah, llmsTxt, textResponse } from "@showcase/seo";
import type { APIRoute } from "astro";
import { EVENTS } from "../data/events";
import { TASTING } from "../data/menu";
import { ROOM, SET_MENUS } from "../data/private";
import { HOURS_TEXT, POLICIES, SITE } from "../data/site";

export const GET: APIRoute = () =>
	textResponse(
		llmsTxt({
			name: SITE.name,
			summary: SITE.description,
			details: [
				`Address: ${SITE.address.streetAddress}, ${SITE.address.addressLocality}, ${SITE.address.addressRegion} ${SITE.address.postalCode}, Indonesia. Phone ${SITE.telephone}, email ${SITE.email}.`,
				`Opening hours: ${HOURS_TEXT}.`,
				`Prices: ${SITE.priceRange}. Bara tasting menu ${formatRupiah(TASTING.price)} per guest (vegetarian ${formatRupiah(TASTING.vegetarianPrice)}). ${SITE.pricesNote}`,
				`Reservations: online up to 60 days ahead, parties of 1 to 8 in the dining room, counter or terrace, 8 to 18 in the private room. ${POLICIES.hold} ${POLICIES.cancel}`,
				`Private dining: ${ROOM.name} seats ${ROOM.seated.min} to ${ROOM.seated.max}; set menus ${SET_MENUS.map((m) => `${m.name} ${formatRupiah(m.price)}`).join(", ")} per guest. ${ROOM.terms}`,
				`Dress code: ${POLICIES.dress} Parking: ${POLICIES.valet}`,
				`Payments: ${SITE.payments.join(", ")}.`,
			],
			sections: [
				{
					title: "Pages",
					links: [
						{ title: "Home", path: "/", description: "Tonight's highlights, the grill story, events, private dining and hours" },
						{ title: "Menu", path: "/menu/", description: "Dinner, tasting menu, drinks and desserts with prices and dietary marks" },
						{ title: "Reserve", path: "/reserve/", description: "Book a table with live availability by party size, seating and time" },
						{ title: "Private dining", path: "/private-dining/", description: "Ruang Bara for 8 to 18, set menus, minimum spends and an enquiry form" },
						{ title: "Events", path: "/events/", description: "Chef's Table Night, Arak Pairing Dinner and Sunday Grill Brunch" },
						{ title: "Visit", path: "/visit/", description: "Hours, address, valet, MRT directions, dress code and FAQ" },
					],
				},
				{
					title: "Events",
					links: EVENTS.map((e) => ({ title: e.name, path: `/events/${e.slug}/`, description: `${e.recurring ?? e.dateLabel}, ${e.start} to ${e.end}, ${formatRupiah(e.price)} ${e.priceNote.split(",")[0]}` })),
				},
			],
			optional: [
				{ title: "Story", path: "/story/", description: "Chef Raka Wiradinata, bar lead Sekar Ayuningtyas and the producers" },
				{ title: "Gallery", path: "/gallery/", description: "Photographs of the grill, plates, bar and room" },
				{ title: "Gift cards", path: "/gift-cards/", description: "Digital gift cards from Rp 250.000 to Rp 10.000.000, valid 12 months" },
			],
		}),
	);
