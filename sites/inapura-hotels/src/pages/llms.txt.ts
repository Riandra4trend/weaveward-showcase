import { llmsTxt, textResponse } from "@showcase/seo";
import type { APIRoute } from "astro";
import { areaOf, DESTINATIONS, destination, fromPrice, HOTELS, regionLowest } from "../data/catalog";
import { LLMS_DETAILS, LLMS_SUMMARY } from "../data/llms";
import { SITE } from "../data/site";
import { rupiah } from "../lib/pricing";

export const GET: APIRoute = () =>
	textResponse(
		llmsTxt({
			name: SITE.name,
			summary: LLMS_SUMMARY,
			details: LLMS_DETAILS,
			sections: [
				{
					title: "Main pages",
					links: [
						{ title: "Home", path: "/", description: "Search with destination suggestions, a date-range calendar and guests; destinations, honest deals and why Inapura" },
						{ title: "Search hotels", path: "/search/", description: "Results with a map, filters with counts, sorting and all-in prices per night or for the whole stay" },
						{ title: "Compare", path: "/compare/", description: "Up to three hotels or rooms side by side" },
						{ title: "Help centre", path: "/help/", description: "Prices, payment, cancellation, check-in and reviews explained" },
						{ title: "Destination guides", path: "/destinations/", description: "Eight destinations with areas, best time to visit and hotels" },
					],
				},
				{
					title: "Destinations",
					links: DESTINATIONS.map((dest) => ({ title: dest.name, path: `/destinations/${dest.slug}/`, description: `${dest.tagline} From ${rupiah(regionLowest(dest.slug))} a night all-in` })),
				},
				{
					title: "Hotels",
					links: HOTELS.map((hotel) => ({
						title: hotel.name,
						path: `/hotels/${hotel.slug}/`,
						description: `${hotel.stars}-star ${hotel.type.toLowerCase()} in ${areaOf(hotel.region, hotel.area).name}, ${destination(hotel.region).name}; ${hotel.rating}/10; from ${rupiah(fromPrice(hotel).perNight)} a night all-in`,
					})),
				},
			],
		}),
	);
