/** The GERAK catalogue. Every product, price, stock level and review is fictional. */

export type CategoryId =
	| "training-pants"
	| "joggers"
	| "running-shorts"
	| "track-jackets"
	| "windbreakers"
	| "graphic-tees"
	| "jerseys"
	| "accessories";

export interface Category {
	id: CategoryId;
	label: string;
	/** Short line for cards, category pages and llms.txt. */
	blurb: string;
	/** Answer-first intro shown at the top of the category page. */
	intro: string;
}

export const CATEGORIES: Category[] = [
	{
		id: "training-pants",
		label: "Training Pants",
		blurb: "The celana training we started with: babyterry and lotto knit, cuffed or straight",
		intro:
			"Training pants from Rp 99.000 to Rp 159.000, cut and sewn in our Tasikmalaya workshop in sizes S to XXXL. Babyterry cotton for everyday wear, lotto knit for the field, all with a drawcord waist and zip pockets.",
	},
	{
		id: "joggers",
		label: "Joggers",
		blurb: "Fleece and cargo joggers with ribbed cuffs for training days and rest days",
		intro:
			"Joggers from Rp 135.000 to Rp 399.000 for a value pack of three. Brushed fleece for cool mornings and evenings, cargo cotton for the street, sizes S to XXXL.",
	},
	{
		id: "running-shorts",
		label: "Running Shorts",
		blurb: "5 and 7 inch running shorts with liners, phone pockets and split hems",
		intro:
			"Running shorts from Rp 79.000 to Rp 109.000 in quick-dry polyester, with a 5 or 7 inch inseam, an inner brief or a phone pocket. Sizes S to XXXL.",
	},
	{
		id: "track-jackets",
		label: "Track Jackets",
		blurb: "Full-zip track tops in tricot and lotto knit, made to match our pants",
		intro:
			"Track jackets from Rp 199.000 to Rp 299.000 in tricot and lotto knit with a stand collar and full zip. Each one matches a pair of our training pants.",
	},
	{
		id: "windbreakers",
		label: "Windbreakers",
		blurb: "Water-repellent taslan shells that pack into their own pocket",
		intro:
			"Windbreakers from Rp 179.000 to Rp 289.000 in water-repellent taslan, light enough for a run in drizzle and folding into their own pocket.",
	},
	{
		id: "graphic-tees",
		label: "Graphic Tees",
		blurb: "Combed cotton 24s and 20s tees, screen printed in-house",
		intro:
			"Graphic tees from Rp 85.000 to Rp 129.000 in combed cotton 24s and heavyweight 20s, screen printed by hand in our Tasikmalaya print room.",
	},
	{
		id: "jerseys",
		label: "Jerseys",
		blurb: "Benzema and dry-fit jerseys, singlets and bibs, with name and number print",
		intro:
			"Jerseys and singlets from Rp 89.000 to Rp 159.000 in benzema and dry-fit knit. Football jerseys take a name and number print for Rp 15.000; teams of 12 or more order through the wholesale form.",
	},
	{
		id: "accessories",
		label: "Accessories",
		blurb: "Caps, bucket hats and gym sacks to finish the kit",
		intro: "Caps, bucket hats and gym sacks from Rp 49.000 to Rp 79.000, one size with adjustable straps.",
	},
];

export const CATEGORY_LABEL: Record<CategoryId, string> = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.label])) as Record<
	CategoryId,
	string
>;

/** Colour names with the swatch hex shown in filters and on product pages. */
export const COLORS = {
	Black: "#161616",
	White: "#F4F3EE",
	"Grey melange": "#A3A39E",
	Sand: "#D9C8A9",
	Teal: "#2AA3B8",
	Lime: "#C6F03A",
	Mint: "#BFE6C3",
	Cream: "#EFE5D0",
	Cocoa: "#5B3A2E",
	Cobalt: "#1F3FD1",
	Navy: "#1D2540",
	Red: "#C8302A",
	Olive: "#5A6149",
	Forest: "#1F3A2E",
	Stone: "#D5D0C4",
	Yellow: "#F2C230",
	Denim: "#5C7391",
	Multicolour: "#E07A5F",
} as const;

export type ColorName = keyof typeof COLORS;

export const TOP_SIZES = ["S", "M", "L", "XL", "XXL", "XXXL"];
export const ONE_SIZE = ["One size"];

export interface ProductImage {
	src: string;
	alt: string;
	/** CSS object-position for the 4:5 crop. */
	position?: string;
	/** A close crop of the same photo, to show fabric, print and trims. */
	detail?: boolean;
}

export interface Variant {
	id: string;
	color: ColorName;
	/** Indices into the product's images: the first is the variant's lead photo. */
	images: number[];
	/** Pieces in stock per size; zero means sold out. */
	stock: Record<string, number>;
}

export interface Review {
	author: string;
	city: string;
	rating: number;
	title: string;
	body: string;
	date: string;
	size: string;
	fit: "Runs small" | "True to size" | "Runs large";
}

export interface Product {
	sku: string;
	slug: string;
	name: string;
	category: CategoryId;
	price: number;
	/** The price before a sale; present only on discounted pieces. */
	compareAt?: number;
	sizes: string[];
	variants: Variant[];
	isNew: boolean;
	featured: number;
	added: string;
	fabric: string;
	fit: string;
	/** Shipping weight in grams, shown on the product page and used for the label. */
	weight: number;
	short: string;
	description: string;
	details: string[];
	care: string[];
	images: ProductImage[];
	rating: number;
	reviewCount: number;
	reviews: Review[];
	pairs: string[];
	/** Takes a name and number print at checkout. */
	customPrint?: boolean;
	/** A pack of several pieces sold as one item. */
	pack?: string;
}

/** Builds a lead photo plus close crops of the same frame for products with one photograph. */
function shots(src: string, alt: string, position: string, details: [string, string][] = []): ProductImage[] {
	return [{ src, alt, position }, ...details.map(([pos, detailAlt]) => ({ src, alt: detailAlt, position: pos, detail: true }))];
}

const stock = (values: number[], sizes = TOP_SIZES): Record<string, number> =>
	Object.fromEntries(sizes.map((size, index) => [size, values[index] ?? 0]));

const KNIT_CARE = [
	"Machine wash cold, inside out, with similar colours",
	"Dry in the shade; direct sun fades the dye over time",
	"Iron on low, never over the print",
	"Do not bleach or tumble dry",
];

const FLEECE_CARE = [
	"Machine wash cold, inside out, on a gentle cycle",
	"Dry flat or on a hanger in the shade to keep the fleece soft",
	"Do not iron the brushed inside",
	"Do not bleach or tumble dry",
];

const TASLAN_CARE = [
	"Hand wash or machine wash cold on a gentle cycle",
	"Hang to dry; the shell dries in about an hour",
	"Do not iron, dry clean or use fabric softener, which removes the water repellency",
];

const PRINT_CARE = [
	"Machine wash cold, inside out",
	"Dry in the shade",
	"Iron on the reverse; never iron directly on the print",
	"Do not bleach or tumble dry",
];

const CAP_CARE = ["Spot clean with a damp cloth and mild soap", "Air dry on a rounded shape so the crown keeps its form", "Do not machine wash"];

/* Review pools: each product shows three, picked from its category pool. */
const POOL: Record<CategoryId, Review[]> = {
	"training-pants": [
		{ author: "Rizky Pratama", city: "Bandung", rating: 5, title: "Third pair now", body: "Wore the first pair to futsal twice a week for a year and the knees still have not gone shiny. The zip pocket holds my phone without it bouncing.", date: "2026-11-18", size: "L", fit: "True to size" },
		{ author: "Siti Nurhaliza", city: "Tasikmalaya", rating: 5, title: "Fits like the chart says", body: "I measured my waist with the size guide and ordered M. The drawcord is long enough to tie properly and the cuffs are not too tight.", date: "2026-10-30", size: "M", fit: "True to size" },
		{ author: "Andi Wijaya", city: "Surabaya", rating: 4, title: "Good, a little long", body: "Comfortable and the fabric is thicker than I expected for the price. Slightly long for me at 168 cm, so I wear them scrunched at the cuff.", date: "2026-09-12", size: "M", fit: "Runs large" },
		{ author: "Dewi Lestari", city: "Jakarta", rating: 5, title: "Arrived in two days", body: "Ordered on Monday, the courier came on Wednesday. Colour matches the photos and nothing shrank after three washes.", date: "2026-11-02", size: "S", fit: "True to size" },
	],
	joggers: [
		{ author: "Fajar Nugroho", city: "Yogyakarta", rating: 5, title: "Soft inside, neat outside", body: "The brushed fleece is warm for early morning walks at Malioboro and still looks tidy enough for campus.", date: "2026-11-21", size: "L", fit: "True to size" },
		{ author: "Nabila Putri", city: "Bekasi", rating: 5, title: "Worth the pack", body: "Bought the pack for me and my two brothers. Same quality across all three colours, no loose threads.", date: "2026-10-08", size: "M", fit: "True to size" },
		{ author: "Yoga Saputra", city: "Semarang", rating: 4, title: "Cuffs run snug", body: "Really like the weight of the fabric. The ankle cuffs are snug on me, so size up if you have big calves.", date: "2026-09-25", size: "XL", fit: "Runs small" },
		{ author: "Maya Kurniawati", city: "Garut", rating: 5, title: "My weekend uniform", body: "I live in these on Saturdays. Pockets are deep and the waistband does not roll down.", date: "2026-12-01", size: "S", fit: "True to size" },
	],
	"running-shorts": [
		{ author: "Bagus Hermawan", city: "Jakarta", rating: 5, title: "Ran a half in these", body: "No chafing over 21 km in humid weather. The liner is soft and the back pocket fits a gel.", date: "2026-11-10", size: "M", fit: "True to size" },
		{ author: "Intan Permata", city: "Bandung", rating: 5, title: "Light and quick to dry", body: "Washed at night, dry by morning. The waistband sits flat under a singlet.", date: "2026-10-19", size: "S", fit: "True to size" },
		{ author: "Hendra Gunawan", city: "Medan", rating: 4, title: "Shorter than I thought", body: "Comfortable and well made. The 5 inch is short, I will try the 7 inch next time.", date: "2026-09-03", size: "L", fit: "True to size" },
		{ author: "Rahma Aulia", city: "Tasikmalaya", rating: 5, title: "Run club favourite", body: "Half of our Sunday group wears these now. Good value next to the big brands.", date: "2026-11-29", size: "M", fit: "True to size" },
	],
	"track-jackets": [
		{ author: "Arif Setiawan", city: "Cirebon", rating: 5, title: "Matches the pants exactly", body: "Ordered with the Harian pants and the colours line up perfectly. The zip is smooth and does not catch.", date: "2026-11-14", size: "L", fit: "True to size" },
		{ author: "Putri Ramadhani", city: "Jakarta", rating: 5, title: "Retro without trying", body: "Gets compliments every time. The collar stands up nicely and the cuffs keep their shape.", date: "2026-10-22", size: "M", fit: "True to size" },
		{ author: "Dimas Prakoso", city: "Malang", rating: 4, title: "Roomy fit", body: "Boxy cut, which I like for layering over a tee. Go down a size if you want it trim.", date: "2026-09-17", size: "XL", fit: "Runs large" },
		{ author: "Lina Marlina", city: "Ciamis", rating: 5, title: "Solid stitching", body: "You can tell it is sewn properly. Double stitching at the shoulders and hem.", date: "2026-12-03", size: "S", fit: "True to size" },
	],
	windbreakers: [
		{ author: "Teguh Santoso", city: "Bogor", rating: 5, title: "Rain city approved", body: "Bogor drizzle beads right off. Packs into the chest pocket and lives in my bag.", date: "2026-11-26", size: "L", fit: "True to size" },
		{ author: "Anisa Rahmawati", city: "Bandung", rating: 5, title: "Perfect for motor rides", body: "Blocks the wind on my commute and does not flap. The hood has a toggle so it stays put.", date: "2026-10-11", size: "M", fit: "True to size" },
		{ author: "Rudi Hartono", city: "Denpasar", rating: 4, title: "Light, a bit noisy", body: "Very light and the colour is bright. The taslan rustles a little when you run, which is normal for this fabric.", date: "2026-09-08", size: "XL", fit: "True to size" },
		{ author: "Wulan Sari", city: "Tasikmalaya", rating: 5, title: "Big enough for layers", body: "Fits over a hoodie. The cuffs have elastic so no wind gets up the sleeves.", date: "2026-11-05", size: "M", fit: "Runs large" },
	],
	"graphic-tees": [
		{ author: "Galih Ramadhan", city: "Jakarta", rating: 5, title: "Print still crisp", body: "Ten washes in and the print has not cracked. The cotton feels heavier than most local brands.", date: "2026-11-23", size: "L", fit: "True to size" },
		{ author: "Citra Ayu", city: "Surabaya", rating: 5, title: "Oversized the right way", body: "Drops at the shoulder without looking sloppy. Sleeves hit just above the elbow.", date: "2026-10-15", size: "M", fit: "Runs large" },
		{ author: "Eko Susilo", city: "Solo", rating: 4, title: "Nice collar", body: "The rib collar stays flat. Slight shrink in length after the first wash, so I am glad I sized up.", date: "2026-09-20", size: "XL", fit: "Runs small" },
		{ author: "Sarah Amelia", city: "Tasikmalaya", rating: 5, title: "Gift for my brother", body: "Bought two for his birthday. Wrapped neatly and arrived the next day in Tasik.", date: "2026-12-02", size: "L", fit: "True to size" },
	],
	jerseys: [
		{ author: "Ilham Maulana", city: "Tasikmalaya", rating: 5, title: "Ordered for our futsal team", body: "Fifteen jerseys with names and numbers, all spelled right and ready in nine days. Benzema fabric breathes well indoors.", date: "2026-11-27", size: "L", fit: "True to size" },
		{ author: "Ayu Wandira", city: "Jakarta", rating: 5, title: "Light enough for a 10K", body: "Does not cling when soaked. The mesh panels under the arms really help.", date: "2026-10-26", size: "S", fit: "True to size" },
		{ author: "Bayu Firmansyah", city: "Palembang", rating: 4, title: "Good colours", body: "Sublimation print is sharp and will not fade. Neck is a bit wide for me.", date: "2026-09-14", size: "M", fit: "Runs large" },
		{ author: "Novi Handayani", city: "Bandung", rating: 5, title: "Name print looks pro", body: "Added my name and number 7. The print is flexible and does not feel like a sticker.", date: "2026-11-09", size: "M", fit: "True to size" },
	],
	accessories: [
		{ author: "Reza Mahendra", city: "Jakarta", rating: 5, title: "Fits a big head", body: "Adjustable strap goes wide enough for me, which is rare. Stitching on the brim is neat.", date: "2026-11-16", size: "One size", fit: "True to size" },
		{ author: "Tari Oktaviani", city: "Yogyakarta", rating: 5, title: "Takes everything", body: "Shoes, towel and a bottle fit with room left. The cords do not dig into my shoulders.", date: "2026-10-04", size: "One size", fit: "True to size" },
		{ author: "Joko Purnomo", city: "Tasikmalaya", rating: 4, title: "Simple and solid", body: "Exactly what I wanted for Sunday runs. I wish there were more colours.", date: "2026-09-29", size: "One size", fit: "True to size" },
		{ author: "Melati Safitri", city: "Depok", rating: 5, title: "Keeps the sun off", body: "Wore it to a whole day tournament and it held its shape. Washed by hand, looks new.", date: "2026-11-30", size: "One size", fit: "True to size" },
	],
};

let reviewSeed = 0;
/** Three reviews from the category pool, rotating so neighbouring products differ. */
function reviewsFor(category: CategoryId): Review[] {
	const pool = POOL[category];
	const start = reviewSeed % pool.length;
	reviewSeed += 1;
	return [0, 1, 2].map((offset) => pool[(start + offset) % pool.length]);
}

type Draft = Omit<Product, "reviews">;

const DRAFTS: Draft[] = [
	/* ---------- Training pants ---------- */
	{
		sku: "GR-TP-001",
		slug: "harian-training-pants",
		name: "Harian Training Pants",
		category: "training-pants",
		price: 99_000,
		compareAt: 129_000,
		sizes: TOP_SIZES,
		variants: [
			{ id: "grey", color: "Grey melange", images: [0, 1], stock: stock([14, 22, 3, 18, 9, 0]) },
			{ id: "sand", color: "Sand", images: [2, 3], stock: stock([6, 12, 15, 8, 2, 4]) },
			{ id: "teal", color: "Teal", images: [4, 5], stock: stock([0, 7, 11, 5, 3, 1]) },
		],
		isNew: false,
		featured: 1,
		added: "2026-03-02",
		fabric: "Babyterry cotton, 280 gsm",
		fit: "Regular through the hip, tapered to a ribbed cuff",
		weight: 380,
		short: "Our best-selling babyterry training pants with a ribbed cuff and zip pocket",
		description:
			"The pants that started GERAK. Harian means daily, and these are built for it: a 280 gsm babyterry cotton that is soft on the inside and smooth on the outside, a wide elastic waist with a flat drawcord, two side pockets and a zip pocket on the right leg for your phone or motor keys. Cut regular through the hip and tapered to a ribbed cuff, so they work for warm-ups, futsal, campus and the commute.",
		details: [
			"Wide elastic waistband with a flat drawcord",
			"Two side pockets and one zip pocket on the right leg",
			"Ribbed ankle cuffs that keep their grip after washing",
			"Woven GERAK label at the back waist",
			"Inseam 72 cm in size M",
		],
		care: KNIT_CARE,
		images: [
			{ src: "tp-grey", alt: "Grey melange Harian training pants with a drawcord waist and ribbed cuffs, worn with white trainers", position: "50% 40%" },
			{ src: "tp-grey", alt: "Close view of the grey melange babyterry fabric and side pocket", position: "40% 30%", detail: true },
			{ src: "tp-sand", alt: "Sand Harian training pants with a drawcord waist and ribbed cuffs, worn with black trainers", position: "50% 40%" },
			{ src: "tp-sand", alt: "Close view of the sand babyterry fabric at the knee", position: "50% 55%", detail: true },
			{ src: "tp-teal", alt: "Teal Harian training pants with a drawcord waist and ribbed cuffs on a white background", position: "50% 40%" },
			{ src: "tp-teal", alt: "Close view of the teal drawcord waist", position: "50% 8%", detail: true },
		],
		rating: 4.8,
		reviewCount: 1248,
		pairs: ["stadion-track-jacket", "polos-heavyweight-tee", "trucker-mesh-cap"],
	},
	{
		sku: "GR-TP-002",
		slug: "sinyal-training-pants-lime",
		name: "Sinyal Training Pants, Lime",
		category: "training-pants",
		price: 139_000,
		sizes: TOP_SIZES,
		variants: [{ id: "lime", color: "Lime", images: [0, 1, 2], stock: stock([4, 9, 12, 7, 2, 0]) }],
		isNew: true,
		featured: 4,
		added: "2026-11-20",
		fabric: "Babyterry cotton, 280 gsm",
		fit: "Relaxed, straight to a soft cuff",
		weight: 390,
		short: "Signal lime babyterry pants you can see from the other end of the track",
		description:
			"Sinyal is our loudest pair: signal lime babyterry that you can spot across a field at dawn. Same comfortable 280 gsm cotton as the Harian, cut a little more relaxed with a straight leg and a soft cuff. Pair it with the matching trainers you already own, or calm it down with black.",
		details: ["Relaxed straight leg", "Elastic waist with drawcord", "Two side pockets", "Soft rib cuff", "Inseam 74 cm in size M"],
		care: KNIT_CARE,
		images: shots("tp-lime", "Lime Sinyal training pants worn with neon trainers against a pale wall", "50% 50%", [
			["50% 20%", "Close view of the lime babyterry fabric at the hip"],
			["50% 85%", "Close view of the soft rib cuff above the trainers"],
		]),
		rating: 4.7,
		reviewCount: 214,
		pairs: ["polos-heavyweight-tee", "kabut-packable-windbreaker", "bucket-hat-black"],
	},
	{
		sku: "GR-TP-003",
		slug: "malam-wide-training-pants",
		name: "Malam Wide Training Pants",
		category: "training-pants",
		price: 159_000,
		sizes: TOP_SIZES,
		variants: [{ id: "black", color: "Black", images: [0, 1, 2], stock: stock([5, 11, 14, 9, 6, 3]) }],
		isNew: false,
		featured: 7,
		added: "2026-06-14",
		fabric: "Lotto knit polyester, 220 gsm",
		fit: "Wide leg with an open hem",
		weight: 360,
		short: "Wide-leg lotto knit pants with an open hem and a clean, matte black finish",
		description:
			"Malam, night, is our wide-leg training pant in matte black lotto knit. The knit has a fine honeycomb texture that breathes, the leg falls straight and wide to an open hem, and it does not pick up lint like cotton does. A favourite with dance crews and anyone who wants training pants that look dressed.",
		details: ["Wide straight leg, open hem", "Elastic waist with internal drawcord", "Deep side pockets", "Honeycomb lotto texture", "Inseam 76 cm in size M"],
		care: KNIT_CARE,
		images: shots("tp-black", "Black Malam wide training pants worn with white trainers against a white wall", "50% 50%", [
			["30% 30%", "Close view of the hand in the deep side pocket"],
			["50% 90%", "Close view of the open hem over white trainers"],
		]),
		rating: 4.6,
		reviewCount: 387,
		pairs: ["tenang-graphic-tee", "stadion-track-jacket", "dad-cap-forest"],
	},
	{
		sku: "GR-TP-004",
		slug: "kargo-utility-jogger",
		name: "Kargo Utility Jogger",
		category: "joggers",
		price: 189_000,
		sizes: TOP_SIZES,
		variants: [{ id: "white", color: "White", images: [0, 1, 2], stock: stock([3, 8, 10, 6, 2, 0]) }],
		isNew: true,
		featured: 5,
		added: "2026-11-28",
		fabric: "Cotton twill, 240 gsm",
		fit: "Relaxed with a tapered cuff",
		weight: 450,
		short: "Off-white cotton twill joggers with bellows cargo pockets",
		description:
			"The Kargo brings work-wear pockets to a jogger. Off-white cotton twill with two bellows cargo pockets on the thighs, two side pockets and a back pocket, finished with an elastic waist and gathered cuffs. It is sturdier than knit and dresses up better, so it earns its place on weekends away from the field.",
		details: ["Two bellows cargo pockets with flaps", "Two side pockets and one back pocket", "Elastic waist with drawcord", "Gathered elastic cuffs", "Inseam 72 cm in size M"],
		care: ["Machine wash cold with whites", "Dry in the shade", "Iron on medium", "Do not bleach"],
		images: shots("jg-cargo", "Off-white Kargo utility joggers with cargo pockets, worn with black trainers", "50% 45%", [
			["70% 40%", "Close view of the bellows cargo pocket and flap"],
			["50% 85%", "Close view of the gathered cuff"],
		]),
		rating: 4.7,
		reviewCount: 96,
		pairs: ["rimba-graphic-tee", "trucker-mesh-cap", "gym-sack-denim"],
	},

	/* ---------- Joggers ---------- */
	{
		sku: "GR-JG-001",
		slug: "santai-fleece-jogger",
		name: "Santai Fleece Jogger",
		category: "joggers",
		price: 135_000,
		compareAt: 169_000,
		sizes: TOP_SIZES,
		variants: [
			{ id: "mint", color: "Mint", images: [0, 1, 3], stock: stock([6, 14, 9, 4, 3, 0]) },
			{ id: "cream", color: "Cream", images: [2, 3], stock: stock([2, 5, 0, 3, 1, 0]) },
		],
		isNew: false,
		featured: 3,
		added: "2026-07-30",
		fabric: "Brushed cotton fleece, 330 gsm",
		fit: "Relaxed, cuffed",
		weight: 480,
		short: "Brushed fleece joggers in mint and cream, sold with a matching crew",
		description:
			"Santai is for rest days. A 330 gsm cotton fleece brushed soft on the inside, a relaxed leg and ribbed cuffs that sit above the trainer. The mint is a calm pastel that pairs with white; the cream is warmer and pairs with everything. Order the matching crewneck on the wholesale form for a full set.",
		details: ["Brushed inside, smooth outside", "Ribbed waistband with drawcord", "Two side pockets", "Ribbed cuffs", "Inseam 71 cm in size M"],
		care: FLEECE_CARE,
		images: [
			{ src: "jg-mint", alt: "Mint Santai fleece joggers and matching crew worn with white trainers", position: "50% 50%" },
			{ src: "jg-mint-2", alt: "A model bending forward in the mint Santai fleece set to show the relaxed fit", position: "50% 50%" },
			{ src: "jg-duo", alt: "Cream and mint Santai fleece joggers side by side with ribbed cuffs", position: "30% 50%" },
			{ src: "jg-duo", alt: "Close view of the ribbed cuffs on cream and mint joggers", position: "50% 90%", detail: true },
		],
		rating: 4.8,
		reviewCount: 532,
		pairs: ["polos-heavyweight-tee", "dad-cap-forest", "gym-sack-denim"],
	},
	{
		sku: "GR-JG-002",
		slug: "lintas-fleece-jogger-3-pack",
		name: "Lintas Fleece Jogger, 3-Pack",
		category: "joggers",
		price: 399_000,
		compareAt: 477_000,
		sizes: TOP_SIZES,
		variants: [{ id: "trio", color: "Multicolour", images: [0, 1, 2], stock: stock([8, 16, 20, 12, 6, 2]) }],
		isNew: false,
		featured: 2,
		added: "2026-05-11",
		fabric: "Brushed cotton fleece, 300 gsm",
		fit: "Regular, cuffed",
		weight: 1350,
		short: "Three fleece joggers in grey, cocoa and black for Rp 133.000 each",
		description:
			"Three fleece joggers in one parcel: grey melange, cocoa and black, all in the same size. The pack is how most of our resellers start, and how families buy for siblings. Each pair has a cream drawcord, two side pockets and a ribbed cuff. The pack price works out to Rp 133.000 a pair against Rp 159.000 bought singly.",
		details: ["Pack of three: grey melange, cocoa and black", "One size per pack", "Cream contrast drawcords", "Two side pockets per pair", "Ships in one recyclable polybag"],
		care: FLEECE_CARE,
		images: shots("jg-stack", "Three folded Lintas fleece joggers in grey, cocoa and black with cream drawcords", "50% 50%", [
			["30% 70%", "Close view of the grey melange fleece and waistband"],
			["70% 20%", "Close view of the black jogger with cream drawcord"],
		]),
		rating: 4.9,
		reviewCount: 768,
		pack: "Pack of 3",
		pairs: ["polos-heavyweight-tee", "trucker-mesh-cap", "harian-training-pants"],
	},
	{
		sku: "GR-JG-003",
		slug: "kopi-fleece-set-jogger",
		name: "Kopi Fleece Jogger",
		category: "joggers",
		price: 179_000,
		sizes: TOP_SIZES,
		variants: [{ id: "cocoa", color: "Cocoa", images: [0, 1, 2], stock: stock([2, 6, 8, 5, 2, 1]) }],
		isNew: true,
		featured: 9,
		added: "2026-11-12",
		fabric: "Brushed cotton fleece, 330 gsm",
		fit: "Relaxed, cuffed",
		weight: 480,
		short: "Cocoa fleece joggers that match our Kopi hoodie for a tonal set",
		description:
			"Kopi is the deep cocoa of a Tasik morning coffee. The joggers are brushed cotton fleece with a relaxed leg and ribbed cuffs, made to be worn tonal with the matching hoodie, which teams and resellers can add from the wholesale form.",
		details: ["Relaxed leg, ribbed cuff", "Ribbed waistband with drawcord", "Two side pockets and a back patch pocket", "Tonal stitching", "Inseam 71 cm in size M"],
		care: FLEECE_CARE,
		images: shots("jg-cocoa", "A model in the cocoa Kopi fleece set with hands in the hoodie pocket, standing in a stadium", "50% 40%", [
			["50% 75%", "Close view of the cocoa fleece jogger leg and cuff"],
			["50% 35%", "Close view of the matching cocoa hoodie pocket"],
		]),
		rating: 4.7,
		reviewCount: 143,
		pairs: ["polos-heavyweight-tee", "bucket-hat-black", "gym-sack-denim"],
	},
	{
		sku: "GR-JG-004",
		slug: "abu-fleece-jogger",
		name: "Abu Fleece Jogger",
		category: "joggers",
		price: 159_000,
		sizes: TOP_SIZES,
		variants: [{ id: "grey", color: "Grey melange", images: [0, 1, 2], stock: stock([7, 15, 18, 10, 5, 2]) }],
		isNew: false,
		featured: 11,
		added: "2026-02-18",
		fabric: "Brushed cotton fleece, 300 gsm",
		fit: "Regular, cuffed",
		weight: 460,
		short: "Classic grey melange fleece joggers with a hoodie to match",
		description:
			"Abu means grey, and this is the classic: grey melange fleece joggers with a regular leg, ribbed cuffs and a cream drawcord. Wear them with the matching hoodie for a full grey set, or with a black tee for errands.",
		details: ["Regular leg, ribbed cuff", "Ribbed waistband with cream drawcord", "Two side pockets", "Inseam 72 cm in size M"],
		care: FLEECE_CARE,
		images: shots("jg-grey", "A model in the grey melange Abu fleece jogger set with the hood up against a rusted wall", "50% 50%", [
			["50% 80%", "Close view of the grey melange fleece jogger legs"],
			["50% 40%", "Close view of the hoodie pocket and drawcords"],
		]),
		rating: 4.8,
		reviewCount: 611,
		pairs: ["polos-heavyweight-tee", "dad-cap-forest", "harian-training-pants"],
	},

	/* ---------- Running shorts ---------- */
	{
		sku: "GR-RS-001",
		slug: "laju-5-inch-running-shorts",
		name: "Laju 5 Inch Running Shorts",
		category: "running-shorts",
		price: 89_000,
		sizes: TOP_SIZES,
		variants: [{ id: "black", color: "Black", images: [0, 1, 2], stock: stock([9, 18, 20, 12, 6, 0]) }],
		isNew: false,
		featured: 6,
		added: "2026-04-03",
		fabric: "Quick-dry polyester, 110 gsm, with mesh liner",
		fit: "5 inch inseam, with liner",
		weight: 160,
		short: "Light 5 inch shorts with a mesh liner and a back gel pocket",
		description:
			"Laju means pace. A light quick-dry woven polyester with a soft mesh brief liner, side splits for stride, a zipped back pocket for a gel or a key, and reflective GERAK print at the hem for pre-dawn runs.",
		details: ["5 inch (13 cm) inseam", "Mesh brief liner", "Zipped back pocket", "Side splits for stride", "Reflective hem print"],
		care: KNIT_CARE,
		images: shots("sh-black", "A runner in black Laju running shorts and black tee on a park road", "50% 50%", [
			["50% 70%", "Close view of the black running shorts in stride"],
			["50% 40%", "Close view of the runner's black tee"],
		]),
		rating: 4.8,
		reviewCount: 455,
		pairs: ["lari-running-jersey", "pace-singlet", "kabut-packable-windbreaker"],
	},
	{
		sku: "GR-RS-002",
		slug: "laju-7-inch-running-shorts",
		name: "Laju 7 Inch Running Shorts, Cobalt",
		category: "running-shorts",
		price: 79_000,
		compareAt: 99_000,
		sizes: TOP_SIZES,
		variants: [{ id: "cobalt", color: "Cobalt", images: [0, 1, 2], stock: stock([3, 10, 12, 7, 4, 2]) }],
		isNew: false,
		featured: 8,
		added: "2026-05-22",
		fabric: "Quick-dry polyester, 110 gsm",
		fit: "7 inch inseam, no liner",
		weight: 170,
		short: "Cobalt 7 inch shorts with phone pockets and no liner",
		description:
			"The longer Laju in our own cobalt. A 7 inch inseam for runners who want more coverage, no liner so you can wear your own, and two side phone pockets that hold a phone close to the thigh without bouncing.",
		details: ["7 inch (18 cm) inseam", "Two side phone pockets", "Zipped back pocket", "Elastic waist with drawcord", "No liner"],
		care: KNIT_CARE,
		images: shots("sh-cobalt", "A runner in cobalt Laju 7 inch shorts and a light windbreaker on a city track", "50% 40%", [
			["50% 70%", "Close view of the cobalt running shorts"],
			["50% 30%", "Close view of the runner's light shell over the shorts"],
		]),
		rating: 4.7,
		reviewCount: 302,
		pairs: ["kabut-packable-windbreaker", "lari-running-jersey", "trucker-mesh-cap"],
	},
	{
		sku: "GR-RS-003",
		slug: "lintasan-split-shorts",
		name: "Lintasan Split Shorts",
		category: "running-shorts",
		price: 109_000,
		sizes: TOP_SIZES,
		variants: [{ id: "black", color: "Black", images: [0, 1, 2], stock: stock([4, 8, 9, 5, 0, 0]) }],
		isNew: true,
		featured: 10,
		added: "2026-11-25",
		fabric: "Stretch polyester, 120 gsm, with mesh liner",
		fit: "4 inch inseam, high split",
		weight: 150,
		short: "Track-day split shorts with a high side split and stretch woven",
		description:
			"Lintasan, the track, is where these belong. A 4 inch inseam with a high side split, four-way stretch woven polyester and a mesh liner, cut for intervals and speed sessions when every gram counts.",
		details: ["4 inch (10 cm) inseam", "High side split", "Four-way stretch", "Mesh liner", "Internal key pocket"],
		care: KNIT_CARE,
		images: shots("sh-track", "A runner in black Lintasan split shorts and black tee on a red running track", "50% 45%", [
			["50% 65%", "Close view of the split shorts mid stride"],
			["50% 40%", "Close view of the runner's black training tee"],
		]),
		rating: 4.6,
		reviewCount: 88,
		pairs: ["pace-singlet", "laju-5-inch-running-shorts", "trucker-mesh-cap"],
	},
	{
		sku: "GR-RS-004",
		slug: "ringan-woven-shorts",
		name: "Ringan Woven Shorts, White",
		category: "running-shorts",
		price: 79_000,
		sizes: TOP_SIZES,
		variants: [{ id: "white", color: "White", images: [0, 1, 2], stock: stock([5, 9, 7, 3, 1, 0]) }],
		isNew: false,
		featured: 15,
		added: "2026-03-28",
		fabric: "Woven polyester, 100 gsm",
		fit: "6 inch inseam, relaxed",
		weight: 140,
		short: "Relaxed white woven shorts for the gym, the court and hot days",
		description:
			"Ringan means light, and these weigh about as much as a phone. Relaxed white woven polyester with a 6 inch inseam and side pockets, for gym sessions, badminton and long hot afternoons.",
		details: ["6 inch (15 cm) inseam", "Two side pockets", "Elastic waist with drawcord", "Relaxed fit"],
		care: KNIT_CARE,
		images: shots("sh-white", "A model in white Ringan woven shorts and a black singlet on a white background", "50% 45%", [
			["50% 60%", "Close view of the white woven shorts"],
			["50% 35%", "Close view of the black singlet worn with the shorts"],
		]),
		rating: 4.5,
		reviewCount: 129,
		pairs: ["pace-singlet", "bucket-hat-black", "gym-sack-denim"],
	},

	/* ---------- Track jackets ---------- */
	{
		sku: "GR-TJ-001",
		slug: "stadion-track-jacket",
		name: "Stadion Track Jacket",
		category: "track-jackets",
		price: 279_000,
		sizes: TOP_SIZES,
		variants: [{ id: "navy", color: "Navy", images: [0, 1, 2], stock: stock([3, 7, 9, 6, 2, 1]) }],
		isNew: false,
		featured: 12,
		added: "2026-08-08",
		fabric: "Tricot polyester, 240 gsm",
		fit: "Regular, stand collar",
		weight: 520,
		short: "Navy and white panelled tricot track jacket with matching pants",
		description:
			"Stadion is the classic terrace track top, in our own cut: navy tricot with curved white and cobalt panels, a stand collar, a full-length zip and ribbed cuffs. It comes with matching panelled pants on the same order if you choose the set at checkout through the wholesale form.",
		details: ["Full-length zip with chin guard", "Stand collar", "Curved contrast panels", "Two zip side pockets", "Ribbed cuffs and hem"],
		care: KNIT_CARE,
		images: shots("tj-navy", "A model in the navy Stadion panelled track jacket and pants against a red backdrop", "50% 35%", [
			["55% 25%", "Close view of the curved contrast panels on the chest"],
			["50% 75%", "Close view of the matching panelled track pants"],
		]),
		rating: 4.8,
		reviewCount: 201,
		pairs: ["harian-training-pants", "polos-heavyweight-tee", "trucker-mesh-cap"],
	},
	{
		sku: "GR-TJ-002",
		slug: "biru-track-top",
		name: "Biru Track Top, Cobalt",
		category: "track-jackets",
		price: 199_000,
		compareAt: 249_000,
		sizes: TOP_SIZES,
		variants: [{ id: "cobalt", color: "Cobalt", images: [0, 1, 2], stock: stock([2, 4, 6, 3, 0, 0]) }],
		isNew: false,
		featured: 14,
		added: "2026-04-19",
		fabric: "Lotto knit polyester, 230 gsm",
		fit: "Relaxed, dropped shoulder",
		weight: 500,
		short: "Cobalt lotto knit track top with a printed back slogan",
		description:
			"Biru is GERAK cobalt from collar to cuff: a relaxed lotto knit track top with a dropped shoulder, ribbed hem and a small slogan printed across the back. It matches the cobalt training pants for a full tracksuit.",
		details: ["Full zip", "Dropped shoulder, relaxed body", "Back slogan print", "Two side pockets", "Ribbed cuffs and hem"],
		care: PRINT_CARE,
		images: shots("tj-cobalt", "A model seen from behind in the cobalt Biru track top and pants walking up concrete stairs", "50% 50%", [
			["50% 35%", "Close view of the back slogan print on the cobalt track top"],
			["50% 75%", "Close view of the matching cobalt track pants"],
		]),
		rating: 4.6,
		reviewCount: 117,
		pairs: ["harian-training-pants", "tenang-graphic-tee", "bucket-hat-black"],
	},
	{
		sku: "GR-TJ-003",
		slug: "retro-colour-block-track-jacket",
		name: "Retro Colour-Block Track Jacket",
		category: "track-jackets",
		price: 299_000,
		sizes: TOP_SIZES,
		variants: [{ id: "red", color: "Red", images: [0, 1, 2], stock: stock([2, 5, 6, 4, 1, 0]) }],
		isNew: true,
		featured: 13,
		added: "2026-12-01",
		fabric: "Nylon taslan shell with mesh lining",
		fit: "Boxy, cropped at the hip",
		weight: 480,
		short: "Red and white colour-block jacket cut boxy and cropped",
		description:
			"A nineties colour-block jacket in red and white nylon with a soft mesh lining, cut boxy and cropped at the hip so it sits well with high-waisted jeans or wide training pants.",
		details: ["Full zip with stand collar", "Mesh lining", "Elastic cuffs and hem", "Two side pockets", "Cropped length"],
		care: TASLAN_CARE,
		images: shots("tj-retro", "A model in the red and white Retro colour-block jacket and jeans on stone steps", "50% 35%", [
			["45% 25%", "Close view of the red and white sleeve panels"],
			["50% 50%", "Close view of the cropped hem over jeans"],
		]),
		rating: 4.7,
		reviewCount: 64,
		pairs: ["malam-wide-training-pants", "polos-heavyweight-tee", "dad-cap-forest"],
	},

	/* ---------- Windbreakers ---------- */
	{
		sku: "GR-WB-001",
		slug: "angin-hooded-windbreaker",
		name: "Angin Hooded Windbreaker",
		category: "windbreakers",
		price: 249_000,
		sizes: TOP_SIZES,
		variants: [
			{ id: "red", color: "Red", images: [0, 1], stock: stock([4, 9, 11, 6, 3, 1]) },
			{ id: "cobalt", color: "Cobalt", images: [2, 3], stock: stock([3, 0, 7, 5, 2, 0]) },
		],
		isNew: false,
		featured: 16,
		added: "2026-09-05",
		fabric: "Taslan polyester, water-repellent finish",
		fit: "Regular, hooded",
		weight: 320,
		short: "Hooded taslan windbreaker in red or cobalt that packs into its pocket",
		description:
			"Angin is wind, and this is what you throw on when it picks up: a hooded windbreaker in water-repellent taslan with a toggled hood, elastic cuffs and a hem drawcord. The whole jacket folds into its own chest pocket and clips to a bag strap.",
		details: ["Water-repellent taslan shell", "Toggled hood", "Packs into the chest pocket", "Elastic cuffs, drawcord hem", "Two zip side pockets"],
		care: TASLAN_CARE,
		images: [
			{ src: "wb-red", alt: "A model zipping up the red Angin hooded windbreaker outdoors", position: "50% 40%" },
			{ src: "wb-red", alt: "Close view of the red taslan collar and zip", position: "50% 35%", detail: true },
			{ src: "wb-cobalt", alt: "A model in the cobalt Angin hooded windbreaker on a rooftop", position: "50% 40%" },
			{ src: "wb-cobalt", alt: "Close view of the cobalt taslan sleeve", position: "30% 70%", detail: true },
		],
		rating: 4.8,
		reviewCount: 276,
		pairs: ["harian-training-pants", "laju-7-inch-running-shorts", "bucket-hat-black"],
	},
	{
		sku: "GR-WB-002",
		slug: "tebing-half-zip-anorak",
		name: "Tebing Half-Zip Anorak",
		category: "windbreakers",
		price: 289_000,
		sizes: TOP_SIZES,
		variants: [
			{ id: "olive", color: "Olive", images: [0, 1], stock: stock([2, 6, 8, 4, 2, 0]) },
			{ id: "navy", color: "Navy", images: [2, 3], stock: stock([5, 8, 10, 6, 3, 1]) },
		],
		isNew: true,
		featured: 17,
		added: "2026-11-18",
		fabric: "Taslan polyester with reflective tape",
		fit: "Relaxed, pullover",
		weight: 360,
		short: "Pullover anorak with a kangaroo pocket and reflective chest tape",
		description:
			"Tebing, the cliff, is our trail and motorbike anorak: a pullover with a half zip, a big kangaroo pocket that zips shut, reflective tape across the chest, and orange drawcords at the hood and hem in the olive colourway.",
		details: ["Half zip with storm flap", "Zipped kangaroo pocket", "Reflective chest tape", "Adjustable hood and hem", "Water-repellent taslan"],
		care: TASLAN_CARE,
		images: [
			{ src: "wb-olive", alt: "A model in the olive Tebing half-zip anorak with orange drawcords in the wind", position: "50% 35%" },
			{ src: "wb-olive", alt: "Close view of the reflective chest tape and orange drawcords", position: "50% 50%", detail: true },
			{ src: "wb-navy", alt: "A runner in the navy Tebing anorak on a red running track", position: "50% 35%" },
			{ src: "wb-navy", alt: "Close view of the navy kangaroo pocket", position: "50% 65%", detail: true },
		],
		rating: 4.7,
		reviewCount: 92,
		pairs: ["malam-wide-training-pants", "trucker-mesh-cap", "gym-sack-denim"],
	},
	{
		sku: "GR-WB-003",
		slug: "kabut-packable-windbreaker",
		name: "Kabut Packable Windbreaker",
		category: "windbreakers",
		price: 179_000,
		compareAt: 229_000,
		sizes: TOP_SIZES,
		variants: [{ id: "stone", color: "Stone", images: [0, 1, 2], stock: stock([4, 8, 9, 6, 2, 2]) }],
		isNew: false,
		featured: 18,
		added: "2026-06-02",
		fabric: "Ripstop taslan, 60 gsm",
		fit: "Regular, stand collar",
		weight: 240,
		short: "Ultralight stone ripstop windbreaker for misty mornings",
		description:
			"Kabut is the morning mist over Galunggung. An ultralight ripstop taslan windbreaker in stone with a stand collar, a full zip and a mesh-lined back vent, light enough to tie around your waist when the sun comes out.",
		details: ["60 gsm ripstop taslan", "Stand collar", "Mesh-lined back vent", "Packs into the left pocket", "Reflective logo at the back"],
		care: TASLAN_CARE,
		images: shots("wb-stone", "A model in the stone Kabut packable windbreaker over a white tee beside trees", "50% 45%", [
			["50% 50%", "Close view of the stone ripstop shell and zip"],
			["50% 30%", "Close view of the stand collar"],
		]),
		rating: 4.6,
		reviewCount: 158,
		pairs: ["laju-5-inch-running-shorts", "polos-heavyweight-tee", "sinyal-training-pants-lime"],
	},

	/* ---------- Graphic tees ---------- */
	{
		sku: "GR-GT-001",
		slug: "polos-heavyweight-tee",
		name: "Polos Heavyweight Tee",
		category: "graphic-tees",
		price: 89_000,
		sizes: TOP_SIZES,
		variants: [{ id: "black", color: "Black", images: [0, 1, 2], stock: stock([12, 24, 30, 18, 10, 5]) }],
		isNew: false,
		featured: 19,
		added: "2026-01-10",
		fabric: "Combed cotton 20s, 220 gsm",
		fit: "Oversized, dropped shoulder",
		weight: 240,
		short: "Blank heavyweight combed 20s tee, oversized with a tight rib collar",
		description:
			"Polos means plain. A heavyweight combed cotton 20s tee with a dropped shoulder, a tight 2 cm rib collar that does not stretch out, and a boxy body that holds its shape. It is also the blank our print room uses for team and community shirts.",
		details: ["Combed cotton 20s, 220 gsm", "2 cm rib collar", "Dropped shoulder, boxy body", "Side-seamed for a clean drape", "Pre-shrunk"],
		care: KNIT_CARE,
		images: shots("te-black", "A model in the black Polos heavyweight oversized tee on a white background", "50% 40%", [
			["50% 15%", "Close view of the tight rib collar"],
			["80% 45%", "Close view of the dropped shoulder and sleeve"],
		]),
		rating: 4.8,
		reviewCount: 934,
		pairs: ["harian-training-pants", "santai-fleece-jogger", "dad-cap-forest"],
	},
	{
		sku: "GR-GT-002",
		slug: "rimba-graphic-tee",
		name: "Rimba Graphic Tee",
		category: "graphic-tees",
		price: 119_000,
		sizes: TOP_SIZES,
		variants: [{ id: "black", color: "Black", images: [0, 1, 2], stock: stock([4, 9, 12, 7, 3, 0]) }],
		isNew: false,
		featured: 20,
		added: "2026-07-12",
		fabric: "Combed cotton 24s, 180 gsm",
		fit: "Regular",
		weight: 200,
		short: "Black tee with a detailed jungle primate print in plastisol",
		description:
			"Rimba, the jungle. A detailed primate illustration printed in six screens of soft plastisol on black combed 24s cotton. Regular fit, true to size, and every print is pulled by hand in our Tasikmalaya print room.",
		details: ["Six-colour screen print", "Combed cotton 24s, 180 gsm", "Regular fit", "Taped neck seam"],
		care: PRINT_CARE,
		images: shots("te-rimba", "A model in the black Rimba graphic tee with a detailed primate print", "50% 35%", [
			["50% 45%", "Close view of the six-colour primate print"],
			["50% 20%", "Close view of the neckline"],
		]),
		rating: 4.7,
		reviewCount: 241,
		pairs: ["kargo-utility-jogger", "malam-wide-training-pants", "bucket-hat-black"],
	},
	{
		sku: "GR-GT-003",
		slug: "tenang-graphic-tee",
		name: "Tenang Graphic Tee",
		category: "graphic-tees",
		price: 119_000,
		sizes: TOP_SIZES,
		variants: [{ id: "black", color: "Black", images: [0, 1, 2], stock: stock([5, 10, 13, 8, 4, 2]) }],
		isNew: true,
		featured: 21,
		added: "2026-11-30",
		fabric: "Combed cotton 24s, 180 gsm",
		fit: "Regular",
		weight: 200,
		short: "Black tee with a calm red sun and patience slogan print",
		description:
			"Tenang means calm. A red sun, a quiet figure and a line about patience, printed in water-based ink so it sinks into the cotton and feels like nothing. For people who train early and do not shout about it.",
		details: ["Water-based screen print", "Combed cotton 24s, 180 gsm", "Regular fit", "Taped neck seam"],
		care: PRINT_CARE,
		images: shots("te-tenang", "A model in the black Tenang graphic tee with a red sun and figure print", "50% 35%", [
			["45% 40%", "Close view of the red sun and figure print"],
			["50% 20%", "Close view of the slogan across the chest"],
		]),
		rating: 4.8,
		reviewCount: 77,
		pairs: ["malam-wide-training-pants", "biru-track-top", "dad-cap-forest"],
	},
	{
		sku: "GR-GT-004",
		slug: "kosmik-graphic-tee",
		name: "Kosmik Graphic Tee",
		category: "graphic-tees",
		price: 129_000,
		sizes: TOP_SIZES,
		variants: [{ id: "black", color: "Black", images: [0, 1, 2], stock: stock([3, 6, 8, 5, 2, 0]) }],
		isNew: false,
		featured: 22,
		added: "2026-08-21",
		fabric: "Combed cotton 20s, 220 gsm",
		fit: "Oversized",
		weight: 240,
		short: "Oversized heavyweight tee with a full-colour cosmic portrait print",
		description:
			"Kosmik is our boldest print: a full-colour cosmic portrait with a hand-lettered headline, on the heavyweight 20s oversized blank. Printed with a soft-hand discharge base so the colours stay bright on black.",
		details: ["Full-colour discharge print", "Combed cotton 20s, 220 gsm", "Oversized, dropped shoulder", "Pre-shrunk"],
		care: PRINT_CARE,
		images: shots("te-kosmik", "A model in the black oversized Kosmik tee with a full-colour cosmic portrait print", "50% 40%", [
			["50% 55%", "Close view of the cosmic portrait print"],
			["50% 30%", "Close view of the hand-lettered headline"],
		]),
		rating: 4.6,
		reviewCount: 133,
		pairs: ["kargo-utility-jogger", "lintas-fleece-jogger-3-pack", "trucker-mesh-cap"],
	},
	{
		sku: "GR-GT-005",
		slug: "abstrak-graphic-tee",
		name: "Abstrak Graphic Tee",
		category: "graphic-tees",
		price: 85_000,
		compareAt: 109_000,
		sizes: TOP_SIZES,
		variants: [{ id: "black", color: "Black", images: [0, 1, 2], stock: stock([2, 5, 7, 4, 0, 0]) }],
		isNew: false,
		featured: 23,
		added: "2026-05-30",
		fabric: "Combed cotton 24s, 180 gsm",
		fit: "Oversized",
		weight: 200,
		short: "Oversized black tee with a layered line-portrait print",
		description:
			"Abstrak layers a line-drawn portrait in sand, cobalt and rust over a short headline. Printed in three screens on combed 24s cotton, cut oversized. On sale while the last sizes last.",
		details: ["Three-colour screen print", "Combed cotton 24s, 180 gsm", "Oversized fit", "Taped neck seam"],
		care: PRINT_CARE,
		images: shots("te-abstrak", "A model in the black oversized Abstrak tee with a layered line-portrait print", "50% 35%", [
			["50% 45%", "Close view of the layered portrait print"],
			["50% 25%", "Close view of the headline above the print"],
		]),
		rating: 4.5,
		reviewCount: 58,
		pairs: ["harian-training-pants", "abu-fleece-jogger", "bucket-hat-black"],
	},

	/* ---------- Jerseys ---------- */
	{
		sku: "GR-JR-001",
		slug: "tim-custom-football-jersey",
		name: "Tim Custom Football Jersey",
		category: "jerseys",
		price: 159_000,
		sizes: TOP_SIZES,
		variants: [{ id: "yellow", color: "Yellow", images: [0, 1, 2], stock: stock([10, 20, 24, 16, 8, 4]) }],
		isNew: false,
		featured: 24,
		added: "2026-02-02",
		fabric: "Benzema polyester, 150 gsm",
		fit: "Athletic",
		weight: 190,
		short: "Benzema football jersey with your name and number printed on the back",
		description:
			"The jersey our teams order most. Benzema polyester knit with a fine embossed texture that wicks sweat, a V-collar, raglan sleeves and flatlock seams. Add a name up to 12 letters and a number from 0 to 99, printed in flexible polyflex for Rp 15.000. Ordering for 12 players or more? Use the team order form for pack prices and a roster with sizes per player.",
		details: ["Benzema polyester, 150 gsm", "Name and number print available, Rp 15.000", "V-collar, raglan sleeves", "Flatlock seams", "Matching shorts on the team order form"],
		care: KNIT_CARE,
		images: shots("je-team", "A player seen from behind in the yellow Tim custom jersey printed with a name and number 14", "50% 35%", [
			["50% 30%", "Close view of the printed name and number 14 on the back"],
			["50% 70%", "Close view of the matching black shorts and socks"],
		]),
		rating: 4.9,
		reviewCount: 689,
		customPrint: true,
		pairs: ["futsal-training-bibs-10-pack", "gym-sack-denim", "laju-7-inch-running-shorts"],
	},
	{
		sku: "GR-JR-002",
		slug: "sublim-printed-jersey",
		name: "Sublim Printed Jersey",
		category: "jerseys",
		price: 149_000,
		sizes: TOP_SIZES,
		variants: [{ id: "multi", color: "Multicolour", images: [0, 1, 2], stock: stock([3, 6, 8, 5, 2, 0]) }],
		isNew: true,
		featured: 25,
		added: "2026-11-22",
		fabric: "Dry-fit polyester, 140 gsm, full sublimation",
		fit: "Regular",
		weight: 180,
		short: "All-over sublimation jersey in a sunset palette, from our run-club series",
		description:
			"Sublim is printed edge to edge by dye sublimation, so the colour is part of the fibre and never cracks or peels. This sunset palette was drawn for the 2026 GERAK Run Club season; teams can send their own artwork through the team order form.",
		details: ["Full dye sublimation", "Dry-fit polyester, 140 gsm", "Crew neck", "Regular fit", "Custom artwork for teams"],
		care: KNIT_CARE,
		images: shots("je-sublim", "A model in the multicolour Sublim printed jersey with a sunset pattern on a dark background", "50% 40%", [
			["50% 50%", "Close view of the sunset sublimation print"],
			["65% 30%", "Close view of the chest badge print"],
		]),
		rating: 4.7,
		reviewCount: 49,
		pairs: ["laju-5-inch-running-shorts", "trucker-mesh-cap", "kabut-packable-windbreaker"],
	},
	{
		sku: "GR-JR-003",
		slug: "lari-running-jersey",
		name: "Lari Running Jersey",
		category: "jerseys",
		price: 119_000,
		sizes: TOP_SIZES,
		variants: [{ id: "teal", color: "Teal", images: [0, 1, 2], stock: stock([5, 11, 13, 8, 3, 1]) }],
		isNew: false,
		featured: 26,
		added: "2026-04-25",
		fabric: "Dry-fit mesh polyester, 120 gsm",
		fit: "Regular",
		weight: 150,
		short: "Teal dry-fit running jersey with mesh underarm panels",
		description:
			"Lari means run. A teal dry-fit tee with a subtle printed pattern, mesh panels under the arms and down the back, and flatlock seams so nothing rubs at kilometre eighteen.",
		details: ["Dry-fit mesh polyester, 120 gsm", "Mesh underarm and back panels", "Flatlock seams", "Reflective hem logo"],
		care: KNIT_CARE,
		images: shots("je-run", "A runner in the teal Lari running jersey and black shorts on a road through pine trees", "50% 35%", [
			["50% 35%", "Close view of the teal printed pattern on the jersey"],
			["50% 65%", "Close view of the runner's black shorts"],
		]),
		rating: 4.8,
		reviewCount: 317,
		pairs: ["laju-5-inch-running-shorts", "kabut-packable-windbreaker", "trucker-mesh-cap"],
	},
	{
		sku: "GR-JR-004",
		slug: "pace-singlet",
		name: "Pace Singlet",
		category: "jerseys",
		price: 89_000,
		sizes: TOP_SIZES,
		variants: [{ id: "black", color: "Black", images: [0, 1, 2], stock: stock([6, 12, 10, 6, 2, 0]) }],
		isNew: false,
		featured: 27,
		added: "2026-03-14",
		fabric: "Dry-fit mesh polyester, 110 gsm",
		fit: "Racer back",
		weight: 110,
		short: "Black racer-back race singlet with bib-friendly front",
		description:
			"A black race singlet in open dry-fit mesh with a racer back, a longer drop hem and a plain front with room for your bib. Our run club wears it from 10K to marathon.",
		details: ["Open dry-fit mesh", "Racer back", "Plain front for a race bib", "Drop hem", "Bonded armholes"],
		care: KNIT_CARE,
		images: shots("je-singlet", "A runner in the black Pace singlet with a race bib on a road between trees", "50% 35%", [
			["50% 40%", "Close view of the singlet front with the race bib"],
			["50% 25%", "Close view of the racer back straps"],
		]),
		rating: 4.7,
		reviewCount: 204,
		pairs: ["laju-5-inch-running-shorts", "lintasan-split-shorts", "trucker-mesh-cap"],
	},
	{
		sku: "GR-JR-005",
		slug: "futsal-training-bibs-10-pack",
		name: "Futsal Training Bibs, 10-Pack",
		category: "jerseys",
		price: 299_000,
		sizes: ["Junior", "Adult"],
		variants: [{ id: "yellow", color: "Yellow", images: [0, 1, 2], stock: { Junior: 12, Adult: 30 } }],
		isNew: false,
		featured: 28,
		added: "2026-01-22",
		fabric: "Polyester mesh, 90 gsm",
		fit: "Loose, over a jersey",
		weight: 900,
		short: "Ten numbered mesh training bibs in signal yellow, for futsal and football",
		description:
			"Ten training bibs in one bag, printed with numbers 1 to 10 front and back. Signal yellow mesh with elastic side straps, cut loose to go over a jersey. Coaches buy them by the bag; teams of 12 or more get pack prices on the team order form.",
		details: ["Pack of ten, numbered 1 to 10", "Front and back numbers", "Elastic side straps", "Junior fits ages 8 to 13, Adult fits S to XXL", "Mesh drawstring bag included"],
		care: KNIT_CARE,
		images: shots("je-futsal", "A futsal player in a yellow numbered training bib striking the ball towards goal", "45% 45%", [
			["40% 35%", "Close view of the yellow bib with number 13"],
			["50% 70%", "Close view of the player's strike"],
		]),
		rating: 4.8,
		reviewCount: 173,
		pack: "Pack of 10",
		pairs: ["tim-custom-football-jersey", "gym-sack-denim", "laju-7-inch-running-shorts"],
	},

	/* ---------- Accessories ---------- */
	{
		sku: "GR-AC-001",
		slug: "bucket-hat-black",
		name: "Bucket Hat, Black",
		category: "accessories",
		price: 79_000,
		sizes: ONE_SIZE,
		variants: [{ id: "black", color: "Black", images: [0, 1, 2], stock: { "One size": 26 } }],
		isNew: false,
		featured: 29,
		added: "2026-06-20",
		fabric: "Cotton twill, 260 gsm",
		fit: "One size, 58 cm",
		weight: 90,
		short: "Black cotton twill bucket hat with a stitched brim and eyelets",
		description:
			"A black bucket hat in heavy cotton twill with eight rows of stitching on the brim so it keeps its shape, two side eyelets for air, and a printed taping inside. One size, 58 cm.",
		details: ["Heavy cotton twill", "Eight-row stitched brim", "Side air eyelets", "One size, 58 cm circumference"],
		care: CAP_CARE,
		images: shots("ac-bucket", "A model wearing the black cotton bucket hat with a black sweater", "50% 30%", [
			["50% 15%", "Close view of the stitched brim"],
			["50% 30%", "Close view of the crown of the bucket hat"],
		]),
		rating: 4.7,
		reviewCount: 186,
		pairs: ["polos-heavyweight-tee", "harian-training-pants", "gym-sack-denim"],
	},
	{
		sku: "GR-AC-002",
		slug: "trucker-mesh-cap",
		name: "Trucker Mesh Cap",
		category: "accessories",
		price: 69_000,
		sizes: ONE_SIZE,
		variants: [{ id: "black", color: "Black", images: [0, 1, 2], stock: { "One size": 34 } }],
		isNew: false,
		featured: 30,
		added: "2026-04-08",
		fabric: "Foam front, polyester mesh back",
		fit: "One size, snapback",
		weight: 80,
		short: "Black and white trucker cap with a breathable mesh back",
		description:
			"A classic trucker: a white foam front panel ready for a print, a black curved brim and a breathable black mesh back with a snap closure. Teams add their logo on the front through the team order form.",
		details: ["Foam front panel", "Mesh back panels", "Curved brim", "Snapback closure"],
		care: CAP_CARE,
		images: shots("ac-trucker", "A smiling model wearing the black and white trucker mesh cap", "50% 20%", [
			["50% 10%", "Close view of the white foam front panel"],
			["50% 25%", "Close view of the curved black brim"],
		]),
		rating: 4.6,
		reviewCount: 241,
		pairs: ["lari-running-jersey", "laju-5-inch-running-shorts", "polos-heavyweight-tee"],
	},
	{
		sku: "GR-AC-003",
		slug: "dad-cap-forest",
		name: "Dad Cap, Forest",
		category: "accessories",
		price: 59_000,
		sizes: ONE_SIZE,
		variants: [{ id: "forest", color: "Forest", images: [0, 1, 2], stock: { "One size": 18 } }],
		isNew: true,
		featured: 31,
		added: "2026-11-26",
		fabric: "Washed cotton twill",
		fit: "One size, strap back",
		weight: 70,
		short: "Washed forest green cotton dad cap with a low crown and strap back",
		description:
			"A soft, low-crown dad cap in washed forest green cotton twill with a pre-curved brim and a metal buckle strap at the back. It looks broken in from the first day and goes with every colour we make.",
		details: ["Washed cotton twill", "Unstructured low crown", "Pre-curved brim", "Metal buckle strap"],
		care: CAP_CARE,
		images: shots("ac-cap", "A model in a striped top wearing the forest green cotton dad cap against a pale blue wall", "50% 45%", [
			["55% 40%", "Close view of the forest green cap crown"],
			["50% 50%", "Close view of the pre-curved brim"],
		]),
		rating: 4.6,
		reviewCount: 112,
		pairs: ["polos-heavyweight-tee", "santai-fleece-jogger", "malam-wide-training-pants"],
	},
	{
		sku: "GR-AC-004",
		slug: "gym-sack-denim",
		name: "Gym Sack, Washed Denim",
		category: "accessories",
		price: 49_000,
		sizes: ONE_SIZE,
		variants: [{ id: "denim", color: "Denim", images: [0, 1, 2], stock: { "One size": 40 } }],
		isNew: false,
		featured: 32,
		added: "2026-02-26",
		fabric: "Washed cotton denim, 8 oz",
		fit: "One size, 35 x 45 cm",
		weight: 160,
		short: "Washed denim drawstring gym sack with cotton cords",
		description:
			"A drawstring gym sack in washed 8 oz denim with natural cotton cords that double as shoulder straps. Big enough for shoes, a towel and a bottle, and it gets softer every wash.",
		details: ["Washed 8 oz cotton denim", "Cotton drawcords as straps", "35 x 45 cm", "Holds shoes, towel and a bottle"],
		care: ["Machine wash cold on its own the first time", "Dry in the shade", "Iron on medium if you like it flat"],
		images: shots("ac-sack", "The washed denim gym sack with cream cotton drawcords on marble", "50% 50%", [
			["50% 20%", "Close view of the gathered top and cotton cords"],
			["50% 70%", "Close view of the washed denim texture"],
		]),
		rating: 4.7,
		reviewCount: 95,
		pairs: ["tim-custom-football-jersey", "futsal-training-bibs-10-pack", "polos-heavyweight-tee"],
	},
];

export const PRODUCTS: Product[] = DRAFTS.map((draft) => ({ ...draft, reviews: reviewsFor(draft.category) }));

export const productBySlug = (slug: string) => PRODUCTS.find((product) => product.slug === slug);

/** Pieces left across every size of every variant. */
export function totalStock(product: Product): number {
	return product.variants.reduce((sum, variant) => sum + Object.values(variant.stock).reduce((a, b) => a + b, 0), 0);
}

/** A piece is low in stock when a lead size has three pieces or fewer. */
export function isLowStock(product: Product): boolean {
	return product.variants.some((variant) => Object.values(variant.stock).some((qty) => qty > 0 && qty <= 3));
}

export function discountPercent(product: Product): number {
	return product.compareAt ? Math.round((1 - product.price / product.compareAt) * 100) : 0;
}

/** Price bands used by the shop filter. */
export const PRICE_BANDS = [
	{ id: "under-100", label: "Under Rp 100.000", min: 0, max: 99_999 },
	{ id: "100-150", label: "Rp 100.000 to Rp 150.000", min: 100_000, max: 150_000 },
	{ id: "150-250", label: "Rp 150.001 to Rp 250.000", min: 150_001, max: 250_000 },
	{ id: "over-250", label: "Over Rp 250.000", min: 250_001, max: Number.MAX_SAFE_INTEGER },
] as const;
