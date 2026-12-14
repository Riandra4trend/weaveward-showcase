/** The independent labels Kurasi carries. Every label, person and workshop is fictional. */
export interface Brand {
	slug: string;
	name: string;
	city: string;
	province: string;
	founded: string;
	founder: string;
	craft: string;
	/** One line for cards and the directory. */
	short: string;
	story: string[];
	/** Photo file name used as the brand banner. */
	banner: string;
	bannerAlt: string;
	bannerPosition?: string;
	/** How the text wordmark is set on its tile. */
	mark: { style: "serif" | "sans" | "script" | "mono"; tone: "navy" | "brass" | "ink" };
	facts: string[];
}

export const BRANDS: Brand[] = [
	{
		slug: "aruna-sutra",
		name: "Aruna Sutra",
		city: "Bandung",
		province: "Jawa Barat",
		founded: "2017",
		founder: "Aruni Kusumawardani",
		craft: "Printed silk and voile scarves",
		short: "Silk twill squares and voile pashmina printed in small runs in Bandung.",
		story: [
			"Aruna Sutra began as a print studio above a fabric shop on Jalan Otista, where Aruni Kusumawardani drew motifs for other brands before printing her own. Each square starts as a gouache painting, scanned and printed on silk twill or a dense voile that holds a pleat under a hijab pin.",
			"Runs are kept to 120 pieces per colourway, and every hem is rolled and stitched by hand by a team of six. Prints draw on things seen on the road between Bandung and the coast: pinisi sails, evening light over rice terraces, waves at Pangandaran.",
		],
		banner: "scarf-wave",
		bannerAlt: "An orange, blue and gold printed silk square scarf laid out on white",
		bannerPosition: "50% 40%",
		mark: { style: "script", tone: "brass" },
		facts: ["Runs of 120 pieces per colourway", "Hand-rolled hems", "Silk twill 16 momme and premium voile"],
	},
	{
		slug: "danu-leather",
		name: "Danu Leather",
		city: "Garut",
		province: "Jawa Barat",
		founded: "2012",
		founder: "Danu Permana",
		craft: "Full-grain cowhide bags",
		short: "Cowhide bags cut and stitched in Sukaregang, Garut's tannery quarter.",
		story: [
			"Danu Permana grew up two streets from the Sukaregang tanneries, where his father finished hides for jacket makers. He opened his own workshop with three stitchers in 2012 and now works with eleven, all paid by the month rather than by the piece.",
			"Danu buys vegetable-retanned cowhide from two tanneries he can walk to, which means he can choose each hide himself. Bags are edge-painted in four coats and sewn with waxed polyester thread, and every piece carries the initials of the person who stitched it inside the lining.",
		],
		banner: "barrel-maroon",
		bannerAlt: "Two leather barrel bags in maroon and dusty rose with long shoulder straps",
		bannerPosition: "50% 55%",
		mark: { style: "serif", tone: "ink" },
		facts: ["Eleven salaried stitchers", "Vegetable-retanned Garut cowhide", "Maker's initials inside every bag"],
	},
	{
		slug: "kelir",
		name: "Kelir",
		city: "Yogyakarta",
		province: "DI Yogyakarta",
		founded: "2019",
		founder: "Ratna Widyasari",
		craft: "Canvas and soft vegan leather bags",
		short: "Colourful, light bags for campus and commute, sewn in Yogyakarta.",
		story: [
			"Kelir means colour in Javanese, and the label started with one canvas tote sold at a Sunday market in Kotabaru. Founder Ratna Widyasari designs for women who carry a laptop, a prayer set and lunch in the same bag, so every Kelir piece has a padded sleeve or a zip pocket where you need one.",
			"Canvas is bought from a weaving mill in Klaten and the soft vegan leather is a water-based polyurethane that needs no solvent at the workshop. Bags are light enough to carry all day and sturdy enough for Jogja's motorbike commute.",
		],
		banner: "blue-tote",
		bannerAlt: "A woman in black holding a pale blue structured tote against a peach backdrop",
		bannerPosition: "50% 35%",
		mark: { style: "sans", tone: "navy" },
		facts: ["Laptop sleeves sized for 14 inch", "Klaten-woven canvas", "Water-based vegan leather"],
	},
	{
		slug: "laksmi",
		name: "Laksmi",
		city: "Bogor",
		province: "Jawa Barat",
		founded: "2018",
		founder: "Laksmi Hapsari",
		craft: "Sandals and sandal heels",
		short: "Comfortable sandal heels and slides from Bogor's sandal makers.",
		story: [
			"Bogor's Ciomas district has made sandals for decades, mostly for wholesalers who never put a name on them. Laksmi Hapsari set out to give that craft a label of its own, working with 26 makers from three family workshops who now produce every Laksmi pair.",
			"The rule is simple: a heel you can wear from the office lift to the last train. Each pair has a cushioned footbed with a latex layer, a non-slip rubber outsole, and heel heights that never go past 9 cm. Before Lebaran the workshops add a second shift, and popular sizes open as pre-orders so nobody is left waiting without a date.",
		],
		banner: "heel-block-mule",
		bannerAlt: "A white block-heel mule with a croc-embossed strap held against a warm orange backdrop",
		mark: { style: "serif", tone: "navy" },
		facts: ["26 makers in three family workshops", "Latex-cushioned footbeds", "Heels never higher than 9 cm"],
	},
	{
		slug: "lawang",
		name: "Lawang",
		city: "Surakarta",
		province: "Jawa Tengah",
		founded: "2020",
		founder: "Bayu Satrio",
		craft: "Men's leather sandals",
		short: "Men's leather sandals and slides made in Solo for everyday wear.",
		story: [
			"Lawang, meaning door, was started by Bayu Satrio to make the sandal you put on by the front door every morning. He works with a sandal maker in Laweyan who has stitched soles by hand for 30 years.",
			"Uppers are cut from buffalo leather that softens with wear, and soles are resoled at the workshop for Rp 75.000 when they wear down. Sizes run from EU 39 to 44.",
		],
		banner: "men-sandal-black",
		bannerAlt: "Black leather strap sandals for men standing against a white wall",
		mark: { style: "mono", tone: "ink" },
		facts: ["Hand-stitched soles", "Buffalo leather uppers", "Resoling service for Rp 75.000"],
	},
	{
		slug: "lirih",
		name: "Lirih",
		city: "Tasikmalaya",
		province: "Jawa Barat",
		founded: "2016",
		founder: "Euis Nurhayati",
		craft: "Embroidered mukena and structured totes",
		short: "Tasikmalaya embroidery on mukena, and totes made to carry them.",
		story: [
			"Tasikmalaya is known across Indonesia for its bordir, the machine and hand embroidery that edges mukena and kebaya. Euis Nurhayati grew up in her grandmother's embroidery room and started Lirih in 2016 with four sewing machines and a single lace pattern.",
			"Today Lirih employs 36 people, most of them women from the villages around Kawalu. The mukena are cut from cool rayon and fine cotton, and the totes are sized to carry a folded mukena, a prayer mat and a laptop.",
		],
		banner: "mukena-lace",
		bannerAlt: "A woman in a white lace-edged mukena kneeling on a red prayer carpet in a mosque",
		bannerPosition: "40% 40%",
		mark: { style: "script", tone: "navy" },
		facts: ["36 makers, mostly from Kawalu", "Tasikmalaya bordir embroidery", "Ramadan batches open as pre-orders"],
	},
	{
		slug: "saka",
		name: "Saka",
		city: "Surabaya",
		province: "Jawa Timur",
		founded: "2015",
		founder: "Maria Santoso",
		craft: "Embossed and structured leather bags",
		short: "Croc-embossed and pebbled leather bags with clean lines, from Surabaya.",
		story: [
			"Saka means pillar, and the label is known for bags that stand up on their own. Maria Santoso trained as an architect and still drafts every pattern by hand, then tests it with a weighted load for a week before it goes into production.",
			"The workshop in Rungkut embosses split leather in-house with its own croc and pebble plates, which keeps prices fair while the bag keeps its shape for years. Hardware is solid brass, plated in a soft gold.",
		],
		banner: "croc-grey",
		bannerAlt: "Croc-embossed leather totes in grey, tan and olive stacked on a white floor",
		bannerPosition: "50% 45%",
		mark: { style: "sans", tone: "ink" },
		facts: ["Patterns drafted by hand", "In-house embossing plates", "Solid brass hardware"],
	},
	{
		slug: "salaka",
		name: "Salaka",
		city: "Bogor",
		province: "Jawa Barat",
		founded: "2021",
		founder: "Wulan Prameswari",
		craft: "Wedges and platforms",
		short: "Lightweight wedges made at the foot of Gunung Salak.",
		story: [
			"Salaka is made in Ciapus, where the road to Gunung Salak starts to climb. Wulan Prameswari trained as a pattern cutter in Bandung and came home to build a workshop of 28 makers, each of whom finishes a pair from start to end.",
			"Every Salaka wedge is built on an EVA core that weighs less than half of solid rubber, wrapped in faux leather or natural jute rope. The footbeds are moulded with an arch, so a 9 cm wedge feels closer to 6 cm.",
		],
		banner: "wedge-espadrille",
		bannerAlt: "Black and tan suede wedge sandals with jute rope soles on a wooden floor",
		bannerPosition: "50% 60%",
		mark: { style: "serif", tone: "brass" },
		facts: ["28 makers in Ciapus", "Featherlight EVA wedge cores", "Moulded arch footbeds"],
	},
	{
		slug: "tunas",
		name: "Tunas",
		city: "Malang",
		province: "Jawa Timur",
		founded: "2019",
		founder: "Dewi Lestari Putri",
		craft: "Children's shoes and hijab",
		short: "Soft shoes and embroidered hijab for children, made in Malang.",
		story: [
			"Tunas makes the shoes and hijab Dewi Lestari Putri could not find for her own daughters: soft enough for a school day, smart enough for Eid. Shoes have flexible rubber soles and velcro or buckle straps small hands can fasten alone.",
			"Hijab are cut from breathable jersey with a soft embroidered band that does not scratch. Tunas sizes children by age and foot length, and the size guide lists both.",
		],
		banner: "kids-ballet",
		bannerAlt: "White ballet flats with bows for a child on a wooden floor beside a tulle skirt",
		bannerPosition: "50% 60%",
		mark: { style: "sans", tone: "brass" },
		facts: ["Flexible rubber soles", "Fastenings small hands can manage", "Sized by age and foot length"],
	},
];

export const brandBySlug = (slug: string): Brand | undefined => BRANDS.find((brand) => brand.slug === slug);
export const brandName = (slug: string): string => brandBySlug(slug)?.name ?? slug;
