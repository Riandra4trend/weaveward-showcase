/** Brand facts used by the layout, JSON-LD, llms.txt and the footer. Every fact is fictional. */
export const SITE = {
	name: "Busana Raya",
	tagline: "Modest fashion from Sragen, priced for one piece or a dozen.",
	description:
		"Busana Raya is a modest-fashion marketplace from Sragen, Central Java: hijab, gamis, tunik, rok, outfit sets, mukena and koko from eight independent sellers, with retail and grosir prices on every piece.",
	/** The schema.org type of the business. */
	schemaType: "OnlineStore",
	/** .example is reserved for documentation, so these addresses can never reach a real inbox. */
	email: "halo@busanaraya.example",
	/** Jakarta numbers never start with 0 after the area code, so this cannot ring a real line. */
	telephone: "+62 21 0617 4420",
	whatsapp: "+62 21 0617 4421",
	address: {
		streetAddress: "Jalan Raya Sukowati No. 88, Masaran",
		addressLocality: "Sragen",
		addressRegion: "Jawa Tengah",
		postalCode: "57282",
	},
	hub: "Gudang Raya, Masaran, Sragen",
	priceRange: "Rp 29.000 to Rp 329.000",
	founded: "2021",
	themeColor: "#0e6b50",
	hours: "Customer care Monday to Saturday, 08.00 to 20.00 WIB",
} as const;

/** Commerce rules shared by the product page, bag, checkout, help page and llms.txt. */
export const POLICY = {
	returnDays: 14,
	/** The warehouse cut-off for same-day dispatch. */
	dispatch: "Orders paid before 15.00 WIB, Monday to Saturday, leave Gudang Raya in Sragen the same day",
	codLimit: 1_000_000,
	/** Grosir rule: the tier is reached by the total quantity of one product, colours and sizes mixed. */
	grosirRule: "Mix colours and sizes of the same product to reach a grosir tier",
} as const;

export interface Voucher {
	code: string;
	title: string;
	description: string;
	kind: "percent" | "amount" | "shipping";
	value: number;
	/** Cap for percentage vouchers. */
	cap?: number;
	minSpend: number;
	membersOnly?: boolean;
}

export const VOUCHERS: Voucher[] = [
	{
		code: "RAYABARU",
		title: "New member 10% off",
		description: "10% off your first order, up to Rp 50.000, minimum spend Rp 150.000",
		kind: "percent",
		value: 10,
		cap: 50_000,
		minSpend: 150_000,
		membersOnly: true,
	},
	{
		code: "ONGKIRHEMAT",
		title: "Shipping discount",
		description: "Up to Rp 20.000 off shipping, minimum spend Rp 100.000",
		kind: "shipping",
		value: 20_000,
		minSpend: 100_000,
	},
	{
		code: "GROSIR25",
		title: "Grosir order Rp 25.000 off",
		description: "Rp 25.000 off orders of Rp 750.000 or more",
		kind: "amount",
		value: 25_000,
		minSpend: 750_000,
	},
];

export const PROMO_BAR = [
	{ text: "14-day free returns on every seller", path: "/help/#returns" },
	{ text: "Grosir prices from 6 pieces, colours mixed", path: "/grosir/" },
	{ text: "Join Raya Member for a Rp 50.000 voucher", path: "/member/" },
] as const;
