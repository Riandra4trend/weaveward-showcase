import { formatRupiah, llmsTxt, textResponse } from "@showcase/seo";
import type { APIRoute } from "astro";
import { ARTICLES } from "../data/articles";
import { CLINICS, hoursSummary } from "../data/clinics";
import { DENTISTS } from "../data/dentists";
import { SITE } from "../data/site";
import { TREATMENTS } from "../data/treatments";
import { KEY_FACTS } from "../lib/content";

export const GET: APIRoute = () =>
	textResponse(
		llmsTxt({
			name: SITE.name,
			summary: SITE.description,
			details: KEY_FACTS,
			sections: [
				{
					title: "Booking and prices",
					links: [
						{ title: "Book an appointment", path: "/book/", description: "Online booking wizard with real free slots for the next eight weeks" },
						{ title: "Prices and payment", path: "/pricing/", description: "Full price list in rupiah, payment methods, 0 percent instalments and insurance claims" },
						{ title: "FAQ", path: "/faq/", description: "Answers about booking, payment, insurance, children and emergencies" },
						{ title: "Contact", path: "/contact/", description: "Phone numbers, email addresses and a message form" },
					],
				},
				{
					title: "Treatments",
					links: [
						{ title: "All treatments", path: "/treatments/", description: "Overview of the eight treatments with prices" },
						...TREATMENTS.map((treatment) => ({
							title: treatment.name,
							path: `/treatments/${treatment.slug}/`,
							description: `from ${formatRupiah(treatment.priceFrom)} ${treatment.priceUnit}; ${treatment.duration}; ${treatment.visits}`,
						})),
					],
				},
				{
					title: "Clinics",
					links: [
						{ title: "Both clinics compared", path: "/clinics/", description: "Hours, rooms, parking and phone numbers side by side" },
						...CLINICS.map((clinic) => ({
							title: clinic.name,
							path: `/clinics/${clinic.slug}/`,
							description: `${clinic.address.streetAddress}, ${clinic.city}; ${hoursSummary(clinic)}`,
						})),
					],
				},
				{
					title: "Dentists",
					links: [
						{ title: "All dentists", path: "/dentists/", description: "Six dentists with weekly roster per clinic" },
						...DENTISTS.map((dentist) => ({ title: dentist.name, path: `/dentists/${dentist.slug}/`, description: `${dentist.role}; ${dentist.languages.join(", ")}` })),
					],
				},
				{
					title: "Patient guides",
					links: ARTICLES.map((article) => ({ title: article.title, path: `/resources/${article.slug}/`, description: article.summary })),
				},
			],
			optional: [{ title: "Patient guides index", path: "/resources/", description: "All guides, general information only" }],
		}),
	);
