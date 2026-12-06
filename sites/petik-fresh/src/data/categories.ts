/** The nine aisles. Icons are drawn in src/lib/icons.ts; photos come from src/assets/photos. */
export type CategoryKey =
	| "vegetables"
	| "fruit"
	| "herbs-spices"
	| "meat-poultry"
	| "seafood"
	| "eggs-dairy-soy"
	| "bakery"
	| "pantry"
	| "household";

export interface Category {
	key: CategoryKey;
	name: string;
	/** Short label for chips and the mobile rail. */
	short: string;
	icon: string;
	/** Tile tint behind the icon. */
	tint: string;
	photo: string;
	photoAlt: string;
	intro: string;
	subcategories: readonly string[];
	/** Shown near the top of the category page so the answer is on the page. */
	facts: readonly string[];
}

export const CATEGORIES: readonly Category[] = [
	{
		key: "vegetables",
		name: "Vegetables",
		short: "Vegetables",
		icon: "catVeg",
		tint: "#E3F2E6",
		photo: "veg-bag",
		photoAlt: "Leafy greens, chillies and garlic in a kraft paper grocery bag",
		intro: "Leafy greens from Lembang and roots from the Dieng Plateau, cut the day before delivery and kept at 4 to 8 °C until they reach your door.",
		subcategories: ["Leafy greens", "Roots and tubers", "Fruiting vegetables", "Beans and sprouts"],
		facts: ["Cut within 36 hours of delivery", "Weighed items charged at actual weight", "Damaged item? Refund within 24 hours"],
	},
	{
		key: "fruit",
		name: "Fruit",
		short: "Fruit",
		icon: "catFruit",
		tint: "#FDECEA",
		photo: "mangosteen",
		photoAlt: "A heap of ripe purple mangosteens with green crowns",
		intro: "Rambutan and mangosteen season runs from December to February. Apples, citrus and salak come from growers around Malang and Batu.",
		subcategories: ["Seasonal", "Everyday fruit", "Berries"],
		facts: ["Ripeness checked by hand before packing", "Rambutan and mangosteen in season now", "Priced per kg or per pack"],
	},
	{
		key: "herbs-spices",
		name: "Herbs and spices",
		short: "Herbs",
		icon: "catChili",
		tint: "#FFF4D6",
		photo: "shallots",
		photoAlt: "A pile of pink Brebes shallots",
		intro: "The base of every sambal and bumbu: chillies, shallots, garlic and fresh rhizomes, plus the leaves that finish a dish.",
		subcategories: ["Chillies", "Aromatics", "Fresh herbs"],
		facts: ["Chillies from Lembang, shallots from Brebes", "Small packs from 20 g", "Unit price per 100 g on every pack"],
	},
	{
		key: "meat-poultry",
		name: "Meat and poultry",
		short: "Meat",
		icon: "catMeat",
		tint: "#FDECEA",
		photo: "chicken",
		photoAlt: "Raw chicken pieces on a wooden board with tomatoes and carrots",
		intro: "Halal chicken and beef cut to order each morning in our chilled room and delivered at 0 to 4 °C in insulated bags.",
		subcategories: ["Chicken", "Beef", "Sausages"],
		facts: ["Cut each morning, never frozen", "Delivered at 0 to 4 °C", "Weighed and charged at actual weight"],
	},
	{
		key: "seafood",
		name: "Fish and seafood",
		short: "Seafood",
		icon: "catFish",
		tint: "#E4F0F7",
		photo: "fish",
		photoAlt: "Fresh Indian mackerel on crushed ice",
		intro: "Fish landed at dawn and bought before 06:00, then cleaned, scaled and packed on ice the same morning.",
		subcategories: ["Fish", "Shellfish", "Dried"],
		facts: ["Landed and packed the same morning", "Cleaned and scaled for free", "Packed on ice in insulated bags"],
	},
	{
		key: "eggs-dairy-soy",
		name: "Eggs, dairy and soy",
		short: "Eggs and dairy",
		icon: "catEgg",
		tint: "#FFF4D6",
		photo: "eggs",
		photoAlt: "Brown eggs in a cardboard tray",
		intro: "Fresh milk and yoghurt from a Lembang dairy cooperative, eggs from Blitar layers, and tempe and tofu made in Jakarta the night before.",
		subcategories: ["Eggs", "Milk and yoghurt", "Cheese", "Tofu and tempe"],
		facts: ["Tempe and tofu made the night before", "Fresh milk bottled within 48 hours", "Eggs graded and candled"],
	},
	{
		key: "bakery",
		name: "Bakery",
		short: "Bakery",
		icon: "catBread",
		tint: "#F6EBDD",
		photo: "sourdough",
		photoAlt: "A crusty sourdough loaf on a wooden board",
		intro: "Baked overnight by Petik Bakehouse in Cilandak and packed after 05:00, so morning slots get bread that is still fragrant.",
		subcategories: ["Bread", "Pastry", "Cakes"],
		facts: ["Baked overnight, packed after 05:00", "No preservatives in our loaves", "Best eaten within 3 days"],
	},
	{
		key: "pantry",
		name: "Pantry staples",
		short: "Pantry",
		icon: "catPantry",
		tint: "#EFEAE2",
		photo: "rice",
		photoAlt: "Uncooked white rice in a speckled ceramic bowl",
		intro: "Rice, oil, sauces, noodles and the pastes that make weeknight cooking quick, in household sizes.",
		subcategories: ["Rice and grains", "Oil and sauces", "Bumbu and pastes", "Noodles and snacks"],
		facts: ["Rice from Cianjur in 1 kg and 5 kg", "Long shelf life, packed last", "Unit price on every pack"],
	},
	{
		key: "household",
		name: "Household",
		short: "Household",
		icon: "catHome",
		tint: "#E8EEF6",
		photo: "unpacking",
		photoAlt: "A woman unpacking groceries from a paper bag in her kitchen",
		intro: "Cleaning and kitchen essentials so one order covers the week, packed in a separate bag away from food.",
		subcategories: ["Cleaning", "Kitchen paper", "Kitchen tools"],
		facts: ["Packed separately from food", "Refill sizes where we can", "Same slot as your groceries"],
	},
];

export const categoryByKey = Object.fromEntries(CATEGORIES.map((category) => [category.key, category])) as Record<CategoryKey, Category>;
