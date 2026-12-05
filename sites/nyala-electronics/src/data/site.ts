/** Brand facts used by the layout, JSON-LD, llms.txt and the footer. Every fact is fictional. */
export const SITE = {
	name: "Nyala",
	legalName: "PT Nyala Elektronik Nusantara",
	tagline: "Electronics that stay switched on.",
	description:
		"Nyala is a Jakarta consumer electronics retailer for audio, wearables, smart home and accessories, with 0% instalments, a trade-in programme and a 2-year warranty on Nyala gear.",
	/** The schema.org type of the business. */
	schemaType: "ElectronicsStore",
	/** .example is reserved for documentation, so these addresses can never reach a real inbox. */
	email: "hello@nyala.example",
	supportEmail: "care@nyala.example",
	/** Jakarta numbers never start with 0 after the area code, so this cannot ring a real line. */
	telephone: "+62 21 0450 7700",
	whatsapp: "+62 21 0450 7711",
	address: {
		streetAddress: "Jl. Panglima Polim Raya No. 41",
		addressLocality: "Jakarta Selatan",
		addressRegion: "DKI Jakarta",
		postalCode: "12160",
	},
	themeColor: "#0A0B0D",
	founded: 2019,
	priceRange: "Rp 129.000 to Rp 3.999.000",
	openingHours: ["Mo-Sa 10:00-21:00", "Su 11:00-20:00"],
	hoursText: "Flagship store open Monday to Saturday 10:00 to 21:00 WIB, Sunday 11:00 to 20:00 WIB",
	supportHours: "Chat and phone support every day, 08:00 to 22:00 WIB",
} as const;

/** The house brand and two partner brands. All three are invented for this demo. */
export const BRANDS = [
	{ name: "Nyala", note: "Our house brand, designed in Jakarta and covered by a 2-year warranty" },
	{ name: "Ombak Acoustics", note: "A Bandung audio partner known for tuned drivers and rugged speakers" },
	{ name: "Kilat Labs", note: "A Surabaya hardware partner for wearables, smart home and desk gear" },
] as const;

export type BrandName = (typeof BRANDS)[number]["name"];

/** Store policies stated in plain numbers, reused by pages, FAQ and llms.txt. */
export const POLICY = {
	warrantyHouseMonths: 24,
	warrantyPartnerMonths: 12,
	returnDays: 14,
	freeShippingFrom: 750_000,
	sameDayCutoff: "14:00 WIB",
	dispatchCutoff: "15:00 WIB",
	instalmentMin: 500_000,
	instalmentMonths: [3, 6, 12] as const,
	/** A fictional card programme for the 0% instalment calculator. */
	cardProgramme: "Nyala Plus Card",
	tradeInValidDays: 7,
} as const;

export const NAV = [
	{ label: "Shop all", path: "/shop/" },
	{ label: "Audio", path: "/shop/audio/" },
	{ label: "Wearables", path: "/shop/wearables/" },
	{ label: "Smart home", path: "/shop/smart-home/" },
	{ label: "Accessories", path: "/shop/accessories/" },
	{ label: "Deals", path: "/deals/" },
	{ label: "Trade-in", path: "/trade-in/" },
	{ label: "Support", path: "/support/" },
] as const;

/** Courier labels as text only, with honest fees and delivery windows in working days. */
export const COURIERS = [
	{ id: "jne-reg", name: "JNE REG", fee: 18_000, days: [2, 3], note: "Tracked, door to door", freeEligible: true },
	{ id: "sicepat-best", name: "SiCepat BEST", fee: 26_000, days: [1, 2], note: "Next day to most of Java", freeEligible: false },
	{ id: "anteraja-reg", name: "AnterAja Regular", fee: 16_000, days: [2, 4], note: "Tracked, door to door", freeEligible: true },
	{ id: "gosend-instant", name: "GoSend Instant", fee: 35_000, days: [0, 0], note: "Within 3 hours, Jakarta only", freeEligible: false, jakartaOnly: true },
] as const;

export type CourierId = (typeof COURIERS)[number]["id"];

/** Delivery zones from the Cikarang warehouse, extra working days on top of the courier window. */
export const CITIES = [
	{ name: "Jakarta", zone: 0, jakarta: true },
	{ name: "Bogor", zone: 0 },
	{ name: "Depok", zone: 0 },
	{ name: "Tangerang", zone: 0 },
	{ name: "Bekasi", zone: 0 },
	{ name: "Bandung", zone: 1 },
	{ name: "Semarang", zone: 1 },
	{ name: "Yogyakarta", zone: 1 },
	{ name: "Surabaya", zone: 1 },
	{ name: "Malang", zone: 1 },
	{ name: "Denpasar", zone: 2 },
	{ name: "Medan", zone: 2 },
	{ name: "Palembang", zone: 2 },
	{ name: "Balikpapan", zone: 3 },
	{ name: "Makassar", zone: 3 },
	{ name: "Manado", zone: 3 },
] as const;

export const PAYMENT_METHODS = [
	{ id: "qris", name: "QRIS", note: "Scan with any banking or e-wallet app" },
	{ id: "va", name: "Bank virtual account", note: "BCA, Mandiri, BNI or BRI, paid within 24 hours" },
	{ id: "card", name: "Card instalments", note: `0% for 3, 6 or 12 months on the Nyala Plus Card, from Rp 500.000` },
	{ id: "paylater", name: "PayLater", note: "Split into 30-day or monthly payments at checkout" },
] as const;

export const SERVICE_CENTRES = [
	{
		city: "Jakarta",
		name: "Nyala Flagship and Service Bar",
		address: "Jl. Panglima Polim Raya No. 41, Kebayoran Baru, Jakarta Selatan 12160",
		hours: "Mon to Sat 10:00 to 21:00, Sun 11:00 to 20:00",
		phone: "+62 21 0450 7700",
		services: ["Walk-in diagnosis", "Same-day battery swap", "Trade-in grading"],
	},
	{
		city: "Jakarta",
		name: "Nyala Service Kelapa Gading",
		address: "Jl. Boulevard Raya Blok QJ No. 8, Kelapa Gading, Jakarta Utara 14240",
		hours: "Mon to Sat 10:00 to 20:00",
		phone: "+62 21 0450 7720",
		services: ["Warranty repairs", "Trade-in grading"],
	},
	{
		city: "Bandung",
		name: "Nyala Service Dago",
		address: "Jl. Ir. H. Juanda No. 112, Dago, Bandung 40132",
		hours: "Mon to Sat 10:00 to 19:00",
		phone: "+62 22 0450 7730",
		services: ["Warranty repairs", "Ombak Acoustics driver service"],
	},
	{
		city: "Surabaya",
		name: "Nyala Service Darmo",
		address: "Jl. Raya Darmo No. 58, Wonokromo, Surabaya 60241",
		hours: "Mon to Sat 10:00 to 19:00",
		phone: "+62 31 0450 7740",
		services: ["Warranty repairs", "Kilat Labs smart home setup"],
	},
	{
		city: "Medan",
		name: "Nyala Service Merdeka Walk",
		address: "Jl. Balai Kota No. 3, Medan Petisah, Medan 20111",
		hours: "Mon to Sat 10:00 to 18:00",
		phone: "+62 61 0450 7750",
		services: ["Warranty repairs", "Trade-in grading"],
	},
	{
		city: "Denpasar",
		name: "Nyala Service Teuku Umar",
		address: "Jl. Teuku Umar No. 207, Denpasar Barat, Bali 80114",
		hours: "Mon to Sat 10:00 to 18:00",
		phone: "+62 361 0450 7760",
		services: ["Warranty repairs"],
	},
	{
		city: "Makassar",
		name: "Nyala Service Pettarani",
		address: "Jl. A. P. Pettarani No. 19, Rappocini, Makassar 90222",
		hours: "Mon to Sat 10:00 to 18:00",
		phone: "+62 411 0450 7770",
		services: ["Warranty repairs", "Trade-in grading"],
	},
] as const;
