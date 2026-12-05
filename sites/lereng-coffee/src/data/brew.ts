export interface BrewStep {
	title: string;
	text: string;
	/** Seconds this step runs on the timer; 0 means a preparation step without a timer. */
	seconds: number;
	/** Share of the total water poured by the end of this step, used to show a target weight. */
	waterShare?: number;
}

export interface BrewGuide {
	slug: "v60" | "french-press" | "tubruk";
	name: string;
	title: string;
	short: string;
	intro: string;
	photo: string;
	photoAlt: string;
	difficulty: "Easy" | "Steady hand";
	totalTime: string;
	/** ISO 8601 duration for HowTo. */
	totalTimeIso: string;
	ratio: number;
	ratioRange: [number, number];
	dose: number;
	temp: string;
	grind: string;
	yields: string;
	tools: string[];
	supplies: string[];
	steps: BrewStep[];
	tips: string[];
	coffees: string[];
	gear: string[];
}

export const GUIDES: BrewGuide[] = [
	{
		slug: "v60",
		name: "V60 pour-over",
		title: "How to brew V60 pour-over coffee",
		short: "Clean and bright. Three slow pours bring out fruit and florals.",
		intro:
			"A cone dripper rewards a steady hand with the clearest cup of all. This is the recipe our brew bar uses for every light roast: 15 g of coffee, 240 g of water at 92 degrees, done in about three minutes.",
		photo: "brew-v60",
		photoAlt: "Coffee brewing through a white dripper on a black scale with a kettle behind it",
		difficulty: "Steady hand",
		totalTime: "About 4 minutes",
		totalTimeIso: "PT4M",
		ratio: 16,
		ratioRange: [14, 18],
		dose: 15,
		temp: "92 to 94 degrees",
		grind: "Medium fine, like table salt",
		yields: "1 large cup, about 210 ml",
		tools: ["Cone dripper and paper filter", "Gooseneck kettle", "Brew scale", "Grinder", "Server or mug"],
		supplies: ["15 g light or light-medium roast coffee", "240 g filtered water plus extra for rinsing"],
		steps: [
			{ title: "Rinse the filter", text: "Fold the paper seam, set it in the dripper and rinse with hot water to remove paper taste and warm the cone. Pour the rinse water away.", seconds: 0 },
			{ title: "Add coffee and tare", text: "Grind 15 g medium fine, tip it in, shake level and set the scale to zero.", seconds: 0 },
			{ title: "Bloom", text: "Pour 45 g of water in a spiral to wet every ground. Watch it rise and bubble as carbon dioxide escapes.", seconds: 45, waterShare: 0.19 },
			{ title: "First pour", text: "Pour in slow circles from the centre outward until the scale reads 140 g. Avoid pouring directly on the paper.", seconds: 45, waterShare: 0.58 },
			{ title: "Second pour", text: "Once the level drops a finger's width, pour again in circles up to 240 g.", seconds: 40, waterShare: 1 },
			{ title: "Drawdown", text: "Give the dripper a gentle swirl so the bed lands flat. Let it drain; it should finish between 2:45 and 3:15.", seconds: 60, waterShare: 1 },
		],
		tips: [
			"Finished faster than 2:30 and tastes sour: grind finer",
			"Took longer than 3:30 and tastes bitter or dry: grind coarser",
			"Light roasts like water just off the boil; darker roasts prefer 90 degrees",
		],
		coffees: ["kerinci-kayu-aro-honey", "flores-bajawa-natural", "kintamani-washed"],
		gear: ["ceramic-cone-dripper", "gooseneck-electric-kettle", "brew-scale-timer"],
	},
	{
		slug: "french-press",
		name: "French press",
		title: "How to brew French press coffee",
		short: "Rich and full bodied, and almost impossible to get wrong.",
		intro:
			"A press steeps the coffee in all of its water, so you get a heavy, rounded cup with all the oils left in. Our method adds a gentle crust break and a long settle so the cup is rich but not muddy.",
		photo: "brew-press",
		photoAlt: "A hand pressing the plunger of a French press filled with coffee on a wooden surface",
		difficulty: "Easy",
		totalTime: "About 9 minutes",
		totalTimeIso: "PT9M",
		ratio: 15,
		ratioRange: [12, 17],
		dose: 30,
		temp: "94 degrees, about 30 seconds off the boil",
		grind: "Coarse, like raw sugar",
		yields: "2 cups, about 420 ml",
		tools: ["French press", "Kettle", "Scale", "Grinder", "Two spoons"],
		supplies: ["30 g medium or medium-dark roast coffee", "450 g filtered water"],
		steps: [
			{ title: "Preheat", text: "Rinse the press with hot water and pour it out so the brew does not lose heat.", seconds: 0 },
			{ title: "Add coffee", text: "Grind 30 g coarse and add it to the empty press. Set the scale to zero.", seconds: 0 },
			{ title: "Pour all the water", text: "Pour 450 g of water quickly, making sure every ground is wet. Place the lid on top without pressing.", seconds: 20, waterShare: 1 },
			{ title: "Steep", text: "Leave it alone. A crust of grounds forms on top while the coffee extracts.", seconds: 220, waterShare: 1 },
			{ title: "Break the crust", text: "Stir the crust three times with a spoon, then skim off the foam and floating bits with two spoons.", seconds: 30, waterShare: 1 },
			{ title: "Settle", text: "Wait while the fines sink to the bottom. This is the secret to a clean press.", seconds: 240, waterShare: 1 },
			{ title: "Press and pour", text: "Press the plunger just below the surface, not all the way, and pour gently. Leave the last sip in the press.", seconds: 0 },
		],
		tips: [
			"Too thin: use a ratio of 1:13 or steep one minute longer",
			"Muddy: grind coarser and let it settle the full four minutes",
			"For cold brew, use 1:8 with cold water and steep 14 hours in the fridge",
		],
		coffees: ["gayo-wih-pesam-wet-hulled", "wamena-baliem-washed", "java-preanger-malabar"],
		gear: ["steel-burr-hand-grinder", "stovetop-pour-kettle", "brew-scale-timer"],
	},
	{
		slug: "tubruk",
		name: "Kopi tubruk",
		title: "How to brew kopi tubruk",
		short: "Indonesia's own brew: fine grounds, hot water, patience.",
		intro:
			"Tubruk is how most Indonesians first met coffee: finely ground coffee in a glass, hot water poured straight over, and a few minutes for the grounds to sink. Made with fresh single origin beans, it is sweet, heavy and full of character.",
		photo: "brew-tubruk",
		photoAlt: "A man pouring coffee in a traditional rustic setting with a woven cloth over his shoulder",
		difficulty: "Easy",
		totalTime: "About 6 minutes",
		totalTimeIso: "PT6M",
		ratio: 13,
		ratioRange: [10, 16],
		dose: 12,
		temp: "94 degrees, just off the boil",
		grind: "Fine, like flour",
		yields: "1 glass, about 150 ml",
		tools: ["Heatproof glass with a saucer", "Kettle", "Spoon"],
		supplies: ["12 g medium-dark roast coffee", "160 g water", "Palm sugar or cane sugar, optional"],
		steps: [
			{ title: "Coffee and sugar in the glass", text: "Spoon 12 g of finely ground coffee into the glass. Add sugar now if you like it sweet; it dissolves best with the coffee.", seconds: 0 },
			{ title: "Pour", text: "Pour 160 g of water just off the boil straight onto the grounds.", seconds: 15, waterShare: 1 },
			{ title: "Stir", text: "Stir firmly five times so every ground is wet, then cover with the saucer to keep the heat in.", seconds: 15, waterShare: 1 },
			{ title: "Let it sink", text: "Leave it covered. The grounds sink slowly and form a thick layer at the bottom of the glass.", seconds: 240, waterShare: 1 },
			{ title: "Sip from the top", text: "Do not stir again. Sip slowly and stop before you reach the grounds.", seconds: 0 },
		],
		tips: [
			"Grounds still floating after four minutes: tap the side of the glass with the spoon",
			"Too bitter: use a coarser grind or water at 90 degrees",
			"Try a pinch of ground cardamom with the coffee, the way our Gayo partners drink it",
		],
		coffees: ["toraja-sapan-wet-hulled", "gayo-wih-pesam-wet-hulled", "slope-espresso-blend"],
		gear: ["stovetop-pour-kettle", "steel-burr-hand-grinder"],
	},
];

export const guideBySlug = Object.fromEntries(GUIDES.map((guide) => [guide.slug, guide])) as Record<string, BrewGuide>;
