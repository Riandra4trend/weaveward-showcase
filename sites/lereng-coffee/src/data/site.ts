/** Brand facts used by the layout, JSON-LD, llms.txt and the footer. Every fact is fictional. */
export const SITE = {
	name: "Lereng Coffee Roasters",
	shortName: "Lereng",
	tagline: "Single origins from the high slopes of Indonesia, roasted in Bandung.",
	description:
		"Lereng Coffee Roasters is a Bandung roaster sourcing from seven Indonesian highlands, from Gayo to Wamena. Whole beans, drip bags, brewing gear, subscriptions and a roastery cafe.",
	/** The schema.org type of the business. The cafe gets its own CafeOrCoffeeShop node. */
	schemaType: "Organization",
	foundingDate: "2019",
	/** .example is reserved for documentation, so these addresses can never reach a real inbox. */
	email: "hello@lereng.example",
	/** Jakarta numbers never start with 0 after the area code, so this cannot ring a real line. */
	telephone: "+62 21 0555 0192",
	address: {
		streetAddress: "Jl. Bukit Pakar Timur 41, Ciburial",
		addressLocality: "Bandung",
		addressRegion: "Jawa Barat",
		postalCode: "40198",
	},
	geo: { latitude: -6.8571, longitude: 107.6346 },
	themeColor: "#2a1a12",
	instagram: "@lereng.roasters",
} as const;

export const CAFE = {
	name: "Lereng Roastery Cafe",
	summary:
		"Our roastery cafe sits on the slope of Bukit Pakar in north Bandung, with the roaster behind glass and a long brew bar facing the valley.",
	hours: [
		{ days: "Monday to Thursday", schema: ["Monday", "Tuesday", "Wednesday", "Thursday"], opens: "07:00", closes: "21:00" },
		{ days: "Friday", schema: ["Friday"], opens: "07:00", closes: "22:00" },
		{ days: "Saturday and Sunday", schema: ["Saturday", "Sunday"], opens: "07:00", closes: "22:00" },
	],
	priceRange: "Rp 22.000 to Rp 95.000",
	seats: 64,
	parking: "Free parking for 18 cars and 40 motorbikes",
	roastDays: "Tuesday and Friday mornings",
} as const;

export const POLICIES = {
	freeShippingFrom: 350000,
	dispatch: "Orders placed before 13:00 WIB ship the same working day; we roast every Tuesday and Friday and never ship beans older than 10 days from roast",
	returns:
		"Unopened coffee can be returned within 14 days for a refund. If a bag does not taste right, tell us within 30 days and we send a replacement or refund it, opened or not. Gear carries a 12 month warranty against defects",
	subscription:
		"Subscriptions ship free, can be paused, skipped or cancelled any time before the next roast day, and save 10 to 15 percent on every delivery",
} as const;

export const NAV = [
	{ label: "Shop", path: "/shop/" },
	{ label: "Subscribe", path: "/subscribe/" },
	{ label: "Origins", path: "/origins/" },
	{ label: "Brew guides", path: "/brew/" },
	{ label: "Cafe", path: "/cafe/" },
] as const;
