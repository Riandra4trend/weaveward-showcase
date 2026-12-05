import { llmsTxt, textResponse } from "@showcase/seo";
import type { APIRoute } from "astro";
import { SITE } from "../data/site";

export const GET: APIRoute = () =>
	textResponse(
		llmsTxt({
			name: SITE.name,
			summary: SITE.description,
			sections: [{ title: "Pages", links: [{ title: "Home", path: "/" }] }],
		}),
	);
