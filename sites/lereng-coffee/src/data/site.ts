/** Brand facts used by the layout, JSON-LD, llms.txt and the footer. Every fact is fictional. */
export const SITE = {
	name: "Lereng Coffee Roasters",
	description: "",
	/** The schema.org type of the business, for example ClothingStore, Dentist or TravelAgency. */
	schemaType: "Organization",
	/** .example is reserved for documentation, so these addresses can never reach a real inbox. */
	email: "hello@lereng.example",
	/** Jakarta numbers never start with 0 after the area code, so this cannot ring a real line. */
	telephone: "+62 21 0000 0000",
	address: {
		streetAddress: "",
		addressLocality: "Jakarta",
		addressRegion: "DKI Jakarta",
		postalCode: "",
	},
	themeColor: "#111111",
} as const;
