import { robotsTxt, textResponse } from "@showcase/seo";
import type { APIRoute } from "astro";

/** The confirmation page is kept out of search with noindex and the sitemap filter; a Disallow would hide that noindex from crawlers. */
export const GET: APIRoute = () => textResponse(robotsTxt());
