/** Brand facts used by the layout, JSON-LD, llms.txt and the footer. Every fact is fictional. */
export const SITE = {
	name: "Threadform",
	legalName: "Threadform Studio",
	tagline: "Spin it. Style it. Print it in Bandung.",
	description:
		"Threadform is a print-on-demand streetwear studio in Bandung. Design heavyweight cotton tees, boxy tees, long sleeves and hoodies in 3D, printed in our Cihapit studio and shipped across Indonesia in 3 to 5 working days.",
	schemaType: "ClothingStore",
	founded: "2019",
	/** .example is reserved for documentation, so these addresses can never reach a real inbox. */
	email: "hello@threadform.example",
	bulkEmail: "bulk@threadform.example",
	/** Jakarta numbers never start with 0 after the area code, so this cannot ring a real line. */
	telephone: "+62 21 0555 0142",
	whatsapp: "+62 21 0555 0143",
	address: {
		streetAddress: "Jl. Cihapit No. 27, Cihapit, Bandung Wetan",
		addressLocality: "Bandung",
		addressRegion: "Jawa Barat",
		postalCode: "40114",
	},
	hours: [
		{ days: "Tuesday to Sunday", time: "10.00 to 19.00 WIB", schema: "Tu,We,Th,Fr,Sa,Su 10:00-19:00" },
		{ days: "Monday", time: "Closed for production", schema: "" },
	],
	themeColor: "#0d0d0d",
	facts: {
		shipping: "Ships in 3 to 5 working days for DTG and 7 to 10 for screen print, from Bandung by JNE, SiCepat or GoSend",
		freeShipping: 750000,
		returns: "Free remake within 14 days if a print is faulty or the size is wrong on a blank we stock; custom designs cannot be returned for a change of mind",
		fabric: "240 gsm and 280 gsm combed cotton for tees, 280 gsm terry and 330 gsm fleece for hoodies",
	},
} as const;

export const NAV = [
	{ label: "Customise", path: "/customize/" },
	{ label: "Shop drops", path: "/shop/" },
	{ label: "Bulk orders", path: "/bulk-orders/" },
	{ label: "Size guide", path: "/size-guide/" },
	{ label: "About", path: "/about/" },
] as const;
