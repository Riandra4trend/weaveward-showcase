/** Brand facts used by the layout, JSON-LD, llms.txt and the footer. Every fact is fictional. */
export const SITE = {
	name: "Kirana Atelier",
	tagline: "Batik, drawn slowly. Worn every day.",
	description:
		"Kirana Atelier is a Jakarta and Yogyakarta atelier making modern ready-to-wear in hand-drawn tulis and stamped cap batik, dyed with natural indigo and soga brown.",
	/** The schema.org type of the business. */
	schemaType: "ClothingStore",
	/** .example is reserved for documentation, so these addresses can never reach a real inbox. */
	email: "hello@kirana.example",
	/** Jakarta numbers never start with 0 after the area code, so this cannot ring a real line. */
	telephone: "+62 21 0418 2290",
	whatsapp: "+62 21 0418 2291",
	address: {
		streetAddress: "Jalan Senopati No. 41",
		addressLocality: "Jakarta Selatan",
		addressRegion: "DKI Jakarta",
		postalCode: "12190",
	},
	priceRange: "Rp 690.000 to Rp 3.450.000",
	founded: "2019",
	themeColor: "#F5F0E6",
} as const;

/** Commerce rules shared by the product page, bag, checkout, help page and llms.txt. */
export const POLICY = {
	freeShippingThreshold: 2_000_000,
	giftWrapPrice: 35_000,
	promo: { code: "KIRANA10", percent: 10 },
	returnDays: 14,
	dispatch: "Orders placed before 14.00 WIB on a working day leave the atelier the same day",
} as const;

export interface Hours {
	days: string[];
	label: string;
	opens: string;
	closes: string;
}

export interface Boutique {
	slug: string;
	name: string;
	city: string;
	area: string;
	streetAddress: string;
	addressLocality: string;
	addressRegion: string;
	postalCode: string;
	telephone: string;
	geo: { latitude: number; longitude: number };
	hours: Hours[];
	summary: string;
	services: string[];
	directions: string;
}

export const BOUTIQUES: Boutique[] = [
	{
		slug: "senopati",
		name: "Kirana Atelier Senopati",
		city: "Jakarta",
		area: "Senopati, Kebayoran Baru",
		streetAddress: "Jalan Senopati No. 41",
		addressLocality: "Jakarta Selatan",
		addressRegion: "DKI Jakarta",
		postalCode: "12190",
		telephone: "+62 21 0418 2290",
		geo: { latitude: -6.2297, longitude: 106.8092 },
		hours: [
			{ days: ["Tuesday", "Wednesday", "Thursday", "Friday"], label: "Tuesday to Friday", opens: "11:00", closes: "20:00" },
			{ days: ["Saturday", "Sunday"], label: "Saturday and Sunday", opens: "10:00", closes: "21:00" },
		],
		summary:
			"Our Jakarta house: a two-storey shophouse with the full collection, a fitting salon and alterations finished within three working days.",
		services: ["Full collection and new arrivals", "Private fittings by appointment", "Alterations in three working days", "Same-day GoSend pickup point"],
		directions: "Twelve minutes on foot from ASEAN MRT station, or five minutes by car from SCBD. Valet parking in front of the boutique.",
	},
	{
		slug: "prawirotaman",
		name: "Kirana Atelier Prawirotaman",
		city: "Yogyakarta",
		area: "Prawirotaman, Mergangsan",
		streetAddress: "Jalan Prawirotaman II No. 18",
		addressLocality: "Yogyakarta",
		addressRegion: "DI Yogyakarta",
		postalCode: "55153",
		telephone: "+62 21 0418 2292",
		geo: { latitude: -7.8186, longitude: 110.3684 },
		hours: [
			{ days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], label: "Monday to Saturday", opens: "10:00", closes: "19:00" },
			{ days: ["Sunday"], label: "Sunday", opens: "10:00", closes: "16:00" },
		],
		summary:
			"Our Yogyakarta home: a joglo-roofed boutique in front of the dye workshop, where you can watch the canting at work on Saturday mornings.",
		services: ["Full collection and kain archive", "Saturday workshop viewing, 09.00 to 12.00", "Two-hour canting class by booking", "Alterations in four working days"],
		directions: "Ten minutes by car from Kraton Yogyakarta. Park on Jalan Prawirotaman II; we are next to the batik kiln chimney.",
	},
];

export const NAV = [
	{ label: "Shop", path: "/shop/" },
	{ label: "Lookbook", path: "/lookbook/" },
	{ label: "Journal", path: "/journal/" },
	{ label: "Atelier", path: "/about/" },
	{ label: "Boutiques", path: "/stores/" },
] as const;
