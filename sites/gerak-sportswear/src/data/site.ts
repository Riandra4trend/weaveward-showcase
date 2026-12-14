/** Brand facts used by the layout, JSON-LD, llms.txt and the footer. Every fact is fictional. */
export const SITE = {
	name: "GERAK",
	tagline: "Training wear cut in Tasikmalaya. Always in motion.",
	description:
		"GERAK is a Tasikmalaya activewear and streetwear label making training pants, joggers, running shorts, track jackets, windbreakers, graphic tees and jerseys, sold online with wholesale packs for teams and resellers.",
	/** The schema.org type of the business. */
	schemaType: "ClothingStore",
	/** .example is reserved for documentation, so these addresses can never reach a real inbox. */
	email: "halo@gerak.example",
	wholesaleEmail: "tim@gerak.example",
	/** Jakarta numbers never start with 0 after the area code, so this cannot ring a real line. */
	telephone: "+62 21 0516 4416",
	whatsapp: "+62 21 0516 4417",
	address: {
		streetAddress: "Jalan Sutisna Senjaya No. 57",
		addressLocality: "Tasikmalaya",
		addressRegion: "Jawa Barat",
		postalCode: "46111",
	},
	priceRange: "Rp 49.000 to Rp 399.000",
	founded: "2017",
	hours: "Customer service on WhatsApp and email, Monday to Saturday 08.00 to 20.00 WIB",
	themeColor: "#F2EFE6",
} as const;

/** Commerce rules shared by the product page, bag, checkout, help page and llms.txt. */
export const POLICY = {
	freeShippingThreshold: 300_000,
	promo: { code: "GERAKPAGI", percent: 10 },
	maxPerLine: 10,
	returnDays: 14,
	codLimit: 1_000_000,
	codFee: 4_000,
	dispatch: "Orders paid before 15.00 WIB on a working day leave the Tasikmalaya workshop the same day",
	printPrice: 15_000,
} as const;

/** Wholesale tiers for resellers and teams, used by the wholesale page, help page and llms.txt. */
export const WHOLESALE_TIERS = [
	{ id: "reseller", name: "Reseller pack", min: 12, max: 35, percent: 15, note: "Mix any styles and sizes from 12 pieces" },
	{ id: "team", name: "Team pack", min: 36, max: 59, percent: 22, note: "Free name and number print on jerseys" },
	{ id: "club", name: "Club pack", min: 60, max: 300, percent: 30, note: "Free name, number and one logo print" },
] as const;

export const NAV = [
	{ label: "Home", path: "/" },
	{ label: "New Arrivals", path: "/new-arrivals/" },
	{ label: "All Products", path: "/shop/" },
	{ label: "Accessories", path: "/shop/accessories/" },
	{ label: "Community", path: "/community/" },
	{ label: "About", path: "/about/" },
] as const;

/** Payment methods as text labels: no third-party logos. */
export const PAYMENT_LABELS = [
	"QRIS",
	"BCA VA",
	"Mandiri VA",
	"BNI VA",
	"BRI VA",
	"GoPay",
	"OVO",
	"DANA",
	"ShopeePay",
	"Visa",
	"Mastercard",
	"JCB",
	"COD",
] as const;

export const COURIER_LABELS = ["JNE REG", "JNE YES", "J&T Express", "SiCepat", "AnterAja", "GoSend Same Day", "GrabExpress Same Day"] as const;
