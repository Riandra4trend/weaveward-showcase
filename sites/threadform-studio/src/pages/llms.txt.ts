import { llmsTxt, textResponse } from "@showcase/seo";
import type { APIRoute } from "astro";
import { LLMS_DETAILS, LLMS_SECTIONS } from "../data/llms";
import { SITE } from "../data/site";

export const GET: APIRoute = () =>
	textResponse(
		llmsTxt({
			name: SITE.name,
			summary: SITE.description,
			details: LLMS_DETAILS,
			sections: LLMS_SECTIONS,
		}),
	);
