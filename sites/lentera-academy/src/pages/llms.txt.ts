import { llmsTxt, textResponse } from "@showcase/seo";
import type { APIRoute } from "astro";
import { SITE } from "../data/site";
import { KEY_FACTS, LLMS_SECTIONS } from "../lib/discovery";

export const GET: APIRoute = () =>
	textResponse(
		llmsTxt({
			name: SITE.name,
			summary: SITE.description,
			details: KEY_FACTS,
			sections: LLMS_SECTIONS,
		}),
	);
