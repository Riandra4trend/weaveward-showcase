import { type Concern, productBySlug, type SkinType } from "./products";

/** Routine bundles: full-size products in order of use, sold together at a saving. */
export interface Bundle {
	slug: string;
	name: string;
	tagline: string;
	description: string;
	concern: Concern;
	skinTypes: SkinType[];
	/** Product slugs in order of use. */
	items: string[];
	/** Percentage off the combined price of the smallest sizes. */
	discount: number;
	photo: string;
	photoAlt: string;
	tone: "blush" | "sage" | "sand";
	minutes: number;
}

export const BUNDLES: Bundle[] = [
	{
		slug: "humid-day-starter",
		name: "The Humid Day Starter",
		tagline: "Four steps, five minutes, fresh until evening",
		description:
			"Everything a first routine needs in tropical weather: a gentle gel cleanser, a calming toner, a weightless gel cream and the sunscreen people actually want to wear.",
		concern: "sun",
		skinTypes: ["oily", "combination", "normal"],
		items: ["padi-rice-water-cleanser", "pegagan-centella-toner", "embun-gel-cream", "payung-daily-sun-fluid"],
		discount: 15,
		photo: "s-pink-boxes",
		photoAlt: "Soft pink bottles and boxes grouped on a blush backdrop",
		tone: "blush",
		minutes: 5,
	},
	{
		slug: "clear-days-set",
		name: "Clear Days Set",
		tagline: "For oily, breakout-prone skin that hates heavy textures",
		description:
			"Niacinamide and zinc to balance shine, a clay mask twice a week for pores, and a water gel that hydrates without clogging. Calm, clearer-looking skin in a humid city.",
		concern: "acne",
		skinTypes: ["oily", "combination"],
		items: ["padi-rice-water-cleanser", "tenang-centella-serum", "embun-gel-cream", "kaolin-kunyit-clay-mask"],
		discount: 15,
		photo: "s-droppers",
		photoAlt: "Three dropper bottles standing in soft daylight",
		tone: "sage",
		minutes: 4,
	},
	{
		slug: "glow-edit",
		name: "The Glow Edit",
		tagline: "Rice, turmeric and daily SPF for a brighter, even look",
		description:
			"Our brightening trio with the sunscreen that makes it work. Rice ferment softens, kunyit and vitamin C brighten, and the sleeping mask wakes skin up on the nights you need it.",
		concern: "dullness",
		skinTypes: ["normal", "dry", "combination"],
		items: ["beras-rice-essence", "kunyit-glow-serum", "malam-rice-sleeping-mask", "payung-daily-sun-fluid"],
		discount: 18,
		photo: "s-flatlay",
		photoAlt: "Dropper bottles and jars with bamboo lids arranged on linen",
		tone: "sand",
		minutes: 6,
	},
	{
		slug: "calm-skin-kit",
		name: "Calm Skin Kit",
		tagline: "Fewer ingredients, more comfort for reactive skin",
		description:
			"For skin that stings, flushes or flakes. A balm that cleanses without friction, centella to calm the look of redness and ceramides to make skin feel resilient again.",
		concern: "sensitivity",
		skinTypes: ["sensitive", "dry"],
		items: ["nyamplung-cleansing-balm", "pegagan-centella-toner", "tenang-centella-serum", "pagar-barrier-cream"],
		discount: 15,
		photo: "s-linen",
		photoAlt: "Jars with bamboo lids and a dropper bottle resting on soft linen",
		tone: "sage",
		minutes: 6,
	},
	{
		slug: "thirst-quench",
		name: "Thirst Quench",
		tagline: "For skin that feels tight after a day in air conditioning",
		description:
			"Hyaluronic acid layered under ceramides, with a cooling gel mask for the evenings your skin feels hot and tight. Bouncy, comfortable skin from office to commute.",
		concern: "dehydration",
		skinTypes: ["dry", "normal", "sensitive"],
		items: ["padi-rice-water-cleanser", "hujan-hydra-serum", "pagar-barrier-cream", "sejuk-centella-gel-mask"],
		discount: 15,
		photo: "m-jar",
		photoAlt: "Hands holding an open jar of rich cream against a pink backdrop",
		tone: "blush",
		minutes: 5,
	},
];

/** The combined price of the smallest size of each product. */
export function bundleValue(bundle: Bundle): number {
	return bundle.items.reduce((sum, slug) => sum + Math.min(...productBySlug(slug).sizes.map((size) => size.price)), 0);
}

/** The bundle price, rounded down to the nearest Rp 1.000. */
export function bundlePrice(bundle: Bundle): number {
	return Math.floor((bundleValue(bundle) * (100 - bundle.discount)) / 100 / 1000) * 1000;
}

export const bundlePath = (bundle: Bundle): string => `/routines/#${bundle.slug}`;
