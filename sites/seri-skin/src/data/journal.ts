/** Journal articles. Advice is general and cosmetic; anyone with a skin condition should see a doctor. */
export type Block =
	| { type: "p"; text: string }
	| { type: "h2"; text: string; id: string }
	| { type: "list"; items: string[]; ordered?: boolean }
	| { type: "tip"; title: string; text: string };

export interface Article {
	slug: string;
	title: string;
	dek: string;
	description: string;
	category: string;
	author: { name: string; role: string };
	published: string;
	updated: string;
	readMinutes: number;
	photo: string;
	photoAlt: string;
	photoPos?: string;
	/** Products mentioned in the article. */
	products: string[];
	body: Block[];
}

export const ARTICLES: Article[] = [
	{
		slug: "sunscreen-in-humid-weather",
		title: "How to wear sunscreen in humid weather without feeling greasy",
		dek: "Jakarta sits near the equator with a UV index above 10 most of the year. Here is how to wear enough sunscreen when the air feels like soup.",
		description:
			"Why sunscreen feels heavy in tropical humidity, how much to apply, how to reapply over makeup and which textures stay comfortable at 32 degrees.",
		category: "Sun care",
		author: { name: "Larasati Wibowo", role: "Formulation lead, Seri Skin" },
		published: "2026-10-14",
		updated: "2026-11-20",
		readMinutes: 6,
		photo: "m-sun",
		photoAlt: "A woman in a hijab and straw hat with dappled sunlight across her face",
		photoPos: "50% 30%",
		products: ["payung-daily-sun-fluid", "payung-tinted-sun-veil", "embun-gel-cream"],
		body: [
			{
				type: "p",
				text: "Most of Indonesia sees a UV index of 10 or higher from mid-morning to mid-afternoon, all year round, cloudy days included. Sunscreen is the single product that does the most for how skin looks in ten years. It is also the product most people quietly skip, because in 85% humidity it can feel like wearing a layer of cooking oil.",
			},
			{ type: "h2", text: "Why sunscreen feels heavier here", id: "why-heavy" },
			{
				type: "p",
				text: "Humid air slows down evaporation. The water in a sunscreen leaves your skin more slowly, and sweat sits on top instead of drying off, so the film feels thicker and shinier than it would in Seoul or Melbourne. Heavy creams designed for cooler climates make it worse.",
			},
			{ type: "h2", text: "Choose a texture made for heat", id: "texture" },
			{
				type: "list",
				items: [
					"Fluids and gels over creams: they spread thinner, so you can use enough without a heavy feel",
					"A soft-matte finish rather than dewy if your skin gets oily by lunchtime",
					"Look for SPF 50 and PA++++ for days outdoors; the PA rating describes UVA protection",
					"Tinted formulas add protection against visible light and blur unevenness, so you can skip foundation",
				],
			},
			{ type: "h2", text: "Use enough: two finger lengths", id: "how-much" },
			{
				type: "p",
				text: "The SPF on a label is measured at 2 mg per square centimetre of skin. For face and neck that is roughly two finger lengths, squeezed along your index and middle fingers. Most people use a third of that, which gives far less protection than the number on the tube.",
			},
			{
				type: "tip",
				title: "Layer it in two passes",
				text: "Apply one finger length, wait a minute, then the second. Two thin layers settle better than one thick one and feel much lighter in the heat.",
			},
			{ type: "h2", text: "Keep the layers underneath light", id: "layers" },
			{
				type: "p",
				text: "Sunscreen pills and slides when it sits on top of a rich cream. On humid mornings, a gel moisturiser is usually enough. Give it two minutes to set before your sunscreen, and another two before makeup.",
			},
			{ type: "h2", text: "Reapply without starting over", id: "reapply" },
			{
				type: "list",
				ordered: true,
				items: [
					"Blot sweat and oil with a tissue first; do not rub",
					"Dot a small amount of fluid on the back of your hand and press it over your face with a damp sponge",
					"Or use a tinted sunscreen as your touch-up, which doubles as makeup",
					"Reapply every 2 to 3 hours outdoors, and after swimming, sport or heavy sweating",
				],
			},
			{ type: "h2", text: "Do not forget the commute", id: "commute" },
			{
				type: "p",
				text: "Thirty minutes on a motorbike or waiting at a TransJakarta stop adds up. UVA passes through car and office windows too. If you sit by a window all day, a morning application still matters.",
			},
			{
				type: "tip",
				title: "Removing it at night",
				text: "Water-resistant sunscreen needs a proper cleanse. Melt it with a cleansing balm first, then follow with a gentle gel cleanser.",
			},
		],
	},
	{
		slug: "building-a-simple-routine",
		title: "Building a simple skincare routine you will actually keep",
		dek: "You do not need ten steps. You need three that suit your skin, done every day, plus one or two extras when you have time.",
		description:
			"A step-by-step guide to a simple morning and evening skincare routine for humid climates, with the order of products and how to add actives safely.",
		category: "Routines",
		author: { name: "Dinda Kusuma", role: "Skin educator, Seri Skin" },
		published: "2026-09-02",
		updated: "2026-11-05",
		readMinutes: 7,
		photo: "s-flatlay",
		photoAlt: "Dropper bottles and jars with bamboo lids arranged on a linen cloth",
		products: ["padi-rice-water-cleanser", "embun-gel-cream", "payung-daily-sun-fluid", "tenang-centella-serum"],
		body: [
			{
				type: "p",
				text: "The best routine is the one you do on a Tuesday night when you are tired. Start with the essentials, use them every day for four weeks, and only then decide what to add.",
			},
			{ type: "h2", text: "The three essentials", id: "essentials" },
			{
				type: "list",
				ordered: true,
				items: [
					"Cleanser: removes sweat, sunscreen and pollution without stripping",
					"Moisturiser: keeps skin comfortable and supports its barrier, even if your skin is oily",
					"Sunscreen, every morning: the one step that protects all the others",
				],
			},
			{ type: "h2", text: "Order of use: thinnest to thickest", id: "order" },
			{
				type: "p",
				text: "Apply water-light products first and richer ones last. A typical morning is cleanser, toner, serum, moisturiser, sunscreen. A typical evening is cleansing balm, gel cleanser, toner, serum, moisturiser or sleeping mask.",
			},
			{
				type: "tip",
				title: "Short on time?",
				text: "On rushed mornings, rinse with water, apply a gel moisturiser and sunscreen. That is a complete routine.",
			},
			{ type: "h2", text: "Add one active at a time", id: "actives" },
			{
				type: "p",
				text: "Serums carry the ingredients that target a concern: niacinamide for shine and pores, a vitamin C derivative or turmeric for dullness, hyaluronic acid for dehydration. Add one, use it for four weeks, and watch how your skin responds before adding another. If you introduce three things at once and your skin reacts, you will not know which one caused it.",
			},
			{ type: "h2", text: "Match textures to the weather", id: "weather" },
			{
				type: "list",
				items: [
					"Humid days: gel cleanser, watery toner, gel cream",
					"Long days in air conditioning: add a hyaluronic serum and a richer cream at night",
					"After sun or sport: a cooling gel mask instead of exfoliating",
				],
			},
			{ type: "h2", text: "Give it time", id: "time" },
			{
				type: "p",
				text: "Skin renews itself roughly every four weeks, and a little more slowly as we get older. Hydration shows up in days; brighter, more even-looking skin takes 8 to 12 weeks of consistent use and daily sunscreen.",
			},
			{
				type: "tip",
				title: "Not sure where to start?",
				text: "Our five-question skin quiz builds a morning and evening routine for your skin type, concerns and the minutes you actually have.",
			},
		],
	},
	{
		slug: "how-to-patch-test",
		title: "How to patch test a new skincare product",
		dek: "Ten minutes of patience over two days can save you a week of irritated skin. Here is the method we recommend for every new product.",
		description:
			"A simple two-step patch test method for new skincare products, what a reaction looks like, and which products are most worth testing first.",
		category: "Skin basics",
		author: { name: "Larasati Wibowo", role: "Formulation lead, Seri Skin" },
		published: "2026-07-21",
		updated: "2026-10-30",
		readMinutes: 5,
		photo: "m-patch",
		photoAlt: "A woman in a robe dabbing a small amount of product onto the back of her hand",
		photoPos: "50% 40%",
		products: ["pagar-barrier-cream", "pegagan-centella-toner", "nyamplung-recovery-oil"],
		body: [
			{
				type: "p",
				text: "Even gentle, fragrance-free formulas can disagree with some skin. A patch test does not guarantee a product will suit you, but it catches most obvious reactions before they reach your whole face.",
			},
			{ type: "h2", text: "Step one: inner arm, 24 to 48 hours", id: "arm" },
			{
				type: "list",
				ordered: true,
				items: [
					"Wash and dry a small area on the inside of your forearm or behind your ear",
					"Apply a pea-sized amount of the product as you would normally use it",
					"Leave it on and do not wash the area for 24 hours; for rinse-off products, follow the label and rinse",
					"Repeat once a day for two days and check the area morning and evening",
				],
			},
			{ type: "h2", text: "Step two: a small area of your face", id: "face" },
			{
				type: "p",
				text: "If your arm looks and feels normal, apply the product to a small patch along your jawline or beside your ear for three to five evenings. Facial skin is thinner and more reactive than your arm, so this second step is worth the wait.",
			},
			{
				type: "tip",
				title: "Test one product at a time",
				text: "If you test two products together and react, you will not know which one caused it. Space new products at least a week apart.",
			},
			{ type: "h2", text: "What a reaction looks like", id: "reaction" },
			{
				type: "list",
				items: [
					"Redness that does not fade within an hour",
					"Itching, burning or stinging that continues after the product has absorbed",
					"Small bumps, swelling or a rash",
				],
			},
			{
				type: "p",
				text: "A brief tingle from an exfoliating acid that fades within a minute or two is usually normal. Anything that persists is not. Rinse the product off with cool water, stop using it and, if the reaction is strong or does not settle within a day, see a doctor or a dermatologist.",
			},
			{ type: "h2", text: "Which products to test first", id: "priority" },
			{
				type: "p",
				text: "Leave-on products such as serums, moisturisers and oils matter more than cleansers, because they stay on your skin for hours. Products with exfoliating acids, retinoids, essential oils or rich plant oils deserve the most care, especially if you are prone to clogged pores.",
			},
			{
				type: "tip",
				title: "Exchanges",
				text: "If an opened Seri Skin product does not suit your skin, our customer care team can exchange it once within 14 days.",
			},
		],
	},
];

export const articlePath = (article: Article): string => `/journal/${article.slug}/`;

/** Renders an article body as Markdown for llms-full.txt. */
export function articleMarkdown(article: Article): string {
	return article.body
		.map((block) => {
			if (block.type === "p") return block.text;
			if (block.type === "h2") return `### ${block.text}`;
			if (block.type === "tip") return `> ${block.title}: ${block.text}`;
			return block.items.map((item, index) => (block.ordered ? `${index + 1}. ${item}` : `- ${item}`)).join("\n");
		})
		.join("\n\n");
}
