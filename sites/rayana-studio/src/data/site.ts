/** Brand facts used by the layout, JSON-LD, llms.txt and the footer. Every fact is fictional. */
export const SITE = {
	name: "Rayana",
	legalName: "Rayana Studio",
	tagline: "Rayon sets sewn in Bekasi, for the commute and the weekend.",
	description:
		"Rayana is a Bekasi womenswear label that cuts and sews rayon sets, kulot, hommy pants, one-sets, blouses and tunics in its own workshop, for everyday and office wear.",
	/** The schema.org type of the business. */
	schemaType: "ClothingStore",
	founded: "2019",
	priceRange: "Rp 79.000 to Rp 249.000",
	/** .example is reserved for documentation, so these addresses can never reach a real inbox. */
	email: "halo@rayana.example",
	/** Jakarta-area numbers never start with 0 after the area code, so these cannot ring a real line. */
	telephone: "+62 21 0418 2290",
	whatsapp: "+62 21 0418 2291",
	address: {
		streetAddress: "Jalan Cut Meutia No. 41, Margahayu",
		addressLocality: "Bekasi",
		addressRegion: "Jawa Barat",
		postalCode: "17113",
	},
	themeColor: "#a4502f",
} as const;

export const POLICY = {
	freeShippingThreshold: 250_000,
	returnDays: 7,
	dispatch: "Orders paid before 14.00 WIB leave the Bekasi workshop the same day; later orders leave the next working day",
	promo: { code: "RAYANA10", percent: 10, minimum: 200_000 },
	codLimit: 1_000_000,
} as const;

/** The Last Chance To Buy event. Times are WIB (UTC+7). */
export const SALE = {
	name: "Last Chance To Buy",
	start: "2026-12-12T00:00:00+07:00",
	end: "2026-12-14T23:59:59+07:00",
	label: "12 to 14 December 2026",
	upTo: 35,
} as const;

export interface OpeningHours {
	/** schema.org day names. */
	days: string[];
	label: string;
	opens: string;
	closes: string;
}

export interface Boutique {
	slug: string;
	name: string;
	city: "Bekasi" | "Jakarta" | "Bandung";
	streetAddress: string;
	addressLocality: string;
	addressRegion: string;
	postalCode: string;
	telephone: string;
	summary: string;
	directions: string;
	services: string[];
	hours: OpeningHours[];
	/** Position on the illustrated map, as a percentage of its width and height. */
	map: { x: number; y: number };
	photo: string;
	photoAlt: string;
}

const EVERY_DAY = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export const BOUTIQUES: Boutique[] = [
	{
		slug: "bekasi",
		name: "Rayana Workshop Store Bekasi",
		city: "Bekasi",
		streetAddress: "Jalan Cut Meutia No. 41, Margahayu",
		addressLocality: "Bekasi Timur",
		addressRegion: "Jawa Barat",
		postalCode: "17113",
		telephone: "+62 21 0418 2290",
		summary:
			"The shop at the front of our workshop. Every colour of every set is on the rail here first, and you can see the cutting tables through the glass.",
		directions: "Five minutes from Bekasi Timur station by ojek; free parking for eight cars at the front",
		services: ["Full size range in every colour", "Free hemming for kulot and hommy pants, ready in 30 minutes", "Online order pickup", "Wholesale enquiries for resellers"],
		hours: [{ days: EVERY_DAY, label: "Every day", opens: "09:00", closes: "20:00" }],
		map: { x: 46, y: 30 },
		photo: "store-bekasi",
		photoAlt: "Bright shop floor with pastel sets on rails and a tall plant in the centre",
	},
	{
		slug: "jakarta",
		name: "Rayana Tebet Jakarta",
		city: "Jakarta",
		streetAddress: "Jalan Tebet Raya No. 77",
		addressLocality: "Tebet, Jakarta Selatan",
		addressRegion: "DKI Jakarta",
		postalCode: "12820",
		telephone: "+62 21 0418 2292",
		summary:
			"A small two-room boutique on Tebet Raya with three fitting rooms, the office sets on one wall and the weekend pieces on the other.",
		directions: "Ten minutes' walk from Tebet station; street parking and a motorbike bay behind the shop",
		services: ["Three fitting rooms", "Online order pickup and same-day size exchange", "Free hemming on Saturdays"],
		hours: [
			{ days: ["Tuesday", "Wednesday", "Thursday", "Friday"], label: "Tuesday to Friday", opens: "10:00", closes: "21:00" },
			{ days: ["Saturday", "Sunday"], label: "Saturday and Sunday", opens: "10:00", closes: "22:00" },
		],
		map: { x: 22, y: 22 },
		photo: "store-jakarta",
		photoAlt: "Fitting area with a long white curtain, a mirror and a rail of neutral blouses",
	},
	{
		slug: "bandung",
		name: "Rayana Riau Bandung",
		city: "Bandung",
		streetAddress: "Jalan RE Martadinata No. 112",
		addressLocality: "Citarum, Bandung Wetan",
		addressRegion: "Jawa Barat",
		postalCode: "40115",
		telephone: "+62 21 0418 2293",
		summary:
			"Our first shop outside the Jakarta area, in a converted house on Jalan Riau with a terracotta fitting room and a reading corner for whoever is waiting.",
		directions: "On the factory outlet strip of Jalan Riau; parking in the front yard",
		services: ["Two fitting rooms", "Online order pickup", "Collaboration capsule pieces kept in stock"],
		hours: [
			{ days: ["Monday", "Tuesday", "Wednesday", "Thursday"], label: "Monday to Thursday", opens: "10:00", closes: "20:00" },
			{ days: ["Friday", "Saturday", "Sunday"], label: "Friday to Sunday", opens: "09:00", closes: "21:00" },
		],
		map: { x: 64, y: 74 },
		photo: "store-bandung",
		photoAlt: "Boutique room with potted plants, a rattan chair and a terracotta fitting room",
	},
];

export const NAV = [
	{ label: "Home", path: "/" },
	{ label: "Available Items", path: "/shop/" },
	{ label: "Best Selling", path: "/best-selling/" },
	{ label: "Last Chance To Buy", path: "/sale/" },
] as const;

export const PAYMENT_LABELS = ["QRIS", "BCA VA", "Mandiri VA", "BNI VA", "BRI VA", "GoPay", "OVO", "DANA", "ShopeePay", "Visa and Mastercard", "COD"];
export const COURIER_LABELS = ["JNE", "J&T Express", "SiCepat", "AnterAja", "GoSend", "GrabExpress"];
