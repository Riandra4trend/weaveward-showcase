import { llmsFullTxt, textResponse } from "@showcase/seo";
import type { APIRoute } from "astro";
import { SITE } from "../data/site";
import { VISIT_MODES } from "../data/visit";
import { calculatorMarkdown, developerMarkdown, facilitiesMarkdown, faqMarkdown, KEY_FACTS, locationMarkdown, progressMarkdown, residencesMarkdown } from "../lib/llms";

export const GET: APIRoute = () =>
	textResponse(
		llmsFullTxt({
			name: SITE.name,
			summary: SITE.description,
			documents: [
				{ title: "Key facts", path: "/", markdown: KEY_FACTS.map((fact) => `- ${fact}`).join("\n") },
				{ title: "Residences and floor plans", path: "/residences/", markdown: residencesMarkdown() },
				{ title: "KPR calculator", path: "/calculator/", markdown: calculatorMarkdown() },
				{ title: "Location and travel times", path: "/location/", markdown: locationMarkdown() },
				{ title: "Facilities", path: "/facilities/", markdown: facilitiesMarkdown() },
				{ title: "Construction progress", path: "/progress/", markdown: progressMarkdown() },
				{ title: "Developer", path: "/developer/", markdown: developerMarkdown() },
				{
					title: "Book a visit",
					path: "/visit/",
					markdown: VISIT_MODES.map((mode) => `- ${mode.name} (${mode.length}): ${mode.summary}`).join("\n") + `\n\nThe gallery is open ${SITE.hours[0].days}, ${SITE.hours[0].opens} to ${SITE.hours[0].closes}. ${SITE.closedNote}.`,
				},
				{ title: "Frequently asked questions", path: "/faq/", markdown: faqMarkdown() },
			],
		}),
	);
