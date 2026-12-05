/** Brand facts used by the layout, JSON-LD, llms.txt and the footer. Every fact is fictional. */
export const SITE = {
	name: "Kala Sparkling",
	shortName: "Kala",
	tagline: "Real fruit, real spice, real fizz.",
	description:
		"Kala Sparkling is a low-sugar Indonesian botanical soda brewed in Bandung with real fruit and spice, sold in 330 ml cans in four flavours.",
	/** The schema.org type of the business. */
	schemaType: "Organization",
	/** .example is reserved for documentation, so these addresses can never reach a real inbox. */
	email: "hello@kala.example",
	wholesaleEmail: "wholesale@kala.example",
	/** Jakarta numbers never start with 0 after the area code, so this cannot ring a real line. */
	telephone: "+62 21 0450 2026",
	address: {
		streetAddress: "Jl. Sukaluyu No. 27",
		addressLocality: "Bandung",
		addressRegion: "Jawa Barat",
		postalCode: "40123",
	},
	founded: "2023",
	serviceHours: "Monday to Saturday, 09.00 to 17.00 WIB",
	themeColor: "#0B0B0F",
} as const;

/** Shipping, returns and payment facts shared by the cart, checkout, FAQ and llms.txt. */
export const POLICY = {
	freeShippingFrom: 200000,
	javaFlat: 20000,
	outerFlat: 35000,
	sameDay: 25000,
	sameDayCities: ["Jakarta", "Bandung"],
	dispatch: "Orders paid before 13.00 WIB leave the Bandung brewhouse the same working day.",
	returns:
		"A dented or leaking can is replaced free within 7 days of delivery: send a photo to hello@kala.example and we ship a new one with your next order or on its own.",
	shelfLife: "12 months from the canning date printed on the base. Best served cold, between 2 and 6 °C.",
	payments: ["QRIS", "BCA virtual account", "Mandiri virtual account", "BNI virtual account", "GoPay", "OVO", "ShopeePay"],
	couriers: ["JNE REG", "SiCepat REG", "GoSend Same Day"],
} as const;
