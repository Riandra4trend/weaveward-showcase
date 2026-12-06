/** Brand facts used by the layout, JSON-LD, llms.txt and the footer. Every fact is fictional. */
export const SITE = {
	name: "Arunika Residences",
	shortName: "Arunika",
	tagline: "Twenty-six floors that catch the first light over BSD City.",
	description:
		"Arunika Residences is a 26-floor off-plan residential tower in BSD City, Tangerang Selatan, with 1, 2 and 3 bedroom residences and four penthouses, developed by PT Lintang Graha Properti for handover in Q4 2028.",
	/** The marketing gallery is the business that receives visitors. */
	schemaType: "RealEstateAgent",
	galleryName: "Arunika Residences Marketing Gallery",
	/** .example is reserved for documentation, so these addresses can never reach a real inbox. */
	email: "hello@arunika.example",
	salesEmail: "sales@arunika.example",
	/** Jakarta numbers never start with 0 after the area code, so these cannot ring a real line. */
	telephone: "+62 21 0418 2028",
	whatsapp: "+62 21 0418 2029",
	address: {
		streetAddress: "Jl. Arunika Raya Kav. 8, Sektor XIV",
		addressLocality: "BSD City, Tangerang Selatan",
		addressRegion: "Banten",
		postalCode: "15345",
	},
	geo: { latitude: -6.3016, longitude: 106.6531 },
	hours: [
		{ days: "Tuesday to Sunday", schema: ["Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], opens: "10:00", closes: "18:00" },
	],
	closedNote: "Closed on Mondays and on national public holidays",
	themeColor: "#0e1a2b",
	handover: "Q4 2028",
	floors: 26,
	launch: "2026-03-14",
	asOf: "2026-12-06",
	asOfLabel: "6 December 2026",
} as const;

export const DEVELOPER = {
	name: "PT Lintang Graha Properti",
	shortName: "Lintang Graha",
	founded: "2009",
	city: "Jakarta Selatan",
	email: "corporate@lintanggraha.example",
} as const;

export interface NavItem {
	label: string;
	path: string;
}

export const NAV: NavItem[] = [
	{ label: "Residences", path: "/residences/" },
	{ label: "Availability", path: "/availability/" },
	{ label: "Calculator", path: "/calculator/" },
	{ label: "Location", path: "/location/" },
	{ label: "Facilities", path: "/facilities/" },
	{ label: "Progress", path: "/progress/" },
	{ label: "Developer", path: "/developer/" },
	{ label: "FAQ", path: "/faq/" },
];

export const LEGAL = {
	status:
		"Sold off-plan under a binding sale and purchase agreement (PPJB). The strata title certificate (SHMSRS) is issued per unit after the building permit (PBG), certificate of occupancy (SLF) and strata deed are completed.",
	priceNote: "Prices include 11 percent PPN. BPHTB, notary, AJB and mortgage fees are paid separately by the buyer.",
	bookingFee: 25_000_000,
	penthouseBookingFee: 100_000_000,
	bookingPolicy: "The booking fee holds a unit for 14 days and is deducted from the first payment. It is refunded in full if a mortgage application is declined in writing within those 14 days.",
} as const;
