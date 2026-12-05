/** Lookbook stories with shoppable hotspots; x and y are percentages of the photo. */
export interface Hotspot {
	product: string;
	x: number;
	y: number;
}

export interface Look {
	id: string;
	number: string;
	title: string;
	place: string;
	text: string;
	image: string;
	alt: string;
	position: string;
	ratio: "4/5" | "3/4" | "2/3";
	hotspots: Hotspot[];
}

export const LOOKBOOK_INTRO = {
	season: "Tide and Bark, Autumn 2026",
	title: "Tide and Bark",
	text: "Shot across Jakarta's old town and a garden in Bogor over three humid mornings in October 2026, Tide and Bark pairs the deep water of natural indigo with the warm bark of soga. Tap the dots to shop each look.",
};

export const LOOKS: Look[] = [
	{
		id: "look-1",
		number: "01",
		title: "The pool at seven",
		place: "Bogor",
		text: "Laras in eleven-dip indigo, worn with nothing but sandals. A dress for meetings that turn into dinners.",
		image: "laras-4",
		alt: "Model in the indigo Laras Kawung Midi Dress in a garden in Bogor",
		position: "50% 30%",
		ratio: "4/5",
		hotspots: [{ product: "laras-kawung-midi-dress", x: 46, y: 62 }],
	},
	{
		id: "look-2",
		number: "02",
		title: "Night at the gate",
		place: "Kota Tua, Jakarta",
		text: "Black velvet and freehand parang. The Malam kebaya over a Parang Rusak kain panjang, for the wedding you have been waiting for.",
		image: "parang-kain-1",
		alt: "Model in a black kebaya and a parang kain panjang standing at a carved wooden door",
		position: "50% 35%",
		ratio: "2/3",
		hotspots: [
			{ product: "malam-velvet-kebaya", x: 52, y: 34 },
			{ product: "parang-kain-panjang", x: 45, y: 72 },
		],
	},
	{
		id: "look-3",
		number: "03",
		title: "Clouds over Fatahillah",
		place: "Kota Tua, Jakarta",
		text: "Secang red clouds and a tied shoulder. The Mega column dress moves like the north coast wind it was named for.",
		image: "mega-2",
		alt: "Model in the red Mega Secang Column Dress leaning against a window grille",
		position: "50% 25%",
		ratio: "4/5",
		hotspots: [{ product: "mega-secang-column-dress", x: 44, y: 58 }],
	},
	{
		id: "look-4",
		number: "04",
		title: "Morning light",
		place: "Senopati, Jakarta",
		text: "Ombak waves on a kimono over a plain white tee: the easiest way to wear batik on a Tuesday.",
		image: "ombak-kimono-1",
		alt: "Model in the Ombak Indigo Kimono in a sunlit doorway",
		position: "55% 30%",
		ratio: "3/4",
		hotspots: [{ product: "ombak-indigo-kimono", x: 66, y: 52 }],
	},
	{
		id: "look-5",
		number: "05",
		title: "Friday in the city",
		place: "Menteng, Jakarta",
		text: "Kawung sleeves on a cotton bomber, worn with denim. Office in the morning, coffee at Cikini after.",
		image: "kawung-bomber-1",
		alt: "Two young men in batik bomber jackets in a Jakarta street",
		position: "40% 40%",
		ratio: "4/5",
		hotspots: [
			{ product: "kawung-panel-bomber", x: 22, y: 42 },
		],
	},
	{
		id: "look-6",
		number: "06",
		title: "The long evening",
		place: "Senayan, Jakarta",
		text: "Six weeks of hand drawing in one skirt. Sekar Soga under black lace for the most formal nights of the year.",
		image: "sekar-1",
		alt: "Model in the Sekar Soga Evening Gown on a rain-wet terrace at night",
		position: "50% 25%",
		ratio: "2/3",
		hotspots: [{ product: "sekar-soga-evening-gown", x: 50, y: 66 }],
	},
];
