/** Brand facts used by the layout, JSON-LD, llms.txt and the footer. Every fact is fictional. */
export const SITE = {
	name: "Ruang Living",
	tagline: "Jepara teak craft, shaped for modern rooms",
	description:
		"Ruang Living is a design-led furniture and home store from Jakarta, made with Jepara teak workshops. Turn every piece in 3D, place it in your room in AR and plan your layout to the centimetre.",
	/** The schema.org type of the business. */
	schemaType: "FurnitureStore",
	/** .example is reserved for documentation, so these addresses can never reach a real inbox. */
	email: "hello@ruang.example",
	/** Jakarta numbers never start with 0 after the area code, so this cannot ring a real line. */
	telephone: "+62 21 0718 2240",
	whatsapp: "+62 21 0718 2241",
	address: {
		streetAddress: "Jl. Kemang Raya No. 18",
		addressLocality: "Jakarta Selatan",
		addressRegion: "DKI Jakarta",
		postalCode: "12730",
	},
	workshop: "Desa Tahunan, Jepara, Central Java",
	hours: "Showroom open daily, 10:00 to 20:00 WIB",
	openingHours: ["Mo-Su 10:00-20:00"],
	founded: "2019",
	themeColor: "#F5F2EC",
} as const;

/** Delivery, assembly and returns: one source for the product pages, checkout, FAQ and llms.txt. */
export const POLICY = {
	whiteGloveCities: ["Jabodetabek", "Bandung", "Semarang", "Yogyakarta", "Surabaya", "Denpasar"],
	whiteGloveFee: 350000,
	whiteGloveFeeOutside: 650000,
	freeWhiteGloveFrom: 15000000,
	courierFee: 35000,
	freeCourierFrom: 1500000,
	couriers: ["JNE", "SiCepat", "J&T Express"],
	assemblyFee: 150000,
	returnDays: 30,
	warrantyYears: 10,
	payments: ["QRIS", "BCA virtual account", "Mandiri virtual account", "BNI virtual account", "GoPay", "OVO", "ShopeePay", "Credit card (0% instalments for 3, 6 or 12 months)"],
} as const;

export const NAV = [
	{ label: "Shop", path: "/shop/" },
	{ label: "Room planner", path: "/room-planner/" },
	{ label: "Inspiration", path: "/inspiration/" },
	{ label: "About", path: "/about/" },
	{ label: "FAQ", path: "/faq/" },
] as const;
