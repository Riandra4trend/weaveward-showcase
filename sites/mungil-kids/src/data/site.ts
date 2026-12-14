/** Brand facts used by the layout, JSON-LD, llms.txt and the footer. Every fact is fictional. */
export const SITE = {
	name: "Mungil",
	tagline: "Soft first clothes, sized by age.",
	description:
		"Mungil is a Jakarta Barat babywear and kidswear label making swaddles, sleepwear, pajamas, rompers, jumpers and toddler sets in soft cotton and bamboo, sized by age from newborn to 6 years.",
	/** The schema.org type of the business. */
	schemaType: "ClothingStore",
	/** .example is reserved for documentation, so these addresses can never reach a real inbox. */
	email: "hello@mungil.example",
	/** Jakarta numbers never start with 0 after the area code, so this cannot ring a real line. */
	telephone: "+62 21 0582 4410",
	whatsapp: "+62 21 0582 4411",
	address: {
		streetAddress: "Jalan Kembang Kapas No. 7, Kembangan Selatan",
		addressLocality: "Jakarta Barat",
		addressRegion: "DKI Jakarta",
		postalCode: "11610",
	},
	founded: "2019",
	priceRange: "Rp 69.000 to Rp 189.000",
	themeColor: "#3c5a80",
	hours: [
		{ days: "Monday to Friday", open: "09:00", close: "17:00" },
		{ days: "Saturday", open: "09:00", close: "14:00" },
	],
	/** The domain shown in the editorial caption bars; .example is reserved. */
	domain: "mungil.example",
} as const;

/** Store policies quoted on product pages, the help page, checkout and llms.txt. */
export const POLICY = {
	freeShippingThreshold: 299000,
	exchangeDays: 30,
	returnDays: 14,
	dispatch: "Orders paid before 14:00 WIB leave our Kembangan studio the same working day",
	promoCode: "MUNGILPERTAMA",
	promoPercent: 10,
	giftWrapPrice: 15000,
	maxQty: 6,
} as const;

/** The collection currently featured on the home page. */
export const SEASON = {
	name: "Musim Hujan",
	label: "Rainy season collection",
	year: 2026,
	intro:
		"The Musim Hujan collection is here: bamboo and cotton pieces for sleepy mornings, long naps and busy afternoons indoors. Every piece is sized by age, newborn to 6 years, and washed soft before it ships.",
} as const;
