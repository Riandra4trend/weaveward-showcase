/** Brand facts used by the layout, JSON-LD, llms.txt and the footer. Every fact is fictional. */
export const SITE = {
	name: "Inapura",
	description:
		"Inapura is an Indonesian hotel booking platform for Bali, Java, Lombok and Flores that shows all-in prices with the 21 percent tax and service included, a clear cancellation timeline on every rate and no fake urgency.",
	/** The schema.org type of the business, for example ClothingStore, Dentist or TravelAgency. */
	schemaType: "TravelAgency",
	/** .example is reserved for documentation, so these addresses can never reach a real inbox. */
	email: "hello@inapura.example",
	/** Jakarta numbers never start with 0 after the area code, so this cannot ring a real line. */
	telephone: "+62 21 0500 8812",
	address: {
		streetAddress: "Jalan Cikini Raya 41, Lantai 3",
		addressLocality: "Jakarta Pusat",
		addressRegion: "DKI Jakarta",
		postalCode: "10330",
	},
	hours: "Guest support every day, 07:00 to 23:00 WIB, by chat, email and phone",
	themeColor: "#0B4F6C",
	/** Indonesian tax and service on hotel stays: 10 percent service plus 10 percent tax on top, 21 percent in total. */
	taxRate: 0.21,
} as const;

/** Payment methods shown as text labels; no third-party logos. */
export const PAYMENT_METHODS = {
	card: "Credit or debit card (Visa, Mastercard, JCB)",
	va: "Bank virtual account (BCA, Mandiri, BNI, BRI)",
	qris: "QRIS (any bank or e-wallet app)",
	hotel: "Pay at the hotel",
} as const;

export const VA_BANKS = ["BCA", "Mandiri", "BNI", "BRI", "Permata"] as const;
