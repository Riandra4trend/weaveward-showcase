import type { Review } from "./coffees";

export type GearCategory = "Dripper" | "Kettle" | "Grinder" | "Scale";

export interface Gear {
	slug: string;
	name: string;
	category: GearCategory;
	price: number;
	short: string;
	description: string[];
	specs: { label: string; value: string }[];
	inBox: string[];
	photo: string;
	photoAlt: string;
	badge?: "New" | "Bestseller";
	rating: { value: number; count: number };
	reviews: Review[];
	pairsWith: string[];
	featuredRank: number;
}

export const GEAR: Gear[] = [
	{
		slug: "ceramic-cone-dripper",
		name: "Ceramic Cone Dripper 02",
		category: "Dripper",
		price: 185000,
		short: "A 60 degree cone dripper glazed in warm white",
		description: [
			"A classic 60 degree cone with spiral ribs and one large opening, so the speed of your pour controls the flow. Heavy stoneware holds heat for an even extraction.",
			"Thrown and glazed for us by a small ceramic workshop in Plered, Purwakarta. Brews one to four cups with standard 02 size paper filters.",
		],
		specs: [
			{ label: "Capacity", value: "1 to 4 cups, 02 size filters" },
			{ label: "Material", value: "Glazed stoneware" },
			{ label: "Size", value: "11.5 cm wide, 8.5 cm tall" },
			{ label: "Weight", value: "390 g" },
			{ label: "Made in", value: "Plered, Purwakarta" },
		],
		inBox: ["Ceramic cone dripper", "40 unbleached paper filters", "Printed V60 recipe card"],
		photo: "gear-dripper-ceramic",
		photoAlt: "A white ceramic coffee dripper with a paper filter on a wooden board in soft light",
		badge: "Bestseller",
		rating: { value: 4.8, count: 142 },
		reviews: [
			{ author: "Tiara Puspasari", city: "Bandung", rating: 5, date: "2026-11-22", title: "Beautiful and heavy", body: "Holds heat really well. Preheat it with hot water and the brews come out sweeter." },
			{ author: "Rudi Hartono", city: "Jakarta Timur", rating: 5, date: "2026-10-30", title: "Great first dripper", body: "Followed the recipe card and got a good cup on day one." },
		],
		pairsWith: ["java-preanger-malabar", "kerinci-kayu-aro-honey"],
		featuredRank: 1,
	},
	{
		slug: "cone-dripper-server-set",
		name: "Cone Dripper and Server Set",
		category: "Dripper",
		price: 265000,
		short: "Terracotta red resin cone with a 600 ml glass server",
		description: [
			"A light, nearly unbreakable resin cone in our terracotta red, paired with a heat-resistant borosilicate server marked at 300 and 500 ml.",
			"The easiest way to start brewing pour-over: no preheating needed, safe to pack for travel and simple to clean.",
		],
		specs: [
			{ label: "Capacity", value: "Dripper 1 to 4 cups, server 600 ml" },
			{ label: "Material", value: "BPA free resin, borosilicate glass" },
			{ label: "Colour", value: "Terracotta red" },
			{ label: "Weight", value: "420 g together" },
		],
		inBox: ["Resin cone dripper", "600 ml glass server with lid", "40 paper filters"],
		photo: "gear-dripper-set",
		photoAlt: "A red cone coffee dripper sitting on a glass server filled with brewed coffee",
		rating: { value: 4.7, count: 96 },
		reviews: [
			{ author: "Lia Kurniasih", city: "Bogor", rating: 5, date: "2026-11-15", title: "Lovely colour", body: "Looks great on the kitchen shelf and the server is sturdy." },
			{ author: "Bima Saputra", city: "Malang", rating: 4, date: "2026-10-26", title: "Practical", body: "Light and simple. I take the dripper on hiking trips." },
		],
		pairsWith: ["kintamani-batur-natural", "flores-bajawa-natural"],
		featuredRank: 2,
	},
	{
		slug: "flat-bottom-wave-dripper",
		name: "Flat Bottom Wave Dripper",
		category: "Dripper",
		price: 215000,
		short: "Fluted black ceramic dripper for even, forgiving brews",
		description: [
			"Twenty folds around a flat bed keep the coffee level and the flow steady, so brews are consistent even if your pouring is not.",
			"Matte black ceramic with a wooden collar that keeps fingers cool. Uses 155 size wave filters or any flat bottom filter.",
		],
		specs: [
			{ label: "Capacity", value: "1 to 2 cups" },
			{ label: "Material", value: "Matte ceramic, teak collar" },
			{ label: "Filters", value: "155 size flat bottom" },
			{ label: "Weight", value: "310 g" },
		],
		inBox: ["Wave dripper with teak collar", "50 flat bottom filters"],
		photo: "gear-flat-dripper",
		photoAlt: "Water poured from a black gooseneck kettle into a fluted black ceramic dripper",
		badge: "New",
		rating: { value: 4.6, count: 34 },
		reviews: [
			{ author: "Dewi Anggraeni", city: "Yogyakarta", rating: 5, date: "2026-11-08", title: "Very forgiving", body: "My pours are messy and the cup is still sweet. Recommended for beginners." },
			{ author: "Arman Siregar", city: "Medan", rating: 4, date: "2026-10-20", title: "Nice but filters are special", body: "Great brewer. Order extra filters with it, they are harder to find." },
		],
		pairsWith: ["kerinci-washed", "wamena-baliem-washed"],
		featuredRank: 5,
	},
	{
		slug: "gooseneck-electric-kettle",
		name: "Gooseneck Electric Kettle 0.8 L",
		category: "Kettle",
		price: 895000,
		short: "Temperature control to the degree and a precise spout",
		description: [
			"Set any temperature from 60 to 100 degrees and the kettle holds it for 60 minutes. The thin gooseneck spout pours a steady, pencil-thin stream for pour-over.",
			"Brushed steel body, a weighted handle and a base that shows the live temperature. Uses a standard Indonesian two pin plug, 220 V.",
		],
		specs: [
			{ label: "Capacity", value: "0.8 litres" },
			{ label: "Power", value: "1.000 W, 220 V" },
			{ label: "Temperature", value: "60 to 100 degrees, hold for 60 minutes" },
			{ label: "Material", value: "Food grade stainless steel" },
			{ label: "Warranty", value: "12 months" },
		],
		inBox: ["Kettle", "Heating base with display", "User guide in Bahasa Indonesia and English"],
		photo: "gear-kettle",
		photoAlt: "A stainless steel gooseneck kettle on its heating base on a wooden counter",
		badge: "Bestseller",
		rating: { value: 4.9, count: 118 },
		reviews: [
			{ author: "Gregorius Adi", city: "Jakarta Selatan", rating: 5, date: "2026-11-20", title: "Game changer", body: "Holding temperature makes light roasts so much easier. Worth every rupiah." },
			{ author: "Maya Sulistyo", city: "Semarang", rating: 5, date: "2026-11-02", title: "Beautiful pour", body: "The spout is very precise and the handle is well balanced." },
		],
		pairsWith: ["kerinci-washed", "gayo-natural-reserve"],
		featuredRank: 3,
	},
	{
		slug: "stovetop-pour-kettle",
		name: "Stovetop Pour Kettle with Thermometer",
		category: "Kettle",
		price: 345000,
		short: "A 1 litre gooseneck for the stove, with a dial thermometer",
		description: [
			"No socket needed: heat it on gas or induction, watch the lid thermometer and pour when it reaches 92 degrees.",
			"Matte black coated steel with a gooseneck spout. A favourite for kos rooms, camping and anyone who brews on a gas stove.",
		],
		specs: [
			{ label: "Capacity", value: "1 litre" },
			{ label: "Hob", value: "Gas, electric and induction" },
			{ label: "Thermometer", value: "Dial, 0 to 110 degrees" },
			{ label: "Material", value: "Coated stainless steel" },
		],
		inBox: ["Kettle with lid", "Dial thermometer"],
		photo: "gear-pour-kettle",
		photoAlt: "A black gooseneck pour kettle with a dial thermometer in the lid",
		rating: { value: 4.5, count: 61 },
		reviews: [
			{ author: "Fikri Ramadhan", city: "Depok", rating: 5, date: "2026-11-11", title: "Perfect for my kos", body: "Works on my small induction plate. The thermometer is accurate enough." },
			{ author: "Nita Permatasari", city: "Bandung", rating: 4, date: "2026-10-17", title: "Good value", body: "Pours well. The handle gets warm, so I use a cloth." },
		],
		pairsWith: ["toraja-sapan-wet-hulled", "java-preanger-malabar"],
		featuredRank: 6,
	},
	{
		slug: "steel-burr-hand-grinder",
		name: "Steel Burr Hand Grinder",
		category: "Grinder",
		price: 645000,
		short: "Conical steel burrs, 30 click settings, 25 g capacity",
		description: [
			"Stainless steel conical burrs on two bearings give an even grind from espresso fine to French press coarse. Thirty clicks, each one marked.",
			"A 25 g hopper grinds enough for two cups in about 40 seconds. The handle folds away and the whole grinder fits in a travel kit.",
		],
		specs: [
			{ label: "Burrs", value: "38 mm stainless steel conical" },
			{ label: "Settings", value: "30 clicks, espresso to French press" },
			{ label: "Capacity", value: "25 g" },
			{ label: "Weight", value: "460 g" },
			{ label: "Warranty", value: "12 months" },
		],
		inBox: ["Hand grinder", "Cleaning brush", "Grind setting card for each brew method"],
		photo: "gear-grinder",
		photoAlt: "A stainless steel hand coffee grinder filled with roasted coffee beans",
		badge: "Bestseller",
		rating: { value: 4.8, count: 203 },
		reviews: [
			{ author: "Teguh Wibowo", city: "Solo", rating: 5, date: "2026-11-26", title: "Biggest upgrade", body: "Switching from pre-ground to this grinder changed my coffee more than any brewer." },
			{ author: "Citra Ayuningtyas", city: "Jakarta Pusat", rating: 5, date: "2026-11-09", title: "Consistent", body: "Very even grind, the setting card for V60 was spot on." },
		],
		pairsWith: ["flores-bajawa-natural", "kintamani-batur-natural"],
		featuredRank: 4,
	},
	{
		slug: "brew-scale-timer",
		name: "Brew Scale with Timer",
		category: "Scale",
		price: 395000,
		short: "0.1 g precision, built-in timer and auto start",
		description: [
			"Weighs to 0.1 g up to 2 kg, with a timer that starts automatically when water hits the dripper. A silicone mat protects it from spills.",
			"Charges by USB-C and runs for about 30 brews on one charge. The key to brewing the same great cup twice.",
		],
		specs: [
			{ label: "Range", value: "0.1 g to 2 kg" },
			{ label: "Timer", value: "Auto start, up to 99:59" },
			{ label: "Battery", value: "Rechargeable, USB-C" },
			{ label: "Size", value: "15 x 12 x 2.5 cm" },
		],
		inBox: ["Scale", "Silicone heat mat", "USB-C cable"],
		photo: "gear-scale",
		photoAlt: "Roasted coffee beans in a small cup on a black digital brew scale",
		rating: { value: 4.7, count: 88 },
		reviews: [
			{ author: "Joko Susanto", city: "Surabaya", rating: 5, date: "2026-11-18", title: "Accurate", body: "The auto start timer is genuinely useful. Battery lasts weeks." },
			{ author: "Anisa Rahma", city: "Bandung", rating: 4, date: "2026-10-28", title: "Does the job", body: "Simple and accurate. Wish the display was a little bigger." },
		],
		pairsWith: ["kerinci-kayu-aro-honey", "gayo-natural-reserve"],
		featuredRank: 7,
	},
];

export const gearBySlug = Object.fromEntries(GEAR.map((item) => [item.slug, item])) as Record<string, Gear>;
