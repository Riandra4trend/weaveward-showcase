/** The catalogue: every product, price, colour, size, stock level and review is fictional. */
import type { CollectionSlug } from "./collections";

export type CategoryId = "voal" | "satin" | "pashmina" | "bergo" | "inner" | "kecil";

export interface Category {
	id: CategoryId;
	label: string;
	/** Short label for chips and the mobile filter sheet. */
	short: string;
	blurb: string;
}

export const CATEGORIES: Category[] = [
	{ id: "voal", label: "Segi empat voal", short: "Voal square", blurb: "Printed and plain voal squares, 115 cm, crisp enough to hold a front fold without pins" },
	{ id: "satin", label: "Segi empat satin", short: "Satin square", blurb: "Silky satin squares with a soft drape and a light sheen, printed and plain" },
	{ id: "pashmina", label: "Pashmina", short: "Pashmina", blurb: "Long shawls in ceruty, plisket and rayon jersey, 175 by 75 cm" },
	{ id: "bergo", label: "Bergo instant", short: "Bergo", blurb: "Slip-on instant hijab with a sewn front, in four sizes from S to XL" },
	{ id: "inner", label: "Inner", short: "Inner", blurb: "Knit and bandana inner caps that keep a square or pashmina in place" },
	{ id: "kecil", label: "Sekar Kecil", short: "Girls", blurb: "Our girls' line: soft jersey and voal hijab sized by age, from 2 to 12 years" },
];

export const CATEGORY_LABEL: Record<CategoryId, string> = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.label])) as Record<CategoryId, string>;

export interface ProductImage {
	/** File name in src/assets/photos without the extension. */
	src: string;
	alt: string;
	/** CSS object-position for the crop. */
	position?: string;
}

export interface Colourway {
	name: string;
	hex: string;
	/** Index into `images` shown when this colourway is selected. */
	image?: number;
	/** Units left; 0 is sold out. */
	stock: number;
}

export interface Review {
	author: string;
	city: string;
	rating: number;
	date: string;
	title: string;
	body: string;
	/** The colour and size the reviewer bought. */
	bought: string;
}

export interface Product {
	sku: string;
	slug: string;
	name: string;
	category: CategoryId;
	collection?: CollectionSlug;
	finish: "Printed" | "Plain";
	price: number;
	/** The price before a live-drop markdown. */
	compareAt?: number;
	/** "fit" products (bergo, girls) need a size; "one" products come in one size. */
	sizing: "one" | "fit";
	sizes: string[];
	/** Sizes currently sold out. */
	soldOutSizes: string[];
	colours: Colourway[];
	images: ProductImage[];
	material: string;
	dimensions: string;
	weight: number;
	short: string;
	overview: string;
	features: string[];
	care: string[];
	motif?: string;
	badge?: "New" | "Bestseller" | "Live drop" | "Export favourite";
	/** Date added, used for "Newest" sorting. */
	added: string;
	/** Units sold, used for "Popular" sorting. */
	sold: number;
	rating: number;
	reviewCount: number;
	reviews: Review[];
}

const VOAL_CARE = ["Hand wash cold with a mild detergent", "Do not wring; roll in a towel and dry in the shade", "Iron on low heat on the reverse side", "Do not bleach"];
const SATIN_CARE = ["Hand wash cold, separately", "Dry flat in the shade, away from direct sun", "Iron on the lowest setting with a cloth on top", "Do not bleach or tumble dry"];
const JERSEY_CARE = ["Machine wash cold in a laundry bag", "Dry in the shade", "No ironing needed; steam the front if creased", "Do not bleach"];

const SQUARE_SIZE = ["115 x 115 cm"];
const PASHMINA_SIZE = ["175 x 75 cm"];
const BERGO_SIZES = ["S", "M", "L", "XL"];
const GIRL_SIZES = ["2 to 4 yrs", "5 to 7 yrs", "8 to 10 yrs", "11 to 12 yrs"];

export const PRODUCTS: Product[] = [
	/* ---------- Kebun Teh, December 2026 ---------- */
	{
		sku: "SK-PS-101",
		slug: "kebun-teh-printed-pashmina",
		name: "Kebun Teh Printed Pashmina",
		category: "pashmina",
		collection: "kebun-teh",
		finish: "Printed",
		price: 129_000,
		sizing: "one",
		sizes: PASHMINA_SIZE,
		soldOutSizes: [],
		colours: [
			{ name: "Pucuk teal", hex: "#2a5b57", image: 0, stock: 42 },
			{ name: "Sulur brown", hex: "#6b4a33", image: 1, stock: 6 },
		],
		images: [
			{ src: "pashmina-kebunteh", alt: "Kebun Teh printed pashmina in pucuk teal, copper leaf curls on a deep green ground, wrapped loosely around the head and shoulders", position: "50% 30%" },
			{ src: "pashmina-paisley", alt: "Kebun Teh printed pashmina in sulur brown, worn over the shoulder with the fringed end showing", position: "50% 40%" },
		],
		material: "Ceruty babydoll, 100% polyester, fine crepe weave",
		dimensions: "175 x 75 cm",
		weight: 120,
		short: "Our December hero print on ceruty, deep teal with copper fern curls",
		overview:
			"The Kebun Teh pashmina carries the full tea-garden repeat: pucuk shoots, fern curls and soft bands of mist, drawn in Bandung and printed in a run of 300 per colourway. Ceruty babydoll has a fine crepe hand that grips an inner, so the wrap stays put through a full day without a pin at the back.",
		features: ["Print runs edge to edge with a fine stitched hem", "Matte crepe finish that does not show the ring light on a live", "Long enough for a double wrap or a loose drape over the chest", "Limited run of 300 per colourway, never reprinted"],
		care: VOAL_CARE,
		motif: "Pucuk and pakis",
		badge: "New",
		added: "2026-12-05",
		sold: 412,
		rating: 4.9,
		reviewCount: 86,
		reviews: [
			{ author: "Rizka Amalia", city: "Bandung", rating: 5, date: "2026-12-09", title: "Teal that looks the same in daylight", body: "I bought it during the Saturday live and was worried the colour would be brighter than on screen. It is exactly the deep teal from the video. The ceruty does not slip off my inner.", bought: "Pucuk teal" },
			{ author: "Hessa Al-Marri", city: "Doha", rating: 5, date: "2026-12-10", title: "Arrived in Doha in nine days", body: "Ordered through my reseller in Doha. The print is sharp and the copper leaves look hand painted. Very elegant with a black abaya.", bought: "Sulur brown" },
			{ author: "Wulan Sari", city: "Semarang", rating: 4, date: "2026-12-11", title: "Lovely, slightly long for me", body: "Beautiful print and very soft. I am 152 cm so I fold the end once more, but that is a matter of height, not the product.", bought: "Pucuk teal" },
		],
	},
	{
		sku: "SK-ST-102",
		slug: "kebun-malam-printed-satin-square",
		name: "Kebun Malam Printed Satin Square",
		category: "satin",
		collection: "kebun-teh",
		finish: "Printed",
		price: 119_000,
		sizing: "one",
		sizes: SQUARE_SIZE,
		soldOutSizes: [],
		colours: [{ name: "Malam ink", hex: "#1f2328", image: 0, stock: 18 }],
		images: [{ src: "satin-malam", alt: "Kebun Malam printed satin square tied under the chin, a dark ground with red and white blossoms, worn with sunglasses and a check shirt", position: "50% 25%" }],
		material: "Armani silk satin, 100% polyester",
		dimensions: "115 x 115 cm",
		weight: 95,
		short: "The tea garden after dark, red blossoms on an ink satin",
		overview:
			"Kebun Malam is the night version of our December print: the same leaves and blossoms set on an ink ground with a soft sheen. Armani silk satin drapes in a fluid line and has enough weight to fall cleanly from a front fold or a casual knot under the chin.",
		features: ["Rich ink ground with a soft, not shiny, lustre", "Hand-rolled baby hem", "Prints on both sides strongly enough for a loose knot", "Matches the Embun bergo in black for a layered look"],
		care: SATIN_CARE,
		motif: "Pucuk at night",
		badge: "New",
		added: "2026-12-05",
		sold: 188,
		rating: 4.8,
		reviewCount: 34,
		reviews: [
			{ author: "Dinda Pratiwi", city: "Jakarta", rating: 5, date: "2026-12-08", title: "Dressy without trying", body: "Wore it to a dinner with a plain black dress and got three compliments. The satin is heavy enough that it does not slide around.", bought: "Malam ink" },
			{ author: "Sri Handayani", city: "Yogyakarta", rating: 4, date: "2026-12-12", title: "Needs a good inner", body: "Beautiful satin. Like all satin it slips on a smooth inner, so I wear it with the knit inner from the same shop and it is fine.", bought: "Malam ink" },
		],
	},
	{
		sku: "SK-ST-103",
		slug: "sulur-pakis-printed-satin-square",
		name: "Sulur Pakis Printed Satin Square",
		category: "satin",
		collection: "kebun-teh",
		finish: "Printed",
		price: 115_000,
		sizing: "one",
		sizes: SQUARE_SIZE,
		soldOutSizes: [],
		colours: [
			{ name: "Cream sulur", hex: "#efe6d4", image: 0, stock: 24 },
			{ name: "Terracotta sulur", hex: "#b4532f", stock: 0 },
		],
		images: [{ src: "satin-sulur", alt: "Sulur Pakis satin square knotted at the nape over a grey sweater, cream ground with rust fern tendrils", position: "50% 50%" }],
		material: "Armani silk satin, 100% polyester",
		dimensions: "115 x 115 cm",
		weight: 95,
		short: "Fern tendrils in rust on cream, soft enough to knot",
		overview:
			"Sulur Pakis takes the fern border of Kebun Teh and lets it run across the whole square. The cream ground keeps it light, and the satin is soft enough to wear knotted at the nape as a turban-style wrap over an inner or as a neck scarf.",
		features: ["Fern-tendril repeat across the full square", "Soft satin that knots without bulk", "Baby hem, hand finished", "Terracotta colourway sold out at the November live"],
		care: SATIN_CARE,
		motif: "Pakis",
		added: "2026-12-05",
		sold: 141,
		rating: 4.7,
		reviewCount: 22,
		reviews: [
			{ author: "Nabila Putri", city: "Bogor", rating: 5, date: "2026-12-09", title: "My weekend scarf", body: "I wear it as a turban style on Saturdays. The rust colour goes with everything brown I own.", bought: "Cream sulur" },
			{ author: "Laila Hasanah", city: "Malang", rating: 4, date: "2026-12-12", title: "Please restock terracotta", body: "Very pretty cream. I missed the terracotta in the live and it is sold out now.", bought: "Cream sulur" },
		],
	},
	{
		sku: "SK-PS-104",
		slug: "daun-muda-plisket-pashmina",
		name: "Daun Muda Plisket Pashmina",
		category: "pashmina",
		collection: "kebun-teh",
		finish: "Plain",
		price: 89_000,
		sizing: "one",
		sizes: PASHMINA_SIZE,
		soldOutSizes: [],
		colours: [
			{ name: "Daun sage", hex: "#a7b29a", image: 0, stock: 55 },
			{ name: "Kabut cream", hex: "#efe6d4", stock: 31 },
			{ name: "Pucuk teal", hex: "#2a5b57", stock: 4 },
		],
		images: [{ src: "pashmina-sage", alt: "Side profile in the Daun Muda plisket pashmina in sage, the fine pleats catching the light", position: "40% 40%" }],
		material: "Plisket ceruty, 100% polyester, permanent micro pleats",
		dimensions: "175 x 75 cm",
		weight: 110,
		short: "Permanently pleated pashmina in the Kebun Teh colours",
		overview:
			"Daun Muda is the plain partner to the Kebun Teh prints, in sage, cream and teal. The micro pleats are heat set, so they survive the wash and give the pashmina a light texture that hides creases after a long commute.",
		features: ["Heat-set micro pleats that never need ironing", "Light texture that grips the inner", "Dyed to match the Kebun Teh prints", "Folds small for travel"],
		care: ["Hand wash cold, do not wring", "Hang to dry; the pleats return by themselves", "Do not iron", "Do not bleach"],
		added: "2026-12-05",
		sold: 506,
		rating: 4.8,
		reviewCount: 118,
		reviews: [
			{ author: "Fitri Rahayu", city: "Surabaya", rating: 5, date: "2026-12-07", title: "No ironing, ever", body: "I travel every week for work and this pashmina comes out of the bag looking fine. Sage is a soft colour that suits my skin.", bought: "Daun sage" },
			{ author: "Aisyah Nur", city: "Bekasi", rating: 5, date: "2026-12-10", title: "Bought three colours", body: "Started with cream, then came back for sage and teal. The teal matches the Kebun Teh print exactly.", bought: "Pucuk teal" },
		],
	},
	{
		sku: "SK-BG-105",
		slug: "embun-jersey-bergo",
		name: "Embun Jersey Bergo",
		category: "bergo",
		collection: "kebun-teh",
		finish: "Plain",
		price: 79_000,
		sizing: "fit",
		sizes: BERGO_SIZES,
		soldOutSizes: ["XL"],
		colours: [
			{ name: "Kabut cream", hex: "#efe6d4", image: 0, stock: 38 },
			{ name: "Daun sage", hex: "#a7b29a", stock: 22 },
			{ name: "Pucuk teal", hex: "#2a5b57", stock: 15 },
			{ name: "Black", hex: "#1d1f1e", stock: 47 },
		],
		images: [{ src: "bergo-cream", alt: "A smiling woman in round glasses wearing the Embun jersey bergo in cream, the soft front falling over the chest", position: "50% 30%" }],
		material: "Jersey premium, 92% rayon and 8% spandex",
		dimensions: "Front length 60 to 80 cm by size",
		weight: 140,
		short: "Slip-on jersey bergo with a padded brow, ready in five seconds",
		overview:
			"Embun is our everyday instant hijab: slip it on, settle the padded brow and go. The rayon jersey breathes in Bandung afternoons and the front falls in a soft curve that covers the chest at every size.",
		features: ["Sewn padded brow that keeps its shape", "Chin seam that stays put without pins", "Breathable rayon jersey with a little stretch", "Size guide by face and front length"],
		care: JERSEY_CARE,
		badge: "Bestseller",
		added: "2026-12-05",
		sold: 1_240,
		rating: 4.9,
		reviewCount: 264,
		reviews: [
			{ author: "Putri Lestari", city: "Depok", rating: 5, date: "2026-12-06", title: "My school-run hijab", body: "On in five seconds, comfortable all day. Size M covers my chest well, I am 158 cm.", bought: "Kabut cream, M" },
			{ author: "Mariam Al-Qahtani", city: "Riyadh", rating: 5, date: "2026-12-09", title: "Soft and not see-through", body: "We stock the black one for our customers in Riyadh. Thick enough to be opaque but still cool.", bought: "Black, L" },
			{ author: "Yuni Kartika", city: "Bandung", rating: 4, date: "2026-12-11", title: "Run slightly large", body: "Very nice jersey. I usually take L and the M fits better, so check the size guide.", bought: "Daun sage, M" },
		],
	},

	/* ---------- Melati Senja, November 2026 ---------- */
	{
		sku: "SK-VL-201",
		slug: "melati-senja-printed-voal-square",
		name: "Melati Senja Printed Voal Square",
		category: "voal",
		collection: "melati-senja",
		finish: "Printed",
		price: 99_000,
		compareAt: 115_000,
		sizing: "one",
		sizes: SQUARE_SIZE,
		soldOutSizes: [],
		colours: [
			{ name: "Senja rose", hex: "#c9567a", image: 0, stock: 27 },
			{ name: "Blush", hex: "#ecc9c3", image: 1, stock: 9 },
		],
		images: [
			{ src: "voal-rose", alt: "Melati Senja printed voal square in senja rose, a jasmine and paisley repeat in pink, blue and gold, worn with a neat front fold", position: "50% 30%" },
			{ src: "voal-blush", alt: "Melati Senja in the blush colourway lifted by the wind on a hillside, soft pink jasmine on cream", position: "40% 40%" },
		],
		material: "Voal ultrafine, 100% polyester, 80s weave",
		dimensions: "115 x 115 cm",
		weight: 85,
		short: "Jasmine strings on dusty rose voal, our November hero square",
		overview:
			"Melati Senja is the square that started our November collection: strings of jasmine painted in gouache, hibiscus buds and a border that all four Melati squares share. Ultrafine voal holds a crisp front fold without a pin and stays cool through a long day.",
		features: ["Laser-cut edge with a fine stitched hem", "Holds a front fold without pins", "Shares its jasmine border with every Melati Senja square", "Live drop price while the November run lasts"],
		care: VOAL_CARE,
		motif: "Melati ronce",
		badge: "Live drop",
		added: "2026-11-07",
		sold: 932,
		rating: 4.9,
		reviewCount: 203,
		reviews: [
			{ author: "Anisa Rahmawati", city: "Tangerang Selatan", rating: 5, date: "2026-11-12", title: "Crisp fold, no pins", body: "I have tried many voal squares and this one really holds the front. The rose colour is soft and pretty in photos.", bought: "Senja rose" },
			{ author: "Noura Al-Kuwari", city: "Doha", rating: 5, date: "2026-11-20", title: "Our customers love the border", body: "We bought both colourways for our shop in Doha. Customers like that two squares can be layered and the border matches.", bought: "Blush" },
			{ author: "Indah Permata", city: "Cirebon", rating: 4, date: "2026-11-25", title: "Pretty, a little sheer in blush", body: "The blush is lighter so I wear it with a cream inner. Rose is fully opaque.", bought: "Blush" },
		],
	},
	{
		sku: "SK-VL-202",
		slug: "melati-pagi-printed-voal-square",
		name: "Melati Pagi Printed Voal Square",
		category: "voal",
		collection: "melati-senja",
		finish: "Printed",
		price: 95_000,
		sizing: "one",
		sizes: SQUARE_SIZE,
		soldOutSizes: [],
		colours: [{ name: "Pagi white", hex: "#f2efe9", image: 0, stock: 33 }],
		images: [{ src: "voal-melati", alt: "Melati Pagi printed voal square in white with small pink jasmine sprigs, worn loose over the shoulders with tortoiseshell glasses", position: "50% 30%" }],
		material: "Voal ultrafine, 100% polyester, 80s weave",
		dimensions: "115 x 115 cm",
		weight: 85,
		short: "Tiny pink jasmine sprigs on a clean white voal",
		overview:
			"Melati Pagi is the morning version of the jasmine print: a scatter of small pink sprigs on a white ground. It is the easiest square in the collection to pair, from a navy office blazer to a pastel gamis.",
		features: ["Small-scale print that suits round and oval faces", "Opaque white ground, no inner shadow", "Laser-cut, stitched edge", "Shares the Melati Senja border"],
		care: VOAL_CARE,
		motif: "Kamboja and melati",
		added: "2026-11-07",
		sold: 377,
		rating: 4.8,
		reviewCount: 71,
		reviews: [
			{ author: "Salsabila Azzahra", city: "Bandung", rating: 5, date: "2026-11-15", title: "Goes with everything", body: "White with tiny flowers, exactly what I needed for work. Not see-through at all.", bought: "Pagi white" },
			{ author: "Rina Oktaviani", city: "Palembang", rating: 5, date: "2026-11-28", title: "Fast delivery to Palembang", body: "Arrived in three days with SiCepat, packed in a paper envelope with a thank-you card.", bought: "Pagi white" },
		],
	},
	{
		sku: "SK-VL-203",
		slug: "kembang-sepatu-printed-voal-square",
		name: "Kembang Sepatu Printed Voal Square",
		category: "voal",
		collection: "melati-senja",
		finish: "Printed",
		price: 99_000,
		sizing: "one",
		sizes: SQUARE_SIZE,
		soldOutSizes: [],
		colours: [{ name: "Kembang cream", hex: "#e9dcc6", image: 0, stock: 14 }],
		images: [{ src: "voal-kembang", alt: "Kembang Sepatu printed voal square, open hibiscus in red, orange and teal on cream, worn long against a terracotta wall", position: "50% 30%" }],
		material: "Voal ultrafine, 100% polyester, 80s weave",
		dimensions: "115 x 115 cm",
		weight: 85,
		short: "Big open hibiscus in red and orange on a warm cream",
		overview:
			"Kembang Sepatu paints hibiscus from the garden walls along Jalan Riau, large and open, in red, orange and a touch of teal. It is the boldest of the Melati Senja squares and looks best worn loose so the flowers are not folded away.",
		features: ["Large-scale hibiscus that reads well from a distance", "Warm cream ground", "Laser-cut, stitched edge", "Shares the Melati Senja border"],
		care: VOAL_CARE,
		motif: "Kembang sepatu",
		added: "2026-11-07",
		sold: 264,
		rating: 4.7,
		reviewCount: 48,
		reviews: [
			{ author: "Citra Maharani", city: "Denpasar", rating: 5, date: "2026-11-19", title: "Happy colours", body: "I wore it to a family lunch and everyone asked where it was from. The flowers look painted.", bought: "Kembang cream" },
			{ author: "Dewi Anggraini", city: "Bandung", rating: 4, date: "2026-11-30", title: "Bold, in a good way", body: "Bigger flowers than I expected from the live, but I like it. Best worn loose.", bought: "Kembang cream" },
		],
	},
	{
		sku: "SK-VL-204",
		slug: "taman-sari-printed-voal-square",
		name: "Taman Sari Printed Voal Square",
		category: "voal",
		collection: "melati-senja",
		finish: "Printed",
		price: 105_000,
		sizing: "one",
		sizes: SQUARE_SIZE,
		soldOutSizes: [],
		colours: [{ name: "Sari magenta", hex: "#9c2f6a", image: 0, stock: 11 }],
		images: [{ src: "voal-tamansari", alt: "Taman Sari printed voal square, a dense magenta and gold garden repeat, worn draped over a black dress in a bright living room", position: "50% 30%" }],
		material: "Voal ultrafine, 100% polyester, 80s weave",
		dimensions: "115 x 115 cm",
		weight: 85,
		short: "A dense palace-garden repeat in magenta, gold and teal",
		overview:
			"Taman Sari is a dense garden of flowers and leaves in magenta and gold, with a rhythm borrowed from old palace gardens. It is the richest square in the collection, made for Lebaran visits, weddings and evening events.",
		features: ["Twelve-colour print, our most detailed voal", "Magenta ground that photographs true", "Laser-cut, stitched edge", "Shares the Melati Senja border"],
		care: VOAL_CARE,
		motif: "Taman sari",
		badge: "Export favourite",
		added: "2026-11-07",
		sold: 318,
		rating: 4.9,
		reviewCount: 59,
		reviews: [
			{ author: "Reem Al-Harbi", city: "Jeddah", rating: 5, date: "2026-11-22", title: "Like a painting", body: "The colours are deep and the print is very fine. We reorder this one for every Eid season.", bought: "Sari magenta" },
			{ author: "Mega Puspita", city: "Jakarta", rating: 5, date: "2026-12-01", title: "Wedding guest approved", body: "Wore it to my cousin's wedding with a plain black dress. Perfect.", bought: "Sari magenta" },
		],
	},
	{
		sku: "SK-ST-205",
		slug: "melati-satin-bandana-square",
		name: "Melati Satin Bandana Square",
		category: "satin",
		collection: "melati-senja",
		finish: "Printed",
		price: 85_000,
		sizing: "one",
		sizes: ["90 x 90 cm"],
		soldOutSizes: [],
		colours: [{ name: "Melati cream", hex: "#f4ecdf", image: 0, stock: 20 }],
		images: [{ src: "satin-bandana", alt: "Melati satin bandana square tied over the head and knotted at the nape, cream with pink and blue flowers, worn with a denim shirt", position: "50% 25%" }],
		material: "Silk satin, 100% polyester",
		dimensions: "90 x 90 cm",
		weight: 60,
		short: "A smaller 90 cm satin square for knots, bandana ties and layering",
		overview:
			"The Melati bandana is a smaller satin square for tying: over an inner as a bandana, at the neck over a pashmina, or knotted on a bag strap. The jasmine print is scaled down so a full flower shows even on a small knot.",
		features: ["Compact 90 cm size for knots", "Scaled-down jasmine print", "Satin with a soft sheen", "Hand-rolled hem"],
		care: SATIN_CARE,
		motif: "Melati ronce",
		added: "2026-11-07",
		sold: 156,
		rating: 4.6,
		reviewCount: 27,
		reviews: [
			{ author: "Tasya Wulandari", city: "Bandung", rating: 5, date: "2026-11-21", title: "Cute over my inner", body: "I tie it bandana style over a black inner for campus. Very easy.", bought: "Melati cream" },
			{ author: "Ayu Lestari", city: "Solo", rating: 4, date: "2026-12-02", title: "Smaller than a normal square", body: "Lovely, but remember it is 90 cm. It is not for a full hijab look.", bought: "Melati cream" },
		],
	},
	{
		sku: "SK-PS-206",
		slug: "senja-ceruty-babydoll-pashmina",
		name: "Senja Ceruty Babydoll Pashmina",
		category: "pashmina",
		collection: "melati-senja",
		finish: "Plain",
		price: 75_000,
		sizing: "one",
		sizes: PASHMINA_SIZE,
		soldOutSizes: [],
		colours: [
			{ name: "Dusty rose", hex: "#c99a96", image: 0, stock: 64 },
			{ name: "Senja mauve", hex: "#a77c86", stock: 29 },
			{ name: "Melati cream", hex: "#f4ecdf", stock: 41 },
			{ name: "Black", hex: "#1d1f1e", stock: 58 },
		],
		images: [
			{ src: "pashmina-rose-1", alt: "Close portrait in the Senja ceruty pashmina in dusty rose, wrapped softly around the face", position: "50% 30%" },
			{ src: "pashmina-rose-2", alt: "Side view of the Senja ceruty pashmina in dusty rose falling over a printed top", position: "50% 30%" },
		],
		material: "Ceruty babydoll, 100% polyester",
		dimensions: "175 x 75 cm",
		weight: 115,
		short: "Plain ceruty pashmina dyed to match the Melati Senja prints",
		overview:
			"Senja is the plain pashmina of the Melati Senja collection, dyed in dusty rose, mauve, cream and black. Ceruty babydoll has a soft matte crepe that drapes well and is easy to style, the pashmina most of our live hosts reach for first.",
		features: ["Matte crepe that does not shine on camera", "Opaque in every colour", "Easy to style without pins", "Dyed to match the Melati Senja prints"],
		care: VOAL_CARE,
		badge: "Bestseller",
		added: "2026-11-07",
		sold: 1_580,
		rating: 4.9,
		reviewCount: 341,
		reviews: [
			{ author: "Hana Safitri", city: "Bandung", rating: 5, date: "2026-11-11", title: "The best ceruty I have tried", body: "Soft, not hot, and the dusty rose is so pretty. I bought black too.", bought: "Dusty rose" },
			{ author: "Fatimah Az-Zahra", city: "Makassar", rating: 5, date: "2026-11-23", title: "Arrived in Makassar safely", body: "Took five days with JNE. Packed well. The cream is a real cream, not yellow.", bought: "Melati cream" },
			{ author: "Lina Marlina", city: "Garut", rating: 4, date: "2026-12-03", title: "Good, a bit short for double wraps", body: "Great fabric. For a double wrap I would like it 10 cm longer.", bought: "Senja mauve" },
		],
	},
	{
		sku: "SK-PS-207",
		slug: "kerut-crinkle-pashmina",
		name: "Kerut Crinkle Pashmina",
		category: "pashmina",
		collection: "melati-senja",
		finish: "Plain",
		price: 85_000,
		sizing: "one",
		sizes: ["180 x 80 cm"],
		soldOutSizes: [],
		colours: [
			{ name: "Blush", hex: "#d9a99c", image: 0, stock: 19 },
			{ name: "Violet", hex: "#7b5a86", stock: 8 },
		],
		images: [{ src: "story-plisse", alt: "Two women seated in a pale studio; the left wears the Kerut crinkle pashmina in blush, long and loose over a matching dress", position: "30% 35%" }],
		material: "Crinkle crepe, 100% polyester",
		dimensions: "180 x 80 cm",
		weight: 125,
		short: "An extra-long crinkle pashmina with a soft, airy texture",
		overview:
			"Kerut is an extra-long crinkle pashmina for loose, generous styles that cover the chest and shoulders. The crinkle texture is woven in, so it never needs ironing and looks better the more it is worn.",
		features: ["Extra long at 180 by 80 cm for syar'i styles", "Woven crinkle that never needs ironing", "Airy and cool", "Opaque in both colours"],
		care: ["Hand wash cold", "Twist gently and hang to dry for more crinkle", "Do not iron", "Do not bleach"],
		added: "2026-11-14",
		sold: 203,
		rating: 4.7,
		reviewCount: 39,
		reviews: [
			{ author: "Zahra Kamila", city: "Bandung", rating: 5, date: "2026-11-27", title: "Covers well", body: "Long and wide enough to cover my chest fully. The blush is very soft.", bought: "Blush" },
			{ author: "Nur Hidayah", city: "Pekanbaru", rating: 4, date: "2026-12-05", title: "Takes a moment to style", body: "Crinkle has a mind of its own, but once it settles it stays all day.", bought: "Violet" },
		],
	},

	/* ---------- Braga Tegel, October 2026 ---------- */
	{
		sku: "SK-VL-301",
		slug: "braga-tegel-printed-voal-square",
		name: "Braga Tegel Printed Voal Square",
		category: "voal",
		collection: "braga-tegel",
		finish: "Printed",
		price: 109_000,
		sizing: "one",
		sizes: ["130 x 130 cm"],
		soldOutSizes: [],
		colours: [{ name: "Tegel multi", hex: "#b4532f", image: 0, stock: 16 }],
		images: [{ src: "voal-tegel", alt: "Braga Tegel printed voal in a seven-colour geometric tile pattern, worn long over the shoulders in a green garden", position: "50% 25%" }],
		material: "Voal ultrafine, 100% polyester, 80s weave",
		dimensions: "130 x 130 cm",
		weight: 105,
		short: "Seven-colour art deco tiles on a jumbo 130 cm voal",
		overview:
			"Braga Tegel redraws the cement tile floors of the 1930s shophouses on Jalan Braga as a seven-colour repeat. The jumbo 130 cm size gives enough length to cover the chest, and the regular geometry means any corner can face front.",
		features: ["Jumbo 130 cm square for full chest coverage", "Seven flat inks matched to the original tiles", "Pattern scaled so the medallion lands at the forehead", "Laser-cut, stitched edge"],
		care: VOAL_CARE,
		motif: "Tegel kunci",
		added: "2026-10-03",
		sold: 287,
		rating: 4.8,
		reviewCount: 52,
		reviews: [
			{ author: "Shafa Nadhira", city: "Bandung", rating: 5, date: "2026-10-12", title: "Bandung on my head", body: "I work on Jalan Braga and recognised the tiles straight away. The colours are spot on.", bought: "Tegel multi" },
			{ author: "Latifa Al-Sulaiti", city: "Doha", rating: 5, date: "2026-10-30", title: "Graphic and modest", body: "Large enough to cover well, and the pattern looks modern with a plain abaya.", bought: "Tegel multi" },
		],
	},
	{
		sku: "SK-VL-302",
		slug: "braga-marmer-printed-voal-square",
		name: "Braga Marmer Printed Voal Square",
		category: "voal",
		collection: "braga-tegel",
		finish: "Printed",
		price: 99_000,
		sizing: "one",
		sizes: SQUARE_SIZE,
		soldOutSizes: [],
		colours: [{ name: "Marmer grey", hex: "#8c8a86", image: 0, stock: 21 }],
		images: [{ src: "voal-marmer", alt: "Braga Marmer printed voal square, grey marble veins on off-white, held at the chin with both hands", position: "50% 25%" }],
		material: "Voal ultrafine, 100% polyester, 80s weave",
		dimensions: "115 x 115 cm",
		weight: 85,
		short: "Grey marble veins on off-white voal, our export favourite",
		overview:
			"Braga Marmer is printed from the marble stair treads of a 1930s bank building on Braga, in two greys on off-white. It is our most requested print from buyers in Riyadh and Doha, calm enough for the office and elegant with black.",
		features: ["Two-grey marble print on off-white", "Opaque voal, no inner shadow", "Laser-cut, stitched edge", "Pairs with black, navy and grey"],
		care: VOAL_CARE,
		motif: "Marmer",
		badge: "Export favourite",
		added: "2026-10-03",
		sold: 642,
		rating: 4.9,
		reviewCount: 128,
		reviews: [
			{ author: "Amal Al-Shehri", city: "Riyadh", rating: 5, date: "2026-10-21", title: "Sold out in our shop twice", body: "Our customers in Riyadh love this print. Calm, elegant and the voal quality is consistent between batches.", bought: "Marmer grey" },
			{ author: "Kurniasih", city: "Bandung", rating: 5, date: "2026-11-02", title: "Office favourite", body: "I wear it with grey and navy. Easy to fold and it does not crease.", bought: "Marmer grey" },
		],
	},
	{
		sku: "SK-ST-303",
		slug: "braga-warna-printed-satin-square",
		name: "Braga Warna Printed Satin Square",
		category: "satin",
		collection: "braga-tegel",
		finish: "Printed",
		price: 125_000,
		sizing: "one",
		sizes: SQUARE_SIZE,
		soldOutSizes: [],
		colours: [{ name: "Kaca patri multi", hex: "#2d6b66", image: 0, stock: 7 }],
		images: [{ src: "satin-warna", alt: "Close up of the Braga Warna satin square knotted at the chest, bright teal, gold and pink fans with an animal-print border", position: "50% 50%" }],
		material: "Armani silk satin, 100% polyester",
		dimensions: "115 x 115 cm",
		weight: 95,
		short: "Painted-glass fans in teal, gold and pink on a silky satin",
		overview:
			"Braga Warna takes the painted glass above Braga's old doorways and prints it in bright teal, gold and pink on silky satin. It is the statement square of the October collection, as striking knotted at the chest as it is worn as a hijab.",
		features: ["Bright painted-glass palette", "Fluid Armani satin", "Hand-rolled hem", "Only seven left from the October run"],
		care: SATIN_CARE,
		motif: "Kaca patri",
		added: "2026-10-03",
		sold: 293,
		rating: 4.8,
		reviewCount: 44,
		reviews: [
			{ author: "Vina Septiani", city: "Jakarta", rating: 5, date: "2026-10-18", title: "A statement", body: "So bright and happy. I wear it with all-white outfits.", bought: "Kaca patri multi" },
			{ author: "Eka Novitasari", city: "Medan", rating: 4, date: "2026-11-09", title: "Slippery but beautiful", body: "Satin needs an inner with grip, but the print is stunning.", bought: "Kaca patri multi" },
		],
	},

	/* ---------- Basics ---------- */
	{
		sku: "SK-VL-401",
		slug: "polos-voal-square",
		name: "Polos Voal Square",
		category: "voal",
		finish: "Plain",
		price: 59_000,
		sizing: "one",
		sizes: ["115 x 115 cm", "130 x 130 cm"],
		soldOutSizes: [],
		colours: [
			{ name: "Peach", hex: "#e8a99a", image: 0, stock: 73 },
			{ name: "Melati cream", hex: "#f4ecdf", stock: 88 },
			{ name: "Dusty rose", hex: "#c99a96", stock: 61 },
			{ name: "Pucuk teal", hex: "#2a5b57", stock: 34 },
			{ name: "Mocca", hex: "#8a6a55", stock: 45 },
			{ name: "Black", hex: "#1d1f1e", stock: 0 },
		],
		images: [{ src: "voal-peach", alt: "Polos voal square in peach with a neat front fold and a gold brooch, worn with a white blouse", position: "50% 25%" }],
		material: "Voal ultrafine, 100% polyester, 80s weave",
		dimensions: "115 x 115 cm or 130 x 130 cm",
		weight: 85,
		short: "Our plain voal square in six colours and two sizes",
		overview:
			"Polos is the plain voal square we print every collection on, sold undyed by motif in six colours. Choose 115 cm for a classic front fold, or 130 cm for longer styles that cover the chest.",
		features: ["Same ultrafine voal as our printed squares", "Two sizes: 115 cm and 130 cm", "Laser-cut, stitched edge", "Black restocks on 20 December"],
		care: VOAL_CARE,
		badge: "Bestseller",
		added: "2026-09-01",
		sold: 2_310,
		rating: 4.8,
		reviewCount: 412,
		reviews: [
			{ author: "Riana Putri", city: "Bandung", rating: 5, date: "2026-11-04", title: "Stock up", body: "I have five colours. The voal holds the fold all day and washes well.", bought: "Peach, 115 x 115 cm" },
			{ author: "Siti Maesaroh", city: "Tasikmalaya", rating: 5, date: "2026-11-18", title: "130 cm is perfect", body: "The bigger size covers my chest fully. I wish black was in stock.", bought: "Mocca, 130 x 130 cm" },
		],
	},
	{
		sku: "SK-ST-402",
		slug: "polos-satin-square",
		name: "Polos Satin Square",
		category: "satin",
		finish: "Plain",
		price: 69_000,
		sizing: "one",
		sizes: SQUARE_SIZE,
		soldOutSizes: [],
		colours: [
			{ name: "Champagne", hex: "#d9c3a0", image: 0, stock: 36 },
			{ name: "Cocoa", hex: "#4a3328", stock: 28 },
			{ name: "Dusty rose", hex: "#c99a96", stock: 19 },
		],
		images: [{ src: "satin-champagne", alt: "Two young women in a garden; one wears the Polos satin square in champagne, the other in cocoa", position: "35% 30%" }],
		material: "Silk satin, 100% polyester",
		dimensions: "115 x 115 cm",
		weight: 90,
		short: "A plain satin square with a soft sheen, for events and Lebaran",
		overview:
			"Polos Satin is the plain satin square for days that call for a little shine: Lebaran, weddings and graduations. Champagne and cocoa are the two colours our customers ask for most, with dusty rose new this season.",
		features: ["Soft sheen without looking plastic", "Drapes in a fluid line", "Hand-rolled hem", "Matches the Bergo Satin in the same colours"],
		care: SATIN_CARE,
		added: "2026-09-01",
		sold: 734,
		rating: 4.7,
		reviewCount: 136,
		reviews: [
			{ author: "Nadya Safira", city: "Bandung", rating: 5, date: "2026-10-05", title: "Graduation day", body: "Wore the champagne for my graduation. It looked elegant in every photo.", bought: "Champagne" },
			{ author: "Elis Suryani", city: "Sumedang", rating: 4, date: "2026-11-12", title: "Slips a little", body: "Pretty colour. Use a knit inner or it slides.", bought: "Cocoa" },
		],
	},
	{
		sku: "SK-PS-403",
		slug: "rayon-jersey-pashmina",
		name: "Rayon Jersey Pashmina",
		category: "pashmina",
		finish: "Plain",
		price: 65_000,
		sizing: "one",
		sizes: PASHMINA_SIZE,
		soldOutSizes: [],
		colours: [
			{ name: "Khaki", hex: "#b59c7a", image: 0, stock: 52 },
			{ name: "Lilac", hex: "#a98bb5", image: 1, stock: 23 },
			{ name: "Black", hex: "#1d1f1e", stock: 70 },
		],
		images: [
			{ src: "pashmina-khaki", alt: "Rayon jersey pashmina in khaki, worn with flowers tucked at the temple, looking up among green leaves", position: "50% 30%" },
			{ src: "pashmina-lavender", alt: "Rayon jersey pashmina in lilac with a matching dress, standing at a rail in a lit atrium", position: "50% 30%" },
		],
		material: "Jersey rayon, 95% rayon and 5% spandex",
		dimensions: "175 x 75 cm",
		weight: 150,
		short: "A stretchy, breathable jersey pashmina that never slips",
		overview:
			"Rayon Jersey is the pashmina for long days: soft, breathable and slightly stretchy, so it stays wrapped without pins. A favourite for commuting, teaching and travel.",
		features: ["Stretchy jersey that grips without pins", "Breathable rayon", "Wrinkle resistant", "Opaque in every colour"],
		care: JERSEY_CARE,
		added: "2026-09-01",
		sold: 868,
		rating: 4.8,
		reviewCount: 173,
		reviews: [
			{ author: "Ratna Dewi", city: "Cimahi", rating: 5, date: "2026-10-22", title: "Teacher's choice", body: "I teach all day and this pashmina never needs adjusting. Khaki is very neutral.", bought: "Khaki" },
			{ author: "Fadhila Rahma", city: "Padang", rating: 5, date: "2026-11-30", title: "Lilac is lovely", body: "Soft and the colour is exactly like the photo.", bought: "Lilac" },
		],
	},
	{
		sku: "SK-PS-404",
		slug: "pashmina-instan-tali",
		name: "Pashmina Instan Tali",
		category: "pashmina",
		finish: "Plain",
		price: 89_000,
		sizing: "one",
		sizes: ["185 x 70 cm"],
		soldOutSizes: [],
		colours: [
			{ name: "Baby pink", hex: "#e6b7b8", image: 0, stock: 26 },
			{ name: "Melati cream", hex: "#f4ecdf", stock: 32 },
			{ name: "Black", hex: "#1d1f1e", stock: 44 },
		],
		images: [{ src: "pashmina-pink", alt: "Pashmina Instan Tali in baby pink, worn wrapped and falling over the shoulder, with matching pink skirt", position: "50% 30%" }],
		material: "Ceruty babydoll with a jersey inner, 100% polyester",
		dimensions: "185 x 70 cm",
		weight: 140,
		short: "A pashmina with a sewn-in inner and ties: a full wrap in thirty seconds",
		overview:
			"Pashmina Instan Tali has a jersey inner sewn in and two ties at the back, so a full pashmina wrap takes thirty seconds and needs no pins. It is the most asked-for product on our morning live.",
		features: ["Sewn-in jersey inner with back ties", "No pins needed", "Long tail for a wrap or drape", "Fits head circumference 52 to 60 cm"],
		care: VOAL_CARE,
		added: "2026-10-15",
		sold: 1_020,
		rating: 4.8,
		reviewCount: 197,
		reviews: [
			{ author: "Intan Permatasari", city: "Bandung", rating: 5, date: "2026-11-08", title: "Life saver", body: "Morning rush solved. It looks like I spent ten minutes styling.", bought: "Baby pink" },
			{ author: "Munira", city: "Banjarmasin", rating: 4, date: "2026-12-02", title: "Ties are long enough", body: "Fits my bigger head comfortably. Good quality inner.", bought: "Black" },
		],
	},
	{
		sku: "SK-BG-405",
		slug: "maryam-non-pet-bergo",
		name: "Maryam Non-Pet Bergo",
		category: "bergo",
		finish: "Plain",
		price: 69_000,
		sizing: "fit",
		sizes: BERGO_SIZES,
		soldOutSizes: ["S"],
		colours: [
			{ name: "Black", hex: "#1d1f1e", image: 0, stock: 66 },
			{ name: "Navy", hex: "#22304a", stock: 30 },
			{ name: "Mocca", hex: "#8a6a55", stock: 25 },
		],
		images: [{ src: "bergo-black", alt: "Maryam non-pet bergo in black, worn with a grey check shirt, leaning on a stone wall", position: "50% 30%" }],
		material: "Jersey airflow, 90% polyester and 10% spandex",
		dimensions: "Front length 55 to 75 cm by size",
		weight: 120,
		short: "A soft instant bergo without a brow, for a flat, natural front",
		overview:
			"Maryam is an instant bergo without the padded brow (non-pet), for a flat and natural front that suits rounder faces and glasses. Airflow jersey stays cool and keeps its colour through many washes.",
		features: ["No padded brow, a flat natural front", "Works well with glasses", "Cool airflow jersey", "Four sizes"],
		care: JERSEY_CARE,
		added: "2026-09-01",
		sold: 1_410,
		rating: 4.7,
		reviewCount: 255,
		reviews: [
			{ author: "Ulfa Maulida", city: "Bandung", rating: 5, date: "2026-10-14", title: "Comfortable with glasses", body: "No brow pressing on my glasses. I bought black and navy.", bought: "Black, L" },
			{ author: "Neneng Hasanah", city: "Karawang", rating: 4, date: "2026-11-21", title: "Size S sold out", body: "Good quality. My daughter needs S and it is sold out, hopefully back soon.", bought: "Navy, M" },
		],
	},
	{
		sku: "SK-BG-406",
		slug: "sporty-jersey-bergo",
		name: "Sporty Jersey Bergo",
		category: "bergo",
		finish: "Plain",
		price: 59_000,
		sizing: "fit",
		sizes: ["M", "L"],
		soldOutSizes: [],
		colours: [
			{ name: "Navy", hex: "#22304a", image: 0, stock: 40 },
			{ name: "Black", hex: "#1d1f1e", stock: 52 },
			{ name: "Grey", hex: "#8c8a86", stock: 18 },
		],
		images: [{ src: "bergo-navy", alt: "Sporty jersey bergo in navy with a lace edge at the neck, worn with sunglasses on a city street", position: "50% 30%" }],
		material: "Jersey dry-fit, 88% polyester and 12% spandex",
		dimensions: "Front length 50 to 58 cm by size",
		weight: 95,
		short: "A shorter quick-dry bergo for sport, campus and motorbike rides",
		overview:
			"The Sporty bergo is cut shorter at the front and made from a quick-dry jersey, for running, campus days and rides on the back of an ojek. It stays in place under a helmet and dries fast.",
		features: ["Quick-dry, sweat-wicking jersey", "Shorter front for movement", "Fits under a helmet", "Fine lace trim at the neck"],
		care: JERSEY_CARE,
		added: "2026-10-01",
		sold: 590,
		rating: 4.6,
		reviewCount: 98,
		reviews: [
			{ author: "Della Agustina", city: "Bandung", rating: 5, date: "2026-11-03", title: "For my morning run", body: "Dries quickly and does not move. Navy hides sweat marks.", bought: "Navy, M" },
			{ author: "Sarah Fauziah", city: "Bogor", rating: 4, date: "2026-12-04", title: "Short at the front", body: "Good for sport but too short for me to wear to work.", bought: "Black, L" },
		],
	},
	{
		sku: "SK-BG-407",
		slug: "satin-instant-bergo",
		name: "Satin Instant Bergo",
		category: "bergo",
		finish: "Plain",
		price: 89_000,
		sizing: "fit",
		sizes: ["M", "L", "XL"],
		soldOutSizes: [],
		colours: [
			{ name: "Senja mauve", hex: "#a77c86", image: 0, stock: 21 },
			{ name: "Champagne", hex: "#d9c3a0", stock: 17 },
			{ name: "Cocoa", hex: "#4a3328", stock: 12 },
		],
		images: [{ src: "bergo-mauve", alt: "Satin instant bergo in mauve with a matching satin blouse, smiling outdoors with a phone in hand", position: "50% 30%" }],
		material: "Satin velvet face with a jersey lining",
		dimensions: "Front length 60 to 75 cm by size",
		weight: 150,
		short: "An instant bergo with a satin face, for events without the styling",
		overview:
			"The Satin bergo has the sheen of a satin square with the ease of an instant hijab. A jersey lining keeps it from slipping and stops the satin from feeling hot. Made for weddings, Lebaran and the office party.",
		features: ["Satin face with a breathable jersey lining", "Soft padded brow", "Matches the Polos Satin square", "Three sizes"],
		care: SATIN_CARE,
		added: "2026-11-20",
		sold: 344,
		rating: 4.8,
		reviewCount: 61,
		reviews: [
			{ author: "Yasmin Rahma", city: "Jakarta", rating: 5, date: "2026-11-29", title: "Event-ready in seconds", body: "Looks like a styled satin hijab but it is instant. The lining stops it slipping.", bought: "Senja mauve, L" },
			{ author: "Hilda Nuraini", city: "Bandung", rating: 5, date: "2026-12-06", title: "Matches the satin square", body: "I wear the champagne bergo with the champagne satin square as a layer. Beautiful.", bought: "Champagne, M" },
		],
	},
	{
		sku: "SK-BG-408",
		slug: "antem-voal-bergo",
		name: "Antem Voal Bergo",
		category: "bergo",
		finish: "Plain",
		price: 85_000,
		sizing: "fit",
		sizes: ["M", "L", "XL"],
		soldOutSizes: ["XL"],
		colours: [
			{ name: "Pasir beige", hex: "#d8c0a2", image: 0, stock: 33 },
			{ name: "Dusty rose", hex: "#c99a96", stock: 20 },
			{ name: "Black", hex: "#1d1f1e", stock: 41 },
		],
		images: [{ src: "bergo-beige", alt: "Antem voal bergo in sand beige with a crisp stitched brow, close portrait with a hand raised", position: "50% 30%" }],
		material: "Double-layer voal, 100% polyester",
		dimensions: "Front length 60 to 75 cm by size",
		weight: 130,
		short: "An instant voal bergo with a stitched, crisp brow that looks hand folded",
		overview:
			"Antem is our voal bergo with a sharp stitched brow (pet antem), so it looks like a hand-folded square but goes on in seconds. Two layers of voal keep it opaque and give it structure without weight.",
		features: ["Stitched pet antem brow that never flattens", "Double-layer voal, fully opaque", "Looks like a folded square", "Three sizes"],
		care: VOAL_CARE,
		added: "2026-10-20",
		sold: 702,
		rating: 4.8,
		reviewCount: 129,
		reviews: [
			{ author: "Rahmi Susanti", city: "Bandung", rating: 5, date: "2026-11-10", title: "Looks styled", body: "Everyone thinks I folded a square. It is instant and the brow stays sharp.", bought: "Pasir beige, L" },
			{ author: "Dian Puspitasari", city: "Semarang", rating: 4, date: "2026-12-01", title: "Bit warm at midday", body: "Double voal is a little warm in Semarang heat but beautiful.", bought: "Black, M" },
		],
	},
	{
		sku: "SK-IN-409",
		slug: "rajut-tube-inner",
		name: "Rajut Tube Inner",
		category: "inner",
		finish: "Plain",
		price: 35_000,
		sizing: "one",
		sizes: ["All size"],
		soldOutSizes: [],
		colours: [
			{ name: "Pasir beige", hex: "#d8c0a2", image: 0, stock: 120 },
			{ name: "Black", hex: "#1d1f1e", stock: 140 },
			{ name: "White", hex: "#f7f5f0", stock: 90 },
			{ name: "Mocca", hex: "#8a6a55", stock: 64 },
		],
		images: [{ src: "inner-beige", alt: "The Rajut tube inner in sand beige worn under a cream pashmina, seen through a ring light in a bright studio", position: "50% 30%" }],
		material: "Knit rib, 95% cotton and 5% spandex",
		dimensions: "Stretches to fit head circumference 50 to 60 cm",
		weight: 30,
		short: "A stretchy knit tube inner that grips satin and voal",
		overview:
			"The Rajut tube inner is a ribbed cotton knit that sits snugly under a square or pashmina and gives satin something to grip. It keeps hair fully covered and does not leave marks on the forehead.",
		features: ["Ribbed knit grips satin and voal", "Soft cotton, no forehead marks", "Fits head circumference 50 to 60 cm", "Four colours matched to our hijab"],
		care: JERSEY_CARE,
		added: "2026-09-01",
		sold: 3_120,
		rating: 4.9,
		reviewCount: 520,
		reviews: [
			{ author: "Mutiara Hapsari", city: "Bandung", rating: 5, date: "2026-11-01", title: "Satin finally stays", body: "Wearing my satin square over this inner, it does not move at all.", bought: "Black" },
			{ author: "Farah Nabilla", city: "Bekasi", rating: 5, date: "2026-11-26", title: "Bought five", body: "Cheap, comfortable and no headache after a full day.", bought: "Pasir beige" },
		],
	},
	{
		sku: "SK-IN-410",
		slug: "bandana-ninja-inner",
		name: "Bandana Ninja Inner",
		category: "inner",
		finish: "Plain",
		price: 39_000,
		sizing: "one",
		sizes: ["All size"],
		soldOutSizes: [],
		colours: [
			{ name: "Black", hex: "#1d1f1e", stock: 95 },
			{ name: "Pasir beige", hex: "#d8c0a2", image: 0, stock: 70 },
			{ name: "White", hex: "#f7f5f0", stock: 40 },
		],
		images: [{ src: "live-setup", alt: "A live host adjusting her phone on a ring light, wearing a beige pashmina over the Bandana Ninja inner", position: "60% 35%" }],
		material: "Jersey spandex, 90% polyester and 10% spandex",
		dimensions: "Fits head circumference 50 to 60 cm, with a neck flap",
		weight: 35,
		short: "A full-coverage inner with a neck flap and ear loops for glasses",
		overview:
			"The Bandana Ninja inner covers the hair, ears and neck in one piece, with small loops at the ears for glasses. It is the inner our live hosts wear under every pashmina.",
		features: ["Covers hair, ears and neck", "Ear loops for glasses", "Back tie for a firm fit", "Light jersey spandex"],
		care: JERSEY_CARE,
		added: "2026-09-01",
		sold: 1_860,
		rating: 4.8,
		reviewCount: 301,
		reviews: [
			{ author: "Lia Amelia", city: "Bandung", rating: 5, date: "2026-10-28", title: "Glasses-friendly", body: "The ear loops are such a small thing but my glasses finally sit right.", bought: "Black" },
			{ author: "Ismi Nurjanah", city: "Cianjur", rating: 4, date: "2026-11-24", title: "Warm on hot days", body: "Full coverage is great, just a little warm at midday.", bought: "Pasir beige" },
		],
	},

	/* ---------- Sekar Kecil, the girls' line ---------- */
	{
		sku: "SK-KC-501",
		slug: "sekar-kecil-jersey-bergo",
		name: "Sekar Kecil Jersey Bergo",
		category: "kecil",
		finish: "Plain",
		price: 49_000,
		sizing: "fit",
		sizes: GIRL_SIZES,
		soldOutSizes: [],
		colours: [
			{ name: "Lilac", hex: "#a98bb5", image: 0, stock: 34 },
			{ name: "Baby pink", hex: "#e6b7b8", stock: 29 },
			{ name: "Mint", hex: "#a9cdbb", stock: 18 },
		],
		images: [{ src: "kecil-lilac", alt: "A young girl in the Sekar Kecil jersey bergo in lilac with a pink jacket, standing in a doorway", position: "50% 30%" }],
		material: "Jersey premium, 92% cotton and 8% spandex",
		dimensions: "Front length 30 to 48 cm by age",
		weight: 70,
		short: "A soft cotton jersey bergo for girls, sized by age",
		overview:
			"The Sekar Kecil jersey bergo is made for girls who run, climb and forget they are wearing it. Soft cotton jersey, no pins and no sharp edges, with a little stretch at the chin so it is easy to pull on alone.",
		features: ["Soft cotton jersey, gentle on young skin", "No pins, no hard parts", "Easy to pull on alone", "Sized by age from 2 to 12 years"],
		care: JERSEY_CARE,
		badge: "New",
		added: "2026-12-01",
		sold: 310,
		rating: 4.9,
		reviewCount: 64,
		reviews: [
			{ author: "Ibu Rani", city: "Bandung", rating: 5, date: "2026-12-07", title: "My daughter puts it on herself", body: "She is four and can pull it on without help. Soft and the lilac is her favourite.", bought: "Lilac, 2 to 4 yrs" },
			{ author: "Ibu Fitri", city: "Depok", rating: 5, date: "2026-12-11", title: "Washes well", body: "Washed many times already and still soft. Size up if between ages.", bought: "Mint, 5 to 7 yrs" },
		],
	},
	{
		sku: "SK-KC-502",
		slug: "sekar-kecil-printed-voal-khimar",
		name: "Sekar Kecil Printed Voal Khimar",
		category: "kecil",
		finish: "Printed",
		price: 55_000,
		sizing: "fit",
		sizes: GIRL_SIZES,
		soldOutSizes: ["2 to 4 yrs"],
		colours: [{ name: "Kunyit yellow", hex: "#e3b75a", image: 0, stock: 22 }],
		images: [{ src: "kecil-yellow", alt: "A little girl in the Sekar Kecil voal khimar in turmeric yellow over an orange dress", position: "50% 25%" }],
		material: "Voal with a jersey cap, 100% polyester",
		dimensions: "Front length 35 to 50 cm by age",
		weight: 65,
		short: "A light voal khimar for girls with a sewn jersey cap",
		overview:
			"The Sekar Kecil khimar has a soft jersey cap sewn into a light voal layer, so it stays in place but floats like a grown-up square. Printed with a tiny jasmine from the Melati Senja drawings.",
		features: ["Sewn jersey cap keeps it in place", "Light voal outer layer", "Tiny jasmine print", "Sized by age"],
		care: VOAL_CARE,
		added: "2026-11-20",
		sold: 205,
		rating: 4.8,
		reviewCount: 41,
		reviews: [
			{ author: "Ibu Sari", city: "Cimahi", rating: 5, date: "2026-11-28", title: "For Friday school days", body: "Looks smart for school and she says it is not hot.", bought: "Kunyit yellow, 5 to 7 yrs" },
			{ author: "Ibu Dewi", city: "Bandung", rating: 4, date: "2026-12-05", title: "Smallest size sold out", body: "Lovely, but my younger one needs the 2 to 4 and it is gone.", bought: "Kunyit yellow, 8 to 10 yrs" },
		],
	},
	{
		sku: "SK-KC-503",
		slug: "sekar-kecil-two-tone-bergo",
		name: "Sekar Kecil Two-Tone Bergo",
		category: "kecil",
		finish: "Plain",
		price: 52_000,
		sizing: "fit",
		sizes: GIRL_SIZES,
		soldOutSizes: [],
		colours: [
			{ name: "Pink and navy", hex: "#d44a7a", image: 0, stock: 27 },
			{ name: "Mint and grey", hex: "#a9cdbb", stock: 14 },
		],
		images: [{ src: "kecil-pink", alt: "A girl making a peace sign in the Sekar Kecil two-tone bergo, a pink cap over a navy front, with mountains behind", position: "50% 30%" }],
		material: "Jersey premium, 92% cotton and 8% spandex",
		dimensions: "Front length 30 to 48 cm by age",
		weight: 75,
		short: "A playful two-colour bergo with a bow at the brow",
		overview:
			"The two-tone bergo pairs a bright cap with a darker front, finished with a small fabric bow at the brow. Cotton jersey keeps it cool on school trips and family outings.",
		features: ["Two-colour cotton jersey", "Fabric bow, sewn flat with no hard parts", "Stretchy chin for easy dressing", "Sized by age"],
		care: JERSEY_CARE,
		added: "2026-11-20",
		sold: 188,
		rating: 4.7,
		reviewCount: 33,
		reviews: [
			{ author: "Ibu Lina", city: "Garut", rating: 5, date: "2026-11-30", title: "She loves the bow", body: "Bright and cheerful. Good stitching.", bought: "Pink and navy, 8 to 10 yrs" },
			{ author: "Ibu Tari", city: "Bogor", rating: 4, date: "2026-12-08", title: "Colours a bit brighter", body: "The pink is brighter than on my screen but my daughter does not mind at all.", bought: "Pink and navy, 5 to 7 yrs" },
		],
	},
	{
		sku: "SK-KC-504",
		slug: "sekar-kecil-embroidered-bergo",
		name: "Sekar Kecil Embroidered Bergo",
		category: "kecil",
		finish: "Plain",
		price: 59_000,
		sizing: "fit",
		sizes: GIRL_SIZES,
		soldOutSizes: [],
		colours: [{ name: "Black with rose", hex: "#1d1f1e", image: 0, stock: 19 }],
		images: [{ src: "kecil-black", alt: "A smiling girl in the Sekar Kecil embroidered bergo, black with a rose-pink embroidered cap, against a brick wall", position: "50% 25%" }],
		material: "Jersey premium with cotton embroidery",
		dimensions: "Front length 35 to 50 cm by age",
		weight: 85,
		short: "A black bergo with a rose embroidered cap, for Eid and family events",
		overview:
			"The embroidered bergo has a cap of rose-pink cotton embroidery set into a long black jersey front. A small treat for Eid, weddings and family photographs, and soft enough to wear all day.",
		features: ["Rose cotton embroidery on the cap", "Long front that covers the chest", "Soft lining under the embroidery", "Sized by age"],
		care: ["Hand wash cold, inside out", "Dry in the shade", "Iron on low on the reverse, not on the embroidery", "Do not bleach"],
		added: "2026-11-25",
		sold: 142,
		rating: 4.9,
		reviewCount: 28,
		reviews: [
			{ author: "Ibu Nur", city: "Bandung", rating: 5, date: "2026-12-02", title: "For family photos", body: "Bought for her cousin's wedding. The embroidery is neat and not scratchy.", bought: "Black with rose, 8 to 10 yrs" },
			{ author: "Umm Khalid", city: "Riyadh", rating: 5, date: "2026-12-10", title: "Gift for my nieces", body: "Ordered through a reseller, very good quality for the price.", bought: "Black with rose, 11 to 12 yrs" },
		],
	},
];

export function productBySlug(slug: string): Product | undefined {
	return PRODUCTS.find((product) => product.slug === slug);
}

export function productBySku(sku: string): Product | undefined {
	return PRODUCTS.find((product) => product.sku === sku);
}

export const productPath = (product: Pick<Product, "slug">) => `/products/${product.slug}/`;

export function totalStock(product: Product): number {
	return product.colours.reduce((sum, colour) => sum + colour.stock, 0);
}

export function inStock(product: Product): boolean {
	return totalStock(product) > 0 && product.soldOutSizes.length < product.sizes.length;
}

/** Shop filter facets, built from the catalogue so they never list an empty option. */
export const PRICE_BANDS = [
	{ id: "under-60", label: "Under Rp 60.000", min: 0, max: 59_999 },
	{ id: "60-90", label: "Rp 60.000 to Rp 90.000", min: 60_000, max: 90_000 },
	{ id: "90-110", label: "Rp 90.000 to Rp 110.000", min: 90_001, max: 110_000 },
	{ id: "over-110", label: "Over Rp 110.000", min: 110_001, max: Number.POSITIVE_INFINITY },
] as const;

/** Colour families used by the shop filter; each colourway maps to one by name. */
export const COLOUR_FAMILIES = [
	{ id: "teal", label: "Teal and green", hex: "#2a5b57", match: ["teal", "sage", "mint", "kaca"] },
	{ id: "rose", label: "Rose and pink", hex: "#c99a96", match: ["rose", "blush", "pink", "peach", "magenta", "mauve"] },
	{ id: "cream", label: "Cream and white", hex: "#f4ecdf", match: ["cream", "white", "champagne", "pagi", "beige"] },
	{ id: "brown", label: "Brown and khaki", hex: "#8a6a55", match: ["brown", "mocca", "khaki", "cocoa", "terracotta", "kunyit", "tegel"] },
	{ id: "grey", label: "Grey and marble", hex: "#8c8a86", match: ["grey", "marmer"] },
	{ id: "purple", label: "Lilac and violet", hex: "#a98bb5", match: ["lilac", "violet"] },
	{ id: "dark", label: "Black and navy", hex: "#1d1f1e", match: ["black", "navy", "malam", "ink"] },
] as const;

export type ColourFamilyId = (typeof COLOUR_FAMILIES)[number]["id"];

export function colourFamilies(product: Product): ColourFamilyId[] {
	const families = new Set<ColourFamilyId>();
	for (const colour of product.colours) {
		const name = colour.name.toLowerCase();
		for (const family of COLOUR_FAMILIES) {
			if (family.match.some((word) => name.includes(word))) families.add(family.id);
		}
	}
	return [...families];
}
