/** The Seri Skin catalogue. Every product, price and review is fictional; claims are cosmetic only. */

export type Concern = "acne" | "dullness" | "dehydration" | "sun" | "sensitivity";
export type SkinType = "oily" | "combination" | "normal" | "dry" | "sensitive";
export type Category = "cleanser" | "toner" | "serum" | "moisturiser" | "sunscreen" | "mask";
export type AgeRange = "18-24" | "25-34" | "35-44" | "45+";

export const CONCERNS: { id: Concern; label: string; blurb: string }[] = [
	{ id: "acne", label: "Acne-prone", blurb: "Clearer-looking pores and calmer breakouts without stripping" },
	{ id: "dullness", label: "Dullness", blurb: "Brighter, more even-looking skin and faded dark marks" },
	{ id: "dehydration", label: "Dehydration", blurb: "Bouncy, comfortable skin, even after a day in AC" },
	{ id: "sun", label: "Sun protection", blurb: "High protection that stays light in 85% humidity" },
	{ id: "sensitivity", label: "Sensitivity", blurb: "Fewer ingredients, more comfort, less redness" },
];

export const SKIN_TYPES: { id: SkinType; label: string }[] = [
	{ id: "oily", label: "Oily" },
	{ id: "combination", label: "Combination" },
	{ id: "normal", label: "Normal" },
	{ id: "dry", label: "Dry" },
	{ id: "sensitive", label: "Sensitive" },
];

export const CATEGORIES: { id: Category; label: string; plural: string; step: number }[] = [
	{ id: "cleanser", label: "Cleanser", plural: "Cleansers", step: 1 },
	{ id: "toner", label: "Toner", plural: "Toners", step: 2 },
	{ id: "serum", label: "Serum", plural: "Serums", step: 3 },
	{ id: "moisturiser", label: "Moisturiser", plural: "Moisturisers", step: 4 },
	{ id: "sunscreen", label: "Sunscreen", plural: "Sunscreens", step: 5 },
	{ id: "mask", label: "Mask", plural: "Masks", step: 6 },
];

export const AGE_RANGES: AgeRange[] = ["18-24", "25-34", "35-44", "45+"];

export interface Review {
	author: string;
	city: string;
	skinType: SkinType;
	age: AgeRange;
	rating: number;
	title: string;
	body: string;
	date: string;
}

export interface Size {
	label: string;
	price: number;
}

export interface Product {
	slug: string;
	name: string;
	/** One line under the name. */
	tagline: string;
	category: Category;
	description: string;
	sizes: Size[];
	concerns: Concern[];
	skinTypes: SkinType[];
	keyIngredients: { slug: string; role: string }[];
	howTo: { when: "AM" | "PM" | "AM and PM"; frequency: string; steps: string[] };
	texture: string;
	fragrance: string;
	finish: string;
	inci: string;
	photo: string;
	photoAlt: string;
	photoPos?: string;
	gallery: { src: string; alt: string; pos?: string }[];
	/** Rating distribution, five stars first. */
	ratings: [number, number, number, number, number];
	reviews: Review[];
	pairs: string[];
	badge?: "Best seller" | "New";
	launched: string;
}

export const PRODUCTS: Product[] = [
	{
		slug: "padi-rice-water-cleanser",
		name: "Padi Rice Water Gel Cleanser",
		tagline: "Low-foam gel cleanser with fermented rice water",
		category: "cleanser",
		description:
			"A low-foam gel that lifts sweat, sunscreen and city grime while fermented rice water keeps skin soft. Skin feels clean and comfortable, never squeaky, even after two washes on a hot day.",
		sizes: [
			{ label: "100 ml", price: 89_000 },
			{ label: "200 ml", price: 149_000 },
		],
		concerns: ["dullness", "dehydration", "sensitivity"],
		skinTypes: ["normal", "dry", "combination", "sensitive"],
		keyIngredients: [
			{ slug: "rice-water", role: "Softens skin and leaves it looking brighter after every wash" },
			{ slug: "betaine", role: "Keeps the gentle foam from stripping natural oils" },
			{ slug: "allantoin", role: "Soothes the tight feeling some cleansers leave behind" },
		],
		howTo: {
			when: "AM and PM",
			frequency: "Daily",
			steps: [
				"Wet your face with lukewarm water",
				"Work one pump between your palms into a light foam",
				"Massage over face and neck for 30 to 60 seconds",
				"Rinse and pat dry; in the evening, use after a cleansing balm",
			],
		},
		texture: "Clear, bouncy gel that turns into a fine, low foam",
		fragrance: "Fragrance-free; a faint, sweet rice scent from the ferment",
		finish: "Soft and comfortable, no squeak",
		inci: "Aqua, Oryza Sativa (Rice) Ferment Filtrate, Sodium Cocoyl Glycinate, Coco-Betaine, Glycerin, Betaine, Sodium Lauroyl Methyl Isethionate, Allantoin, Panthenol, Acrylates Copolymer, Citric Acid, Sodium Chloride, 1,2-Hexanediol, Caprylyl Glycol, Disodium EDTA",
		photo: "p-rice-cleanser",
		photoAlt: "Two blush pump bottles and a cube on a pale pink linen backdrop with a natural sponge",
		photoPos: "55% 50%",
		gallery: [
			{ src: "t-lotion", alt: "A soft swirl of white gel cleanser on a pale surface" },
			{ src: "b-rice", alt: "Uncooked white rice in a speckled ceramic bowl" },
			{ src: "m-mirror", alt: "A woman with a headband checking her freshly washed skin in a hand mirror", pos: "60% 40%" },
		],
		ratings: [312, 74, 14, 3, 2],
		reviews: [
			{ author: "Nadia P.", city: "Bekasi", skinType: "combination", age: "25-34", rating: 5, title: "Clean without the squeak", body: "I wear sunscreen every day and this takes it off without making my cheeks tight. The 200 ml lasts me almost three months.", date: "2026-11-18" },
			{ author: "Rizky A.", city: "Bandung", skinType: "dry", age: "18-24", rating: 5, title: "Finally a cleanser for dry skin", body: "Most gel cleansers make me flaky around the nose. This one does not, and it rinses off fast.", date: "2026-10-30" },
			{ author: "Wulan S.", city: "Surabaya", skinType: "sensitive", age: "35-44", rating: 4, title: "Gentle, slight scent", body: "No stinging at all. There is a faint rice smell which I actually like, but worth knowing if you hate any scent.", date: "2026-10-12" },
			{ author: "Dimas H.", city: "Jakarta", skinType: "oily", age: "25-34", rating: 4, title: "Good morning wash", body: "For my oily skin I use this in the morning and the Kaolin mask twice a week. Works well together.", date: "2026-09-21" },
			{ author: "Sekar R.", city: "Yogyakarta", skinType: "normal", age: "45+", rating: 5, title: "Skin feels soft after", body: "Bought it for my daughter and ended up keeping it. My skin feels soft rather than dry after washing.", date: "2026-09-02" },
		],
		pairs: ["beras-rice-essence", "embun-gel-cream", "payung-daily-sun-fluid"],
		badge: "Best seller",
		launched: "2024-02-01",
	},
	{
		slug: "nyamplung-cleansing-balm",
		name: "Nyamplung Tamanu Cleansing Balm",
		tagline: "Melts sunscreen and makeup, rinses milky clean",
		category: "cleanser",
		description:
			"A sherbet-soft balm with tamanu and squalane that melts water-resistant sunscreen and makeup in under a minute. It turns milky with water and rinses clean, so there is no oily film left behind.",
		sizes: [
			{ label: "50 ml", price: 119_000 },
			{ label: "100 ml", price: 189_000 },
		],
		concerns: ["dehydration", "sun", "sensitivity"],
		skinTypes: ["dry", "normal", "combination", "sensitive"],
		keyIngredients: [
			{ slug: "tamanu", role: "Nourishes skin while it dissolves makeup and SPF" },
			{ slug: "squalane", role: "Keeps the balm slippy so you never tug at skin" },
			{ slug: "tocopherol", role: "Keeps the plant oils fresh in a warm bathroom" },
		],
		howTo: {
			when: "PM",
			frequency: "Every evening, as your first cleanse",
			steps: [
				"Scoop an almond-sized amount with the spatula onto dry hands",
				"Massage over a dry face, eyes included, for 45 seconds",
				"Add a splash of water and keep massaging until it turns milky",
				"Rinse well, then follow with Padi Gel Cleanser",
			],
		},
		texture: "Firm balm that melts into a silky oil on contact",
		fragrance: "Fragrance-free; a light, nutty scent from tamanu",
		finish: "Supple, with no oily film",
		inci: "Caprylic/Capric Triglyceride, Squalane, PEG-20 Glyceryl Triisostearate, Polyethylene, Calophyllum Inophyllum Seed Oil, Helianthus Annuus (Sunflower) Seed Oil, Polyglyceryl-10 Diisostearate, Tocopherol, Caprylyl Glycol",
		photo: "p-tamanu-balm",
		photoAlt: "Two open pots of peach cleansing balm on a white surface",
		photoPos: "50% 50%",
		gallery: [
			{ src: "t-balm", alt: "A smear of cleansing balm on warm brown paper" },
			{ src: "b-tamanu", alt: "Green tamanu fruit hanging from a nyamplung branch" },
			{ src: "m-light", alt: "A woman in a robe massaging balm into her cheeks in morning light", pos: "50% 30%" },
		],
		ratings: [201, 48, 9, 2, 1],
		reviews: [
			{ author: "Tiara M.", city: "Jakarta", skinType: "combination", age: "25-34", rating: 5, title: "Takes off waterproof SPF easily", body: "My sunscreen is very water resistant and this gets it all off in one go. No film, no milia so far after two months.", date: "2026-11-25" },
			{ author: "Ayu K.", city: "Denpasar", skinType: "dry", age: "35-44", rating: 5, title: "Smells like nothing, works like magic", body: "Melts mascara without stinging my eyes. My skin is less dry since I started double cleansing with this.", date: "2026-11-03" },
			{ author: "Fajar N.", city: "Medan", skinType: "oily", age: "18-24", rating: 3, title: "A little rich for me", body: "Works well but my oily skin prefers a lighter oil. I still use it on heavy sunscreen days.", date: "2026-10-08" },
			{ author: "Putri L.", city: "Makassar", skinType: "sensitive", age: "25-34", rating: 5, title: "No redness at all", body: "I react to many cleansing oils. This one is calm on my skin and the jar has a spatula, which I love.", date: "2026-09-15" },
			{ author: "Indah W.", city: "Semarang", skinType: "normal", age: "45+", rating: 4, title: "Luxurious feel", body: "Feels like a spa product. The 100 ml is better value.", date: "2026-08-27" },
		],
		pairs: ["padi-rice-water-cleanser", "pagar-barrier-cream", "malam-rice-sleeping-mask"],
		launched: "2024-06-12",
	},
	{
		slug: "pegagan-centella-toner",
		name: "Pegagan Centella Calming Toner",
		tagline: "A watery toner that cools the look of redness",
		category: "toner",
		description:
			"A watery, alcohol-free toner with centella from Probolinggo and panthenol. It takes the warm, flushed look out of skin after a commute and preps it to drink up the next step.",
		sizes: [
			{ label: "150 ml", price: 109_000 },
			{ label: "300 ml", price: 179_000 },
		],
		concerns: ["sensitivity", "acne", "dehydration"],
		skinTypes: ["sensitive", "oily", "combination", "normal", "dry"],
		keyIngredients: [
			{ slug: "centella", role: "Calms the look of redness after heat and sweat" },
			{ slug: "panthenol", role: "Adds a first layer of hydration and comfort" },
			{ slug: "aloe-vera", role: "Gives the cooling, refreshing feel on contact" },
		],
		howTo: {
			when: "AM and PM",
			frequency: "Daily",
			steps: [
				"After cleansing, pour a few drops into your palms",
				"Press gently into face and neck; no cotton pad needed",
				"Layer a second time on days your skin feels tight",
				"Follow with serum while skin is still slightly damp",
			],
		},
		texture: "Water-light liquid with a soft slip",
		fragrance: "Fragrance-free",
		finish: "Fresh and dewy, dries down in seconds",
		inci: "Centella Asiatica Leaf Water, Aqua, Glycerin, Butylene Glycol, Aloe Barbadensis Leaf Juice, Panthenol, Madecassoside, Centella Asiatica Extract, Allantoin, Betaine, Sodium Hyaluronate, 1,2-Hexanediol, Ethylhexylglycerin, Disodium EDTA",
		photo: "p-centella-toner",
		photoAlt: "A mint bottle and a small mint jar lying on pale sand",
		photoPos: "55% 50%",
		gallery: [
			{ src: "b-centella", alt: "Round green centella leaves growing densely in a garden in Probolinggo" },
			{ src: "t-gel", alt: "Close-up of clear toner with fine bubbles" },
			{ src: "m-toner", alt: "A woman pressing toner onto her cheek with a cotton pad in a bright bathroom", pos: "70% 40%" },
		],
		ratings: [268, 61, 11, 2, 1],
		reviews: [
			{ author: "Clarissa T.", city: "Tangerang", skinType: "sensitive", age: "25-34", rating: 5, title: "My skin looks less red", body: "After riding a motorbike to the office my cheeks are always flushed. Two layers of this and they calm down visibly.", date: "2026-11-21" },
			{ author: "Bagus S.", city: "Surabaya", skinType: "oily", age: "18-24", rating: 5, title: "Light enough for oily skin", body: "Feels like water, no stickiness. I keep it in the fridge for a cool splash.", date: "2026-11-09" },
			{ author: "Melati R.", city: "Bogor", skinType: "combination", age: "35-44", rating: 4, title: "Simple and calming", body: "Nothing fancy, just comfortable. Would love a spray version for the office.", date: "2026-10-19" },
			{ author: "Yohana D.", city: "Manado", skinType: "dry", age: "45+", rating: 4, title: "Good base layer", body: "On its own not enough for my dry skin, but under the Pagar cream it is lovely.", date: "2026-09-30" },
			{ author: "Sinta F.", city: "Jakarta", skinType: "sensitive", age: "18-24", rating: 5, title: "No sting ever", body: "Even on a day when I over-exfoliated it did not sting. Repurchased twice.", date: "2026-09-04" },
		],
		pairs: ["tenang-centella-serum", "pagar-barrier-cream", "embun-gel-cream"],
		badge: "Best seller",
		launched: "2023-11-01",
	},
	{
		slug: "beras-rice-essence",
		name: "Beras Rice Ferment Essence",
		tagline: "A milky essence that softens and brightens",
		category: "toner",
		description:
			"A lightly milky essence with 60% fermented rice water from Karawang. It softens rough texture and leaves skin looking brighter and smoother, the modern version of the rice rinse Indonesian grandmothers swore by.",
		sizes: [
			{ label: "100 ml", price: 129_000 },
			{ label: "200 ml", price: 209_000 },
		],
		concerns: ["dullness", "dehydration"],
		skinTypes: ["normal", "dry", "combination", "sensitive"],
		keyIngredients: [
			{ slug: "rice-water", role: "60% ferment softens texture and brightens the look of skin" },
			{ slug: "niacinamide", role: "2% evens out the look of tone" },
			{ slug: "glycerin", role: "Holds moisture so skin stays soft" },
		],
		howTo: {
			when: "AM and PM",
			frequency: "Daily",
			steps: [
				"Shake gently; the milky look comes from the rice ferment",
				"Pour a coin-sized amount into your palms",
				"Pat into face until absorbed",
				"Follow with serum",
			],
		},
		texture: "Light, milky essence that sinks in quickly",
		fragrance: "Fragrance-free; a faint rice scent",
		finish: "Soft and smooth with a gentle sheen",
		inci: "Oryza Sativa (Rice) Ferment Filtrate, Aqua, Glycerin, Niacinamide, Butylene Glycol, Oryza Sativa (Rice) Bran Extract, Panthenol, Trehalose, Sodium Hyaluronate, Allantoin, Xanthan Gum, 1,2-Hexanediol, Ethylhexylglycerin",
		photo: "p-rice-essence",
		photoAlt: "A white bottle with a soft rounded shoulder against a warm peach backdrop",
		photoPos: "50% 60%",
		gallery: [
			{ src: "b-rice", alt: "Uncooked white rice in a speckled ceramic bowl" },
			{ src: "t-lotion", alt: "A soft swirl of milky essence on a pale surface" },
			{ src: "m-cream", alt: "Close-up of a woman pressing product into her cheek", pos: "50% 40%" },
		],
		ratings: [229, 57, 13, 3, 1],
		reviews: [
			{ author: "Laras A.", city: "Yogyakarta", skinType: "normal", age: "25-34", rating: 5, title: "Glow without glitter", body: "My skin looks brighter in a natural way, especially on camera for work calls.", date: "2026-11-27" },
			{ author: "Hana P.", city: "Jakarta", skinType: "dry", age: "35-44", rating: 5, title: "Softer texture", body: "The rough patches on my cheeks are much smoother after a month. I use two layers at night.", date: "2026-11-02" },
			{ author: "Galih R.", city: "Bandung", skinType: "combination", age: "25-34", rating: 4, title: "Good, but shake it", body: "Separates a little if you leave it, but works great once shaken.", date: "2026-10-14" },
			{ author: "Citra N.", city: "Palembang", skinType: "sensitive", age: "18-24", rating: 4, title: "Gentle brightening", body: "Most brightening toners sting me. This one is fine.", date: "2026-09-11" },
			{ author: "Retno H.", city: "Malang", skinType: "dry", age: "45+", rating: 5, title: "Reminds me of my grandmother", body: "She used rice water every day. This is the fancy version and I love it.", date: "2026-08-20" },
		],
		pairs: ["kunyit-glow-serum", "malam-rice-sleeping-mask", "padi-rice-water-cleanser"],
		launched: "2024-03-15",
	},
	{
		slug: "kunyit-glow-serum",
		name: "Kunyit Glow Serum",
		tagline: "Turmeric and vitamin C for a rested, even glow",
		category: "serum",
		description:
			"A clear, non-staining turmeric serum with a stable vitamin C derivative and 2% tranexamic acid. Over 8 to 12 weeks it helps dark marks look lighter and skin look brighter and more rested.",
		sizes: [
			{ label: "15 ml", price: 119_000 },
			{ label: "30 ml", price: 189_000 },
		],
		concerns: ["dullness", "acne"],
		skinTypes: ["normal", "combination", "oily", "dry"],
		keyIngredients: [
			{ slug: "turmeric", role: "Brings a warm, rested glow to dull-looking skin" },
			{ slug: "ascorbyl-glucoside", role: "Brightens without the sting of pure vitamin C" },
			{ slug: "tranexamic-acid", role: "Helps the look of post-blemish marks fade" },
		],
		howTo: {
			when: "AM",
			frequency: "Every morning",
			steps: [
				"After toner, dispense 3 to 4 drops onto your fingertips",
				"Press over face, focusing on darker marks",
				"Let it settle for a minute, then moisturise",
				"Always finish with sunscreen; brightening works best with daily SPF",
			],
		},
		texture: "Light, slightly silky serum, golden in the bottle, clear on skin",
		fragrance: "Fragrance-free; a faint earthy note from kunyit",
		finish: "Velvety, sits well under sunscreen",
		inci: "Aqua, Propanediol, Ascorbyl Glucoside, Tranexamic Acid, Glycerin, Curcuma Longa (Turmeric) Root Extract, Niacinamide, Sodium Hyaluronate, Panthenol, Hydroxyethylcellulose, Sodium Hydroxide, 1,2-Hexanediol, Caprylyl Glycol, Disodium EDTA",
		photo: "p-kunyit-serum",
		photoAlt: "An amber glass dropper bottle in dappled light and shadow",
		photoPos: "50% 45%",
		gallery: [
			{ src: "b-turmeric", alt: "Fresh turmeric roots on a wooden plate" },
			{ src: "t-oil", alt: "A golden drop of serum spreading on a white surface" },
			{ src: "m-serum", alt: "A woman applying serum with a dropper against a pink backdrop", pos: "40% 40%" },
		],
		ratings: [402, 96, 21, 6, 3],
		reviews: [
			{ author: "Anisa F.", city: "Jakarta", skinType: "combination", age: "25-34", rating: 5, title: "My acne marks are fading", body: "Week ten and the marks on my chin are noticeably lighter. I never skip sunscreen, which I think helps.", date: "2026-11-29" },
			{ author: "Kevin T.", city: "Medan", skinType: "oily", age: "18-24", rating: 5, title: "Does not stain", body: "I was scared turmeric would turn my face yellow. It does not. Absorbs quickly too.", date: "2026-11-14" },
			{ author: "Dewi S.", city: "Denpasar", skinType: "normal", age: "35-44", rating: 5, title: "My morning must-have", body: "Skin looks rested even after a bad night of sleep with a baby. Love it.", date: "2026-10-25" },
			{ author: "Maya L.", city: "Batam", skinType: "dry", age: "45+", rating: 4, title: "Nice glow", body: "Gives a nice glow. I need a richer moisturiser on top for my dry skin.", date: "2026-10-03" },
			{ author: "Rina J.", city: "Bandung", skinType: "sensitive", age: "25-34", rating: 3, title: "Slight tingle", body: "Works, but I felt a little tingle the first week. Fine now that I use it every other day.", date: "2026-09-12" },
		],
		pairs: ["payung-daily-sun-fluid", "beras-rice-essence", "embun-gel-cream"],
		badge: "Best seller",
		launched: "2023-11-01",
	},
	{
		slug: "tenang-centella-serum",
		name: "Tenang Centella Niacinamide Serum",
		tagline: "5% niacinamide that calms and clears",
		category: "serum",
		description:
			"A water-light serum with 5% niacinamide, zinc PCA and madecassoside. Pores look refined, shine stays down through a humid afternoon, and the look of redness around blemishes calms.",
		sizes: [
			{ label: "15 ml", price: 109_000 },
			{ label: "30 ml", price: 169_000 },
		],
		concerns: ["acne", "sensitivity"],
		skinTypes: ["oily", "combination", "sensitive", "normal"],
		keyIngredients: [
			{ slug: "niacinamide", role: "5% refines the look of pores and balances shine" },
			{ slug: "zinc-pca", role: "Keeps skin looking fresher through humid afternoons" },
			{ slug: "madecassoside", role: "Calms the look of redness around blemishes" },
		],
		howTo: {
			when: "AM and PM",
			frequency: "Daily",
			steps: [
				"After toner, apply 3 drops to face",
				"Spread gently over the T-zone and any blemish-prone areas",
				"Wait 30 seconds, then moisturise",
				"Can be layered under Kunyit Glow Serum in the morning",
			],
		},
		texture: "Water-light serum with a soft, slippy feel",
		fragrance: "Fragrance-free",
		finish: "Matte-soft, no tackiness",
		inci: "Aqua, Niacinamide, Centella Asiatica Leaf Water, Propanediol, Zinc PCA, Madecassoside, Panthenol, Allantoin, Sodium Hyaluronate, Xanthan Gum, 1,2-Hexanediol, Ethylhexylglycerin",
		photo: "p-calm-serum",
		photoAlt: "A plum glass dropper bottle on a wooden block with leaf shadows",
		photoPos: "50% 50%",
		gallery: [
			{ src: "b-centella", alt: "Round green centella leaves growing densely in a garden" },
			{ src: "t-gel", alt: "Close-up of a clear serum texture with bubbles" },
			{ src: "s-droppers", alt: "Three dropper bottles standing in soft daylight" },
		],
		ratings: [356, 88, 19, 5, 3],
		reviews: [
			{ author: "Farhan Z.", city: "Jakarta", skinType: "oily", age: "18-24", rating: 5, title: "Less shine by 3 pm", body: "I used to blot every two hours. Now I blot once after lunch. Pores also look smaller on my nose.", date: "2026-11-26" },
			{ author: "Stefani C.", city: "Surabaya", skinType: "combination", age: "25-34", rating: 5, title: "Calms my chin breakouts", body: "My hormonal spots look less angry and fade faster.", date: "2026-11-05" },
			{ author: "Nurul A.", city: "Makassar", skinType: "sensitive", age: "25-34", rating: 4, title: "First niacinamide I can use", body: "10% niacinamide made me red. 5% here is perfect.", date: "2026-10-16" },
			{ author: "Agus P.", city: "Pekanbaru", skinType: "oily", age: "35-44", rating: 5, title: "Works in the heat", body: "I work outdoors half the day. Skin feels less greasy by evening.", date: "2026-09-28" },
			{ author: "Vina O.", city: "Bekasi", skinType: "normal", age: "18-24", rating: 4, title: "Good basics serum", body: "Not dramatic, but my skin looks more even and clear. Good price for 30 ml.", date: "2026-09-07" },
		],
		pairs: ["pegagan-centella-toner", "embun-gel-cream", "kaolin-kunyit-clay-mask"],
		badge: "Best seller",
		launched: "2023-11-01",
	},
	{
		slug: "hujan-hydra-serum",
		name: "Hujan Hyaluronic Rain Serum",
		tagline: "Three hyaluronic acids for skin that feels plump",
		category: "serum",
		description:
			"Named after the first rain of the wet season. Three sizes of hyaluronic acid and panthenol make dehydrated skin look plump and feel bouncy, without any stickiness in humid weather.",
		sizes: [
			{ label: "15 ml", price: 99_000 },
			{ label: "30 ml", price: 159_000 },
		],
		concerns: ["dehydration", "sensitivity"],
		skinTypes: ["dry", "normal", "combination", "oily", "sensitive"],
		keyIngredients: [
			{ slug: "hyaluronic-acid", role: "Three molecular sizes plump the look of skin" },
			{ slug: "panthenol", role: "Soothes and helps hold the hydration in" },
			{ slug: "glycerin", role: "Keeps skin feeling hydrated for hours" },
		],
		howTo: {
			when: "AM and PM",
			frequency: "Daily",
			steps: [
				"Apply 3 to 4 drops to damp skin after toner",
				"Press in with flat palms",
				"Seal with a moisturiser so the water stays in",
				"In air-conditioned offices, layer a second time at midday over makeup with a light press",
			],
		},
		texture: "Silky, water-clear serum",
		fragrance: "Fragrance-free",
		finish: "Plump and dewy, not sticky",
		inci: "Aqua, Glycerin, Sodium Hyaluronate, Hydrolyzed Hyaluronic Acid, Sodium Hyaluronate Crosspolymer, Panthenol, Betaine, Trehalose, Allantoin, Pentylene Glycol, Carbomer, Tromethamine, 1,2-Hexanediol",
		photo: "p-hydra-serum",
		photoAlt: "A small dropper bottle on a dark stand in front of a peach wall",
		photoPos: "62% 55%",
		gallery: [
			{ src: "t-gel", alt: "Clear hyaluronic gel texture with tiny bubbles" },
			{ src: "b-aloe", alt: "Aloe leaves with fresh water droplets" },
			{ src: "m-jar", alt: "Hands holding an open jar of cream against a pink backdrop" },
		],
		ratings: [188, 52, 10, 3, 1],
		reviews: [
			{ author: "Shinta M.", city: "Jakarta", skinType: "dry", age: "35-44", rating: 5, title: "AC skin saviour", body: "Ten hours in the office AC used to leave my skin tight. Not anymore.", date: "2026-11-20" },
			{ author: "Reza K.", city: "Balikpapan", skinType: "oily", age: "25-34", rating: 4, title: "Not sticky", body: "Hyaluronic serums are often sticky in our weather. This one is not.", date: "2026-10-27" },
			{ author: "Amelia G.", city: "Bandung", skinType: "normal", age: "18-24", rating: 5, title: "Plump skin", body: "Makeup sits so much better on top.", date: "2026-10-05" },
			{ author: "Tuti W.", city: "Semarang", skinType: "sensitive", age: "45+", rating: 5, title: "Comfortable", body: "Simple formula, my skin likes it. Good value.", date: "2026-09-18" },
		],
		pairs: ["pagar-barrier-cream", "pegagan-centella-toner", "sejuk-centella-gel-mask"],
		launched: "2024-04-20",
	},
	{
		slug: "nyamplung-recovery-oil",
		name: "Nyamplung Tamanu Night Oil",
		tagline: "A nourishing night oil for tired, dry skin",
		category: "serum",
		description:
			"Cold-pressed tamanu from Cilacap blended with squalane and vitamin E. Two drops at night and dry, tired-looking skin wakes up softer, more supple and more rested.",
		sizes: [
			{ label: "15 ml", price: 139_000 },
			{ label: "30 ml", price: 219_000 },
		],
		concerns: ["dehydration", "dullness"],
		skinTypes: ["dry", "normal"],
		keyIngredients: [
			{ slug: "tamanu", role: "Nourishes dry patches overnight" },
			{ slug: "squalane", role: "A weightless oil that makes the blend glide" },
			{ slug: "tocopherol", role: "Keeps the oil fresh and skin soft" },
		],
		howTo: {
			when: "PM",
			frequency: "Nightly, or 3 times a week for normal skin",
			steps: [
				"Warm 2 drops between your fingertips",
				"Press over face as the last step, or mix into your moisturiser",
				"Add one more drop on very dry cheeks",
				"Patch test first if you are prone to clogged pores",
			],
		},
		texture: "Light, dry-touch oil",
		fragrance: "Natural, nutty scent from tamanu; no added fragrance",
		finish: "Satin, absorbs within minutes",
		inci: "Squalane, Calophyllum Inophyllum Seed Oil, Caprylic/Capric Triglyceride, Oryza Sativa (Rice) Bran Oil, Tocopherol, Helianthus Annuus (Sunflower) Seed Oil",
		photo: "p-tamanu-oil",
		photoAlt: "An amber dropper bottle on a stone plate with dried baby's breath on a beige backdrop",
		photoPos: "55% 55%",
		gallery: [
			{ src: "b-tamanu", alt: "Tamanu fruit on a nyamplung branch" },
			{ src: "t-oil", alt: "A pool of golden oil on a white surface" },
			{ src: "m-light", alt: "A woman applying oil to her face in soft morning light", pos: "50% 30%" },
		],
		ratings: [131, 32, 8, 3, 2],
		reviews: [
			{ author: "Ratna D.", city: "Bogor", skinType: "dry", age: "45+", rating: 5, title: "Wake up soft", body: "Two drops on top of my cream and my skin is so soft in the morning.", date: "2026-11-11" },
			{ author: "Lia S.", city: "Jakarta", skinType: "normal", age: "35-44", rating: 4, title: "Nice for weekends", body: "I use it three nights a week. The scent is nutty, I got used to it.", date: "2026-10-22" },
			{ author: "Agnes B.", city: "Manado", skinType: "dry", age: "25-34", rating: 5, title: "Not greasy", body: "Absorbs faster than I expected for an oil.", date: "2026-09-26" },
			{ author: "Bima Y.", city: "Malang", skinType: "combination", age: "25-34", rating: 3, title: "Too much for my T-zone", body: "Lovely on my cheeks only. Read the instructions, they warn you.", date: "2026-09-01" },
		],
		pairs: ["pagar-barrier-cream", "nyamplung-cleansing-balm", "beras-rice-essence"],
		launched: "2024-08-05",
	},
	{
		slug: "embun-gel-cream",
		name: "Embun Water Gel Cream",
		tagline: "A weightless gel moisturiser for humid days",
		category: "moisturiser",
		description:
			"Embun means morning dew. This water gel moisturises like a cream but melts like water, so oily and combination skin stays hydrated without feeling heavy in 32 degree heat.",
		sizes: [
			{ label: "30 ml", price: 99_000 },
			{ label: "50 ml", price: 139_000 },
		],
		concerns: ["dehydration", "acne"],
		skinTypes: ["oily", "combination", "normal", "sensitive"],
		keyIngredients: [
			{ slug: "hyaluronic-acid", role: "Delivers water-light hydration" },
			{ slug: "centella", role: "Keeps skin looking calm" },
			{ slug: "niacinamide", role: "2% helps balance shine" },
		],
		howTo: {
			when: "AM and PM",
			frequency: "Daily",
			steps: [
				"Scoop a pea-sized amount after serum",
				"Smooth over face and neck",
				"Wait two minutes before sunscreen in the morning",
				"At night, add a second thin layer on dry areas",
			],
		},
		texture: "Bouncy water gel that breaks into droplets",
		fragrance: "Fragrance-free",
		finish: "Fresh, soft-matte",
		inci: "Aqua, Glycerin, Dimethicone, Niacinamide, Propanediol, Centella Asiatica Extract, Sodium Hyaluronate, Squalane, Betaine, Allantoin, Ammonium Acryloyldimethyltaurate/VP Copolymer, Carbomer, Tromethamine, 1,2-Hexanediol, Ethylhexylglycerin",
		photo: "p-embun-gel",
		photoAlt: "A white cream jar on stacked plinths beside a slender branch",
		photoPos: "45% 60%",
		gallery: [
			{ src: "t-cream", alt: "A swirl of white gel cream on a peach backdrop" },
			{ src: "b-aloe", alt: "Aloe leaves covered in water droplets" },
			{ src: "m-cream", alt: "A woman smoothing moisturiser over her cheek", pos: "50% 40%" },
		],
		ratings: [341, 79, 15, 4, 2],
		reviews: [
			{ author: "Nabila H.", city: "Jakarta", skinType: "oily", age: "18-24", rating: 5, title: "Holy grail gel", body: "The only moisturiser that does not make me look oily by noon. I have repurchased four times.", date: "2026-11-28" },
			{ author: "Michael S.", city: "Surabaya", skinType: "combination", age: "25-34", rating: 5, title: "My partner stole it", body: "Light, no smell, quick to absorb. Now we buy two.", date: "2026-11-06" },
			{ author: "Fitri A.", city: "Medan", skinType: "sensitive", age: "25-34", rating: 4, title: "Gentle", body: "No reaction at all. Slightly not enough at night for me.", date: "2026-10-21" },
			{ author: "Dini R.", city: "Denpasar", skinType: "normal", age: "35-44", rating: 5, title: "Perfect under sunscreen", body: "No pilling under Payung sun fluid.", date: "2026-10-01" },
			{ author: "Yudi P.", city: "Pekanbaru", skinType: "oily", age: "45+", rating: 4, title: "Good for men too", body: "My wife bought it for me. Fast and not sticky.", date: "2026-09-09" },
		],
		pairs: ["payung-daily-sun-fluid", "tenang-centella-serum", "pegagan-centella-toner"],
		badge: "Best seller",
		launched: "2023-11-01",
	},
	{
		slug: "pagar-barrier-cream",
		name: "Pagar Ceramide Barrier Cream",
		tagline: "A rich, comforting cream for dry and stressed skin",
		category: "moisturiser",
		description:
			"Pagar means fence. Ceramides, colloidal oat and tamanu wrap dry, sensitive or over-exfoliated skin in comfort, so it feels supple again by morning, even after a day in AC.",
		sizes: [
			{ label: "30 ml", price: 119_000 },
			{ label: "50 ml", price: 169_000 },
		],
		concerns: ["dehydration", "sensitivity"],
		skinTypes: ["dry", "sensitive", "normal"],
		keyIngredients: [
			{ slug: "ceramides", role: "Refill the lipids that keep skin supple" },
			{ slug: "oat", role: "Comforts dry, itchy-feeling skin" },
			{ slug: "tamanu", role: "Nourishes rough patches overnight" },
		],
		howTo: {
			when: "AM and PM",
			frequency: "Daily; nightly for normal skin",
			steps: [
				"Warm a pea-sized amount between your fingertips",
				"Press over face, starting with the driest areas",
				"Use as the last step at night, or before sunscreen in the morning",
				"On very dry days, mix in a drop of Nyamplung Night Oil",
			],
		},
		texture: "Rich, cushiony cream",
		fragrance: "Fragrance-free",
		finish: "Velvety and comforting",
		inci: "Aqua, Glycerin, Caprylic/Capric Triglyceride, Cetearyl Alcohol, Squalane, Butyrospermum Parkii (Shea) Butter, Avena Sativa (Oat) Kernel Flour, Ceramide NP, Ceramide AP, Ceramide EOP, Phytosphingosine, Cholesterol, Calophyllum Inophyllum Seed Oil, Panthenol, Allantoin, Sodium Lauroyl Lactylate, Carbomer, Xanthan Gum, 1,2-Hexanediol",
		photo: "p-barrier-cream",
		photoAlt: "A frosted cream jar with a bamboo lid beside an olive branch in a glass",
		photoPos: "55% 60%",
		gallery: [
			{ src: "t-cream", alt: "A thick swirl of white cream on a peach backdrop" },
			{ src: "s-linen", alt: "Jars with bamboo lids and a dropper bottle on soft linen" },
			{ src: "m-jar", alt: "Hands holding an open jar of rich cream" },
		],
		ratings: [244, 54, 12, 3, 1],
		reviews: [
			{ author: "Grace L.", city: "Jakarta", skinType: "sensitive", age: "25-34", rating: 5, title: "Rescued my skin", body: "I overdid exfoliating and my skin was stinging. Three nights of this and it felt normal again.", date: "2026-11-24" },
			{ author: "Wati S.", city: "Yogyakarta", skinType: "dry", age: "45+", rating: 5, title: "Rich but not heavy", body: "Lovely in the evening. I wake up with soft skin.", date: "2026-11-01" },
			{ author: "Elsa M.", city: "Bandung", skinType: "normal", age: "35-44", rating: 4, title: "Great night cream", body: "Too rich for my day routine in Jakarta heat, perfect at night.", date: "2026-10-11" },
			{ author: "Intan P.", city: "Batam", skinType: "dry", age: "18-24", rating: 5, title: "No more flakes", body: "My flaky patches around my nose are gone.", date: "2026-09-19" },
		],
		pairs: ["hujan-hydra-serum", "pegagan-centella-toner", "nyamplung-recovery-oil"],
		launched: "2024-01-10",
	},
	{
		slug: "payung-daily-sun-fluid",
		name: "Payung Daily Sun Fluid SPF 50 PA++++",
		tagline: "High protection that feels like nothing in the heat",
		category: "sunscreen",
		description:
			"Payung means umbrella. A watery fluid with SPF 50 PA++++ that sets to a soft, invisible finish, holds up to sweat and humidity, and leaves no white cast on medium and tan skin.",
		sizes: [
			{ label: "30 ml", price: 89_000 },
			{ label: "50 ml", price: 129_000 },
		],
		concerns: ["sun", "dullness", "acne"],
		skinTypes: ["oily", "combination", "normal", "sensitive", "dry"],
		keyIngredients: [
			{ slug: "niacinamide", role: "Balances shine so sunscreen stays fresh" },
			{ slug: "centella", role: "Calms the look of sun-warmed skin" },
			{ slug: "glycerin", role: "Keeps skin hydrated under the filters" },
		],
		howTo: {
			when: "AM",
			frequency: "Every morning, every day, rain or shine",
			steps: [
				"Shake well before use",
				"Apply two finger lengths for face and neck as your last skincare step",
				"Wait two minutes before makeup",
				"Reapply every 2 to 3 hours outdoors, and after sweating or swimming",
			],
		},
		texture: "Watery fluid that sets in about a minute",
		fragrance: "Fragrance-free",
		finish: "Natural, soft-matte, no white cast",
		inci: "Aqua, Ethylhexyl Methoxycinnamate, Butylene Glycol, Diethylamino Hydroxybenzoyl Hexyl Benzoate, Bis-Ethylhexyloxyphenol Methoxyphenyl Triazine, Ethylhexyl Triazone, Niacinamide, Dibutyl Adipate, Silica, Centella Asiatica Extract, Glycerin, Polymethylsilsesquioxane, Panthenol, Tocopherol, Acrylates/C10-30 Alkyl Acrylate Crosspolymer, Tromethamine, 1,2-Hexanediol",
		photo: "p-payung-spf",
		photoAlt: "A white sunscreen tube on a blush ledge with soft palm shadows",
		photoPos: "42% 50%",
		gallery: [
			{ src: "m-sun", alt: "A woman in a hijab and straw hat with dappled sunlight on her face", pos: "50% 30%" },
			{ src: "t-pink", alt: "Drops of fluid sunscreen on a pale surface" },
			{ src: "m-hero", alt: "A woman applying cream to her cheekbone against a pink backdrop", pos: "50% 25%" },
		],
		ratings: [486, 104, 22, 6, 4],
		reviews: [
			{ author: "Salsabila R.", city: "Jakarta", skinType: "oily", age: "18-24", rating: 5, title: "No white cast on tan skin", body: "Finally a sunscreen that does not make me look grey in photos. Lasts through my KRL commute.", date: "2026-11-30" },
			{ author: "Hendra G.", city: "Makassar", skinType: "combination", age: "35-44", rating: 5, title: "Feels like water", body: "I hated sunscreen until this. Now I wear it every day for my motorbike rides.", date: "2026-11-16" },
			{ author: "Puspa A.", city: "Denpasar", skinType: "normal", age: "25-34", rating: 5, title: "Beach approved", body: "Reapplied twice on a Sanur beach day and stayed comfortable. No stinging eyes.", date: "2026-10-28" },
			{ author: "Lestari K.", city: "Surabaya", skinType: "sensitive", age: "45+", rating: 4, title: "Gentle on my skin", body: "No redness. I wish the 50 ml came in a bigger tube.", date: "2026-10-09" },
			{ author: "Arif B.", city: "Medan", skinType: "oily", age: "25-34", rating: 4, title: "Good under the helmet", body: "Does not melt into my eyes when I sweat in the helmet. Slightly shiny by evening.", date: "2026-09-23" },
			{ author: "Kirana S.", city: "Bandung", skinType: "dry", age: "35-44", rating: 5, title: "Not drying", body: "My dry skin is happy with it over Pagar cream.", date: "2026-09-05" },
		],
		pairs: ["embun-gel-cream", "kunyit-glow-serum", "nyamplung-cleansing-balm"],
		badge: "Best seller",
		launched: "2023-11-01",
	},
	{
		slug: "payung-tinted-sun-veil",
		name: "Payung Tinted Sun Veil SPF 50 PA++++",
		tagline: "Mineral-hybrid tint that evens and protects",
		category: "sunscreen",
		description:
			"A sheer, skin-tint sunscreen with zinc oxide and iron oxides in three shades made for Indonesian skin tones. It evens out the look of skin, protects against visible light and sets to a soft-focus finish.",
		sizes: [
			{ label: "Langsat (light-medium), 30 ml", price: 139_000 },
			{ label: "Sawo (medium-tan), 30 ml", price: 139_000 },
			{ label: "Kayu (tan-deep), 30 ml", price: 139_000 },
		],
		concerns: ["sun", "dullness", "sensitivity"],
		skinTypes: ["normal", "combination", "sensitive", "dry", "oily"],
		keyIngredients: [
			{ slug: "zinc-oxide", role: "Mineral protection with no white cast" },
			{ slug: "iron-oxides", role: "A sheer tint that evens out the look of skin" },
			{ slug: "squalane", role: "Keeps the finish comfortable, never cakey" },
		],
		howTo: {
			when: "AM",
			frequency: "Every morning",
			steps: [
				"Shake for five seconds",
				"Dot two finger lengths over face and blend outwards with fingertips or a damp sponge",
				"Build a second thin layer where you want more coverage",
				"Reapply over makeup with a sponge every 2 to 3 hours outdoors",
			],
		},
		texture: "Silky, sheer tinted fluid",
		fragrance: "Fragrance-free",
		finish: "Soft-focus satin",
		inci: "Aqua, Zinc Oxide, Cyclopentasiloxane, Ethylhexyl Methoxycinnamate, Butylene Glycol, Squalane, PEG-10 Dimethicone, Diethylamino Hydroxybenzoyl Hexyl Benzoate, Disteardimonium Hectorite, Niacinamide, Triethoxycaprylylsilane, CI 77491, CI 77492, CI 77499, Tocopherol, 1,2-Hexanediol",
		photo: "p-tinted-fluid",
		photoAlt: "Two pastel yellow and mint tubes standing on a bright pink surface",
		photoPos: "50% 70%",
		gallery: [
			{ src: "t-balm", alt: "A swatch of tinted fluid on warm brown paper" },
			{ src: "m-sun", alt: "A woman in a straw hat with sunlight patterns on her face", pos: "50% 30%" },
			{ src: "s-pink-boxes", alt: "Soft pink bottles and boxes on a blush backdrop" },
		],
		ratings: [173, 41, 12, 4, 2],
		reviews: [
			{ author: "Rani W.", city: "Jakarta", skinType: "combination", age: "25-34", rating: 5, title: "Sawo is my exact shade", body: "Most tints are too pink or too grey. Sawo matches my neck perfectly.", date: "2026-11-19" },
			{ author: "Ika M.", city: "Palembang", skinType: "sensitive", age: "35-44", rating: 5, title: "Replaced my foundation", body: "On weekdays I wear only this and a little concealer.", date: "2026-10-29" },
			{ author: "Tasya N.", city: "Bekasi", skinType: "oily", age: "18-24", rating: 3, title: "A bit dewy for me", body: "Nice colour but I need powder on top by noon.", date: "2026-10-07" },
			{ author: "Lusi H.", city: "Yogyakarta", skinType: "dry", age: "45+", rating: 4, title: "Comfortable", body: "Does not cling to dry patches. Langsat is a good match.", date: "2026-09-17" },
		],
		pairs: ["embun-gel-cream", "tenang-centella-serum", "nyamplung-cleansing-balm"],
		badge: "New",
		launched: "2026-10-01",
	},
	{
		slug: "pantai-body-sun-lotion",
		name: "Pantai Body Sun Lotion SPF 30",
		tagline: "Light, non-sticky sun lotion for arms, neck and legs",
		category: "sunscreen",
		description:
			"A quick-absorbing body lotion with SPF 30 PA+++ and aloe for every bit of skin your face sunscreen misses. It glides on, does not stick to clothes and is water resistant for 40 minutes.",
		sizes: [
			{ label: "100 ml", price: 109_000 },
			{ label: "200 ml", price: 179_000 },
		],
		concerns: ["sun", "dehydration"],
		skinTypes: ["oily", "combination", "normal", "dry", "sensitive"],
		keyIngredients: [
			{ slug: "aloe-vera", role: "Cools and refreshes sun-warmed skin" },
			{ slug: "panthenol", role: "Keeps skin comfortable after a beach day" },
			{ slug: "tocopherol", role: "An antioxidant that softens skin" },
		],
		howTo: {
			when: "AM",
			frequency: "Before going outdoors",
			steps: [
				"Shake well",
				"Apply generously to exposed skin 15 minutes before sun exposure",
				"Reapply after 40 minutes of swimming or heavy sweating",
				"Reapply at least every 2 hours outdoors",
			],
		},
		texture: "Light lotion, quick to absorb",
		fragrance: "Light coconut and sea-salt scent",
		finish: "Dry-touch, non-sticky",
		inci: "Aqua, Ethylhexyl Methoxycinnamate, Ethylhexyl Salicylate, Butyl Methoxydibenzoylmethane, Octocrylene, Glycerin, Aloe Barbadensis Leaf Juice, Panthenol, Silica, Tocopherol, Acrylates/C10-30 Alkyl Acrylate Crosspolymer, Parfum, Phenoxyethanol, Ethylhexylglycerin",
		photo: "p-body-sun",
		photoAlt: "A mint lotion bottle half buried in pale sand under bright sun",
		photoPos: "50% 50%",
		gallery: [
			{ src: "b-aloe", alt: "Aloe vera leaves with water droplets" },
			{ src: "t-lotion", alt: "A swirl of white lotion" },
			{ src: "m-sun", alt: "A woman in a straw hat outdoors in sunlight", pos: "50% 30%" },
		],
		ratings: [96, 28, 7, 2, 1],
		reviews: [
			{ author: "Dodi S.", city: "Denpasar", skinType: "oily", age: "25-34", rating: 5, title: "Surf session approved", body: "Does not sting my eyes in the water and does not feel sticky after.", date: "2026-11-08" },
			{ author: "Mega L.", city: "Makassar", skinType: "normal", age: "35-44", rating: 4, title: "Kids like the smell", body: "We use it for the whole family on weekends.", date: "2026-10-18" },
			{ author: "Yuni T.", city: "Jakarta", skinType: "dry", age: "45+", rating: 4, title: "Light", body: "Absorbs well. I add body lotion at night.", date: "2026-09-29" },
		],
		pairs: ["payung-daily-sun-fluid", "hujan-hydra-serum", "sejuk-centella-gel-mask"],
		launched: "2025-03-01",
	},
	{
		slug: "kaolin-kunyit-clay-mask",
		name: "Kaolin Kunyit Clay Mask",
		tagline: "A 10-minute clay mask for clearer-looking pores",
		category: "mask",
		description:
			"Belitung kaolin, turmeric and 3% lactic acid in a creamy clay that soaks up excess oil and smooths texture. Ten minutes twice a week and pores look clearer and skin looks brighter.",
		sizes: [
			{ label: "75 ml", price: 129_000 },
		],
		concerns: ["acne", "dullness"],
		skinTypes: ["oily", "combination", "normal"],
		keyIngredients: [
			{ slug: "kaolin", role: "Soaks up oil and lifts away grime from pores" },
			{ slug: "turmeric", role: "Brings a rested glow" },
			{ slug: "lactic-acid", role: "Gently smooths rough texture" },
		],
		howTo: {
			when: "PM",
			frequency: "Twice a week",
			steps: [
				"Apply an even layer to clean, dry skin, avoiding eyes and lips",
				"Leave for 8 to 10 minutes; do not let it crack completely",
				"Rinse with lukewarm water and a soft cloth",
				"Follow with toner and moisturiser; wear sunscreen the next morning",
			],
		},
		texture: "Creamy, mousse-like clay",
		fragrance: "Fragrance-free; an earthy note from clay and kunyit",
		finish: "Smooth, matte, refreshed",
		inci: "Aqua, Kaolin, Glycerin, Bentonite, Lactic Acid, Curcuma Longa (Turmeric) Root Extract, Salicylic Acid, Centella Asiatica Extract, Allantoin, Sodium Hydroxide, Xanthan Gum, 1,2-Hexanediol, Caprylyl Glycol",
		photo: "p-clay-mask",
		photoAlt: "An open jar of clay mask with its lid beside it on a white surface",
		photoPos: "45% 50%",
		gallery: [
			{ src: "m-clay", alt: "A smiling woman brushing a clay mask onto her face", pos: "50% 35%" },
			{ src: "b-turmeric", alt: "Fresh turmeric roots on a wooden plate" },
			{ src: "t-balm", alt: "A dollop of creamy clay on brown paper" },
		],
		ratings: [208, 46, 11, 3, 2],
		reviews: [
			{ author: "Okta R.", city: "Jakarta", skinType: "oily", age: "18-24", rating: 5, title: "Nose looks so clean", body: "Twice a week and my nose pores look clearer. No tightness after.", date: "2026-11-23" },
			{ author: "Beni H.", city: "Bandung", skinType: "combination", age: "25-34", rating: 5, title: "Does not stain", body: "Turmeric does not leave yellow on the sink or my towel.", date: "2026-11-04" },
			{ author: "Sari P.", city: "Semarang", skinType: "normal", age: "35-44", rating: 4, title: "Gentle clay", body: "I use it on my T-zone only. Skin is smoother.", date: "2026-10-15" },
			{ author: "Wina D.", city: "Pekanbaru", skinType: "sensitive", age: "25-34", rating: 3, title: "Slight tingle", body: "Tingled a little because of the lactic acid. Fine once a week.", date: "2026-09-25" },
		],
		pairs: ["tenang-centella-serum", "padi-rice-water-cleanser", "embun-gel-cream"],
		launched: "2024-05-01",
	},
	{
		slug: "malam-rice-sleeping-mask",
		name: "Malam Rice Sleeping Mask",
		tagline: "An overnight mask for softer, brighter mornings",
		category: "mask",
		description:
			"A cushiony overnight mask with fermented rice, niacinamide and ceramides. Smooth it on as your last step and wake up to skin that looks brighter and feels like it slept eight hours.",
		sizes: [
			{ label: "50 ml", price: 139_000 },
			{ label: "80 ml", price: 199_000 },
		],
		concerns: ["dullness", "dehydration"],
		skinTypes: ["dry", "normal", "combination", "sensitive"],
		keyIngredients: [
			{ slug: "rice-water", role: "Softens and brightens overnight" },
			{ slug: "niacinamide", role: "Evens out the look of tone" },
			{ slug: "ceramides", role: "Locks in moisture while you sleep" },
		],
		howTo: {
			when: "PM",
			frequency: "Two to three nights a week",
			steps: [
				"Use as the last step of your evening routine",
				"Smooth a thin, even layer over face",
				"Leave on overnight; it will not transfer much to your pillow once set",
				"Rinse off in the morning with Padi Gel Cleanser",
			],
		},
		texture: "Soft, cushiony gel-cream",
		fragrance: "Fragrance-free",
		finish: "Dewy, sets in five minutes",
		inci: "Aqua, Oryza Sativa (Rice) Ferment Filtrate, Glycerin, Niacinamide, Butylene Glycol, Squalane, Cetearyl Alcohol, Ceramide NP, Panthenol, Oryza Sativa (Rice) Bran Extract, Sodium Hyaluronate, Carbomer, Tromethamine, 1,2-Hexanediol",
		photo: "p-sleeping-mask",
		photoAlt: "A white tube and a blush jar on a pale ledge with palm leaf shadows",
		photoPos: "50% 50%",
		gallery: [
			{ src: "t-cream", alt: "A swirl of cushiony white cream on peach" },
			{ src: "b-rice", alt: "White rice in a speckled bowl" },
			{ src: "m-sheet", alt: "A woman relaxing with a hydrating mask on, eyes closed, against a pink backdrop" },
		],
		ratings: [154, 39, 9, 2, 1],
		reviews: [
			{ author: "Vania K.", city: "Jakarta", skinType: "dry", age: "25-34", rating: 5, title: "Wake up glowing", body: "Skin looks so fresh in the morning. Does not stick to my pillowcase.", date: "2026-11-22" },
			{ author: "Ani S.", city: "Surabaya", skinType: "normal", age: "45+", rating: 5, title: "Weekly treat", body: "My Sunday night ritual. Lovely texture.", date: "2026-10-26" },
			{ author: "Ratih P.", city: "Bogor", skinType: "combination", age: "35-44", rating: 4, title: "Nice on cheeks", body: "I skip my T-zone and use it on my cheeks only.", date: "2026-10-02" },
			{ author: "Mira T.", city: "Medan", skinType: "sensitive", age: "18-24", rating: 4, title: "No irritation", body: "Calm skin in the morning, no breakouts.", date: "2026-09-14" },
		],
		pairs: ["beras-rice-essence", "kunyit-glow-serum", "nyamplung-cleansing-balm"],
		launched: "2025-07-15",
	},
	{
		slug: "sejuk-centella-gel-mask",
		name: "Sejuk Centella Cooling Gel Mask",
		tagline: "A cooling gel mask for hot, flushed skin",
		category: "mask",
		description:
			"Sejuk means cool. A jelly mask with centella, aloe and panthenol that cools on contact and calms the look of redness after a long day in the sun or a sweaty workout.",
		sizes: [
			{ label: "75 ml", price: 119_000 },
		],
		concerns: ["sensitivity", "sun", "dehydration"],
		skinTypes: ["sensitive", "oily", "combination", "normal", "dry"],
		keyIngredients: [
			{ slug: "centella", role: "Calms the look of redness" },
			{ slug: "aloe-vera", role: "Cools on contact" },
			{ slug: "panthenol", role: "Comforts skin after sun" },
		],
		howTo: {
			when: "PM",
			frequency: "Whenever skin feels hot or stressed, up to daily",
			steps: [
				"Keep it in the fridge for an extra cool feel",
				"Apply a thick layer to clean skin",
				"Leave for 10 to 15 minutes",
				"Tissue off the excess and press the rest in",
			],
		},
		texture: "Wobbly, cooling jelly",
		fragrance: "Fragrance-free",
		finish: "Cool, calm and hydrated",
		inci: "Aqua, Centella Asiatica Leaf Water, Glycerin, Aloe Barbadensis Leaf Juice, Panthenol, Madecassoside, Allantoin, Betaine, Sodium Hyaluronate, Carbomer, Tromethamine, 1,2-Hexanediol, Ethylhexylglycerin",
		photo: "p-gel-mask",
		photoAlt: "An olive green tube lying on crumpled brown paper",
		photoPos: "50% 45%",
		gallery: [
			{ src: "b-centella", alt: "Centella leaves growing densely" },
			{ src: "t-gel", alt: "Clear cooling jelly with bubbles" },
			{ src: "m-sheet", alt: "A woman relaxing with a cooling mask against a pink backdrop" },
		],
		ratings: [119, 30, 6, 2, 1],
		reviews: [
			{ author: "Cindy A.", city: "Denpasar", skinType: "sensitive", age: "25-34", rating: 5, title: "After-beach must", body: "From the fridge onto my hot face after a day at the beach. Pure relief.", date: "2026-11-13" },
			{ author: "Rahmat F.", city: "Jakarta", skinType: "oily", age: "25-34", rating: 4, title: "Post-futsal mask", body: "My face is always red after futsal. This calms it in 15 minutes.", date: "2026-10-20" },
			{ author: "Nina B.", city: "Bandung", skinType: "dry", age: "35-44", rating: 4, title: "Refreshing", body: "Lovely, but I need cream after.", date: "2026-09-22" },
		],
		pairs: ["pegagan-centella-toner", "pagar-barrier-cream", "pantai-body-sun-lotion"],
		badge: "New",
		launched: "2026-09-10",
	},
	{
		slug: "embun-mini-trio",
		name: "Embun Travel Trio",
		tagline: "Cleanser, gel cream and SPF in cabin-friendly minis",
		category: "moisturiser",
		description:
			"Our three most-loved basics in 30 ml minis that fit a cabin bag: Padi Gel Cleanser, Embun Water Gel Cream and Payung Daily Sun Fluid. A simple way to try Seri Skin, or to keep your routine on a trip to Labuan Bajo.",
		sizes: [
			{ label: "3 x 30 ml", price: 149_000 },
		],
		concerns: ["dehydration", "sun", "acne"],
		skinTypes: ["oily", "combination", "normal", "sensitive"],
		keyIngredients: [
			{ slug: "rice-water", role: "In the cleanser: softens as it cleans" },
			{ slug: "hyaluronic-acid", role: "In the gel cream: light hydration" },
			{ slug: "niacinamide", role: "In the gel cream and SPF: balances shine" },
		],
		howTo: {
			when: "AM and PM",
			frequency: "Daily",
			steps: [
				"Cleanse with Padi Gel Cleanser and pat dry",
				"Smooth on a pea-sized amount of Embun Water Gel Cream",
				"In the morning, finish with two finger lengths of Payung Sun Fluid",
				"Each mini lasts about three weeks of daily use",
			],
		},
		texture: "Gel cleanser, water gel cream and watery sun fluid",
		fragrance: "All three are fragrance-free",
		finish: "Fresh and soft-matte",
		inci: "Padi Gel Cleanser, Embun Water Gel Cream and Payung Daily Sun Fluid: see each product page for the full list",
		photo: "s-pink-boxes",
		photoAlt: "Soft pink bottles and boxes grouped on a blush backdrop",
		photoPos: "50% 50%",
		gallery: [
			{ src: "s-flatlay", alt: "Dropper bottles and jars arranged on linen in soft shadow" },
			{ src: "t-cream", alt: "A swirl of white gel cream" },
			{ src: "m-mirror", alt: "A woman checking her skin in a hand mirror", pos: "60% 40%" },
		],
		ratings: [87, 22, 5, 1, 1],
		reviews: [
			{ author: "Aldi M.", city: "Jakarta", skinType: "oily", age: "25-34", rating: 5, title: "Perfect for business trips", body: "Fits in my toiletry bag and lasted a two-week trip to Makassar.", date: "2026-11-17" },
			{ author: "Tika S.", city: "Surabaya", skinType: "combination", age: "18-24", rating: 5, title: "Great way to try the brand", body: "Bought the full sizes of all three after this.", date: "2026-10-24" },
			{ author: "Hesti W.", city: "Malang", skinType: "sensitive", age: "35-44", rating: 4, title: "Nice gift", body: "Gave one to my sister too. Pretty packaging.", date: "2026-09-30" },
		],
		pairs: ["padi-rice-water-cleanser", "embun-gel-cream", "payung-daily-sun-fluid"],
		launched: "2025-11-20",
	},
];

export const productBySlug = (slug: string): Product => {
	const found = PRODUCTS.find((item) => item.slug === slug);
	if (!found) throw new Error(`Unknown product ${slug}`);
	return found;
};

export const categoryLabel = (id: Category): string => CATEGORIES.find((item) => item.id === id)?.label ?? id;
export const concernLabel = (id: Concern): string => CONCERNS.find((item) => item.id === id)?.label ?? id;
export const skinTypeLabel = (id: SkinType): string => SKIN_TYPES.find((item) => item.id === id)?.label ?? id;

/** Average rating and review count from the stored distribution. */
export function ratingOf(product: Product): { value: number; count: number } {
	const count = product.ratings.reduce((sum, n) => sum + n, 0);
	const total = product.ratings.reduce((sum, n, index) => sum + n * (5 - index), 0);
	return { value: Math.round((total / count) * 10) / 10, count };
}

export const fromPrice = (product: Product): number => Math.min(...product.sizes.map((size) => size.price));

export const productPath = (product: Product | string): string =>
	`/products/${typeof product === "string" ? product : product.slug}/`;

export const productsWithIngredient = (slug: string): Product[] =>
	PRODUCTS.filter((product) => product.keyIngredients.some((item) => item.slug === slug) || inciMentions(product, slug));

const INCI_MATCH: Record<string, RegExp> = {
	allantoin: /Allantoin/,
	"aloe-vera": /Aloe Barbadensis/,
	"ascorbyl-glucoside": /Ascorbyl Glucoside/,
	betaine: /\bBetaine\b/,
	ceramides: /Ceramide/,
	centella: /Centella Asiatica/,
	glycerin: /\bGlycerin\b/,
	"hyaluronic-acid": /Hyalur/,
	"iron-oxides": /CI 7749/,
	kaolin: /Kaolin/,
	"lactic-acid": /Lactic Acid/,
	madecassoside: /Madecassoside/,
	niacinamide: /Niacinamide/,
	oat: /Avena Sativa/,
	panthenol: /Panthenol/,
	"rice-water": /Oryza Sativa \(Rice\) Ferment/,
	"salicylic-acid": /Salicylic Acid/,
	squalane: /Squalane/,
	tamanu: /Calophyllum/,
	tocopherol: /Tocopherol/,
	"tranexamic-acid": /Tranexamic/,
	turmeric: /Curcuma Longa/,
	"zinc-oxide": /Zinc Oxide/,
	"zinc-pca": /Zinc PCA/,
};

function inciMentions(product: Product, slug: string): boolean {
	const pattern = INCI_MATCH[slug];
	return pattern ? pattern.test(product.inci) : false;
}
