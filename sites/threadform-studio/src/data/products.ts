/** Ready-made drops. Each product is a saved design, so the 3D preview, posters and "Customise this" share one source. */
import type { Design, Layer } from "../lib/design";
import { colorById, type GarmentId, type SizeId } from "./catalog";

export interface Review {
	author: string;
	city: string;
	rating: number;
	date: string;
	title: string;
	body: string;
	size?: string;
}

export interface Product {
	slug: string;
	name: string;
	drop: string;
	dropDate: string;
	garment: GarmentId;
	weight: number;
	color: string;
	price: number;
	badge?: "New" | "Best seller" | "Last pieces";
	summary: string;
	story: string;
	print: string;
	/** Lifestyle photo name in src/assets/photos, with what it honestly shows. */
	photo?: { name: string; alt: string };
	soldOut: SizeId[];
	rating: number;
	reviewCount: number;
	reviews: Review[];
	zones: Design["zones"];
}

const layer = (id: string, values: Omit<Layer, "id">): Layer => ({ id, ...values });

export const PRODUCTS: Product[] = [
	{
		slug: "kota-kembang-tee",
		name: "Kota Kembang Tee",
		drop: "Drop 07: Kota Kembang",
		dropDate: "2026-10-17",
		garment: "tee",
		weight: 240,
		color: "kapas",
		price: 189000,
		badge: "Best seller",
		summary: "Our city in Threadform Block lettering across the chest of a 240 gsm Kapas White classic tee.",
		story: "Bandung has been called Paris van Java and Kota Kembang, the city of flowers, for a century. We set both nicknames in our own grid alphabet and pulled the founding year onto an orange bar.",
		print: "DTG front print, 24 x 10 cm, water-based ink",
		photo: { name: "model-white-tee", alt: "A man in a plain white tee looking back over his shoulder inside a weathered concrete building" },
		soldOut: [],
		rating: 4.8,
		reviewCount: 64,
		reviews: [
			{ author: "Citra Wulandari", city: "Bandung", rating: 5, date: "2026-11-02", title: "Finally a Bandung tee that isn't cheesy", body: "The block letters look like signage from Jalan Braga. Collar still flat after a month of weekly washing.", size: "M" },
			{ author: "Fajar Nugroho", city: "Yogyakarta", rating: 5, date: "2026-10-28", title: "Thick but breathable", body: "240 gsm is the sweet spot for Jogja heat. True to size, I'm 176 cm and M fits regular.", size: "M" },
			{ author: "Intan Permata", city: "Malang", rating: 4, date: "2026-10-24", title: "Print is crisp", body: "Orange bar is brighter in person. Took four days to arrive by JNE REG.", size: "S" },
		],
		zones: {
			front: [layer("kk1", { kind: "graphic", graphic: "bandung-block", color: "#0d0d0d", x: 0, y: -4, scale: 1.4, rotation: 0 })],
			back: [],
			sleeve: [],
		},
	},
	{
		slug: "ombak-boxy",
		name: "Ombak Boxy",
		drop: "Drop 06: Pesisir",
		dropDate: "2026-08-22",
		garment: "boxy",
		weight: 280,
		color: "arang",
		price: 219000,
		badge: "Best seller",
		summary: "A sun over rolling ombak waves printed big on the back of a 280 gsm Arang Black boxy tee.",
		story: "Drawn after a crew trip to Pangandaran. The waves are one repeated curve, the sun is the only orange, and the word sits underneath in our block letters.",
		print: "DTG back print, 26 x 30 cm, plus a small chest word",
		photo: { name: "model-black-tee", alt: "A young man with curly hair in a plain black boxy tee against a light grey backdrop" },
		soldOut: ["S"],
		rating: 4.9,
		reviewCount: 88,
		reviews: [
			{ author: "Raka Pratama", city: "Bandung", rating: 5, date: "2026-11-11", title: "The boxy cut is right", body: "Dropped shoulders without looking like a tent. 280 gsm stands away from the body exactly like the 3D preview.", size: "L" },
			{ author: "Nadia Putri", city: "Jakarta Selatan", rating: 5, date: "2026-10-30", title: "Back print gets compliments", body: "The orange sun pops on black. Washed inside out at 30 degrees, no cracking.", size: "M" },
		],
		zones: {
			front: [layer("ob1", { kind: "text", text: "OMBAK", font: "unbounded", curve: 0, color: "#f2f1ec", x: 6, y: -9, scale: 0.55, rotation: 0 })],
			back: [layer("ob2", { kind: "graphic", graphic: "ombak", color: "#f2f1ec", x: 0, y: -2, scale: 1.45, rotation: 0 })],
			sleeve: [],
		},
	},
	{
		slug: "gunungan-hoodie",
		name: "Gunungan Hoodie",
		drop: "Drop 07: Kota Kembang",
		dropDate: "2026-10-17",
		garment: "hoodie",
		weight: 330,
		color: "arang",
		price: 389000,
		badge: "New",
		summary: "A geometric wayang gunungan across the back of a 330 gsm brushed fleece hoodie, with WAYANG down the left sleeve.",
		story: "In a wayang kulit performance the gunungan opens and closes the story. Ours keeps the nested leaf, the tree of life and the gate, rebuilt from straight lines and diamonds.",
		print: "DTG back print, 22 x 29 cm below the hood, and a 22 cm sleeve word",
		photo: { name: "model-black-hoodie", alt: "A man in a plain black hoodie standing against a white studio backdrop" },
		soldOut: [],
		rating: 4.9,
		reviewCount: 41,
		reviews: [
			{ author: "Galih Ramadhan", city: "Cimahi", rating: 5, date: "2026-11-18", title: "Warm enough for Lembang nights", body: "The fleece is soft inside and the hood actually holds its shape. Sleeve print lines up perfectly.", size: "XL" },
			{ author: "Ayu Lestari", city: "Bogor", rating: 5, date: "2026-11-09", title: "Better than the photos", body: "The gunungan lines are sharp, and the drawcords are flat cotton with metal tips. Feels expensive.", size: "M" },
		],
		zones: {
			front: [],
			back: [layer("gh1", { kind: "graphic", graphic: "gunungan", color: "#f2f1ec", x: 0, y: 0, scale: 1.1, rotation: 0 })],
			sleeve: [layer("gh2", { kind: "text", text: "WAYANG", font: "unbounded", curve: 0, color: "#f2f1ec", x: 0, y: 0, scale: 1.7, rotation: 90 })],
		},
	},
	{
		slug: "braga-long-sleeve",
		name: "Braga Long Sleeve",
		drop: "Drop 05: Braga",
		dropDate: "2026-06-13",
		garment: "longsleeve",
		weight: 240,
		color: "heather",
		price: 229000,
		summary: "BRAGA arched in gothic letters on a Heather Grey 240 gsm long sleeve, with 1920 on the left forearm.",
		story: "A nod to the painted shop signs along Jalan Braga. The arch is drawn in our text tool with the Pirata Gothic face, so you can make your own street the same way.",
		print: "DTG front arch, 22 x 9 cm, and a forearm number",
		photo: { name: "model-longsleeve", alt: "Close portrait of a person in a plain grey long sleeve crew neck" },
		soldOut: ["XXL"],
		rating: 4.7,
		reviewCount: 37,
		reviews: [
			{ author: "Dimas Saputra", city: "Semarang", rating: 5, date: "2026-10-04", title: "Great cuffs", body: "The rib cuffs don't stretch out. Heather grey has nice texture up close.", size: "L" },
			{ author: "Sinta Maharani", city: "Surabaya", rating: 4, date: "2026-09-21", title: "Runs a little long in the sleeve", body: "I have short arms so I roll the cuffs, which honestly looks good. Print is lovely.", size: "S" },
		],
		zones: {
			front: [layer("bl1", { kind: "text", text: "BRAGA", font: "pirata", curve: 34, color: "#0d0d0d", x: 0, y: -6, scale: 2, rotation: 0 })],
			back: [],
			sleeve: [layer("bl2", { kind: "text", text: "1920", font: "unbounded", curve: 0, color: "#0d0d0d", x: 0, y: 4, scale: 1.5, rotation: 90 })],
		},
	},
	{
		slug: "tangkuban-boxy",
		name: "Tangkuban Boxy",
		drop: "Drop 06: Pesisir",
		dropDate: "2026-08-22",
		garment: "boxy",
		weight: 240,
		color: "asap",
		price: 199000,
		summary: "The upturned-boat ridge of Tangkuban Perahu and its sun on the chest of a 240 gsm Asap Charcoal boxy tee.",
		story: "Seen from the north of the city, the volcano really does look like a capsized boat. We kept the silhouette, the 2,084 m height and nothing else.",
		print: "DTG front print, 24 x 18 cm",
		photo: { name: "model-boxy", alt: "Full-length man in an oversized charcoal tee, shorts and a cap on a white background" },
		soldOut: [],
		rating: 4.8,
		reviewCount: 52,
		reviews: [
			{ author: "Bayu Firmansyah", city: "Bekasi", rating: 5, date: "2026-09-30", title: "Light but still boxy", body: "The 240 version is perfect for Bekasi heat and still has the wide shape.", size: "XL" },
			{ author: "Rizky Akbar", city: "Depok", rating: 4, date: "2026-09-12", title: "Nice colours", body: "Orange on charcoal looks great. I would like a back print option on this one, so I made my own in the configurator.", size: "L" },
		],
		zones: {
			front: [layer("tb1", { kind: "graphic", graphic: "tangkuban", color: "#f2f1ec", x: 0, y: -3, scale: 1.3, rotation: 0 })],
			back: [],
			sleeve: [],
		},
	},
	{
		slug: "kawung-tee",
		name: "Kawung Tee",
		drop: "Drop 05: Braga",
		dropDate: "2026-06-13",
		garment: "tee",
		weight: 280,
		color: "blaze",
		price: 199000,
		badge: "Last pieces",
		summary: "A three by three kawung grid in ink black on a 280 gsm Blaze Orange heavyweight tee.",
		story: "Kawung is one of the oldest batik motifs in Java: four petals around a centre. We drew it as a tight grid and left the centre diamonds in our orange.",
		print: "DTG front print, 18 x 18 cm",
		photo: { name: "model-color-tee", alt: "A woman sitting on a studio floor in a plain orange tee and jeans" },
		soldOut: ["S", "XXL"],
		rating: 4.6,
		reviewCount: 29,
		reviews: [
			{ author: "Yoga Prasetyo", city: "Tangerang", rating: 5, date: "2026-08-02", title: "That orange", body: "Exactly the brand orange, really saturated. Heavy fabric, collar is thick.", size: "M" },
			{ author: "Citra Wulandari", city: "Bandung", rating: 4, date: "2026-07-19", title: "Pick up was easy", body: "Collected from the Cihapit studio the same week. Kawung print is lovely and dense.", size: "S" },
		],
		zones: {
			front: [layer("kt1", { kind: "graphic", graphic: "kawung", color: "#0d0d0d", x: 0, y: -3, scale: 1, rotation: 0 })],
			back: [],
			sleeve: [],
		},
	},
	{
		slug: "angklung-hoodie",
		name: "Angklung Hoodie",
		drop: "Drop 07: Kota Kembang",
		dropDate: "2026-10-17",
		garment: "hoodie",
		weight: 280,
		color: "heather",
		price: 359000,
		badge: "New",
		summary: "A reduced Sundanese angklung on the chest of a 280 gsm terry hoodie in Heather Grey, with BUNYI BAMBU arched across the back.",
		story: "The angklung is West Java's bamboo instrument: each frame plays one note. Two tubes, one frame, two inks. On the back, the sound of bamboo in a wide arch.",
		print: "DTG front print, 14 x 18 cm, and a back arch",
		photo: { name: "model-grey-hoodie", alt: "A bearded man in a plain heather grey hoodie in front of an urban backdrop" },
		soldOut: [],
		rating: 4.8,
		reviewCount: 23,
		reviews: [
			{ author: "Nadia Putri", city: "Jakarta Selatan", rating: 5, date: "2026-11-21", title: "Terry is perfect for the office", body: "Not too hot under the AC, not too thin. Angklung print is small and clean.", size: "M" },
			{ author: "Fajar Nugroho", city: "Yogyakarta", rating: 5, date: "2026-11-14", title: "Love the back arch", body: "BUNYI BAMBU on the back gets questions every time. Kangaroo pocket is roomy.", size: "L" },
		],
		zones: {
			front: [layer("ah1", { kind: "graphic", graphic: "angklung", color: "#0d0d0d", x: 0, y: 1, scale: 0.6, rotation: 0 })],
			back: [layer("ah2", { kind: "text", text: "BUNYI BAMBU", font: "unbounded", curve: 40, color: "#0d0d0d", x: 0, y: -8, scale: 0.8, rotation: 0 })],
			sleeve: [],
		},
	},
	{
		slug: "dago-night-tee",
		name: "Dago Night Tee",
		drop: "Drop 06: Pesisir",
		dropDate: "2026-08-22",
		garment: "tee",
		weight: 280,
		color: "laut",
		price: 199000,
		summary: "DAGO ATAS in a wide arch over the back of a 280 gsm Laut Navy heavyweight tee, with an orange sleeve hit.",
		story: "For everyone who has driven up Dago at midnight for roti bakar and the city lights. Arched type on the back, a small orange word on the sleeve.",
		print: "DTG back arch, 28 x 12 cm, and a sleeve word",
		soldOut: [],
		rating: 4.7,
		reviewCount: 33,
		reviews: [
			{ author: "Galih Ramadhan", city: "Cimahi", rating: 5, date: "2026-09-08", title: "Navy is deep", body: "Not the washed-out navy you get elsewhere. The arch text is perfectly centred.", size: "L" },
			{ author: "Intan Permata", city: "Malang", rating: 4, date: "2026-08-29", title: "Heavy tee, good collar", body: "280 gsm is warm, so I wear it in the evening. The orange sleeve word is a nice detail.", size: "M" },
		],
		zones: {
			front: [],
			back: [
				layer("dn1", { kind: "text", text: "DAGO ATAS", font: "unbounded", curve: 38, color: "#f2f1ec", x: 0, y: -8, scale: 0.95, rotation: 0 }),
				layer("dn2", { kind: "text", text: "ROTI BAKAR CLUB", font: "inter", curve: 0, color: "#ff4f1f", x: 0, y: 1, scale: 0.7, rotation: 0 }),
			],
			sleeve: [layer("dn3", { kind: "text", text: "BDG", font: "unbounded", curve: 0, color: "#ff4f1f", x: 0, y: 0, scale: 2.2, rotation: 0 })],
		},
	},
];

export const productBySlug = (slug: string): Product | undefined => PRODUCTS.find((product) => product.slug === slug);

/** The product as a configurator design, used by "Customise this" and the 3D preview. */
export function productDesign(product: Product): Design {
	return {
		v: 1,
		name: product.name,
		garment: product.garment,
		weight: product.weight,
		color: product.color,
		method: "dtg",
		zones: product.zones,
		sizes: { S: 0, M: 1, L: 0, XL: 0, XXL: 0 },
	};
}

export const productColorName = (product: Product): string => colorById(product.color).name;

/** Reviews shown on the home page, drawn from the products. */
export const FEATURED_REVIEWS = PRODUCTS.flatMap((product) => product.reviews.slice(0, 1).map((review) => ({ ...review, product })));
