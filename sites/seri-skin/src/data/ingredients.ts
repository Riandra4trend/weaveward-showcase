/** The A to Z ingredient glossary. Claims are cosmetic: how an ingredient makes skin look and feel. */
export interface Ingredient {
	slug: string;
	name: string;
	/** INCI name or common alias. */
	aka: string;
	/** One-line summary used on product pages. */
	short: string;
	does: string;
	suits: string;
	/** Grown or sourced in Indonesia. */
	local?: string;
}

export const INGREDIENTS: Ingredient[] = [
	{
		slug: "allantoin",
		name: "Allantoin",
		aka: "Allantoin",
		short: "Softens rough patches and soothes the look of tight skin",
		does: "A gentle skin-conditioning ingredient that softens rough, flaky patches and helps skin feel comfortable after cleansing or shaving.",
		suits: "Every skin type, especially skin that feels tight or looks flaky around the nose and brows.",
	},
	{
		slug: "aloe-vera",
		name: "Aloe vera",
		aka: "Aloe Barbadensis Leaf Juice",
		short: "Cools and refreshes with a watery, weightless feel",
		does: "Adds a light layer of hydration and a cooling feel, which makes it a good base for gels worn in heat.",
		suits: "Oily, combination and sun-warmed skin that wants moisture without weight.",
		local: "Grown in Pontianak, West Kalimantan",
	},
	{
		slug: "ascorbyl-glucoside",
		name: "Ascorbyl glucoside",
		aka: "A stable vitamin C derivative",
		short: "Brightens a dull look without the sting of pure vitamin C",
		does: "A stable form of vitamin C that helps skin look brighter and more even over a few weeks. Gentler and far less likely to oxidise in a hot bathroom than L-ascorbic acid.",
		suits: "Dull or uneven-looking skin, including skin that finds pure vitamin C too strong.",
	},
	{
		slug: "betaine",
		name: "Betaine",
		aka: "Betaine, from sugar beet",
		short: "Holds water in the skin and softens foaming cleansers",
		does: "A humectant that draws water into the top layers of skin and makes cleansers feel less stripping.",
		suits: "Every skin type; especially useful in cleansers for dry and sensitive skin.",
	},
	{
		slug: "ceramides",
		name: "Ceramides",
		aka: "Ceramide NP, AP and EOP",
		short: "Refill the lipids that keep skin feeling supple",
		does: "Lipids that skin makes naturally. Topped up in a cream, they help skin hold on to moisture so it feels soft rather than tight, even in air-conditioned rooms.",
		suits: "Dry, dehydrated and easily irritated skin, and anyone spending long hours in AC.",
	},
	{
		slug: "centella",
		name: "Centella asiatica",
		aka: "Pegagan, gotu kola",
		short: "Calms the look of redness and comforts stressed skin",
		does: "A creeping herb whose extract and actives (madecassoside, asiaticoside) help skin look calmer and less red, and feel comfortable after sun, sweat or a strong active.",
		suits: "Sensitive, acne-prone and reactive skin; anyone whose skin looks flushed after a commute.",
		local: "Grown by partner farmers in Probolinggo, East Java",
	},
	{
		slug: "glycerin",
		name: "Glycerin",
		aka: "Glycerin, plant derived",
		short: "The reliable humectant that keeps skin feeling hydrated",
		does: "One of the most studied humectants in skincare. It pulls water into the skin and keeps it feeling soft and supple.",
		suits: "Every skin type.",
	},
	{
		slug: "hyaluronic-acid",
		name: "Hyaluronic acid",
		aka: "Sodium Hyaluronate, three molecular weights",
		short: "Plumps the look of dehydrated skin in seconds",
		does: "A humectant that holds many times its weight in water. We use three sizes so skin looks plump at the surface and feels hydrated for longer.",
		suits: "Dehydrated skin of every type, including oily skin that still feels tight.",
	},
	{
		slug: "iron-oxides",
		name: "Iron oxides",
		aka: "CI 77491, CI 77492, CI 77499",
		short: "Mineral pigments that tint and help with visible light",
		does: "The pigments that give a tinted sunscreen its colour. They blur unevenness and add protection against visible light.",
		suits: "Anyone who wants a skin-tint finish; our tints are matched to medium and tan Indonesian skin tones.",
	},
	{
		slug: "kaolin",
		name: "Kaolin",
		aka: "White clay",
		short: "Soaks up excess oil without drying skin out",
		does: "A soft white clay that absorbs surface oil and lifts away grime, so pores look clearer and skin looks matte.",
		suits: "Oily and combination skin; use on the T-zone only if your cheeks are dry.",
		local: "Mined in Belitung, Bangka Belitung Islands",
	},
	{
		slug: "lactic-acid",
		name: "Lactic acid",
		aka: "An alpha hydroxy acid (AHA)",
		short: "Smooths texture with a gentle, hydrating exfoliation",
		does: "A mild AHA that loosens dull surface cells so skin looks smoother and brighter. Larger than glycolic acid, so it works more gently.",
		suits: "Dull and rough-textured skin. Skip it on days your skin feels sensitive, and always wear sunscreen the next morning.",
	},
	{
		slug: "madecassoside",
		name: "Madecassoside",
		aka: "A purified active from centella",
		short: "The calming heart of centella, in a concentrated form",
		does: "One of the actives in centella, isolated so we can dose it precisely. It helps skin look calmer and feel more resilient.",
		suits: "Reactive and sensitive skin, and skin that looks red around blemishes.",
	},
	{
		slug: "niacinamide",
		name: "Niacinamide",
		aka: "Vitamin B3",
		short: "Refines the look of pores and balances shine",
		does: "A versatile vitamin that helps pores look smaller, evens out the look of tone and balances visible oil through a long humid day.",
		suits: "Oily, combination and acne-prone skin; at 5% it suits most sensitive skin too.",
	},
	{
		slug: "oat",
		name: "Colloidal oat",
		aka: "Avena Sativa Kernel Flour",
		short: "Comforts dry, itchy-feeling skin",
		does: "Finely milled oat that forms a soft film on skin and helps it feel comforted and less itchy.",
		suits: "Dry, sensitive and easily irritated skin.",
	},
	{
		slug: "panthenol",
		name: "Panthenol",
		aka: "Pro-vitamin B5",
		short: "Hydrates and soothes skin after sun or a strong active",
		does: "Turns into vitamin B5 in the skin, where it helps keep moisture in and makes skin feel calm and smooth.",
		suits: "Every skin type, especially skin that feels warm and tight after time in the sun.",
	},
	{
		slug: "rice-water",
		name: "Rice water",
		aka: "Oryza Sativa Ferment Filtrate, beras",
		short: "Softens and brightens, the old way and the measured way",
		does: "Fermented rice water is rich in amino acids and minerals that help skin look brighter and feel softer. Indonesian grandmothers rinsed with it; we ferment it so every batch is the same.",
		suits: "Dull, dry and normal skin; gentle enough for sensitive skin.",
		local: "Rice from cooperatives in Karawang, West Java",
	},
	{
		slug: "salicylic-acid",
		name: "Salicylic acid",
		aka: "A beta hydroxy acid (BHA), 0.5%",
		short: "Clears out pores so they look less congested",
		does: "An oil-soluble exfoliant that works inside the pore, so skin looks clearer and blackheads look less obvious. We keep it at a gentle 0.5% in a rinse-off clay mask.",
		suits: "Oily and acne-prone skin. Avoid on broken skin.",
	},
	{
		slug: "squalane",
		name: "Squalane",
		aka: "Squalane, from olives",
		short: "A weightless oil that softens without feeling greasy",
		does: "A stable, skin-similar oil that softens and seals in moisture with no greasy film.",
		suits: "Every skin type, including oily skin in small amounts.",
	},
	{
		slug: "tamanu",
		name: "Tamanu oil",
		aka: "Calophyllum Inophyllum Seed Oil, nyamplung",
		short: "A rich coastal oil that nourishes and comforts",
		does: "Pressed from the nut of the nyamplung tree that lines Indonesian beaches. It is rich in fatty acids that nourish dry patches and help skin feel comforted.",
		suits: "Dry and dehydrated skin, and tired-looking skin that needs nourishment. Patch test if you are prone to clogged pores.",
		local: "Cold-pressed in Cilacap, Central Java",
	},
	{
		slug: "tocopherol",
		name: "Vitamin E",
		aka: "Tocopherol",
		short: "An antioxidant that protects oils and softens skin",
		does: "An antioxidant that keeps plant oils fresh and helps skin feel soft and smooth.",
		suits: "Every skin type.",
	},
	{
		slug: "tranexamic-acid",
		name: "Tranexamic acid",
		aka: "Tranexamic Acid, 2%",
		short: "Fades the look of dark marks left by blemishes and sun",
		does: "Helps the look of dark marks and uneven patches fade over 8 to 12 weeks of daily use, alongside daily sunscreen.",
		suits: "Uneven, dull-looking skin and marks left after blemishes. Suits most skin types.",
	},
	{
		slug: "turmeric",
		name: "Turmeric",
		aka: "Curcuma Longa Root Extract, kunyit",
		short: "Brings a warm, rested glow to dull-looking skin",
		does: "Kunyit has been part of Javanese beauty rituals for centuries. Our clear, non-staining extract helps skin look brighter and more rested.",
		suits: "Dull or tired-looking skin of every type.",
		local: "Grown in Wonogiri, Central Java",
	},
	{
		slug: "zinc-oxide",
		name: "Zinc oxide",
		aka: "Zinc Oxide, non-nano",
		short: "A mineral UV filter that covers UVA and UVB",
		does: "A mineral filter that protects against both UVA and UVB. Ours is coated and finely dispersed so it leaves no white cast on medium and tan skin.",
		suits: "Sensitive skin that reacts to some chemical filters, and anyone wanting a mineral option.",
	},
	{
		slug: "zinc-pca",
		name: "Zinc PCA",
		aka: "Zinc Pyrrolidone Carboxylate",
		short: "Keeps shine in check through humid afternoons",
		does: "Helps balance the look of oil so skin stays fresher for longer in humid weather.",
		suits: "Oily, combination and acne-prone skin.",
	},
];

export const ingredientBySlug = (slug: string): Ingredient => {
	const found = INGREDIENTS.find((item) => item.slug === slug);
	if (!found) throw new Error(`Unknown ingredient ${slug}`);
	return found;
};
