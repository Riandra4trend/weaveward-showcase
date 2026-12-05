/** Shop-the-look stories. Hotspots sit over the photo in percent and point to the closest piece we make. */

export interface LookSpot {
	x: number;
	y: number;
	slug: string;
	note: string;
}

export interface Look {
	key: string;
	title: string;
	room: string;
	city: string;
	photo: string;
	alt: string;
	ratio: string;
	story: string;
	palette: string[];
	spots: LookSpot[];
}

export const LOOKS: Look[] = [
	{
		key: "kemang-quiet-corner",
		title: "A quiet corner in Kemang",
		room: "Living room",
		city: "Jakarta Selatan",
		photo: "japandi-living",
		alt: "A softly lit living room with two cream lounge chairs on a woven rug, tall dried palm leaves and a pale sofa",
		ratio: "3 / 2",
		story: "Late sun, limewashed walls and low seats. Swap the cream chairs for our Senja in Mango to warm the whole room, and echo the dried stems with a turned teak vase.",
		palette: ["#C9BFB2", "#8B7F72", "#E9E3DA", "#3A3532"],
		spots: [
			{ x: 37, y: 57, slug: "senja-velvet-lounge-chair", note: "The same low, reclined lounge shape" },
			{ x: 17, y: 64, slug: "tanah-clay-vase", note: "An earthy vessel for tall stems" },
			{ x: 76, y: 36, slug: "gubah-turned-teak-vase", note: "For dried pampas and palm" },
			{ x: 80, y: 66, slug: "sora-curved-velvet-sofa", note: "A softer, curved alternative" },
		],
	},
	{
		key: "canggu-villa-living",
		title: "Villa living in Canggu",
		room: "Living and dining",
		city: "Badung, Bali",
		photo: "bali-living",
		alt: "A white villa living room with an arched doorway, woven pendants over a dining table, a teak-framed sofa and a rattan coffee table",
		ratio: "16 / 9",
		story: "Arches, white plaster and honey-coloured teak. Woven pendants over the table, a deep daybed for the afternoon and plenty of green.",
		palette: ["#F1EDE6", "#C9A27E", "#8C6A4F", "#5F6B4E"],
		spots: [
			{ x: 45, y: 36, slug: "kubah-bamboo-pendant", note: "Woven domes that glow at night" },
			{ x: 80, y: 74, slug: "bale-carved-teak-daybed", note: "A deep teak seat to lie back on" },
			{ x: 63, y: 57, slug: "rimbun-terracotta-planter", note: "Lush green, zero watering" },
			{ x: 52, y: 79, slug: "embun-glass-bud-vase-pair", note: "Small glass for single stems" },
		],
	},
	{
		key: "seminyak-open-lounge",
		title: "An open lounge in Seminyak",
		room: "Living room",
		city: "Badung, Bali",
		photo: "bali-lounge",
		alt: "A double-height lounge with a teak ceiling panel, a black woven pendant, cane armchairs and white sofas",
		ratio: "2 / 3",
		story: "A teak ceiling sets the warmth, so everything below stays pale and woven. One big pendant anchors the seating group.",
		palette: ["#EDEBE7", "#B4673C", "#2F2B28", "#D9C3A0"],
		spots: [
			{ x: 56, y: 41, slug: "lentera-rattan-pendant", note: "A single woven pendant to anchor seating" },
			{ x: 30, y: 64, slug: "senja-velvet-lounge-chair", note: "A low lounge chair for the corner" },
			{ x: 78, y: 61, slug: "lawang-carved-teak-leather-sofa", note: "A carved statement in place of a plain sofa" },
		],
	},
	{
		key: "ubud-rattan-dining",
		title: "Long lunches in Ubud",
		room: "Dining room",
		city: "Gianyar, Bali",
		photo: "rattan-dining",
		alt: "A wooden dining table under three woven pendants, with rattan chairs, a tiled niche and a large potted plant by the window",
		ratio: "16 / 9",
		story: "Three pendants in a row, a long table and a serving dish passed from hand to hand. Clay and teak keep it grounded.",
		palette: ["#E4DED6", "#B98A5A", "#6E5B4A", "#5E6345"],
		spots: [
			{ x: 33, y: 28, slug: "lentera-rattan-pendant", note: "Hang three over a long table" },
			{ x: 46, y: 56, slug: "kilau-iridescent-serving-dish", note: "A wide dish for the middle of the table" },
			{ x: 40, y: 49, slug: "tanah-clay-vase", note: "Earthenware for the niche" },
			{ x: 94, y: 62, slug: "rimbun-terracotta-planter", note: "A big leafy corner" },
		],
	},
];
