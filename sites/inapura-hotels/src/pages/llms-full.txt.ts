import { llmsFullTxt, textResponse } from "@showcase/seo";
import type { APIRoute } from "astro";
import { DESTINATIONS, HOTELS } from "../data/catalog";
import { destinationMarkdown, helpMarkdown, hotelMarkdown, LLMS_DETAILS, LLMS_SUMMARY } from "../data/llms";
import { SITE } from "../data/site";

export const GET: APIRoute = () =>
	textResponse(
		llmsFullTxt({
			name: SITE.name,
			summary: LLMS_SUMMARY,
			documents: [
				{ title: "About Inapura", path: "/", markdown: LLMS_DETAILS.map((line) => `- ${line}`).join("\n") },
				...DESTINATIONS.map((dest) => ({ title: `Where to stay in ${dest.name}`, path: `/destinations/${dest.slug}/`, markdown: destinationMarkdown(dest.slug) })),
				...HOTELS.map((hotel) => ({ title: hotel.name, path: `/hotels/${hotel.slug}/`, markdown: hotelMarkdown(hotel.slug) })),
				{ title: "Help centre", path: "/help/", markdown: helpMarkdown() },
			],
		}),
	);
