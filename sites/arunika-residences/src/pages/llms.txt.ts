import { formatRupiah, llmsTxt, textResponse } from "@showcase/seo";
import type { APIRoute } from "astro";
import { SITE } from "../data/site";
import { priceFrom, UNIT_TYPES } from "../data/units";
import { KEY_FACTS } from "../lib/llms";

export const GET: APIRoute = () =>
	textResponse(
		llmsTxt({
			name: SITE.name,
			summary: SITE.description,
			details: KEY_FACTS,
			sections: [
				{
					title: "Residences and sales",
					links: [
						{ title: "Home and floor picker", path: "/", description: "Pick a floor on the tower photo to see every residence on that level, its size, price and status" },
						{ title: "Residences and floor plans", path: "/residences/", description: "Five unit types with drawn floor plans, room sizes, views, prices and a compare of up to three" },
						...UNIT_TYPES.map((type) => ({
							title: `${type.name}, ${type.label}`,
							path: `/residences/#${type.slug}`,
							description: `${type.size} m2, ${type.bedrooms} bedroom${type.bedrooms > 1 ? "s" : ""}, from ${formatRupiah(priceFrom(type.code))}`,
						})),
						{ title: "Unit finder", path: "/availability/", description: "Stacking plan of all 164 residences with filters for bedrooms, level, view and price, and a unit drawer with payment plans" },
						{ title: "KPR calculator", path: "/calculator/", description: "Fixed then floating mortgage simulator with monthly instalment, total interest and amortisation table" },
					],
				},
				{
					title: "The project",
					links: [
						{ title: "Location", path: "/location/", description: "Area map with travel times to the toll gate, KRL stations, malls, schools and hospitals" },
						{ title: "Facilities", path: "/facilities/", description: "Pool, gym, library lounge, sky garden and opening hours, with a photo gallery" },
						{ title: "Construction progress", path: "/progress/", description: "Milestones from March 2026 to handover in Q4 2028 and the current stage" },
						{ title: "Developer", path: "/developer/", description: "PT Lintang Graha Properti, its track record and the project team" },
						{ title: "FAQ", path: "/faq/", description: "Purchase steps, PPN, BPHTB, legal status, KPR and handover" },
						{ title: "Book a visit", path: "/visit/", description: "Book a marketing gallery visit or a video call with date and time slots" },
					],
				},
			],
		}),
	);
