/** Seasonal motif collections. Each one has an editorial story on the home and collection pages and a Motif Story page. */

export type CollectionSlug = "kebun-teh" | "melati-senja" | "braga-tegel";

export interface Motif {
	name: string;
	/** Where the drawing comes from and what it means to the designer. */
	meaning: string;
}

export interface ProcessStep {
	title: string;
	text: string;
}

export interface Collection {
	slug: CollectionSlug;
	name: string;
	/** For example "December 2026". */
	season: string;
	launch: string;
	/** One line used under the name. */
	subtitle: string;
	intro: string;
	overview: string;
	feature: string;
	palette: { name: string; hex: string }[];
	/** Photo file names in src/assets/photos. */
	photos: { src: string; alt: string; position?: string }[];
	story: {
		title: string;
		dek: string;
		designer: { name: string; role: string; quote: string };
		paragraphs: string[];
		motifs: Motif[];
		process: ProcessStep[];
	};
}

export const COLLECTIONS: Collection[] = [
	{
		slug: "kebun-teh",
		name: "Kebun Teh",
		season: "December 2026",
		launch: "2026-12-05",
		subtitle: "Tea leaves, ferns and morning mist",
		intro: "Our December motifs come from the tea estates south of Bandung: young shoots, fern curls and the mist that sits on the rows until nine.",
		overview:
			"Kebun Teh is drawn in deep teal, sage and a warm cream, printed on ceruty pashmina and silky satin squares. The leaves are scaled so that a full motif shows on the fold above the forehead, and the border repeats on all four sides so any corner can face front.",
		feature:
			"Every print is matched to a plain plisket pashmina and an instant jersey bergo in the same teal, so you can wear the motif on one day and the solid on the next without buying a new inner.",
		palette: [
			{ name: "Pucuk teal", hex: "#1e4d4a" },
			{ name: "Daun sage", hex: "#8fa58e" },
			{ name: "Kabut cream", hex: "#efe6d4" },
			{ name: "Tanah brown", hex: "#6b4a33" },
		],
		photos: [
			{ src: "pashmina-kebunteh", alt: "A woman wrapped in the Kebun Teh printed pashmina in teal with copper leaf curls", position: "50% 30%" },
			{ src: "satin-malam", alt: "The Kebun Malam satin square worn with sunglasses, dark ground with red and white blossoms", position: "50% 25%" },
			{ src: "pashmina-sage", alt: "Side profile in the Daun Muda plisket pashmina in sage", position: "40% 40%" },
			{ src: "bergo-cream", alt: "A smiling woman in the Embun jersey bergo in cream", position: "50% 30%" },
		],
		story: {
			title: "A tea garden on a square of voal",
			dek: "How a dawn walk through Pangalengan became twelve leaf drawings, three colourways and one very long border.",
			designer: {
				name: "Nadia Rahmawati",
				role: "Founder and lead designer",
				quote: "I wanted the leaves to look wet. The trick was leaving the paper showing through, so the cream does the work of the light.",
			},
			paragraphs: [
				"Kebun Teh started on a six o'clock walk through the tea rows at Pangalengan, ninety minutes south of the studio. Nadia filled a sketchbook with pucuk, the two leaves and a bud that pickers take, and with the fern curls that grow where the rows meet the forest.",
				"Back in Cihapit, the drawings were inked with a brush on cotton paper, scanned and cleaned so the dry-brush edges survive the print. The leaf scale was tested on a folded square on our own heads: too big and the motif disappears under the chin, too small and it reads as noise on a phone screen during a live.",
				"The collection is printed digitally in small runs on ceruty pashmina and satin, with a reactive ink that keeps the teal deep after many washes. Each colourway is limited to 300 pieces, and when a colourway sells out we do not reprint it.",
			],
			motifs: [
				{ name: "Pucuk", meaning: "Two leaves and a bud, the part of the tea plant that is picked by hand. Drawn at the size of a real shoot." },
				{ name: "Pakis", meaning: "The fern curl from the forest edge, used as a rolling border that repeats on all four sides." },
				{ name: "Kabut", meaning: "Soft cream bands that cross the print like morning mist and keep the busy leaves from feeling heavy." },
				{ name: "Sulur", meaning: "A copper tendril taken from the old estate fences, used on the darker Sulur colourway." },
			],
			process: [
				{ title: "Field sketch", text: "Pencil and watercolour studies drawn on site over three mornings in October." },
				{ title: "Brush ink", text: "Final lines inked with a size 4 brush on cotton paper, then scanned at 1200 dpi." },
				{ title: "Fold test", text: "Each repeat is printed on paper, folded into a square and pinned on, to check what shows above the forehead." },
				{ title: "Small run", text: "Printed in Bandung in runs of 300 per colourway, hemmed by hand with a baby roll edge." },
			],
		},
	},
	{
		slug: "melati-senja",
		name: "Melati Senja",
		season: "November 2026",
		launch: "2026-11-07",
		subtitle: "Jasmine and hibiscus at dusk",
		intro: "Jasmine strung for weddings, hibiscus over the garden wall and the pink of a Bandung sky at half past five.",
		overview:
			"Melati Senja is our softest collection: dusty rose, blush and cream voal squares with jasmine, hibiscus and frangipani drawn in loose gouache. The voal is a fine 80s weave that holds a crisp front fold without pins and stays cool through a full day.",
		feature:
			"Four printed voal squares share one border so they mix with the matching ceruty pashmina in dusty rose. Every square is laser cut and finished with a fine stitched edge that never frays in the wash.",
		palette: [
			{ name: "Senja rose", hex: "#c98b8b" },
			{ name: "Blush", hex: "#ecc9c3" },
			{ name: "Melati cream", hex: "#f4ecdf" },
			{ name: "Kembang red", hex: "#b1453b" },
		],
		photos: [
			{ src: "voal-rose", alt: "A woman in the Melati Senja printed voal square in rose with a paisley jasmine border", position: "50% 30%" },
			{ src: "story-melati", alt: "Two women in long jasmine-printed hijabs posing in a pale studio", position: "50% 30%" },
			{ src: "voal-blush", alt: "The blush colourway of Melati Senja lifted by the wind on a hillside", position: "40% 40%" },
			{ src: "voal-kembang", alt: "The Kembang Sepatu printed voal square in cream with red and orange hibiscus", position: "50% 30%" },
		],
		story: {
			title: "Strings of jasmine, one gouache at a time",
			dek: "The Melati Senja motifs began as wedding flowers in a borrowed kitchen and ended as four squares that share one border.",
			designer: {
				name: "Fikri Ardiansyah",
				role: "Print designer",
				quote: "Jasmine is white, but you cannot print white on cream. So every melati in this collection is drawn with its shadow, in rose.",
			},
			paragraphs: [
				"In August our print designer Fikri spent a week drawing at his cousin's wedding preparations in Sumedang, where strings of melati were threaded in the kitchen every night. The loose, quick gouache studies from that week are the base of the whole collection.",
				"Hibiscus, kembang sepatu, came later, from the garden walls along Jalan Riau. Its strong red needed a calmer partner, so the collection is built around a dusty rose ground that sits well with warm and cool skin tones and photographs true on a phone.",
				"All four printed squares share the same jasmine border. That means a rose square and a blush square can be pinned together in a double layer for a fuller look, and the edges still line up.",
			],
			motifs: [
				{ name: "Melati ronce", meaning: "Strings of jasmine buds as they are threaded for a bride. Drawn as a chain that runs along the border." },
				{ name: "Kembang sepatu", meaning: "Hibiscus from Bandung garden walls, painted large and open on the cream colourway." },
				{ name: "Kamboja", meaning: "Frangipani, five petals each, scattered on the blush ground like flowers on a path." },
				{ name: "Taman sari", meaning: "A dense garden repeat in magenta and gold that borrows its rhythm from old palace gardens." },
			],
			process: [
				{ title: "Gouache studies", text: "Forty loose studies painted in one week, of which nine made the final repeat." },
				{ title: "Colour proofing", text: "Rose and blush grounds proofed on four voal weights and photographed under ring lights, as they would be seen on a live." },
				{ title: "Shared border", text: "One jasmine border drawn to the exact 115 cm edge so every square in the collection aligns." },
				{ title: "Laser cut", text: "Squares cut with a laser and finished with a fine stitched edge, so the print runs right to the hem." },
			],
		},
	},
	{
		slug: "braga-tegel",
		name: "Braga Tegel",
		season: "October 2026",
		launch: "2026-10-03",
		subtitle: "Art deco tiles from old Bandung",
		intro: "Floor tiles from the 1930s shophouses of Braga, marble stair treads and the painted glass above old doorways.",
		overview:
			"Braga Tegel turns the geometry of Bandung's art deco streets into printed voal and satin. The patterns are bold but regular, which makes them forgiving to fold: whichever way the square falls, the front reads as a clean repeat.",
		feature:
			"The marble colourway is printed in grey ink on an off-white voal, our most requested print from buyers in Riyadh and Doha, and the tile colourway uses seven colours, the most we have ever put on one square.",
		palette: [
			{ name: "Tegel terracotta", hex: "#b4532f" },
			{ name: "Marmer grey", hex: "#8c8a86" },
			{ name: "Kaca teal", hex: "#2d6b66" },
			{ name: "Ink", hex: "#1d1f1e" },
		],
		photos: [
			{ src: "voal-tegel", alt: "The Braga Tegel printed voal in a seven-colour geometric tile pattern, worn long over the shoulders", position: "50% 25%" },
			{ src: "voal-marmer", alt: "The Braga Marmer printed voal square, grey marble veins on off-white", position: "50% 25%" },
			{ src: "satin-warna", alt: "Close up of the Braga Warna satin square knotted at the chest, bright tile colours", position: "50% 50%" },
			{ src: "story-plisse", alt: "Two women seated in a pale studio, one in a crinkle pashmina in dusty pink, one in a violet marble print", position: "50% 35%" },
		],
		story: {
			title: "Reading the floor of Jalan Braga",
			dek: "We spent two Sundays with our eyes on the ground. This is what the tiles, the stairs and the doorway glass gave us.",
			designer: {
				name: "Nadia Rahmawati",
				role: "Founder and lead designer",
				quote: "Every shophouse on Braga has a different floor. We photographed eighty of them and drew the seven that would survive being folded.",
			},
			paragraphs: [
				"The idea came from customers. Our export buyers in Riyadh kept asking for something more graphic than florals, something that would sit with a black abaya. Bandung already had the answer underfoot: the cement tiles of the 1930s shophouses on Jalan Braga.",
				"Over two Sunday mornings the team photographed tile floors, marble stair treads and the coloured glass above doorways. The tile patterns were redrawn on a grid so they repeat perfectly at the 115 cm square size, and the colours were reduced from photographs to seven flat inks.",
				"Geometric prints are honest about bad folding, so we pattern-tested the squares on staff and on four of our live hosts. The final repeat is scaled so the centre medallion sits at the forehead in the most common front fold.",
			],
			motifs: [
				{ name: "Tegel kunci", meaning: "A key-pattern cement tile from a shophouse near the old post office, the base of the seven-colour print." },
				{ name: "Marmer", meaning: "Veins from the marble stair treads of a 1930s bank building, printed in two greys on off-white." },
				{ name: "Kaca patri", meaning: "Fan shapes from the painted glass above doorways, used on the satin square in bright teal and gold." },
				{ name: "Lorong", meaning: "Long stripes taken from the shadows of the arcade columns, used as the border." },
			],
			process: [
				{ title: "Street survey", text: "Eighty floors photographed on two Sunday mornings, with permission from shop owners." },
				{ title: "Grid redraw", text: "Seven tiles redrawn on a 23 cm grid so five repeats fit a 115 cm square exactly." },
				{ title: "Ink reduction", text: "Colours reduced to seven flat inks, matched to the original tiles under daylight." },
				{ title: "Fold test", text: "Pattern-tested on staff and live hosts so the medallion lands at the forehead." },
			],
		},
	},
];

export function collectionBySlug(slug: string): Collection | undefined {
	return COLLECTIONS.find((collection) => collection.slug === slug);
}
