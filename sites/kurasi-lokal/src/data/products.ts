/**
 * The Kurasi catalogue. Every product, price, stock level and review is fictional.
 * Images refer to files in src/assets/photos by name.
 */
import type { DepartmentId } from "./site";

export type CategoryId = "bags" | "sandals" | "heels-wedges" | "mukena" | "scarves";

export interface Category {
	id: CategoryId;
	label: string;
	/** Short label for category cards. */
	card: string;
	intro: string;
	image: string;
	imageAlt: string;
	position?: string;
}

export const CATEGORIES: Category[] = [
	{
		id: "bags",
		label: "Bags",
		card: "Bags",
		intro: "Totes, shoulder bags, crossbody and top-handle bags from six Indonesian labels, priced Rp 229.000 to Rp 789.000, in Garut cowhide, embossed leather, canvas and soft vegan leather.",
		image: "structured",
		imageAlt: "A sage green structured tote standing in front of a blush pink tote",
		position: "50% 45%",
	},
	{
		id: "sandals",
		label: "Sandals",
		card: "Sandals",
		intro: "Flat sandals, slides and flatforms made in Bogor and Solo, Rp 149.000 to Rp 269.000, with cushioned footbeds and non-slip soles. Women's EU 36 to 41 and men's EU 39 to 44.",
		image: "slide-knot",
		imageAlt: "Knot slides in plum, olive and cream worn on a yellow backdrop",
	},
	{
		id: "heels-wedges",
		label: "Heels and wedges",
		card: "Heels and wedges",
		intro: "Sandal heels and wedges from Laksmi and Salaka in Bogor, Rp 259.000 to Rp 299.000, with heels from 7 to 9 cm and arch-moulded footbeds. EU 36 to 41.",
		image: "wedge-nude",
		imageAlt: "A nude wedge sandal with a gold buckle on a white ground",
	},
	{
		id: "mukena",
		label: "Mukena",
		card: "Mukena",
		intro: "Mukena from Lirih in Tasikmalaya with bordir lace edges and printed travel sets, Rp 269.000 to Rp 459.000. The Ramadan 2027 lace batch is open for pre-order now.",
		image: "mukena-floral",
		imageAlt: "A woman in a blue floral printed mukena standing by a white arch",
		position: "50% 25%",
	},
	{
		id: "scarves",
		label: "Scarves and hijab",
		card: "Scarves and hijab",
		intro: "Silk twill squares and voile pashmina from Aruna Sutra in Bandung, and children's instant hijab from Tunas, Rp 79.000 to Rp 309.000.",
		image: "pashmina-olive",
		imageAlt: "An olive voile pashmina loosely folded on jute with dried flowers",
	},
];

export const CATEGORY_LABEL: Record<CategoryId, string> = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.label])) as Record<CategoryId, string>;

export type SizeKind = "one" | "women-eu" | "men-eu" | "kids-eu" | "mukena" | "kids-hijab";

export interface ProductImage {
	src: string;
	alt: string;
	position?: string;
}

export interface Colour {
	name: string;
	hex: string;
	/** Indexes into images, first one leads the gallery. */
	images: number[];
}

export interface Size {
	label: string;
	stock: number;
}

export interface Review {
	author: string;
	city: string;
	rating: number;
	date: string;
	title: string;
	body: string;
}

export type Badge = "New arrival" | "Best seller" | "Pre-order" | "Early access" | "Live price";

export interface Product {
	sku: string;
	slug: string;
	name: string;
	brand: string;
	department: DepartmentId;
	category: CategoryId;
	type: string;
	price: number;
	compareAt?: number;
	images: ProductImage[];
	colours: Colour[];
	sizeKind: SizeKind;
	sizes: Size[];
	badge?: Badge;
	/** Estimated ship window for pre-order pieces, ISO dates. */
	preorder?: { from: string; to: string; batch: string };
	/** Members-first drops open to everyone on this date. */
	earlyAccess?: { opensToAll: string };
	live?: boolean;
	rating: number;
	reviewCount: number;
	reviews: Review[];
	short: string;
	description: string;
	details: string[];
	dimensions?: string[];
	materials: string[];
	care: string[];
	added: string;
	popularity: number;
}

const WOMEN_EU = (stock: number[]): Size[] => ["36", "37", "38", "39", "40", "41"].map((label, i) => ({ label, stock: stock[i] ?? 0 }));
const MEN_EU = (stock: number[]): Size[] => ["39", "40", "41", "42", "43", "44"].map((label, i) => ({ label, stock: stock[i] ?? 0 }));
const KIDS_EU = (stock: number[]): Size[] => ["24", "25", "26", "27", "28", "29", "30", "31"].map((label, i) => ({ label, stock: stock[i] ?? 0 }));
const ONE = (stock: number): Size[] => [{ label: "One size", stock }];

const CARE_LEATHER = ["Wipe with a dry, soft cloth", "Condition every three months with a neutral leather balm", "Store stuffed with paper in the dust bag provided"];
const CARE_VEGAN = ["Wipe with a damp cloth and mild soap", "Keep out of direct sun to protect the colour", "Store upright in the dust bag provided"];
const CARE_CANVAS = ["Spot clean with a soft brush and mild soap", "Do not machine wash", "Air dry in the shade"];
const CARE_SHOES = ["Wipe with a damp cloth after wear", "Let dry away from direct sun", "Keep in the cloth bag provided"];
const CARE_MUKENA = ["Machine wash cold on a gentle cycle inside a laundry net", "Do not bleach; dry in the shade", "Iron on low on the reverse of the embroidery"];
const CARE_SILK = ["Dry clean or hand wash cold with silk shampoo", "Roll in a towel to dry, never wring", "Iron on silk setting while slightly damp"];

export const PRODUCTS: Product[] = [
	{
		sku: "KR-SK-CAM",
		slug: "saka-camera-crossbody",
		name: "Saka Camera Crossbody",
		brand: "saka",
		department: "women",
		category: "bags",
		type: "Crossbody",
		price: 389_000,
		compareAt: 449_000,
		images: [
			{ src: "camera-taupe-on", alt: "A woman in a white lace dress holding the taupe Saka camera crossbody and the black one", position: "50% 25%" },
			{ src: "camera", alt: "The Saka camera crossbody in taupe stacked on the black version, front zip pocket visible" },
		],
		colours: [
			{ name: "Taupe", hex: "#8f7a6a", images: [0, 1] },
			{ name: "Black", hex: "#1f1f22", images: [1, 0] },
		],
		sizeKind: "one",
		sizes: ONE(14),
		badge: "Best seller",
		live: true,
		rating: 4.8,
		reviewCount: 212,
		reviews: [
			{ author: "Anisa Rahma", city: "Jakarta Barat", rating: 5, date: "2026-11-21", title: "Fits a phone, wallet and power bank", body: "Took the taupe one to a wedding and to work the next day. The front zip is perfect for e-money cards on the MRT." },
			{ author: "Dinda Kusuma", city: "Tangerang", rating: 5, date: "2026-10-30", title: "Strap is long enough", body: "I am 168 cm and can wear it crossbody with room to spare. Black looks smart with batik." },
			{ author: "Wulan Sari", city: "Malang", rating: 4, date: "2026-09-12", title: "Smaller than I pictured", body: "Read the dimensions, it is compact. Quality is great though and the zips run smooth." },
		],
		short: "A compact two-zip camera bag in pebbled leather with a long adjustable strap",
		description:
			"The Saka camera crossbody is the bag for days that start with a commute and end at a dinner. Two zip compartments keep your phone apart from your keys, and a front zip pocket holds e-money and transit cards. The strap adjusts from shoulder to crossbody length.",
		details: ["Two main zip compartments and one front zip pocket", "Adjustable strap from 105 to 130 cm", "Soft gold solid brass zips", "Fits a 6.9 inch phone"],
		dimensions: ["Width 22 cm", "Height 16 cm", "Depth 8 cm", "Weight 420 g"],
		materials: ["Pebbled split cowhide, embossed in Surabaya", "Cotton twill lining"],
		care: CARE_LEATHER,
		added: "2026-09-02",
		popularity: 98,
	},
	{
		sku: "KR-DN-BRL",
		slug: "danu-barrel-bag",
		name: "Gendang Barrel Bag",
		brand: "danu-leather",
		department: "women",
		category: "bags",
		type: "Shoulder bag",
		price: 459_000,
		images: [
			{ src: "barrel-maroon", alt: "The Gendang barrel bag in maroon beside the dusty rose version, both with long straps", position: "50% 55%" },
			{ src: "barrel-rose", alt: "The Gendang barrel bag in dusty rose with tan handles and a detachable strap", position: "50% 55%" },
		],
		colours: [
			{ name: "Maroon", hex: "#6b1f2a", images: [0, 1] },
			{ name: "Dusty rose", hex: "#b88c80", images: [1, 0] },
		],
		sizeKind: "one",
		sizes: ONE(40),
		badge: "Pre-order",
		preorder: { from: "2027-01-11", to: "2027-01-15", batch: "January batch, 120 bags" },
		rating: 4.9,
		reviewCount: 87,
		reviews: [
			{ author: "Nadia Pramesti", city: "Jakarta Selatan", rating: 5, date: "2026-11-08", title: "Worth the wait", body: "Pre-ordered the maroon in October and it shipped inside the window they gave. The leather is thick and smells like a real workshop." },
			{ author: "Ayu Lestari", city: "Bogor", rating: 5, date: "2026-10-02", title: "Handles feel solid", body: "I carry my tumbler and a book and it keeps its round shape. Initials of the stitcher inside the lining is a lovely touch." },
		],
		short: "A round barrel bag in Garut cowhide with top handles and a detachable strap",
		description:
			"Danu's barrel bag is cut from vegetable-retanned cowhide chosen hide by hide in Sukaregang, Garut. It carries by its rolled top handles or on the detachable shoulder strap, and opens wide on a two-way zip. The January batch of 120 bags is open for pre-order now.",
		details: ["Rolled top handles with 12 cm drop", "Detachable, adjustable shoulder strap", "Two-way top zip and inner slip pocket", "Stitcher's initials inside the lining"],
		dimensions: ["Width 28 cm", "Height 17 cm", "Depth 17 cm", "Weight 690 g"],
		materials: ["Vegetable-retanned Garut cowhide", "Cotton canvas lining"],
		care: CARE_LEATHER,
		added: "2026-12-01",
		popularity: 90,
	},
	{
		sku: "KR-SL-BKW",
		slug: "salaka-buckle-wedge",
		name: "Salaka Buckle Wedge 9 cm",
		brand: "salaka",
		department: "women",
		category: "heels-wedges",
		type: "Wedge",
		price: 259_000,
		compareAt: 299_000,
		images: [
			{ src: "wedge-nude", alt: "The Salaka buckle wedge in nude with a croc-embossed toe strap and a white sole edge" },
			{ src: "wedge-black", alt: "A pair of Salaka buckle wedges in black with gold buckles on a tan backdrop" },
		],
		colours: [
			{ name: "Nude", hex: "#d8b7a3", images: [0] },
			{ name: "Black", hex: "#1c1b1d", images: [1] },
		],
		sizeKind: "women-eu",
		sizes: WOMEN_EU([4, 9, 12, 0, 6, 2]),
		badge: "Best seller",
		rating: 4.7,
		reviewCount: 356,
		reviews: [
			{ author: "Citra Handayani", city: "Bandung", rating: 5, date: "2026-11-15", title: "Light like a flat", body: "Wore them for a full day at a wedding reception, standing most of it. The arch is real. Size 38 is true to my sneakers." },
			{ author: "Putri Maharani", city: "Semarang", rating: 4, date: "2026-10-19", title: "Strap is a bit stiff at first", body: "Took two wears for the ankle strap to soften. The nude goes with everything." },
			{ author: "Sri Wahyuni", city: "Jakarta Timur", rating: 5, date: "2026-09-27", title: "Bought a second colour", body: "Got the black after a month with the nude. Comfortable on the KRL commute." },
		],
		short: "A 9 cm EVA wedge with a croc-embossed toe strap and a buckled ankle strap",
		description:
			"Salaka's best-selling wedge is built on a featherlight EVA core, so a 9 cm height weighs less than many flats. The footbed is moulded with an arch and topped with soft faux suede, and the ankle strap buckles in three positions. Sizes run true; if you are between sizes, take the larger.",
		details: ["Heel height 9 cm, front platform 2.5 cm", "Moulded arch footbed with faux suede lining", "Ankle strap with gold-tone buckle, three holes", "Non-slip rubber outsole"],
		materials: ["Faux leather upper with croc emboss", "EVA wedge core, rubber outsole"],
		care: CARE_SHOES,
		added: "2026-08-14",
		popularity: 96,
	},
	{
		sku: "KR-DN-CRT",
		slug: "garut-croc-embossed-tote",
		name: "Garut Croc-Embossed Tote",
		brand: "danu-leather",
		department: "women",
		category: "bags",
		type: "Tote",
		price: 489_000,
		compareAt: 589_000,
		images: [{ src: "croc-tote", alt: "A sand-coloured croc-embossed leather tote with long handles on a white ground" }],
		colours: [{ name: "Sand", hex: "#bfa98c", images: [0] }],
		sizeKind: "one",
		sizes: ONE(9),
		rating: 4.8,
		reviewCount: 64,
		reviews: [
			{ author: "Rina Oktaviani", city: "Jakarta Pusat", rating: 5, date: "2026-11-02", title: "Fits my 14 inch laptop", body: "Stands on its own on the office floor. The emboss looks expensive without being loud." },
			{ author: "Maya Puspita", city: "Depok", rating: 5, date: "2026-10-11", title: "Great sale price", body: "Bought it in the year-end sale. Handles sit well on the shoulder even with a heavy load." },
		],
		short: "A structured shoulder tote in croc-embossed Garut cowhide, sized for a laptop",
		description:
			"A clean, upright tote for the working week, in cowhide embossed with a fine croc grain in Garut. The handles have a 24 cm drop to sit on the shoulder over a blazer, and the inside has a padded sleeve for a 14 inch laptop and a zip pocket.",
		details: ["Handle drop 24 cm", "Padded sleeve for a 14 inch laptop", "Inner zip pocket and two slip pockets", "Magnetic top closure"],
		dimensions: ["Width 36 cm", "Height 28 cm", "Depth 12 cm", "Weight 880 g"],
		materials: ["Croc-embossed Garut cowhide", "Microsuede lining"],
		care: CARE_LEATHER,
		added: "2026-07-20",
		popularity: 80,
	},
	{
		sku: "KR-DN-DOM",
		slug: "kubah-dome-satchel",
		name: "Kubah Dome Satchel",
		brand: "danu-leather",
		department: "women",
		category: "bags",
		type: "Top handle",
		price: 529_000,
		images: [{ src: "dome", alt: "A brick red dome satchel with rolled handles and a fine textured grain" }],
		colours: [{ name: "Brick red", hex: "#8e2a2a", images: [0] }],
		sizeKind: "one",
		sizes: ONE(6),
		badge: "New arrival",
		rating: 4.9,
		reviewCount: 23,
		reviews: [
			{ author: "Laras Ayuningtyas", city: "Yogyakarta", rating: 5, date: "2026-12-03", title: "The colour is perfect", body: "A deep brick red, not orange. Looks lovely with a cream kebaya." },
			{ author: "Indah Permatasari", city: "Jakarta Selatan", rating: 5, date: "2026-11-29", title: "Classic shape", body: "Zips all the way round so it opens flat. Feels like a bag I will keep for ten years." },
		],
		short: "A classic dome satchel in textured cowhide with a zip-around opening",
		description:
			"The Kubah satchel takes its name from the dome of a mosque: a rounded top, a flat base and a zip that runs all the way round so the bag opens wide. Rolled handles sit in the hand, and a detachable strap is tucked in the inner pocket.",
		details: ["Zip-around opening", "Rolled handles with 11 cm drop", "Detachable shoulder strap", "Four protective base feet"],
		dimensions: ["Width 30 cm", "Height 22 cm", "Depth 13 cm", "Weight 760 g"],
		materials: ["Textured Garut cowhide", "Cotton twill lining"],
		care: CARE_LEATHER,
		added: "2026-12-05",
		popularity: 74,
	},
	{
		sku: "KR-DN-GSP",
		slug: "gesper-buckle-flap-crossbody",
		name: "Gesper Buckle Flap Crossbody",
		brand: "danu-leather",
		department: "women",
		category: "bags",
		type: "Crossbody",
		price: 419_000,
		images: [{ src: "buckle-flap", alt: "A cognac leather crossbody with a wide buckle across the flap, standing on white" }],
		colours: [{ name: "Cognac", hex: "#a5602c", images: [0] }],
		sizeKind: "one",
		sizes: ONE(11),
		rating: 4.6,
		reviewCount: 41,
		reviews: [
			{ author: "Tiara Salsabila", city: "Bekasi", rating: 5, date: "2026-10-24", title: "Statement buckle", body: "People ask about it every time. Holds a phone, lipstick and a small wallet." },
			{ author: "Vina Anggraini", city: "Surabaya", rating: 4, date: "2026-09-18", title: "Nice leather", body: "The cognac darkens slowly with use, which I like. Strap could be longer for crossbody on taller people." },
		],
		short: "A flap crossbody in smooth cognac cowhide with an oversized buckle",
		description:
			"Gesper means buckle, and this one is the whole point: a wide leather buckle across a clean flap, with a hidden magnet underneath so it opens with one hand. The strap adjusts for shoulder or crossbody wear.",
		details: ["Hidden magnetic flap closure", "Adjustable strap from 95 to 120 cm", "One inner slip pocket", "Edges painted in four coats"],
		dimensions: ["Width 24 cm", "Height 16 cm", "Depth 7 cm", "Weight 510 g"],
		materials: ["Smooth vegetable-retanned cowhide", "Microsuede lining"],
		care: CARE_LEATHER,
		added: "2026-06-10",
		popularity: 66,
	},
	{
		sku: "KR-DN-SKR",
		slug: "sukaregang-work-bag",
		name: "Sukaregang Work Bag",
		brand: "danu-leather",
		department: "women",
		category: "bags",
		type: "Top handle",
		price: 789_000,
		images: [{ src: "tan-handbag", alt: "A tan leather work bag with two top handles against a blue-grey wall", position: "50% 40%" }],
		colours: [{ name: "Tan", hex: "#b06a35", images: [0] }],
		sizeKind: "one",
		sizes: ONE(4),
		rating: 4.9,
		reviewCount: 38,
		reviews: [
			{ author: "Dewi Anggraeni", city: "Jakarta Selatan", rating: 5, date: "2026-11-11", title: "My work bag for years to come", body: "Holds a laptop, a file folder and my lunch box. The leather is thick and the stitching even." },
			{ author: "Hana Wijaya", city: "Tangerang Selatan", rating: 5, date: "2026-08-30", title: "Feels premium", body: "Worth every rupiah. Danu sent a small care card and leather balm sample too." },
		],
		short: "A full-grain tan work bag with a laptop compartment and a trolley sleeve",
		description:
			"Named for the leather quarter of Garut, the work bag is Danu's most considered piece: full-grain tan cowhide, a padded laptop compartment, a zip file pocket and a back sleeve that slides over a suitcase handle.",
		details: ["Padded compartment for a 15 inch laptop", "Back trolley sleeve", "Top zip and two inner pockets", "Detachable shoulder strap"],
		dimensions: ["Width 38 cm", "Height 29 cm", "Depth 13 cm", "Weight 1,1 kg"],
		materials: ["Full-grain vegetable-retanned Garut cowhide", "Cotton canvas lining"],
		care: CARE_LEATHER,
		added: "2026-05-18",
		popularity: 62,
	},
	{
		sku: "KR-DN-MSG",
		slug: "danu-messenger",
		name: "Danu Messenger",
		brand: "danu-leather",
		department: "men",
		category: "bags",
		type: "Messenger",
		price: 649_000,
		images: [{ src: "men-messenger", alt: "A man wearing a cognac leather messenger bag with an embossed name tab", position: "50% 55%" }],
		colours: [{ name: "Cognac", hex: "#8f4b25", images: [0] }],
		sizeKind: "one",
		sizes: ONE(8),
		rating: 4.8,
		reviewCount: 57,
		reviews: [
			{ author: "Rizky Pratama", city: "Jakarta Pusat", rating: 5, date: "2026-11-05", title: "Fits an iPad and a charger", body: "Exactly the size I wanted for meetings. The leather has a nice pull-up effect." },
			{ author: "Andi Saputra", city: "Makassar", rating: 5, date: "2026-10-01", title: "Shipped well packed", body: "Arrived in five days to Makassar in a cloth bag inside a box. Solid hardware." },
		],
		short: "A men's upright messenger in oiled Garut cowhide that fits an 11 inch tablet",
		description:
			"An upright messenger for men who carry a tablet, a charger and a notebook. Cut from oiled cowhide that shows a pull-up effect when it creases, with two front zip pockets and a padded back panel.",
		details: ["Fits an 11 inch tablet", "Two front zip pockets", "Adjustable strap up to 135 cm", "Padded back panel"],
		dimensions: ["Width 26 cm", "Height 30 cm", "Depth 8 cm", "Weight 820 g"],
		materials: ["Oiled pull-up Garut cowhide", "Cotton canvas lining"],
		care: CARE_LEATHER,
		added: "2026-07-01",
		popularity: 64,
	},
	{
		sku: "KR-SK-CRT",
		slug: "saka-croc-tote",
		name: "Saka Croc Tote",
		brand: "saka",
		department: "women",
		category: "bags",
		type: "Tote",
		price: 469_000,
		images: [{ src: "croc-grey", alt: "A slate grey croc-embossed tote standing on top of two croc totes in tan and olive", position: "50% 35%" }],
		colours: [{ name: "Slate grey", hex: "#62666c", images: [0] }],
		sizeKind: "one",
		sizes: ONE(12),
		rating: 4.7,
		reviewCount: 96,
		reviews: [
			{ author: "Ratih Purnama", city: "Surabaya", rating: 5, date: "2026-10-28", title: "Stands up on its own", body: "Saka really does make bags that keep their shape. Grey is a nice change from black." },
			{ author: "Melati Hasanah", city: "Sidoarjo", rating: 4, date: "2026-09-09", title: "Roomy", body: "Fits a prayer set and laptop. I wish it had a zip top, but the magnet is strong." },
		],
		short: "An upright croc-embossed tote with slim handles and a magnetic closure",
		description:
			"Drafted by hand by Saka's founder and tested with a weighted load for a week, this tote keeps its upright shape full or empty. The croc emboss is pressed in the Surabaya workshop with Saka's own plates.",
		details: ["Handle drop 25 cm", "Magnetic top closure", "Inner zip pocket", "Base studs"],
		dimensions: ["Width 35 cm", "Height 30 cm", "Depth 13 cm", "Weight 790 g"],
		materials: ["Croc-embossed split cowhide", "Microsuede lining"],
		care: CARE_LEATHER,
		added: "2026-04-22",
		popularity: 72,
	},
	{
		sku: "KR-SK-SDS",
		slug: "saka-suede-shopper",
		name: "Saka Suede Shopper",
		brand: "saka",
		department: "women",
		category: "bags",
		type: "Tote",
		price: 499_000,
		images: [{ src: "suede-tote", alt: "An espresso brown suede shopper with cream leather handles on a white plinth against amber light" }],
		colours: [{ name: "Espresso", hex: "#3b2a22", images: [0] }],
		sizeKind: "one",
		sizes: ONE(18),
		badge: "Early access",
		earlyAccess: { opensToAll: "2026-12-22" },
		rating: 4.8,
		reviewCount: 12,
		reviews: [
			{ author: "Clara Wibisono", city: "Jakarta Utara", rating: 5, date: "2026-12-09", title: "Soft and rich", body: "Got it in the members drop. The cream handles make it feel special." },
			{ author: "Lia Kartika", city: "Bandung", rating: 4, date: "2026-12-07", title: "Lovely suede", body: "Bought the suede spray too as recommended. A bit heavy when full." },
		],
		short: "A soft suede shopper with contrast cream handles and a detachable strap",
		description:
			"A members-first drop from Saka: a roomy shopper in espresso suede with smooth cream leather handles and a detachable long strap. Open to Kurasi members now, and to everyone from 22 December 2026.",
		details: ["Handle drop 20 cm, detachable strap", "Zip top", "Inner zip pocket and key clip", "Suede protector applied at the workshop"],
		dimensions: ["Width 34 cm", "Height 31 cm", "Depth 14 cm", "Weight 850 g"],
		materials: ["Cow suede", "Smooth leather handles", "Cotton twill lining"],
		care: ["Brush with a suede brush after wear", "Treat with a suede protector spray every season", "Keep away from rain"],
		added: "2026-12-08",
		popularity: 70,
	},
	{
		sku: "KR-SK-CSH",
		slug: "saka-croc-shoulder-bag",
		name: "Saka Croc Shoulder Bag",
		brand: "saka",
		department: "women",
		category: "bags",
		type: "Shoulder bag",
		price: 449_000,
		images: [{ src: "tan-croc", alt: "A cognac shoulder bag with a croc-embossed front panel and zip pockets on draped leather" }],
		colours: [{ name: "Cognac croc", hex: "#8a4a24", images: [0] }],
		sizeKind: "one",
		sizes: ONE(7),
		rating: 4.6,
		reviewCount: 33,
		reviews: [
			{ author: "Yunita Hapsari", city: "Jakarta Selatan", rating: 5, date: "2026-10-15", title: "Two textures, one bag", body: "The croc panel against smooth leather is really well done." },
			{ author: "Farah Nabila", city: "Bogor", rating: 4, date: "2026-08-21", title: "Good daily bag", body: "Comfortable on the shoulder. Side zips are handy for my phone." },
		],
		short: "A slouchy shoulder bag with a croc-embossed panel and two side zips",
		description:
			"A softer Saka shape: a shoulder bag with a croc-embossed front panel framed in smooth cognac leather, with two vertical zips that open onto quick-grab pockets.",
		details: ["Two vertical zip pockets", "Top zip", "Handle drop 22 cm", "Inner slip pocket"],
		dimensions: ["Width 33 cm", "Height 29 cm", "Depth 10 cm", "Weight 720 g"],
		materials: ["Smooth and croc-embossed split cowhide", "Cotton lining"],
		care: CARE_LEATHER,
		added: "2026-05-30",
		popularity: 58,
	},
	{
		sku: "KR-SK-HOB",
		slug: "saka-slouch-hobo",
		name: "Saka Slouch Hobo",
		brand: "saka",
		department: "women",
		category: "bags",
		type: "Shoulder bag",
		price: 429_000,
		compareAt: 529_000,
		images: [{ src: "black-hobo", alt: "A black leather slouch hobo bag with a long single handle on a white ground" }],
		colours: [{ name: "Black", hex: "#141416", images: [0] }],
		sizeKind: "one",
		sizes: ONE(10),
		rating: 4.7,
		reviewCount: 48,
		reviews: [
			{ author: "Nurul Fadhila", city: "Jakarta Timur", rating: 5, date: "2026-11-25", title: "Soft and slouchy", body: "Exactly the hobo shape I wanted. The leather is buttery." },
			{ author: "Gita Permana", city: "Cirebon", rating: 4, date: "2026-10-04", title: "Fits a lot", body: "Deep enough for an umbrella. Inner pouch is detachable, which I love." },
		],
		short: "A slouchy black hobo in soft nappa-finish leather with a detachable inner pouch",
		description:
			"Saka's hobo softens the label's clean lines into a slouchy crescent that sits close under the arm. A detachable zip pouch inside keeps small things in one place.",
		details: ["Single shoulder handle with 26 cm drop", "Magnetic closure", "Detachable zip pouch", "Unlined body for a softer slouch"],
		dimensions: ["Width 34 cm", "Height 32 cm", "Depth 11 cm", "Weight 640 g"],
		materials: ["Nappa-finish split cowhide"],
		care: CARE_LEATHER,
		added: "2026-06-25",
		popularity: 68,
	},
	{
		sku: "KR-KL-LPT",
		slug: "lipit-pleated-hobo",
		name: "Lipit Pleated Hobo",
		brand: "kelir",
		department: "women",
		category: "bags",
		type: "Shoulder bag",
		price: 259_000,
		compareAt: 369_000,
		images: [{ src: "hobo-pleat", alt: "Two pleated hobo bags, one in wine red hanging above one in grey" }],
		colours: [
			{ name: "Wine", hex: "#6c1d2b", images: [0] },
			{ name: "Grey", hex: "#8d8f93", images: [0] },
		],
		sizeKind: "one",
		sizes: ONE(25),
		live: true,
		rating: 4.6,
		reviewCount: 143,
		reviews: [
			{ author: "Salsa Amelia", city: "Yogyakarta", rating: 5, date: "2026-11-19", title: "So light", body: "Barely weighs anything and the pleats look elegant. Bought the wine one during the live." },
			{ author: "Intan Maulida", city: "Solo", rating: 4, date: "2026-10-26", title: "Cute for campus", body: "Fits my phone, a mini mukena and a notebook. Strap is a little thin." },
		],
		short: "A soft pleated hobo in vegan leather on a slim adjustable strap",
		description:
			"Lipit means pleat, and soft gathers give this light hobo its crescent shape. In Kelir's water-based vegan leather, it weighs under 400 g and wears on the shoulder or crossbody.",
		details: ["Adjustable strap from 60 to 115 cm", "Top zip", "Inner slip pocket", "Weight under 400 g"],
		dimensions: ["Width 30 cm", "Height 18 cm", "Depth 9 cm", "Weight 380 g"],
		materials: ["Water-based polyurethane vegan leather", "Recycled polyester lining"],
		care: CARE_VEGAN,
		added: "2026-08-05",
		popularity: 88,
	},
	{
		sku: "KR-KL-LGT",
		slug: "langit-structured-tote",
		name: "Langit Structured Tote",
		brand: "kelir",
		department: "women",
		category: "bags",
		type: "Tote",
		price: 299_000,
		images: [{ src: "blue-tote", alt: "A woman in black holding the sky blue Langit tote by its handles against a peach backdrop", position: "50% 62%" }],
		colours: [{ name: "Sky blue", hex: "#a9c2db", images: [0] }],
		sizeKind: "one",
		sizes: ONE(31),
		badge: "Best seller",
		rating: 4.8,
		reviewCount: 278,
		reviews: [
			{ author: "Aulia Rahmah", city: "Jakarta Selatan", rating: 5, date: "2026-11-30", title: "My laptop bag", body: "Padded sleeve fits my 14 inch laptop and the colour cheers me up every morning." },
			{ author: "Fina Damayanti", city: "Depok", rating: 5, date: "2026-10-14", title: "Wipes clean", body: "Spilled coffee on it and it wiped right off. Second Kelir bag for me." },
		],
		short: "A sky blue structured tote with a padded laptop sleeve, in wipe-clean vegan leather",
		description:
			"The Langit tote is Kelir's commuter: structured sides, a padded sleeve for a 14 inch laptop, a zip pocket and two bottle pockets inside. The vegan leather wipes clean after a rainy motorbike ride.",
		details: ["Padded 14 inch laptop sleeve", "Two inner bottle pockets", "Zip top", "Handle drop 23 cm"],
		dimensions: ["Width 38 cm", "Height 29 cm", "Depth 13 cm", "Weight 690 g"],
		materials: ["Water-based polyurethane vegan leather", "Recycled polyester lining"],
		care: CARE_VEGAN,
		added: "2026-03-14",
		popularity: 95,
	},
	{
		sku: "KR-KL-KBN",
		slug: "kebun-canvas-tote",
		name: "Kebun Canvas Tote",
		brand: "kelir",
		department: "women",
		category: "bags",
		type: "Tote",
		price: 279_000,
		compareAt: 319_000,
		images: [{ src: "olive-canvas", alt: "An olive canvas tote with cream leather handles and a detachable strap on an amber backdrop" }],
		colours: [{ name: "Olive", hex: "#4e5530", images: [0] }],
		sizeKind: "one",
		sizes: ONE(22),
		badge: "New arrival",
		live: true,
		rating: 4.7,
		reviewCount: 36,
		reviews: [
			{ author: "Shinta Widya", city: "Bandung", rating: 5, date: "2026-12-04", title: "Sturdy canvas", body: "The Klaten canvas is thick. Love the cream handles against the olive." },
			{ author: "Rani Kusnadi", city: "Jakarta Barat", rating: 4, date: "2026-11-27", title: "Great weekend bag", body: "Takes a change of clothes and shoes. Strap is long enough for crossbody." },
		],
		short: "A heavy Klaten canvas tote with cream vegan leather handles and a long strap",
		description:
			"Kebun means garden, and this tote is cut from thick olive canvas woven in Klaten, finished with cream vegan leather handles and a detachable long strap for crossbody wear.",
		details: ["Handle drop 18 cm, detachable long strap", "Zip top", "Inner zip pocket", "Base panel in vegan leather"],
		dimensions: ["Width 36 cm", "Height 30 cm", "Depth 14 cm", "Weight 620 g"],
		materials: ["14 oz cotton canvas from Klaten", "Vegan leather trims"],
		care: CARE_CANVAS,
		added: "2026-11-24",
		popularity: 76,
	},
	{
		sku: "KR-KL-KUE",
		slug: "kue-mini-top-handle",
		name: "Kue Mini Top Handle",
		brand: "kelir",
		department: "women",
		category: "bags",
		type: "Top handle",
		price: 229_000,
		images: [{ src: "mini-top", alt: "Two mini top-handle bags, one butter yellow and one caramel, on a light ground" }],
		colours: [
			{ name: "Butter yellow", hex: "#ecd77a", images: [0] },
			{ name: "Caramel", hex: "#9b5f2e", images: [0] },
		],
		sizeKind: "one",
		sizes: ONE(20),
		badge: "New arrival",
		rating: 4.5,
		reviewCount: 19,
		reviews: [
			{ author: "Nabila Putri", city: "Jakarta Selatan", rating: 5, date: "2026-12-06", title: "Too cute", body: "The butter yellow is so happy. Fits phone, card case and lip balm only, as expected." },
			{ author: "Dian Prasetyo", city: "Semarang", rating: 4, date: "2026-11-28", title: "Good for events", body: "Bought caramel for a kondangan. Wish there were a long strap option." },
		],
		short: "A mini rounded top-handle bag with a flap, for phone, cards and lip balm",
		description:
			"A little rounded bag with a chunky rolled handle, named after the kue sold in boxes at Jogja's markets. Small, bright and made for events and weekend coffee.",
		details: ["Chunky rolled top handle", "Magnetic flap", "Fits a 6.7 inch phone", "Detachable short chain strap"],
		dimensions: ["Width 19 cm", "Height 13 cm", "Depth 7 cm", "Weight 310 g"],
		materials: ["Water-based polyurethane vegan leather", "Microsuede lining"],
		care: CARE_VEGAN,
		added: "2026-11-30",
		popularity: 60,
	},
	{
		sku: "KR-LR-ANY",
		slug: "anyelir-quilted-tote",
		name: "Anyelir Quilted Tote",
		brand: "lirih",
		department: "women",
		category: "bags",
		type: "Tote",
		price: 319_000,
		images: [{ src: "quilt-tote", alt: "Two quilted totes in blush pink and maroon with long handles on white" }],
		colours: [
			{ name: "Blush", hex: "#e8b4b0", images: [0] },
			{ name: "Maroon", hex: "#6e1d2a", images: [0] },
		],
		sizeKind: "one",
		sizes: ONE(16),
		rating: 4.7,
		reviewCount: 74,
		reviews: [
			{ author: "Eka Fitriani", city: "Tasikmalaya", rating: 5, date: "2026-11-01", title: "Holds my mukena set", body: "Exactly the size for a folded mukena, a sajadah and a book. Quilting is neat." },
			{ author: "Wina Hartati", city: "Garut", rating: 4, date: "2026-09-29", title: "Pretty but marks easily", body: "The blush shows marks so I went back for the maroon too." },
		],
		short: "A quilted tote with diamond stitching, sized for a mukena and prayer mat",
		description:
			"Lirih's embroidery machines stitch the diamond quilting on this tote, which is sized to carry a folded mukena, a travel prayer mat and a laptop. The long handles sit comfortably over a hijab.",
		details: ["Diamond quilting stitched in Tasikmalaya", "Handle drop 27 cm", "Inner zip pocket and phone pocket", "Snap closure"],
		dimensions: ["Width 37 cm", "Height 31 cm", "Depth 11 cm", "Weight 520 g"],
		materials: ["Quilted vegan leather", "Polyester lining"],
		care: CARE_VEGAN,
		added: "2026-07-11",
		popularity: 73,
	},
	{
		sku: "KR-LR-RTR",
		slug: "ratri-structured-tote",
		name: "Ratri Structured Tote",
		brand: "lirih",
		department: "women",
		category: "bags",
		type: "Tote",
		price: 349_000,
		compareAt: 399_000,
		images: [{ src: "structured", alt: "A sage green structured tote with gold hardware in front of a blush version" }],
		colours: [
			{ name: "Sage", hex: "#55806a", images: [0] },
			{ name: "Blush", hex: "#e6c3b8", images: [0] },
		],
		sizeKind: "one",
		sizes: ONE(13),
		live: true,
		rating: 4.8,
		reviewCount: 129,
		reviews: [
			{ author: "Selvi Novianti", city: "Jakarta Timur", rating: 5, date: "2026-11-17", title: "Office ready", body: "Sage is so elegant with a navy hijab. The tassel zip pull is a nice detail." },
			{ author: "Mega Rosalina", city: "Bekasi", rating: 5, date: "2026-10-08", title: "Got it on the live", body: "Kurasi Live price was the best I found. Arrived in two days." },
		],
		short: "A structured tote with side gussets, a tassel zip pull and gold hardware",
		description:
			"A neat, upright tote with snap side gussets that widen it when you need room. A tassel pull finishes the top zip, and the base sits on four gold feet.",
		details: ["Snap side gussets", "Zip top with tassel pull", "Handle drop 18 cm, detachable strap", "Four gold-tone base feet"],
		dimensions: ["Width 32 cm", "Height 26 cm", "Depth 13 cm", "Weight 640 g"],
		materials: ["Pebbled vegan leather", "Polyester lining"],
		care: CARE_VEGAN,
		added: "2026-06-02",
		popularity: 84,
	},
	{
		sku: "KR-LK-MUL",
		slug: "laksmi-block-mule",
		name: "Laksmi Block Mule 7 cm",
		brand: "laksmi",
		department: "women",
		category: "heels-wedges",
		type: "Block heel",
		price: 269_000,
		images: [{ src: "heel-block-mule", alt: "An ivory block-heel mule with a croc-embossed second strap held against warm orange light" }],
		colours: [{ name: "Ivory croc", hex: "#efe9dc", images: [0] }],
		sizeKind: "women-eu",
		sizes: WOMEN_EU([3, 8, 10, 7, 4, 1]),
		badge: "Best seller",
		live: true,
		rating: 4.8,
		reviewCount: 402,
		reviews: [
			{ author: "Fitri Ramadhani", city: "Depok", rating: 5, date: "2026-11-23", title: "My office shoe", body: "Exchanged from 38 to 39 in two days. Now I wear them every day; the latex footbed is soft." },
			{ author: "Retno Wulandari", city: "Jakarta Pusat", rating: 5, date: "2026-10-17", title: "Stable heel", body: "7 cm block is very stable on MRT escalators. No slipping thanks to the rubber sole." },
		],
		short: "A 7 cm block-heel mule with two wide straps, one croc-embossed",
		description:
			"Laksmi's best seller is a mule you can wear from the office lift to the last train: a stable 7 cm block heel, a latex-cushioned footbed and two wide straps, one smooth and one croc-embossed. Made by family workshops in Ciomas, Bogor.",
		details: ["Block heel 7 cm", "Latex-cushioned footbed", "Non-slip rubber outsole", "Two wide straps, one croc-embossed"],
		materials: ["Faux leather upper", "Wrapped ABS heel, rubber outsole"],
		care: CARE_SHOES,
		added: "2026-02-20",
		popularity: 97,
	},
	{
		sku: "KR-LK-SLG",
		slug: "silang-cross-strap-heel",
		name: "Silang Cross-Strap Heel 9 cm",
		brand: "laksmi",
		department: "women",
		category: "heels-wedges",
		type: "Stiletto",
		price: 279_000,
		compareAt: 349_000,
		images: [{ src: "heel-strappy", alt: "A foot in a cognac cross-strap stiletto sandal with a buckled ankle strap", position: "50% 55%" }],
		colours: [{ name: "Cognac", hex: "#8a3f1d", images: [0] }],
		sizeKind: "women-eu",
		sizes: WOMEN_EU([2, 5, 6, 3, 0, 0]),
		rating: 4.5,
		reviewCount: 88,
		reviews: [
			{ author: "Bunga Lestari", city: "Jakarta Selatan", rating: 5, date: "2026-11-14", title: "Elegant", body: "Wore them to my sister's akad. Surprisingly comfortable for a stiletto." },
			{ author: "Okta Pratiwi", city: "Palembang", rating: 4, date: "2026-09-25", title: "Runs slightly narrow", body: "I have wide feet and went up a size. The leather strap softened after one wear." },
		],
		short: "A 9 cm stiletto sandal with crossed cognac straps and a buckled ankle strap",
		description:
			"The Silang heel is Laksmi's tallest at 9 cm, balanced by a padded forefoot and crossed straps that hold the foot without pinching. Runs slightly narrow; wide feet should take one size up.",
		details: ["Stiletto heel 9 cm", "Padded forefoot", "Adjustable buckled ankle strap", "Runs slightly narrow"],
		materials: ["Faux leather straps", "Rubber heel tip"],
		care: CARE_SHOES,
		added: "2026-04-03",
		popularity: 65,
	},
	{
		sku: "KR-LK-PLT",
		slug: "silang-platform-slide",
		name: "Silang Platform Slide",
		brand: "laksmi",
		department: "women",
		category: "sandals",
		type: "Platform",
		price: 219_000,
		compareAt: 259_000,
		images: [
			{ src: "slide-platform-red", alt: "Black platform slides with red crossed straps on a white plinth" },
			{ src: "slide-platform-white", alt: "Black platform slides with white croc-embossed crossed straps on a pink backdrop" },
		],
		colours: [
			{ name: "Red", hex: "#b3262e", images: [0] },
			{ name: "White croc", hex: "#ecebe6", images: [1] },
		],
		sizeKind: "women-eu",
		sizes: WOMEN_EU([5, 10, 14, 11, 6, 3]),
		live: true,
		rating: 4.6,
		reviewCount: 167,
		reviews: [
			{ author: "Kirana Dewi", city: "Bali", rating: 5, date: "2026-11-09", title: "Height without heels", body: "4 cm platform is just right. The red is bright and fun." },
			{ author: "Elsa Maharani", city: "Jakarta Utara", rating: 4, date: "2026-10-12", title: "Comfy", body: "Soft straps, no blisters. White croc version gets dirty faster." },
		],
		short: "A 4 cm platform slide with crossed straps in red or white croc",
		description:
			"A casual platform slide with soft crossed straps on a 4 cm lightweight sole. The footbed has the same latex cushion as Laksmi's heels.",
		details: ["Platform 4 cm", "Latex-cushioned footbed", "Lightweight EVA sole", "Crossed padded straps"],
		materials: ["Faux leather straps", "EVA sole with rubber grip"],
		care: CARE_SHOES,
		added: "2026-05-09",
		popularity: 82,
	},
	{
		sku: "KR-LK-TAL",
		slug: "tali-ankle-strap-flat",
		name: "Tali Ankle-Strap Flat",
		brand: "laksmi",
		department: "women",
		category: "sandals",
		type: "Flat sandal",
		price: 189_000,
		images: [{ src: "sandal-flat-tan", alt: "A woman fastening tan leather flat sandals with an ankle strap", position: "50% 60%" }],
		colours: [{ name: "Tan", hex: "#9e5a2c", images: [0] }],
		sizeKind: "women-eu",
		sizes: WOMEN_EU([6, 9, 12, 10, 5, 4]),
		rating: 4.7,
		reviewCount: 131,
		reviews: [
			{ author: "Hesti Purwanti", city: "Bogor", rating: 5, date: "2026-10-21", title: "Walks all day", body: "Took them on a trip to Jogja and walked Malioboro twice. Not one blister." },
			{ author: "Ika Novitasari", city: "Jakarta Selatan", rating: 5, date: "2026-09-02", title: "Simple and good", body: "The tan goes with everything. Leather is soft from day one." },
		],
		short: "A flat leather sandal with an open toe and an adjustable ankle strap",
		description:
			"An everyday flat sandal in soft tan cowhide, with an open toe, a T-bar to the ankle and a cushioned footbed. Light enough to pack and sturdy enough to walk all day.",
		details: ["Heel 1 cm", "Cushioned footbed", "Adjustable ankle strap with buckle", "Stitched rubber sole"],
		materials: ["Soft cowhide upper", "Rubber sole"],
		care: ["Wipe with a dry cloth", "Condition the leather every few months", "Dry away from direct sun if wet"],
		added: "2026-03-28",
		popularity: 77,
	},
	{
		sku: "KR-LK-SMP",
		slug: "simpul-knot-slide",
		name: "Simpul Knot Slide",
		brand: "laksmi",
		department: "women",
		category: "sandals",
		type: "Slide",
		price: 149_000,
		compareAt: 179_000,
		images: [{ src: "slide-knot", alt: "Knot slides in plum, olive and cream on a yellow ground, the olive pair worn", position: "50% 35%" }],
		colours: [
			{ name: "Olive", hex: "#5f6440", images: [0] },
			{ name: "Plum", hex: "#6f2c5c", images: [0] },
			{ name: "Cream", hex: "#e7dcc8", images: [0] },
		],
		sizeKind: "women-eu",
		sizes: WOMEN_EU([8, 15, 18, 14, 9, 5]),
		rating: 4.6,
		reviewCount: 241,
		reviews: [
			{ author: "Yuni Astuti", city: "Solo", rating: 5, date: "2026-11-26", title: "Bought all three", body: "At this price I got every colour. Knot detail looks pretty under a long skirt." },
			{ author: "Lestari Ningsih", city: "Jakarta Timur", rating: 4, date: "2026-10-30", title: "Good for the house and errands", body: "Soft and light. Runs true to size." },
		],
		short: "A soft knot-front slide with a square toe, in plum, olive or cream",
		description:
			"A slide for every day, with a soft twisted knot across a square toe and a cushioned footbed. Three colours that suit long skirts, wide trousers and gamis.",
		details: ["Heel 1,5 cm", "Square toe", "Cushioned footbed", "Non-slip rubber sole"],
		materials: ["Faux nappa upper", "Rubber sole"],
		care: CARE_SHOES,
		added: "2026-06-18",
		popularity: 86,
	},
	{
		sku: "KR-SL-ESP",
		slug: "tali-jute-espadrille-wedge",
		name: "Jute Espadrille Wedge",
		brand: "salaka",
		department: "women",
		category: "heels-wedges",
		type: "Wedge",
		price: 299_000,
		images: [{ src: "wedge-espadrille", alt: "A pair of suede wedge sandals with jute rope soles, one black and one tan, on a wooden floor", position: "50% 60%" }],
		colours: [
			{ name: "Black suede", hex: "#161618", images: [0] },
			{ name: "Tan suede", hex: "#a35a2a", images: [0] },
		],
		sizeKind: "women-eu",
		sizes: WOMEN_EU([4, 6, 8, 6, 3, 2]),
		badge: "Early access",
		earlyAccess: { opensToAll: "2026-12-20" },
		rating: 4.8,
		reviewCount: 18,
		reviews: [
			{ author: "Andini Puspa", city: "Jakarta Selatan", rating: 5, date: "2026-12-10", title: "Holiday ready", body: "Got the tan from the members drop. The jute is tightly wrapped and the arch is great." },
			{ author: "Sarah Hutapea", city: "Medan", rating: 5, date: "2026-12-08", title: "Light", body: "Can't believe a 9 cm wedge weighs this little." },
		],
		short: "A 9 cm jute-wrapped wedge with a suede toe band and ankle strap",
		description:
			"A members-first drop from Salaka: the featherlight EVA wedge wrapped in natural jute rope, with a wide suede band and a slim ankle strap. Open to Kurasi members now, and to everyone from 20 December 2026.",
		details: ["Wedge 9 cm, platform 3 cm", "Hand-wrapped jute rope", "Moulded arch footbed", "Buckled ankle strap"],
		materials: ["Cow suede upper", "Jute-wrapped EVA wedge, rubber sole"],
		care: ["Brush the suede gently after wear", "Keep the jute dry", "Store in the cloth bag provided"],
		added: "2026-12-09",
		popularity: 71,
	},
	{
		sku: "KR-SL-RSE",
		slug: "rose-platform-wedge",
		name: "Rose Platform Wedge 8 cm",
		brand: "salaka",
		department: "women",
		category: "heels-wedges",
		type: "Wedge",
		price: 279_000,
		images: [{ src: "wedge-pink", alt: "A rose gold platform wedge with a buckled ankle strap on a stone block against pink light" }],
		colours: [{ name: "Rose gold", hex: "#d8a89a", images: [0] }],
		sizeKind: "women-eu",
		sizes: WOMEN_EU([10, 15, 20, 15, 10, 6]),
		badge: "Pre-order",
		preorder: { from: "2027-01-18", to: "2027-01-22", batch: "Lebaran batch, 600 pairs" },
		rating: 4.6,
		reviewCount: 52,
		reviews: [
			{ author: "Riska Amalia", city: "Bekasi", rating: 5, date: "2026-10-09", title: "Pre-ordered again", body: "Bought this last Lebaran and pre-ordered a second pair. The shimmer is subtle." },
			{ author: "Dwi Hartini", city: "Yogyakarta", rating: 4, date: "2026-09-14", title: "Comfortable", body: "8 cm but feels lower. Wish it came in silver." },
		],
		short: "An 8 cm platform wedge in rose gold faux leather with a white sole edge",
		description:
			"A shimmering rose gold wedge for Lebaran visits and weddings, on Salaka's EVA core with a white sole edge. The Lebaran batch of 600 pairs is open for pre-order and ships in January.",
		details: ["Wedge 8 cm, platform 3 cm", "Moulded arch footbed", "Buckled ankle strap", "Two-tone sole edge"],
		materials: ["Metallic faux leather upper", "EVA wedge core, rubber sole"],
		care: CARE_SHOES,
		added: "2026-11-20",
		popularity: 69,
	},
	{
		sku: "KR-SL-SNC",
		slug: "sanca-flatform-slide",
		name: "Sanca Flatform Slide",
		brand: "salaka",
		department: "women",
		category: "sandals",
		type: "Platform",
		price: 199_000,
		compareAt: 249_000,
		images: [{ src: "slide-snake", alt: "Python-print crossed-strap flatform slides worn with dark jeans", position: "50% 70%" }],
		colours: [{ name: "Python print", hex: "#9c9689", images: [0] }],
		sizeKind: "women-eu",
		sizes: WOMEN_EU([3, 7, 9, 8, 4, 0]),
		rating: 4.5,
		reviewCount: 77,
		reviews: [
			{ author: "Mira Susanti", city: "Bandung", rating: 5, date: "2026-10-05", title: "Fun print", body: "Python print looks real. The flatform gives a little height without effort." },
			{ author: "Lina Marlina", city: "Jakarta Barat", rating: 4, date: "2026-08-27", title: "Nice", body: "Comfortable, though the straps are snug on high insteps." },
		],
		short: "A 4 cm flatform slide with crossed python-print straps",
		description:
			"A flatform slide with crossed straps in a python print, on Salaka's lightweight EVA sole. Snug across the instep; high insteps should take a size up.",
		details: ["Flatform 4 cm", "Crossed straps", "Moulded footbed", "Rubber grip outsole"],
		materials: ["Printed faux leather straps", "EVA sole"],
		care: CARE_SHOES,
		added: "2026-04-16",
		popularity: 63,
	},
	{
		sku: "KR-LW-STR",
		slug: "lawang-strap-sandal",
		name: "Lawang Strap Sandal",
		brand: "lawang",
		department: "men",
		category: "sandals",
		type: "Flat sandal",
		price: 269_000,
		images: [{ src: "men-sandal-black", alt: "Black leather men's strap sandals with a heel strap leaning against a white wall" }],
		colours: [{ name: "Black", hex: "#171719", images: [0] }],
		sizeKind: "men-eu",
		sizes: MEN_EU([3, 6, 9, 8, 5, 2]),
		rating: 4.7,
		reviewCount: 66,
		reviews: [
			{ author: "Fajar Nugroho", city: "Solo", rating: 5, date: "2026-11-03", title: "Smart enough for Friday prayers", body: "Wear them to the mosque and to work. The buffalo leather softened in a week." },
			{ author: "Hendra Gunawan", city: "Jakarta Selatan", rating: 4, date: "2026-09-20", title: "Sturdy", body: "Heavy in a good way. Size 42 fits my 42 sneakers." },
		],
		short: "A men's buffalo leather sandal with a closed back strap and hand-stitched sole",
		description:
			"Lawang's everyday sandal: buffalo leather straps, a closed heel strap that stays put on stairs, and a sole hand-stitched in Laweyan, Solo. When the sole wears down, the workshop resoles it for Rp 75.000.",
		details: ["Hand-stitched sole", "Adjustable heel strap", "Buffalo leather that softens with wear", "Resoling service for Rp 75.000"],
		materials: ["Buffalo leather upper", "Stitched rubber sole"],
		care: ["Wipe with a dry cloth", "Condition the leather monthly", "Dry away from direct sun if wet"],
		added: "2026-05-01",
		popularity: 61,
	},
	{
		sku: "KR-LW-THG",
		slug: "lawang-thong-slide",
		name: "Lawang Thong Slide",
		brand: "lawang",
		department: "men",
		category: "sandals",
		type: "Slide",
		price: 239_000,
		images: [{ src: "men-thong-olive", alt: "Olive leather thong slides with a cream inner strap on a white plinth" }],
		colours: [{ name: "Olive", hex: "#545a37", images: [0] }],
		sizeKind: "men-eu",
		sizes: MEN_EU([4, 7, 10, 9, 6, 3]),
		badge: "New arrival",
		rating: 4.6,
		reviewCount: 21,
		reviews: [
			{ author: "Gilang Ramadhan", city: "Bekasi", rating: 5, date: "2026-12-02", title: "Looks sharp", body: "The olive and cream combination is unusual and looks great with linen trousers." },
			{ author: "Yoga Prasetya", city: "Semarang", rating: 4, date: "2026-11-21", title: "Toe post took a day", body: "Felt the toe post on day one, fine after that." },
		],
		short: "A men's leather thong slide in olive with a cream inner strap",
		description:
			"A wide olive leather band crosses a cream inner strap on this men's thong slide. The footbed is leather-lined and the sole is hand-stitched in Solo.",
		details: ["Leather-lined footbed", "Hand-stitched sole", "Heel 2 cm", "Toe post in soft leather"],
		materials: ["Buffalo leather upper", "Stitched rubber sole"],
		care: ["Wipe with a dry cloth", "Condition the leather monthly", "Dry away from direct sun if wet"],
		added: "2026-11-26",
		popularity: 55,
	},
	{
		sku: "KR-TN-BNG",
		slug: "bunga-ballet-flat-kids",
		name: "Bunga Ballet Flat, Kids",
		brand: "tunas",
		department: "kids",
		category: "sandals",
		type: "Ballet flat",
		price: 159_000,
		images: [{ src: "kids-ballet", alt: "Children's ivory ballet flats with bows on a wooden floor beside a tulle skirt", position: "50% 70%" }],
		colours: [{ name: "Ivory", hex: "#f1ece3", images: [0] }],
		sizeKind: "kids-eu",
		sizes: KIDS_EU([4, 6, 8, 8, 7, 5, 3, 2]),
		rating: 4.8,
		reviewCount: 45,
		reviews: [
			{ author: "Ratna Sari", city: "Malang", rating: 5, date: "2026-11-10", title: "For her Eid outfit", body: "My daughter wore these all day at her cousin's wedding with no complaints." },
			{ author: "Desi Ariani", city: "Jakarta Selatan", rating: 5, date: "2026-10-06", title: "Soft soles", body: "Flexible enough for her to run in. The size guide by foot length was spot on." },
		],
		short: "Soft ivory ballet flats with a bow and a velcro strap, EU 24 to 31",
		description:
			"Ballet flats for little feet, with a soft bow, a padded collar and a hidden velcro strap that children can fasten on their own. The rubber sole bends with the foot.",
		details: ["Hidden velcro strap", "Flexible rubber sole", "Padded collar", "Sizes EU 24 to 31, about 2 to 8 years"],
		materials: ["Faux leather upper", "Cotton lining", "Rubber sole"],
		care: CARE_SHOES,
		added: "2026-08-19",
		popularity: 57,
	},
	{
		sku: "KR-TN-PTA",
		slug: "pita-mary-jane-kids",
		name: "Pita Mary Jane, Kids",
		brand: "tunas",
		department: "kids",
		category: "sandals",
		type: "Mary Jane",
		price: 169_000,
		images: [{ src: "kids-maryjane", alt: "Black children's Mary Jane shoes with a large bow on a sage green ground", position: "50% 55%" }],
		colours: [{ name: "Black", hex: "#141414", images: [0] }],
		sizeKind: "kids-eu",
		sizes: KIDS_EU([3, 5, 7, 8, 6, 6, 4, 0]),
		rating: 4.7,
		reviewCount: 39,
		reviews: [
			{ author: "Wati Kurniasih", city: "Surabaya", rating: 5, date: "2026-10-20", title: "School and Eid", body: "Smart enough for school events, comfortable enough for a full day." },
			{ author: "Nina Agustina", city: "Depok", rating: 4, date: "2026-09-04", title: "Sized up", body: "Took one size up for growing room as the guide suggests." },
		],
		short: "Black children's Mary Janes with an oversized bow and a buckle strap",
		description:
			"A smart Mary Jane for school days and family visits, with an oversized bow and a buckled strap that has an extra velcro tab underneath for small hands.",
		details: ["Buckle strap with velcro tab", "Flexible rubber sole", "Cushioned insole", "Sizes EU 24 to 31"],
		materials: ["Faux leather upper", "Cotton lining", "Rubber sole"],
		care: CARE_SHOES,
		added: "2026-07-27",
		popularity: 52,
	},
	{
		sku: "KR-TN-HJB",
		slug: "tunas-embroidered-kids-hijab",
		name: "Embroidered Kids Hijab",
		brand: "tunas",
		department: "kids",
		category: "scarves",
		type: "Instant hijab",
		price: 79_000,
		images: [{ src: "kids-hijab", alt: "A young girl wearing a black instant hijab with a red embroidered front band", position: "50% 30%" }],
		colours: [{ name: "Black and red", hex: "#1a1a1a", images: [0] }],
		sizeKind: "kids-hijab",
		sizes: [
			{ label: "S (2 to 4 years)", stock: 12 },
			{ label: "M (5 to 7 years)", stock: 18 },
			{ label: "L (8 to 10 years)", stock: 9 },
		],
		badge: "New arrival",
		rating: 4.9,
		reviewCount: 61,
		reviews: [
			{ author: "Siti Aminah", city: "Malang", rating: 5, date: "2026-11-28", title: "Doesn't scratch", body: "My daughter refuses most hijab because they itch. This one she wears all day at TPQ." },
			{ author: "Lilis Suryani", city: "Bandung", rating: 5, date: "2026-11-12", title: "Pretty band", body: "The red embroidery is lovely. Size M fits my 6 year old with room." },
		],
		short: "A slip-on jersey hijab for girls with a soft embroidered front band",
		description:
			"A slip-on hijab for girls aged 2 to 10, cut from breathable cotton jersey with a soft embroidered band at the front that holds its shape without pins.",
		details: ["Slip-on, no pins needed", "Soft embroidered front band", "Breathable cotton jersey", "Sizes by age: S 2 to 4, M 5 to 7, L 8 to 10"],
		materials: ["Cotton jersey 30s", "Polyester embroidery thread"],
		care: ["Machine wash cold inside a laundry net", "Do not bleach", "Iron on low avoiding the embroidery"],
		added: "2026-11-27",
		popularity: 59,
	},
	{
		sku: "KR-LR-MLT",
		slug: "mukena-melati-lace",
		name: "Mukena Melati Lace",
		brand: "lirih",
		department: "women",
		category: "mukena",
		type: "Prayer set",
		price: 459_000,
		images: [{ src: "mukena-lace", alt: "A woman in a white Melati mukena with lace-edged sleeves kneeling on a red prayer carpet", position: "35% 40%" }],
		colours: [{ name: "White", hex: "#f6f4ef", images: [0] }],
		sizeKind: "mukena",
		sizes: [
			{ label: "All size", stock: 60 },
			{ label: "Jumbo", stock: 30 },
		],
		badge: "Pre-order",
		preorder: { from: "2027-01-18", to: "2027-01-22", batch: "Ramadan 2027 batch, 400 sets" },
		rating: 4.9,
		reviewCount: 188,
		reviews: [
			{ author: "Rahma Aulia", city: "Bekasi", rating: 5, date: "2026-11-18", title: "For my mother", body: "The ship date was exact to the day. The bordir is finer than anything at the market." },
			{ author: "Hj. Nurlela", city: "Jakarta Timur", rating: 5, date: "2026-10-22", title: "Cool to wear", body: "The rayon is cool even during tarawih in a crowded mosque." },
		],
		short: "A white rayon mukena with Tasikmalaya bordir lace on the hood and sleeves",
		description:
			"Lirih's signature mukena is cut from cool, opaque rayon and edged with jasmine-pattern bordir lace stitched in Tasikmalaya. The set has a top, a skirt and a matching prayer mat pouch. The Ramadan 2027 batch of 400 sets is open for pre-order now.",
		details: ["Top, skirt and pouch", "Bordir lace on the hood, sleeves and hem", "Elastic face opening with chin snap", "All size fits up to 165 cm, Jumbo up to 180 cm"],
		materials: ["Premium rayon, opaque weave", "Cotton bordir lace"],
		care: CARE_MUKENA,
		added: "2026-11-15",
		popularity: 93,
	},
	{
		sku: "KR-LR-CMP",
		slug: "mukena-travel-cempaka",
		name: "Mukena Travel Cempaka",
		brand: "lirih",
		department: "women",
		category: "mukena",
		type: "Prayer set",
		price: 289_000,
		images: [{ src: "mukena-floral", alt: "A woman in a blue floral printed mukena with a mint skirt standing by a white arch", position: "50% 25%" }],
		colours: [{ name: "Sea blue print", hex: "#7fb6c9", images: [0] }],
		sizeKind: "mukena",
		sizes: [
			{ label: "All size", stock: 34 },
			{ label: "Jumbo", stock: 12 },
		],
		rating: 4.8,
		reviewCount: 154,
		reviews: [
			{ author: "Yanti Kurnia", city: "Tangerang", rating: 5, date: "2026-11-06", title: "Folds tiny", body: "Fits in its pouch the size of a book. Perfect for the office prayer room." },
			{ author: "Fatimah Zahra", city: "Jakarta Selatan", rating: 4, date: "2026-09-30", title: "Light and pretty", body: "Print is lovely. It is a little sheer in very bright light, so I wear a dark inner." },
		],
		short: "A light printed travel mukena in parachute silk that folds into its own pouch",
		description:
			"The Cempaka travel mukena is printed on light parachute silk that dries in an hour and folds into its matching pouch, small enough for a work bag.",
		details: ["Top, skirt and matching pouch", "Folds to 22 x 16 cm", "Quick-dry fabric", "All size fits up to 165 cm, Jumbo up to 180 cm"],
		materials: ["Printed parachute silk (polyester)"],
		care: CARE_MUKENA,
		added: "2026-06-12",
		popularity: 85,
	},
	{
		sku: "KR-LR-JMB",
		slug: "mukena-jambu-print",
		name: "Mukena Jambu Print",
		brand: "lirih",
		department: "women",
		category: "mukena",
		type: "Prayer set",
		price: 269_000,
		compareAt: 319_000,
		images: [{ src: "mukena-pink", alt: "A woman in a guava pink floral printed mukena with a pearl-trimmed face opening", position: "50% 30%" }],
		colours: [{ name: "Guava pink", hex: "#e7a6b6", images: [0] }],
		sizeKind: "mukena",
		sizes: [
			{ label: "All size", stock: 22 },
			{ label: "Jumbo", stock: 8 },
		],
		live: true,
		rating: 4.7,
		reviewCount: 96,
		reviews: [
			{ author: "Novi Handayani", city: "Bogor", rating: 5, date: "2026-11-24", title: "Gift for my sister", body: "The pink is soft, not loud, and the pearl edge at the face is pretty." },
			{ author: "Ani Rohmawati", city: "Cirebon", rating: 4, date: "2026-10-03", title: "Good value", body: "Got it at the live price. Fabric is soft and cool." },
		],
		short: "A guava pink printed mukena in cool rayon with a pearl-trimmed face opening",
		description:
			"Soft pink jambu blossoms printed on cool rayon, with a pearl trim around the face opening. Comes with a matching pouch.",
		details: ["Top, skirt and pouch", "Pearl-trimmed face opening", "Elastic sleeve cuffs", "All size fits up to 165 cm, Jumbo up to 180 cm"],
		materials: ["Printed rayon"],
		care: CARE_MUKENA,
		added: "2026-09-08",
		popularity: 75,
	},
	{
		sku: "KR-AR-SNJ",
		slug: "senja-silk-square",
		name: "Senja Silk Square",
		brand: "aruna-sutra",
		department: "women",
		category: "scarves",
		type: "Silk square",
		price: 289_000,
		images: [{ src: "scarf-yellow", alt: "A saffron silk square scarf with an orange and blue print knotted loosely on white", position: "50% 50%" }],
		colours: [{ name: "Saffron", hex: "#f0b93a", images: [0] }],
		sizeKind: "one",
		sizes: ONE(24),
		rating: 4.8,
		reviewCount: 58,
		reviews: [
			{ author: "Lenny Sihombing", city: "Medan", rating: 5, date: "2026-11-13", title: "Gorgeous colour", body: "Wear it tied on my bag and sometimes as a neck scarf. Hand-rolled hem is perfect." },
			{ author: "Maria Kristina", city: "Jakarta Pusat", rating: 5, date: "2026-09-17", title: "Real silk", body: "Soft with a lovely sheen. Came in a gift box." },
		],
		short: "A 90 cm silk twill square printed with evening light over rice terraces",
		description:
			"Senja means dusk, and the print is taken from a gouache painting of evening light over terraces near Garut. Printed on 16 momme silk twill in Bandung and hemmed by hand.",
		details: ["90 x 90 cm", "Hand-rolled, hand-stitched hem", "Printed in a run of 120", "Comes in a gift box"],
		materials: ["16 momme silk twill"],
		care: CARE_SILK,
		added: "2026-05-22",
		popularity: 67,
	},
	{
		sku: "KR-AR-GLB",
		slug: "gelombang-silk-twill-square",
		name: "Gelombang Silk Twill Square",
		brand: "aruna-sutra",
		department: "women",
		category: "scarves",
		type: "Silk square",
		price: 289_000,
		images: [{ src: "scarf-wave", alt: "An orange and blue silk twill square with a bold wave and border print, held by a gold clip", position: "50% 40%" }],
		colours: [{ name: "Ocean orange", hex: "#e36a2a", images: [0] }],
		sizeKind: "one",
		sizes: ONE(30),
		badge: "New arrival",
		rating: 4.9,
		reviewCount: 14,
		reviews: [
			{ author: "Tari Anjani", city: "Bandung", rating: 5, date: "2026-12-05", title: "Bold and bright", body: "Brightens a navy outfit instantly. I tie it on my tote handle too." },
			{ author: "Ully Rahayu", city: "Jakarta Selatan", rating: 5, date: "2026-12-01", title: "Beautiful print", body: "Colours are even richer in person." },
		],
		short: "A 90 cm silk twill square with bold Pangandaran waves and a geometric border",
		description:
			"Big orange and blue waves from the beach at Pangandaran, framed by a geometric border. Printed on 16 momme silk twill and hemmed by hand in Bandung.",
		details: ["90 x 90 cm", "Hand-rolled, hand-stitched hem", "Printed in a run of 120", "Comes in a gift box"],
		materials: ["16 momme silk twill"],
		care: CARE_SILK,
		added: "2026-11-29",
		popularity: 62,
	},
	{
		sku: "KR-AR-PNS",
		slug: "pinisi-silk-square",
		name: "Pinisi Silk Square",
		brand: "aruna-sutra",
		department: "women",
		category: "scarves",
		type: "Silk square",
		price: 309_000,
		images: [{ src: "scarf-sail", alt: "A silk square with sailing boats in orange and sky blue, draped from a gold chain", position: "50% 45%" }],
		colours: [{ name: "Sky", hex: "#7fb0d8", images: [0] }],
		sizeKind: "one",
		sizes: ONE(60),
		badge: "Pre-order",
		preorder: { from: "2027-01-11", to: "2027-01-15", batch: "Second print run, 120 pieces" },
		rating: 4.8,
		reviewCount: 29,
		reviews: [
			{ author: "Irma Sulistyowati", city: "Makassar", rating: 5, date: "2026-10-27", title: "The pinisi print", body: "As a Makassar girl I had to have it. The sails are painted so finely." },
			{ author: "Feby Natalia", city: "Jakarta Barat", rating: 4, date: "2026-09-11", title: "Sold out fast", body: "Missed the first run, glad they reprinted as a pre-order." },
		],
		short: "A 90 cm silk square printed with pinisi sails, second print run on pre-order",
		description:
			"Pinisi schooners under full sail in orange and sky blue, painted in gouache and printed on silk twill. The first run sold out, so the second run of 120 pieces is open for pre-order.",
		details: ["90 x 90 cm", "Hand-rolled, hand-stitched hem", "Second print run of 120", "Comes in a gift box"],
		materials: ["16 momme silk twill"],
		care: CARE_SILK,
		added: "2026-12-02",
		popularity: 60,
	},
	{
		sku: "KR-AR-VPS",
		slug: "voile-pashmina",
		name: "Voile Pashmina",
		brand: "aruna-sutra",
		department: "women",
		category: "scarves",
		type: "Pashmina",
		price: 89_000,
		compareAt: 109_000,
		images: [
			{ src: "pashmina-olive", alt: "An olive voile pashmina loosely folded on jute beside dried red flowers", position: "50% 40%" },
			{ src: "pashmina-lilac", alt: "A lilac voile pashmina folded on jute with dried yellow flowers" },
		],
		colours: [
			{ name: "Olive", hex: "#6d6b3a", images: [0] },
			{ name: "Lilac", hex: "#b7a3b5", images: [1] },
		],
		sizeKind: "one",
		sizes: ONE(80),
		badge: "Best seller",
		live: true,
		rating: 4.8,
		reviewCount: 512,
		reviews: [
			{ author: "Zahra Nuraini", city: "Jakarta Selatan", rating: 5, date: "2026-11-22", title: "Holds a pleat", body: "Dense voile that shapes well with one pin. Not see-through at all." },
			{ author: "Putri Ayu", city: "Pekanbaru", rating: 5, date: "2026-10-18", title: "My daily hijab", body: "Bought four colours over the year. Edges are neatly finished." },
		],
		short: "A dense, opaque voile pashmina that holds a pleat with one pin",
		description:
			"Aruna Sutra's everyday pashmina is cut from a dense premium voile that drapes softly, stays opaque and holds a pleat with a single pin. Edges are finished with a fine machine hem.",
		details: ["180 x 75 cm", "Opaque, not see-through", "Fine machine-hemmed edges", "Light enough for all-day wear"],
		materials: ["Premium voile (polyester)"],
		care: ["Machine wash cold in a laundry net", "Do not tumble dry", "Iron on low"],
		added: "2026-01-15",
		popularity: 99,
	},
];

export const productBySlug = (slug: string): Product | undefined => PRODUCTS.find((p) => p.slug === slug);

export const productPath = (product: Pick<Product, "slug">) => `/products/${product.slug}/`;

/** Rounded percentage off the compare-at price. */
export const discountOf = (product: Pick<Product, "price" | "compareAt">): number =>
	product.compareAt ? Math.round(((product.compareAt - product.price) / product.compareAt) * 100) : 0;

/** The schema.org availability for a product. */
export const availabilityOf = (product: Product): "InStock" | "OutOfStock" | "PreOrder" | "LimitedAvailability" => {
	if (product.preorder) return "PreOrder";
	const total = product.sizes.reduce((sum, size) => sum + size.stock, 0);
	if (total === 0) return "OutOfStock";
	return total <= 6 ? "LimitedAvailability" : "InStock";
};

const SHIP = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Jakarta" });
const SHIP_SHORT = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Jakarta" });

/** "11 to 15 Jan 2027" for a pre-order window, or "28 Dec 2026 to 3 Jan 2027" across months. */
export function shipWindow(preorder: NonNullable<Product["preorder"]>): string {
	const from = new Date(`${preorder.from}T00:00:00+07:00`);
	const to = new Date(`${preorder.to}T00:00:00+07:00`);
	const sameMonth = preorder.from.slice(0, 7) === preorder.to.slice(0, 7);
	const start = sameMonth ? String(Number(preorder.from.slice(8, 10))) : preorder.from.slice(0, 4) === preorder.to.slice(0, 4) ? SHIP_SHORT.format(from) : SHIP.format(from);
	return `${start} to ${SHIP.format(to)}`;
}

export function formatDate(iso: string): string {
	return SHIP.format(new Date(`${iso}T00:00:00+07:00`));
}
