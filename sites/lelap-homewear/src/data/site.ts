/** Brand facts used by the layout, JSON-LD, llms.txt and the footer. Every fact is fictional. */
export const SITE = {
	name: "Lelap",
	legalName: "CV Lelap Busana Rumah",
	tagline: "Soft homewear for slow mornings and late-night feeds.",
	description:
		"Lelap is a Denpasar homewear label sewn in Solo: rayon and cotton daster, pajama sets, nursing daster and pajamas with hidden zips, kulot and hot pants, sold at retail and reseller prices with shipping across Indonesia, Malaysia and Singapore.",
	/** The schema.org type of the business. */
	schemaType: "ClothingStore",
	founded: "2019",
	/** .example is reserved for documentation, so these addresses can never reach a real inbox. */
	email: "hello@lelap.example",
	resellerEmail: "reseller@lelap.example",
	/** Jakarta numbers never start with 0 after the area code, so these cannot ring a real line. */
	telephone: "+62 21 0418 2200",
	whatsapp: "+62 21 0418 2201",
	/** wa.me needs digits only; the number is not a real line. */
	whatsappLink: "https://wa.me/622104182201",
	address: {
		streetAddress: "Jalan Gatot Subroto Barat No. 218",
		addressLocality: "Denpasar",
		addressRegion: "Bali",
		postalCode: "80116",
	},
	workshop: "Partner sewing workshops in Laweyan, Surakarta (Solo)",
	stockPoint: "Jakarta stock point in Cakung, Jakarta Timur",
	hours: "Monday to Saturday, 08.00 to 20.00 WITA",
	priceRange: "Rp 59.000 to Rp 249.000",
	themeColor: "#5B4A8B",
	instagram: "@lelap.rumah",
} as const;

export const POLICY = {
	/** Free standard shipping inside Indonesia from this merchandise value. */
	freeShippingThreshold: 350_000,
	dispatch: "Orders paid before 15.00 WITA leave Denpasar the same day, Monday to Saturday",
	exchangeDays: 7,
	promo: { code: "LELAP10", percent: 10, note: "10% off retail orders of 1 to 5 pieces" },
	codMax: 1_000_000,
} as const;

export interface ResellerTier {
	id: "retail" | "reseller" | "grosir" | "agen";
	name: string;
	english: string;
	min: number;
	discount: number;
	/** Applied automatically in the bag; agen pricing needs an approved application. */
	automatic: boolean;
	perks: string[];
}

/** The price tiers. The bag picks the tier from the total pieces in it, mixed across products, colours and sizes. */
export const TIERS: ResellerTier[] = [
	{
		id: "retail",
		name: "Eceran",
		english: "Retail",
		min: 1,
		discount: 0,
		automatic: true,
		perks: ["Any 1 to 5 pieces", "Promo code LELAP10 works on this tier", "Free size exchange within 7 days"],
	},
	{
		id: "reseller",
		name: "Reseller",
		english: "Reseller",
		min: 6,
		discount: 12,
		automatic: true,
		perks: ["From 6 pieces, mixed freely", "12% off every piece", "Plain polybag, no invoice inside, so you can ship to your own buyer"],
	},
	{
		id: "grosir",
		name: "Grosir",
		english: "Wholesale",
		min: 24,
		discount: 20,
		automatic: true,
		perks: ["From 24 pieces, mixed freely", "20% off every piece", "Product photos and captions for your own shop"],
	},
	{
		id: "agen",
		name: "Agen",
		english: "City agent",
		min: 120,
		discount: 27,
		automatic: false,
		perks: ["120 pieces a month, by application", "27% off and first pick of new prints", "Listed on the reseller locator for your city"],
	},
];

export const CURRENCY_NOTE =
	"Prices in MYR and SGD are converted from rupiah with our fixed rate table and rounded to the cent. Payment is always taken in rupiah.";
