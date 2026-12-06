/** Brand facts used by the layout, JSON-LD, llms.txt and the footer. Every fact is fictional. */
export const SITE = {
	name: "Petik Fresh Market",
	shortName: "Petik Fresh",
	description:
		"Petik Fresh Market is an online grocery for Jabodetabek that delivers produce from Lembang, Malang and Dieng growers, meat, seafood, dairy, bakery and pantry staples in same-day 2-hour slots from a Jakarta dark store.",
	tagline: "Picked at dawn, at your door by dinner.",
	/** The schema.org type of the business. */
	schemaType: "GroceryStore",
	foundingDate: "2023",
	/** .example is reserved for documentation, so these addresses can never reach a real inbox. */
	email: "hello@petik.example",
	/** Jakarta numbers never start with 0 after the area code, so this cannot ring a real line. */
	telephone: "+62 21 0555 0188",
	whatsapp: "+62 21 0555 0199",
	address: {
		streetAddress: "Jl. Ampera Raya No. 18B, Cilandak Timur",
		addressLocality: "Jakarta Selatan",
		addressRegion: "DKI Jakarta",
		postalCode: "12560",
	},
	geo: { latitude: -6.2899, longitude: 106.8186 },
	themeColor: "#1F8A4C",
	priceRange: "Rp 3.500 to Rp 120.000",
	/** The dark store packs orders every day; customer care answers in the same hours. */
	hours: { opens: "06:00", closes: "21:00", label: "Every day, 06:00 to 21:00" },
	growers: [
		{ name: "Lembang", region: "West Bandung, West Java", grows: "leafy greens, tomatoes, strawberries, chillies and fresh milk" },
		{ name: "Malang", region: "Malang and Batu, East Java", grows: "apples, citrus, salak swaru, mangosteen, avocado and rambutan" },
		{ name: "Dieng", region: "Dieng Plateau, Central Java", grows: "potatoes, carrots, cabbage, leeks and purple sweet potatoes" },
	],
} as const;

/** Store policies quoted on the cart, delivery, FAQ pages and in llms.txt. */
export const POLICIES = {
	minimumOrder: 75_000,
	freeDeliveryFrom: 250_000,
	codLimit: 500_000,
	bagFee: 3_000,
	refundWindowHours: 24,
	promo: { code: "SEGAR15", percent: 15, cap: 30_000 },
	freshness:
		"If anything arrives damaged, bruised or past its best, send a photo within 24 hours of delivery and we refund that item in full to your original payment method or as Petik credit, no need to return it.",
	weighed:
		"Weighed items such as produce, meat and fish are picked to the closest weight we can. We charge for the actual weight, so the final price can move by up to 10 percent and any difference is refunded or charged when the order is packed.",
	substitution:
		"If an item runs out while we pack your order, we follow the preference you set for that line: allow a similar item at the same or lower price, contact you on WhatsApp first, or leave it out and refund it.",
	payments: ["QRIS", "Bank virtual account (BCA, Mandiri, BNI, BRI)", "E-wallet (GoPay, OVO, DANA, ShopeePay)", "Cash on delivery up to Rp 500.000"],
} as const;

export const NAV_LINKS = [
	{ label: "Recipes", path: "/recipes/" },
	{ label: "Delivery", path: "/delivery/" },
	{ label: "FAQ", path: "/faq/" },
] as const;
