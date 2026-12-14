/** The Kurasi Edit: trend reports written by the buying team. Every person is fictional. */
export interface Article {
	slug: string;
	title: string;
	dek: string;
	category: string;
	date: string;
	author: string;
	authorRole: string;
	readMinutes: number;
	cover: string;
	coverAlt: string;
	coverPosition?: string;
	sections: { heading: string; paragraphs: string[] }[];
	/** Product slugs the article mentions, shown as a rail. */
	products: string[];
}

export const ARTICLES: Article[] = [
	{
		slug: "trend-report-structured-totes-2027",
		title: "Trend report: the structured tote is back for 2027",
		dek: "After three years of slouchy shoulder bags, buyers in Jakarta are asking for totes that stand up on their own. Here is what we are stocking and why.",
		category: "Trend report",
		date: "2026-12-08",
		author: "Kartika Larasati",
		authorRole: "Head buyer, bags",
		readMinutes: 5,
		cover: "structured",
		coverAlt: "A sage green structured tote in front of a blush tote on a white ground",
		coverPosition: "50% 45%",
		sections: [
			{
				heading: "What we are seeing",
				paragraphs: [
					"Our bag searches tell a clear story. Since August, searches for tote have grown faster than any other bag word on Kurasi, and the filters people add are laptop sleeve and zip top. Women who returned to the office four or five days a week want one bag that carries a laptop, a prayer set and lunch without collapsing on the floor of the MRT.",
					"Labels noticed first. Saka in Surabaya tests every new pattern with a weighted load for a week. Kelir in Yogyakarta added padded sleeves to its whole tote range this year. Danu in Garut cut a croc-embossed tote with a 24 cm handle drop so it sits on the shoulder over a blazer.",
				],
			},
			{
				heading: "How to choose one",
				paragraphs: [
					"Start with the handle drop. Anything from 23 to 27 cm sits on the shoulder over a hijab or jacket; under 20 cm is a hand-carry bag. Then check the depth: 12 to 14 cm takes a laptop and a lunch box side by side.",
					"Leather or vegan leather is a question of weight and care. Garut cowhide is heavier but softens and darkens with years of use. Kelir's water-based vegan leather is about 30% lighter and wipes clean after a rainy ride.",
				],
			},
			{
				heading: "Colours for next year",
				paragraphs: [
					"Sage, sky blue and slate grey are the colours our members wish-listed most in November. They sit between the safe black and the brights of last Lebaran, and they work with navy, cream and batik.",
				],
			},
		],
		products: ["ratri-structured-tote", "langit-structured-tote", "garut-croc-embossed-tote", "saka-croc-tote", "kebun-canvas-tote"],
	},
	{
		slug: "choosing-a-heel-height-you-can-wear-all-day",
		title: "Choosing a heel height you can wear all day",
		dek: "Block, stiletto or wedge, 7 cm or 9 cm: the Bogor makers behind Laksmi and Salaka explain what actually makes a heel comfortable.",
		category: "Fit guide",
		date: "2026-11-24",
		author: "Dimas Aryaguna",
		authorRole: "Buyer, footwear",
		readMinutes: 6,
		cover: "wedge-espadrille",
		coverAlt: "Black and tan suede wedge sandals with jute rope soles on a wooden floor",
		coverPosition: "50% 60%",
		sections: [
			{
				heading: "Height is not the whole story",
				paragraphs: [
					"We spent two days in Ciomas and Ciapus, the Bogor districts where Laksmi and Salaka are made, and every maker said the same thing: the angle of the foot matters more than the number on the box. A 9 cm wedge with a 3 cm front platform tilts your foot like a 6 cm heel.",
					"That is why Salaka builds every wedge on an EVA core with an arch moulded into the footbed. Your weight spreads across the whole sole instead of landing on the ball of the foot.",
				],
			},
			{
				heading: "Block heels for commuting",
				paragraphs: [
					"If your day includes escalators, stairs and a standing ride on the KRL, choose a block heel at 7 cm or lower. Laksmi's block mule has a non-slip rubber outsole and a latex layer under the footbed, and it is the most reviewed shoe on Kurasi.",
				],
			},
			{
				heading: "Getting the size right",
				paragraphs: [
					"Measure your foot in the evening, when it is at its largest, from heel to the longest toe. Our size guide converts foot length to EU sizes for every label. Between sizes, take the larger in wedges and the smaller in slides.",
					"Size exchanges on shoes are free within 14 days, so if the first pair is not right, we collect it and send the next size at no cost.",
				],
			},
		],
		products: ["laksmi-block-mule", "salaka-buckle-wedge", "tali-jute-espadrille-wedge", "silang-cross-strap-heel", "rose-platform-wedge"],
	},
	{
		slug: "mukena-guide-fabrics-for-home-and-travel",
		title: "Mukena guide: fabrics for home and for travel",
		dek: "Rayon, cotton or parachute silk? How to choose a mukena for tarawih at the mosque and one that folds into your work bag, ahead of Ramadan 2027.",
		category: "Ramadan edit",
		date: "2026-11-10",
		author: "Siti Mardiyah",
		authorRole: "Buyer, modest wear",
		readMinutes: 4,
		cover: "mukena-floral",
		coverAlt: "A woman in a blue floral printed travel mukena by a white arch",
		coverPosition: "50% 25%",
		sections: [
			{
				heading: "For home and the mosque",
				paragraphs: [
					"For long prayers in a warm, crowded mosque, choose a breathable, opaque weave. Lirih's Melati mukena is cut from premium rayon that feels cool against the skin, with bordir lace stitched in Tasikmalaya on the hood, sleeves and hem.",
					"Look at the face opening too. An elastic opening with a chin snap keeps the hood in place through sujud without pins.",
				],
			},
			{
				heading: "For travel and the office",
				paragraphs: [
					"Parachute silk is a light polyester that dries in an hour and folds small. The Cempaka travel mukena folds to 22 by 16 cm inside its pouch, about the size of a paperback.",
				],
			},
			{
				heading: "Ordering for Ramadan",
				paragraphs: [
					"Ramadan 2027 is expected to begin in the second week of February. Lirih's lace batch of 400 sets is on pre-order now with an estimated ship date of 18 to 22 January 2027, leaving time for gifting before the fasting month.",
				],
			},
		],
		products: ["mukena-melati-lace", "mukena-travel-cempaka", "mukena-jambu-print", "anyelir-quilted-tote", "voile-pashmina"],
	},
	{
		slug: "how-we-choose-a-label",
		title: "How we choose a label for Kurasi",
		dek: "Nine labels made the cut this year out of more than 140 that applied. The five things our buyers check before anything is listed.",
		category: "Inside Kurasi",
		date: "2026-10-20",
		author: "Kartika Larasati",
		authorRole: "Head buyer, bags",
		readMinutes: 4,
		cover: "hero-group",
		coverAlt: "A woman in black sitting with a row of colourful leather bags in front of her",
		coverPosition: "50% 75%",
		sections: [
			{
				heading: "We visit first",
				paragraphs: [
					"No label goes live on Kurasi before a buyer has stood in its workshop. We look at who makes the pieces, how they are paid and how much a workshop can make in a month, so a pre-order date is a promise we can keep.",
				],
			},
			{
				heading: "Five checks",
				paragraphs: [
					"We wear or carry samples for two weeks. We check stitching, edges and hardware against our own standard. We ask for the material source. We compare prices against what the label charges elsewhere, because Kurasi prices should never be higher. And we ask for a returns contact at the workshop, so exchanges take days, not weeks.",
				],
			},
		],
		products: ["saka-camera-crossbody", "danu-barrel-bag", "lipit-pleated-hobo", "senja-silk-square"],
	},
];

export const articleBySlug = (slug: string) => ARTICLES.find((article) => article.slug === slug);

export const articleMarkdown = (article: Article) =>
	`${article.dek}\n\n${article.sections.map((s) => `### ${s.heading}\n\n${s.paragraphs.join("\n\n")}`).join("\n\n")}`;

const ARTICLE_DATE = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" });

export const formatArticleDate = (iso: string) => ARTICLE_DATE.format(new Date(`${iso}T00:00:00+07:00`));
