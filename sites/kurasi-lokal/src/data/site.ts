/** Brand facts used by the layout, JSON-LD, llms.txt and the footer. Every fact is fictional. */
export const SITE = {
	name: "Kurasi",
	tagline: "Indonesian labels, chosen with care.",
	description:
		"Kurasi is a Jakarta marketplace for premium Indonesian accessory labels: bags, sandals, heels and wedges, mukena and scarves from nine independent workshops, with pre-orders and Kurasi Points cashback.",
	/** The schema.org type of the business. */
	schemaType: "OnlineStore",
	founded: "2021",
	priceRange: "Rp 79.000 to Rp 789.000",
	/** .example is reserved for documentation, so these addresses can never reach a real inbox. */
	email: "hello@kurasi.example",
	/** Jakarta numbers never start with 0 after the area code, so this cannot ring a real line. */
	telephone: "+62 21 0555 0182",
	whatsapp: "+62 21 0555 0183",
	address: {
		streetAddress: "Jalan Kemang Selatan Raya No. 8A",
		addressLocality: "Jakarta Selatan",
		addressRegion: "DKI Jakarta",
		postalCode: "12730",
	},
	serviceHours: "Monday to Saturday, 09.00 to 20.00 WIB",
	themeColor: "#1b2b4b",
} as const;

export const POLICY = {
	freeShippingThreshold: 350_000,
	returnDays: 14,
	dispatch: "Ready-stock orders paid before 14.00 WIB leave the label's workshop the same working day",
	promo: { code: "KURASI12", percent: 12, cap: 100_000, minimum: 250_000 },
	codLimit: 1_500_000,
	codFee: 5_000,
} as const;

export const PROMO_BAR = "Year-end at Kurasi: up to 30% off selected labels, plus 12% off with KURASI12 until 31 December";

/** Kurasi Points: 1 point is worth Rp 1 off a later order. */
export interface Tier {
	id: "sahabat" | "kerabat" | "kurator";
	name: string;
	/** Spend in the last 12 months needed to reach the tier. */
	threshold: number;
	/** Cashback in points, as a percentage of the merchandise total. */
	rate: number;
	perks: string[];
}

export const TIERS: Tier[] = [
	{
		id: "sahabat",
		name: "Sahabat",
		threshold: 0,
		rate: 1,
		perks: ["1% back in Kurasi Points on every order", "10.000 welcome points when you register", "Birthday voucher of Rp 25.000"],
	},
	{
		id: "kerabat",
		name: "Kerabat",
		threshold: 3_000_000,
		rate: 2,
		perks: ["2% back in Kurasi Points", "Early access to members-first drops", "Free standard shipping on every order", "Birthday voucher of Rp 50.000"],
	},
	{
		id: "kurator",
		name: "Kurator",
		threshold: 8_000_000,
		rate: 3,
		perks: ["3% back in Kurasi Points", "First allocation on pre-order batches", "Priority care on WhatsApp from our buyers", "Birthday voucher of Rp 100.000"],
	},
];

export const POINTS = {
	welcome: 10_000,
	/** Points can pay for up to this share of a later order. */
	maxShare: 50,
	validMonths: 12,
	/** Points are credited this many days after delivery, once the return window is clear. */
	creditDays: 14,
} as const;

export const DEPARTMENTS = [
	{ id: "women", label: "Women" },
	{ id: "men", label: "Men" },
	{ id: "kids", label: "Kids" },
] as const;

export type DepartmentId = (typeof DEPARTMENTS)[number]["id"];

export const WHY = [
	{ title: "Every label visited", text: "Our buyers meet each workshop in Tasikmalaya, Bogor, Garut and beyond before a single piece is listed." },
	{ title: "Fair, clear prices", text: "Labels set their own prices. We show the full price, the sale price and the points you earn, nothing hidden." },
	{ title: "Points on every order", text: "Kurasi Points give 1% to 3% back by tier, worth Rp 1 each on your next order." },
	{ title: "Easy 14-day returns", text: "Unworn pieces go back free within 14 days of delivery, and size exchanges on shoes are free too." },
] as const;

export const TESTIMONIALS = [
	{ name: "Nadia Pramesti", city: "Jakarta Selatan", date: "Nov 2026", rating: 5, text: "The Danu barrel bag arrived wrapped in cloth with a handwritten card from the workshop. Leather smells like real leather. Already eyeing the dome satchel." },
	{ name: "Rahma Aulia", city: "Bekasi", date: "Nov 2026", rating: 5, text: "Pre-ordered the Melati lace mukena for my mother and the ship date they gave was exact to the day. The embroidery is finer than what we found at the market." },
	{ name: "Citra Handayani", city: "Bandung", date: "Oct 2026", rating: 4, text: "Salaka wedges run true to size and the size guide helped me pick 38. Took one star off because GoSend is only for Jakarta, but JNE YES was quick." },
	{ name: "Yuliana Sari", city: "Surabaya", date: "Oct 2026", rating: 5, text: "I like that the points show up in the bag before I pay. Reached Kerabat this year and the free shipping alone is worth it." },
	{ name: "Fitri Ramadhani", city: "Depok", date: "Sep 2026", rating: 5, text: "Customer service on WhatsApp helped me exchange heel sizes in two days. The Laksmi mule is my office shoe now." },
] as const;
