/** Brand facts used by the layout, JSON-LD, llms.txt and the footer. Every fact is fictional. */
export const SITE = {
	name: "Seri Skin",
	tagline: "Clean skincare that keeps its cool in tropical heat",
	description:
		"Seri Skin makes clean, lightweight skincare for humid Indonesian days, built on local botanicals such as centella, rice water, turmeric and tamanu. Shop cleansers, serums, sunscreens and routine bundles, delivered across Indonesia.",
	/** The schema.org type of the business. */
	schemaType: ["HealthAndBeautyBusiness", "Store"],
	/** .example is reserved for documentation, so these addresses can never reach a real inbox. */
	email: "hello@seri.example",
	/** Jakarta numbers never start with 0 after the area code, so this cannot ring a real line. */
	telephone: "+62 21 0418 2270",
	whatsapp: "+62 21 0418 2271",
	address: {
		streetAddress: "Jl. Wijaya I No. 18, Kebayoran Baru",
		addressLocality: "Jakarta Selatan",
		addressRegion: "DKI Jakarta",
		postalCode: "12170",
	},
	studioHours: "Tuesday to Sunday, 10.00 to 19.00 WIB",
	customerCareHours: "Monday to Saturday, 08.00 to 20.00 WIB",
	founded: "2023",
	priceRange: "Rp 69.000 to Rp 629.000",
	themeColor: "#F6E3DD",
} as const;

/** Orders at or above this subtotal ship free. */
export const FREE_SHIPPING_THRESHOLD = 350_000;

export const SHIPPING_FACTS = [
	"Free shipping across Indonesia on orders from Rp 350.000 and on every routine bundle",
	"Orders before 14.00 WIB leave our Jakarta warehouse the same day, Monday to Saturday",
	"Two free sample sachets with every order",
	"Unopened products can be returned within 30 days; opened products that did not suit your skin can be exchanged once within 14 days",
] as const;

export interface Courier {
	id: string;
	name: string;
	eta: string;
	price: number;
	note?: string;
	/** Couriers limited to the Jakarta area. */
	jabodetabekOnly?: boolean;
}

export const COURIERS: Courier[] = [
	{ id: "jne-reg", name: "JNE Regular", eta: "2 to 4 working days", price: 18_000 },
	{ id: "sicepat-best", name: "SiCepat BEST", eta: "1 to 2 working days", price: 26_000 },
	{ id: "jnt-express", name: "J&T Express", eta: "2 to 3 working days", price: 19_000 },
	{
		id: "gosend-same-day",
		name: "GoSend Same Day",
		eta: "Today, if ordered before 14.00 WIB",
		price: 32_000,
		note: "Jabodetabek only",
		jabodetabekOnly: true,
	},
];

export const PAYMENTS = [
	{ id: "qris", name: "QRIS", detail: "Scan with any banking or e-wallet app" },
	{ id: "va-bca", name: "BCA Virtual Account", detail: "Pay from BCA mobile, KlikBCA or an ATM" },
	{ id: "va-mandiri", name: "Mandiri Virtual Account", detail: "Pay from Livin' or an ATM" },
	{ id: "gopay", name: "GoPay", detail: "Confirm in your Gojek app" },
	{ id: "ovo", name: "OVO", detail: "Confirm in your OVO app" },
	{ id: "card", name: "Credit or debit card", detail: "Visa and Mastercard, 3D Secure" },
] as const;

export const CITIES = [
	"Jakarta",
	"Bogor",
	"Depok",
	"Tangerang",
	"Bekasi",
	"Bandung",
	"Semarang",
	"Yogyakarta",
	"Surabaya",
	"Malang",
	"Denpasar",
	"Medan",
	"Palembang",
	"Pekanbaru",
	"Batam",
	"Balikpapan",
	"Makassar",
	"Manado",
] as const;

export const JABODETABEK = ["Jakarta", "Bogor", "Depok", "Tangerang", "Bekasi"] as const;

/** Free sachets customers can pick at checkout. */
export const SAMPLES = [
	{ id: "sample-embun", name: "Embun Gel Cream", size: "2 ml sachet" },
	{ id: "sample-payung", name: "Payung Daily Sun Fluid SPF 50", size: "2 ml sachet" },
	{ id: "sample-kunyit", name: "Kunyit Glow Serum", size: "1.5 ml vial" },
	{ id: "sample-barrier", name: "Pagar Barrier Cream", size: "2 ml sachet" },
] as const;

export const MAX_SAMPLES = 2;

export const NAV = [
	{ label: "Shop", path: "/shop/" },
	{ label: "Skin quiz", path: "/skin-quiz/" },
	{ label: "Routines", path: "/routines/" },
	{ label: "Ingredients", path: "/ingredients/" },
	{ label: "Journal", path: "/journal/" },
] as const;
