/** Brand facts used by the layout, JSON-LD, llms.txt and the footer. Every fact is fictional. */
export const SITE = {
	name: "Rekah Dental",
	tagline: "Calm, honest dentistry in Kemang and Dago",
	description:
		"Rekah Dental is a dental clinic group in Kemang, Jakarta and Dago, Bandung offering check-ups, fillings, root canal treatment, braces, aligners, whitening, implants and children's dentistry.",
	/** The schema.org type of the business, for example ClothingStore, Dentist or TravelAgency. */
	schemaType: "Dentist",
	/** .example is reserved for documentation, so these addresses can never reach a real inbox. */
	email: "hello@rekah.example",
	/** Jakarta numbers never start with 0 after the area code, so this cannot ring a real line. */
	telephone: "+62 21 0451 2800",
	emergencyPhone: "+62 21 0451 2911",
	emergencyHours: "07:00 to 22:00 every day",
	whatsapp: "+62 21 0451 2800",
	address: {
		streetAddress: "Jl. Kemang Raya No. 18A",
		addressLocality: "Jakarta Selatan",
		addressRegion: "DKI Jakarta",
		postalCode: "12730",
	},
	founded: 2019,
	themeColor: "#0E7C74",
} as const;

/** Toll-free style display without the + sign, for tel: links. */
export function telHref(phone: string): string {
	return `tel:${phone.replace(/[^\d+]/g, "")}`;
}
