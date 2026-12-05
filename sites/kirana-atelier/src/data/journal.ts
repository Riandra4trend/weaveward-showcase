/** Journal articles. Authors and anecdotes are fictional; the craft facts are general batik knowledge. */

export type Block =
	| { type: "p"; text: string }
	| { type: "h2"; text: string }
	| { type: "ul"; items: string[] }
	| { type: "ol"; items: string[] }
	| { type: "quote"; text: string; cite: string };

export interface Article {
	slug: string;
	title: string;
	dek: string;
	category: string;
	author: string;
	authorRole: string;
	date: string;
	readMinutes: number;
	image: string;
	imageAlt: string;
	position: string;
	related: string[];
	body: Block[];
}

export const ARTICLES: Article[] = [
	{
		slug: "caring-for-hand-drawn-batik",
		title: "Caring for hand-drawn batik",
		dek: "Natural dyes are alive. Here is how we wash, dry, iron and store tulis batik so it outlasts you.",
		category: "Care",
		author: "Rina Hapsari",
		authorRole: "Head of finishing, Yogyakarta",
		date: "2026-11-18",
		readMinutes: 6,
		image: "journal-care",
		imageAlt: "Creased indigo cotton laid out on a worktable before finishing",
		position: "50% 50%",
		related: ["laras-kawung-midi-dress", "parang-kain-panjang", "telaga-indigo-silk-scarf"],
		body: [
			{ type: "p", text: "A piece of tulis batik has already been through a lot before it reaches you: weeks of waxing, repeated dips in the dye vat, boiling to lift the wax and long days drying in the shade. The cloth is tough. What needs care is the colour, because natural indigo and soga behave differently from the synthetic dyes most of our wardrobes are used to." },
			{ type: "h2", text: "Washing: cold, gentle, and not too often" },
			{ type: "p", text: "Wash natural-dyed batik by hand in cold water, inside out, with a mild detergent. In Java the traditional choice is lerak, the soap nut, which cleans without stripping the colour; a pH-neutral wool or silk detergent works too. Avoid anything labelled brightening or with optical whiteners, and never use bleach." },
			{ type: "ul", items: ["Soak for no more than ten minutes", "Swish, do not scrub; rub only the underarms and collar, gently", "Rinse until the water runs clear", "Press out water in a towel rather than wringing"] },
			{ type: "p", text: "The first two washes of an indigo piece may release a little blue. That is loose pigment on the surface, not the colour failing. Wash it alone for those first times. After that, an indigo shirt can join other darks in a cold hand wash." },
			{ type: "h2", text: "Drying: shade, always" },
			{ type: "p", text: "Sunlight is the fastest way to fade soga brown and to turn indigo grey. Dry batik inside out on a line or hanger in the shade, ideally with a breeze. A covered terrace is perfect; a hot balcony at noon is not." },
			{ type: "quote", text: "We dry every cloth under the eaves for three days before it is sewn. If the sun would hurt it at the workshop, it will hurt it at home too.", cite: "Rina Hapsari" },
			{ type: "h2", text: "Ironing and steaming" },
			{ type: "p", text: "Iron on the reverse at a medium setting while the cloth is still slightly damp. For velvet, lace or embroidered pieces, steam from the inside instead and never press the face. If a garment has a hand-drawn panel, place a cotton cloth between the iron and the batik; residual wax in fine lines can mark the soleplate." },
			{ type: "h2", text: "Storing a kain panjang" },
			{ type: "p", text: "A long cloth folded along the same lines for years will eventually weaken at the folds. Each time you put a kain away, fold it differently, or roll it around a cardboard tube. Store it in the cotton bag we send with every kain, away from light, with a few sachets of dried pandan or akar wangi to keep insects away. Avoid plastic: the cloth needs to breathe." },
			{ type: "ol", items: ["Air the cloth for an hour after wearing", "Fold or roll it on a new line", "Slip it into its cotton bag", "Keep it in a dark, dry cupboard"] },
			{ type: "h2", text: "When to bring it to us" },
			{ type: "p", text: "Stains from food, makeup or wax drips are best treated by someone who knows the dye. Bring the piece to either boutique within a week and our finishing team will treat it free of charge for the first year after purchase. We also re-dye faded indigo pieces at the Yogyakarta workshop; ask in store for a quote." },
		],
	},
	{
		slug: "reading-a-parang-motif",
		title: "Reading a parang motif",
		dek: "The diagonal waves of parang are among the most recognisable lines in Javanese batik. Here is how to read them.",
		category: "Motifs",
		author: "Ayu Kirana Larasati",
		authorRole: "Founder and creative director",
		date: "2026-10-27",
		readMinutes: 7,
		image: "barong-kain-1",
		imageAlt: "Folds of a soga brown parang barong cloth catching the light",
		position: "50% 50%",
		related: ["parang-kain-panjang", "sogan-beskap-jacket", "malam-velvet-kebaya"],
		body: [
			{ type: "p", text: "If you have seen one batik, you have probably seen parang: bold diagonal bands of interlocking S shapes running corner to corner across the cloth. It looks simple. It is anything but, and reading it well tells you a great deal about where a cloth came from and how it was made." },
			{ type: "h2", text: "The shape itself" },
			{ type: "p", text: "Each parang band is built from a repeated curved blade, the lidah api or tongue of fire, interlocking with the next. Between the bands runs a row of small lozenges called mlinjon, after the melinjo seed. The bands always run diagonally, and in the Yogyakarta tradition they run from top left to bottom right; in Surakarta, the other way. Look at a cloth on a hanger and you can often guess its city." },
			{ type: "h2", text: "Size matters" },
			{ type: "p", text: "Parang comes in many sizes, and the scale once carried rank. Parang Barong, the largest, with bands sometimes wider than a hand, was reserved for the sultan. Parang Rusak, the broken blade, is smaller and more agitated; Parang Klitik is finer still, and was considered suitable for princesses and for everyday wear. Today anyone can wear any of them, but many families still avoid Parang Rusak at weddings because of its restless energy." },
			{ type: "ul", items: ["Parang Barong: the largest bands, the grandest occasions", "Parang Rusak: medium, energetic, often in indigo and ivory", "Parang Klitik: fine and quiet, ideal for everyday wear", "Parang Kusuma: with small flowers worked into the band"] },
			{ type: "h2", text: "Tulis or cap?" },
			{ type: "p", text: "Look closely at where one band meets the next. In cap batik, stamped with a copper block, the repeat is mechanical and you can usually spot the join every 20 centimetres or so, sometimes with a tiny overlap or gap. In tulis, drawn freehand with a canting, the band wanders very slightly, the mlinjon dots vary in size, and the line thickens where the pembatik paused to refill her canting. Turn the cloth over: true tulis is usually drawn on both sides, so the back is almost as crisp as the front." },
			{ type: "quote", text: "I tell clients to look for the hesitations. A perfect line was made by a machine. A line that breathes was made by a person.", cite: "Ayu Kirana Larasati" },
			{ type: "h2", text: "What it means" },
			{ type: "p", text: "The most common reading of parang is the endless line of waves breaking on the rocky south coast of Java: a struggle that never stops, and so a wish for persistence and strength. It has been worn for centuries by those starting something difficult: a marriage, a new office, a journey." },
			{ type: "h2", text: "How we draw ours" },
			{ type: "p", text: "Our parang is drawn freehand by three pembatik at the Yogyakarta workshop. We draw Parang Rusak in indigo, for a cool, graphic cloth that works with modern tailoring, and Parang Barong in the classic sogan palette of brown over ivory. Each kain takes around five weeks and is signed on the selvedge." },
		],
	},
	{
		slug: "natural-indigo",
		title: "Natural indigo, from leaf to vat",
		dek: "Every blue at Kirana starts as a green leaf in Temanggung. A visit to our dye partners and the vat that never sleeps.",
		category: "Dye",
		author: "Dimas Prasetyo",
		authorRole: "Dye master, Yogyakarta",
		date: "2026-09-30",
		readMinutes: 8,
		image: "making-dry",
		imageAlt: "Lengths of indigo-dyed cloth hanging to dry on tall bamboo racks",
		position: "50% 50%",
		related: ["laras-kawung-midi-dress", "ombak-indigo-kimono", "truntum-indigo-shirt"],
		body: [
			{ type: "p", text: "Indigo is a strange dye. The plant is green, the dye bath is a murky yellow-green, and the cloth comes out of the vat green too. Only when it meets the air does it turn blue, in a minute or so, as if someone were slowly turning up the colour. After seven years I still stop to watch it happen." },
			{ type: "h2", text: "The leaf" },
			{ type: "p", text: "Our indigo comes from Indigofera tinctoria, known in Java as tom or tarum, grown by a farming cooperative in the hills of Temanggung, Central Java. The leaves are cut just before the plant flowers, when the colour is strongest, and soaked in water for around 24 hours until they ferment and release the dye." },
			{ type: "h2", text: "The paste" },
			{ type: "p", text: "Lime is added to the fermented liquid and the mixture is beaten by hand for an hour or more, until it froths and turns blue. The pigment settles to the bottom as a thick paste, the pasta indigo that we buy in buckets. One kilo of paste can dye roughly ten shirts' worth of cloth to a medium blue." },
			{ type: "h2", text: "The vat" },
			{ type: "p", text: "Indigo does not dissolve in water. To dye with it, we keep a living fermentation vat fed with palm sugar, ripe bananas and lime, which removes the oxygen and turns the pigment soluble. A healthy vat has a coppery sheen on top and smells sweet and earthy. We feed ours every two days, and it has been running continuously since March 2024." },
			{ type: "ol", items: ["The waxed cloth is wetted so the dye takes evenly", "It is lowered into the vat for three to five minutes", "It is lifted out and hung in the air to oxidise from green to blue", "The dip is repeated, three times for sky blue, up to eleven for near black"] },
			{ type: "quote", text: "You cannot rush indigo. Dip it too long and the colour rubs off; dip it too often without rest and the wax cracks. The vat sets the pace.", cite: "Dimas Prasetyo" },
			{ type: "h2", text: "Lorot: lifting the wax" },
			{ type: "p", text: "Once the colour is deep enough, the cloth is boiled in water with a little soda ash in a process called nglorot. The wax melts and floats away, revealing the ivory lines that were protected underneath. We skim and reuse that wax for cap batik. Then the cloth is rinsed, dried in the shade for three days and only then cut and sewn." },
			{ type: "h2", text: "Why natural" },
			{ type: "p", text: "Synthetic indigo is cheaper and more predictable, and much of the world's denim is dyed with it. We choose natural indigo because it gives a depth and a gentle unevenness that we love, because the spent vat goes back to the farm as fertiliser rather than into the river, and because it keeps a cooperative of Temanggung farmers growing a crop their grandparents grew." },
			{ type: "p", text: "Natural indigo does ask a little more of you: wash it cold, dry it in the shade and expect it to soften and lighten gently over years. Like good denim, it ends up looking like you." },
		],
	},
];

export function articleBySlug(slug: string): Article | undefined {
	return ARTICLES.find((article) => article.slug === slug);
}

/** The article body as Markdown for llms-full.txt. */
export function articleMarkdown(article: Article): string {
	return article.body
		.map((block) => {
			switch (block.type) {
				case "p":
					return block.text;
				case "h2":
					return `### ${block.text}`;
				case "ul":
					return block.items.map((item) => `- ${item}`).join("\n");
				case "ol":
					return block.items.map((item, index) => `${index + 1}. ${item}`).join("\n");
				case "quote":
					return `> ${block.text} (${block.cite})`;
			}
		})
		.join("\n\n");
}
