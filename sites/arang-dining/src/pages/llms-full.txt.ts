import { formatRupiah, llmsFullTxt, textResponse } from "@showcase/seo";
import type { APIRoute } from "astro";
import { EVENTS } from "../data/events";
import { FAQ } from "../data/faq";
import { ITEM_TABS, type MenuItem, SPICE_LABEL, TASTING } from "../data/menu";
import { DRINK_PACKAGES, ROOM, SET_MENUS } from "../data/private";
import { HOURS, POLICIES, SITE } from "../data/site";

function itemLine(item: MenuItem): string {
	const tags = [
		item.vegan ? "vegan" : item.vegetarian ? "vegetarian" : "",
		item.spice ? `spice: ${SPICE_LABEL[item.spice].toLowerCase()}` : "",
		item.nuts ? "contains nuts" : "",
		item.seafood ? "contains seafood" : "",
		item.alcoholFree ? "alcohol-free" : "",
	].filter(Boolean);
	return `- **${item.name}**${item.local ? ` (${item.local})` : ""}, ${formatRupiah(item.price)}: ${item.description}${tags.length ? ` [${tags.join(", ")}]` : ""}`;
}

const menuMarkdown = [
	SITE.pricesNote,
	...ITEM_TABS.flatMap((tab) => [`### ${tab.label}`, tab.intro, ...tab.sections.flatMap((s) => [`#### ${s.name}`, ...s.items.map(itemLine)])]),
	"### Tasting menu",
	`${TASTING.name}: ${formatRupiah(TASTING.price)} per guest, vegetarian ${formatRupiah(TASTING.vegetarianPrice)}. ${TASTING.note}`,
	...TASTING.courses.map((c, i) => `${i + 1}. ${c.name}: ${c.description}`),
	...TASTING.pairings.map((p) => `- ${p.name}: ${formatRupiah(p.price)}, ${p.description}`),
].join("\n\n");

const visitMarkdown = [
	`${SITE.address.streetAddress}, ${SITE.address.addressLocality} ${SITE.address.postalCode}. Phone ${SITE.telephone}. WhatsApp ${SITE.whatsapp}.`,
	...HOURS.map((h) => `- ${h.label}: ${h.opens} to ${h.closes === "24:00" ? "00:00" : h.closes} (${h.note})`),
	"- Monday: closed",
	`Valet: ${POLICIES.valet}`,
	`Dress code: ${POLICIES.dress}`,
	"### FAQ",
	...FAQ.map((f) => `**${f.question}** ${f.answer}`),
].join("\n\n");

export const GET: APIRoute = () =>
	textResponse(
		llmsFullTxt({
			name: SITE.name,
			summary: SITE.description,
			documents: [
				{
					title: "Home",
					path: "/",
					markdown: `${SITE.description}\n\nDinner Tuesday to Sunday from 17:30, last seating 21:30; Sunday grill brunch 11:00 to 15:00; closed Mondays. Average spend ${SITE.priceRange}. Signature dishes: sate lilit, iga bakar, Jimbaran-style whole fish, smoked duck betutu and the sambal flight.`,
				},
				{ title: "Menu", path: "/menu/", markdown: menuMarkdown },
				{
					title: "Reserve",
					path: "/reserve/",
					markdown: `Book online up to 60 days ahead. Seating: dining room (1 to 8 guests), counter by the grill (1 to 4), terrace (1 to 8), private room (8 to 18, one party per sitting). Dinner seatings every 30 minutes from 17:30 to 21:30 (21:00 on Sunday); Sunday brunch seatings 11:00 to 13:30. Closed Mondays. ${POLICIES.hold} ${POLICIES.cancel}`,
				},
				{
					title: "Private dining",
					path: "/private-dining/",
					markdown: [
						`${ROOM.name} seats ${ROOM.seated.min} to ${ROOM.seated.max}, or ${ROOM.standing} standing.`,
						...ROOM.features.map((f) => `- ${f}`),
						...ROOM.minimumSpend.map((m) => `- Minimum spend, ${m.label}: ${formatRupiah(m.amount)}`),
						ROOM.terms,
						...SET_MENUS.map((m) => `- **${m.name}**, ${formatRupiah(m.price)} per guest (${m.style}): ${m.courses.join("; ")}`),
						...DRINK_PACKAGES.map((d) => `- ${d.name}: ${formatRupiah(d.price)} ${d.note}`),
					].join("\n\n"),
				},
				...EVENTS.map((e) => ({
					title: e.name,
					path: `/events/${e.slug}/`,
					markdown: [
						`${e.recurring ?? e.dateLabel}, ${e.start} to ${e.end}. ${formatRupiah(e.price)} ${e.priceNote}. Hosted by ${e.host}. ${e.seatsLeft} of ${e.seats} seats left.`,
						...e.description,
						...e.programme.map((p) => `- ${p.time ? `${p.time}: ` : ""}${p.title}, ${p.detail}`),
						`Included: ${e.includes.join("; ")}.`,
						`Good to know: ${e.goodToKnow.join("; ")}.`,
					].join("\n\n"),
				})),
				{
					title: "Story",
					path: "/story/",
					markdown:
						"Arang opened on Jalan Senopati in 2019. Chef and founder Raka Wiradinata grew up in Klungkung, Bali, and cooked in Ubud and Singapore for twelve years. Bar lead Sekar Ayuningtyas builds the drinks list on Indonesian spirits and jamu. Producers: coconut-shell charcoal from a cooperative in Pangandaran, line-caught fish from Jimbaran, chillies and shallots from Garut, small-batch arak from Sidemen in Karangasem, jamu roots from Sukoharjo, and spices from Banda and Lampung.",
				},
				{ title: "Visit", path: "/visit/", markdown: visitMarkdown },
				{
					title: "Gift cards",
					path: "/gift-cards/",
					markdown: "Digital gift cards from Rp 250.000 to Rp 10.000.000 in steps of Rp 50.000, sent by email on a chosen date within 90 days and valid for 12 months on food, drinks and event seats. Pay by QRIS, bank virtual account (BCA, Mandiri), GoPay, OVO or card.",
				},
			],
		}),
	);
