/** Raya Journal: styling and buying guides. Authors and stories are fictional. */
export interface Article {
	slug: string;
	title: string;
	dek: string;
	author: string;
	authorRole: string;
	date: string;
	readMinutes: number;
	image: string;
	imageAlt: string;
	imagePosition?: string;
	sections: { heading: string; paragraphs: string[] }[];
	products: string[];
}

export const ARTICLES: Article[] = [
	{
		slug: "one-pashmina-five-ways",
		title: "One pashmina, five ways to wear it this Ramadan",
		dek: "From tarawih to bukber to Lebaran visits: how our stylist gets a month of looks from a single ceruty pashmina and two pins.",
		author: "Rara Widyastuti",
		authorRole: "Stylist, Raya Journal",
		date: "2026-12-08",
		readMinutes: 6,
		image: "editorial-duo",
		imageAlt: "Two smiling women in black hijab and denim and gingham tops in a studio with paper flowers",
		imagePosition: "50% 35%",
		sections: [
			{
				heading: "Start with the right fabric",
				paragraphs: [
					"A pashmina that slips will undo every style below by lunchtime. Ceruty babydoll has a fine grain that grips an inner cap, so one pin at the side is usually enough. Jersey is the alternative if you prefer no pins at all; it stretches into place and stays there.",
					"Choose a width of at least 70 cm. Anything narrower will not cover the chest after a wrap, and you will end up pinning the front to your top.",
				],
			},
			{
				heading: "Tarawih: the simple drape",
				paragraphs: [
					"Pin under the chin, bring the long side over the opposite shoulder and let it fall. It takes ten seconds, stays put through rakaat after rakaat and does not press on the ears. Dark colours such as navy or black hide the creases from sujud.",
				],
			},
			{
				heading: "Bukber and Lebaran: the layered front",
				paragraphs: [
					"For a dressier look, wrap the long side once around the head, then pin the end at the shoulder so two soft layers fall over the chest. A pleated pashmina gives the same effect with less effort, because the texture does the work.",
					"Match the pashmina to the darkest colour in your gamis, not the lightest. A plum pashmina over a lilac gamis looks deliberate; the reverse tends to look washed out in photos.",
				],
			},
			{
				heading: "Buying for the family",
				paragraphs: [
					"If you are buying for sisters, cousins or a pengajian group, remember that grosir tiers count the whole product, colours mixed. Six Ayu pashmina in six different colours already reach the grosir price, and twenty reach the kodi price.",
				],
			},
		],
		products: ["ayu-pashmina-ceruty-babydoll", "dahlia-pashmina-plisket", "nuri-pashmina-kaos-rayon", "zahra-gamis-payet-lilac"],
	},
	{
		slug: "your-first-kodi",
		title: "Your first kodi: a reseller's guide to grosir on Busana Raya",
		dek: "What a kodi is, which items sell fastest at a market stall, and how to mix colours without being left with twenty in the wrong shade.",
		author: "Darsini Wulandari",
		authorRole: "Owner, Griya Hijab Masaran",
		date: "2026-11-20",
		readMinutes: 7,
		image: "grosir-stack",
		imageAlt: "Neat stacks of folded patterned scarves in warm colours on a shop table",
		imagePosition: "50% 50%",
		sections: [
			{
				heading: "Lusin, kodi and why they matter",
				paragraphs: [
					"In the textile trade, a lusin is 12 pieces and a kodi is 20. Hijab and pashmina on Busana Raya usually have a grosir tier at 6 pieces and a second at 1 kodi; gamis, mukena and koko use 6 pieces and 1 lusin, because the pieces cost more.",
					"The tier is reached by the total quantity of one product. Ten Laras squares in mint and ten in mocca are one kodi of Laras, and the bag charges the kodi price on all twenty.",
				],
			},
			{
				heading: "Which colours to buy",
				paragraphs: [
					"For a first order, split a kodi across four or five colours. In our sales data, black, mocca and navy are steady sellers all year; soft colours such as dusty pink, mint and lilac sell faster before Lebaran and graduation season.",
					"Keep one or two pieces of each colour for photos. Customers who buy through WhatsApp want to see the colour on a person in daylight, not a flat lay under a lamp.",
				],
			},
			{
				heading: "Shipping a kodi",
				paragraphs: [
					"Twenty voal squares weigh about two kilograms with packaging, so shipping to Solo Raya costs Rp 16.000 with JNE REG and to Jakarta Rp 30.000. The bag shows the weight and the checkout shows every courier's price before you pay.",
				],
			},
		],
		products: ["laras-segi-empat-voal-polos", "sekar-segi-empat-paris-jadul", "kembang-kopi-segi-empat-voal-motif", "rania-rok-plisket-toska"],
	},
	{
		slug: "choosing-a-mukena",
		title: "Choosing a mukena that lasts: katun jepang, rayon or silk-feel",
		dek: "Ibu Euis of Mukena Sekar Melati explains the three fabrics, how lace should be finished, and which mukena to give as a gift.",
		author: "Euis Komalasari",
		authorRole: "Owner, Mukena Sekar Melati",
		date: "2026-10-30",
		readMinutes: 5,
		image: "mukena-renda-detail",
		imageAlt: "Close view of the embroidered lace border on a white mukena",
		imagePosition: "50% 50%",
		sections: [
			{
				heading: "Katun jepang for every day",
				paragraphs: [
					"Katun jepang is a fine, tightly woven cotton. It is cool, opaque and gets softer with washing, which makes it the best choice for the mukena you pray in five times a day. Prints hold well, so it is also where you will find the most colour.",
				],
			},
			{
				heading: "Rayon for drape, silk-feel for gifts",
				paragraphs: [
					"Rayon drapes more softly and feels cooler on the skin, but it creases more and should be washed gently. Silk-feel rayon has a soft sheen and is the fabric most people choose for seserahan and gifts, usually with a lace border.",
				],
			},
			{
				heading: "How to check the lace",
				paragraphs: [
					"Turn the border over. Good lace is stitched onto the fabric along its full edge with no loose threads behind, so it will not catch on rings or pull in the wash. On our Al Hikmah mukena every edge is finished by hand after the machine embroidery.",
				],
			},
		],
		products: ["mukena-renda-putih-al-hikmah", "mukena-katun-jepang-sekar", "mukena-kanaya-rayon-lilac", "mukena-travel-rayon-merah-bunga"],
	},
];

export function articleMarkdown(article: Article): string {
	return article.sections.map((section) => `## ${section.heading}\n\n${section.paragraphs.join("\n\n")}`).join("\n\n");
}
