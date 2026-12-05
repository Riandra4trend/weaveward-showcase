import { formatRupiah, llmsFullTxt, textResponse } from "@showcase/seo";
import type { APIRoute } from "astro";
import { GUIDES } from "../data/brew";
import { COFFEES, FLAVOURS, roastLabel } from "../data/coffees";
import { CAFE_MENU, FAQ } from "../data/content";
import { GEAR } from "../data/gear";
import { originByKey, ORIGINS } from "../data/origins";
import { CAFE, POLICIES, SITE } from "../data/site";
import { BEAN_SIZES, coffeePrice, DRIP_SIZES, FREQUENCIES, GRINDS, PAYMENTS, ROASTERS_CHOICE_BASE, SHIPPING, subscriptionPrice } from "../lib/pricing";

const coffeeDoc = COFFEES.map((coffee) => {
	const sizes = coffee.kind === "dripbag" ? DRIP_SIZES : BEAN_SIZES;
	return [
		`### ${coffee.name}`,
		"",
		`${coffee.short}.`,
		"",
		`- Origin: ${coffee.origins.map((key) => `${originByKey[key].name}, ${originByKey[key].region}`).join("; ")}`,
		`- Producer: ${coffee.producer} (${coffee.farm})`,
		`- Process: ${coffee.process}; varietal: ${coffee.varietal}; altitude: ${coffee.altitude}; harvest: ${coffee.harvest}`,
		`- Roast: ${roastLabel(coffee.roast)}; tasting notes: ${coffee.notes.join(", ")}`,
		`- Flavour profile out of 5: acidity ${coffee.profile.acidity}, sweetness ${coffee.profile.sweetness}, body ${coffee.profile.body}, bitterness ${coffee.profile.bitterness}`,
		`- Prices (whole bean): ${sizes.map((size) => `${size.label} ${formatRupiah(coffeePrice(coffee.price, size.key))}`).join(", ")}`,
		`- Rating: ${coffee.rating.value} out of 5 from ${coffee.rating.count} reviews`,
		`- Recipe: ${coffee.recipe.method}, ${coffee.recipe.dose} g to ${coffee.recipe.water} g at ${coffee.recipe.temp} degrees. ${coffee.recipe.note}`,
		"",
		coffee.story.join("\n\n"),
	].join("\n");
}).join("\n\n");

export const GET: APIRoute = () =>
	textResponse(
		llmsFullTxt({
			name: SITE.name,
			summary: SITE.description,
			documents: [
				{
					title: "Home",
					path: "/",
					markdown: [
						SITE.tagline,
						"",
						`We buy from seven highland regions and roast in small batches every Tuesday and Friday in Bandung. ${POLICIES.dispatch}.`,
						"",
						`Flavour families: ${FLAVOURS.map((flavour) => `${flavour.label} (${flavour.note})`).join("; ")}.`,
					].join("\n"),
				},
				{
					title: "Shop",
					path: "/shop/",
					markdown: [
						`Grind options: ${GRINDS.map((grind) => `${grind.label}${grind.fee ? ` (+${formatRupiah(grind.fee)} per 200 g)` : ""}`).join(", ")}.`,
						"",
						coffeeDoc,
						"",
						"### Brewing gear",
						"",
						...GEAR.map((gear) => `- ${gear.name}, ${formatRupiah(gear.price)}: ${gear.short}. ${gear.specs.map((spec) => `${spec.label}: ${spec.value}`).join("; ")}`),
					].join("\n"),
				},
				{
					title: "Subscriptions",
					path: "/subscribe/",
					markdown: [
						POLICIES.subscription + ".",
						"",
						...FREQUENCIES.map((frequency) => `- ${frequency.label}: ${Math.round(frequency.discount * 100)} percent off; roaster's choice 200 g costs ${formatRupiah(subscriptionPrice(ROASTERS_CHOICE_BASE, "200g", "whole", frequency.key).perDelivery)} per delivery`),
					].join("\n"),
				},
				{
					title: "Origins",
					path: "/origins/",
					markdown: ORIGINS.map((origin) => `### ${origin.name}\n\n${origin.region}, ${origin.island}. Altitude ${origin.altitude}, harvest ${origin.harvest}, processes ${origin.processes}. ${origin.character}.\n\n${origin.story}`).join("\n\n"),
				},
				...GUIDES.map((guide) => ({
					title: guide.title,
					path: `/brew/${guide.slug}/`,
					markdown: [
						guide.intro,
						"",
						`Ratio 1:${guide.ratio}; ${guide.dose} g coffee to ${guide.dose * guide.ratio} g water; grind ${guide.grind.toLowerCase()}; water ${guide.temp}; ${guide.totalTime.toLowerCase()}; yields ${guide.yields}.`,
						"",
						...guide.steps.map((step, index) => `${index + 1}. ${step.title}: ${step.text}`),
						"",
						...guide.tips.map((tip) => `- ${tip}`),
					].join("\n"),
				})),
				{
					title: "Roastery cafe",
					path: "/cafe/",
					markdown: [
						`${CAFE.summary} ${SITE.address.streetAddress}, ${SITE.address.addressLocality} ${SITE.address.postalCode}. ${CAFE.parking}.`,
						"",
						...CAFE.hours.map((slot) => `- ${slot.days}: ${slot.opens} to ${slot.closes}`),
						"",
						...CAFE_MENU.flatMap((section) => [`### ${section.title}`, "", ...section.items.map((item) => `- ${item.name}, ${formatRupiah(item.price)}: ${item.note}`), ""]),
					].join("\n"),
				},
				{
					title: "Shipping, payment and FAQ",
					path: "/faq/",
					markdown: [
						...SHIPPING.map((option) => `- ${option.label}: ${formatRupiah(option.price)}, ${option.eta}`),
						...PAYMENTS.map((option) => `- ${option.label}: ${option.note}`),
						"",
						...FAQ.flatMap((group) => [`### ${group.title}`, "", ...group.items.flatMap((item) => [`**${item.question}**`, "", item.answer, ""])]),
					].join("\n"),
				},
			],
		}),
	);
