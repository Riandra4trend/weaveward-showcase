/** The four Kala flavours. Every fact here is fictional and feeds the pages, the can labels, JSON-LD and llms.txt. */
export type FlavorSlug = "jahe-lemon" | "markisa" | "rosella" | "serai-pandan";

export interface Botanical {
	name: string;
	local: string;
	origin: string;
	note: string;
}

export interface Flavor {
	slug: FlavorSlug;
	name: string;
	english: string;
	/** A three to five word line printed on the can. */
	line: string;
	summary: string;
	/** Main accent on the dark stage. */
	color: string;
	/** Deep shade for gradients and label grounds. */
	deep: string;
	/** Light tint for text on the deep shade. */
	light: string;
	/** Ink colour for text set on the accent. */
	ink: string;
	kcal: number;
	sugar: number;
	carbs: number;
	sodium: number;
	juice: string;
	notes: string[];
	botanicals: Botanical[];
	pairings: { dish: string; why: string }[];
	ingredients: string;
	serve: string;
}

export const VOLUME_ML = 330;

export const FLAVORS: Flavor[] = [
	{
		slug: "jahe-lemon",
		name: "Jahe Lemon",
		english: "Ginger and lemon",
		line: "Warm root, bright zest",
		summary:
			"Fresh-brewed jahe emprit ginger from Boyolali meets lemon juice from Batu for a sparkling drink with a gentle warmth and a clean, dry finish.",
		color: "#F6C333",
		deep: "#3D2A00",
		light: "#FFE9A3",
		ink: "#1B1300",
		kcal: 35,
		sugar: 6,
		carbs: 8.5,
		sodium: 15,
		juice: "6% lemon juice",
		notes: ["Fresh-cut ginger heat on the first sip", "Sunny lemon zest in the middle", "Dry, peppery finish that keeps you thirsty"],
		botanicals: [
			{
				name: "Ginger",
				local: "Jahe emprit",
				origin: "Boyolali, Central Java",
				note: "The small, fiery ginger variety, washed and brewed whole the week it is pulled from the ground.",
			},
			{
				name: "Lemon",
				local: "Lemon lokal",
				origin: "Batu, East Java",
				note: "Juiced on the slopes of Mount Panderman, with a little of the peel for its aromatic oil.",
			},
			{
				name: "Sea salt",
				local: "Garam laut",
				origin: "Sumenep, Madura",
				note: "A pinch that rounds the ginger heat and makes the lemon taste brighter.",
			},
		],
		pairings: [
			{ dish: "Pisang goreng", why: "Ginger heat cuts through the crisp, oily batter" },
			{ dish: "Ikan bakar with sambal matah", why: "Lemon lifts the grilled fish and shallot" },
			{ dish: "Nasi Padang takeaway", why: "A dry finish that resets the palate between rendang bites" },
		],
		ingredients:
			"Sparkling water, lemon juice (6%), cane sugar, fresh ginger brew (3%), lemon peel extract, acidity regulator (citric acid), sea salt.",
		serve: "Pour over ice with a thin coin of fresh ginger.",
	},
	{
		slug: "markisa",
		name: "Markisa",
		english: "Passion fruit",
		line: "Tropical tang, lime lift",
		summary:
			"Purple markisa from the highlands of Berastagi, pressed with its seeds and lifted with kaffir lime leaf for a juicy, tangy sparkling drink.",
		color: "#FF7A1F",
		deep: "#4A1700",
		light: "#FFD2AE",
		ink: "#220A00",
		kcal: 40,
		sugar: 7,
		carbs: 10,
		sodium: 10,
		juice: "10% passion fruit juice",
		notes: ["Juicy, ripe passion fruit up front", "Tangy middle with a hint of guava", "Kaffir lime leaf on the finish"],
		botanicals: [
			{
				name: "Passion fruit",
				local: "Markisa ungu",
				origin: "Berastagi, North Sumatra",
				note: "Grown at 1,300 metres on the slopes of Mount Sibayak, picked when the skin wrinkles and the pulp is sweetest.",
			},
			{
				name: "Kaffir lime leaf",
				local: "Daun jeruk purut",
				origin: "Bogor, West Java",
				note: "Bruised and steeped cold so it adds a perfumed lift without bitterness.",
			},
			{
				name: "Cane sugar",
				local: "Gula tebu",
				origin: "Kediri, East Java",
				note: "Just enough to round the acidity; most of the sweetness comes from the fruit.",
			},
		],
		pairings: [
			{ dish: "Pempek with cuko", why: "Tang against tang, with fizz to tame the chilli" },
			{ dish: "Ayam geprek", why: "Tropical fruit cools a fiery sambal" },
			{ dish: "Mango and sticky rice", why: "Two tropical fruits, one bright finish" },
		],
		ingredients:
			"Sparkling water, passion fruit juice (10%), cane sugar, kaffir lime leaf infusion, acidity regulator (citric acid), natural passion fruit flavouring.",
		serve: "Straight from a cold can, or over crushed ice with a lime wheel.",
	},
	{
		slug: "rosella",
		name: "Rosella",
		english: "Hibiscus",
		line: "Tart petals, warm spice",
		summary:
			"Roselle calyces from Bondowoso, steeped like tea with Kerinci cinnamon and a squeeze of lime for a tart, floral sparkling drink with a ruby colour.",
		color: "#E8358A",
		deep: "#3D0520",
		light: "#FFC2DA",
		ink: "#26000F",
		kcal: 30,
		sugar: 5,
		carbs: 7.5,
		sodium: 10,
		juice: "Roselle infusion 12%",
		notes: ["Tart, cranberry-like first sip", "Floral middle with a whisper of rose", "Warm cinnamon on the finish"],
		botanicals: [
			{
				name: "Roselle",
				local: "Rosella merah",
				origin: "Bondowoso, East Java",
				note: "The fleshy red calyces are sun-dried for three days, then steeped like tea to draw out colour and tartness.",
			},
			{
				name: "Cinnamon",
				local: "Kayu manis",
				origin: "Kerinci, Jambi",
				note: "Cassia bark from the Kerinci highlands, a warm note that keeps the tartness from turning sharp.",
			},
			{
				name: "Lime",
				local: "Jeruk nipis",
				origin: "Garut, West Java",
				note: "A small squeeze of juice sharpens the colour and the finish.",
			},
		],
		pairings: [
			{ dish: "Sate ayam with peanut sauce", why: "Tart hibiscus balances the rich sauce" },
			{ dish: "Martabak keju", why: "A sour, fizzy counterpoint to sweet cheese" },
			{ dish: "Dark chocolate", why: "Cinnamon and cocoa share a warm finish" },
		],
		ingredients:
			"Sparkling water, roselle infusion (12%), cane sugar, lime juice, cinnamon extract, acidity regulator (citric acid).",
		serve: "Pour into a wine glass over one big cube and watch the colour.",
	},
	{
		slug: "serai-pandan",
		name: "Serai Pandan",
		english: "Lemongrass and pandan",
		line: "Green, herbal, softly sweet",
		summary:
			"Lemongrass from Bogor and pandan wangi leaves from Tabanan, bruised and brewed cold for a green, herbal sparkling drink with a soft vanilla-like finish.",
		color: "#4CC36B",
		deep: "#06301A",
		light: "#CDEFC6",
		ink: "#03170A",
		kcal: 25,
		sugar: 4,
		carbs: 6,
		sodium: 10,
		juice: "Herbal brew 15%",
		notes: ["Fresh lemongrass citrus on the nose", "Soft, nutty pandan in the middle", "Clean herbal finish with almost no sweetness"],
		botanicals: [
			{
				name: "Lemongrass",
				local: "Serai",
				origin: "Bogor, West Java",
				note: "Only the pale lower stalk is used, bruised by hand so the oils come out in the cold brew.",
			},
			{
				name: "Pandan",
				local: "Pandan wangi",
				origin: "Tabanan, Bali",
				note: "Fragrant screwpine leaves cut in the morning, when their aroma is strongest.",
			},
			{
				name: "Kaffir lime peel",
				local: "Kulit jeruk purut",
				origin: "Bogor, West Java",
				note: "A trace of peel for a bitter-sweet edge that keeps the drink from tasting like dessert.",
			},
		],
		pairings: [
			{ dish: "Nasi uduk", why: "Pandan meets the coconut rice it usually cooks with" },
			{ dish: "Klepon", why: "Palm sugar and pandan, fizz instead of tea" },
			{ dish: "Gado-gado", why: "Herbal lift for a peanut-heavy plate" },
		],
		ingredients:
			"Sparkling water, lemongrass and pandan brew (15%), cane sugar, kaffir lime peel extract, acidity regulator (citric acid).",
		serve: "Over ice with a knotted pandan leaf as a stirrer.",
	},
];

export const flavorBySlug = (slug: string): Flavor => {
	const flavor = FLAVORS.find((candidate) => candidate.slug === slug);
	if (!flavor) throw new Error(`Unknown flavour ${slug}`);
	return flavor;
};

/** Typical values for common drinks, used in the nutrition comparison. Generic categories, never a named brand. */
export const COMPARISON = [
	{ name: "Regular cola, typical", kcal: 139, sugar: 35 },
	{ name: "Sweet iced tea, typical", kcal: 115, sugar: 28 },
	{ name: "Orange soda, typical", kcal: 152, sugar: 37 },
] as const;
