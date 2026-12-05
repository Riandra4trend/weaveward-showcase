/** The Ruang Living catalogue. Every product, price and review is fictional. */

export type Category = "sofas" | "chairs" | "lighting" | "decor";
export type Room = "living" | "bedroom" | "dining" | "terrace";
export type Material = "teak" | "velvet" | "leather" | "rattan" | "glass" | "ceramic" | "metal" | "silk";

export interface Variant {
	/** The KHR_materials_variants name inside the glTF file. */
	name: string;
	label: string;
	swatch: string;
}

export interface Review {
	author: string;
	city: string;
	rating: number;
	title: string;
	body: string;
	date: string;
}

export interface Product {
	slug: string;
	name: string;
	category: Category;
	rooms: Room[];
	materials: Material[];
	price: number;
	sku: string;
	summary: string;
	description: string[];
	/** Id of a model in public/models and src/data/models.json. */
	model?: string;
	variants?: Variant[];
	/** Photo names in src/assets/photos, first one is the main image for photo-only products. */
	photos: string[];
	photoAlts: string[];
	/** Real outside dimensions in centimetres. */
	size: { w: number; d: number; h: number };
	/** Seat height and other secondary measurements, as label and value. */
	specs: [string, string][];
	materialNotes: string[];
	care: string[];
	delivery: "white-glove" | "courier";
	leadTime: string;
	assembly: { needed: boolean; minutes: number; note: string };
	rating: number;
	ratingCount: number;
	reviews: Review[];
	badge?: string;
	featured?: boolean;
	/** Whether the piece can be dragged into the room planner. */
	planner: boolean;
}

export const CATEGORIES: { key: Category; label: string; blurb: string }[] = [
	{ key: "sofas", label: "Sofas", blurb: "Three-seaters, daybeds and curved sofas with solid teak frames built in Jepara." },
	{ key: "chairs", label: "Chairs and poufs", blurb: "Lounge chairs, accent chairs, stools and poufs for every corner of the house." },
	{ key: "lighting", label: "Lighting", blurb: "Hand-woven rattan and bamboo pendants and copper wall sconces." },
	{ key: "decor", label: "Decor", blurb: "Vases, planters and serving pieces that finish a room." },
];

export const ROOMS: { key: Room; label: string; photo: string; alt: string; blurb: string }[] = [
	{ key: "living", label: "Living room", photo: "teak-sofa-room", alt: "A long teak-framed sofa with linen cushions in a pale living room", blurb: "Sofas, lounge chairs and soft light" },
	{ key: "bedroom", label: "Bedroom", photo: "bedroom-teak", alt: "A teak headboard beside a round marble side table with a vase of dried stems", blurb: "Quiet pieces for slow mornings" },
	{ key: "dining", label: "Dining", photo: "rattan-dining", alt: "A wooden dining table under three woven pendants with rattan chairs around it", blurb: "Pendants, stools and serving pieces" },
	{ key: "terrace", label: "Terrace", photo: "terrace-sofa", alt: "A teak outdoor sofa with white cushions and a woven ikat pillow", blurb: "Teak that lives with the weather" },
];

export const MATERIAL_LABELS: Record<Material, string> = {
	teak: "Teak",
	velvet: "Velvet",
	leather: "Leather",
	rattan: "Rattan and bamboo",
	glass: "Glass",
	ceramic: "Ceramic and terracotta",
	metal: "Metal",
	silk: "Silk",
};

const DELIVERY_FURNITURE = "Made to order in Jepara, delivered in 4 to 6 weeks";

export const PRODUCTS: Product[] = [
	{
		slug: "sora-curved-velvet-sofa",
		name: "Sora Curved Velvet Sofa",
		category: "sofas",
		rooms: ["living"],
		materials: ["velvet", "teak", "metal"],
		price: 18900000,
		sku: "RL-SOF-SORA",
		summary: "A crescent three-seater in performance velvet on tapered steel legs, with a solid teak inner frame.",
		description: [
			"Sora follows the line of a crescent moon: a long, low back that sweeps into a rounded chaise end, so the sofa looks as good from the side as it does from the front. It works floating in an open room, where most sofas need a wall behind them.",
			"Under the velvet sits a frame of kiln-dried plantation teak, joined with mortise and tenon in our Jepara workshop and wrapped in high-resilience foam with a feather topper. The tapered legs are powder-coated steel with brass-tone caps.",
			"Choose from five velvets. Every colour is a stain-resistant performance fabric rated at 50,000 rubs, so it copes with children, cats and Sunday afternoons.",
		],
		model: "glam-velvet-sofa",
		variants: [
			{ name: "Champagne", label: "Champagne", swatch: "#B9A58F" },
			{ name: "Gray", label: "Batu grey", swatch: "#8E8C88" },
			{ name: "Navy", label: "Laut navy", swatch: "#24335A" },
			{ name: "Pale Pink", label: "Jambu pink", swatch: "#D8AFA6" },
			{ name: "Black", label: "Arang black", swatch: "#2A2827" },
		],
		photos: [],
		photoAlts: [],
		size: { w: 219, d: 102, h: 79 },
		specs: [
			["Seat height", "43 cm"],
			["Seat depth", "58 cm"],
			["Seats", "3"],
			["Weight", "54 kg"],
		],
		materialNotes: ["Kiln-dried plantation teak inner frame", "High-resilience foam with a feather and fibre topper", "Performance velvet, 50,000 Martindale rubs", "Powder-coated steel legs with brass-tone caps"],
		care: ["Vacuum weekly with a soft brush attachment", "Blot spills straight away with a damp cloth; do not rub", "Plump the seat cushions once a week", "Keep out of strong afternoon sun to protect the colour"],
		delivery: "white-glove",
		leadTime: DELIVERY_FURNITURE,
		assembly: { needed: true, minutes: 20, note: "Legs screw on; our crew fits them and removes all packaging" },
		rating: 4.8,
		ratingCount: 64,
		badge: "Bestseller",
		featured: true,
		planner: true,
		reviews: [
			{ author: "Nadia Putri", city: "Jakarta Selatan", rating: 5, title: "The room finally makes sense", body: "I turned it in 3D for a week before ordering and placed it in AR in our apartment. It arrived exactly as shown, in Champagne, and the crew took every bit of cardboard away.", date: "2026-11-14" },
			{ author: "Bima Santoso", city: "Tangerang Selatan", rating: 5, title: "Firm but deep", body: "The seat is deep enough to sit cross-legged. The velvet survived our two-year-old and a cup of teh manis within the first month.", date: "2026-10-29" },
			{ author: "Clara Wijaya", city: "Bandung", rating: 4, title: "Beautiful, plan your doorways", body: "Gorgeous shape. Use the room planner and measure your lift: ours only just fit. Delivery to Bandung took five weeks.", date: "2026-09-18" },
		],
	},
	{
		slug: "lawang-carved-teak-leather-sofa",
		name: "Lawang Carved Teak and Leather Sofa",
		category: "sofas",
		rooms: ["living"],
		materials: ["teak", "leather"],
		price: 27500000,
		sku: "RL-SOF-LAWANG",
		summary: "A three-seat statement sofa in hand-carved teak and full-grain leather, with woven cushions.",
		description: [
			"Lawang is our love letter to the carvers of Jepara. The base rail and the scrolled arms are carved by hand in solid teak, the way the workshops in Tahunan have carved doors and lintels for generations, then finished in a warm walnut-tone oil.",
			"The body is upholstered in full-grain aniline leather that darkens and softens with use, and the seat cushions are covered in a woven jacquard. Five scatter cushions come with it.",
			"Each Lawang takes one carver about nine working days, so no two are exactly alike. The 3D view shows a typical piece; yours will differ in the small details of the carving.",
		],
		model: "sheen-wood-leather-sofa",
		photos: [],
		photoAlts: [],
		size: { w: 273, d: 92, h: 112 },
		specs: [
			["Seat height", "46 cm"],
			["Seat depth", "56 cm"],
			["Seats", "3"],
			["Weight", "96 kg"],
		],
		materialNotes: ["Solid plantation teak, hand carved", "Full-grain aniline leather", "Woven jacquard seat cushions", "Natural oil finish in walnut tone"],
		care: ["Dust the carving with a dry, soft paintbrush", "Condition the leather every six months with a neutral leather balm", "Re-oil the teak once a year; we include a 250 ml bottle", "Keep at least 30 cm from air conditioner outlets"],
		delivery: "white-glove",
		leadTime: "Carved to order in Jepara, delivered in 6 to 8 weeks",
		assembly: { needed: false, minutes: 0, note: "Arrives fully assembled; the crew places it and removes all packaging" },
		rating: 4.9,
		ratingCount: 21,
		featured: true,
		planner: true,
		reviews: [
			{ author: "Hendra Gunawan", city: "Surabaya", rating: 5, title: "Heirloom piece", body: "My father grew up near Jepara and he spent ten minutes running his hand along the arm. The leather has already started to take on a lovely patina.", date: "2026-11-02" },
			{ author: "Ratna Kusuma", city: "Semarang", rating: 5, title: "Worth the wait", body: "Eight weeks felt long, but they sent photos from the workshop halfway through. It is the first thing every guest touches.", date: "2026-10-11" },
			{ author: "Dimas Prasetyo", city: "Jakarta Barat", rating: 4, title: "Heavy, plan the route", body: "Very heavy, as it should be. The crew needed four people for our stairs. Comfortable, slightly firm seat.", date: "2026-08-27" },
		],
	},
	{
		slug: "bale-carved-teak-daybed",
		name: "Bale Carved Teak Daybed",
		category: "sofas",
		rooms: ["terrace", "living"],
		materials: ["teak"],
		price: 21750000,
		sku: "RL-SOF-BALE",
		summary: "A solid teak daybed with a carved floral backrest and two storage drawers, for terraces and living rooms.",
		description: [
			"The bale is the raised platform of the Javanese house, where people sit, nap and talk away the afternoon. Our version is a deep teak daybed with a carved floral backrest, two drawers underneath for cushions and blankets, and a seat wide enough to lie down on.",
			"Grade A plantation teak carries its own oils, so Bale can live on a covered terrace. Left untreated it silvers gracefully; oiled once a year it keeps its honey colour.",
		],
		photos: ["daybed"],
		photoAlts: ["A carved teak daybed with floral panels and two drawers, standing in a garden"],
		size: { w: 200, d: 85, h: 90 },
		specs: [
			["Seat height", "45 cm"],
			["Mattress size", "190 x 70 cm"],
			["Drawers", "2"],
			["Weight", "78 kg"],
		],
		materialNotes: ["Solid grade A plantation teak", "Hand-carved floral back panels", "Natural teak oil finish", "Optional 8 cm water-resistant mattress"],
		care: ["Wipe with a damp cloth and mild soap", "Oil once a year to keep the honey tone, or leave it to silver", "Lift, do not drag, when moving", "Use under a roof; avoid standing water on the seat"],
		delivery: "white-glove",
		leadTime: DELIVERY_FURNITURE,
		assembly: { needed: true, minutes: 30, note: "The back panel bolts to the base; our crew assembles it on site" },
		rating: 4.7,
		ratingCount: 33,
		planner: true,
		reviews: [
			{ author: "Wayan Sudarma", city: "Denpasar", rating: 5, title: "Lives on our terrace", body: "Through the whole rainy season under our roof overhang, no warping. The drawers hold all our cushions.", date: "2026-11-20" },
			{ author: "Sari Lestari", city: "Yogyakarta", rating: 5, title: "Like my grandmother's house", body: "The carving is crisp and the joints are tight. My children nap on it every afternoon.", date: "2026-10-05" },
			{ author: "Andreas Halim", city: "Bogor", rating: 4, title: "Order the mattress", body: "Solid and handsome. Without the mattress it is a bit hard for long lounging, so add it.", date: "2026-09-09" },
		],
	},
	{
		slug: "senja-velvet-lounge-chair",
		name: "Senja Velvet Lounge Chair",
		category: "chairs",
		rooms: ["living", "bedroom"],
		materials: ["velvet", "teak"],
		price: 7450000,
		sku: "RL-CHR-SENJA",
		summary: "A low, button-tufted lounge chair on splayed teak legs, in two sunset velvets.",
		description: [
			"Senja is named after the hour when Jakarta's sky turns orange. It is a low lounge chair with a gently reclined back, a deep button-tufted seat and four splayed legs in solid teak.",
			"The velvet has a soft sheen that changes with the light, which you can see in the 3D view as you turn it. Pick Mango for warmth or Peacock for a deep teal.",
		],
		model: "sheen-chair",
		variants: [
			{ name: "Mango Velvet", label: "Mango", swatch: "#E2673D" },
			{ name: "Peacock Velvet", label: "Peacock", swatch: "#1F5A63" },
		],
		photos: [],
		photoAlts: [],
		size: { w: 83, d: 57, h: 69 },
		specs: [
			["Seat height", "40 cm"],
			["Seat depth", "50 cm"],
			["Weight", "14 kg"],
			["Maximum load", "130 kg"],
		],
		materialNotes: ["Solid teak legs with a natural matte oil", "Plywood and teak seat frame", "Cotton velvet with a sheen finish", "Button tufting stitched by hand"],
		care: ["Brush the pile with a soft clothes brush in one direction", "Spot clean with a damp cloth and a drop of mild soap", "Turn the chair now and then so sunlight fades it evenly"],
		delivery: "white-glove",
		leadTime: "In stock in Jakarta, delivered in 3 to 7 days",
		assembly: { needed: true, minutes: 10, note: "Legs screw in by hand; tools are included" },
		rating: 4.8,
		ratingCount: 87,
		badge: "In stock",
		featured: true,
		planner: true,
		reviews: [
			{ author: "Ayu Ramadhani", city: "Jakarta Pusat", rating: 5, title: "Mango is perfect", body: "The colour is exactly like the 3D view in daylight and a little deeper at night. Low, comfortable, great for reading.", date: "2026-11-25" },
			{ author: "Rizky Firmansyah", city: "Bekasi", rating: 5, title: "Assembled in five minutes", body: "Arrived in three days. Screwed in the legs by hand. Solid, no wobble.", date: "2026-11-08" },
			{ author: "Melati Hasibuan", city: "Medan", rating: 4, title: "Low seat", body: "Lovely chair. The seat is low, which I like, but my father found it hard to get up from.", date: "2026-10-16" },
		],
	},
	{
		slug: "songket-damask-accent-chair",
		name: "Songket Damask Accent Chair",
		category: "chairs",
		rooms: ["living", "bedroom"],
		materials: ["velvet", "teak"],
		price: 8200000,
		sku: "RL-CHR-SONGKET",
		summary: "A tufted accent chair in plum and gold damask, inspired by Palembang songket, on teak legs.",
		description: [
			"Songket is the gold-threaded cloth of Palembang, worn at weddings and kept for generations. This chair borrows its colours: a deep plum ground with an antique gold damask motif, woven on a jacquard loom in Bandung.",
			"The shape is the same low, friendly frame as our Senja chair, with a button-tufted seat and splayed teak legs. Use one as the bold note in a neutral room, or a pair either side of a console.",
		],
		model: "chair-damask-purplegold",
		photos: [],
		photoAlts: [],
		size: { w: 83, d: 57, h: 69 },
		specs: [
			["Seat height", "40 cm"],
			["Seat depth", "50 cm"],
			["Weight", "14 kg"],
			["Fabric", "Jacquard damask, 38,000 rubs"],
		],
		materialNotes: ["Solid teak legs", "Jacquard damask woven in Bandung", "High-resilience foam seat", "Hand-stitched button tufting"],
		care: ["Vacuum gently with an upholstery nozzle", "Professional dry clean only for stains", "Keep away from direct sun to protect the gold thread"],
		delivery: "white-glove",
		leadTime: "In stock in Jakarta, delivered in 3 to 7 days",
		assembly: { needed: true, minutes: 10, note: "Legs screw in by hand; tools are included" },
		rating: 4.6,
		ratingCount: 29,
		badge: "New",
		planner: true,
		reviews: [
			{ author: "Fitri Handayani", city: "Palembang", rating: 5, title: "Reminds me of home", body: "The motif really does feel like songket. It is the first thing people ask about.", date: "2026-11-17" },
			{ author: "Yoga Pratama", city: "Jakarta Timur", rating: 4, title: "Bold and comfortable", body: "Strong colour, which is what we wanted. Seat is comfortable for an hour or so.", date: "2026-10-22" },
			{ author: "Lina Tanoto", city: "Surabaya", rating: 5, title: "Great pair", body: "Ordered two for the bedroom. The 3D viewer helped us pick it over the velvet one.", date: "2026-09-30" },
		],
	},
	{
		slug: "awan-tufted-silk-pouf",
		name: "Awan Tufted Silk Pouf",
		category: "chairs",
		rooms: ["living", "bedroom"],
		materials: ["silk"],
		price: 2650000,
		sku: "RL-CHR-AWAN",
		summary: "A round floor pouf in pleated mulberry silk with a single centre button.",
		description: [
			"Awan, cloud, is a low round pouf gathered into soft pleats around a covered centre button. The silk has a shot weave, so it moves between plum and raspberry as you walk past it, which is easiest to appreciate by turning it in 3D.",
			"Use it as extra seating, a footrest or a soft landing beside a reading chair. It is filled with recycled fibre and a firm foam core, so it keeps its shape.",
		],
		model: "specular-silk-pouf",
		photos: [],
		photoAlts: [],
		size: { w: 61, d: 61, h: 20 },
		specs: [
			["Diameter", "61 cm"],
			["Height", "20 cm"],
			["Weight", "4 kg"],
			["Filling", "Foam core with recycled fibre"],
		],
		materialNotes: ["Shot mulberry silk", "Firm foam core", "Recycled polyester fibre", "Covered centre button"],
		care: ["Dry clean the cover only", "Plump and turn it weekly", "Keep away from sharp heels and pet claws"],
		delivery: "courier",
		leadTime: "In stock, ships in 1 to 2 days by courier",
		assembly: { needed: false, minutes: 0, note: "No assembly; it arrives vacuum packed and plumps up within a day" },
		rating: 4.5,
		ratingCount: 42,
		planner: true,
		reviews: [
			{ author: "Intan Maharani", city: "Depok", rating: 5, title: "The colour!", body: "Photos do not do it justice. Turn it in 3D and watch the light move; that is exactly what it does in real life.", date: "2026-11-12" },
			{ author: "Galih Saputra", city: "Malang", rating: 4, title: "Low but useful", body: "Lower than I imagined, more a floor cushion. Perfect for the kids' corner.", date: "2026-10-19" },
			{ author: "Dewi Anggraini", city: "Jakarta Utara", rating: 5, title: "Arrived next day", body: "SiCepat delivered it the next day. It puffed up overnight.", date: "2026-09-26" },
		],
	},
	{
		slug: "tumbuh-teak-bar-stool",
		name: "Tumbuh Teak Bar Stool",
		category: "chairs",
		rooms: ["dining"],
		materials: ["teak"],
		price: 1850000,
		sku: "RL-CHR-TUMBUH",
		summary: "A turned teak bar stool with a dished round seat and a footrest ring, for kitchen islands.",
		description: [
			"Tumbuh is turned on a lathe from solid teak offcuts, so nothing from our larger pieces goes to waste. The round seat is gently dished for comfort and the footrest rail sits where your feet want it at a 90 cm counter.",
			"It is light enough to lift with one hand and ships flat in a single box.",
		],
		photos: ["stool"],
		photoAlts: ["A tall turned teak bar stool beside dried pampas grass in a white room"],
		size: { w: 38, d: 38, h: 75 },
		specs: [
			["Seat height", "75 cm"],
			["Best for counters", "90 to 95 cm"],
			["Seat diameter", "36 cm"],
			["Weight", "4.5 kg"],
		],
		materialNotes: ["Solid teak, lathe turned", "Water-based matte lacquer", "Felt floor protectors"],
		care: ["Wipe with a damp cloth", "Tighten the leg screws every six months", "Avoid leaving wet glasses on the seat"],
		delivery: "courier",
		leadTime: "In stock, ships in 1 to 3 days by courier",
		assembly: { needed: true, minutes: 15, note: "Four legs and a footrest ring; an Allen key is included" },
		rating: 4.6,
		ratingCount: 58,
		planner: true,
		reviews: [
			{ author: "Agus Hidayat", city: "Jakarta Selatan", rating: 5, title: "Bought four", body: "Exactly the right height for our island. Simple, sturdy, warm wood.", date: "2026-11-21" },
			{ author: "Nurul Aini", city: "Bandung", rating: 4, title: "Easy assembly", body: "Took ten minutes per stool. Grain is lovely, one stool slightly lighter in colour than the others.", date: "2026-10-30" },
			{ author: "Kevin Susanto", city: "Tangerang", rating: 5, title: "Comfortable seat", body: "The dished seat makes a big difference for long breakfasts.", date: "2026-09-14" },
		],
	},
	{
		slug: "pijar-copper-wall-sconce",
		name: "Pijar Copper Wall Sconce",
		category: "lighting",
		rooms: ["living", "bedroom", "dining", "terrace"],
		materials: ["metal", "glass"],
		price: 2390000,
		sku: "RL-LGT-PIJAR",
		summary: "A brushed copper barn sconce with a clear glass bulb guard and an adjustable knuckle.",
		description: [
			"Pijar is a compact wall sconce with a wide copper shade, a clear glass bulb guard and a knuckle joint that tilts the light up or down. The copper is brushed in a radial pattern that catches light as the shade turns, which shows beautifully in 3D.",
			"It suits a reading corner, either side of a bed or a covered terrace. It takes a standard E27 bulb; we include a 6 W warm white LED.",
		],
		model: "anisotropy-barn-lamp",
		photos: [],
		photoAlts: [],
		size: { w: 19, d: 23, h: 26 },
		specs: [
			["Shade diameter", "19 cm"],
			["Projection from wall", "23 cm"],
			["Bulb", "E27, 6 W warm white LED included"],
			["Rating", "IP44, suitable for covered terraces"],
		],
		materialNotes: ["Brushed copper shade and backplate", "Clear glass bulb guard", "Solid brass knuckle joint"],
		care: ["Dust with a dry microfibre cloth", "Let the copper patina naturally, or polish it with a copper cream", "Switch off at the mains before changing the bulb"],
		delivery: "courier",
		leadTime: "In stock, ships in 1 to 2 days by courier",
		assembly: { needed: true, minutes: 30, note: "Needs hard wiring; our crew can install it in white-glove cities" },
		rating: 4.7,
		ratingCount: 39,
		featured: true,
		planner: false,
		reviews: [
			{ author: "Teguh Wibowo", city: "Yogyakarta", rating: 5, title: "Warm light", body: "Two either side of our bed. The copper is lovely and the included bulb is a proper warm white.", date: "2026-11-09" },
			{ author: "Maya Siregar", city: "Jakarta Selatan", rating: 4, title: "Get it installed", body: "We asked the crew to install it with our sofa delivery. Neat job, cables hidden.", date: "2026-10-03" },
			{ author: "Fajar Nugroho", city: "Denpasar", rating: 5, title: "Fine on the terrace", body: "Under our roof through heavy rain, no problems so far.", date: "2026-08-21" },
		],
	},
	{
		slug: "lentera-rattan-pendant",
		name: "Lentera Rattan Pendant",
		category: "lighting",
		rooms: ["dining", "living"],
		materials: ["rattan"],
		price: 1690000,
		sku: "RL-LGT-LENTERA",
		summary: "A tiered drum pendant hand woven from natural rattan in Cirebon.",
		description: [
			"Lentera is woven by hand from natural rattan around a light steel frame. The two-tier drum shape throws a soft, patterned light onto ceilings and walls.",
			"Hang one over a side table or a row of three above a dining table. Each comes with 1.5 m of cotton-braided flex and a ceiling rose.",
		],
		photos: ["pendant-rattan"],
		photoAlts: ["A tiered woven rattan drum pendant against a white wall"],
		size: { w: 40, d: 40, h: 46 },
		specs: [
			["Diameter", "40 cm"],
			["Drop", "Adjustable up to 150 cm"],
			["Bulb", "E27, maximum 40 W LED"],
			["Weight", "1.6 kg"],
		],
		materialNotes: ["Natural rattan, hand woven in Cirebon", "Powder-coated steel inner frame", "Cotton-braided flex"],
		care: ["Dust with a soft brush or a hairdryer on the cool setting", "Keep dry; rattan is for indoor use", "Use LED bulbs only"],
		delivery: "courier",
		leadTime: "In stock, ships in 1 to 3 days by courier",
		assembly: { needed: true, minutes: 30, note: "Needs hard wiring; our crew can install it in white-glove cities" },
		rating: 4.8,
		ratingCount: 112,
		badge: "Bestseller",
		planner: false,
		reviews: [
			{ author: "Putri Amelia", city: "Bekasi", rating: 5, title: "Beautiful shadows", body: "At night it throws a lovely pattern on the ceiling. We bought three for the dining table.", date: "2026-11-23" },
			{ author: "Arif Rahman", city: "Makassar", rating: 5, title: "Well packed", body: "Shipped to Makassar by JNE in a huge box, perfectly protected.", date: "2026-10-12" },
			{ author: "Grace Tanujaya", city: "Jakarta Barat", rating: 4, title: "Bigger than expected", body: "Check the dimensions; it is generous. Looks great over a big table.", date: "2026-09-02" },
		],
	},
	{
		slug: "kubah-bamboo-pendant",
		name: "Kubah Bamboo Pendant",
		category: "lighting",
		rooms: ["living", "bedroom"],
		materials: ["rattan"],
		price: 1450000,
		sku: "RL-LGT-KUBAH",
		summary: "A domed pendant woven in a diagonal lattice of fine bamboo strips, with a warm glow.",
		description: [
			"Kubah is woven from thin strips of tali bamboo in a tight diagonal lattice, then shaped into a soft double dome. Lit, it glows like a lantern; unlit, it is a piece of basketry.",
			"It suits living rooms and bedrooms where you want a gentle ambient light rather than a task light.",
		],
		photos: ["pendant-glow"],
		photoAlts: ["A glowing woven bamboo pendant with a diagonal lattice against a dark ceiling"],
		size: { w: 36, d: 36, h: 38 },
		specs: [
			["Diameter", "36 cm"],
			["Drop", "Adjustable up to 150 cm"],
			["Bulb", "E27, maximum 40 W LED"],
			["Weight", "1.1 kg"],
		],
		materialNotes: ["Tali bamboo strips, hand woven", "Natural lacquer", "Cotton-braided flex"],
		care: ["Dust with a soft brush", "Indoor use only", "Use LED bulbs only"],
		delivery: "courier",
		leadTime: "In stock, ships in 1 to 3 days by courier",
		assembly: { needed: true, minutes: 30, note: "Needs hard wiring; our crew can install it in white-glove cities" },
		rating: 4.6,
		ratingCount: 47,
		planner: false,
		reviews: [
			{ author: "Siti Nurhaliza", city: "Bogor", rating: 5, title: "Lantern glow", body: "So warm at night. Our bedroom feels like a resort.", date: "2026-11-05" },
			{ author: "Reza Mahendra", city: "Jakarta Timur", rating: 4, title: "Delicate", body: "Beautiful weave, handle it carefully when installing.", date: "2026-10-08" },
			{ author: "Yulia Kartika", city: "Semarang", rating: 5, title: "Great value", body: "Better made than ones I have seen at twice the price.", date: "2026-08-30" },
		],
	},
	{
		slug: "embun-glass-bud-vase-pair",
		name: "Embun Glass Bud Vase Pair",
		category: "decor",
		rooms: ["living", "bedroom", "dining"],
		materials: ["glass"],
		price: 690000,
		sku: "RL-DEC-EMBUN",
		summary: "Two mouth-blown glass bud vases on footed bases, one clear and one frosted.",
		description: [
			"Embun, dew, is a pair of small footed bud vases blown by hand: one crystal clear, one softly frosted. Together they show how differently glass holds light, which is easiest to see as you turn them in 3D.",
			"Each holds a few stems of wood sorrel, frangipani or a single orchid spray.",
		],
		model: "glass-vase-flowers",
		photos: [],
		photoAlts: [],
		size: { w: 22, d: 14, h: 20 },
		specs: [
			["Height", "13 cm each, 20 cm with stems"],
			["Opening", "3 cm"],
			["Set", "2 vases, stems not included"],
			["Weight", "0.6 kg the pair"],
		],
		materialNotes: ["Mouth-blown borosilicate glass", "One clear, one acid-frosted"],
		care: ["Hand wash in warm water", "Change the water every two days", "Not dishwasher safe"],
		delivery: "courier",
		leadTime: "In stock, ships in 1 to 2 days by courier",
		assembly: { needed: false, minutes: 0, note: "No assembly needed" },
		rating: 4.7,
		ratingCount: 36,
		planner: false,
		reviews: [
			{ author: "Anisa Rahmawati", city: "Jakarta Selatan", rating: 5, title: "Perfect gift", body: "Gave them as a housewarming gift. The frosted one is my favourite.", date: "2026-11-18" },
			{ author: "Bayu Aditya", city: "Surabaya", rating: 4, title: "Small", body: "Smaller than I pictured, so read the dimensions. Very well made.", date: "2026-10-25" },
			{ author: "Citra Dewanti", city: "Bandung", rating: 5, title: "Arrived intact", body: "Double boxed with honeycomb paper. Not a scratch.", date: "2026-09-20" },
		],
	},
	{
		slug: "rimbun-terracotta-planter",
		name: "Rimbun Terracotta Planter",
		category: "decor",
		rooms: ["living", "terrace"],
		materials: ["ceramic"],
		price: 1250000,
		sku: "RL-DEC-RIMBUN",
		summary: "A wide-bellied terracotta planter from Kasongan, sold with a lifelike faux caladium.",
		description: [
			"Rimbun is thrown by hand in Kasongan, the potters' village south of Yogyakarta, in unglazed terracotta with a rolled rim. We sell it planted with a lifelike faux caladium, so it stays lush in rooms with little light.",
			"Prefer a real plant? The pot has a drainage hole and a matching saucer, and works just as well with live soil.",
		],
		model: "diffuse-transmission-plant",
		photos: [],
		photoAlts: [],
		size: { w: 70, d: 66, h: 84 },
		specs: [
			["Pot diameter", "42 cm"],
			["Overall height", "84 cm with plant"],
			["Drainage", "Hole with matching saucer"],
			["Weight", "9 kg"],
		],
		materialNotes: ["Hand-thrown Kasongan terracotta", "Faux caladium with UV-stable leaves", "Matching terracotta saucer"],
		care: ["Dust the leaves with a soft cloth", "Seal the pot inside before planting live soil", "Bring indoors during heavy rain if used outside"],
		delivery: "white-glove",
		leadTime: "In stock in Jakarta, delivered in 3 to 7 days",
		assembly: { needed: false, minutes: 0, note: "Arrives planted and ready" },
		rating: 4.5,
		ratingCount: 26,
		planner: true,
		reviews: [
			{ author: "Joko Susilo", city: "Yogyakarta", rating: 5, title: "Fooled my mother", body: "She tried to water it. The pot is beautiful and heavy.", date: "2026-11-15" },
			{ author: "Elisabeth Sihombing", city: "Jakarta Pusat", rating: 4, title: "Large", body: "It takes up a real corner, so use the planner first. Very lush.", date: "2026-10-01" },
			{ author: "Hana Pertiwi", city: "Tangerang", rating: 5, title: "Corner solved", body: "Our dark hallway corner finally has some green.", date: "2026-09-11" },
		],
	},
	{
		slug: "kilau-iridescent-serving-dish",
		name: "Kilau Iridescent Serving Dish",
		category: "decor",
		rooms: ["dining"],
		materials: ["glass"],
		price: 890000,
		sku: "RL-DEC-KILAU",
		summary: "A wide serving dish with an iridescent glass rim and a gold lustre base.",
		description: [
			"Kilau is a wide, shallow serving dish for olives, kue kering or fruit. The rim is pressed glass with an iridescent coating that shifts from violet to green as you move; the base carries a hand-applied gold lustre.",
			"Turn it in 3D to see the colour play before it reaches your table.",
		],
		model: "iridescent-dish-with-olives",
		photos: [],
		photoAlts: [],
		size: { w: 46, d: 46, h: 29 },
		specs: [
			["Diameter", "46 cm"],
			["Depth", "5 cm"],
			["Food safe", "Yes, hand wash only"],
			["Weight", "1.8 kg"],
		],
		materialNotes: ["Pressed glass with iridescent coating", "Hand-applied gold lustre"],
		care: ["Hand wash with a soft sponge", "Not microwave or dishwasher safe", "Avoid abrasive cleaners on the lustre"],
		delivery: "courier",
		leadTime: "In stock, ships in 1 to 2 days by courier",
		assembly: { needed: false, minutes: 0, note: "No assembly needed" },
		rating: 4.4,
		ratingCount: 19,
		planner: false,
		reviews: [
			{ author: "Maria Lumban", city: "Medan", rating: 5, title: "Lebaran table star", body: "Filled it with nastar for Lebaran and everyone asked where it came from.", date: "2026-10-27" },
			{ author: "Dani Kurniawan", city: "Jakarta Selatan", rating: 4, title: "Hand wash only", body: "Gorgeous colour shift. Just remember it cannot go in the dishwasher.", date: "2026-09-29" },
			{ author: "Rina Oktaviani", city: "Bekasi", rating: 4, title: "Big dish", body: "Wider than most of our plates. Great for parties.", date: "2026-08-19" },
		],
	},
	{
		slug: "gubah-turned-teak-vase",
		name: "Gubah Turned Teak Vase",
		category: "decor",
		rooms: ["living", "bedroom"],
		materials: ["teak"],
		price: 750000,
		sku: "RL-DEC-GUBAH",
		summary: "A tall vessel turned from a single block of teak root, for dried stems and pampas.",
		description: [
			"Gubah is turned from a single block of teak root, a part of the tree most workshops burn. The grain swirls more than trunk wood, so every vase is different.",
			"It is sealed inside for dried arrangements; for fresh flowers, slip in a glass liner.",
		],
		photos: ["vase-teak"],
		photoAlts: ["A tall turned wooden vase in warm late afternoon light"],
		size: { w: 14, d: 14, h: 32 },
		specs: [
			["Height", "32 cm"],
			["Diameter", "14 cm"],
			["Use", "Dried stems, or fresh with a glass liner"],
			["Weight", "1.2 kg"],
		],
		materialNotes: ["Reclaimed teak root", "Food-safe oil and wax finish", "Sealed interior"],
		care: ["Dust with a dry cloth", "Refresh with beeswax twice a year", "Do not fill with water without a liner"],
		delivery: "courier",
		leadTime: "In stock, ships in 1 to 2 days by courier",
		assembly: { needed: false, minutes: 0, note: "No assembly needed" },
		rating: 4.9,
		ratingCount: 31,
		planner: false,
		reviews: [
			{ author: "Larasati Ningrum", city: "Jakarta Selatan", rating: 5, title: "Sculpture", body: "Even empty it looks like a sculpture. The grain on mine is wild.", date: "2026-11-27" },
			{ author: "Tommy Chandra", city: "Surabaya", rating: 5, title: "Smells of teak", body: "Opened the box and the room smelled of wood. Beautiful.", date: "2026-10-14" },
			{ author: "Wulan Safitri", city: "Bandung", rating: 4, title: "Use a liner", body: "Read the note about water. With a glass liner it works for fresh flowers too.", date: "2026-09-06" },
		],
	},
	{
		slug: "tanah-clay-vase",
		name: "Tanah Clay Vase",
		category: "decor",
		rooms: ["living", "dining"],
		materials: ["ceramic"],
		price: 520000,
		sku: "RL-DEC-TANAH",
		summary: "A round-bellied clay jug vase with a looped handle, burnished by hand in Plered.",
		description: [
			"Tanah is shaped and burnished by hand in Plered, Purwakarta, where potters have worked the local clay for centuries. Burnishing with a river stone gives it a soft sheen without any glaze.",
			"It is glazed inside, so it holds water for fresh branches and greenery.",
		],
		photos: ["vase-clay"],
		photoAlts: ["A round clay jug vase with green branches casting a shadow on a white wall"],
		size: { w: 22, d: 18, h: 26 },
		specs: [
			["Height", "26 cm"],
			["Belly diameter", "22 cm"],
			["Watertight", "Glazed interior"],
			["Weight", "1.4 kg"],
		],
		materialNotes: ["Plered earthenware", "Stone-burnished exterior", "Food-safe glaze inside"],
		care: ["Wipe the outside with a dry cloth", "Rinse inside with warm water", "Place on a coaster on wooden furniture"],
		delivery: "courier",
		leadTime: "In stock, ships in 1 to 2 days by courier",
		assembly: { needed: false, minutes: 0, note: "No assembly needed" },
		rating: 4.6,
		ratingCount: 44,
		planner: false,
		reviews: [
			{ author: "Indah Permatasari", city: "Purwakarta", rating: 5, title: "Local pride", body: "Lovely to see Plered pottery styled this way.", date: "2026-11-11" },
			{ author: "Aditya Nugraha", city: "Jakarta Selatan", rating: 4, title: "Soft sheen", body: "The burnish is subtle and beautiful. Slight variation from the photo, as expected for handmade.", date: "2026-10-09" },
			{ author: "Vera Kristanti", city: "Depok", rating: 5, title: "Holds water", body: "Glazed inside, so my monstera cuttings live in it now.", date: "2026-09-15" },
		],
	},
];

export function productBySlug(slug: string): Product {
	const product = PRODUCTS.find((candidate) => candidate.slug === slug);
	if (!product) throw new Error(`Unknown product ${slug}`);
	return product;
}

export function categoryLabel(key: Category): string {
	return CATEGORIES.find((category) => category.key === key)?.label ?? key;
}

export function productPath(product: Pick<Product, "slug">): string {
	return `/products/${product.slug}/`;
}

export function modelUrlPath(product: Product): string | undefined {
	return product.model ? `/models/${product.model}.glb` : undefined;
}
