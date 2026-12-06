import { llmsFullTxt, textResponse } from "@showcase/seo";
import type { APIRoute } from "astro";
import { LLMS_DETAILS, LLMS_DOCUMENTS } from "../data/llms";
import { SITE } from "../data/site";

export const GET: APIRoute = () =>
	textResponse(
		llmsFullTxt({
			name: SITE.name,
			summary: SITE.description,
			documents: [{ title: "Key facts", path: "/", markdown: LLMS_DETAILS.map((detail) => `- ${detail}`).join("\n") }, ...LLMS_DOCUMENTS],
		}),
	);
