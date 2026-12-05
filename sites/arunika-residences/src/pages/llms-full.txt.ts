import { llmsFullTxt, textResponse } from "@showcase/seo";
import type { APIRoute } from "astro";
import { SITE } from "../data/site";

export const GET: APIRoute = () =>
	textResponse(
		llmsFullTxt({
			name: SITE.name,
			summary: SITE.description,
			documents: [{ title: "Home", path: "/", markdown: SITE.description }],
		}),
	);
