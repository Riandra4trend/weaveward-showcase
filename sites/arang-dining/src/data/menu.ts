/** The full Arang menu: the menu page, the home teaser, JSON-LD and llms-full.txt all read from here. */

export type Spice = 0 | 1 | 2 | 3;

export interface MenuItem {
	id: string;
	name: string;
	/** The Indonesian name where the dish has one. */
	local?: string;
	description: string;
	price: number;
	vegetarian?: boolean;
	vegan?: boolean;
	spice: Spice;
	nuts?: boolean;
	seafood?: boolean;
	alcoholFree?: boolean;
	signature?: boolean;
}

export interface MenuSection {
	id: string;
	name: string;
	note?: string;
	items: MenuItem[];
}

export interface MenuTab {
	id: "dinner" | "tasting" | "drinks" | "desserts";
	label: string;
	intro: string;
	sections: MenuSection[];
}

export const SPICE_LABEL: Record<Spice, string> = { 0: "Not spicy", 1: "Mild", 2: "Medium", 3: "Hot" };

export const DINNER: MenuTab = {
	id: "dinner",
	label: "Dinner",
	intro: "Small plates to start, skewers straight from the coals, then large plates for the table. Most guests order three to four dishes per two people.",
	sections: [
		{
			id: "small-plates",
			name: "Small plates",
			items: [
				{
					id: "sate-lilit",
					name: "Sate lilit",
					local: "Sate lilit ikan",
					description: "Minced mackerel and fresh coconut with base genep, wrapped around lemongrass and grilled until crisp at the edges. Sambal matah.",
					price: 125000,
					spice: 2,
					seafood: true,
					signature: true,
				},
				{
					id: "jamur-tiram",
					name: "Oyster mushroom satay",
					local: "Sate jamur tiram",
					description: "Grilled oyster mushrooms with a kecap manis glaze, roasted peanut sauce and pickled cucumber.",
					price: 95000,
					vegetarian: true,
					vegan: true,
					spice: 1,
					nuts: true,
				},
				{
					id: "jagung-bakar",
					name: "Charred sweet corn",
					local: "Jagung bakar",
					description: "Corn from Garut blistered over the coals, brushed with kecap butter and finished with kaffir lime salt.",
					price: 75000,
					vegetarian: true,
					spice: 1,
				},
				{
					id: "kerang-bakar",
					name: "Scallops in the shell",
					local: "Kerang bakar",
					description: "Four scallops grilled in the half shell with lime leaf butter and a spoon of sambal matah.",
					price: 165000,
					spice: 1,
					seafood: true,
				},
				{
					id: "urap",
					name: "Urap salad",
					local: "Urap sayur",
					description: "Long beans, kale and bean sprouts tossed with toasted spiced coconut and kencur.",
					price: 85000,
					vegetarian: true,
					vegan: true,
					spice: 1,
				},
			],
		},
		{
			id: "from-the-coals",
			name: "From the coals",
			note: "Skewers come in fives, grilled to order over coconut-shell charcoal",
			items: [
				{
					id: "sate-ayam",
					name: "Free-range chicken satay",
					local: "Sate ayam kampung",
					description: "Thigh meat from Bogor farms, marinated overnight, with peanut sauce, lontong and crisp shallots.",
					price: 115000,
					spice: 0,
					nuts: true,
				},
				{
					id: "sate-kambing",
					name: "Young goat satay",
					local: "Sate kambing muda",
					description: "Grilled pink, served with sweet soy, raw shallot, tomato and sliced bird's eye chilli.",
					price: 145000,
					spice: 2,
				},
				{
					id: "sate-maranggi",
					name: "Wagyu maranggi",
					local: "Sate maranggi",
					description: "Purwakarta-style wagyu rump in coriander and palm sugar, with oncom chilli relish.",
					price: 195000,
					spice: 1,
				},
				{
					id: "udang-bakar",
					name: "Honey tiger prawns",
					local: "Udang bakar madu",
					description: "Three tiger prawns split and grilled with forest honey, galangal and lime.",
					price: 245000,
					spice: 1,
					seafood: true,
				},
				{
					id: "terong-balado",
					name: "Eggplant balado",
					local: "Terong bakar balado",
					description: "Whole eggplant cooked in the embers, then dressed with red chilli balado and fried shallots.",
					price: 95000,
					vegetarian: true,
					vegan: true,
					spice: 2,
				},
			],
		},
		{
			id: "to-share",
			name: "Large plates to share",
			items: [
				{
					id: "iga-bakar",
					name: "Charcoal beef short rib",
					local: "Iga bakar",
					description: "Short rib braised eight hours in kecap and spices, glazed over the coals until sticky. Sambal kecap and pickled shallots.",
					price: 395000,
					spice: 1,
					signature: true,
				},
				{
					id: "ikan-jimbaran",
					name: "Jimbaran-style whole fish",
					local: "Ikan bakar Jimbaran",
					description: "A whole snapper of about 700 g, rubbed with base Bali and grilled on the bone. Sambal matah and plecing kangkung.",
					price: 425000,
					spice: 2,
					seafood: true,
					signature: true,
				},
				{
					id: "bebek-betutu",
					name: "Smoked duck betutu",
					local: "Bebek bakar betutu",
					description: "Half a duck rubbed with candlenut and turmeric, wrapped in banana leaf, smoked, then finished over the coals.",
					price: 345000,
					spice: 2,
					nuts: true,
					signature: true,
				},
				{
					id: "ayam-taliwang",
					name: "Taliwang spring chicken",
					local: "Ayam bakar taliwang",
					description: "Lombok's fiery grilled chicken: a whole spring chicken in toasted red chilli, served with plecing and lime.",
					price: 265000,
					spice: 3,
				},
				{
					id: "nasi-bakar",
					name: "Grilled mushroom rice parcel",
					local: "Nasi bakar jamur",
					description: "Coconut rice with shiitake, salam leaf and lemongrass, wrapped in banana leaf and charred.",
					price: 145000,
					vegetarian: true,
					vegan: true,
					spice: 1,
				},
			],
		},
		{
			id: "sides",
			name: "Sides and sambal",
			items: [
				{
					id: "sambal-flight",
					name: "Sambal flight",
					description: "Five sambals ground to order: matah, bawang, terasi, ijo and roa. A tasting card shows which is which.",
					price: 85000,
					spice: 3,
					seafood: true,
					signature: true,
				},
				{
					id: "plecing",
					name: "Plecing kangkung",
					description: "Blanched water spinach with tomato and shrimp paste sambal, toasted peanuts and lime.",
					price: 55000,
					spice: 2,
					seafood: true,
					nuts: true,
				},
				{
					id: "nasi-jeruk",
					name: "Lime leaf rice",
					local: "Nasi daun jeruk",
					description: "Steamed rice with kaffir lime leaf and lemongrass. Plain white rice on request.",
					price: 35000,
					vegetarian: true,
					vegan: true,
					spice: 0,
				},
			],
		},
	],
};

export const DRINKS: MenuTab = {
	id: "drinks",
	label: "Drinks",
	intro: "Cocktails built on Indonesian spirits, and a jamu bar of alcohol-free drinks made from fresh roots, barks and leaves every afternoon.",
	sections: [
		{
			id: "cocktails",
			name: "Cocktails with local spirits",
			items: [
				{
					id: "bara-negroni",
					name: "Bara Negroni",
					description: "Arak from Karangasem rested on smoked cinnamon, Indonesian red vermouth and bitter aperitivo.",
					price: 165000,
					vegetarian: true,
					spice: 0,
					signature: true,
				},
				{
					id: "senopati-sour",
					name: "Senopati Sour",
					description: "Arak, lime, palm sugar and torch ginger flower, shaken with aquafaba.",
					price: 155000,
					vegetarian: true,
					vegan: true,
					spice: 0,
				},
				{
					id: "kintamani-martini",
					name: "Kintamani Martini",
					description: "Cold brew from Kintamani, coffee liqueur and vodka with a pinch of sea salt from Kusamba.",
					price: 160000,
					vegetarian: true,
					spice: 0,
				},
				{
					id: "sopi-highball",
					name: "Sopi Highball",
					description: "Maluku palm spirit, salak cordial and soda over a hand-cut block of ice.",
					price: 145000,
					vegetarian: true,
					vegan: true,
					spice: 0,
				},
				{
					id: "cabai-margarita",
					name: "Rawit Margarita",
					description: "Tequila and arak with lime, tamarind and a bird's eye chilli salt rim.",
					price: 150000,
					vegetarian: true,
					vegan: true,
					spice: 2,
				},
			],
		},
		{
			id: "jamu",
			name: "Jamu bar, alcohol-free",
			items: [
				{
					id: "kunyit-asam",
					name: "Kunyit Asam Tonic",
					description: "Fresh turmeric and tamarind brewed with palm sugar, topped with tonic and lime.",
					price: 75000,
					vegetarian: true,
					vegan: true,
					spice: 0,
					alcoholFree: true,
					signature: true,
				},
				{
					id: "beras-kencur",
					name: "Beras Kencur Fizz",
					description: "Toasted rice, aromatic ginger and pandan, lengthened with soda.",
					price: 75000,
					vegetarian: true,
					vegan: true,
					spice: 0,
					alcoholFree: true,
				},
				{
					id: "wedang-uwuh",
					name: "Iced Wedang Uwuh",
					description: "The Yogyakarta brew of sappan wood, clove, cinnamon and ginger, served cold with honey.",
					price: 70000,
					vegetarian: true,
					spice: 1,
					alcoholFree: true,
				},
				{
					id: "temulawak",
					name: "Temulawak and Lemongrass Soda",
					description: "Javanese ginger, lemongrass and lime, bright and slightly bitter.",
					price: 70000,
					vegetarian: true,
					vegan: true,
					spice: 0,
					alcoholFree: true,
				},
			],
		},
		{
			id: "beer-wine",
			name: "Beer and wine",
			items: [
				{
					id: "lager",
					name: "Jakarta craft lager",
					description: "A crisp pilsner from a small brewery in Tangerang, 330 ml.",
					price: 85000,
					vegetarian: true,
					vegan: true,
					spice: 0,
				},
				{
					id: "white-wine",
					name: "Island white, by the glass",
					description: "A dry white from northern Bali that stands up to sambal. Bottles from Rp 780.000.",
					price: 145000,
					vegetarian: true,
					vegan: true,
					spice: 0,
				},
			],
		},
	],
};

export const DESSERTS: MenuTab = {
	id: "desserts",
	label: "Desserts",
	intro: "Indonesian sweets taken apart and rebuilt. Our es teler is the one guests come back for.",
	sections: [
		{
			id: "desserts",
			name: "Desserts",
			items: [
				{
					id: "es-teler",
					name: "Es teler, reimagined",
					description: "Young coconut sorbet, avocado mousse, ripe jackfruit and a cloud of condensed milk foam over shaved ice.",
					price: 115000,
					vegetarian: true,
					spice: 0,
					signature: true,
				},
				{
					id: "klepon-tart",
					name: "Klepon tart",
					description: "Pandan custard in a crisp shell with molten gula melaka and freshly grated coconut.",
					price: 95000,
					vegetarian: true,
					spice: 0,
				},
				{
					id: "nanas-bakar",
					name: "Charred pineapple",
					local: "Nanas bakar",
					description: "Pineapple caramelised over the coals with kecap caramel, chilli salt and vanilla ice cream.",
					price: 90000,
					vegetarian: true,
					spice: 1,
				},
				{
					id: "bubur-sumsum",
					name: "Bubur sumsum brulee",
					description: "Rice flour and coconut pudding under a burnt palm sugar crust, with sweet potato in syrup.",
					price: 85000,
					vegetarian: true,
					vegan: true,
					spice: 0,
				},
				{
					id: "cokelat",
					name: "Javanese dark chocolate",
					description: "70% cacao from a Jembrana cooperative, roasted peanut praline and Kintamani coffee cream.",
					price: 110000,
					vegetarian: true,
					spice: 0,
					nuts: true,
				},
			],
		},
	],
};

export interface Course {
	name: string;
	description: string;
}

export const TASTING = {
	name: "Bara tasting menu",
	price: 1150000,
	vegetarianPrice: 950000,
	pairings: [
		{ name: "Arak and cocktail pairing", price: 650000, description: "Five pours built around Balinese arak and Sopi" },
		{ name: "Jamu pairing, alcohol-free", price: 380000, description: "Five jamu drinks brewed to match each course" },
	],
	note: "Eight courses, served Tuesday to Saturday for the whole table, last order 21:00. Tell us about allergies when you book: a vegetarian version is always available.",
	courses: [
		{ name: "Ember snacks", description: "Sate lilit on lemongrass, charred corn with kecap butter, rempeyek with smoked anchovy" },
		{ name: "Kerang", description: "Grilled scallop, lime leaf butter, green sambal" },
		{ name: "Garden", description: "Urap of young vegetables, toasted coconut, kencur dressing" },
		{ name: "Prawn", description: "Honey and galangal tiger prawn from the coals" },
		{ name: "Sambal flight", description: "Five sambals ground at the table with warm rice crackers" },
		{ name: "Iga", description: "Eight-hour short rib finished over coconut-shell charcoal, pickled shallot" },
		{ name: "Pre-dessert", description: "Kunyit asam granita" },
		{ name: "Es teler", description: "Young coconut sorbet, avocado mousse, jackfruit, condensed milk foam" },
	] satisfies Course[],
} as const;

export const ITEM_TABS: MenuTab[] = [DINNER, DRINKS, DESSERTS];

export const ALL_ITEMS: MenuItem[] = ITEM_TABS.flatMap((tab) => tab.sections.flatMap((section) => section.items));

export function itemById(id: string): MenuItem {
	const item = ALL_ITEMS.find((candidate) => candidate.id === id);
	if (!item) throw new Error(`Unknown menu item ${id}`);
	return item;
}
