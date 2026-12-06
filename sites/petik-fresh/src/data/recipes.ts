/**
 * Four weeknight Indonesian recipes. Each ingredient can point at a product;
 * `need` scales with the servings and decides how many packs or which weight
 * option "Add all ingredients to cart" puts in the cart.
 */

export interface Ingredient {
	qty: number;
	unit: string;
	item: string;
	note?: string;
	product?: string;
	need?: { grams?: number; count?: number };
}

export interface Recipe {
	slug: string;
	name: string;
	local: string;
	region: string;
	summary: string;
	intro: string;
	photo: string;
	photoAlt: string;
	servings: number;
	prepMinutes: number;
	cookMinutes: number;
	difficulty: "Easy" | "Medium";
	category: string;
	keywords: readonly string[];
	nutrition: { kcal: number; protein: number; carbs: number; fat: number; fibre: number; sodium: number };
	ingredients: readonly Ingredient[];
	steps: readonly { title: string; text: string }[];
	tips: readonly string[];
}

export const RECIPES: readonly Recipe[] = [
	{
		slug: "sayur-asem",
		name: "Sayur asem Jakarta",
		local: "Sayur asem",
		region: "Jakarta",
		summary: "A sweet, sour and gently spicy tamarind vegetable soup with chayote, corn and long beans.",
		intro:
			"Every Betawi kitchen has its own sayur asem. Ours is bright with tamarind and tomato, rounded with palm sugar and thick with Lembang vegetables. Serve it with rice, ikan asin and sambal terasi.",
		photo: "recipe-sayur-asem",
		photoAlt: "A bowl of sayur asem with corn, long beans and chayote in a clear tamarind broth",
		servings: 4,
		prepMinutes: 15,
		cookMinutes: 30,
		difficulty: "Easy",
		category: "Soup",
		keywords: ["sayur asem", "tamarind soup", "vegetable soup", "Betawi"],
		nutrition: { kcal: 165, protein: 5, carbs: 30, fat: 4, fibre: 6, sodium: 620 },
		ingredients: [
			{ qty: 1, unit: "", item: "chayote", note: "peeled and cut in chunks", product: "labu-siam", need: { grams: 350 } },
			{ qty: 1, unit: "", item: "sweet corn cob", note: "cut in 4", product: "jagung-manis", need: { count: 1 } },
			{ qty: 100, unit: "g", item: "long beans", note: "in 4 cm lengths", product: "kacang-panjang", need: { grams: 100 } },
			{ qty: 2, unit: "", item: "tomatoes", note: "quartered", product: "tomat", need: { grams: 150 } },
			{ qty: 30, unit: "g", item: "tamarind pulp", note: "soaked in 4 tbsp warm water", product: "asam-jawa", need: { grams: 30 } },
			{ qty: 25, unit: "g", item: "palm sugar", product: "gula-aren", need: { grams: 25 } },
			{ qty: 3, unit: "cm", item: "galangal", note: "bruised", product: "lengkuas", need: { grams: 20 } },
			{ qty: 6, unit: "", item: "shallots", note: "for the paste", product: "bawang-merah", need: { grams: 60 } },
			{ qty: 3, unit: "cloves", item: "garlic", note: "for the paste", product: "bawang-putih", need: { grams: 15 } },
			{ qty: 3, unit: "", item: "red chillies", note: "for the paste", product: "cabai-merah-keriting", need: { grams: 30 } },
			{ qty: 1, unit: "tsp", item: "shrimp paste", note: "toasted", product: "terasi-udang", need: { grams: 5 } },
			{ qty: 1.5, unit: "L", item: "water" },
			{ qty: 1, unit: "tsp", item: "salt", note: "or to taste" },
		],
		steps: [
			{ title: "Make the paste", text: "Pound or blend the shallots, garlic, red chillies and toasted shrimp paste into a coarse paste." },
			{ title: "Start the broth", text: "Bring the water to the boil with the paste and galangal, then simmer for 5 minutes until fragrant." },
			{ title: "Add the firm vegetables", text: "Add the corn and chayote and simmer for 10 minutes, until the chayote turns translucent at the edges." },
			{ title: "Sour and sweeten", text: "Strain in the tamarind water, add the palm sugar and salt, then the long beans and tomatoes. Simmer for 5 minutes." },
			{ title: "Taste and serve", text: "Balance with more tamarind or sugar so it is clearly sour first, then sweet. Serve hot with rice and sambal terasi." },
		],
		tips: ["Sayur asem tastes better after an hour, as the corn sweetens the broth", "Keep the long beans bright by adding them in the last five minutes"],
	},
	{
		slug: "ayam-bakar-taliwang",
		name: "Ayam bakar taliwang",
		local: "Ayam taliwang",
		region: "Lombok",
		summary: "Lombok-style chicken flattened, grilled and basted with a fiery chilli, shallot and shrimp paste sauce.",
		intro:
			"Taliwang is a village in Mataram where this chicken was first made with young free-range birds. The bumbu is fierce and a little sweet from palm sugar; plecing kangkung on the side cools it down.",
		photo: "recipe-ayam-bakar",
		photoAlt: "Grilled chicken glazed with red chilli sauce on a plate with lime and greens",
		servings: 4,
		prepMinutes: 25,
		cookMinutes: 45,
		difficulty: "Medium",
		category: "Main course",
		keywords: ["ayam taliwang", "grilled chicken", "Lombok", "ayam bakar"],
		nutrition: { kcal: 420, protein: 34, carbs: 14, fat: 25, fibre: 3, sodium: 780 },
		ingredients: [
			{ qty: 1, unit: "", item: "whole chicken, cut in 8", product: "ayam-potong-8", need: { count: 8 } },
			{ qty: 100, unit: "g", item: "curly red chillies", product: "cabai-merah-keriting", need: { grams: 100 } },
			{ qty: 10, unit: "", item: "bird's eye chillies", note: "fewer for a milder sauce", product: "cabai-rawit", need: { grams: 20 } },
			{ qty: 10, unit: "", item: "shallots", product: "bawang-merah", need: { grams: 100 } },
			{ qty: 5, unit: "cloves", item: "garlic", product: "bawang-putih", need: { grams: 25 } },
			{ qty: 2, unit: "", item: "tomatoes", product: "tomat", need: { grams: 150 } },
			{ qty: 1, unit: "tsp", item: "shrimp paste", note: "toasted", product: "terasi-udang", need: { grams: 5 } },
			{ qty: 2, unit: "tbsp", item: "palm sugar", note: "grated", product: "gula-aren", need: { grams: 30 } },
			{ qty: 2, unit: "", item: "key limes", product: "jeruk-limau", need: { grams: 50 } },
			{ qty: 4, unit: "tbsp", item: "cooking oil", product: "minyak-goreng" },
			{ qty: 1, unit: "bunch", item: "water spinach", note: "for plecing on the side", product: "kangkung", need: { grams: 250 } },
			{ qty: 1, unit: "tsp", item: "salt" },
		],
		steps: [
			{ title: "Prepare the chicken", text: "Pat the chicken dry, squeeze one lime over it with a pinch of salt and leave for 15 minutes." },
			{ title: "Cook the bumbu", text: "Blend both chillies, shallots, garlic, tomatoes and shrimp paste. Fry in the oil for 8 minutes until dark red and the oil separates, then stir in the palm sugar and salt." },
			{ title: "Simmer", text: "Add the chicken and 200 ml water to half the bumbu. Cover and simmer for 20 minutes, turning once, until the sauce clings." },
			{ title: "Grill and baste", text: "Grill over charcoal or in a hot grill pan for 10 to 12 minutes, basting with the rest of the bumbu and turning until charred at the edges." },
			{ title: "Plecing on the side", text: "Blanch the water spinach for 30 seconds and top with a spoon of the leftover bumbu and a squeeze of lime." },
		],
		tips: ["Cut a few slashes into the thick pieces so the bumbu gets inside", "Free-range ayam kampung takes about 10 minutes longer to simmer"],
	},
	{
		slug: "gado-gado",
		name: "Gado-gado Jakarta",
		local: "Gado-gado",
		region: "Jakarta",
		summary: "Blanched vegetables, egg, tofu and tempe under a warm peanut sauce, with crackers on top.",
		intro:
			"Gado-gado means mix-mix, and that is the whole idea: whatever is crisp and fresh, blanched briefly, then dressed with a peanut sauce loosened to pouring thickness. A good way to use a week's greens.",
		photo: "recipe-gado-gado",
		photoAlt: "A plate of gado-gado with vegetables, egg, tofu and peanut sauce",
		servings: 4,
		prepMinutes: 20,
		cookMinutes: 20,
		difficulty: "Easy",
		category: "Main course",
		keywords: ["gado-gado", "peanut sauce salad", "vegetarian", "Betawi"],
		nutrition: { kcal: 480, protein: 24, carbs: 34, fat: 28, fibre: 9, sodium: 690 },
		ingredients: [
			{ qty: 1, unit: "bunch", item: "water spinach", product: "kangkung", need: { grams: 250 } },
			{ qty: 200, unit: "g", item: "cabbage", note: "shredded", product: "kol", need: { grams: 200 } },
			{ qty: 150, unit: "g", item: "bean sprouts", product: "tauge", need: { grams: 150 } },
			{ qty: 100, unit: "g", item: "long beans", product: "kacang-panjang", need: { grams: 100 } },
			{ qty: 2, unit: "", item: "potatoes", note: "boiled and sliced", product: "kentang", need: { grams: 300 } },
			{ qty: 4, unit: "", item: "eggs", note: "boiled for 9 minutes", product: "telur-ayam-negeri", need: { count: 4 } },
			{ qty: 4, unit: "pieces", item: "firm tofu", note: "fried", product: "tahu-putih", need: { count: 4 } },
			{ qty: 1, unit: "slab", item: "tempe", note: "sliced and fried", product: "tempe-murni", need: { grams: 300 } },
			{ qty: 1, unit: "", item: "cucumber", note: "sliced", product: "timun", need: { grams: 150 } },
			{ qty: 250, unit: "g", item: "peanut sauce base", note: "loosened with 150 ml warm water", product: "bumbu-kacang", need: { grams: 250 } },
			{ qty: 1, unit: "tbsp", item: "sweet soy sauce", product: "kecap-manis" },
			{ qty: 1, unit: "", item: "key lime", product: "jeruk-limau", need: { grams: 25 } },
			{ qty: 1, unit: "handful", item: "prawn crackers", note: "fried", product: "kerupuk-udang" },
		],
		steps: [
			{ title: "Boil and fry", text: "Boil the potatoes and eggs. Fry the tofu and tempe slices in hot oil until golden, then drain." },
			{ title: "Blanch the greens", text: "Blanch the water spinach, cabbage, long beans and bean sprouts separately for 30 to 60 seconds each, then cool in cold water and drain well." },
			{ title: "Make the sauce", text: "Warm the peanut sauce base with the water, sweet soy sauce and a squeeze of lime, stirring until it pours like thick cream." },
			{ title: "Assemble", text: "Arrange the vegetables, potato, tofu, tempe, cucumber and halved eggs on plates and pour the sauce over generously." },
			{ title: "Finish", text: "Top with fried prawn crackers just before serving so they stay crisp." },
		],
		tips: ["Make it vegan by leaving out the eggs and crackers", "Add a toasted shrimp paste to the sauce for the older, saltier Betawi style"],
	},
	{
		slug: "nasi-goreng-kampung",
		name: "Nasi goreng kampung",
		local: "Nasi goreng kampung",
		region: "Java",
		summary: "Village-style fried rice with anchovies, chillies and shrimp paste, darker and smokier than the city version.",
		intro:
			"Nasi goreng kampung is the fried rice of home kitchens: day-old rice, a quick sambal of shallots, chilli and terasi, crisp anchovies and a fried egg. Little kecap, lots of wok heat.",
		photo: "recipe-nasi-goreng",
		photoAlt: "A plate of fried rice topped with a fried egg, with cucumber and crackers",
		servings: 2,
		prepMinutes: 10,
		cookMinutes: 15,
		difficulty: "Easy",
		category: "Main course",
		keywords: ["nasi goreng", "fried rice", "kampung", "anchovy fried rice"],
		nutrition: { kcal: 560, protein: 22, carbs: 72, fat: 20, fibre: 3, sodium: 940 },
		ingredients: [
			{ qty: 400, unit: "g", item: "cooked rice", note: "a day old, from about 180 g raw", product: "beras-pandan-wangi" },
			{ qty: 2, unit: "", item: "eggs", product: "telur-ayam-negeri", need: { count: 2 } },
			{ qty: 30, unit: "g", item: "dried anchovies", note: "rinsed and dried", product: "teri-medan", need: { grams: 30 } },
			{ qty: 4, unit: "", item: "shallots", product: "bawang-merah", need: { grams: 40 } },
			{ qty: 2, unit: "cloves", item: "garlic", product: "bawang-putih", need: { grams: 10 } },
			{ qty: 4, unit: "", item: "bird's eye chillies", product: "cabai-rawit", need: { grams: 8 } },
			{ qty: 2, unit: "", item: "curly red chillies", product: "cabai-merah-keriting", need: { grams: 20 } },
			{ qty: 0.5, unit: "tsp", item: "shrimp paste", note: "toasted", product: "terasi-udang", need: { grams: 3 } },
			{ qty: 1, unit: "tbsp", item: "sweet soy sauce", product: "kecap-manis" },
			{ qty: 3, unit: "tbsp", item: "cooking oil", product: "minyak-goreng" },
			{ qty: 1, unit: "", item: "cucumber", note: "sliced, to serve", product: "timun", need: { grams: 150 } },
			{ qty: 1, unit: "", item: "tomato", note: "sliced, to serve", product: "tomat", need: { grams: 80 } },
			{ qty: 0.5, unit: "tsp", item: "salt" },
		],
		steps: [
			{ title: "Crisp the anchovies", text: "Fry the anchovies in the oil over medium heat until golden and crisp, then lift out and leave the oil in the wok." },
			{ title: "Grind the sambal", text: "Pound the shallots, garlic, both chillies and toasted shrimp paste into a rough paste." },
			{ title: "Fry the paste", text: "Fry the paste in the anchovy oil for 2 minutes until it smells sweet and darkens slightly." },
			{ title: "Fry the rice", text: "Turn the heat to high, add the rice and toss for 3 minutes, breaking up clumps. Add the sweet soy sauce and salt and keep tossing until the rice starts to catch." },
			{ title: "Finish", text: "Fold in half the anchovies. Fry the eggs sunny side up, then serve the rice topped with an egg, the rest of the anchovies, cucumber and tomato." },
		],
		tips: ["Cold, day-old rice fries without going mushy", "A smoking hot wok gives the smoky wok hei the kampung version is known for"],
	},
];

export const recipeBySlug = Object.fromEntries(RECIPES.map((recipe) => [recipe.slug, recipe])) as Record<string, Recipe>;
