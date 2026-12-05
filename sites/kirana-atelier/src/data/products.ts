/** The Kirana Atelier catalogue. Every product, price and review is fictional. */

export type CategoryId = "shirts" | "dresses" | "outerwear" | "scarves-kain";
export type Motif = "Kawung" | "Parang" | "Truntum" | "Mega" | "Buketan" | "Lereng" | "Sekar Jagad" | "Ombak";
export type Dye = "Indigo" | "Soga" | "Secang" | "Tegeran";
export type Color = "Indigo" | "Ink" | "Soga brown" | "Secang red" | "Plum" | "Gold";
export type Technique = "Tulis" | "Cap" | "Kombinasi" | "Hand-finished";
export type Fit = "women" | "men" | "unisex" | "one-size";

export interface Category {
	id: CategoryId;
	label: string;
	blurb: string;
	image: string;
	position: string;
}

export const CATEGORIES: Category[] = [
	{ id: "shirts", label: "Shirts and tops", blurb: "Office shirts and kebaya tops in cap and tulis cotton", image: "truntum-1", position: "50% 20%" },
	{ id: "dresses", label: "Dresses", blurb: "Midi, maxi and evening dresses cut from natural-dyed batik", image: "laras-4", position: "50% 20%" },
	{ id: "outerwear", label: "Outerwear", blurb: "Kimono jackets, bombers and a modern beskap", image: "ombak-kimono-1", position: "50% 30%" },
	{ id: "scarves-kain", label: "Scarves and kain", blurb: "Kain panjang, wraps, selendang and silk scarves", image: "parang-kain-1", position: "50% 35%" },
];

export const MOTIFS: Record<Motif, { meaning: string; story: string }> = {
	Kawung: {
		meaning: "Four palm fruits around a centre",
		story:
			"Kawung is one of the oldest motifs in Java: four ovals, like halved aren palm fruit, arranged around a small centre point. It is read as the four directions held in balance by a calm middle, which is why it was once kept for the court. Our version keeps the geometry but opens the spacing so the ivory ground breathes between each fruit.",
	},
	Parang: {
		meaning: "Unbroken diagonal waves of rock and water",
		story:
			"Parang runs in diagonal bands of interlocking S shapes, said to come from waves breaking against the rocky south coast of Java. The line never breaks, so the motif stands for persistence. Parang Rusak is the smaller, fiercer variation; Parang Barong is the largest and was once worn only by the sultan. Ours are drawn freehand, so each band wanders very slightly.",
	},
	Truntum: {
		meaning: "Small stars that blossom again",
		story:
			"Truntum is a field of tiny stars or jasmine buds. The story tells of a queen who drew it at night to remind a distracted king of her love, and the stars brought him back. It is the motif parents wear at a wedding: love that grows again, quietly. We stamp it with a copper cap and add a hand-drawn border.",
	},
	Mega: {
		meaning: "Rain clouds that cool the heat",
		story:
			"Mega, the cloud, comes from the north coast of Java, where layered cloud shapes promised rain and relief from the heat. The many outlines of each cloud are said to teach patience. We print it in secang red on a cotton ground so the clouds read as warm rather than stormy.",
	},
	Buketan: {
		meaning: "Bouquets drawn on the coast",
		story:
			"Buketan, from the Dutch word for bouquet, grew in the coastal workshops of Pekalongan and Lasem, where traders brought European flower prints and Chinese ceramics. Batik makers redrew them as loose bouquets with birds and butterflies. Ours keep the open, airy composition and lose the bright aniline colours for indigo and soga.",
	},
	Lereng: {
		meaning: "Slopes of a hillside, row after row",
		story:
			"Lereng means slope. Like Parang it runs diagonally, but its bands are filled with small repeating ornaments instead of the bold S curve, like terraced fields seen from a hill. It is the everyday cousin of Parang and suits garments that move, which is why we use it for wraps.",
	},
	"Sekar Jagad": {
		meaning: "A map of the world in flowers",
		story:
			"Sekar Jagad, the flowers of the universe, is a patchwork of islands, each filled with a different small motif. It is read as a celebration of variety, the many people of one archipelago on one cloth. Every Sekar Jagad piece we make is unique, because our pembatik choose the island fillings as they draw.",
	},
	Ombak: {
		meaning: "The rhythm of the tide",
		story:
			"Ombak is our own atelier motif, drawn in 2023 by our pembatik Sri Wahyuni after a morning at Parangtritis beach. It layers soft wave crests in the spirit of Mega and Parang without copying either, and it suits indigo best: the colour of deep water at dawn.",
	},
};

export interface ProductImage {
	src: string;
	alt: string;
	/** CSS object-position for the 4:5 crop. */
	position?: string;
	/** Shows a close crop of the same photo to reveal cloth and stitching. */
	detail?: boolean;
}

export interface Variant {
	label: string;
	motif: Motif;
	dye: Dye;
	color: Color;
	/** Index into images for this variant's lead photo. */
	image: number;
}

export interface Product {
	sku: string;
	slug: string;
	name: string;
	category: CategoryId;
	technique: Technique;
	motifs: Motif[];
	dyes: Dye[];
	colors: Color[];
	price: number;
	fit: Fit;
	sizes: string[];
	soldOut: string[];
	isNew: boolean;
	featured: number;
	added: string;
	short: string;
	description: string;
	details: string[];
	materials: string[];
	care: string[];
	modelNote: string;
	images: ProductImage[];
	variants?: Variant[];
	rating: number;
	reviewCount: number;
	pairs: string[];
	lowStock?: boolean;
}

const WOMEN = ["XS", "S", "M", "L", "XL"];
const MEN = ["S", "M", "L", "XL", "XXL"];

const COTTON_CARE = [
	"Hand wash cold with a mild, soap-nut or lerak detergent",
	"Dry inside out in the shade; sun fades natural dyes",
	"Iron on the reverse at a medium setting",
	"Never bleach and never tumble dry",
];

const SILK_CARE = [
	"Dry clean, or hand wash cold with a silk detergent",
	"Roll in a towel to remove water, never wring",
	"Dry flat in the shade",
	"Iron on the reverse at a low setting with a cloth between",
];

export const PRODUCTS: Product[] = [
	{
		sku: "KA-DR-001",
		slug: "laras-kawung-midi-dress",
		name: "Laras Kawung Midi Dress",
		category: "dresses",
		technique: "Cap",
		motifs: ["Kawung"],
		dyes: ["Indigo"],
		colors: ["Indigo"],
		price: 1_890_000,
		fit: "women",
		sizes: WOMEN,
		soldOut: ["XS"],
		isNew: true,
		featured: 1,
		added: "2026-11-20",
		short: "A cap sleeve midi in deep natural indigo with an oversized kawung print",
		description:
			"Our signature dress for the new season. Laras is cut from a heavy cotton primissima stamped by hand with an oversized kawung cap, then dipped eleven times in fermented indigo until the ground turns almost ink. A mandarin collar, cap sleeves and a softly gathered waist make it right for a Monday meeting and a Saturday kondangan alike.",
		details: ["Mandarin collar with concealed front placket", "Cap sleeves, side seam pockets", "Gathered waist with a hidden back elastic", "Midi length: 112 cm on size S"],
		materials: ["100% cotton primissima, 140 g/m2", "Natural indigo from Indigofera tinctoria grown in Temanggung", "Coconut shell buttons"],
		care: COTTON_CARE,
		modelNote: "Model is 167 cm and wears size S",
		images: [
			{ src: "laras-1", alt: "Model in the indigo Laras Kawung Midi Dress sitting at the edge of a garden pool", position: "40% 30%" },
			{ src: "laras-2", alt: "Laras dress in motion, showing the gathered waist and the white kawung print", position: "55% 30%" },
			{ src: "laras-4", alt: "Front view of the Laras dress with its mandarin collar and cap sleeves", position: "50% 25%" },
			{ src: "laras-3", alt: "Close portrait showing the collar and the kawung print on the shoulder", position: "50% 25%" },
			{ src: "laras-5", alt: "Detail of the indigo cotton and the hand-stamped kawung motif", position: "50% 40%" },
		],
		rating: 4.8,
		reviewCount: 64,
		pairs: ["telaga-indigo-silk-scarf", "ombak-indigo-kimono", "soga-wrap-kain"],
	},
	{
		sku: "KA-DR-002",
		slug: "mega-secang-column-dress",
		name: "Mega Secang Column Dress",
		category: "dresses",
		technique: "Cap",
		motifs: ["Mega"],
		dyes: ["Secang"],
		colors: ["Secang red"],
		price: 1_650_000,
		fit: "women",
		sizes: WOMEN,
		soldOut: [],
		isNew: true,
		featured: 2,
		added: "2026-11-14",
		short: "A one-shoulder column dress with layered clouds in sappanwood red",
		description:
			"A long, easy column with a single tied shoulder, printed with the layered clouds of the north coast. The red comes from secang, the sappanwood that Javanese dyers have used for centuries, fixed with alum so it softens to a warm rose rather than fading to grey. Dress it down with flat sandals or up with gold for an evening reception.",
		details: ["One-shoulder neckline with a self tie", "Bias-cut column falls to the ankle", "Side slit for walking", "Fully lined in cotton voile"],
		materials: ["100% cotton satin, 120 g/m2", "Secang (sappanwood) dye fixed with alum", "Cotton voile lining"],
		care: COTTON_CARE,
		modelNote: "Model is 170 cm and wears size S",
		images: [
			{ src: "mega-1", alt: "Model in the red Mega Secang Column Dress walking on a cobbled street in Kota Tua", position: "50% 30%" },
			{ src: "mega-2", alt: "Mega dress with its tied shoulder, model leaning against a window grille", position: "50% 20%" },
			{ src: "mega-3", alt: "Full-length view of the Mega dress in the square at Kota Tua, Jakarta", position: "50% 30%" },
		],
		rating: 4.7,
		reviewCount: 41,
		pairs: ["jagad-soga-selendang", "secang-bloom-jacket", "parang-kain-panjang"],
	},
	{
		sku: "KA-DR-003",
		slug: "sekar-soga-evening-gown",
		name: "Sekar Soga Evening Gown",
		category: "dresses",
		technique: "Tulis",
		motifs: ["Sekar Jagad"],
		dyes: ["Soga"],
		colors: ["Soga brown"],
		price: 3_450_000,
		fit: "women",
		sizes: WOMEN,
		soldOut: ["XL"],
		isNew: false,
		featured: 5,
		added: "2026-09-02",
		short: "A hand-drawn soga gown with a black lace bodice and front split",
		description:
			"Our most patient piece. The skirt panels are drawn entirely by hand in Sekar Jagad, a patchwork of tiny islands, which takes one of our pembatik around six weeks. Soga bark gives the deep brown, layered over a pale tingi ground. The bodice is black cotton lace with a high neck, finished with a gold-tone sash you can tie or leave off.",
		details: ["Black cotton lace bodice with a high neck", "Front split skirt with hand-rolled hems", "Removable brocade sash", "Concealed back zip"],
		materials: ["Skirt: 100% cotton primissima, hand-drawn tulis", "Soga and tingi natural dyes", "Bodice: cotton lace lined in silk habotai"],
		care: ["Dry clean only", "Store folded in the cotton bag provided, away from sunlight", "Air for an hour after wearing before folding"],
		modelNote: "Model is 168 cm and wears size S",
		images: [
			{ src: "sekar-1", alt: "Model in the Sekar Soga Evening Gown with a black lace bodice and brown batik skirt", position: "50% 25%" },
			{ src: "sekar-2", alt: "Sekar gown seen from the front, showing the split skirt and the brocade sash", position: "50% 25%" },
		],
		rating: 4.9,
		reviewCount: 23,
		pairs: ["malam-velvet-kebaya", "jagad-soga-selendang", "parang-kain-panjang"],
		lowStock: true,
	},
	{
		sku: "KA-DR-004",
		slug: "ratna-secang-cheongsam",
		name: "Ratna Secang Cheongsam",
		category: "dresses",
		technique: "Kombinasi",
		motifs: ["Buketan"],
		dyes: ["Secang"],
		colors: ["Plum"],
		price: 1_750_000,
		fit: "women",
		sizes: WOMEN,
		soldOut: [],
		isNew: false,
		featured: 9,
		added: "2026-08-18",
		short: "A Lasem-inspired cheongsam in deep plum buketan",
		description:
			"A nod to the encim style of Lasem, where Chinese and Javanese makers have shared workshops for generations. The buketan bouquets are stamped first and then finished by hand, so every flower has a slightly different outline. Secang overdyed with indigo gives the deep plum. A high collar, frog closures and a long side slit keep it elegant.",
		details: ["High mandarin collar with three frog closures", "Sleeveless, princess seams", "Ankle length with a side slit to the knee", "Concealed side zip"],
		materials: ["100% cotton sateen, 130 g/m2", "Secang overdyed with indigo", "Hand-knotted fabric frog closures"],
		care: COTTON_CARE,
		modelNote: "Model is 165 cm and wears size S",
		images: [
			{ src: "ratna-1", alt: "Model in the plum Ratna Secang Cheongsam standing on a tree-lined path", position: "50% 25%" },
			{ src: "ratna-1", alt: "Close view of the buketan bouquets and frog closures on the Ratna cheongsam", position: "50% 35%", detail: true },
		],
		rating: 4.6,
		reviewCount: 18,
		pairs: ["jagad-soga-selendang", "secang-bloom-jacket", "telaga-indigo-silk-scarf"],
	},
	{
		sku: "KA-DR-005",
		slug: "samudra-indigo-maxi-dress",
		name: "Samudra Indigo Maxi Dress",
		category: "dresses",
		technique: "Tulis",
		motifs: ["Buketan"],
		dyes: ["Indigo"],
		colors: ["Indigo"],
		price: 2_250_000,
		fit: "women",
		sizes: WOMEN,
		soldOut: ["XS"],
		isNew: false,
		featured: 6,
		added: "2026-07-30",
		short: "A modest, flowing maxi in hand-drawn sky indigo",
		description:
			"Samudra is drawn in a pale, early indigo: the cloth is lifted from the vat after only three dips, so the bouquets stay airy against the blue. Long sleeves, a relaxed A-line and a matching sash make it a favourite for Lebaran, family gatherings and the office alike. Pair it with a plain or matching scarf.",
		details: ["Round neck with a keyhole button at the back", "Full-length sleeves with buttoned cuffs", "Relaxed A-line, ankle length", "Matching self sash"],
		materials: ["100% cotton voile, 90 g/m2", "Natural indigo, three dips", "Shell buttons"],
		care: COTTON_CARE,
		modelNote: "Model is 163 cm and wears size M",
		images: [
			{ src: "samudra-1", alt: "Model in the Samudra Indigo Maxi Dress seated on a carved wooden bench", position: "50% 30%" },
			{ src: "samudra-1", alt: "Detail of the pale indigo buketan bouquets on the Samudra dress", position: "50% 55%", detail: true },
		],
		rating: 4.8,
		reviewCount: 37,
		pairs: ["telaga-indigo-silk-scarf", "ombak-indigo-kimono", "laras-kawung-midi-dress"],
	},
	{
		sku: "KA-DR-006",
		slug: "telaga-indigo-abaya",
		name: "Telaga Indigo Abaya",
		category: "dresses",
		technique: "Cap",
		motifs: ["Sekar Jagad"],
		dyes: ["Indigo"],
		colors: ["Indigo"],
		price: 1_950_000,
		fit: "women",
		sizes: WOMEN,
		soldOut: [],
		isNew: true,
		featured: 4,
		added: "2026-11-08",
		short: "A full-length abaya in bold cap-stamped Sekar Jagad",
		description:
			"A generous abaya with a bold scale: Sekar Jagad islands stamped in white resist on a saturated indigo ground, each island filled with a different motif. It is cut wide through the body with long sleeves and a straight hem that sits just above the floor. Wear it open over trousers or closed with the inner ties.",
		details: ["Open front with inner ties", "Long, wide sleeves", "Straight hem, 140 cm on size M", "Two side seam pockets"],
		materials: ["100% rayon twill, 110 g/m2", "Natural indigo, seven dips", "Cotton tape ties"],
		care: COTTON_CARE,
		modelNote: "Model is 166 cm and wears size M",
		images: [
			{ src: "telaga-1", alt: "Model in the Telaga Indigo Abaya and a blue headscarf in front of a wooden door", position: "50% 30%" },
			{ src: "telaga-1", alt: "Close view of the white Sekar Jagad islands on the indigo abaya", position: "52% 62%", detail: true },
		],
		rating: 4.7,
		reviewCount: 29,
		pairs: ["telaga-indigo-silk-scarf", "samudra-indigo-maxi-dress", "kawung-panel-bomber"],
	},
	{
		sku: "KA-SH-001",
		slug: "truntum-indigo-shirt",
		name: "Truntum Indigo Shirt",
		category: "shirts",
		technique: "Kombinasi",
		motifs: ["Truntum"],
		dyes: ["Indigo"],
		colors: ["Indigo"],
		price: 1_150_000,
		fit: "men",
		sizes: MEN,
		soldOut: [],
		isNew: true,
		featured: 3,
		added: "2026-11-18",
		short: "A short-sleeve office shirt with stamped stars and a hand-drawn garuda panel",
		description:
			"The shirt our Jakarta clients wear on batik Fridays and to every wedding after. A field of truntum stars is stamped with a copper cap, then a garuda wing is drawn by hand across the left front, so no two shirts carry quite the same bird. The fit is straight and slightly roomy, with a classic point collar that takes a tie.",
		details: ["Classic point collar", "Short sleeves, straight hem for wearing untucked", "Hand-drawn garuda panel on the left front", "Fully lined body for structure"],
		materials: ["100% cotton primissima, 130 g/m2", "Natural indigo, nine dips", "Cotton lawn lining", "Coconut shell buttons"],
		care: COTTON_CARE,
		modelNote: "Model is 172 cm and wears size L",
		images: [
			{ src: "truntum-1", alt: "Model in the indigo Truntum shirt with a hand-drawn garuda across the front", position: "50% 20%" },
			{ src: "truntum-2", alt: "Truntum shirt worn with arms folded, showing the stamped star field on the sleeves", position: "50% 20%" },
		],
		rating: 4.9,
		reviewCount: 88,
		pairs: ["sogan-beskap-jacket", "sekar-jagad-kain-panjang", "kawung-panel-bomber"],
	},
	{
		sku: "KA-SH-002",
		slug: "banyu-long-sleeve-shirt",
		name: "Banyu Long-Sleeve Shirt",
		category: "shirts",
		technique: "Tulis",
		motifs: ["Buketan"],
		dyes: ["Indigo"],
		colors: ["Ink"],
		price: 1_450_000,
		fit: "men",
		sizes: MEN,
		soldOut: ["S"],
		isNew: false,
		featured: 8,
		added: "2026-08-04",
		short: "A long-sleeve hand-drawn shirt in ink indigo and ivory",
		description:
			"Banyu means water. The bouquets are drawn by hand in fine lines on an ivory ground, then dipped in indigo until the ground reads almost black, which gives the shirt its graphic, monochrome look. A banded cuff and a slim collar make it formal enough for a wedding reception or a client dinner.",
		details: ["Slim point collar", "Long sleeves with a contrast banded cuff", "Straight hem, tailored fit", "Fully lined"],
		materials: ["100% cotton primissima, 130 g/m2", "Hand-drawn tulis, natural indigo", "Shell buttons"],
		care: COTTON_CARE,
		modelNote: "Model is 174 cm and wears size M",
		images: [
			{ src: "lereng-1", alt: "Model in the black and ivory Banyu Long-Sleeve Shirt at a wedding reception", position: "18% 30%" },
			{ src: "lereng-1", alt: "Close view of the hand-drawn bouquets on the Banyu shirt", position: "20% 50%", detail: true },
		],
		rating: 4.7,
		reviewCount: 52,
		pairs: ["sekar-jagad-kain-panjang", "sogan-beskap-jacket", "truntum-indigo-shirt"],
	},
	{
		sku: "KA-SH-003",
		slug: "malam-velvet-kebaya",
		name: "Malam Velvet Kebaya",
		category: "shirts",
		technique: "Hand-finished",
		motifs: ["Parang"],
		dyes: ["Soga"],
		colors: ["Ink"],
		price: 1_850_000,
		fit: "women",
		sizes: WOMEN,
		soldOut: [],
		isNew: false,
		featured: 11,
		added: "2026-09-21",
		short: "A black velvet kebaya with gold couching and a soga parang lining",
		description:
			"Malam, night, is a structured kebaya in black cotton velvet. Gold thread is couched by hand along the front edges and cuffs, and the inside is lined in a soga parang cap batik that shows when the sleeves turn back. Wear it with a kain panjang for a wedding, or with wide black trousers for a gallery opening.",
		details: ["Open front with kutubaru panel and three brooch loops", "Hand-couched gold thread trim", "Long fitted sleeves", "Lined in soga parang cap batik"],
		materials: ["Cotton velvet, 260 g/m2", "Lining: cotton, cap batik dyed with soga", "Gold-tone metallic thread"],
		care: ["Dry clean only", "Steam from the reverse; never press the velvet face", "Store on a padded hanger"],
		modelNote: "Model is 165 cm and wears size S",
		images: [
			{ src: "malam-1", alt: "Model seated in the black Malam Velvet Kebaya with gold trim and a brown batik kain", position: "50% 25%" },
			{ src: "malam-1", alt: "Detail of the gold couching along the front of the Malam kebaya", position: "45% 45%", detail: true },
		],
		rating: 4.8,
		reviewCount: 19,
		pairs: ["parang-kain-panjang", "sekar-soga-evening-gown", "soga-wrap-kain"],
	},
	{
		sku: "KA-SH-004",
		slug: "kencana-kebaya-blouse",
		name: "Kencana Kebaya Blouse",
		category: "shirts",
		technique: "Hand-finished",
		motifs: ["Buketan"],
		dyes: ["Tegeran"],
		colors: ["Gold"],
		price: 1_350_000,
		fit: "women",
		sizes: WOMEN,
		soldOut: ["L"],
		isNew: false,
		featured: 12,
		added: "2026-08-25",
		short: "A short kebaya in cotton lace dyed gold with tegeran wood",
		description:
			"Kencana is a short, fitted kebaya in floral cotton lace, dyed a warm gold with tegeran heartwood, the traditional source of yellow in Javanese batik. It closes with fabric-covered buttons and finishes at the hip, so it pairs with a lereng kain for weddings and with tailored trousers for the office.",
		details: ["Round neck with a short front opening", "Three-quarter sleeves", "Hip length, fitted through the waist", "Fabric-covered buttons"],
		materials: ["Cotton guipure lace", "Tegeran (Cudrania) natural dye", "Cotton batiste lining"],
		care: ["Hand wash cold, inside out, in a laundry bag", "Dry flat in the shade", "Iron on the reverse at a low setting"],
		modelNote: "Model is 160 cm and wears size S",
		images: [
			{ src: "lurik-1", alt: "Model in the gold Kencana Kebaya Blouse with a lereng kain in a dark interior", position: "50% 25%" },
			{ src: "lurik-1", alt: "Detail of the gold cotton lace on the Kencana kebaya", position: "50% 32%", detail: true },
		],
		rating: 4.5,
		reviewCount: 14,
		pairs: ["soga-wrap-kain", "parang-kain-panjang", "jagad-soga-selendang"],
	},
	{
		sku: "KA-OW-001",
		slug: "ombak-indigo-kimono",
		name: "Ombak Indigo Kimono",
		category: "outerwear",
		technique: "Cap",
		motifs: ["Ombak"],
		dyes: ["Indigo"],
		colors: ["Indigo"],
		price: 1_590_000,
		fit: "unisex",
		sizes: ["S/M", "L/XL"],
		soldOut: [],
		isNew: true,
		featured: 7,
		added: "2026-11-02",
		short: "An easy kimono jacket in our own Ombak wave motif",
		description:
			"The jacket that goes over everything: a plain tee, a slip dress, a crisp shirt. Ombak is our atelier motif of layered wave crests, stamped in a broad white resist on deep indigo. The kimono is cut straight with dropped shoulders and wide sleeves, and it comes in two relaxed sizes.",
		details: ["Open front, no closure", "Dropped shoulders, wide elbow-length sleeves", "Hip length, 74 cm", "Patch pockets at the front"],
		materials: ["100% cotton dobby, 150 g/m2", "Natural indigo, eight dips"],
		care: COTTON_CARE,
		modelNote: "Model is 164 cm and wears size S/M",
		images: [
			{ src: "ombak-kimono-1", alt: "Model in the Ombak Indigo Kimono over a white top, standing in a sunlit doorway", position: "55% 30%" },
			{ src: "ombak-kimono-1", alt: "Detail of the white Ombak wave print on the kimono sleeve", position: "70% 55%", detail: true },
		],
		rating: 4.8,
		reviewCount: 46,
		pairs: ["laras-kawung-midi-dress", "soga-wrap-kain", "telaga-indigo-silk-scarf"],
	},
	{
		sku: "KA-OW-002",
		slug: "kawung-panel-bomber",
		name: "Kawung Panel Bomber",
		category: "outerwear",
		technique: "Cap",
		motifs: ["Kawung"],
		dyes: ["Indigo", "Soga"],
		colors: ["Indigo"],
		price: 1_790_000,
		fit: "men",
		sizes: MEN,
		soldOut: ["XXL"],
		isNew: false,
		featured: 10,
		added: "2026-10-12",
		short: "A cotton bomber with kawung batik sleeves and a plain twill body",
		description:
			"A bomber for Jakarta evenings and air-conditioned offices. The body is a plain charcoal cotton twill; the sleeves and yoke are cap-stamped kawung, dyed indigo and then soga for a layered brown and blue. Rib trims, a two-way zip and an inside pocket for your phone.",
		details: ["Two-way metal zip", "Kawung batik sleeves and front yoke", "Rib collar, cuffs and hem", "Inside zip pocket"],
		materials: ["Body: 100% cotton twill, 240 g/m2", "Sleeves: cotton primissima, indigo and soga", "Cotton rib trims"],
		care: COTTON_CARE,
		modelNote: "Model is 175 cm and wears size L",
		images: [
			{ src: "kawung-bomber-1", alt: "Model in the Kawung Panel Bomber with batik sleeves, leaning on a tree in the city", position: "20% 40%" },
			{ src: "kawung-bomber-1", alt: "Two friends styling the bomber with jeans and trainers in Jakarta", position: "50% 40%" },
		],
		rating: 4.6,
		reviewCount: 33,
		pairs: ["truntum-indigo-shirt", "banyu-long-sleeve-shirt", "sekar-jagad-kain-panjang"],
	},
	{
		sku: "KA-OW-003",
		slug: "sogan-beskap-jacket",
		name: "Sogan Beskap Jacket",
		category: "outerwear",
		technique: "Tulis",
		motifs: ["Parang"],
		dyes: ["Soga"],
		colors: ["Soga brown"],
		price: 2_450_000,
		fit: "men",
		sizes: MEN,
		soldOut: [],
		isNew: false,
		featured: 13,
		added: "2026-09-10",
		short: "A modern beskap in hand-drawn soga parang for weddings and ceremonies",
		description:
			"The beskap is the formal Javanese jacket; ours keeps its asymmetric front and stand collar but drops the stiffness. The cloth is hand-drawn parang in the classic Yogyakarta sogan palette: deep soga brown over ivory. Wear it with a kain panjang for a wedding or with dark trousers for an evening event.",
		details: ["Stand collar with an asymmetric front closure", "Hidden buttons along the diagonal", "Tailored fit with a short hip-length hem", "Half lined in cotton"],
		materials: ["100% cotton primissima, hand-drawn tulis", "Soga natural dye", "Horn buttons"],
		care: ["Dry clean recommended", "Or hand wash cold with lerak, dry in the shade", "Steam rather than press the front"],
		modelNote: "Model is 170 cm and wears size M",
		images: [
			{ src: "beskap-1", alt: "Model in the brown Sogan Beskap Jacket and a yellow kain on a Jakarta street", position: "50% 25%" },
			{ src: "beskap-1", alt: "Detail of the hand-drawn parang on the Sogan beskap", position: "50% 32%", detail: true },
		],
		rating: 4.9,
		reviewCount: 21,
		pairs: ["sekar-jagad-kain-panjang", "truntum-indigo-shirt", "banyu-long-sleeve-shirt"],
		lowStock: true,
	},
	{
		sku: "KA-OW-004",
		slug: "secang-bloom-jacket",
		name: "Secang Bloom Jacket",
		category: "outerwear",
		technique: "Cap",
		motifs: ["Buketan"],
		dyes: ["Secang"],
		colors: ["Secang red"],
		price: 1_690_000,
		fit: "women",
		sizes: WOMEN,
		soldOut: [],
		isNew: false,
		featured: 14,
		added: "2026-10-01",
		short: "A boxy cropped jacket in bold secang red buketan",
		description:
			"A statement jacket for the woman who already owns the black dress. Large buketan blooms are stamped in layers of secang red and soga over a deep ground, with an orange piping that picks out the front edge. It is boxy, cropped and unlined so it stays light in the tropics.",
		details: ["Collarless with a contrast piped front", "Boxy cropped fit, 58 cm long", "Wide three-quarter sleeves", "Unlined with bound seams"],
		materials: ["100% cotton canvas, 180 g/m2", "Secang and soga natural dyes"],
		care: COTTON_CARE,
		modelNote: "Model is 168 cm and wears size S",
		images: [
			{ src: "secang-jacket-1", alt: "Model in the red Secang Bloom Jacket over a red top, outdoors in a park", position: "50% 20%" },
			{ src: "secang-jacket-1", alt: "Detail of the layered buketan blooms on the Secang jacket", position: "75% 45%", detail: true },
		],
		rating: 4.5,
		reviewCount: 17,
		pairs: ["mega-secang-column-dress", "ratna-secang-cheongsam", "jagad-soga-selendang"],
	},
	{
		sku: "KA-KN-001",
		slug: "parang-kain-panjang",
		name: "Parang Kain Panjang",
		category: "scarves-kain",
		technique: "Tulis",
		motifs: ["Parang"],
		dyes: ["Indigo", "Soga"],
		colors: ["Ink", "Soga brown"],
		price: 2_850_000,
		fit: "one-size",
		sizes: ["One size"],
		soldOut: [],
		isNew: false,
		featured: 15,
		added: "2026-07-12",
		short: "A hand-drawn kain panjang in Parang Rusak indigo or Parang Barong soga",
		description:
			"A full kain panjang, 250 by 105 cm, drawn by hand on both sides so the motif reads true when the cloth folds. Choose Parang Rusak, the small, fierce wave in deep indigo and ivory, or Parang Barong, the grand soga band of the Yogyakarta court. Wear it wrapped with a kebaya, hang it as a textile or keep it as an heirloom.",
		details: ["250 x 105 cm, hand-hemmed", "Drawn on both faces (tulis bolak-balik)", "Signed and dated on the selvedge by the pembatik", "Comes with a cotton storage bag"],
		materials: ["100% cotton primissima, 105 cm wide", "Parang Rusak: natural indigo", "Parang Barong: soga and tingi"],
		care: ["Dry clean, or hand wash cold with lerak", "Dry in the shade on a line, never in sun", "Fold along different lines each time you store it"],
		modelNote: "Shown with the Malam Velvet Kebaya",
		images: [
			{ src: "parang-kain-1", alt: "Model in a black kebaya wearing the Parang Rusak kain panjang in front of a carved door", position: "50% 40%" },
			{ src: "barong-kain-1", alt: "Folds of the Parang Barong kain in soga brown and gold", position: "50% 50%" },
			{ src: "parang-kain-1", alt: "Close view of the Parang Rusak bands on the indigo kain", position: "50% 78%", detail: true },
		],
		variants: [
			{ label: "Parang Rusak, indigo", motif: "Parang", dye: "Indigo", color: "Ink", image: 0 },
			{ label: "Parang Barong, soga", motif: "Parang", dye: "Soga", color: "Soga brown", image: 1 },
		],
		rating: 5,
		reviewCount: 12,
		pairs: ["malam-velvet-kebaya", "kencana-kebaya-blouse", "sogan-beskap-jacket"],
	},
	{
		sku: "KA-KN-002",
		slug: "sekar-jagad-kain-panjang",
		name: "Sekar Jagad Kain Panjang",
		category: "scarves-kain",
		technique: "Tulis",
		motifs: ["Sekar Jagad"],
		dyes: ["Indigo"],
		colors: ["Ink"],
		price: 2_150_000,
		fit: "one-size",
		sizes: ["One size"],
		soldOut: [],
		isNew: false,
		featured: 16,
		added: "2026-08-08",
		short: "A unique hand-drawn kain panjang for men and women",
		description:
			"Every Sekar Jagad kain is one of a kind: the pembatik chooses the motif inside each island as she draws. The palette is a cool indigo violet on ivory, a quieter companion to a dark beskap or a plain shirt. Wrap it as a sarong, wear it with a kebaya or fold it over a sofa.",
		details: ["240 x 105 cm, hand-hemmed", "One of a kind: the island fillings differ on every cloth", "Signed by the pembatik", "Comes with a cotton storage bag"],
		materials: ["100% cotton primissima", "Natural indigo with a tingi undertone"],
		care: ["Hand wash cold with lerak, or dry clean", "Dry in the shade", "Iron on the reverse"],
		modelNote: "Shown wrapped as a sarong with a black jacket",
		images: [
			{ src: "kawung-kain-1", alt: "Model in a black jacket wearing the Sekar Jagad kain wrapped as a sarong", position: "50% 40%" },
			{ src: "kawung-kain-1", alt: "Detail of the hand-drawn islands on the Sekar Jagad kain", position: "50% 85%", detail: true },
		],
		rating: 4.8,
		reviewCount: 15,
		pairs: ["sogan-beskap-jacket", "truntum-indigo-shirt", "banyu-long-sleeve-shirt"],
	},
	{
		sku: "KA-KN-003",
		slug: "soga-wrap-kain",
		name: "Soga Wrap Kain",
		category: "scarves-kain",
		technique: "Cap",
		motifs: ["Lereng"],
		dyes: ["Soga"],
		colors: ["Soga brown"],
		price: 1_250_000,
		fit: "women",
		sizes: ["S/M", "L/XL"],
		soldOut: [],
		isNew: true,
		featured: 17,
		added: "2026-11-11",
		short: "A pre-pleated kain that wraps and ties like a skirt",
		description:
			"All the grace of a kain panjang with none of the pinning. The wrap kain is pre-pleated at the front and finished with a long tie, so it goes on in ten seconds and stays put through a full day. Lereng in soga brown pairs with almost anything, from a black tee to a velvet kebaya.",
		details: ["Pre-pleated front panel", "Long self tie at the waist", "Midi to ankle length depending on height", "Two sizes: S/M fits waist 62 to 82 cm, L/XL fits 82 to 102 cm"],
		materials: ["100% cotton primissima", "Soga natural dye"],
		care: COTTON_CARE,
		modelNote: "Model is 162 cm and wears size S/M",
		images: [
			{ src: "soga-wrap-1", alt: "Model in a brown blazer wearing the Soga Wrap Kain with cream trousers", position: "50% 30%" },
			{ src: "soga-wrap-2", alt: "Smiling model showing the tie of the Soga Wrap Kain at the waist", position: "50% 25%" },
		],
		rating: 4.6,
		reviewCount: 39,
		pairs: ["malam-velvet-kebaya", "kencana-kebaya-blouse", "ombak-indigo-kimono"],
	},
	{
		sku: "KA-KN-004",
		slug: "jagad-soga-selendang",
		name: "Jagad Soga Selendang",
		category: "scarves-kain",
		technique: "Tulis",
		motifs: ["Sekar Jagad"],
		dyes: ["Soga"],
		colors: ["Soga brown"],
		price: 890_000,
		fit: "one-size",
		sizes: ["One size"],
		soldOut: [],
		isNew: false,
		featured: 18,
		added: "2026-09-28",
		short: "A long hand-drawn selendang in soga and ivory",
		description:
			"The selendang is the long shawl worn over the shoulder or head with a kebaya. Ours is drawn by hand in soga brown on a fine cotton, light enough to drape and to wear as a head covering. It finishes a plain dress and turns a kebaya into a wedding outfit.",
		details: ["200 x 50 cm", "Hand-rolled edges", "Fine enough to wear over the head", "Signed by the pembatik"],
		materials: ["100% cotton voile, 80 g/m2", "Soga natural dye"],
		care: SILK_CARE,
		modelNote: "Shown worn over the head with a printed kebaya",
		images: [
			{ src: "jagad-selendang-1", alt: "Smiling model wearing the brown Jagad Soga Selendang over her head and shoulders", position: "50% 25%" },
			{ src: "jagad-selendang-1", alt: "Detail of the hand-drawn soga motif on the selendang", position: "15% 60%", detail: true },
		],
		rating: 4.7,
		reviewCount: 26,
		pairs: ["mega-secang-column-dress", "sekar-soga-evening-gown", "kencana-kebaya-blouse"],
	},
	{
		sku: "KA-KN-005",
		slug: "telaga-indigo-silk-scarf",
		name: "Telaga Indigo Silk Scarf",
		category: "scarves-kain",
		technique: "Cap",
		motifs: ["Ombak", "Truntum"],
		dyes: ["Indigo"],
		colors: ["Indigo"],
		price: 690_000,
		fit: "one-size",
		sizes: ["One size"],
		soldOut: [],
		isNew: true,
		featured: 19,
		added: "2026-11-16",
		short: "A light silk scarf in Ombak waves or Truntum stars",
		description:
			"Silk takes indigo differently from cotton: the colour sinks deeper and shines softly. Telaga is a light square scarf in our Ombak wave or a scattered Truntum star, both stamped by hand and dipped until the blue turns deep. Tie it at the neck, on a bag or over the hair.",
		details: ["90 x 90 cm", "Hand-rolled hems", "Choose Ombak waves or Truntum stars", "Gift boxed"],
		materials: ["100% silk habotai, 8 momme", "Natural indigo"],
		care: SILK_CARE,
		modelNote: "Shown flat to show the print",
		images: [
			{ src: "ombak-scarf-1", alt: "The Telaga silk scarf in the Ombak motif, indigo waves fading to ivory", position: "50% 50%" },
			{ src: "tritik-scarf-1", alt: "The Telaga silk scarf in the Truntum motif, ivory stars on deep indigo", position: "50% 45%" },
		],
		variants: [
			{ label: "Ombak waves", motif: "Ombak", dye: "Indigo", color: "Indigo", image: 0 },
			{ label: "Truntum stars", motif: "Truntum", dye: "Indigo", color: "Indigo", image: 1 },
		],
		rating: 4.8,
		reviewCount: 58,
		pairs: ["laras-kawung-midi-dress", "samudra-indigo-maxi-dress", "ombak-indigo-kimono"],
	},
];

export const CATEGORY_LABEL: Record<CategoryId, string> = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.label])) as Record<CategoryId, string>;

export const ALL_MOTIFS = Object.keys(MOTIFS) as Motif[];
export const ALL_DYES: Dye[] = ["Indigo", "Soga", "Secang", "Tegeran"];
export const ALL_COLORS: { name: Color; hex: string }[] = [
	{ name: "Indigo", hex: "#26345C" },
	{ name: "Ink", hex: "#1C1A17" },
	{ name: "Soga brown", hex: "#8B5A3C" },
	{ name: "Secang red", hex: "#8E3B35" },
	{ name: "Plum", hex: "#5B2A45" },
	{ name: "Gold", hex: "#B8893A" },
];
export const ALL_SIZES = ["XS", "S", "M", "L", "XL", "XXL", "S/M", "L/XL", "One size"];

export const DYE_NOTES: Record<Dye, string> = {
	Indigo: "Fermented leaves of Indigofera tinctoria from Temanggung, Central Java",
	Soga: "Bark of the soga tingi and jambal trees, the classic brown of Yogyakarta and Solo",
	Secang: "Sappanwood chips simmered for a warm red that softens to rose",
	Tegeran: "Heartwood of the tegeran tree for a clear, warm yellow",
};

export function productBySlug(slug: string): Product | undefined {
	return PRODUCTS.find((product) => product.slug === slug);
}

export function inStockSizes(product: Product): string[] {
	return product.sizes.filter((size) => !product.soldOut.includes(size));
}

export const NEW_ARRIVALS = PRODUCTS.filter((product) => product.isNew).sort((a, b) => b.added.localeCompare(a.added));

/* ---------- reviews ---------- */

export interface Review {
	author: string;
	city: string;
	rating: number;
	title: string;
	body: string;
	date: string;
	size?: string;
	verified: boolean;
}

const REVIEW_POOL: Record<CategoryId, Review[]> = {
	dresses: [
		{ author: "Anindya Putri", city: "Jakarta Selatan", rating: 5, title: "Better in person", body: "The indigo is deeper and softer than the photos. I wore it to a client lunch and to my cousin's engagement the same week, and got asked about it both times.", date: "2026-11-24", size: "S", verified: true },
		{ author: "Maya Kartika", city: "Bandung", rating: 5, title: "Finally a batik dress that fits", body: "I usually need alterations on the waist but the gathered back works. The cotton is heavy enough that it does not cling in an air-conditioned office.", date: "2026-11-09", size: "M", verified: true },
		{ author: "Rahma Lestari", city: "Surabaya", rating: 4, title: "Gorgeous, size up if between", body: "Beautiful cloth and the print is crisp. I was between sizes and took the smaller one; it fits but a little snug across the shoulders. Delivery took two days.", date: "2026-10-30", size: "S", verified: true },
		{ author: "Dewi Anggraini", city: "Yogyakarta", rating: 5, title: "Worth the wait", body: "Picked it up at the Prawirotaman boutique and the team showed me the vat the cloth was dyed in. The colour has not moved after four careful washes.", date: "2026-10-12", size: "M", verified: true },
		{ author: "Nadia Safitri", city: "Tangerang Selatan", rating: 5, title: "My new kondangan dress", body: "Elegant without trying too hard. The pockets are a bonus. I added the gift wrap for my sister's one and it arrived in a lovely cloth bag.", date: "2026-09-27", size: "L", verified: true },
	],
	shirts: [
		{ author: "Bagus Wicaksono", city: "Jakarta Pusat", rating: 5, title: "My Friday shirt now", body: "The lining makes it sit properly, not like the thin batik shirts I had before. The hand-drawn panel is a nice touch; my colleague's shirt has a slightly different bird.", date: "2026-11-27", size: "L", verified: true },
		{ author: "Arif Hidayat", city: "Semarang", rating: 5, title: "Excellent tailoring", body: "Clean seams, real shell buttons and the collar holds a tie. Fits true to size. I ordered with JNE YES and it came the next morning.", date: "2026-11-15", size: "M", verified: true },
		{ author: "Raka Pratama", city: "Bekasi", rating: 4, title: "Great colour, slightly long", body: "Love the indigo. The body runs a touch long for me at 168 cm so I tuck it in. Otherwise perfect for weddings.", date: "2026-10-21", size: "M", verified: true },
		{ author: "Sinta Maharani", city: "Depok", rating: 5, title: "Bought for my husband", body: "He says it is the most comfortable batik shirt he owns. The size guide helper suggested L from his measurements and it was spot on.", date: "2026-10-03", size: "L", verified: true },
		{ author: "Yudi Santoso", city: "Malang", rating: 5, title: "Quality you can feel", body: "Heavy cotton, natural dye smell disappears after the first wash. Will be back for the long-sleeve version.", date: "2026-09-14", size: "XL", verified: true },
	],
	outerwear: [
		{ author: "Laras Ayuningtyas", city: "Jakarta Barat", rating: 5, title: "Goes with everything", body: "I wear it over a white tee to the office and over a slip dress on weekends. The indigo has a lovely uneven depth that only natural dye has.", date: "2026-11-22", size: "S/M", verified: true },
		{ author: "Dimas Saputra", city: "Bogor", rating: 5, title: "Perfect for the office AC", body: "Light enough for the commute, warm enough for the 19 degree meeting rooms. The batik sleeves get compliments every time.", date: "2026-11-05", size: "L", verified: true },
		{ author: "Fitri Handayani", city: "Denpasar", rating: 4, title: "Beautiful, roomy cut", body: "The cut is generous; I like it but it is roomier than I expected. Shipping to Bali took four days with JNE REG.", date: "2026-10-18", size: "S/M", verified: true },
		{ author: "Hendra Gunawan", city: "Jakarta Selatan", rating: 5, title: "Wore it to my brother's wedding", body: "Got the fit adjusted at the Senopati boutique in two days. The hand-drawn cloth looks incredible in photos.", date: "2026-10-02", size: "M", verified: true },
		{ author: "Ayu Wulandari", city: "Makassar", rating: 5, title: "Statement piece", body: "Exactly as pictured. The colour is rich and the inside seams are finished beautifully.", date: "2026-09-19", size: "M", verified: true },
	],
	"scarves-kain": [
		{ author: "Ratna Sari", city: "Surakarta", rating: 5, title: "An heirloom piece", body: "You can see the hand in every line. It came with a little card signed by the pembatik, which made my mother cry. Will keep it for my daughter.", date: "2026-11-26", verified: true },
		{ author: "Putri Rahayu", city: "Jakarta Timur", rating: 5, title: "Wear it every week", body: "I tie it at the neck over a plain shirt for meetings. The colour is deep and the edges are hand rolled. Beautifully packed too.", date: "2026-11-12", verified: true },
		{ author: "Wulan Purnama", city: "Medan", rating: 4, title: "Lovely, colour slightly darker", body: "A little darker than on my screen, which I actually prefer. Took three days to Medan. The storage bag is a thoughtful touch.", date: "2026-10-25", verified: true },
		{ author: "Indah Permatasari", city: "Yogyakarta", rating: 5, title: "Saw it being made", body: "I watched the Saturday session at Prawirotaman and bought the cloth I had seen in the wax stage a month before. Magical.", date: "2026-10-08", verified: true },
		{ author: "Galih Nugroho", city: "Bandung", rating: 5, title: "Gift for my wife", body: "Ordered with gift wrap and a note. Arrived in two days, wrapped in kraft paper and a cotton ribbon. She loves it.", date: "2026-09-22", verified: true },
	],
};

/** Three reviews per product, rotated through the category pool so neighbouring products differ. */
export function reviewsFor(product: Product): Review[] {
	const pool = REVIEW_POOL[product.category];
	const index = PRODUCTS.filter((p) => p.category === product.category).indexOf(product);
	return [0, 1, 2].map((offset) => pool[(index + offset) % pool.length]).sort((a, b) => b.date.localeCompare(a.date));
}

/** A rating distribution consistent with the average and the review count. */
export function ratingBreakdown(product: Product): { stars: number; count: number }[] {
	const total = product.reviewCount;
	const shares = product.rating >= 4.85 ? [0.9, 0.08, 0.02, 0, 0] : product.rating >= 4.75 ? [0.82, 0.14, 0.03, 0.01, 0] : product.rating >= 4.65 ? [0.74, 0.2, 0.04, 0.02, 0] : [0.64, 0.26, 0.07, 0.02, 0.01];
	const counts = shares.map((share) => Math.round(share * total));
	counts[0] += total - counts.reduce((sum, value) => sum + value, 0);
	return counts.map((count, index) => ({ stars: 5 - index, count }));
}
