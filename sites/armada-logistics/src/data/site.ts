/** Brand facts used by the layout, JSON-LD, llms.txt and the footer. Every fact is fictional. */
export const SITE = {
	name: "Armada Logistics",
	legalName: "PT Armada Logistik Nusantara",
	description:
		"Armada Logistics is an Indonesian B2B freight company: inter-island sea freight (FCL and LCL), trucking along Java, air cargo, warehousing in Cikarang and Surabaya, and project cargo from six hubs.",
	tagline: "Freight that moves the archipelago.",
	/** The schema.org type of the business. Each hub is a LocalBusiness of its own. */
	schemaType: "Organization",
	/** .example is reserved for documentation, so these addresses can never reach a real inbox. */
	email: "hello@armada.example",
	salesEmail: "sales@armada.example",
	careersEmail: "careers@armada.example",
	/** Jakarta numbers never start with 0 after the area code, so these cannot ring a real line. */
	telephone: "+62 21 0450 1000",
	salesTelephone: "+62 21 0450 1010",
	address: {
		streetAddress: "Jalan Raya Cilincing No. 18, Koja",
		addressLocality: "Jakarta Utara",
		addressRegion: "DKI Jakarta",
		postalCode: "14120",
	},
	foundingDate: "2009",
	/** Customer service desk hours, Jakarta time. */
	serviceHours: "Monday to Saturday 07:00 to 21:00 WIB",
	themeColor: "#0B1F33",
	/** Sample company facts; shown as the network, not as claims. */
	payment: "Bank transfer to a virtual account (BCA, Mandiri, BNI, BRI) on 30 day terms for approved accounts; QRIS or transfer before loading for new accounts",
} as const;

export const NAV = [
	{ label: "Services", path: "/services/" },
	{ label: "Network", path: "/network/" },
	{ label: "Industries", path: "/industries/" },
	{ label: "Insights", path: "/insights/" },
	{ label: "About", path: "/about/" },
	{ label: "Contact", path: "/contact/" },
] as const;
