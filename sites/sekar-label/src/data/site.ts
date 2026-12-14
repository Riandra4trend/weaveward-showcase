/** Brand facts used by the layout, JSON-LD, llms.txt and the footer. Every fact is fictional. */
export const SITE = {
	name: "Sekar Label",
	tagline: "Motifs drawn in Bandung, worn from Bandung to Doha.",
	description:
		"Sekar Label is a Bandung hijab label printing its own seasonal motifs on voal and satin squares, pashmina, instant bergo and inner, with daily live drops and export to Saudi Arabia and Qatar.",
	/** The schema.org type of the business. */
	schemaType: "ClothingStore",
	/** .example is reserved for documentation, so these addresses can never reach a real inbox. */
	email: "halo@sekar.example",
	wholesaleEmail: "export@sekar.example",
	/** Jakarta numbers never start with 0 after the area code, so this cannot ring a real line. */
	telephone: "+62 21 0477 1180",
	whatsapp: "+62 21 0477 1181",
	address: {
		streetAddress: "Jalan Cihapit No. 18",
		addressLocality: "Bandung",
		addressRegion: "Jawa Barat",
		postalCode: "40114",
	},
	studioHours: "Studio pick-up Monday to Saturday, 10.00 to 17.00 WIB",
	priceRange: "Rp 35.000 to Rp 129.000",
	founded: "2021",
	domain: "sekarlabel.example",
	themeColor: "#1e4d4a",
} as const;

/** Commerce rules shared by the product page, bag, checkout, help page and llms.txt. */
export const POLICY = {
	freeShippingThreshold: 300_000,
	giftBoxPrice: 15_000,
	promo: { code: "SEKARLIVE", percent: 10 },
	returnDays: 7,
	dispatch: "Orders paid before 15.00 WIB leave the Bandung studio the same day, Monday to Saturday",
	codFee: 5_000,
	codMax: 1_000_000,
	maxQty: 10,
	paymentWindowMinutes: 30,
} as const;

/** Display currencies for export buyers. Checkout always charges rupiah. */
export const CURRENCIES = [
	{ code: "IDR", label: "Rupiah", symbol: "Rp", rate: 1 },
	{ code: "SAR", label: "Saudi riyal", symbol: "SAR", rate: 4_250 },
	{ code: "QAR", label: "Qatari riyal", symbol: "QAR", rate: 4_380 },
] as const;

export type CurrencyCode = (typeof CURRENCIES)[number]["code"];

export interface NavLink {
	label: string;
	path: string;
}

export interface NavItem extends NavLink {
	/** Dropdown entries; the item itself still links to its own page. */
	children?: (NavLink & { note?: string })[];
}
