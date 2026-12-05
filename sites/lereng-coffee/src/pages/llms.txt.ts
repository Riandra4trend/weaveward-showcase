import { formatRupiah, llmsTxt, textResponse } from "@showcase/seo";
import type { APIRoute } from "astro";
import { GUIDES } from "../data/brew";
import { COFFEES, roastLabel } from "../data/coffees";
import { GEAR } from "../data/gear";
import { ORIGINS } from "../data/origins";
import { CAFE, POLICIES, SITE } from "../data/site";
import { FREQUENCIES, PAYMENTS, SHIPPING } from "../lib/pricing";

export const GET: APIRoute = () =>
	textResponse(
		llmsTxt({
			name: SITE.name,
			summary: SITE.description,
			details: [
				`Roastery and cafe: ${CAFE.name}, ${SITE.address.streetAddress}, ${SITE.address.addressLocality} ${SITE.address.postalCode}, ${SITE.address.addressRegion}. Hours: ${CAFE.hours.map((slot) => `${slot.days} ${slot.opens} to ${slot.closes}`).join("; ")}. Email ${SITE.email}, phone ${SITE.telephone}.`,
				`Origins: ${ORIGINS.map((origin) => `${origin.name} (${origin.region}, ${origin.altitude})`).join("; ")}.`,
				`Prices: whole bean coffee from ${formatRupiah(Math.min(...COFFEES.filter((c) => c.kind === "beans").map((c) => c.price)))} to ${formatRupiah(Math.max(...COFFEES.map((c) => c.price)))} per 200 g; 500 g and 1 kg bags available; drip bag boxes of 10 from ${formatRupiah(79000)}; grinding to order costs Rp 5.000 (V60, French press) or Rp 8.000 (espresso) per 200 g.`,
				`Shipping: ${SHIPPING.map((option) => `${option.label} ${formatRupiah(option.price)} (${option.eta})`).join("; ")}. JNE is free from ${formatRupiah(POLICIES.freeShippingFrom)}. ${POLICIES.dispatch}.`,
				`Payment: ${PAYMENTS.map((option) => `${option.label} (${option.note})`).join("; ")}.`,
				`Subscriptions: ${FREQUENCIES.map((option) => `${option.label.toLowerCase()} saves ${Math.round(option.discount * 100)} percent`).join(", ")}. ${POLICIES.subscription}.`,
				`Returns: ${POLICIES.returns}.`,
			],
			sections: [
				{
					title: "Shop",
					links: [
						{ title: "Shop all coffee and gear", path: "/shop/", description: "Filter by origin, process, roast level, flavour family and product type" },
						{ title: "Subscription builder", path: "/subscribe/", description: "Coffee or roaster's choice, bag size, grind and delivery every 1, 2 or 4 weeks" },
						{ title: "Find your coffee quiz", path: "/quiz/", description: "Three questions that match you with a coffee and a grind" },
					],
				},
				{
					title: "Coffees",
					links: COFFEES.map((coffee) => ({
						title: coffee.name,
						path: `/coffee/${coffee.slug}/`,
						description: `${coffee.short}; ${coffee.process}, ${roastLabel(coffee.roast)} roast, ${coffee.altitude}; from ${formatRupiah(coffee.price)}`,
					})),
				},
				{
					title: "Brewing gear",
					links: GEAR.map((gear) => ({ title: gear.name, path: `/gear/${gear.slug}/`, description: `${gear.short}; ${formatRupiah(gear.price)}` })),
				},
				{
					title: "Learn and visit",
					links: [
						{ title: "Origins map", path: "/origins/", description: "Interactive map of the seven Indonesian highland regions and their producers" },
						{ title: "Brew guides", path: "/brew/", description: "V60, French press and kopi tubruk with ratio calculator and step timer" },
						...GUIDES.map((guide) => ({ title: guide.title, path: `/brew/${guide.slug}/`, description: `${guide.dose} g to ${guide.dose * guide.ratio} g water, 1:${guide.ratio}, ${guide.totalTime.toLowerCase()}` })),
						{ title: "Roastery cafe", path: "/cafe/", description: "Hours, menu highlights with prices and directions in north Bandung" },
						{ title: "FAQ", path: "/faq/", description: "Shipping, payment, freshness, subscriptions and returns" },
					],
				},
			],
		}),
	);
