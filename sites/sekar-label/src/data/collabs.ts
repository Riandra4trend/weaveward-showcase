/** Collaboration capsules shown on /collaboration/. Every partner is fictional. */

export interface Collab {
	slug: string;
	partner: string;
	title: string;
	city: string;
	status: "Available" | "Sold out" | "Coming soon";
	date: string;
	summary: string;
	paragraphs: string[];
	/** Product slugs from the catalogue that belong to the capsule. */
	products: string[];
	photo: { src: string; alt: string; position?: string };
}

export const COLLABS: Collab[] = [
	{
		slug: "rumah-zaitun",
		partner: "Rumah Zaitun",
		title: "Marmer for Doha",
		city: "Doha, Qatar",
		status: "Available",
		date: "October 2026",
		summary: "A modest-fashion boutique in Doha asked for a print calm enough to wear with a black abaya. The answer was our Braga Marmer voal.",
		paragraphs: [
			"Rumah Zaitun has stocked Sekar Label squares since 2024 and was the first of our buyers in Qatar. When the Braga Tegel collection was in development, their team sent photographs of what their customers wore to work and asked for something graphic, light and quiet.",
			"Together we narrowed the marble drawing to two greys on an off-white voal and tested it in Doha's light. Braga Marmer is now our most reordered print in the Gulf, and the same square is sold here in Indonesia at the same price.",
		],
		products: ["braga-marmer-printed-voal-square", "braga-tegel-printed-voal-square"],
		photo: { src: "voal-marmer", alt: "The Braga Marmer printed voal square held at the chin, grey marble veins on off-white", position: "50% 25%" },
	},
	{
		slug: "sanggar-cigadung",
		partner: "Sanggar Jahit Cigadung",
		title: "Sewn for Sekar Kecil",
		city: "Bandung",
		status: "Available",
		date: "November 2026",
		summary: "A neighbourhood sewing group of twelve mothers in Cigadung hems and finishes every piece in our girls' line, paid per piece at a fair, published rate.",
		paragraphs: [
			"When we started Sekar Kecil we wanted it sewn by people who dress daughters every morning. Sanggar Jahit Cigadung is a group of twelve mothers who sew from home in the hills of north Bandung, five minutes from our studio.",
			"They hem, attach the jersey caps and sew the embroidered panels for the whole girls' line. We pay per piece at a rate we publish to our customers, and the group sets its own hours around school pick-up.",
		],
		products: ["sekar-kecil-jersey-bergo", "sekar-kecil-embroidered-bergo", "sekar-kecil-two-tone-bergo"],
		photo: { src: "kecil-lilac", alt: "A young girl in the Sekar Kecil jersey bergo in lilac, standing in a doorway", position: "50% 30%" },
	},
	{
		slug: "alya-pramesti",
		partner: "Alya Pramesti",
		title: "Hujan Desember",
		city: "Bandung",
		status: "Coming soon",
		date: "Live drop on 9 January 2027",
		summary: "A Bandung watercolour illustrator paints the December rain on Jalan Dago in two voal squares and one satin, dropping on our live in January.",
		paragraphs: [
			"Alya Pramesti paints the city in the rainy season: umbrellas on Jalan Dago, wet angsana leaves and the reflections of shop lights in puddles. For her first textile project she has painted three repeats for Sekar Label.",
			"The capsule will drop on the 20.00 WIB live on Saturday 9 January 2027, in a run of 200 per design. Leave your email below to get a reminder an hour before the live starts.",
		],
		products: [],
		photo: { src: "studio-paint", alt: "An illustrator painting a motif by hand onto fabric at a desk in a bright studio", position: "50% 40%" },
	},
];
