/**
 * The Rayana catalogue: every product, its colours, sizes, stock, care and
 * reviews. Pages, the embedded client catalogue, JSON-LD and llms.txt all read
 * from here, so a price or a size is the same everywhere.
 */

export type CategoryId = "rayon-sets" | "kulot" | "hommy-pants" | "one-sets" | "blouses" | "tunics";

export interface Category {
	id: CategoryId;
	label: string;
	/** Short label for the category cards. */
	card: string;
	intro: string;
	photo: string;
	photoAlt: string;
	position?: string;
}

export const CATEGORIES: Category[] = [
	{
		id: "rayon-sets",
		label: "Rayon sets",
		card: "Rayon Sets",
		intro:
			"Matching tops and trousers cut from one roll of rayon, so the colour is identical from collar to hem. Office-ready with a blazer cut, soft enough for a long day on the KRL.",
		photo: "set-senja",
		photoAlt: "Woman in a terracotta rayon blazer and wide trousers standing by a stone wall",
		position: "50% 30%",
	},
	{
		id: "kulot",
		label: "Kulot",
		card: "Kulot",
		intro:
			"Wide-leg kulot with an elastic back waist and a flat front, in lengths that clear the ankle so they stay clean on wet pavements. Free hemming at our Bekasi store.",
		photo: "kulot-bayu",
		photoAlt: "Woman in a hijab wearing striped wide-leg kulot and a rust top",
		position: "50% 40%",
	},
	{
		id: "hommy-pants",
		label: "Hommy pants",
		card: "Hommy Pants",
		intro:
			"Relaxed pull-on trousers with a full elastic waist and deep pockets, for the house, the school run and the minimarket. One generous size and a jumbo size.",
		photo: "hommy-abu",
		photoAlt: "Woman in a hijab wearing grey hommy pants and a white top outside a house",
		position: "50% 45%",
	},
	{
		id: "one-sets",
		label: "One-sets",
		card: "One-Sets",
		intro:
			"Lounge sets you can open the door in: a boxy top and matching hommy pants in rayon or soft knit, washed before sewing so they do not shrink.",
		photo: "oneset-kinanti-terra",
		photoAlt: "Woman in a terracotta lounge set sitting on a cream armchair",
		position: "50% 45%",
	},
	{
		id: "blouses",
		label: "Blouses",
		card: "Blouses",
		intro:
			"Long-sleeve blouses with wudhu-friendly cuffs, hip-length hems that work over kulot and inner-friendly necklines. Most come in five sizes up to XXL.",
		photo: "blouse-nadira-1",
		photoAlt: "Woman in a black hijab and a sand-coloured blouse with chest pockets",
		position: "50% 25%",
	},
	{
		id: "tunics",
		label: "Tunics",
		card: "Tunics",
		intro:
			"Knee-length and midi tunics with side slits and room to move, sized as all size and jumbo so they fit through a pregnancy or a big lunch.",
		photo: "tunik-senja",
		photoAlt: "Woman in a terracotta cape tunic against a pale wall",
		position: "50% 30%",
	},
];

export const CATEGORY_LABEL: Record<CategoryId, string> = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.label])) as Record<CategoryId, string>;

export interface ProductImage {
	src: string;
	alt: string;
	position?: string;
	/** A zoomed crop of the same photo, to show the cloth. */
	detail?: boolean;
}

export interface ColorOption {
	name: string;
	hex: string;
	/** Index of this colour's first image in `images`; colours without a photo show as a swatch only. */
	image?: number;
	/** Sizes sold out in this colour. */
	soldOut?: string[];
}

export interface Review {
	author: string;
	city: string;
	rating: number;
	title: string;
	body: string;
	date: string;
	size: string;
}

export interface Product {
	sku: string;
	slug: string;
	name: string;
	category: CategoryId;
	price: number;
	/** The price before the Last Chance To Buy discount. */
	compareAt?: number;
	short: string;
	description: string;
	fabric: string;
	weight: number;
	colors: ColorOption[];
	sizes: string[];
	/** Units left across all sizes; under 10 shows "Low stock". */
	stock: number;
	/** Units sold since launch, used for Best Selling. */
	sold: number;
	isNew?: boolean;
	featured?: boolean;
	details: string[];
	care: string[];
	model: string;
	images: ProductImage[];
	rating: number;
	reviewCount: number;
	reviews: Review[];
	collab?: string;
	/** Size chart key in sizing.ts. */
	chart: "set" | "top" | "bottom" | "allsize";
}

const CARE_RAYON = [
	"Hand wash or machine wash on a gentle cycle in cold water, inside out",
	"Do not wring; roll in a towel and dry in the shade",
	"Iron on low heat while still slightly damp",
	"Do not bleach or tumble dry",
];

const CARE_KNIT = ["Machine wash cold in a laundry net", "Dry flat in the shade so it keeps its shape", "Do not iron the ribbing; steam if needed", "Do not bleach or tumble dry"];

export const PRODUCTS: Product[] = [
	/* ---------- Rayon sets ---------- */
	{
		sku: "RY-ST-001",
		slug: "senja-rayon-blazer-set",
		name: "Senja Rayon Blazer Set",
		category: "rayon-sets",
		price: 249_000,
		short: "Single-button rayon twill blazer with matching straight trousers in terracotta",
		description:
			"Our office set in the colour of the brand: a single-button blazer with real flap pockets and straight, mid-rise trousers, both cut from one roll of 220 gram rayon twill. The twill holds a crease but breathes like a shirt, so the set survives a full day in an air-conditioned office and the commute either side of it.",
		fabric: "Rayon twill, 220 g/m²",
		weight: 540,
		colors: [
			{ name: "Terracotta", hex: "#a4502f", image: 0, soldOut: ["XL"] },
			{ name: "Espresso", hex: "#3b2a22" },
		],
		sizes: ["S", "M", "L", "XL"],
		stock: 38,
		sold: 2140,
		featured: true,
		collab: "studio-nara",
		details: ["Blazer: single button, notch lapel, two flap pockets, lined to the waist", "Trousers: elastic back waist, side zip, straight leg", "Blazer length 70 cm, trouser length 98 cm in size M", "Sold as a set; pieces are not sold separately"],
		care: CARE_RAYON,
		model: "Model is 167 cm and wears size M",
		images: [
			{ src: "set-senja", alt: "Woman in the Senja blazer set in terracotta, standing by a grey stone wall", position: "50% 30%" },
			{ src: "set-senja", alt: "Close view of the rayon twill and flap pocket on the Senja blazer", position: "45% 45%", detail: true },
		],
		rating: 4.8,
		reviewCount: 214,
		reviews: [
			{ author: "Nadia P.", city: "Bekasi", rating: 5, title: "Looks far more expensive than it is", body: "Wore it to a client meeting and was asked where I had it tailored. The twill does not crease when I sit in the car for an hour.", date: "2026-11-02", size: "M" },
			{ author: "Rina A.", city: "Depok", rating: 5, title: "Colour is exactly like the photo", body: "Terracotta is warm but not orange. Trousers are long enough for me at 165 cm with low heels.", date: "2026-10-18", size: "M" },
			{ author: "Fitri H.", city: "Jakarta", rating: 4, title: "Size up if you layer", body: "I wear a long-sleeve inner under it, so L would have been more comfortable in the shoulders. Exchanged at Tebet the same day.", date: "2026-09-27", size: "M" },
		],
		chart: "set",
	},
	{
		sku: "RY-ST-002",
		slug: "kemuning-rayon-suit-set",
		name: "Kemuning Rayon Suit Set",
		category: "rayon-sets",
		price: 229_000,
		short: "Longline tie-waist jacket and wide trousers in butter-cream rayon linen look",
		description:
			"A longline jacket that ties at the waist and wide trousers that sit high on the hip, in a rayon with a dry linen hand. The jacket covers the hips, which our customers asked for, and the trousers have a full elastic back so they are comfortable from the morning meeting to the evening pengajian.",
		fabric: "Rayon linen look, 190 g/m²",
		weight: 500,
		colors: [
			{ name: "Butter", hex: "#e8d3a8", image: 0 },
			{ name: "Sand", hex: "#cdb28c" },
		],
		sizes: ["S", "M", "L", "XL"],
		stock: 52,
		sold: 3380,
		featured: true,
		details: ["Jacket: open front, self-tie belt, side slits, hip length", "Trousers: wide leg, high rise, elastic back waist, two side pockets", "Jacket length 78 cm, trouser length 100 cm in size M"],
		care: CARE_RAYON,
		model: "Model is 163 cm and wears size S",
		images: [
			{ src: "set-kemuning-1", alt: "Woman in a hijab wearing the Kemuning suit set in butter cream, leaning against a wooden wall", position: "50% 40%" },
			{ src: "set-kemuning-2", alt: "The Kemuning set worn sitting on a wooden ledge with white trainers", position: "50% 55%" },
		],
		rating: 4.9,
		reviewCount: 388,
		reviews: [
			{ author: "Siti M.", city: "Bekasi", rating: 5, title: "My office uniform now", body: "Bought butter and sand. The jacket covers my hips properly and the belt can be tied at the back.", date: "2026-11-21", size: "L" },
			{ author: "Dewi K.", city: "Bogor", rating: 5, title: "Soft and cool", body: "Feels like linen but does not wrinkle as badly. I commute by KRL and it still looks neat at 5 pm.", date: "2026-10-30", size: "M" },
		],
		chart: "set",
	},
	{
		sku: "RY-ST-003",
		slug: "lembayung-rayon-blazer-set",
		name: "Lembayung Rayon Blazer Set",
		category: "rayon-sets",
		price: 239_000,
		short: "Fitted blazer and culotte trousers in warm taupe rayon twill",
		description:
			"A neater blazer with a slightly fitted waist and a single button, paired with wide culotte trousers that end just above the ankle. Designed with Studio Nara for the Office Without Stiffness capsule, for women who want a suit that still lets them sit cross-legged on the musholla floor.",
		fabric: "Rayon twill, 220 g/m²",
		weight: 560,
		colors: [{ name: "Taupe", hex: "#9c8470", image: 0 }],
		sizes: ["S", "M", "L", "XL"],
		stock: 21,
		sold: 980,
		isNew: true,
		collab: "studio-nara",
		details: ["Blazer: single button, slightly fitted waist, welt pockets", "Culottes: wide leg, ankle length, elastic back", "Blazer length 66 cm, culotte length 92 cm in size M"],
		care: CARE_RAYON,
		model: "Model is 170 cm and wears size M",
		images: [{ src: "set-lembayung", alt: "Woman in a patterned headscarf wearing the taupe Lembayung blazer set on a sunny terrace", position: "50% 35%" }],
		rating: 4.7,
		reviewCount: 96,
		reviews: [
			{ author: "Ayu L.", city: "Tangerang", rating: 5, title: "Finally a suit that moves", body: "I can sit on the floor at the musholla without the trousers pulling. The taupe goes with every hijab I own.", date: "2026-11-28", size: "M" },
			{ author: "Maya S.", city: "Jakarta", rating: 4, title: "Runs slightly small at the waist", body: "The blazer waist is fitted, so I went up to L. Trousers are perfect.", date: "2026-11-12", size: "L" },
		],
		chart: "set",
	},
	{
		sku: "RY-ST-004",
		slug: "teduh-oversized-shirt-set",
		name: "Teduh Oversized Shirt Set",
		category: "rayon-sets",
		price: 199_000,
		compareAt: 279_000,
		short: "Oversized olive shirt and stone wide trousers, a two-tone rayon set",
		description:
			"A two-tone set: a dropped-shoulder olive shirt with a curved hem, and wide stone trousers. The shirt is long enough to wear untucked over the trousers, and both pieces are in our softest rayon viscose, which drapes instead of standing away from the body.",
		fabric: "Rayon viscose 30s, 145 g/m²",
		weight: 420,
		colors: [{ name: "Olive and stone", hex: "#6b6a4b", image: 0, soldOut: ["S"] }],
		sizes: ["S", "M", "L", "XL"],
		stock: 7,
		sold: 1620,
		details: ["Shirt: dropped shoulder, button front, curved hem, one chest pocket", "Trousers: wide leg, elastic waist with drawstring", "Shirt length 76 cm, trouser length 98 cm in size M"],
		care: CARE_RAYON,
		model: "Model is 168 cm and wears size M",
		images: [{ src: "set-teduh", alt: "Woman wearing an oversized olive shirt with wide stone trousers in a white studio", position: "50% 30%" }],
		rating: 4.6,
		reviewCount: 173,
		reviews: [
			{ author: "Lina W.", city: "Bandung", rating: 5, title: "So cool in the afternoon heat", body: "The viscose is thin but not see-through. I wear the shirt alone with jeans too.", date: "2026-10-09", size: "L" },
			{ author: "Indah R.", city: "Cikarang", rating: 4, title: "Trousers a little long", body: "I am 155 cm so I had them hemmed at the Bekasi store for free. Very happy after that.", date: "2026-09-14", size: "M" },
		],
		chart: "set",
	},
	{
		sku: "RY-ST-005",
		slug: "asri-shirt-and-kulot-set",
		name: "Asri Shirt and Kulot Set",
		category: "rayon-sets",
		price: 189_000,
		short: "Textured mocha shirt with ivory kulot, an easy weekend set",
		description:
			"A loose mocha shirt in a slub-textured rayon with ivory kulot in plain rayon twill. The shirt is short enough to tuck in the front, and the kulot have pockets deep enough for a phone.",
		fabric: "Slub rayon top, rayon twill kulot",
		weight: 440,
		colors: [
			{ name: "Mocha and ivory", hex: "#8a6a55", image: 0 },
			{ name: "Clay and ivory", hex: "#b06a4a" },
		],
		sizes: ["S", "M", "L", "XL"],
		stock: 44,
		sold: 1210,
		details: ["Shirt: camp collar, half-length sleeves, boxy fit", "Kulot: wide leg, elastic back waist, two deep pockets", "Shirt length 62 cm, kulot length 94 cm in size M"],
		care: CARE_RAYON,
		model: "Model is 165 cm and wears size S",
		images: [{ src: "set-asri", alt: "Smiling woman in a mocha textured shirt and ivory kulot in a sunlit field", position: "50% 30%" }],
		rating: 4.7,
		reviewCount: 142,
		reviews: [
			{ author: "Putri N.", city: "Bekasi", rating: 5, title: "Weekend favourite", body: "The pockets really fit my phone, which never happens. Washed it five times and the colour is the same.", date: "2026-11-05", size: "M" },
			{ author: "Yuni T.", city: "Semarang", rating: 4, title: "Shirt runs boxy", body: "Very relaxed fit. If you like it closer to the body, take one size down.", date: "2026-10-01", size: "S" },
		],
		chart: "set",
	},
	{
		sku: "RY-ST-006",
		slug: "gendis-crinkle-set",
		name: "Gendis Crinkle Set",
		category: "rayon-sets",
		price: 219_000,
		compareAt: 299_000,
		short: "Crinkle rayon shirt with a statement collar and matching wide trousers",
		description:
			"Our crinkle rayon set, woven with a permanent crinkle so it never needs ironing. The shirt has a long pointed collar you can wear over a blazer or under a cardigan, and the trousers fall straight and wide. Packs into a weekend bag and comes out looking the same.",
		fabric: "Crinkle rayon airflow, 160 g/m²",
		weight: 460,
		colors: [{ name: "Khaki", hex: "#7d6d55", image: 0, soldOut: ["S", "XL"] }],
		sizes: ["S", "M", "L", "XL"],
		stock: 6,
		sold: 1870,
		details: ["Shirt: oversized pointed collar, concealed placket, long sleeves", "Trousers: straight wide leg, elastic waist", "No ironing needed: the crinkle is set in the weave"],
		care: ["Hand wash cold and do not wring", "Twist lengthwise while damp to refresh the crinkle", "Dry hanging in the shade", "Never iron"],
		model: "Model is 172 cm and wears size M",
		images: [
			{ src: "set-gendis-1", alt: "Woman in a khaki crinkle shirt and trousers against a pale blue backdrop", position: "50% 30%" },
			{ src: "set-gendis-2", alt: "Low angle of the Gendis crinkle set showing the long white pointed collar", position: "50% 30%" },
		],
		rating: 4.6,
		reviewCount: 201,
		reviews: [
			{ author: "Sarah D.", city: "Jakarta", rating: 5, title: "Never ironed it once", body: "I travel for work twice a month. Rolled in a cabin bag, still perfect.", date: "2026-11-19", size: "M" },
			{ author: "Wulan F.", city: "Surabaya", rating: 4, title: "Collar is a statement", body: "Love it, but it is big. I sometimes tuck it inside a blazer.", date: "2026-10-22", size: "L" },
		],
		chart: "set",
	},
	{
		sku: "RY-ST-007",
		slug: "cempaka-belted-blazer-set",
		name: "Cempaka Belted Blazer Set",
		category: "rayon-sets",
		price: 239_000,
		short: "Belted mustard blazer and straight trousers for office days",
		description:
			"A softly structured blazer with a self belt and straight trousers in mustard rayon twill. The belt has two loops so it can sit at the natural waist or lower on the hip, and the blazer is long enough to cover the seat.",
		fabric: "Rayon twill, 220 g/m²",
		weight: 560,
		colors: [{ name: "Mustard", hex: "#c9a64a", image: 0 }],
		sizes: ["S", "M", "L", "XL"],
		stock: 29,
		sold: 760,
		isNew: true,
		collab: "studio-nara",
		details: ["Blazer: notch lapel, self belt with two loop heights, patch pockets", "Trousers: straight leg, elastic back, side zip", "Blazer length 74 cm, trouser length 98 cm in size M"],
		care: CARE_RAYON,
		model: "Model is 164 cm and wears size M",
		images: [{ src: "set-blazer-belt", alt: "Woman in a black hijab and glasses wearing a mustard belted blazer set in front of a beige curtain", position: "50% 35%" }],
		rating: 4.8,
		reviewCount: 64,
		reviews: [
			{ author: "Hana Z.", city: "Bekasi", rating: 5, title: "Bright without being loud", body: "The mustard is soft. I wear it with a cream hijab for Monday meetings.", date: "2026-12-01", size: "M" },
			{ author: "Ratna E.", city: "Jakarta", rating: 5, title: "Fits like it was made for me", body: "I am pear-shaped and the jacket covers everything. Belt loops at two heights are a good idea.", date: "2026-11-23", size: "L" },
		],
		chart: "set",
	},

	/* ---------- Kulot ---------- */
	{
		sku: "RY-KL-001",
		slug: "bayu-striped-kulot",
		name: "Bayu Striped Kulot",
		category: "kulot",
		price: 149_000,
		short: "Black and ivory pinstripe wide kulot with a high waist",
		description:
			"Pinstripe kulot in a heavier rayon twill that does not cling, with a high flat front and an elastic back. The stripes run long so the legs look longer, which is the whole point. Printed for the Kebun Belakang capsule with Lintang Ayu.",
		fabric: "Printed rayon twill, 200 g/m²",
		weight: 320,
		colors: [{ name: "Ink stripe", hex: "#2b2622", image: 0 }],
		sizes: ["S", "M", "L", "XL", "XXL"],
		stock: 33,
		sold: 2450,
		featured: true,
		collab: "lintang-ayu",
		details: ["High flat front with an elastic back", "Two side pockets", "Length 96 cm in size M; free hemming at the Bekasi store"],
		care: CARE_RAYON,
		model: "Model is 160 cm and wears size S",
		images: [{ src: "kulot-bayu", alt: "Woman in a hijab and black hat wearing striped wide kulot with a rust top", position: "50% 40%" }],
		rating: 4.8,
		reviewCount: 312,
		reviews: [
			{ author: "Dina R.", city: "Bekasi", rating: 5, title: "Makes me look taller", body: "I am 152 cm and the stripes really help. Hemmed for free in 20 minutes.", date: "2026-11-15", size: "S" },
			{ author: "Tari S.", city: "Malang", rating: 5, title: "Good thickness", body: "Not see-through even in white light. The waist is comfortable after a big lunch.", date: "2026-10-27", size: "M" },
		],
		chart: "bottom",
	},
	{
		sku: "RY-KL-002",
		slug: "daun-wide-kulot",
		name: "Daun Wide Kulot",
		category: "kulot",
		price: 139_000,
		short: "Forest green flared kulot with a soft pleated front",
		description:
			"Very wide kulot in forest green with two soft pleats at the front so the fabric swings when you walk. The hem is slightly curved at the sides, which keeps the line clean over sandals.",
		fabric: "Rayon twill, 200 g/m²",
		weight: 310,
		colors: [
			{ name: "Forest", hex: "#3d4a32", image: 0 },
			{ name: "Black", hex: "#1f1b19" },
			{ name: "Terracotta", hex: "#a4502f" },
		],
		sizes: ["S", "M", "L", "XL", "XXL"],
		stock: 58,
		sold: 1390,
		details: ["Two front pleats, full elastic back", "Curved side hems", "Length 95 cm in size M"],
		care: CARE_RAYON,
		model: "Model is 169 cm and wears size M",
		images: [{ src: "kulot-daun", alt: "Back view of a woman in a white knit top and forest green wide kulot on a white background", position: "50% 55%" }],
		rating: 4.7,
		reviewCount: 158,
		reviews: [
			{ author: "Lestari P.", city: "Yogyakarta", rating: 5, title: "Swishy in the best way", body: "The pleats make them move beautifully. I bought the black one too.", date: "2026-11-08", size: "M" },
			{ author: "Agnes T.", city: "Bekasi", rating: 4, title: "Very wide", body: "They are really wide, so not for windy days on a motorbike. Lovely otherwise.", date: "2026-09-30", size: "L" },
		],
		chart: "bottom",
	},
	{
		sku: "RY-KL-003",
		slug: "pasir-pleated-kulot",
		name: "Pasir Pleated Kulot",
		category: "kulot",
		price: 159_000,
		short: "Camel high-waist pleated kulot with a side slit hem",
		description:
			"Our most tailored kulot: a high waistband with two deep pleats, a concealed side zip and small side slits at the hem. Camel goes with black, white, denim and every shade of brown in your wardrobe.",
		fabric: "Rayon twill, 220 g/m²",
		weight: 340,
		colors: [
			{ name: "Camel", hex: "#b88f6a", image: 0 },
			{ name: "Black", hex: "#1f1b19" },
		],
		sizes: ["S", "M", "L", "XL", "XXL"],
		stock: 41,
		sold: 1940,
		featured: true,
		details: ["High waistband, two deep front pleats", "Concealed side zip, elastic back panel", "Side slits at the hem, length 100 cm in size M"],
		care: CARE_RAYON,
		model: "Model is 172 cm and wears size S",
		images: [
			{ src: "kulot-pasir-1", alt: "Woman in a hat and a cropped top wearing camel pleated kulot on a white background", position: "50% 55%" },
			{ src: "kulot-pasir-2", alt: "Front view of the camel Pasir kulot showing the high waistband and pleats", position: "50% 55%" },
		],
		rating: 4.8,
		reviewCount: 226,
		reviews: [
			{ author: "Vina A.", city: "Jakarta", rating: 5, title: "Looks like trousers from a mall brand", body: "The pleats stay sharp after washing if you iron while damp.", date: "2026-11-25", size: "M" },
			{ author: "Nur H.", city: "Bekasi", rating: 5, title: "Perfect for work", body: "Bought two colours. The side zip lies flat, no bump.", date: "2026-10-12", size: "L" },
		],
		chart: "bottom",
	},
	{
		sku: "RY-KL-004",
		slug: "embun-wide-kulot",
		name: "Embun Wide Kulot",
		category: "kulot",
		price: 129_000,
		compareAt: 179_000,
		short: "Ivory wide kulot with a flat waistband, lined to the knee",
		description:
			"White trousers that are not see-through: the Embun kulot is lined to the knee with a fine rayon voile. The waistband is flat at the front with elastic at the back, and the legs are wide and straight.",
		fabric: "Rayon twill with rayon voile lining",
		weight: 330,
		colors: [{ name: "Ivory", hex: "#efe8dc", image: 0 }],
		sizes: ["S", "M", "L", "XL", "XXL"],
		stock: 9,
		sold: 1150,
		details: ["Lined to the knee so it is not see-through", "Flat front, elastic back", "Length 97 cm in size M"],
		care: ["Wash with whites only, cold water", "Dry in the shade so the ivory does not yellow", "Iron on low heat", "Do not bleach"],
		model: "Model is 166 cm and wears size M",
		images: [{ src: "kulot-embun", alt: "Woman in a black hijab and jacket sitting on a wooden chair in ivory wide kulot", position: "50% 55%" }],
		rating: 4.6,
		reviewCount: 119,
		reviews: [
			{ author: "Mira J.", city: "Depok", rating: 5, title: "Really not see-through", body: "The lining makes all the difference. Wore them to a wedding with a black blouse.", date: "2026-11-03", size: "M" },
			{ author: "Eka B.", city: "Bekasi", rating: 4, title: "Gets dirty fast", body: "It is white, of course. Washes well though.", date: "2026-10-05", size: "L" },
		],
		chart: "bottom",
	},
	{
		sku: "RY-KL-005",
		slug: "kopi-wide-trouser-kulot",
		name: "Kopi Wide Trouser Kulot",
		category: "kulot",
		price: 149_000,
		short: "Dark coffee kulot with a trouser waistband and belt loops",
		description:
			"Kulot dressed as trousers: a proper waistband with belt loops, a hook and zip front and front creases pressed in at the workshop. Coffee brown is our answer to black that does not show lint.",
		fabric: "Rayon twill, 220 g/m²",
		weight: 350,
		colors: [
			{ name: "Coffee", hex: "#4a2f24", image: 0 },
			{ name: "Black", hex: "#1f1b19" },
		],
		sizes: ["S", "M", "L", "XL", "XXL"],
		stock: 36,
		sold: 880,
		details: ["Belt loops, hook and zip front", "Pressed front creases", "Length 100 cm in size M"],
		care: CARE_RAYON,
		model: "Model is 170 cm and wears size M",
		images: [{ src: "kulot-kopi", alt: "Woman sitting on a white block wearing coffee brown wide kulot and a white blouse", position: "50% 50%" }],
		rating: 4.7,
		reviewCount: 87,
		reviews: [
			{ author: "Citra L.", city: "Jakarta", rating: 5, title: "Smart enough for the office", body: "With a belt it looks like tailored trousers. Very comfortable for sitting all day.", date: "2026-11-17", size: "M" },
			{ author: "Rahma K.", city: "Bekasi", rating: 4, title: "No elastic", body: "Note there is no elastic at the back on this one. Size chart was accurate.", date: "2026-10-20", size: "L" },
		],
		chart: "bottom",
	},
	{
		sku: "RY-KL-006",
		slug: "krem-high-waist-kulot",
		name: "Krem High-Waist Kulot",
		category: "kulot",
		price: 139_000,
		short: "Cream high-waist kulot with a tapered ankle",
		description:
			"A slimmer kulot that narrows a little at the ankle, with a high paper-bag waist and a fabric belt. Made for the Office Without Stiffness capsule with Studio Nara, to wear under blazers and long blouses.",
		fabric: "Rayon twill, 200 g/m²",
		weight: 310,
		colors: [{ name: "Cream", hex: "#ddd0bb", image: 0 }],
		sizes: ["S", "M", "L", "XL", "XXL"],
		stock: 47,
		sold: 640,
		isNew: true,
		collab: "studio-nara",
		details: ["Paper-bag high waist with fabric belt", "Slightly tapered leg", "Length 96 cm in size M"],
		care: CARE_RAYON,
		model: "Model is 168 cm and wears size M",
		images: [{ src: "kulot-krem", alt: "Woman with long braids in a cream shirt and cream high-waist kulot against a grey wall", position: "50% 45%" }],
		rating: 4.6,
		reviewCount: 52,
		reviews: [
			{ author: "Shinta M.", city: "Bandung", rating: 5, title: "Neat under a blazer", body: "Less volume than normal kulot, which I prefer for meetings.", date: "2026-12-02", size: "M" },
			{ author: "Oktavia R.", city: "Bekasi", rating: 4, title: "Belt is long", body: "I tie it twice. Fabric is good quality.", date: "2026-11-20", size: "S" },
		],
		chart: "bottom",
	},

	/* ---------- Hommy pants ---------- */
	{
		sku: "RY-HP-001",
		slug: "santai-hommy-pants",
		name: "Santai Hommy Pants",
		category: "hommy-pants",
		price: 89_000,
		short: "Stone pleated hommy pants with a soft elastic waist",
		description:
			"The pair we make the most of. Pull-on hommy pants with a fully elastic waist that does not dig in, two front tucks for shape and pockets deep enough for keys and a phone. Smart enough for the minimarket, soft enough to sleep in.",
		fabric: "Rayon viscose 30s, 145 g/m²",
		weight: 240,
		colors: [
			{ name: "Stone", hex: "#cfc6b8", image: 0 },
			{ name: "Black", hex: "#1f1b19" },
			{ name: "Navy", hex: "#283247" },
			{ name: "Mocha", hex: "#8a6a55" },
		],
		sizes: ["All size", "Jumbo"],
		stock: 140,
		sold: 6420,
		featured: true,
		details: ["Full elastic waist, 64 to 96 cm in all size", "Two front tucks, two side pockets", "Length 95 cm"],
		care: CARE_RAYON,
		model: "Model is 165 cm and wears all size",
		images: [
			{ src: "hommy-detail", alt: "Close view of stone-coloured pleated hommy pants with a hand in the side pocket", position: "50% 45%" },
		],
		rating: 4.9,
		reviewCount: 1204,
		reviews: [
			{ author: "Yanti S.", city: "Bekasi", rating: 5, title: "Own five pairs", body: "I live in these. The elastic has not gone loose after a year.", date: "2026-11-30", size: "All size" },
			{ author: "Bunga A.", city: "Medan", rating: 5, title: "Jumbo really fits", body: "Finally hommy pants that fit my hips without pulling at the pockets.", date: "2026-11-11", size: "Jumbo" },
		],
		chart: "allsize",
	},
	{
		sku: "RY-HP-002",
		slug: "rumah-baggy-hommy-pants",
		name: "Rumah Baggy Hommy Pants",
		category: "hommy-pants",
		price: 99_000,
		short: "Slate grey baggy hommy pants with cuffed ankles",
		description:
			"Baggy hommy pants with elastic cuffs at the ankle, so they stay off the floor at home and out of the bicycle chain outside it. In a slightly heavier rayon that keeps its colour wash after wash.",
		fabric: "Rayon viscose 40s, 160 g/m²",
		weight: 260,
		colors: [
			{ name: "Slate", hex: "#8b8780", image: 0 },
			{ name: "Black", hex: "#1f1b19" },
		],
		sizes: ["All size", "Jumbo"],
		stock: 96,
		sold: 3150,
		details: ["Full elastic waist with drawstring", "Elastic ankle cuffs", "Two side pockets, one back pocket"],
		care: CARE_RAYON,
		model: "Model is 162 cm and wears all size",
		images: [{ src: "hommy-abu", alt: "Woman in a light hijab and white blouse wearing slate grey baggy pants outside a white house", position: "50% 45%" }],
		rating: 4.8,
		reviewCount: 642,
		reviews: [
			{ author: "Nita P.", city: "Bekasi", rating: 5, title: "Perfect for the school run", body: "The cuffs mean I can ride my motorbike without worrying.", date: "2026-11-26", size: "All size" },
			{ author: "Rani O.", city: "Palembang", rating: 4, title: "Slightly short for tall women", body: "I am 172 cm and they sit at the ankle. With the cuffs it still works.", date: "2026-10-14", size: "All size" },
		],
		chart: "allsize",
	},
	{
		sku: "RY-HP-003",
		slug: "kotak-checked-hommy-pants",
		name: "Kotak Checked Hommy Pants",
		category: "hommy-pants",
		price: 109_000,
		compareAt: 159_000,
		short: "Brown checked straight hommy pants that pass for trousers",
		description:
			"Hommy pants that look like checked trousers from a distance: a straight leg, a flat front panel and the elastic hidden at the back. Our way of making the comfortable pair presentable for a casual Friday.",
		fabric: "Yarn-dyed rayon check, 180 g/m²",
		weight: 290,
		colors: [{ name: "Brown check", hex: "#5a4235", image: 0 }],
		sizes: ["All size", "Jumbo"],
		stock: 8,
		sold: 1720,
		details: ["Flat front panel, elastic back", "Straight leg", "Two side pockets, length 96 cm"],
		care: CARE_RAYON,
		model: "Model is 158 cm and wears all size",
		images: [{ src: "hommy-kotak", alt: "Woman in a hijab and glasses wearing brown checked trousers on a garden path at sunset", position: "50% 50%" }],
		rating: 4.7,
		reviewCount: 233,
		reviews: [
			{ author: "Intan G.", city: "Bogor", rating: 5, title: "Casual Friday sorted", body: "Nobody at work believed they had an elastic waist.", date: "2026-11-09", size: "All size" },
			{ author: "Wati N.", city: "Bekasi", rating: 4, title: "Check is smaller in person", body: "Still nice. Fabric is heavier than the plain hommy pants.", date: "2026-10-03", size: "Jumbo" },
		],
		chart: "allsize",
	},

	/* ---------- One-sets ---------- */
	{
		sku: "RY-OS-001",
		slug: "kinanti-lounge-one-set",
		name: "Kinanti Lounge One-Set",
		category: "one-sets",
		price: 179_000,
		short: "Henley top and wide pants in soft rayon jersey, two colours",
		description:
			"A lounge set in a soft rayon jersey with a henley neckline and long sleeves, paired with wide pull-on pants. Each colour is dyed separately, so pick your colour first: Terracotta and Sky have different sizes left in stock.",
		fabric: "Rayon spandex jersey, 200 g/m²",
		weight: 480,
		colors: [
			{ name: "Terracotta", hex: "#b4664e", image: 0, soldOut: ["S"] },
			{ name: "Sky", hex: "#a9c3d6", image: 1, soldOut: ["XL"] },
		],
		sizes: ["S", "M", "L", "XL"],
		stock: 34,
		sold: 2680,
		featured: true,
		details: ["Top: henley neckline with four buttons, long sleeves", "Pants: wide leg, full elastic waist", "Top length 66 cm, pants length 97 cm in size M"],
		care: CARE_KNIT,
		model: "Model is 170 cm and wears size XL",
		images: [
			{ src: "oneset-kinanti-terra", alt: "Woman with long braids in the terracotta Kinanti set sitting on a cream armchair beside a clothing rail", position: "50% 50%" },
			{ src: "oneset-kinanti-sky", alt: "The Kinanti lounge set in sky blue, worn sitting cross-legged on a cream armchair", position: "50% 50%" },
		],
		rating: 4.9,
		reviewCount: 455,
		reviews: [
			{ author: "Grace M.", city: "Jakarta", rating: 5, title: "Softest thing I own", body: "Bought terracotta, then came back for sky. The jersey does not pill.", date: "2026-11-29", size: "XL" },
			{ author: "Ani S.", city: "Bekasi", rating: 5, title: "Wear it to open the door", body: "Decent enough to receive guests in. Stretchy and cool.", date: "2026-11-06", size: "L" },
		],
		chart: "set",
	},
	{
		sku: "RY-OS-002",
		slug: "sage-sleep-and-lounge-set",
		name: "Sage Sleep and Lounge Set",
		category: "one-sets",
		price: 169_000,
		short: "Collared button-up shirt and pants in sage rayon, piped edges",
		description:
			"A classic collared set in sage rayon with contrast piping, as good for sleeping as for a slow Sunday. Printed with a quiet leaf texture for the Kebun Belakang capsule.",
		fabric: "Rayon viscose 30s, 145 g/m²",
		weight: 380,
		colors: [{ name: "Sage", hex: "#8c9a7c", image: 0 }],
		sizes: ["S", "M", "L", "XL"],
		stock: 27,
		sold: 1330,
		collab: "lintang-ayu",
		details: ["Shirt: notch collar, piped edges, chest pocket", "Pants: elastic waist with drawstring, wide leg", "Shirt length 68 cm, pants length 98 cm in size M"],
		care: CARE_RAYON,
		model: "Model is 168 cm and wears size M",
		images: [{ src: "oneset-sage", alt: "Woman with long hair in a sage shirt and pants sitting on a rattan bench beside a plant", position: "50% 40%" }],
		rating: 4.8,
		reviewCount: 187,
		reviews: [
			{ author: "Melati F.", city: "Bandung", rating: 5, title: "Hotel pyjama feeling", body: "Cool in the night. The piping looks expensive.", date: "2026-11-14", size: "M" },
			{ author: "Dian A.", city: "Bekasi", rating: 4, title: "Long trousers", body: "Rolled the hem once. Otherwise perfect.", date: "2026-10-24", size: "S" },
		],
		chart: "set",
	},
	{
		sku: "RY-OS-003",
		slug: "rajut-cardigan-one-set",
		name: "Rajut Cardigan One-Set",
		category: "one-sets",
		price: 229_000,
		short: "Ribbed grey cardigan and wide ribbed pants, a soft knit set",
		description:
			"A ribbed knit cardigan with matching wide pants for air-conditioned offices and rainy-season evenings. The knit is a rayon blend, so it stays cool on the skin and does not itch.",
		fabric: "Rayon nylon rib knit",
		weight: 620,
		colors: [
			{ name: "Mist grey", hex: "#b9b6b0", image: 0 },
			{ name: "Oat", hex: "#d8cbb4" },
		],
		sizes: ["S", "M", "L", "XL"],
		stock: 19,
		sold: 540,
		isNew: true,
		details: ["Cardigan: long line, dropped shoulder, no buttons", "Pants: wide ribbed leg, full elastic waist", "Cardigan length 80 cm, pants length 98 cm in size M"],
		care: CARE_KNIT,
		model: "Model is 163 cm and wears size S",
		images: [{ src: "oneset-rajut", alt: "Woman in a grey ribbed cardigan and wide knit pants holding a cup by a sunny window", position: "50% 45%" }],
		rating: 4.6,
		reviewCount: 48,
		reviews: [
			{ author: "Kartika P.", city: "Jakarta", rating: 5, title: "Office freezer survival", body: "I keep the cardigan at my desk and wear the full set on WFH days.", date: "2026-12-03", size: "M" },
			{ author: "Selvi D.", city: "Bekasi", rating: 4, title: "Heavier than expected", body: "Warm, so maybe not for a hot afternoon. Lovely quality.", date: "2026-11-22", size: "S" },
		],
		chart: "set",
	},

	/* ---------- Blouses ---------- */
	{
		sku: "RY-BL-001",
		slug: "nadira-pocket-blouse",
		name: "Nadira Pocket Blouse",
		category: "blouses",
		price: 139_000,
		short: "Sand utility blouse with chest pockets and a tie at the side",
		description:
			"A utility blouse in sand rayon twill with two flap chest pockets, balloon sleeves and a tie at the side seam you can knot or leave loose. The hem covers the hips, and the cuffs button open wide enough to roll up for wudhu.",
		fabric: "Rayon twill, 200 g/m²",
		weight: 260,
		colors: [
			{ name: "Sand", hex: "#c8a47e", image: 0 },
			{ name: "Black", hex: "#1f1b19" },
			{ name: "Sage", hex: "#8c9a7c" },
		],
		sizes: ["S", "M", "L", "XL", "XXL"],
		stock: 64,
		sold: 2930,
		featured: true,
		details: ["Two flap chest pockets, side tie", "Balloon sleeves with wide button cuffs", "Length 74 cm in size M"],
		care: CARE_RAYON,
		model: "Model is 165 cm and wears size M",
		images: [
			{ src: "blouse-nadira-1", alt: "Woman in a black hijab wearing the sand Nadira blouse with flap pockets in a parking garage", position: "50% 25%" },
			{ src: "blouse-nadira-2", alt: "The Nadira blouse worn with flared jeans, showing the side tie", position: "50% 35%" },
		],
		rating: 4.8,
		reviewCount: 347,
		reviews: [
			{ author: "Farah N.", city: "Bekasi", rating: 5, title: "Cuffs roll up easily", body: "Sounds small but for wudhu at the office this is everything.", date: "2026-11-27", size: "M" },
			{ author: "Lia S.", city: "Jakarta", rating: 5, title: "Great with jeans", body: "Covers my hips, pockets are real. Bought sand and black.", date: "2026-11-01", size: "L" },
		],
		chart: "top",
	},
	{
		sku: "RY-BL-002",
		slug: "melati-embroidered-blouse",
		name: "Melati Embroidered Blouse",
		category: "blouses",
		price: 169_000,
		short: "Latte blouse with tone-on-tone jasmine embroidery and covered buttons",
		description:
			"Our dressiest blouse: tone-on-tone jasmine embroidery over the whole front, a mandarin collar and a row of fabric-covered buttons. Wear it for Lebaran visits, a family wedding or the Friday office lunch.",
		fabric: "Embroidered rayon dobby, 170 g/m²",
		weight: 240,
		colors: [
			{ name: "Latte", hex: "#c7ad94", image: 0 },
			{ name: "Ivory", hex: "#efe8dc" },
		],
		sizes: ["S", "M", "L", "XL", "XXL"],
		stock: 23,
		sold: 1080,
		details: ["Tone-on-tone jasmine embroidery", "Mandarin collar, covered buttons", "Puffed long sleeves, length 70 cm in size M"],
		care: ["Hand wash cold, inside out", "Do not wring or scrub the embroidery", "Iron on the reverse side on low heat", "Do not bleach"],
		model: "Model is 160 cm and wears size S",
		images: [{ src: "blouse-melati", alt: "Woman with dark hair in a latte blouse with jasmine embroidery and covered buttons", position: "50% 35%" }],
		rating: 4.9,
		reviewCount: 163,
		reviews: [
			{ author: "Ika W.", city: "Surabaya", rating: 5, title: "Wore it for Lebaran", body: "So many compliments. The embroidery is neat on the inside too.", date: "2026-10-19", size: "M" },
			{ author: "Fina R.", city: "Bekasi", rating: 5, title: "Elegant", body: "Pairs with the Pasir kulot perfectly.", date: "2026-09-29", size: "L" },
		],
		chart: "top",
	},
	{
		sku: "RY-BL-003",
		slug: "kenanga-balloon-sleeve-blouse",
		name: "Kenanga Balloon Sleeve Blouse",
		category: "blouses",
		price: 129_000,
		compareAt: 199_000,
		short: "White rayon blouse with balloon sleeves and a smocked cuff",
		description:
			"A white rayon blouse with full balloon sleeves gathered into smocked cuffs that hold wherever you push them. The body is straight and the hem curved, long enough to wear over kulot.",
		fabric: "Rayon viscose 30s, 145 g/m²",
		weight: 210,
		colors: [{ name: "White", hex: "#f7f4ee", image: 0, soldOut: ["S"] }],
		sizes: ["S", "M", "L", "XL", "XXL"],
		stock: 5,
		sold: 1560,
		details: ["Balloon sleeves with smocked cuffs", "Round neck with a short placket", "Curved hem, length 72 cm in size M"],
		care: ["Wash with whites only, cold water", "Dry in the shade", "Iron on low heat", "Do not bleach"],
		model: "Model is 158 cm and wears size M",
		images: [{ src: "blouse-kenanga", alt: "Smiling woman in a grey hijab and a white balloon-sleeve blouse against a wooden wall", position: "50% 30%" }],
		rating: 4.7,
		reviewCount: 204,
		reviews: [
			{ author: "Sari L.", city: "Bekasi", rating: 5, title: "Sleeves stay up", body: "Smocked cuffs are clever. Not see-through with a nude inner.", date: "2026-11-18", size: "M" },
			{ author: "Tia H.", city: "Makassar", rating: 4, title: "Light and airy", body: "Perfect for Makassar heat. A touch wide for me.", date: "2026-10-08", size: "M" },
		],
		chart: "top",
	},
	{
		sku: "RY-BL-004",
		slug: "lapang-oversized-shirt",
		name: "Lapang Oversized Shirt",
		category: "blouses",
		price: 119_000,
		short: "Crisp white oversized shirt in rayon poplin, long enough to cover",
		description:
			"The white shirt for women who wear a hijab: an oversized fit with a high second button, a back yoke pleat for movement and a long curved hem that covers the seat. Rayon poplin is cooler than cotton and does not go see-through when you sweat.",
		fabric: "Rayon poplin, 130 g/m²",
		weight: 220,
		colors: [
			{ name: "White", hex: "#f7f4ee", image: 0 },
			{ name: "Powder blue", hex: "#b7c8d8" },
			{ name: "Black", hex: "#1f1b19" },
		],
		sizes: ["S", "M", "L", "XL", "XXL"],
		stock: 82,
		sold: 2210,
		details: ["Oversized fit with dropped shoulders", "Back yoke pleat, high second button", "Long curved hem, length 80 cm in size M"],
		care: CARE_RAYON,
		model: "Model is 165 cm and wears size S",
		images: [{ src: "blouse-oversize", alt: "Young woman in a dusty pink hijab and a white oversized shirt on a white background", position: "50% 30%" }],
		rating: 4.8,
		reviewCount: 291,
		reviews: [
			{ author: "Nabila Q.", city: "Bekasi", rating: 5, title: "Covers everything", body: "Long enough to wear with leggings for sport. Not see-through.", date: "2026-11-24", size: "M" },
			{ author: "Amel J.", city: "Jakarta", rating: 5, title: "Cool fabric", body: "Cooler than my cotton shirts. Irons easily.", date: "2026-10-29", size: "L" },
		],
		chart: "top",
	},
	{
		sku: "RY-BL-005",
		slug: "dahlia-floral-blouse",
		name: "Dahlia Floral Blouse",
		category: "blouses",
		price: 149_000,
		short: "Rose-brown floral print blouse with a ruffle hem and long sleeves",
		description:
			"A rayon blouse printed with Lintang Ayu's dahlia drawing in rose-brown and cream, with long sleeves, a ruffled hip hem and a keyhole button at the back of the neck. From the Kebun Belakang capsule.",
		fabric: "Printed rayon viscose 30s",
		weight: 220,
		colors: [{ name: "Rose dahlia", hex: "#9e5a4f", image: 0 }],
		sizes: ["S", "M", "L", "XL", "XXL"],
		stock: 31,
		sold: 910,
		isNew: true,
		collab: "lintang-ayu",
		details: ["Print drawn by Lintang Ayu", "Keyhole button at the back neck", "Ruffled hem, length 68 cm in size M"],
		care: CARE_RAYON,
		model: "Model is 160 cm and wears size M",
		images: [{ src: "blouse-dahlia", alt: "Smiling woman in a white hijab and a rose-brown floral blouse against a dark backdrop", position: "50% 30%" }],
		rating: 4.8,
		reviewCount: 77,
		reviews: [
			{ author: "Rizka D.", city: "Bandung", rating: 5, title: "The print is lovely", body: "Picked it up at the Riau store. Colours are softer in person.", date: "2026-12-04", size: "M" },
			{ author: "Neni U.", city: "Bekasi", rating: 4, title: "Ruffle is subtle", body: "Not too sweet. Good with plain kulot.", date: "2026-11-16", size: "L" },
		],
		chart: "top",
	},
	{
		sku: "RY-BL-006",
		slug: "wulan-ruffle-cuff-blouse",
		name: "Wulan Ruffle Cuff Blouse",
		category: "blouses",
		price: 139_000,
		short: "Ivory blouse with a ruffle neckline and ruffled cuffs",
		description:
			"A neat ivory blouse with a small ruffle along the button stand and frilled cuffs. Made for the Office Without Stiffness capsule with Studio Nara, to look finished under a blazer and soft on its own.",
		fabric: "Rayon crepe, 150 g/m²",
		weight: 220,
		colors: [{ name: "Ivory", hex: "#efe8dc", image: 0 }],
		sizes: ["S", "M", "L", "XL", "XXL"],
		stock: 39,
		sold: 720,
		collab: "studio-nara",
		details: ["Ruffle along the button stand", "Frilled button cuffs", "Length 68 cm in size M"],
		care: CARE_RAYON,
		model: "Model is 168 cm and wears size S",
		images: [{ src: "blouse-wulan", alt: "Woman with long hair in an ivory ruffle blouse and beige trousers sitting on a stone ledge", position: "50% 30%" }],
		rating: 4.6,
		reviewCount: 69,
		reviews: [
			{ author: "Clara B.", city: "Jakarta", rating: 5, title: "Looks great under a blazer", body: "The ruffle peeks out of the Lembayung blazer nicely.", date: "2026-11-21", size: "S" },
			{ author: "Wina T.", city: "Bekasi", rating: 4, title: "Needs an inner", body: "Slightly sheer in bright light, so I wear a camisole.", date: "2026-10-26", size: "M" },
		],
		chart: "top",
	},
	{
		sku: "RY-BL-007",
		slug: "coklat-camp-collar-shirt",
		name: "Coklat Camp Collar Shirt",
		category: "blouses",
		price: 129_000,
		short: "Chocolate rayon linen-look shirt with a camp collar and wide sleeves",
		description:
			"A relaxed camp collar shirt in chocolate brown with wide elbow-length sleeves and side slits. Wear it open over a tank, buttoned with kulot, or as the top half of a set with the Kopi kulot.",
		fabric: "Rayon linen look, 190 g/m²",
		weight: 230,
		colors: [
			{ name: "Chocolate", hex: "#6b3f2a", image: 0 },
			{ name: "Terracotta", hex: "#a4502f" },
		],
		sizes: ["S", "M", "L", "XL", "XXL"],
		stock: 45,
		sold: 830,
		details: ["Camp collar, coconut buttons", "Wide elbow-length sleeves", "Side slits, length 70 cm in size M"],
		care: CARE_RAYON,
		model: "Model is 170 cm and wears size L",
		images: [{ src: "blouse-coklat", alt: "Laughing woman in a chocolate camp collar shirt against a dark studio backdrop", position: "50% 35%" }],
		rating: 4.7,
		reviewCount: 94,
		reviews: [
			{ author: "Ratih S.", city: "Bekasi", rating: 5, title: "Rich colour", body: "The chocolate is deep and has not faded after a month.", date: "2026-11-13", size: "L" },
			{ author: "Fany M.", city: "Solo", rating: 4, title: "Boxy fit", body: "Size down if you are between sizes.", date: "2026-10-11", size: "M" },
		],
		chart: "top",
	},

	/* ---------- Tunics ---------- */
	{
		sku: "RY-TN-001",
		slug: "senja-cape-tunic",
		name: "Senja Cape Tunic",
		category: "tunics",
		price: 189_000,
		short: "Terracotta crinkle tunic with a cape overlay and a high neck",
		description:
			"Our campaign piece: a terracotta tunic with a cape overlay that falls from the shoulders, a high funnel neck and long sleeves under the cape. It covers to the knee and moves like water when you walk.",
		fabric: "Crinkle rayon airflow, 160 g/m²",
		weight: 320,
		colors: [
			{ name: "Terracotta", hex: "#c0704f", image: 0 },
			{ name: "Espresso", hex: "#3b2a22" },
		],
		sizes: ["All size", "Jumbo"],
		stock: 26,
		sold: 1980,
		featured: true,
		details: ["Cape overlay from the shoulders", "High funnel neck with back zip", "Length 100 cm, bust up to 112 cm in all size"],
		care: ["Hand wash cold and do not wring", "Dry hanging in the shade", "Never iron the crinkle"],
		model: "Model is 172 cm and wears all size",
		images: [{ src: "tunik-senja", alt: "Woman in a terracotta cape tunic and a matching headwrap posing against a white wall", position: "50% 30%" }],
		rating: 4.9,
		reviewCount: 266,
		reviews: [
			{ author: "Aisyah K.", city: "Bekasi", rating: 5, title: "Statement piece", body: "Wore it to my sister's engagement. Everybody asked.", date: "2026-11-10", size: "All size" },
			{ author: "Zahra M.", city: "Jakarta", rating: 5, title: "Fits through pregnancy", body: "Bought at five months and still wearing it at eight.", date: "2026-10-16", size: "Jumbo" },
		],
		chart: "allsize",
	},
	{
		sku: "RY-TN-002",
		slug: "tirta-mint-tunic",
		name: "Tirta Mint Tunic",
		category: "tunics",
		price: 159_000,
		short: "Long mint tunic with a mandarin collar and side slits",
		description:
			"A long mint tunic in a heavier rayon with a mandarin collar, a full button placket and side slits to the hip so it works over trousers. Mint is a summer colour that still looks calm in the office.",
		fabric: "Rayon twill, 200 g/m²",
		weight: 330,
		colors: [
			{ name: "Mint", hex: "#a9d3c5", image: 0 },
			{ name: "Sand", hex: "#cdb28c" },
		],
		sizes: ["All size", "Jumbo"],
		stock: 37,
		sold: 860,
		details: ["Mandarin collar, full placket", "Side slits to the hip", "Length 110 cm, bust up to 112 cm in all size"],
		care: CARE_RAYON,
		model: "Model is 170 cm and wears all size",
		images: [{ src: "tunik-mint", alt: "Woman in a beige hijab and a long mint tunic sitting on a park bench", position: "50% 40%" }],
		rating: 4.7,
		reviewCount: 102,
		reviews: [
			{ author: "Hani P.", city: "Bekasi", rating: 5, title: "Refreshing colour", body: "Looks cool even on a hot day. Long enough for my height.", date: "2026-11-07", size: "All size" },
			{ author: "Wida F.", city: "Cirebon", rating: 4, title: "Fabric is thick", body: "Good quality, not see-through. A bit warm at midday.", date: "2026-10-02", size: "Jumbo" },
		],
		chart: "allsize",
	},
	{
		sku: "RY-TN-003",
		slug: "laut-long-tunic",
		name: "Laut Long Tunic",
		category: "tunics",
		price: 199_000,
		short: "Deep teal maxi tunic with a geometric embroidered bib",
		description:
			"A deep teal maxi tunic with a geometric embroidered bib at the front, long straight sleeves and pockets in the side seams. Formal enough for a wedding reception, comfortable enough for the drive there.",
		fabric: "Rayon crepe, 170 g/m²",
		weight: 420,
		colors: [{ name: "Teal", hex: "#1f6b70", image: 0 }],
		sizes: ["All size", "Jumbo"],
		stock: 18,
		sold: 690,
		details: ["Geometric embroidered bib", "Side-seam pockets", "Length 135 cm, bust up to 114 cm in all size"],
		care: ["Hand wash cold, inside out", "Do not scrub the embroidery", "Iron on the reverse on low heat"],
		model: "Model is 171 cm and wears all size",
		images: [{ src: "tunik-laut", alt: "Smiling woman in a pink hijab and a long teal tunic with an embroidered bib sitting on marble steps", position: "50% 40%" }],
		rating: 4.8,
		reviewCount: 58,
		reviews: [
			{ author: "Murni S.", city: "Bekasi", rating: 5, title: "Wedding ready", body: "The embroidery is fine and even. I wore it with gold accessories.", date: "2026-11-02", size: "All size" },
			{ author: "Elsa R.", city: "Pekanbaru", rating: 4, title: "Very long", body: "Best with low heels if you are under 160 cm.", date: "2026-10-07", size: "All size" },
		],
		chart: "allsize",
	},
	{
		sku: "RY-TN-004",
		slug: "polka-midi-tunic",
		name: "Polka Midi Tunic",
		category: "tunics",
		price: 169_000,
		compareAt: 239_000,
		short: "Ivory and black polka dot midi tunic with a ruffled tier",
		description:
			"Black polka dots on ivory rayon, with short puffed sleeves, a belted waist and a ruffled tier at the hem. Part of the Kebun Belakang capsule; wear it over a long-sleeve inner and kulot.",
		fabric: "Printed rayon viscose 30s",
		weight: 300,
		colors: [{ name: "Ivory dot", hex: "#efe8dc", image: 0 }],
		sizes: ["All size", "Jumbo"],
		stock: 4,
		sold: 1240,
		collab: "lintang-ayu",
		details: ["Short puffed sleeves", "Self belt at the waist", "Ruffled hem tier, length 118 cm"],
		care: CARE_RAYON,
		model: "Model is 165 cm and wears all size",
		images: [{ src: "tunik-polka", alt: "Woman in an olive hijab wearing an ivory polka dot midi tunic against a warm painted backdrop", position: "50% 40%" }],
		rating: 4.6,
		reviewCount: 131,
		reviews: [
			{ author: "Nur A.", city: "Bekasi", rating: 5, title: "Cheerful", body: "The ruffle is so pretty. I wear it with the Kopi kulot.", date: "2026-11-04", size: "All size" },
			{ author: "Sinta W.", city: "Depok", rating: 4, title: "Short sleeves", body: "Needs an inner for me, which is fine. Great print.", date: "2026-10-13", size: "All size" },
		],
		chart: "allsize",
	},
	{
		sku: "RY-TN-005",
		slug: "kenari-layered-tunic",
		name: "Kenari Layered Tunic",
		category: "tunics",
		price: 179_000,
		short: "Ivory layered tunic with a soft pleated underlayer",
		description:
			"Two layers of rayon voile: a loose tunic with long cuffed sleeves over a pleated underlayer that shows below the hem. Light enough for the dry season, with enough layers that it is never see-through.",
		fabric: "Rayon voile, two layers",
		weight: 290,
		colors: [
			{ name: "Ivory", hex: "#efe8dc", image: 0 },
			{ name: "Dusty rose", hex: "#d2a69a" },
		],
		sizes: ["All size", "Jumbo"],
		stock: 22,
		sold: 590,
		isNew: true,
		details: ["Loose top layer with cuffed sleeves", "Pleated underlayer", "Length 120 cm, bust up to 110 cm in all size"],
		care: ["Hand wash cold", "Dry hanging in the shade", "Steam rather than iron the pleats"],
		model: "Model is 163 cm and wears all size",
		images: [{ src: "tunik-kenari", alt: "Woman in a light hijab and an ivory layered tunic holding a straw hat among tropical leaves", position: "50% 40%" }],
		rating: 4.7,
		reviewCount: 41,
		reviews: [
			{ author: "Laras N.", city: "Bekasi", rating: 5, title: "Floaty and modest", body: "The pleated layer is beautiful when walking.", date: "2026-12-05", size: "All size" },
			{ author: "Puspa G.", city: "Bandung", rating: 4, title: "Wrinkles a little", body: "Voile wrinkles, a quick steam fixes it.", date: "2026-11-27", size: "All size" },
		],
		chart: "allsize",
	},
];

export const productBySlug = (slug: string) => PRODUCTS.find((p) => p.slug === slug);

export function soldOutSizes(product: Product): string[] {
	return product.sizes.filter((size) => product.colors.every((color) => color.soldOut?.includes(size)));
}

export function discountPercent(product: Product): number {
	return product.compareAt ? Math.round((1 - product.price / product.compareAt) * 100) : 0;
}

export const isLowStock = (product: Product) => product.stock < 10;

/** Best sellers by units sold. */
export const BEST_SELLERS = [...PRODUCTS].sort((a, b) => b.sold - a.sold);

/** Pieces in the Last Chance To Buy event. */
export const SALE_PRODUCTS = PRODUCTS.filter((p) => p.compareAt);

export interface Collab {
	slug: string;
	name: string;
	partner: string;
	partnerRole: string;
	title: string;
	dek: string;
	story: string[];
	launched: string;
	hero: string;
	heroAlt: string;
	second: string;
	secondAlt: string;
	quote: string;
}

export const COLLABS: Collab[] = [
	{
		slug: "lintang-ayu",
		name: "Rayana x Lintang Ayu",
		partner: "Lintang Ayu",
		partnerRole: "Illustrator, Bandung",
		title: "Kebun Belakang",
		dek: "Four pieces printed with drawings of a Bandung back garden: dahlias, polka-dot seed pods, leaf shadows and fence stripes.",
		story: [
			"Lintang Ayu draws plants from her mother's back garden in Bandung every morning before work. We met her at a craft market on Jalan Riau and asked whether her drawings could survive being printed on rayon.",
			"They could, after six rounds of strike-offs. Kebun Belakang is the result: a dahlia blouse, a polka-dot tunic, a leaf-textured lounge set and the striped kulot that started as a drawing of her neighbour's fence.",
			"Every print was screened at a print house in Cimahi and sewn in our Bekasi workshop. The run is small, around 400 pieces per design, and will not be reprinted.",
		],
		launched: "November 2026",
		hero: "fabric-prints",
		heroAlt: "Stacked rolls of printed rayon in soft rose, green and cream",
		second: "blouse-dahlia",
		secondAlt: "The Dahlia floral blouse worn with a white hijab",
		quote: "I wanted prints you could wear to the office without anyone thinking it was a costume.",
	},
	{
		slug: "studio-nara",
		name: "Rayana x Studio Nara",
		partner: "Nara Pratiwi",
		partnerRole: "Wardrobe stylist, Studio Nara Jakarta",
		title: "Office Without Stiffness",
		dek: "Five office pieces chosen and fitted with stylist Nara Pratiwi: two blazer sets, a belted set, a high-waist kulot and a ruffle blouse.",
		story: [
			"Nara Pratiwi dresses presenters and lawyers in Jakarta, and most of them told her the same thing: they want to look sharp in a meeting and still be able to sit on the floor at the musholla afterwards.",
			"Together we refitted our blazer sets around that brief. The waists are softer, the trousers have elastic backs, the jackets cover the hips and every piece goes through the washing machine.",
			"The capsule is five pieces that mix with each other and with the rest of the Rayana rail, from the Senja set in our terracotta to the Wulan ruffle blouse that sits under all of them.",
		],
		launched: "October 2026",
		hero: "set-lembayung",
		heroAlt: "Woman in the taupe Lembayung blazer set on a sunny terrace",
		second: "set-blazer-belt",
		secondAlt: "The mustard Cempaka belted blazer set worn with a black hijab",
		quote: "A suit should let you kneel, pray, run for the TransJakarta and still look right at the end of the day.",
	},
];

export const collabBySlug = (slug: string) => COLLABS.find((c) => c.slug === slug);

/** Colour families for the shop filter, so "Sand", "Ivory" and "Cream" all answer "Neutrals". */
export const COLOR_FAMILIES: { id: string; label: string; hex: string; names: string[] }[] = [
	{ id: "terracotta", label: "Terracotta", hex: "#a4502f", names: ["Terracotta", "Clay and ivory"] },
	{ id: "brown", label: "Browns", hex: "#6b3f2a", names: ["Espresso", "Mocha", "Mocha and ivory", "Coffee", "Chocolate", "Brown check", "Camel", "Taupe", "Khaki", "Latte"] },
	{ id: "neutral", label: "Neutrals", hex: "#e8dcc6", names: ["Butter", "Sand", "Ivory", "Cream", "Stone", "Oat", "White", "Ivory dot"] },
	{ id: "green", label: "Greens", hex: "#6b7a55", names: ["Olive and stone", "Forest", "Sage", "Mint"] },
	{ id: "blue", label: "Blues", hex: "#4f7894", names: ["Sky", "Navy", "Powder blue", "Teal"] },
	{ id: "black", label: "Black and grey", hex: "#2b2622", names: ["Black", "Ink stripe", "Slate", "Mist grey"] },
	{ id: "yellow", label: "Mustard", hex: "#c9a64a", names: ["Mustard"] },
	{ id: "pink", label: "Pinks", hex: "#c98b80", names: ["Rose dahlia", "Dusty rose"] },
];

export const familiesOf = (product: Product) =>
	COLOR_FAMILIES.filter((family) => product.colors.some((color) => family.names.includes(color.name))).map((family) => family.id);

export const SIZE_ORDER = ["S", "M", "L", "XL", "XXL", "All size", "Jumbo"];

export const PRICE_BANDS = [
	{ id: "under-130", label: "Under Rp 130.000", min: 0, max: 129_999 },
	{ id: "130-170", label: "Rp 130.000 to Rp 170.000", min: 130_000, max: 170_000 },
	{ id: "170-210", label: "Rp 170.001 to Rp 210.000", min: 170_001, max: 210_000 },
	{ id: "over-210", label: "Over Rp 210.000", min: 210_001, max: Number.MAX_SAFE_INTEGER },
];
