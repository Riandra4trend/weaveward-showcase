/** The editorial collection stories on the home page, the Newborn page and llms-full.txt. */

export interface Story {
	id: string;
	number: string;
	layout: "feature" | "pair";
	/** The big serif name, split into the lines it is set in. */
	title: string[];
	subtitle: string;
	product: string;
	overview: string;
	feature: string;
	photos: { src: string; alt: string; position: string }[];
	picks: string[];
}

export const STORIES: Story[] = [
	{
		id: "embun",
		number: "No. 01",
		layout: "feature",
		title: ["Embun"],
		subtitle: "Bamboo stretch swaddle",
		product: "embun-bamboo-stretch-swaddle",
		overview:
			"The first weeks are a blur of feeds and naps, and a newborn sleeps best held close. Embun is a bamboo jersey wrap with a gentle four-way stretch that hugs like arms rather than squeezing, cool enough for a Jakarta bedroom without air conditioning. Rp 99.000, in milk, sage or cocoa.",
		feature:
			"No knots, no velcro, no folding diagram: tuck one side, wrap the other, and the stretch holds it in place. One size from birth to about 4 months, then it lives on as a nursing cover and a photo wrap.",
		photos: [
			{ src: "sw-cream", alt: "Sleeping newborn wrapped in a milk white bamboo stretch swaddle", position: "50% 28%" },
			{ src: "sw-sage", alt: "Newborn in a sage swaddle lying on a soft rug among green leaves", position: "50% 40%" },
		],
		picks: ["embun-bamboo-stretch-swaddle", "awan-bamboo-muslin-swaddle", "kapas-zip-swaddle-pod"],
	},
	{
		id: "kelinci",
		number: "No. 02",
		layout: "pair",
		title: ["Kelinci", "Bamboo", "Pajama"],
		subtitle: "Bamboo pajama set",
		product: "kelinci-bamboo-pajama-set",
		overview:
			"A sleepy bunny face on the chest and two soft ears that fold down from the neckline: the Kelinci set is the one children choose for themselves. Silky bamboo jersey stays cool on hot nights and warm under a blanket, and the trousers carry a scatter of tiny carrots. Rp 159.000, sizes 2 to 5 years, in sky blue or sage.",
		feature: "Covered elastic waist, no drawstrings, and a relaxed fit through the body that leaves room to grow.",
		photos: [
			{ src: "pj-bunny-blue", alt: "Toddler in a sky blue bamboo pajama set with a bunny face and ears", position: "50% 25%" },
			{ src: "pj-bunny-sage", alt: "Toddler in the sage version of the bunny pajama set, arm outstretched", position: "50% 25%" },
		],
		picks: ["kelinci-bamboo-pajama-set", "gajah-biru-pajama-set", "kebun-binatang-long-pajama-set"],
	},
	{
		id: "pasir",
		number: "No. 03",
		layout: "feature",
		title: ["Pasir"],
		subtitle: "Linen blend jumpsuit",
		product: "pasir-linen-blend-jumpsuit",
		overview:
			"For toddlers who climb everything in sight: a utility jumpsuit in a washed linen and cotton blend that feels lived-in from the first wear. Camp collar, button front to the waist and deep pockets for stones, leaves and the occasional snail. Rp 169.000, sizes 18 months to 5 years.",
		feature:
			"The relaxed legs roll up for puddles and the beach, and the linen blend dries fast after a hand wash in a hotel sink. Pairs with every top in the toddler set range.",
		photos: [
			{ src: "jp-sand-2", alt: "Laughing girl jumping in a sand utility jumpsuit against a cream wall", position: "50% 30%" },
			{ src: "jp-sand", alt: "Toddler standing on a quiet street in the sand linen jumpsuit", position: "50% 35%" },
		],
		picks: ["pasir-linen-blend-jumpsuit", "lumut-corduroy-overall", "langit-chambray-jumper"],
	},
	{
		id: "rajut",
		number: "No. 04",
		layout: "pair",
		title: ["Kayu", "Cable", "Knit"],
		subtitle: "With Sore Rajut, Yogyakarta",
		product: "kayu-cable-knit-sweater-set",
		overview:
			"From our knit capsule with Sore Rajut, a workshop of eleven knitters in Kotagede: a roll-neck cable sweater in fine milk cotton, with caramel knit trousers that button onto braces. Light enough for the tropics, made for highland weekends and family photos. Rp 189.000, sizes 6 months to 2 years.",
		feature: "Knitted panel by panel and linked by hand at the shoulders, so every seam lies flat against soft skin.",
		photos: [
			{ src: "st-knit", alt: "Baby sitting by pumpkins in a milk cable knit sweater and caramel knit trousers", position: "50% 30%" },
			{ src: "rp-knit", alt: "Baby with a pacifier in a milk white knit overall romper", position: "50% 40%" },
		],
		picks: ["kayu-cable-knit-sweater-set", "mentega-fluffy-knit-jumper-set", "rajut-knit-overall-romper"],
	},
];

/** The four-panel photo strip under the home intro. */
export const STRIP = [
	{ src: "pj-banana", alt: "Toddler in a banana print pajama set with butter yellow cuffs", position: "50% 25%" },
	{ src: "st-butter", alt: "Laughing baby in a fluffy butter yellow knit jumper", position: "50% 30%" },
	{ src: "rp-pineapple", alt: "Toddler taking a step on the grass in a pineapple print romper", position: "50% 30%" },
	{ src: "jp-chambray", alt: "Toddler by a pool in a sleeveless sky blue chambray jumpsuit", position: "50% 35%" },
];
