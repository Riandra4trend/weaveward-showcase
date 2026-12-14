import { robotsTxt, textResponse } from "@showcase/seo";
import type { APIRoute } from "astro";

export const GET: APIRoute = () => textResponse(robotsTxt({ disallow: ["/cart/", "/checkout/", "/account/", "/orders/", "/wishlist/"] }));
