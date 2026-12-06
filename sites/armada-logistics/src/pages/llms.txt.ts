import { llmsTxt, textResponse } from "@showcase/seo";
import type { APIRoute } from "astro";
import { ARTICLES } from "../data/insights";
import { LLMS_DETAILS } from "../data/llms";
import { SERVICES } from "../data/services";
import { SITE } from "../data/site";

export const GET: APIRoute = () =>
	textResponse(
		llmsTxt({
			name: SITE.name,
			summary: SITE.description,
			details: LLMS_DETAILS,
			sections: [
				{
					title: "Services",
					links: [
						{ title: "All services", path: "/services/", description: "The five services compared: transit, charge basis and minimums" },
						...SERVICES.map((item) => ({ title: item.name, path: `/services/${item.slug}/`, description: item.summary })),
					],
				},
				{
					title: "Tools",
					links: [
						{ title: "Instant quote", path: "/quote/", description: "Multi-step quote: chargeable weight, surcharges, add-ons, PPN 11% and transit time" },
						{ title: "Track a shipment", path: "/track/", description: "Status timeline, map position and proof of delivery by ARM number, with sample numbers" },
						{ title: "Network", path: "/network/", description: "Six hubs with addresses, hours and services, and transit times on all lanes" },
					],
				},
				{
					title: "Company",
					links: [
						{ title: "Industries", path: "/industries/", description: "FMCG, e-commerce, mining and energy, construction" },
						{ title: "About", path: "/about/", description: "Company history, safety practices and sample certificates" },
						{ title: "Careers", path: "/careers/", description: "Three open roles with salary ranges and an application form" },
						{ title: "Contact", path: "/contact/", description: "Contact form and hub desk phone numbers" },
					],
				},
				{
					title: "Insights",
					links: ARTICLES.map((item) => ({ title: item.title, path: `/insights/${item.slug}/`, description: item.description })),
				},
			],
		}),
	);
