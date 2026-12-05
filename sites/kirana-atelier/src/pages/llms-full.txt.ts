import { llmsFullTxt, textResponse } from "@showcase/seo";
import type { APIRoute } from "astro";
import { SITE } from "../data/site";
import { fullDocuments } from "../lib/discovery";

export const GET: APIRoute = () => textResponse(llmsFullTxt({ name: SITE.name, summary: SITE.description, documents: fullDocuments() }));
