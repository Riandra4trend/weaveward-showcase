/** The Lelap catalogue. Every product, price, stock level and review is fictional. */

export type CategoryId = "daster" | "piyama" | "busui" | "bawahan" | "bayi";
export type CollectionId = "best-selling" | "last-chance" | "ibu-si-kecil" | "new";
export type Fabric = "Rayon" | "Cotton" | "Satin" | "Linen blend" | "Rib knit" | "Cotton jersey";
export type ColorFamily = "Lavender" | "Pink" | "Blue" | "Green" | "Neutral" | "White" | "Black" | "Brown" | "Print";

export interface Category {
	id: CategoryId;
	label: string;
	/** The word customers search for. */
	local: string;
	blurb: string;
	cover: string;
	position?: string;
}

export const CATEGORIES: Category[] = [
	{
		id: "daster",
		label: "Daster",
		local: "Daster",
		blurb: "Loose house dresses in rayon, linen blend and satin, mostly in one generous all size that fits a bust of up to 120 cm.",
		cover: "daster-pasir-1",
		position: "50% 30%",
	},
	{
		id: "piyama",
		label: "Pajama sets",
		local: "Piyama",
		blurb: "Button-front pajama sets in cotton, rayon and satin, sized S to XXL, with long or short legs.",
		cover: "piyama-lavender-1",
		position: "50% 25%",
	},
	{
		id: "busui",
		label: "Nursing wear",
		local: "Busui",
		blurb: "Daster and pajamas with two hidden vertical zips at the chest, so you can feed without undressing, from pregnancy onwards.",
		cover: "busui-ruffle",
		position: "50% 35%",
	},
	{
		id: "bawahan",
		label: "Kulot and hot pants",
		local: "Kulot",
		blurb: "Wide-leg kulot, striped lounge trousers and soft hot pants for the house, all with elastic waists.",
		cover: "kulot-krem",
		position: "50% 40%",
	},
	{
		id: "bayi",
		label: "Baby and matching sets",
		local: "Bayi",
		blurb: "Rompers and mother-and-child pajama pairs from the Ibu dan Si Kecil capsule.",
		cover: "couple-ibu-anak",
		position: "50% 45%",
	},
];

export const CATEGORY_LABEL: Record<CategoryId, string> = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.label])) as Record<CategoryId, string>;

export interface ProductImage {
	src: string;
	alt: string;
	position?: string;
}

export interface ProductColor {
	name: string;
	hex: string;
	family: ColorFamily;
	/** Index into images: picking this colour switches the gallery to it. */
	image?: number;
}

export interface Review {
	author: string;
	city: string;
	rating: number;
	date: string;
	title: string;
	body: string;
	bought: string;
}

export interface Product {
	sku: string;
	slug: string;
	name: string;
	category: CategoryId;
	collections: CollectionId[];
	price: number;
	/** The price before a Last Chance markdown. */
	compareAt?: number;
	sizes: string[];
	soldOut: string[];
	colors: ProductColor[];
	images: ProductImage[];
	fabric: Fabric;
	/** Two hidden zips for breastfeeding. */
	nursing: boolean;
	short: string;
	description: string;
	features: string[];
	materials: string[];
	care: string[];
	/** Parcel weight in grams, used for shipping. */
	weight: number;
	stock: number;
	sold: number;
	rating: number;
	reviewCount: number;
	reviews: Review[];
	model?: string;
	sizeChart: "allsize" | "piyama" | "bawahan" | "bayi" | "couple";
	addedOn: string;
}

const CARE_RAYON = ["Hand wash or a gentle cycle in a laundry bag, cold water", "Dry in the shade, inside out", "Iron on low while slightly damp"];
const CARE_COTTON = ["Machine wash at 30 degrees with similar colours", "Dry in the shade", "Iron on medium"];
const CARE_SATIN = ["Hand wash cold with a mild detergent", "Do not wring; roll in a towel and hang to dry", "Iron on the reverse, low heat, or steam"];
const CARE_KNIT = ["Machine wash cold, gentle cycle", "Dry flat to keep the shape", "Do not tumble dry"];

type Base = Omit<Product, "reviews" | "materials" | "care" | "collections" | "soldOut" | "nursing" | "addedOn"> &
	Partial<Pick<Product, "materials" | "care" | "collections" | "soldOut" | "nursing" | "addedOn">>;

/* ---------- reviews ---------- */

const REVIEW_POOL: Record<CategoryId, Omit<Review, "bought" | "date">[]> = {
	daster: [
		{ author: "Ni Made Ayu", city: "Gianyar", rating: 5, title: "Adem buat siang di Bali", body: "Cool enough for an afternoon in Gianyar without the fan on. The rayon is soft from the first wash and the neckline sits nicely." },
		{ author: "Rahmawati", city: "Sidoarjo", rating: 5, title: "Third one I have bought", body: "The all size really is roomy. I am usually XL and it still falls loose. The pockets are deep enough for my phone." },
		{ author: "Lusi Pratiwi", city: "Bekasi", rating: 4, title: "Pretty, slightly long", body: "Lovely print and the colour matches the photo. It reaches my ankles at 152 cm, so I took the hem up by 4 cm." },
		{ author: "Siti Nurhaliza", city: "Makassar", rating: 5, title: "Arrived in four days", body: "Packed neatly with a thank-you card. The fabric does not go see-through in daylight, which matters with a house full of guests." },
		{ author: "Komang Sri", city: "Denpasar", rating: 4, title: "Bought for my mother", body: "Ibu loves it for morning prayers and the market. I would like one more colour in this cut." },
	],
	piyama: [
		{ author: "Anindya Kusuma", city: "Jakarta", rating: 5, title: "Size guide was spot on", body: "I measured my bust like the guide says and took M. The shoulders and sleeves fit exactly, and the trousers are long enough for 165 cm." },
		{ author: "Dewi Lestari", city: "Bandung", rating: 5, title: "Soft and not hot", body: "Sleeping without the air conditioner set low for once. The piping is neat and the buttons feel sturdy." },
		{ author: "Febriani", city: "Surabaya", rating: 4, title: "Good, wrinkles a little", body: "Comfortable and the colour is lovely. It creases after a night, which I expected. A quick steam and it looks new." },
		{ author: "Nur Aini", city: "Kuala Lumpur", rating: 5, title: "Shipped to KL in six days", body: "Ordered in ringgit view and paid in rupiah by card. Tracking worked all the way. Quality better than what I find locally at this price." },
		{ author: "Clara Wijaya", city: "Semarang", rating: 5, title: "Bought a set for my sisters", body: "We wear them for family photos at Lebaran. Ordered six so the reseller price kicked in, and every set was perfectly sewn." },
	],
	busui: [
		{ author: "Putri Handayani", city: "Depok", rating: 5, title: "Zips you cannot see", body: "The zips sit under the pleats, so I wear it to answer the door too. Feeding at 3am is so much easier than lifting a top." },
		{ author: "Wulan Sari", city: "Yogyakarta", rating: 5, title: "Wore it from month seven", body: "Roomy over the bump and still neat after birth. The zip pulls are soft and do not scratch the baby." },
		{ author: "Hana Rosyidah", city: "Malang", rating: 4, title: "Helpful for night feeds", body: "Very practical and the fabric is breathable. I wish there was a petite length, but I am only 148 cm." },
		{ author: "Gusti Ayu Ratih", city: "Badung", rating: 5, title: "Gift from my mother-in-law", body: "She ordered two from the Denpasar office and they came the same day. Washes well, no bobbling after a month." },
		{ author: "Aisyah Putri", city: "Singapore", rating: 5, title: "Worth the shipping", body: "Hard to find nursing daster this soft in Singapore. Arrived in five days with J&T." },
	],
	bawahan: [
		{ author: "Tasya Amelia", city: "Tangerang", rating: 5, title: "Elastic that stays put", body: "The waistband is wide and does not dig in after lunch. I wear these kulot to the minimarket too." },
		{ author: "Melati Anggraini", city: "Solo", rating: 4, title: "Nice drape", body: "Falls nicely and does not cling. Size L was right for a 76 cm waist. Slightly see-through in the light colour." },
		{ author: "Yuni Kartika", city: "Medan", rating: 5, title: "Reordered for reselling", body: "My buyers keep asking for these. The grosir price leaves me a good margin and the plain polybag is perfect for dropship." },
		{ author: "Laras Ningrum", city: "Pekanbaru", rating: 4, title: "Comfortable for the house", body: "Soft and light. I would like a deeper pocket, but for lounging it is perfect." },
	],
	bayi: [
		{ author: "Rina Oktaviani", city: "Bogor", rating: 5, title: "Matching for photos", body: "My daughter and I wore the pair for her first birthday photos. The fabric is soft enough for her skin and she sleeps in it now." },
		{ author: "Ketut Wahyuni", city: "Tabanan", rating: 5, title: "Snaps are easy", body: "The press studs along the legs make nappy changes quick. Washed it ten times already and it still looks new." },
		{ author: "Fitri Rahmadani", city: "Padang", rating: 4, title: "Runs a little big", body: "Lovely quality. I took 6 to 12 months for a 7 month old and she has room to grow, which is fine by me." },
	],
};

const REVIEW_DATES = ["2026-11-28", "2026-11-14", "2026-10-30", "2026-10-11", "2026-09-22", "2026-09-03", "2026-08-17"];

function pickReviews(category: CategoryId, index: number, sizes: string[], colors: ProductColor[]): Review[] {
	const pool = REVIEW_POOL[category];
	return [0, 1, 2].map((offset) => {
		const base = pool[(index + offset * 2) % pool.length];
		const size = sizes[(index + offset) % sizes.length];
		const color = colors[(index + offset) % colors.length].name;
		return { ...base, date: REVIEW_DATES[(index + offset * 3) % REVIEW_DATES.length], bought: sizes.length > 1 ? `${color}, size ${size}` : color };
	});
}

const PAJAMA_SIZES = ["S", "M", "L", "XL", "XXL"];
const BOTTOM_SIZES = ["S", "M", "L", "XL"];

const BASE: Base[] = [
	/* ---------- Daster ---------- */
	{
		sku: "LP-DS-001",
		slug: "daster-kenanga-paisley",
		name: "Kenanga Paisley Long Daster",
		category: "daster",
		collections: ["best-selling"],
		price: 119_000,
		sizes: ["All size"],
		colors: [{ name: "Sage paisley", hex: "#7A8A5C", family: "Print" }],
		images: [{ src: "daster-kenanga", alt: "Woman in a long-sleeved sage paisley rayon daster holding a cup of tea on a rattan chair", position: "50% 40%" }],
		fabric: "Rayon",
		short: "Long-sleeved rayon daster in a sage paisley print with side pockets",
		description:
			"Our best-selling everyday daster: a full-length A-line cut in Solo-printed rayon with three-quarter sleeves that stay out of the washing up, a hidden-button placket for wudhu and two deep side pockets.",
		features: ["All size: bust up to 120 cm, length 132 cm", "Three-quarter sleeves with a soft elastic cuff", "Front placket with five covered buttons", "Two side seam pockets"],
		weight: 230,
		stock: 140,
		sold: 2_310,
		rating: 4.9,
		reviewCount: 412,
		model: "Model is 160 cm and wears all size",
		sizeChart: "allsize",
	},
	{
		sku: "LP-DS-002",
		slug: "daster-tali-melati",
		name: "Melati Ruffle Strap Daster",
		category: "daster",
		collections: ["new"],
		price: 89_000,
		sizes: ["All size"],
		colors: [{ name: "Jasmine white", hex: "#F4F1EA", family: "White" }],
		images: [
			{ src: "daster-melati-1", alt: "Woman sitting on the floor in a white cotton strap daster with a ruffled neckline", position: "50% 30%" },
			{ src: "daster-melati-2", alt: "Three women in white and powder blue ruffle strap daster sitting together", position: "50% 30%" },
		],
		fabric: "Cotton",
		short: "Cotton poplin strap daster with a soft ruffled neckline",
		description:
			"A light cotton strap daster for the hottest nights, with a ruffled square neckline, adjustable shoulder ties and a swingy midi length that never sticks.",
		features: ["All size: bust up to 112 cm, length 108 cm", "Adjustable tie straps", "Double-layer bodice, so no slip needed", "Midi length"],
		weight: 180,
		stock: 96,
		sold: 640,
		rating: 4.7,
		reviewCount: 88,
		model: "Model is 163 cm and wears all size",
		sizeChart: "allsize",
		addedOn: "2026-12-01",
	},
	{
		sku: "LP-DS-003",
		slug: "daster-kaftan-batik-cap",
		name: "Batik Cap Kaftan Daster",
		category: "daster",
		collections: ["best-selling"],
		price: 135_000,
		sizes: ["All size"],
		colors: [{ name: "Soga brown", hex: "#8A5A3B", family: "Print" }],
		images: [{ src: "daster-kaftan", alt: "Woman in a flowing brown batik print kaftan daster standing on garden steps", position: "50% 30%" }],
		fabric: "Rayon",
		short: "Batwing kaftan daster in a stamped batik-style print",
		description:
			"A wide batwing kaftan cut from rayon printed in Laweyan with a stamped batik-style motif in soga brown. It slips over the head, ties at the back and looks smart enough for guests.",
		features: ["All size: bust up to 140 cm, length 130 cm", "Batwing sleeves", "Inner tie to shape the waist", "Keyhole neckline with a loop button"],
		weight: 260,
		stock: 58,
		sold: 1_280,
		rating: 4.8,
		reviewCount: 196,
		model: "Model is 168 cm and wears all size",
		sizeChart: "allsize",
	},
	{
		sku: "LP-DS-004",
		slug: "daster-satin-lavender",
		name: "Lavender Satin Slip Daster",
		category: "daster",
		collections: ["new"],
		price: 99_000,
		sizes: ["S to M", "L to XL"],
		colors: [{ name: "Lavender", hex: "#B9A6D6", family: "Lavender" }],
		images: [{ src: "daster-lavender", alt: "Woman in a lavender satin slip daster against a pale studio wall", position: "50% 30%" }],
		fabric: "Satin",
		short: "Bias-cut satin slip daster in lavender with thin straps",
		description:
			"A bias-cut slip daster in matte-back satin that skims rather than clings. Two sizes instead of one, because a slip needs to sit right at the bust.",
		features: ["Two sizes: S to M fits bust 80 to 92 cm, L to XL fits 94 to 108 cm", "Adjustable straps", "Length 112 cm", "Matte-back satin, not shiny"],
		weight: 160,
		stock: 44,
		sold: 380,
		rating: 4.6,
		reviewCount: 52,
		model: "Model is 162 cm and wears S to M",
		sizeChart: "allsize",
		addedOn: "2026-11-24",
	},
	{
		sku: "LP-DS-005",
		slug: "daster-linen-pasir",
		name: "Pasir Linen Blend Daster",
		category: "daster",
		collections: ["last-chance"],
		price: 79_000,
		compareAt: 119_000,
		sizes: ["All size"],
		colors: [{ name: "Sand", hex: "#CDB79E", family: "Neutral" }],
		images: [
			{ src: "daster-pasir-1", alt: "Woman in a sand-coloured linen blend strap daster smiling in a bright kitchen", position: "50% 30%" },
			{ src: "daster-pasir-2", alt: "Woman in the sand linen blend daster leaning on a kitchen counter with a cup", position: "50% 30%" },
		],
		fabric: "Linen blend",
		short: "Strap daster in a breathable sand linen and rayon blend",
		description:
			"Linen and rayon woven together for a daster that breathes like linen and softens like rayon. The last of this colour before the new season.",
		features: ["All size: bust up to 116 cm, length 110 cm", "V neckline with lace trim", "Wide straps that cover bra straps", "Side slit for walking"],
		weight: 190,
		stock: 9,
		sold: 870,
		rating: 4.7,
		reviewCount: 131,
		model: "Model is 165 cm and wears all size",
		sizeChart: "allsize",
	},
	{
		sku: "LP-DS-006",
		slug: "daster-rayon-mint",
		name: "Mint Rayon Sleeveless Daster",
		category: "daster",
		collections: ["last-chance"],
		price: 59_000,
		compareAt: 89_000,
		sizes: ["All size"],
		colors: [{ name: "Mint", hex: "#B7D8C4", family: "Green" }],
		images: [{ src: "daster-mint", alt: "Woman in a mint rayon sleeveless daster holding a green cardigan over her shoulder", position: "50% 35%" }],
		fabric: "Rayon",
		short: "Easy sleeveless rayon daster in a fresh mint",
		description: "Our simplest daster in a fresh mint, cut straight with a scoop neck and a curved hem. Light enough to dry in a few hours.",
		features: ["All size: bust up to 118 cm, length 105 cm", "Scoop neck", "Curved hem", "Dries quickly"],
		weight: 170,
		stock: 22,
		sold: 1_640,
		rating: 4.5,
		reviewCount: 240,
		model: "Model is 158 cm and wears all size",
		sizeChart: "allsize",
	},
	{
		sku: "LP-DS-007",
		slug: "daster-gamis-cempaka",
		name: "Cempaka Floral House Gamis",
		category: "daster",
		collections: ["best-selling"],
		price: 149_000,
		sizes: ["All size"],
		colors: [{ name: "Cempaka floral", hex: "#E9C9C3", family: "Print" }],
		images: [{ src: "daster-gamis", alt: "Woman in a hijab and a long-sleeved floral house gamis walking towards a white house", position: "50% 35%" }],
		fabric: "Rayon",
		short: "Long-sleeved floral house gamis with a zip front, wudhu friendly",
		description:
			"A full-length house gamis in a soft cempaka floral, with long sleeves, a front zip for wudhu and an inner waist tie. Modest enough for the doorstep and the school run.",
		features: ["All size: bust up to 120 cm, length 138 cm", "Front zip, wudhu and nursing friendly", "Long sleeves with button cuffs", "Inner back tie"],
		weight: 280,
		stock: 70,
		sold: 1_120,
		rating: 4.8,
		reviewCount: 174,
		model: "Model is 161 cm and wears all size",
		sizeChart: "allsize",
	},

	/* ---------- Pajama sets ---------- */
	{
		sku: "LP-PJ-001",
		slug: "piyama-katun-lavender",
		name: "Lavender Cotton Pajama Set",
		category: "piyama",
		collections: ["best-selling"],
		price: 179_000,
		sizes: PAJAMA_SIZES,
		soldOut: ["XXL"],
		colors: [{ name: "Lavender", hex: "#9C86D0", family: "Lavender" }],
		images: [
			{ src: "piyama-lavender-1", alt: "Woman in a lavender long-sleeved cotton pajama set stretching with both hands behind her head", position: "50% 25%" },
			{ src: "piyama-lavender-2", alt: "Woman in the lavender cotton pajama set stretching her arms above her head", position: "50% 25%" },
		],
		fabric: "Cotton",
		short: "Long-sleeved cotton poplin pajama set with a notch collar",
		description:
			"Our signature set in breathable cotton poplin, cut with a relaxed notch collar, a chest pocket and straight trousers with an elastic and drawstring waist. The colour gave the brand its palette.",
		features: ["Notch collar and chest pocket", "Five shell buttons", "Elastic and drawstring waist", "Two side pockets in the trousers"],
		weight: 340,
		stock: 120,
		sold: 2_940,
		rating: 4.9,
		reviewCount: 538,
		model: "Model is 167 cm and wears M",
		sizeChart: "piyama",
	},
	{
		sku: "LP-PJ-002",
		slug: "piyama-rayon-lembut",
		name: "Lembut Rayon Pajama Set",
		category: "piyama",
		collections: ["best-selling"],
		price: 159_000,
		sizes: ["M", "L", "XL", "XXL"],
		soldOut: ["M"],
		colors: [
			{ name: "Sky", hex: "#B8CBE0", family: "Blue", image: 0 },
			{ name: "Blush", hex: "#E8C4C0", family: "Pink", image: 2 },
		],
		images: [
			{ src: "piyama-lembut-sky-1", alt: "Woman in a sky blue rayon pajama set standing against a white studio wall", position: "50% 30%" },
			{ src: "piyama-lembut-sky-2", alt: "Woman in the sky blue rayon pajama set leaning on a wooden table by a terracotta wall", position: "50% 30%" },
			{ src: "piyama-lembut-blush-1", alt: "Woman in a blush rayon pajama set standing beside amber glass vases", position: "50% 30%" },
			{ src: "piyama-lembut-blush-2", alt: "Woman in the blush rayon pajama set relaxing in a leather sling chair", position: "50% 40%" },
		],
		fabric: "Rayon",
		short: "Rayon twill pajama set in two colours, sized M to XXL",
		description:
			"A loose rayon twill set that drapes instead of creasing, with a round neck, a hidden button placket and a cuffed jogger trouser. Choose Sky or Blush; the gallery follows your colour.",
		features: ["Round neck, hidden placket", "Dropped shoulder", "Cuffed jogger trousers", "Generous fit from M to XXL"],
		weight: 320,
		stock: 86,
		sold: 1_760,
		rating: 4.8,
		reviewCount: 301,
		model: "Model is 170 cm and wears L",
		sizeChart: "piyama",
	},
	{
		sku: "LP-PJ-003",
		slug: "piyama-katun-lilac",
		name: "Lilac Cotton Pajama Set",
		category: "piyama",
		collections: ["new"],
		price: 169_000,
		sizes: PAJAMA_SIZES,
		colors: [{ name: "Lilac", hex: "#C9B3D9", family: "Lavender" }],
		images: [{ src: "piyama-lilac", alt: "Woman in a lilac cotton pajama set with a matching sleep mask on her forehead", position: "50% 30%" }],
		fabric: "Cotton",
		short: "Cotton pajama set in lilac with a matching sleep mask",
		description: "The lilac sister of our signature set, sold with a matching cotton sleep mask. Same notch collar, same easy waist.",
		features: ["Matching sleep mask included", "Notch collar", "Elastic and drawstring waist", "Side pockets"],
		weight: 360,
		stock: 64,
		sold: 410,
		rating: 4.8,
		reviewCount: 61,
		model: "Model is 164 cm and wears S",
		sizeChart: "piyama",
		addedOn: "2026-12-05",
	},
	{
		sku: "LP-PJ-004",
		slug: "piyama-satin-hitam-piping",
		name: "Midnight Satin Piped Pajama Set",
		category: "piyama",
		collections: ["best-selling"],
		price: 219_000,
		sizes: PAJAMA_SIZES,
		colors: [{ name: "Midnight black", hex: "#1F1B24", family: "Black" }],
		images: [
			{ src: "piyama-hitam-1", alt: "Woman in a black satin pajama set with white piping, hand on hip", position: "50% 25%" },
			{ src: "piyama-hitam-2", alt: "Woman in the black satin pajama set sitting on a sofa with a glass of juice", position: "50% 35%" },
		],
		fabric: "Satin",
		short: "Black satin pajama set with contrast white piping",
		description: "Matte-back satin in deep black with crisp white piping on the collar, cuffs and pocket. A set that feels like a hotel stay.",
		features: ["Contrast piping", "Notch collar", "Cuffed sleeves", "Elastic waist trousers"],
		weight: 300,
		stock: 52,
		sold: 1_390,
		rating: 4.8,
		reviewCount: 227,
		model: "Model is 172 cm and wears M",
		sizeChart: "piyama",
	},
	{
		sku: "LP-PJ-005",
		slug: "piyama-satin-navy",
		name: "Navy Satin Pajama Set",
		category: "piyama",
		collections: [],
		price: 199_000,
		sizes: PAJAMA_SIZES,
		soldOut: ["S"],
		colors: [{ name: "Navy", hex: "#22305A", family: "Blue" }],
		images: [{ src: "piyama-navy", alt: "Woman in a navy satin pajama shirt with white piping drinking from a mug", position: "50% 30%" }],
		fabric: "Satin",
		short: "Navy satin pajama set with white piping",
		description: "Our piped satin set in navy, a colour that hides a long night well. Matte-back so it does not look shiny in daylight.",
		features: ["Contrast piping", "Notch collar", "Chest pocket", "Elastic waist trousers"],
		weight: 300,
		stock: 38,
		sold: 720,
		rating: 4.7,
		reviewCount: 104,
		model: "Model is 168 cm and wears M",
		sizeChart: "piyama",
	},
	{
		sku: "LP-PJ-006",
		slug: "piyama-satin-sage",
		name: "Sage Satin Pajama Set",
		category: "piyama",
		collections: [],
		price: 209_000,
		sizes: PAJAMA_SIZES,
		colors: [{ name: "Sage", hex: "#A3B39A", family: "Green" }],
		images: [{ src: "piyama-sage", alt: "Woman in a sage green satin pajama set sitting cross-legged on a bed", position: "50% 30%" }],
		fabric: "Satin",
		short: "Soft sage satin pajama set with a relaxed fit",
		description: "Sage satin with a relaxed, slightly oversized shirt and wide trousers. Calming on the eye at the end of the day.",
		features: ["Relaxed fit shirt", "Wide-leg trousers", "Shell buttons", "Elastic waist"],
		weight: 300,
		stock: 41,
		sold: 530,
		rating: 4.7,
		reviewCount: 79,
		model: "Model is 166 cm and wears M",
		sizeChart: "piyama",
	},
	{
		sku: "LP-PJ-007",
		slug: "piyama-satin-champagne",
		name: "Champagne Satin Pajama Set",
		category: "piyama",
		collections: ["last-chance"],
		price: 159_000,
		compareAt: 229_000,
		sizes: PAJAMA_SIZES,
		soldOut: ["S", "XXL"],
		colors: [{ name: "Champagne pink", hex: "#E6C9BE", family: "Pink" }],
		images: [{ src: "piyama-champagne", alt: "Woman in a champagne pink satin pajama set lounging on a grey sofa", position: "50% 30%" }],
		fabric: "Satin",
		short: "Champagne pink satin pajama set, last sizes",
		description: "A blush champagne satin set with a soft sheen. Only M, L and XL remain in this colour.",
		features: ["Notch collar", "Long sleeves", "Wide trousers", "Elastic waist"],
		weight: 300,
		stock: 7,
		sold: 980,
		rating: 4.6,
		reviewCount: 142,
		model: "Model is 169 cm and wears M",
		sizeChart: "piyama",
	},
	{
		sku: "LP-PJ-008",
		slug: "piyama-satin-dusty-rose",
		name: "Dusty Rose Satin Pajama Set",
		category: "piyama",
		collections: ["new"],
		price: 199_000,
		sizes: PAJAMA_SIZES,
		colors: [{ name: "Dusty rose", hex: "#D4A5A0", family: "Pink" }],
		images: [{ src: "piyama-rose", alt: "Woman in a dusty rose satin pajama set sitting on a white bed", position: "50% 30%" }],
		fabric: "Satin",
		short: "Dusty rose satin pajama set with a revere collar",
		description: "Dusty rose satin with an open revere collar and straight trousers, cut a little roomier through the hip.",
		features: ["Revere collar", "Long sleeves", "Straight trousers", "Elastic waist"],
		weight: 300,
		stock: 55,
		sold: 260,
		rating: 4.7,
		reviewCount: 38,
		model: "Model is 160 cm and wears S",
		sizeChart: "piyama",
		addedOn: "2026-12-08",
	},
	{
		sku: "LP-PJ-009",
		slug: "piyama-satin-mutiara",
		name: "Mutiara White Satin Pajama Set",
		category: "piyama",
		collections: [],
		price: 219_000,
		sizes: PAJAMA_SIZES,
		colors: [{ name: "Pearl white", hex: "#F2EEE6", family: "White" }],
		images: [{ src: "piyama-mutiara", alt: "Woman in a pearl white satin pajama set writing in a notebook on her bed", position: "50% 40%" }],
		fabric: "Satin",
		short: "Pearl white satin pajama set, a favourite for wedding mornings",
		description: "Pearl white satin, often ordered by the dozen for bridesmaids getting ready together. Lined at the chest so it is not see-through.",
		features: ["Lined chest", "Notch collar", "Long sleeves", "Elastic waist"],
		weight: 300,
		stock: 80,
		sold: 860,
		rating: 4.8,
		reviewCount: 119,
		model: "Model is 163 cm and wears S",
		sizeChart: "piyama",
	},
	{
		sku: "LP-PJ-010",
		slug: "set-santai-rib",
		name: "Rib Knit Lounge Set",
		category: "piyama",
		collections: ["new"],
		price: 189_000,
		sizes: ["M", "L", "XL"],
		colors: [
			{ name: "Terracotta", hex: "#B5654E", family: "Brown", image: 0 },
			{ name: "Cocoa", hex: "#6E5A4E", family: "Brown", image: 1 },
		],
		images: [
			{ src: "set-rib-terracotta", alt: "Woman in a terracotta rib knit lounge set sitting on a boucle chair in front of a clothes rail", position: "50% 30%" },
			{ src: "set-rib-cocoa", alt: "Woman in a cocoa rib knit lounge set sitting on a boucle chair in front of a clothes rail", position: "50% 30%" },
		],
		fabric: "Rib knit",
		short: "Stretchy rib knit henley and jogger set in two colours",
		description: "A stretchy rib knit henley with matching joggers. Smart enough to open the door to the courier, soft enough to sleep in.",
		features: ["Henley neckline with three buttons", "Ribbed cuffs", "Jogger trousers", "Four-way stretch"],
		weight: 380,
		stock: 47,
		sold: 340,
		rating: 4.7,
		reviewCount: 46,
		model: "Model is 170 cm and wears L",
		sizeChart: "piyama",
		addedOn: "2026-11-30",
	},
	{
		sku: "LP-PJ-011",
		slug: "piyama-satin-motif-kuning",
		name: "Golden Print Satin Pajama Set",
		category: "piyama",
		collections: ["last-chance"],
		price: 139_000,
		compareAt: 189_000,
		sizes: PAJAMA_SIZES,
		soldOut: ["XL", "XXL"],
		colors: [{ name: "Golden print", hex: "#C9A13B", family: "Print" }],
		images: [{ src: "piyama-batik", alt: "Woman in a golden printed satin pajama set sitting on a green chair", position: "50% 40%" }],
		fabric: "Satin",
		short: "Satin pajama set in a golden leaf print",
		description: "A cheerful golden leaf print on satin, from our Lebaran run. The last of the S, M and L sizes.",
		features: ["Printed satin", "Notch collar", "Long sleeves", "Elastic waist"],
		weight: 300,
		stock: 6,
		sold: 690,
		rating: 4.6,
		reviewCount: 88,
		model: "Model is 165 cm and wears M",
		sizeChart: "piyama",
	},
	{
		sku: "LP-PJ-012",
		slug: "piyama-pendek-katun-putih",
		name: "White Cotton Short Pajama Set",
		category: "piyama",
		collections: [],
		price: 129_000,
		sizes: PAJAMA_SIZES,
		colors: [{ name: "White", hex: "#F7F5F0", family: "White" }],
		images: [{ src: "piyama-pendek", alt: "Woman in a white short-sleeved cotton pajama set with a navy sleep mask sitting on a bed", position: "50% 30%" }],
		fabric: "Cotton",
		short: "Short-sleeved cotton pajama set with shorts",
		description: "Short sleeves and shorts in crisp white cotton with navy piping, for the hottest months in Bali.",
		features: ["Short sleeves", "Navy piping", "Elastic waist shorts", "Chest pocket"],
		weight: 240,
		stock: 73,
		sold: 950,
		rating: 4.7,
		reviewCount: 133,
		model: "Model is 158 cm and wears S",
		sizeChart: "piyama",
	},

	/* ---------- Nursing ---------- */
	{
		sku: "LP-BS-001",
		slug: "piyama-busui-champagne",
		name: "Champagne Satin Nursing Pajama Set",
		category: "busui",
		collections: ["best-selling"],
		price: 229_000,
		sizes: ["M", "L", "XL", "XXL"],
		colors: [{ name: "Champagne", hex: "#D9BFA6", family: "Neutral" }],
		images: [{ src: "busui-champagne", alt: "Pregnant woman in a champagne satin nursing pajama set checking her phone by a wooden sideboard", position: "50% 30%" }],
		fabric: "Satin",
		short: "Satin nursing pajama set with two hidden zips, bump friendly",
		description:
			"A satin pajama set built for the months either side of birth: two vertical zips hidden under the front yoke for feeding, a stretch panel in the trousers that sits under or over the bump, and buttons that are easy one-handed.",
		features: ["Two hidden nursing zips under the yoke", "Adjustable bump waistband", "Soft-tab zip pulls", "Wears from second trimester"],
		weight: 320,
		stock: 62,
		sold: 1_540,
		rating: 4.9,
		reviewCount: 287,
		model: "Model is 166 cm, 32 weeks pregnant, and wears L",
		sizeChart: "piyama",
		nursing: true,
	},
	{
		sku: "LP-BS-002",
		slug: "daster-busui-zip-putih",
		name: "White Shirt Nursing Daster",
		category: "busui",
		collections: [],
		price: 139_000,
		sizes: ["All size"],
		colors: [{ name: "Cloud white", hex: "#F3F1EC", family: "White" }],
		images: [{ src: "busui-putih", alt: "Pregnant woman in a loose white shirt-style nursing daster standing by a window", position: "50% 25%" }],
		fabric: "Cotton",
		short: "Shirt-style cotton nursing daster with hidden zips",
		description: "A crisp cotton shirt daster with a full button front plus two hidden zips for feeding, so you never have to unbutton in public.",
		features: ["All size: bust up to 124 cm, length 112 cm", "Two hidden zips behind the pleats", "Roll-up sleeves", "Deep pockets"],
		weight: 240,
		stock: 54,
		sold: 760,
		rating: 4.8,
		reviewCount: 98,
		model: "Model is 165 cm and wears all size",
		sizeChart: "allsize",
		nursing: true,
	},
	{
		sku: "LP-BS-003",
		slug: "daster-busui-hijau-daun",
		name: "Daun Green Nursing Daster",
		category: "busui",
		collections: ["new"],
		price: 149_000,
		sizes: ["All size"],
		colors: [{ name: "Leaf green", hex: "#3F8A55", family: "Green" }],
		images: [{ src: "busui-hijau", alt: "Pregnant woman in a long leaf green nursing daster outside a white cottage", position: "50% 35%" }],
		fabric: "Rayon",
		short: "Tiered rayon nursing daster in leaf green",
		description: "A tiered maxi daster in leaf green rayon, with hidden zips under the bodice gathers. Pretty enough for visiting relatives with the baby.",
		features: ["All size: bust up to 122 cm, length 136 cm", "Two hidden zips", "Tiered skirt", "Short puff sleeves"],
		weight: 260,
		stock: 39,
		sold: 300,
		rating: 4.8,
		reviewCount: 41,
		model: "Model is 167 cm and wears all size",
		sizeChart: "allsize",
		nursing: true,
		addedOn: "2026-12-03",
	},
	{
		sku: "LP-BS-004",
		slug: "daster-busui-renda",
		name: "Renda Lace Nursing Daster",
		category: "busui",
		collections: ["ibu-si-kecil", "best-selling"],
		price: 145_000,
		sizes: ["All size"],
		colors: [{ name: "Ivory lace", hex: "#EFE6DA", family: "White" }],
		images: [{ src: "busui-ruffle", alt: "Mother in an ivory lace nursing daster kneeling on a bed beside her baby", position: "50% 40%" }],
		fabric: "Cotton",
		short: "Ivory cotton nursing daster with lace yoke and hidden zips",
		description: "Soft cotton voile with an embroidered lace yoke that hides two zips. Part of the Ibu dan Si Kecil capsule, designed to match our baby romper.",
		features: ["All size: bust up to 118 cm, length 120 cm", "Lace yoke hides two zips", "Three-quarter sleeves", "Matches the Pastel Baby Romper"],
		weight: 220,
		stock: 66,
		sold: 1_080,
		rating: 4.9,
		reviewCount: 166,
		model: "Model is 160 cm and wears all size",
		sizeChart: "allsize",
		nursing: true,
	},
	{
		sku: "LP-BS-005",
		slug: "piyama-busui-katun-putih",
		name: "Cotton Nursing Pajama Set",
		category: "busui",
		collections: ["ibu-si-kecil"],
		price: 189_000,
		sizes: PAJAMA_SIZES,
		colors: [{ name: "Milk white", hex: "#F5F2EC", family: "White" }],
		images: [{ src: "busui-katun", alt: "Mother in a white cotton nursing pajama set playing with her baby on a bed", position: "50% 30%" }],
		fabric: "Cotton",
		short: "Cotton pajama set with nursing zips, from the mother-and-baby capsule",
		description: "Our cotton pajama set with two side zips at the chest and a longer shirt that covers the tummy while feeding. From the Ibu dan Si Kecil capsule.",
		features: ["Two hidden nursing zips", "Longer shirt hem", "Elastic waist trousers", "Breathable cotton poplin"],
		weight: 340,
		stock: 78,
		sold: 640,
		rating: 4.8,
		reviewCount: 92,
		model: "Model is 164 cm and wears M",
		sizeChart: "piyama",
		nursing: true,
	},

	/* ---------- Kulot and hot pants ---------- */
	{
		sku: "LP-BW-001",
		slug: "kulot-rayon-krem",
		name: "Cream Wide-Leg Rayon Kulot",
		category: "bawahan",
		collections: ["best-selling"],
		price: 89_000,
		sizes: BOTTOM_SIZES,
		colors: [{ name: "Cream", hex: "#E8DFCF", family: "Neutral" }],
		images: [{ src: "kulot-krem", alt: "Woman in cream wide-leg rayon kulot and a white blouse against a dark green wall", position: "50% 40%" }],
		fabric: "Rayon",
		short: "Wide-leg rayon kulot with a smocked elastic waist",
		description: "Floor-skimming kulot in heavy rayon with a fully smocked waist and front pleats. Wear with a daster top or a T-shirt.",
		features: ["Smocked elastic waist", "Front pleats", "Side pockets", "Length 98 cm"],
		weight: 220,
		stock: 110,
		sold: 2_020,
		rating: 4.8,
		reviewCount: 356,
		model: "Model is 170 cm and wears M",
		sizeChart: "bawahan",
	},
	{
		sku: "LP-BW-002",
		slug: "kulot-linen-cokelat",
		name: "Mocha Paperbag Linen Kulot",
		category: "bawahan",
		collections: [],
		price: 99_000,
		sizes: BOTTOM_SIZES,
		soldOut: ["XL"],
		colors: [{ name: "Mocha", hex: "#9C7A5B", family: "Brown" }],
		images: [{ src: "kulot-cokelat", alt: "Woman in mocha paperbag-waist linen kulot taking a photo with a film camera", position: "50% 40%" }],
		fabric: "Linen blend",
		short: "Paperbag-waist kulot in a mocha linen blend",
		description: "A linen blend kulot with a gathered paperbag waist and a self-fabric belt. Holds a crease, breathes like linen.",
		features: ["Paperbag waist with belt", "Elastic back", "Side pockets", "Length 96 cm"],
		weight: 240,
		stock: 48,
		sold: 610,
		rating: 4.6,
		reviewCount: 74,
		model: "Model is 166 cm and wears S",
		sizeChart: "bawahan",
	},
	{
		sku: "LP-BW-003",
		slug: "celana-rumah-garis",
		name: "Striped Lounge Trousers",
		category: "bawahan",
		collections: ["last-chance"],
		price: 55_000,
		compareAt: 79_000,
		sizes: BOTTOM_SIZES,
		colors: [{ name: "Olive stripe", hex: "#8C8059", family: "Print" }],
		images: [{ src: "celana-garis", alt: "Woman in olive striped lounge trousers and a white T-shirt in a bright room", position: "50% 55%" }],
		fabric: "Cotton",
		short: "Relaxed striped cotton trousers for the house",
		description: "Straight cotton trousers in a yarn-dyed olive stripe, with a drawstring waist. The last run of this stripe.",
		features: ["Drawstring waist", "Straight leg", "Side pockets", "Yarn-dyed stripe"],
		weight: 230,
		stock: 12,
		sold: 820,
		rating: 4.5,
		reviewCount: 96,
		model: "Model is 162 cm and wears M",
		sizeChart: "bawahan",
	},
	{
		sku: "LP-BW-004",
		slug: "set-hot-pants-garis",
		name: "Striped Cami and Hot Pants Set",
		category: "bawahan",
		collections: [],
		price: 99_000,
		sizes: ["S", "M", "L"],
		colors: [{ name: "Blue stripe", hex: "#7D95B8", family: "Blue" }],
		images: [{ src: "hotpants-garis", alt: "Back view of a woman in a blue striped cami and matching hot pants", position: "50% 40%" }],
		fabric: "Cotton",
		short: "Blue striped cotton cami with matching hot pants",
		description: "A cross-back cami with matching elasticated hot pants in a crisp blue stripe. Sleep set or a hot afternoon set.",
		features: ["Cross-back straps", "Elastic waist hot pants", "Inseam 8 cm", "Cotton seersucker"],
		weight: 150,
		stock: 57,
		sold: 470,
		rating: 4.6,
		reviewCount: 63,
		model: "Model is 165 cm and wears S",
		sizeChart: "bawahan",
	},
	{
		sku: "LP-BW-005",
		slug: "set-hot-pants-satin-mauve",
		name: "Mauve Satin Cami and Hot Pants Set",
		category: "bawahan",
		collections: ["best-selling"],
		price: 119_000,
		sizes: ["S", "M", "L"],
		colors: [{ name: "Mauve", hex: "#B07A9A", family: "Pink" }],
		images: [{ src: "hotpants-satin", alt: "Woman in a mauve satin cami and hot pants set with her arms folded", position: "50% 35%" }],
		fabric: "Satin",
		short: "Satin cami and hot pants in mauve",
		description: "A satin cami with adjustable straps and soft hot pants with a covered elastic waist. A favourite for gifting in our lavender box.",
		features: ["Adjustable straps", "Covered elastic waist", "Inseam 9 cm", "Comes in a gift box"],
		weight: 140,
		stock: 68,
		sold: 1_210,
		rating: 4.7,
		reviewCount: 188,
		model: "Model is 168 cm and wears S",
		sizeChart: "bawahan",
	},
	{
		sku: "LP-BW-006",
		slug: "hot-pants-knit-gading",
		name: "Ivory Knit Hot Pants",
		category: "bawahan",
		collections: [],
		price: 59_000,
		sizes: BOTTOM_SIZES,
		colors: [{ name: "Ivory", hex: "#EEE7DA", family: "White" }],
		images: [{ src: "hotpants-knit", alt: "Woman in ivory knit hot pants and a cream sweatshirt against a white wall", position: "50% 55%" }],
		fabric: "Cotton jersey",
		short: "Soft cotton jersey hot pants with a fold-over waist",
		description: "Cotton jersey hot pants with a fold-over waistband and a relaxed leg. Pairs with every pajama top we make.",
		features: ["Fold-over waistband", "Relaxed leg", "Inseam 10 cm", "Brushed inside"],
		weight: 120,
		stock: 90,
		sold: 1_030,
		rating: 4.6,
		reviewCount: 142,
		model: "Model is 160 cm and wears S",
		sizeChart: "bawahan",
	},

	/* ---------- Baby and matching sets ---------- */
	{
		sku: "LP-BY-001",
		slug: "romper-bayi-pastel",
		name: "Pastel Baby Romper Set",
		category: "bayi",
		collections: ["ibu-si-kecil", "new"],
		price: 79_000,
		sizes: ["0 to 3 months", "3 to 6 months", "6 to 12 months", "12 to 18 months"],
		soldOut: ["12 to 18 months"],
		colors: [{ name: "Pastel mix", hex: "#E9D6E4", family: "Pink" }],
		images: [{ src: "romper-bayi", alt: "Pastel baby rompers and jackets hanging on pink hangers", position: "50% 40%" }],
		fabric: "Cotton jersey",
		short: "Set of two cotton baby rompers with press studs",
		description: "Two soft cotton rompers in lavender and blush with press studs along the legs, sewn with flat seams. Designed to match the Renda Lace Nursing Daster.",
		features: ["Set of two rompers", "Press studs along the legs", "Flat seams, no scratchy labels", "Matches the Renda Lace Nursing Daster"],
		weight: 160,
		stock: 84,
		sold: 520,
		rating: 4.9,
		reviewCount: 77,
		sizeChart: "bayi",
		addedOn: "2026-12-02",
	},
	{
		sku: "LP-BY-002",
		slug: "piyama-couple-ibu-anak",
		name: "Mother and Child Pajama Pair",
		category: "bayi",
		collections: ["ibu-si-kecil", "best-selling"],
		price: 249_000,
		sizes: ["Mother M, child 2", "Mother L, child 4", "Mother XL, child 6"],
		colors: [{ name: "Blush and print", hex: "#E7C3BC", family: "Pink" }],
		images: [{ src: "couple-ibu-anak", alt: "Mother and daughter reading together on a bed in matching soft pajamas", position: "50% 45%" }],
		fabric: "Cotton jersey",
		short: "Matching mother and child pajama pair in soft jersey",
		description: "A blush jersey set for Ibu and a printed set for the child, sold together. Choose the pairing; we can swap child sizes on WhatsApp.",
		features: ["Two sets in one box", "Soft cotton jersey", "Elastic waists", "Child sizes 2 to 6 years"],
		weight: 520,
		stock: 35,
		sold: 880,
		rating: 4.9,
		reviewCount: 124,
		sizeChart: "couple",
	},
];

function materialsFor(fabric: Fabric): string[] {
	switch (fabric) {
		case "Rayon":
			return ["100% rayon viscose, 120 g per square metre, printed in Laweyan, Solo", "Sewn in our partner workshops in Solo"];
		case "Cotton":
			return ["100% cotton poplin or voile, pre-washed so it does not shrink", "Sewn in our partner workshops in Solo"];
		case "Satin":
			return ["Matte-back polyester satin, 95% polyester and 5% spandex", "Sewn in our partner workshops in Solo"];
		case "Linen blend":
			return ["55% linen and 45% rayon", "Sewn in our partner workshops in Solo"];
		case "Rib knit":
			return ["92% cotton and 8% spandex rib knit", "Knitted in Bandung, sewn in Solo"];
		case "Cotton jersey":
			return ["100% combed cotton jersey 30s", "Sewn in our partner workshops in Solo"];
	}
}

function careFor(fabric: Fabric): string[] {
	if (fabric === "Satin") return CARE_SATIN;
	if (fabric === "Rib knit" || fabric === "Cotton jersey") return CARE_KNIT;
	if (fabric === "Cotton") return CARE_COTTON;
	return CARE_RAYON;
}

export const PRODUCTS: Product[] = BASE.map((base, index) => ({
	...base,
	collections: base.collections ?? [],
	soldOut: base.soldOut ?? [],
	nursing: base.nursing ?? false,
	addedOn: base.addedOn ?? "2026-09-01",
	materials: base.materials ?? materialsFor(base.fabric),
	care: base.care ?? careFor(base.fabric),
	reviews: pickReviews(base.category, index, base.sizes, base.colors),
}));

export const productBySlug = (slug: string) => PRODUCTS.find((product) => product.slug === slug);
export const productPath = (product: Pick<Product, "slug">) => `/products/${product.slug}/`;
export const inCollection = (id: CollectionId) => PRODUCTS.filter((product) => product.collections.includes(id));
export const inCategory = (id: CategoryId) => PRODUCTS.filter((product) => product.category === id);

/** Low stock below this count shows a badge on cards. */
export const LOW_STOCK = 15;

export const COLLECTIONS: Record<CollectionId, { label: string; path: string }> = {
	"best-selling": { label: "Best Selling", path: "/best-selling/" },
	"last-chance": { label: "Last Chance To Buy", path: "/last-chance/" },
	"ibu-si-kecil": { label: "Ibu dan Si Kecil capsule", path: "/collaboration/ibu-si-kecil/" },
	new: { label: "New in", path: "/shop/?sort=newest" },
};

/** The Last Chance markdown ends at this moment (Bali time). */
export const LAST_CHANCE_ENDS = "2026-12-21T23:59:00+08:00";

export const FABRICS: Fabric[] = ["Rayon", "Cotton", "Satin", "Linen blend", "Rib knit", "Cotton jersey"];
export const COLOR_FAMILIES: { family: ColorFamily; hex: string }[] = [
	{ family: "Lavender", hex: "#A893D1" },
	{ family: "Pink", hex: "#E3B5B0" },
	{ family: "Blue", hex: "#8EA6C8" },
	{ family: "Green", hex: "#8FB08F" },
	{ family: "Neutral", hex: "#D6C3A8" },
	{ family: "White", hex: "#F5F2EC" },
	{ family: "Black", hex: "#1F1B24" },
	{ family: "Brown", hex: "#8A5E48" },
	{ family: "Print", hex: "conic-gradient(#C9A13B 0 25%, #7A8A5C 0 50%, #E9C9C3 0 75%, #8A5A3B 0)" },
];
export const PRICE_BANDS = [
	{ id: "0-100", label: "Under Rp 100.000", min: 0, max: 99_999 },
	{ id: "100-170", label: "Rp 100.000 to Rp 170.000", min: 100_000, max: 170_000 },
	{ id: "170-250", label: "Rp 170.000 and up", min: 170_001, max: Number.POSITIVE_INFINITY },
];

export const SIZE_FILTERS = ["S", "M", "L", "XL", "XXL", "All size"] as const;

/** The filter sizes a product can be bought in now: "S to M" counts as S and M, sold-out sizes drop out. */
export function sizeFilterTokens(product: Product): string[] {
	const tokens = new Set<string>();
	for (const size of product.sizes) {
		if (product.soldOut.includes(size)) continue;
		if (size === "All size") tokens.add(size);
		for (const match of size.matchAll(/\b(XXL|XL|S|M|L)\b/g)) tokens.add(match[1]);
		const range = size.match(/^(S|M|L) to (M|L|XL)$/);
		if (range) {
			const order = ["S", "M", "L", "XL"];
			for (const value of order.slice(order.indexOf(range[1]), order.indexOf(range[2]) + 1)) tokens.add(value);
		}
	}
	return [...tokens];
}
