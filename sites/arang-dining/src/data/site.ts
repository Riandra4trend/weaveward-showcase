/** Brand facts used by the layout, JSON-LD, llms.txt and the footer. Every fact is fictional. */
export const SITE = {
	name: "Arang Dining Room",
	shortName: "Arang",
	description:
		"A modern Indonesian charcoal-grill dining room on Jalan Senopati, Jakarta: sate lilit, iga bakar, Jimbaran-style fish, a sambal flight, local-spirit cocktails and a private dining room for 18.",
	schemaType: "Restaurant",
	/** .example is reserved for documentation, so these addresses can never reach a real inbox. */
	email: "table@arang.example",
	eventsEmail: "events@arang.example",
	/** Jakarta numbers never start with 0 after the area code, so this cannot ring a real line. */
	telephone: "+62 21 0418 2290",
	whatsapp: "+62 21 0418 2291",
	address: {
		streetAddress: "Jalan Senopati No. 41, Selong, Kebayoran Baru",
		addressLocality: "Jakarta Selatan",
		addressRegion: "DKI Jakarta",
		postalCode: "12110",
	},
	geo: { latitude: -6.2329, longitude: 106.8095 },
	themeColor: "#121010",
	cuisine: ["Indonesian", "Grill", "Balinese", "Seafood"],
	priceRange: "Rp 350.000-650.000 per person",
	pricesNote: "Prices are in rupiah and exclude 10% service charge and 10% PB1 restaurant tax.",
	payments: ["QRIS", "Debit and credit card", "GoPay", "OVO", "ShopeePay", "Cash"],
} as const;

export interface OpeningPeriod {
	/** schema.org day names. */
	days: string[];
	label: string;
	opens: string;
	closes: string;
	note?: string;
}

/** Opening hours. Reservations stop at 21:30 for dinner; Monday is closed. */
export const HOURS: OpeningPeriod[] = [
	{ days: ["Tuesday", "Wednesday", "Thursday"], label: "Tuesday to Thursday", opens: "17:30", closes: "23:00", note: "Dinner, last seating 21:30" },
	{ days: ["Friday", "Saturday"], label: "Friday and Saturday", opens: "17:30", closes: "24:00", note: "Dinner, last seating 21:30, bar until midnight" },
	{ days: ["Sunday"], label: "Sunday brunch", opens: "11:00", closes: "15:00", note: "Grill brunch, last seating 13:30" },
	{ days: ["Sunday"], label: "Sunday dinner", opens: "17:30", closes: "22:30", note: "Dinner, last seating 21:00" },
];

export const CLOSED_NOTE = "Closed on Mondays";

/** Plain-text hours for answers and llms.txt. */
export const HOURS_TEXT = [...HOURS.map((h) => `${h.label}: ${h.opens} to ${h.closes} (${h.note})`), CLOSED_NOTE].join("; ");

export interface NavLink {
	label: string;
	path: string;
}

export const NAV: NavLink[] = [
	{ label: "Menu", path: "/menu/" },
	{ label: "Private dining", path: "/private-dining/" },
	{ label: "Events", path: "/events/" },
	{ label: "Story", path: "/story/" },
	{ label: "Gallery", path: "/gallery/" },
	{ label: "Visit", path: "/visit/" },
	{ label: "Gift cards", path: "/gift-cards/" },
];

export const POLICIES = {
	hold: "We hold your table for 15 minutes after the booked time. After that it may be given to guests who are waiting.",
	cancel: "Cancel or change at least 24 hours ahead at no charge. For later cancellations or no-shows on parties of 6 or more we may ask for Rp 250.000 per guest.",
	dress: "Smart casual. Please leave beachwear, sports kit and flip-flops at home; a light jacket is welcome on the terrace.",
	children: "Children are welcome until 20:00 at dinner and all day at Sunday brunch. High chairs are available on request.",
	valet: "Valet parking at the Senopati entrance from 17:00 for Rp 50.000 per car, paid by QRIS or cash.",
} as const;
