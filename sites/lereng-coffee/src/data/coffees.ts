import { type OriginKey, originByKey } from "./origins";

export type Process = "Washed" | "Natural" | "Honey" | "Wet-hulled";
export type Flavour = "fruity" | "citrus" | "floral" | "chocolate" | "nutty" | "spice";

export const PROCESSES: { key: Process; note: string }[] = [
	{ key: "Washed", note: "Fruit removed before drying: clean, bright, transparent" },
	{ key: "Natural", note: "Dried whole in the cherry: jammy, fruity, heavier" },
	{ key: "Honey", note: "Dried with some sticky fruit left on: sweet and round" },
	{ key: "Wet-hulled", note: "Giling basah, hulled half dry: earthy, syrupy, bold" },
];

export const FLAVOURS: { key: Flavour; label: string; note: string }[] = [
	{ key: "fruity", label: "Fruity", note: "Berries, plum, red apple, tropical fruit" },
	{ key: "citrus", label: "Citrus", note: "Tangerine, lime, orange peel" },
	{ key: "floral", label: "Floral", note: "Jasmine, black tea, coffee blossom" },
	{ key: "chocolate", label: "Chocolate", note: "Cocoa, dark chocolate, cocoa nib" },
	{ key: "nutty", label: "Nutty and caramel", note: "Almond, hazelnut, brown sugar, caramel" },
	{ key: "spice", label: "Spice and earth", note: "Clove, cedar, tobacco, forest floor" },
];

export const ROAST_LEVELS = [
	{ level: 1, label: "Light", group: "light" },
	{ level: 2, label: "Light-medium", group: "light" },
	{ level: 3, label: "Medium", group: "medium" },
	{ level: 4, label: "Medium-dark", group: "dark" },
	{ level: 5, label: "Dark", group: "dark" },
] as const;

export const ROAST_GROUPS = [
	{ key: "light", label: "Light", note: "For filter" },
	{ key: "medium", label: "Medium", note: "Filter or milk" },
	{ key: "dark", label: "Medium-dark", note: "Espresso and tubruk" },
] as const;

export interface Review {
	author: string;
	city: string;
	rating: number;
	date: string;
	title: string;
	body: string;
}

export interface Recipe {
	method: string;
	guide: "v60" | "french-press" | "tubruk";
	dose: number;
	water: number;
	temp: number;
	time: string;
	grind: string;
	note: string;
}

export interface Coffee {
	slug: string;
	name: string;
	kind: "beans" | "dripbag";
	origins: OriginKey[];
	farm: string;
	producer: string;
	story: string[];
	process: Process;
	varietal: string;
	altitude: string;
	harvest: string;
	roast: 1 | 2 | 3 | 4 | 5;
	flavours: Flavour[];
	notes: string[];
	profile: { acidity: number; sweetness: number; body: number; bitterness: number };
	/** Price of 200 g whole bean, or a box of 10 drip bags. */
	price: number;
	short: string;
	badge?: "New" | "Limited" | "Bestseller" | "Coffee of the month";
	recipe: Recipe;
	rating: { value: number; count: number };
	reviews: Review[];
	/** Photo key for the farm or origin picture on the detail page. */
	photo: string;
	photoAlt: string;
	featuredRank: number;
}

const V60 = (dose: number, water: number, temp: number, note: string): Recipe => ({
	method: "V60 pour-over",
	guide: "v60",
	dose,
	water,
	temp,
	time: "2:45 to 3:15",
	grind: "Medium fine, like table salt",
	note,
});

const PRESS = (dose: number, water: number, temp: number, note: string): Recipe => ({
	method: "French press",
	guide: "french-press",
	dose,
	water,
	temp,
	time: "4:00 steep",
	grind: "Coarse, like raw sugar",
	note,
});

const TUBRUK = (dose: number, water: number, note: string): Recipe => ({
	method: "Kopi tubruk",
	guide: "tubruk",
	dose,
	water,
	temp: 94,
	time: "4:00 settle",
	grind: "Fine, like flour",
	note,
});

export const COFFEES: Coffee[] = [
	{
		slug: "flores-bajawa-natural",
		name: "Flores Bajawa Natural",
		kind: "beans",
		origins: ["flores"],
		farm: "Wolowio washing station, Bajawa",
		producer: "Mama Yosefina Bupu and 58 Ngada growers",
		story: [
			"Mama Yosefina runs the drying beds at Wolowio, a small station under the Inerie volcano. For this lot only cherry picked at full ripeness went onto the raised beds, where it was turned every hour for 24 days.",
			"The slow drying gives a cup that tastes like plum jam over dark chocolate, with a jasmine lift when it cools. It is our coffee of the month for December 2026 and there are 180 bags of it.",
		],
		process: "Natural",
		varietal: "S795, Typica, Juria",
		altitude: "1.450 to 1.600 masl",
		harvest: "July 2026",
		roast: 2,
		flavours: ["fruity", "chocolate", "floral"],
		notes: ["Plum jam", "Dark chocolate", "Jasmine", "Molasses"],
		profile: { acidity: 3, sweetness: 5, body: 4, bitterness: 2 },
		price: 128000,
		short: "Plum jam, dark chocolate and a jasmine finish",
		badge: "Coffee of the month",
		recipe: V60(15, 240, 92, "Pour the bloom slowly; this natural is dense and degasses for a long time."),
		rating: { value: 4.9, count: 86 },
		reviews: [
			{ author: "Nadia Prameswari", city: "Jakarta Selatan", rating: 5, date: "2026-11-18", title: "Tastes like a fruit cake", body: "I brewed it on V60 at 1:16 and got plum and chocolate in the same sip. My partner who only drinks kopi susu asked for a second cup." },
			{ author: "Bagas Hutapea", city: "Medan", rating: 5, date: "2026-11-09", title: "Arrived 4 days after roast", body: "Shipped by SiCepat and still bubbling in the bloom. The jasmine note shows up once it drops below 60 degrees." },
			{ author: "Clara Wijaya", city: "Surabaya", rating: 4, date: "2026-10-30", title: "Great, a bit heavy for espresso", body: "Wonderful as filter. As espresso it was very jammy, I prefer the Slope Espresso blend for my morning flat white." },
		],
		photo: "drying-trays",
		photoAlt: "A grower sorting red coffee cherries on round woven drying trays",
		featuredRank: 1,
	},
	{
		slug: "gayo-wih-pesam-wet-hulled",
		name: "Gayo Wih Pesam",
		kind: "beans",
		origins: ["gayo"],
		farm: "Wih Pesam smallholders, Bener Meriah",
		producer: "Pak Aman Kurnia's farming group, 46 families",
		story: [
			"Pak Aman Kurnia started his farm group in 2009 after a bad harvest taught everyone that selling together pays better. The families hull their coffee half dry, the traditional giling basah way that gives Sumatran coffee its syrupy weight.",
			"We roast it a little darker to bring out cedar and dark chocolate. It is the coffee our cafe uses for kopi susu, because it cuts through palm sugar and milk without getting lost.",
		],
		process: "Wet-hulled",
		varietal: "Ateng Super, Tim Tim, Bourbon",
		altitude: "1.400 to 1.600 masl",
		harvest: "December 2025 to March 2026",
		roast: 4,
		flavours: ["chocolate", "spice"],
		notes: ["Dark chocolate", "Cedar", "Brown spice", "Tobacco leaf"],
		profile: { acidity: 1, sweetness: 3, body: 5, bitterness: 4 },
		price: 98000,
		short: "Dark chocolate, cedar and a long, spiced finish",
		badge: "Bestseller",
		recipe: PRESS(30, 450, 94, "Excellent with milk: brew 1:14 and add warm milk and a spoon of gula aren."),
		rating: { value: 4.8, count: 214 },
		reviews: [
			{ author: "Rizky Ananda", city: "Bandung", rating: 5, date: "2026-11-21", title: "Perfect for kopi susu", body: "Moka pot, oat milk, a little gula aren. This is now the only coffee in my kitchen." },
			{ author: "Siti Rahmawati", city: "Banda Aceh", rating: 5, date: "2026-11-02", title: "Tastes like home, roasted better", body: "I grew up drinking Gayo. Lereng roasts it so the chocolate comes first and the bitterness stays polite." },
			{ author: "Daniel Kusuma", city: "Tangerang", rating: 4, date: "2026-10-14", title: "Bold and smooth", body: "Great in a French press. A bit dark for my V60, so I keep this one for weekends with milk." },
		],
		photo: "origin-gayo",
		photoAlt: "Lake Laut Tawar surrounded by green hills near Takengon in the Gayo highlands",
		featuredRank: 2,
	},
	{
		slug: "gayo-natural-reserve",
		name: "Gayo Natural Reserve",
		kind: "beans",
		origins: ["gayo"],
		farm: "Kebun Atu Lintang, Aceh Tengah",
		producer: "Ibu Rahmah Ilyas",
		story: [
			"Ibu Rahmah farms 3 hectares on the cold side of Atu Lintang and is one of the few Gayo growers drying whole cherry. She covers the beds at 15:00 every day before the mountain rain arrives.",
			"Gayo usually means earthy. This one is a surprise: strawberry, cacao and a winey sweetness that suits a light roast and a slow pour.",
		],
		process: "Natural",
		varietal: "Gayo 1, Abyssinia",
		altitude: "1.550 to 1.700 masl",
		harvest: "February 2026",
		roast: 1,
		flavours: ["fruity", "chocolate"],
		notes: ["Strawberry", "Cacao", "Red wine", "Brown sugar"],
		profile: { acidity: 4, sweetness: 4, body: 3, bitterness: 1 },
		price: 145000,
		short: "Strawberry, cacao and a winey sweetness",
		badge: "Limited",
		recipe: V60(15, 250, 93, "Grind a touch finer than usual and keep the total brew time near 3:00."),
		rating: { value: 4.7, count: 41 },
		reviews: [
			{ author: "Ayu Lestari", city: "Denpasar", rating: 5, date: "2026-11-12", title: "Not the Gayo I knew", body: "Strawberry milk in black coffee form. I had to read the label twice." },
			{ author: "Fajar Nugroho", city: "Yogyakarta", rating: 4, date: "2026-10-22", title: "Fun lot", body: "Lovely on Kalita style drippers. Ferment notes are clean, not boozy." },
		],
		photo: "cherries-hands",
		photoAlt: "Hands holding freshly picked red coffee cherries and a few green coffee beans",
		featuredRank: 7,
	},
	{
		slug: "kerinci-kayu-aro-honey",
		name: "Kerinci Kayu Aro Honey",
		kind: "beans",
		origins: ["kerinci"],
		farm: "Kelompok Tani Bunga Lereng, Kayu Aro",
		producer: "Ibu Desi Marlina and 30 women growers",
		story: [
			"The collective is led by Ibu Desi Marlina, who swapped the tea estate payroll for her own coffee garden in 2016. Members pulp cherry and dry it with the sticky mucilage still attached for 14 days on raised beds.",
			"The result is round and sweet: red currant, brown sugar and lime, with a body like cold-pressed juice. A crowd pleaser for anyone moving from milk drinks to black.",
		],
		process: "Honey",
		varietal: "Andungsari, Sigarar Utang",
		altitude: "1.450 to 1.700 masl",
		harvest: "June 2026",
		roast: 2,
		flavours: ["fruity", "citrus", "nutty"],
		notes: ["Red currant", "Brown sugar", "Lime", "Panela"],
		profile: { acidity: 4, sweetness: 5, body: 3, bitterness: 1 },
		price: 125000,
		short: "Red currant, brown sugar and lime",
		badge: "Bestseller",
		recipe: V60(15, 240, 92, "Try it iced: brew 15 g into 150 g hot water over 100 g of ice."),
		rating: { value: 4.8, count: 132 },
		reviews: [
			{ author: "Putri Handayani", city: "Bekasi", rating: 5, date: "2026-11-25", title: "Juicy and sweet", body: "My first honey process. It tastes like red fruit candy, no sourness at all." },
			{ author: "Yosua Simanjuntak", city: "Pekanbaru", rating: 5, date: "2026-11-05", title: "Japanese iced method is amazing", body: "Followed the iced recipe on the bag. Bright, lime-like and very refreshing in the afternoon." },
			{ author: "Melati Sari", city: "Bogor", rating: 4, date: "2026-10-19", title: "Lovely", body: "Sweet and clean. I wish the 1 kg bag came in a resealable pouch, but the coffee is excellent." },
		],
		photo: "origin-kerinci",
		photoAlt: "Terraced green fields beneath a volcano wrapped in cloud in the Sumatran highlands",
		featuredRank: 3,
	},
	{
		slug: "kerinci-washed",
		name: "Kerinci Washed",
		kind: "beans",
		origins: ["kerinci"],
		farm: "Kelompok Tani Bunga Lereng, Kayu Aro",
		producer: "The same 30 growers, washed in Sungai Penuh",
		story: [
			"From the same collective as our honey lot, this one is fermented for 30 hours and washed in spring water before drying. Washing strips the fruit away and leaves a transparent cup.",
			"Expect lemongrass, white tea and a lime finish. It is the lightest roast on our shelf and rewards careful water: try mineral water with a low hardness.",
		],
		process: "Washed",
		varietal: "Andungsari, Sigarar Utang",
		altitude: "1.450 to 1.700 masl",
		harvest: "June 2026",
		roast: 1,
		flavours: ["citrus", "floral"],
		notes: ["Lemongrass", "White tea", "Lime", "Honeysuckle"],
		profile: { acidity: 5, sweetness: 3, body: 2, bitterness: 1 },
		price: 118000,
		short: "Lemongrass, white tea and a lime finish",
		recipe: V60(14, 240, 94, "Use water just off the boil; light roasts need the extra heat to open up."),
		rating: { value: 4.6, count: 57 },
		reviews: [
			{ author: "Andini Puspita", city: "Malang", rating: 5, date: "2026-11-14", title: "Like tea", body: "Delicate and floral. Perfect for slow Sunday mornings." },
			{ author: "Kevin Tanoto", city: "Jakarta Barat", rating: 4, date: "2026-10-27", title: "Needs a good grinder", body: "With my cheap blade grinder it was sour. With a proper burr grinder it sings." },
		],
		photo: "picking",
		photoAlt: "A hand picking ripe red coffee cherries from a branch",
		featuredRank: 9,
	},
	{
		slug: "java-preanger-malabar",
		name: "Java Preanger Malabar",
		kind: "beans",
		origins: ["java"],
		farm: "Kebun Pasir Malang, Pangalengan",
		producer: "Kang Ujang Suryana",
		story: [
			"Kang Ujang farms on the slope of Mount Malabar, a two hour drive from our roastery. We cup his lots together every August and he has a vote on the roast profile.",
			"A dependable, everyday coffee: milk chocolate, roasted almond and a clean sweetness that works in any brewer. If you are not sure where to start, start here.",
		],
		process: "Washed",
		varietal: "Sigarar Utang, Lini S",
		altitude: "1.300 to 1.500 masl",
		harvest: "August 2026",
		roast: 3,
		flavours: ["chocolate", "nutty"],
		notes: ["Milk chocolate", "Roasted almond", "Caramel", "Green apple"],
		profile: { acidity: 3, sweetness: 4, body: 3, bitterness: 2 },
		price: 95000,
		short: "Milk chocolate, roasted almond and caramel",
		badge: "Bestseller",
		recipe: V60(15, 240, 92, "Forgiving in any brewer; also great as a 1:15 French press."),
		rating: { value: 4.8, count: 301 },
		reviews: [
			{ author: "Dimas Prasetyo", city: "Bandung", rating: 5, date: "2026-11-28", title: "My daily cup", body: "On my third kilo. Consistent every roast, chocolatey, never sour." },
			{ author: "Larasati Utami", city: "Semarang", rating: 5, date: "2026-11-11", title: "Perfect gift", body: "Sent a box to my parents who drink kapal api. They loved it and asked where to order more." },
			{ author: "Hendra Gunawan", city: "Cirebon", rating: 4, date: "2026-10-08", title: "Good all rounder", body: "Nothing wild, which is exactly what I want at 6 in the morning." },
		],
		photo: "origin-java",
		photoAlt: "Morning light over rolling green plantations and twin volcanic peaks in the Java highlands",
		featuredRank: 4,
	},
	{
		slug: "java-puntang-natural",
		name: "Java Puntang Natural",
		kind: "beans",
		origins: ["java"],
		farm: "Kebun Gunung Puntang, Banjaran",
		producer: "Teh Euis Komalasari",
		story: [
			"Teh Euis dries her cherry on shaded racks near the old radio station ruins on Mount Puntang, a spot where the morning fog keeps temperatures low and drying slow.",
			"The cup is tropical: jackfruit, mango and a cocoa finish. It shows how far West Javanese coffee has come since the old Preanger plantation days.",
		],
		process: "Natural",
		varietal: "Typica, Lini S, Sigarar Utang",
		altitude: "1.300 to 1.450 masl",
		harvest: "July 2026",
		roast: 2,
		flavours: ["fruity", "chocolate"],
		notes: ["Jackfruit", "Mango", "Cocoa", "Vanilla"],
		profile: { acidity: 3, sweetness: 5, body: 4, bitterness: 2 },
		price: 135000,
		short: "Jackfruit, mango and a cocoa finish",
		badge: "New",
		recipe: V60(15, 245, 91, "Slightly cooler water keeps the tropical fruit sweet rather than sharp."),
		rating: { value: 4.7, count: 38 },
		reviews: [
			{ author: "Galih Permana", city: "Bandung", rating: 5, date: "2026-11-20", title: "Nangka in a cup", body: "That jackfruit note is real. Lovely as an iced filter." },
			{ author: "Aurelia Santoso", city: "Jakarta Utara", rating: 4, date: "2026-11-01", title: "Very fruity", body: "Big tropical flavour. I enjoyed it most as an AeroPress." },
		],
		photo: "cherries-basket",
		photoAlt: "A woven basket full of red and dark ripe coffee cherries on the ground of a coffee farm",
		featuredRank: 8,
	},
	{
		slug: "kintamani-batur-natural",
		name: "Kintamani Batur Natural",
		kind: "beans",
		origins: ["kintamani"],
		farm: "Subak Abian Giri Sari, Kintamani",
		producer: "Pak Wayan Sudarma and the subak members",
		story: [
			"Pak Wayan's subak abian plants coffee between mandarin orange trees on the rim of the Batur caldera. The subak rulebook bans chemical pesticides and shares the drying patio between 24 families.",
			"Dried in the cherry, the lot keeps its citrus and adds strawberry and honey. It is lively and sweet, a strong pick for iced filter.",
		],
		process: "Natural",
		varietal: "Kopyol, S795",
		altitude: "1.250 to 1.450 masl",
		harvest: "July 2026",
		roast: 2,
		flavours: ["citrus", "fruity"],
		notes: ["Tangerine", "Strawberry", "Honey", "Black tea"],
		profile: { acidity: 4, sweetness: 4, body: 3, bitterness: 1 },
		price: 122000,
		short: "Tangerine, strawberry and honey",
		recipe: V60(15, 240, 92, "Brilliant iced: 15 g coffee, 150 g hot water, 100 g ice."),
		rating: { value: 4.7, count: 97 },
		reviews: [
			{ author: "Komang Ayu Widiantari", city: "Gianyar", rating: 5, date: "2026-11-16", title: "Proud of Kintamani", body: "Finally a roaster that keeps the citrus. Sweet, clean and very Bali." },
			{ author: "Reza Mahendra", city: "Jakarta Pusat", rating: 4, date: "2026-10-25", title: "Bright", body: "A little too acidic hot for me, perfect as iced coffee." },
		],
		photo: "origin-kintamani",
		photoAlt: "Mount Batur rising above green forest under a blue sky in Kintamani, Bali",
		featuredRank: 5,
	},
	{
		slug: "kintamani-washed",
		name: "Kintamani Washed",
		kind: "beans",
		origins: ["kintamani"],
		farm: "Subak Abian Giri Sari, Kintamani",
		producer: "Pak Wayan Sudarma and the subak members",
		story: [
			"The washed counterpart of our Batur natural, fermented overnight in the subak's shared tanks and washed with spring water piped down from the caldera.",
			"Orange peel, brown sugar and a clean black tea finish. It is one of the gentlest light roasts we sell and a good first step into filter coffee.",
		],
		process: "Washed",
		varietal: "Kopyol, S795",
		altitude: "1.250 to 1.450 masl",
		harvest: "July 2026",
		roast: 2,
		flavours: ["citrus", "nutty", "floral"],
		notes: ["Orange peel", "Brown sugar", "Black tea"],
		profile: { acidity: 4, sweetness: 3, body: 2, bitterness: 1 },
		price: 112000,
		short: "Orange peel, brown sugar and black tea",
		recipe: V60(15, 250, 93, "A longer ratio of 1:16.5 brings out the tea-like finish."),
		rating: { value: 4.6, count: 64 },
		reviews: [
			{ author: "Intan Maharani", city: "Depok", rating: 5, date: "2026-11-07", title: "Clean and sweet", body: "Orange and tea, really easy to drink. My go to for the office." },
			{ author: "Arief Setiawan", city: "Solo", rating: 4, date: "2026-10-18", title: "Gentle", body: "Lighter than I expected but very pleasant with a pastry." },
		],
		photo: "cherries-branch",
		photoAlt: "Red and green coffee cherries growing on a branch with glossy leaves",
		featuredRank: 10,
	},
	{
		slug: "toraja-sapan-wet-hulled",
		name: "Toraja Sapan",
		kind: "beans",
		origins: ["toraja"],
		farm: "Collector Ne' Lai Pasang, Sapan village",
		producer: "Ne' Lai Pasang and 70 Sapan smallholders",
		story: [
			"Ne' Lai Pasang buys cherry from 70 neighbours on the steep slopes above Sapan and pays a premium for fully ripe fruit. The coffee is hulled half dry and finished on bamboo racks above the village.",
			"A classic Toraja: syrupy, dark cocoa, clove and a black tea dryness at the end. Brew it as tubruk with a spoon of sugar, or as espresso with milk.",
		],
		process: "Wet-hulled",
		varietal: "Typica, S795",
		altitude: "1.600 to 1.900 masl",
		harvest: "August 2026",
		roast: 4,
		flavours: ["chocolate", "spice"],
		notes: ["Dark cocoa", "Clove", "Black tea", "Molasses"],
		profile: { acidity: 2, sweetness: 3, body: 5, bitterness: 4 },
		price: 108000,
		short: "Dark cocoa, clove and molasses",
		recipe: TUBRUK(12, 160, "Let the grounds sink for four minutes, then sip from the top. Add sugar to taste."),
		rating: { value: 4.7, count: 118 },
		reviews: [
			{ author: "Yohanes Rante", city: "Makassar", rating: 5, date: "2026-11-23", title: "Proper Toraja", body: "Heavy and sweet, makes the best tubruk. Brings back my grandmother's kitchen in Rantepao." },
			{ author: "Sari Dewi", city: "Balikpapan", rating: 4, date: "2026-11-03", title: "Strong and smooth", body: "Great espresso base. A bit too intense black for me, perfect with milk." },
		],
		photo: "origin-toraja",
		photoAlt: "Aerial view of forested mountains and green valleys in the Sulawesi highlands",
		featuredRank: 6,
	},
	{
		slug: "toraja-pulu-pulu-washed",
		name: "Toraja Pulu Pulu Washed",
		kind: "beans",
		origins: ["toraja"],
		farm: "Pulu Pulu highlands, Buntu Batu",
		producer: "Ibu Martha Sampe Allo",
		story: [
			"At almost 1.900 metres, Ibu Martha's plot is one of the highest we buy from. Cherry ripens slowly in the cold, so picking runs for five months and every pass is selective.",
			"Washed, it is surprisingly elegant for Toraja: blackcurrant, cocoa and a cinnamon finish with a silky body.",
		],
		process: "Washed",
		varietal: "Typica, S795",
		altitude: "1.750 to 1.900 masl",
		harvest: "September 2026",
		roast: 3,
		flavours: ["fruity", "chocolate", "spice"],
		notes: ["Blackcurrant", "Cocoa", "Cinnamon"],
		profile: { acidity: 3, sweetness: 4, body: 4, bitterness: 2 },
		price: 132000,
		short: "Blackcurrant, cocoa and cinnamon",
		badge: "New",
		recipe: V60(15, 240, 93, "Give it a 45 second bloom with 45 g of water; this high grown coffee is dense."),
		rating: { value: 4.8, count: 29 },
		reviews: [
			{ author: "Michael Tandiono", city: "Jakarta Selatan", rating: 5, date: "2026-11-26", title: "Elegant", body: "Blackcurrant and cocoa, silky, nothing like the Toraja I used to buy at the supermarket." },
			{ author: "Wulan Kartika", city: "Bandung", rating: 5, date: "2026-11-10", title: "Tried it at the cafe first", body: "Had it on the brew bar, bought a bag on the way out. Lovely on V60 at home too." },
		],
		photo: "green-beans",
		photoAlt: "A hand holding green unroasted coffee beans",
		featuredRank: 11,
	},
	{
		slug: "wamena-baliem-washed",
		name: "Wamena Baliem Washed",
		kind: "beans",
		origins: ["wamena"],
		farm: "Garden plots of the Baliem Valley, Jayawijaya",
		producer: "Bapak Yulianus Wenda and 22 garden farmers",
		story: [
			"Bapak Yulianus collects coffee from 22 families who grow it alongside sweet potato in the Baliem Valley, without chemical inputs. The whole lot was 280 kg and flew out of Wamena on a cargo plane.",
			"It is soft, sweet and comforting: hazelnut, caramel and red apple, with almost no bitterness. The coffee we drink when we want something gentle.",
		],
		process: "Washed",
		varietal: "Typica, Bourbon",
		altitude: "1.600 to 2.000 masl",
		harvest: "June 2026",
		roast: 3,
		flavours: ["nutty", "fruity"],
		notes: ["Hazelnut", "Caramel", "Red apple", "Milk chocolate"],
		profile: { acidity: 2, sweetness: 4, body: 3, bitterness: 2 },
		price: 155000,
		short: "Hazelnut, caramel and red apple",
		badge: "Limited",
		recipe: PRESS(30, 450, 94, "Lovely as a press: stir at 4:00, skim the crust and pour through a paper filter."),
		rating: { value: 4.9, count: 47 },
		reviews: [
			{ author: "Elisabeth Kogoya", city: "Jayapura", rating: 5, date: "2026-11-19", title: "Sweet and gentle", body: "Hazelnut and apple. So happy to see Wamena coffee roasted with this much care." },
			{ author: "Agung Saputra", city: "Bandung", rating: 5, date: "2026-11-04", title: "Worth the price", body: "Smooth as anything. My wife, who never drinks black coffee, finished my cup." },
		],
		photo: "origin-wamena",
		photoAlt: "Misty green valleys and mountain ridges in the Papua highlands",
		featuredRank: 12,
	},
	{
		slug: "flores-bajawa-washed",
		name: "Flores Bajawa Washed",
		kind: "beans",
		origins: ["flores"],
		farm: "Wolowio washing station, Bajawa",
		producer: "Ngada growers around Inerie volcano",
		story: [
			"Washed at Wolowio after 36 hours of tank fermentation, then dried on raised beds. Every grower receives the cupping score of the lot their cherry went into.",
			"Cocoa nib, brown sugar and a light floral top note on a creamy body. A balanced coffee that suits both filter and milk drinks.",
		],
		process: "Washed",
		varietal: "S795, Typica",
		altitude: "1.300 to 1.550 masl",
		harvest: "August 2026",
		roast: 3,
		flavours: ["chocolate", "floral", "nutty"],
		notes: ["Cocoa nib", "Brown sugar", "Jasmine"],
		profile: { acidity: 3, sweetness: 4, body: 4, bitterness: 2 },
		price: 115000,
		short: "Cocoa nib, brown sugar and a jasmine lift",
		recipe: V60(15, 240, 92, "Equally good as a flat white; for milk, roast this lot one step darker on request."),
		rating: { value: 4.7, count: 73 },
		reviews: [
			{ author: "Theresia Wea", city: "Kupang", rating: 5, date: "2026-11-15", title: "Bajawa done right", body: "Creamy and sweet. I brew it with a cloth filter at home and it is wonderful." },
			{ author: "Irfan Maulana", city: "Bandung", rating: 4, date: "2026-10-29", title: "Balanced", body: "Not too bright, not too bitter. My office V60 coffee." },
		],
		photo: "origin-flores",
		photoAlt: "Traditional cone shaped thatched houses on a green field surrounded by forested hills in Flores",
		featuredRank: 13,
	},
	{
		slug: "slope-espresso-blend",
		name: "Slope Espresso Blend",
		kind: "beans",
		origins: ["java", "toraja"],
		farm: "Kebun Pasir Malang and Sapan village",
		producer: "Kang Ujang Suryana and Ne' Lai Pasang",
		story: [
			"Our house espresso: 60 percent Java Preanger Malabar for chocolate and sweetness, 40 percent Toraja Sapan for body and a gentle spice. The two are roasted separately and blended after resting.",
			"It is built for milk. Pulled as an 18 g into 36 g shot in 28 seconds it gives cocoa, caramel and toasted hazelnut that stands up to a flat white or es kopi susu.",
		],
		process: "Wet-hulled",
		varietal: "Sigarar Utang, Lini S, Typica, S795",
		altitude: "1.300 to 1.900 masl",
		harvest: "August 2026",
		roast: 4,
		flavours: ["chocolate", "nutty", "spice"],
		notes: ["Cocoa", "Caramel", "Toasted hazelnut"],
		profile: { acidity: 2, sweetness: 4, body: 5, bitterness: 3 },
		price: 92000,
		short: "Cocoa, caramel and toasted hazelnut, built for milk",
		badge: "Bestseller",
		recipe: TUBRUK(12, 160, "For espresso: 18 g in, 36 g out, 26 to 30 seconds at 93 degrees."),
		rating: { value: 4.8, count: 389 },
		reviews: [
			{ author: "Stefanus Halim", city: "Jakarta Selatan", rating: 5, date: "2026-11-27", title: "Best home espresso", body: "Dialled in within three shots. Chocolatey flat whites every morning." },
			{ author: "Nurul Hidayah", city: "Bandung", rating: 5, date: "2026-11-13", title: "Es kopi susu at home", body: "Moka pot, fresh milk, gula aren and ice. Tastes exactly like the cafe." },
			{ author: "Benny Lim", city: "Batam", rating: 4, date: "2026-10-21", title: "Solid", body: "Reliable and sweet. A bit dark straight, perfect with milk." },
		],
		photo: "roast-spill",
		photoAlt: "Freshly roasted coffee beans pouring out of a roasting drum with steam rising",
		featuredRank: 14,
	},
	{
		slug: "java-preanger-drip-bags",
		name: "Java Preanger Drip Bags",
		kind: "dripbag",
		origins: ["java"],
		farm: "Kebun Pasir Malang, Pangalengan",
		producer: "Kang Ujang Suryana",
		story: [
			"Our Malabar washed, ground for drip bags within an hour of packing and nitrogen flushed to keep it fresh for three months.",
			"Tear, hang the bag on your cup, pour 180 ml of hot water in three goes and you have a proper filter coffee at the office, in a hotel room or on the road.",
		],
		process: "Washed",
		varietal: "Sigarar Utang, Lini S",
		altitude: "1.300 to 1.500 masl",
		harvest: "August 2026",
		roast: 3,
		flavours: ["chocolate", "nutty"],
		notes: ["Milk chocolate", "Almond", "Caramel"],
		profile: { acidity: 3, sweetness: 4, body: 3, bitterness: 2 },
		price: 85000,
		short: "Ten single cup filters of our Malabar washed",
		recipe: V60(12, 180, 92, "Pour 180 ml in three stages, 40 seconds apart, then lift the bag out."),
		rating: { value: 4.7, count: 156 },
		reviews: [
			{ author: "Fitri Anggraini", city: "Jakarta Timur", rating: 5, date: "2026-11-24", title: "Office lifesaver", body: "Proper coffee at my desk in two minutes. Colleagues keep stealing them." },
			{ author: "Yudha Pratama", city: "Surabaya", rating: 4, date: "2026-11-06", title: "Great for travel", body: "Took a box to a work trip in Makassar. Much better than hotel sachets." },
		],
		photo: "brew-dripbag",
		photoAlt: "A coffee drip bag hanging on a glass cup ready for brewing",
		featuredRank: 15,
	},
	{
		slug: "gayo-drip-bags",
		name: "Gayo Drip Bags",
		kind: "dripbag",
		origins: ["gayo"],
		farm: "Wih Pesam smallholders, Bener Meriah",
		producer: "Pak Aman Kurnia's farming group",
		story: [
			"Our bestselling Gayo in single cup filters. Wet-hulled for body and roasted medium-dark, it holds up to a splash of milk even from a drip bag.",
			"Each bag holds 12 g. Nitrogen flushed sachets stay fresh for three months, so a box keeps well in a desk drawer.",
		],
		process: "Wet-hulled",
		varietal: "Ateng Super, Tim Tim, Bourbon",
		altitude: "1.400 to 1.600 masl",
		harvest: "December 2025 to March 2026",
		roast: 4,
		flavours: ["chocolate", "spice"],
		notes: ["Dark chocolate", "Cedar", "Brown spice"],
		profile: { acidity: 1, sweetness: 3, body: 5, bitterness: 4 },
		price: 79000,
		short: "Ten single cup filters of our Gayo Wih Pesam",
		recipe: V60(12, 170, 94, "Use slightly less water than usual for a stronger cup that takes milk well."),
		rating: { value: 4.6, count: 88 },
		reviews: [
			{ author: "Hana Safitri", city: "Lhokseumawe", rating: 5, date: "2026-11-17", title: "Strong and easy", body: "Strong enough for my morning and no gear needed." },
			{ author: "Rangga Aditya", city: "Bandung", rating: 4, date: "2026-10-31", title: "Good with milk", body: "Pour the bag, add warm milk, done. Nice for camping trips to Lembang." },
		],
		photo: "brew-dripbag",
		photoAlt: "A coffee drip bag hanging on a glass cup ready for brewing",
		featuredRank: 16,
	},
];

export const coffeeBySlug = Object.fromEntries(COFFEES.map((coffee) => [coffee.slug, coffee])) as Record<string, Coffee>;

export const COFFEE_OF_THE_MONTH = COFFEES.find((coffee) => coffee.badge === "Coffee of the month")!;

export const roastLabel = (level: number) => ROAST_LEVELS.find((roast) => roast.level === level)?.label ?? "Medium";
export const roastGroup = (level: number) => ROAST_LEVELS.find((roast) => roast.level === level)?.group ?? "medium";

/** The bag colour: the origin's colour, or roasted brown for the blend. */
export const bagColor = (coffee: Coffee) => (coffee.origins.length > 1 ? "#3a2418" : originByKey[coffee.origins[0]!].color);
