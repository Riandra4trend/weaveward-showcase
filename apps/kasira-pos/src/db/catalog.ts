import type {
	Category,
	Config,
	Ingredient,
	ModifierGroup,
	Outlet,
	OutletId,
	Product,
	Promotion,
	RecipeLine,
	Staff,
	Supplier,
} from "./schema";

export const OUTLETS: Outlet[] = [
	{
		id: "kemang",
		code: "KMG",
		name: "Lumbung Roti & Kopi Kemang",
		shortName: "Kemang",
		address: "Jl. Kemang Raya No. 18, Bangka, Mampang Prapatan, Jakarta Selatan 12730",
		city: "Jakarta",
		phone: "+62 21 0718 2240",
		hours: "07.00 to 22.00 daily",
		tables: 18,
	},
	{
		id: "riau",
		code: "RIU",
		name: "Lumbung Roti & Kopi Jalan Riau",
		shortName: "Jalan Riau",
		address: "Jl. L.L.R.E. Martadinata No. 64, Citarum, Bandung Wetan, Bandung 40115",
		city: "Bandung",
		phone: "+62 21 0742 6615",
		hours: "07.00 to 21.30 daily",
		tables: 14,
	},
];

export const DEFAULT_CONFIG: Config = {
	key: "config",
	ppnRate: 11,
	serviceRate: 5,
	serviceOnDineIn: true,
	taxEnabled: true,
	receiptHeader: "Lumbung Roti & Kopi\nBaked at dawn, brewed to order",
	receiptFooter: "Terima kasih! Collect 1 point for every Rp 10.000.\nWi-Fi: lumbung-tamu / roti2026",
	pointsEarnPer: 10_000,
	pointValue: 100,
	minRedeem: 50,
	largeDiscountPct: 20,
	permissions: {
		owner: [
			"dashboard.view",
			"reports.view",
			"register.use",
			"discount.large",
			"orders.view",
			"orders.refund",
			"shifts.manage",
			"customers.view",
			"products.edit",
			"inventory.manage",
			"purchasing.manage",
			"promotions.manage",
			"settings.manage",
		],
		manager: [
			"dashboard.view",
			"reports.view",
			"register.use",
			"discount.large",
			"orders.view",
			"orders.refund",
			"shifts.manage",
			"customers.view",
			"products.edit",
			"inventory.manage",
			"purchasing.manage",
			"promotions.manage",
		],
		cashier: ["register.use", "orders.view", "shifts.manage", "customers.view"],
	},
};

export const STAFF: Staff[] = [
	{ id: "st-ratna", name: "Ratna Kusumawardani", role: "owner", pin: "1111", outlets: ["kemang", "riau"], email: "ratna@lumbung.example", active: true },
	{ id: "st-dimas", name: "Dimas Prasetyo", role: "manager", pin: "2468", outlets: ["kemang"], email: "dimas@lumbung.example", active: true },
	{ id: "st-sekar", name: "Sekar Ayuningtyas", role: "manager", pin: "1357", outlets: ["riau"], email: "sekar@lumbung.example", active: true },
	{ id: "st-bayu", name: "Bayu Saputra", role: "cashier", pin: "4321", outlets: ["kemang"], email: "bayu@lumbung.example", active: true },
	{ id: "st-nadia", name: "Nadia Putri", role: "cashier", pin: "5678", outlets: ["kemang"], email: "nadia@lumbung.example", active: true },
	{ id: "st-galih", name: "Galih Ramadhan", role: "cashier", pin: "8765", outlets: ["riau"], email: "galih@lumbung.example", active: true },
	{ id: "st-intan", name: "Intan Permatasari", role: "cashier", pin: "2580", outlets: ["riau"], email: "intan@lumbung.example", active: true },
];

/** The staff member each role switch signs in as, per outlet. */
export const ROLE_PERSONA: Record<"owner" | "manager" | "cashier", Record<OutletId, string>> = {
	owner: { kemang: "st-ratna", riau: "st-ratna" },
	manager: { kemang: "st-dimas", riau: "st-sekar" },
	cashier: { kemang: "st-bayu", riau: "st-galih" },
};

export const CATEGORIES: Category[] = [
	{ id: "coffee", name: "Coffee", kind: "menu", sort: 1, color: "#92400e" },
	{ id: "iced", name: "Iced Coffee", kind: "menu", sort: 2, color: "#b45309" },
	{ id: "noncoffee", name: "Non-Coffee", kind: "menu", sort: 3, color: "#047857" },
	{ id: "tea", name: "Tea", kind: "menu", sort: 4, color: "#a16207" },
	{ id: "pastry", name: "Pastry", kind: "menu", sort: 5, color: "#c2410c" },
	{ id: "bread", name: "Bread", kind: "menu", sort: 6, color: "#78350f" },
	{ id: "cakes", name: "Cakes & Sweets", kind: "menu", sort: 7, color: "#be123c" },
	{ id: "savoury", name: "Savoury", kind: "menu", sort: 8, color: "#4d7c0f" },
	{ id: "beans", name: "Beans", kind: "retail", sort: 9, color: "#44403c" },
	{ id: "merch", name: "Merchandise", kind: "retail", sort: 10, color: "#334155" },
	{ id: "pantry", name: "Pantry", kind: "retail", sort: 11, color: "#7c2d12" },
];

export const SUPPLIERS: Supplier[] = [
	{ id: "sp-gayo", name: "Sentra Kopi Nusantara", contact: "Hendra Wijaya", phone: "+62 21 0560 3381", email: "order@sentrakopi.example", city: "Bandung", terms: "Net 14", leadDays: 3, supplies: "Green and roasted beans" },
	{ id: "sp-susu", name: "Susu Lembang Segar", contact: "Ujang Supriatna", phone: "+62 21 0577 2104", email: "sales@susulembang.example", city: "Lembang", terms: "Cash on delivery", leadDays: 1, supplies: "Fresh milk, cream, butter" },
	{ id: "sp-plant", name: "Nabati Pangan Indonesia", contact: "Clara Hutapea", phone: "+62 21 0590 7718", email: "cs@nabatipangan.example", city: "Jakarta", terms: "Net 30", leadDays: 4, supplies: "Oat and almond milk" },
	{ id: "sp-sirup", name: "Rasa Manis Sirup", contact: "Yohana Siregar", phone: "+62 21 0533 6129", email: "halo@rasamanis.example", city: "Tangerang", terms: "Net 30", leadDays: 3, supplies: "Syrups, powders, tea" },
	{ id: "sp-tepung", name: "Gudang Tepung Sejahtera", contact: "Agus Salim", phone: "+62 21 0548 9902", email: "po@gudangtepung.example", city: "Bekasi", terms: "Net 14", leadDays: 2, supplies: "Flour, eggs, dry goods" },
	{ id: "sp-segar", name: "Pasar Segar Nusantara", contact: "Wulan Sari", phone: "+62 21 0521 4476", email: "order@pasarsegar.example", city: "Jakarta", terms: "Cash on delivery", leadDays: 1, supplies: "Produce, meat, cheese" },
];

export const INGREDIENTS: Ingredient[] = [
	{ id: "in-beans", name: "House blend espresso beans", unit: "g", cost: 280, supplierId: "sp-gayo", packSize: 1000, packLabel: "1 kg bag" },
	{ id: "in-gayo", name: "Gayo single-origin beans", unit: "g", cost: 360, supplierId: "sp-gayo", packSize: 1000, packLabel: "1 kg bag" },
	{ id: "in-milk", name: "Fresh milk", unit: "ml", cost: 22, supplierId: "sp-susu", packSize: 1000, packLabel: "1 L carton" },
	{ id: "in-oat", name: "Oat milk", unit: "ml", cost: 55, supplierId: "sp-plant", packSize: 1000, packLabel: "1 L carton" },
	{ id: "in-almond", name: "Almond milk", unit: "ml", cost: 60, supplierId: "sp-plant", packSize: 1000, packLabel: "1 L carton" },
	{ id: "in-aren", name: "Gula aren syrup", unit: "ml", cost: 40, supplierId: "sp-sirup", packSize: 1000, packLabel: "1 L bottle" },
	{ id: "in-simple", name: "Simple syrup", unit: "ml", cost: 15, supplierId: "sp-sirup", packSize: 1000, packLabel: "1 L bottle" },
	{ id: "in-vanilla", name: "Vanilla syrup", unit: "ml", cost: 90, supplierId: "sp-sirup", packSize: 750, packLabel: "750 ml bottle" },
	{ id: "in-caramel", name: "Caramel syrup", unit: "ml", cost: 90, supplierId: "sp-sirup", packSize: 750, packLabel: "750 ml bottle" },
	{ id: "in-choco", name: "Chocolate powder", unit: "g", cost: 150, supplierId: "sp-sirup", packSize: 1000, packLabel: "1 kg pack" },
	{ id: "in-matcha", name: "Matcha powder", unit: "g", cost: 600, supplierId: "sp-sirup", packSize: 500, packLabel: "500 g pack" },
	{ id: "in-redvelvet", name: "Red velvet powder", unit: "g", cost: 180, supplierId: "sp-sirup", packSize: 1000, packLabel: "1 kg pack" },
	{ id: "in-taro", name: "Taro powder", unit: "g", cost: 160, supplierId: "sp-sirup", packSize: 1000, packLabel: "1 kg pack" },
	{ id: "in-tea", name: "Black tea leaves", unit: "g", cost: 250, supplierId: "sp-sirup", packSize: 500, packLabel: "500 g pack" },
	{ id: "in-peach", name: "Peach syrup", unit: "ml", cost: 80, supplierId: "sp-sirup", packSize: 750, packLabel: "750 ml bottle" },
	{ id: "in-lemon", name: "Lemon", unit: "pcs", cost: 2500, supplierId: "sp-segar", packSize: 20, packLabel: "20 pcs crate" },
	{ id: "in-pandan", name: "Pandan syrup", unit: "ml", cost: 60, supplierId: "sp-sirup", packSize: 1000, packLabel: "1 L bottle" },
	{ id: "in-cream", name: "Whipping cream", unit: "ml", cost: 70, supplierId: "sp-susu", packSize: 1000, packLabel: "1 L carton" },
	{ id: "in-butter", name: "Cultured butter", unit: "g", cost: 160, supplierId: "sp-susu", packSize: 1000, packLabel: "1 kg block" },
	{ id: "in-flour", name: "Bread flour", unit: "g", cost: 16, supplierId: "sp-tepung", packSize: 25000, packLabel: "25 kg sack" },
	{ id: "in-eggs", name: "Eggs", unit: "pcs", cost: 2200, supplierId: "sp-tepung", packSize: 30, packLabel: "30 pcs tray" },
	{ id: "in-cheese", name: "Cheddar slices", unit: "pcs", cost: 3000, supplierId: "sp-segar", packSize: 84, packLabel: "84 slices pack" },
	{ id: "in-ham", name: "Smoked beef ham", unit: "g", cost: 300, supplierId: "sp-segar", packSize: 1000, packLabel: "1 kg pack" },
	{ id: "in-chicken", name: "Chicken breast", unit: "g", cost: 120, supplierId: "sp-segar", packSize: 2000, packLabel: "2 kg pack" },
	{ id: "in-avocado", name: "Avocado", unit: "pcs", cost: 9000, supplierId: "sp-segar", packSize: 10, packLabel: "10 pcs box" },
];

/** Typical stock per outlet (base quantity) and low-stock threshold. */
export const INGREDIENT_STOCK: Record<string, [number, number]> = {
	"in-beans": [9_000, 3_000],
	"in-gayo": [3_200, 1_000],
	"in-milk": [42_000, 15_000],
	"in-oat": [9_000, 4_000],
	"in-almond": [6_000, 3_000],
	"in-aren": [6_500, 2_000],
	"in-simple": [5_000, 1_500],
	"in-vanilla": [2_200, 750],
	"in-caramel": [2_100, 750],
	"in-choco": [3_400, 1_000],
	"in-matcha": [900, 400],
	"in-redvelvet": [1_600, 500],
	"in-taro": [1_500, 500],
	"in-tea": [1_200, 300],
	"in-peach": [2_400, 750],
	"in-lemon": [46, 15],
	"in-pandan": [2_600, 1_000],
	"in-cream": [5_000, 2_000],
	"in-butter": [9_000, 3_000],
	"in-flour": [60_000, 20_000],
	"in-eggs": [150, 60],
	"in-cheese": [160, 60],
	"in-ham": [3_200, 1_000],
	"in-chicken": [5_000, 2_000],
	"in-avocado": [22, 8],
};

export const MODIFIER_GROUPS: ModifierGroup[] = [
	{
		id: "mg-size",
		name: "Size",
		mode: "single",
		options: [
			{ id: "regular", name: "Regular 8 oz", price: 0 },
			{ id: "large", name: "Large 12 oz", price: 6_000, recipe: [{ ingredientId: "in-milk", qty: 80 }] },
		],
	},
	{
		id: "mg-sugar",
		name: "Sugar level",
		mode: "single",
		options: [
			{ id: "normal", name: "Normal sugar", price: 0 },
			{ id: "less", name: "Less sugar", price: 0, recipe: [{ ingredientId: "in-simple", qty: -8 }] },
			{ id: "none", name: "No sugar", price: 0, recipe: [{ ingredientId: "in-simple", qty: -15 }] },
		],
	},
	{
		id: "mg-milk",
		name: "Milk",
		mode: "single",
		options: [
			{ id: "fresh", name: "Fresh milk", price: 0 },
			{ id: "oat", name: "Oat milk", price: 8_000, recipe: [{ ingredientId: "in-milk", qty: -150 }, { ingredientId: "in-oat", qty: 150 }] },
			{ id: "almond", name: "Almond milk", price: 8_000, recipe: [{ ingredientId: "in-milk", qty: -150 }, { ingredientId: "in-almond", qty: 150 }] },
		],
	},
	{
		id: "mg-extra",
		name: "Extras",
		mode: "multi",
		options: [
			{ id: "shot", name: "Extra shot", price: 6_000, recipe: [{ ingredientId: "in-beans", qty: 18 }] },
			{ id: "vanilla", name: "Vanilla syrup", price: 5_000, recipe: [{ ingredientId: "in-vanilla", qty: 15 }] },
			{ id: "caramel", name: "Caramel syrup", price: 5_000, recipe: [{ ingredientId: "in-caramel", qty: 15 }] },
			{ id: "cream", name: "Whipped cream", price: 5_000, recipe: [{ ingredientId: "in-cream", qty: 30 }] },
		],
	},
	{
		id: "mg-serve",
		name: "Serve",
		mode: "single",
		options: [
			{ id: "asis", name: "As is", price: 0 },
			{ id: "warm", name: "Warmed up", price: 0 },
		],
	},
	{
		id: "mg-addon",
		name: "Add-ons",
		mode: "multi",
		options: [
			{ id: "cheese", name: "Extra cheddar", price: 8_000, recipe: [{ ingredientId: "in-cheese", qty: 1 }] },
			{ id: "egg", name: "Fried egg", price: 7_000, recipe: [{ ingredientId: "in-eggs", qty: 1 }] },
		],
	},
];

const r = (...pairs: [string, number][]): RecipeLine[] => pairs.map(([ingredientId, qty]) => ({ ingredientId, qty }));

const BOTH: OutletId[] = ["kemang", "riau"];
const MILK_DRINK = ["mg-size", "mg-milk", "mg-sugar", "mg-extra"];
const BLACK_DRINK = ["mg-size", "mg-sugar", "mg-extra"];
const PASTRY = ["mg-serve"];
const SAVOURY = ["mg-serve", "mg-addon"];

interface MenuSeed {
	id: string;
	name: string;
	cat: string;
	price: number;
	extra: number;
	photo?: string;
	mods: string[];
	recipe: RecipeLine[];
	outlets?: OutletId[];
	description?: string;
	/** Relative popularity for generated sales. */
	pop: number;
}

const MENU: MenuSeed[] = [
	{ id: "p-espresso", name: "Espresso", cat: "coffee", price: 22_000, extra: 1_500, photo: "espresso", mods: ["mg-extra"], recipe: r(["in-beans", 18]), pop: 3 },
	{ id: "p-americano", name: "Americano", cat: "coffee", price: 28_000, extra: 1_800, photo: "americano", mods: BLACK_DRINK, recipe: r(["in-beans", 18]), pop: 6 },
	{ id: "p-cappuccino", name: "Cappuccino", cat: "coffee", price: 36_000, extra: 1_800, photo: "cappuccino", mods: MILK_DRINK, recipe: r(["in-beans", 18], ["in-milk", 150]), pop: 8 },
	{ id: "p-latte", name: "Cafe Latte", cat: "coffee", price: 36_000, extra: 1_800, photo: "latte", mods: MILK_DRINK, recipe: r(["in-beans", 18], ["in-milk", 200]), pop: 9 },
	{ id: "p-flatwhite", name: "Flat White", cat: "coffee", price: 38_000, extra: 1_800, photo: "flat-white", mods: MILK_DRINK, recipe: r(["in-beans", 36], ["in-milk", 130]), pop: 6 },
	{ id: "p-piccolo", name: "Piccolo Latte", cat: "coffee", price: 32_000, extra: 1_500, photo: "piccolo", mods: ["mg-milk", "mg-extra"], recipe: r(["in-beans", 18], ["in-milk", 80]), pop: 3 },
	{ id: "p-vanilla-latte", name: "Vanilla Latte", cat: "coffee", price: 40_000, extra: 1_800, mods: MILK_DRINK, recipe: r(["in-beans", 18], ["in-milk", 200], ["in-vanilla", 20]), pop: 4 },
	{ id: "p-mocha", name: "Cafe Mocha", cat: "coffee", price: 40_000, extra: 1_800, mods: MILK_DRINK, recipe: r(["in-beans", 18], ["in-milk", 180], ["in-choco", 20]), pop: 3 },
	{ id: "p-v60", name: "V60 Gayo Pour Over", cat: "coffee", price: 38_000, extra: 2_000, photo: "v60", mods: [], recipe: r(["in-gayo", 15]), pop: 3, description: "Single-origin Gayo, washed, brewed to order" },
	{ id: "p-tubruk", name: "Kopi Tubruk Gayo", cat: "coffee", price: 24_000, extra: 1_200, mods: ["mg-sugar"], recipe: r(["in-gayo", 12], ["in-simple", 15]), pop: 2 },
	{ id: "p-eskopisusu", name: "Es Kopi Susu Gula Aren", cat: "iced", price: 28_000, extra: 2_200, photo: "es-kopi-susu", mods: MILK_DRINK, recipe: r(["in-beans", 18], ["in-milk", 150], ["in-aren", 30]), pop: 14, description: "Our bestseller: double ristretto, fresh milk and palm sugar" },
	{ id: "p-iced-latte", name: "Iced Latte", cat: "iced", price: 36_000, extra: 2_200, photo: "iced-latte", mods: MILK_DRINK, recipe: r(["in-beans", 18], ["in-milk", 180]), pop: 8 },
	{ id: "p-iced-americano", name: "Iced Americano", cat: "iced", price: 30_000, extra: 2_200, photo: "iced-americano", mods: BLACK_DRINK, recipe: r(["in-beans", 18]), pop: 8 },
	{ id: "p-shaken", name: "Iced Shaken Espresso", cat: "iced", price: 36_000, extra: 2_200, photo: "iced-shaken", mods: ["mg-sugar", "mg-extra"], recipe: r(["in-beans", 36], ["in-simple", 15], ["in-milk", 60]), pop: 4 },
	{ id: "p-caramel-macchiato", name: "Iced Caramel Macchiato", cat: "iced", price: 44_000, extra: 2_200, photo: "caramel-macchiato", mods: MILK_DRINK, recipe: r(["in-beans", 18], ["in-milk", 180], ["in-caramel", 20], ["in-vanilla", 10]), pop: 6 },
	{ id: "p-coldbrew", name: "Cold Brew Gayo", cat: "iced", price: 34_000, extra: 2_200, photo: "cold-brew", mods: ["mg-sugar"], recipe: r(["in-gayo", 20]), pop: 4 },
	{ id: "p-kopi-pandan", name: "Es Kopi Pandan", cat: "iced", price: 32_000, extra: 2_200, mods: MILK_DRINK, recipe: r(["in-beans", 18], ["in-milk", 150], ["in-pandan", 25]), pop: 4 },
	{ id: "p-iced-mocha", name: "Iced Mocha", cat: "iced", price: 42_000, extra: 2_200, mods: MILK_DRINK, recipe: r(["in-beans", 18], ["in-milk", 170], ["in-choco", 22]), pop: 3 },
	{ id: "p-matcha", name: "Matcha Latte", cat: "noncoffee", price: 38_000, extra: 1_800, photo: "matcha-latte", mods: ["mg-size", "mg-milk", "mg-sugar"], recipe: r(["in-matcha", 6], ["in-milk", 200], ["in-simple", 10]), pop: 7 },
	{ id: "p-hot-choc", name: "Hot Chocolate", cat: "noncoffee", price: 36_000, extra: 1_800, photo: "hot-chocolate", mods: ["mg-size", "mg-milk", "mg-sugar", "mg-extra"], recipe: r(["in-choco", 30], ["in-milk", 200]), pop: 4 },
	{ id: "p-redvelvet", name: "Red Velvet Latte", cat: "noncoffee", price: 38_000, extra: 1_800, photo: "red-velvet-latte", mods: ["mg-size", "mg-milk", "mg-sugar"], recipe: r(["in-redvelvet", 25], ["in-milk", 200]), pop: 4 },
	{ id: "p-taro", name: "Taro Latte", cat: "noncoffee", price: 36_000, extra: 1_800, mods: ["mg-size", "mg-milk", "mg-sugar"], recipe: r(["in-taro", 25], ["in-milk", 200]), pop: 3 },
	{ id: "p-iced-choc", name: "Iced Chocolate", cat: "noncoffee", price: 38_000, extra: 2_200, mods: ["mg-size", "mg-milk", "mg-sugar"], recipe: r(["in-choco", 30], ["in-milk", 180]), pop: 4 },
	{ id: "p-lemon-tea", name: "Iced Lemon Tea", cat: "tea", price: 26_000, extra: 2_000, photo: "lemon-tea", mods: ["mg-sugar"], recipe: r(["in-tea", 4], ["in-lemon", 0.5], ["in-simple", 20]), pop: 5 },
	{ id: "p-peach-tea", name: "Iced Peach Tea", cat: "tea", price: 28_000, extra: 2_000, photo: "peach-tea", mods: ["mg-sugar"], recipe: r(["in-tea", 4], ["in-peach", 25]), pop: 4 },
	{ id: "p-teh-tarik", name: "Teh Tarik", cat: "tea", price: 26_000, extra: 1_500, mods: ["mg-sugar"], recipe: r(["in-tea", 5], ["in-milk", 120], ["in-simple", 15]), pop: 3 },
	{ id: "p-jasmine", name: "Jasmine Tea Pot", cat: "tea", price: 24_000, extra: 1_200, mods: [], recipe: r(["in-tea", 5]), pop: 2 },
	{ id: "p-croissant", name: "Butter Croissant", cat: "pastry", price: 28_000, extra: 2_000, photo: "croissant", mods: PASTRY, recipe: r(["in-flour", 60], ["in-butter", 35], ["in-eggs", 0.2]), pop: 10 },
	{ id: "p-almond-croissant", name: "Almond Croissant", cat: "pastry", price: 36_000, extra: 3_500, photo: "almond-croissant", mods: PASTRY, recipe: r(["in-flour", 60], ["in-butter", 45], ["in-eggs", 0.4]), pop: 6 },
	{ id: "p-pain-choc", name: "Pain au Chocolat", cat: "pastry", price: 32_000, extra: 2_500, mods: PASTRY, recipe: r(["in-flour", 60], ["in-butter", 35], ["in-choco", 15]), pop: 5 },
	{ id: "p-choco-swirl", name: "Chocolate Swirl Bun", cat: "pastry", price: 30_000, extra: 2_000, photo: "choco-swirl", mods: PASTRY, recipe: r(["in-flour", 70], ["in-butter", 25], ["in-choco", 15]), pop: 4 },
	{ id: "p-donut", name: "Glazed Chocolate Donut", cat: "pastry", price: 22_000, extra: 1_500, photo: "donut", mods: [], recipe: r(["in-flour", 55], ["in-eggs", 0.3], ["in-choco", 10]), pop: 5 },
	{ id: "p-muffin", name: "Blueberry Crumble Muffin", cat: "pastry", price: 28_000, extra: 3_500, photo: "blueberry-muffin", mods: PASTRY, recipe: r(["in-flour", 70], ["in-butter", 25], ["in-eggs", 0.5]), pop: 4 },
	{ id: "p-garlic-bun", name: "Garlic Cheese Bun", cat: "pastry", price: 24_000, extra: 1_800, photo: "garlic-bun", mods: PASTRY, recipe: r(["in-flour", 70], ["in-butter", 15], ["in-cheese", 0.5]), pop: 4 },
	{ id: "p-croissant-box", name: "Croissant Box of 4", cat: "pastry", price: 98_000, extra: 6_000, photo: "croissant-box", mods: [], recipe: r(["in-flour", 240], ["in-butter", 140], ["in-eggs", 0.8]), pop: 2 },
	{ id: "p-sourdough", name: "Classic Sourdough Loaf", cat: "bread", price: 75_000, extra: 4_000, photo: "sourdough", mods: [], recipe: r(["in-flour", 550]), pop: 3, description: "48-hour ferment, 800 g" },
	{ id: "p-rye", name: "Country Rye Loaf", cat: "bread", price: 82_000, extra: 4_000, photo: "country-loaf", mods: [], recipe: r(["in-flour", 600]), pop: 2 },
	{ id: "p-baguette", name: "Baguette", cat: "bread", price: 38_000, extra: 2_000, photo: "baguette", mods: [], recipe: r(["in-flour", 280]), pop: 2 },
	{ id: "p-banana-bread", name: "Banana Bread Slice", cat: "bread", price: 26_000, extra: 2_500, photo: "banana-bread", mods: PASTRY, recipe: r(["in-flour", 50], ["in-butter", 20], ["in-eggs", 0.3]), pop: 4 },
	{ id: "p-roti-sobek", name: "Roti Sobek Pandan", cat: "bread", price: 45_000, extra: 3_000, mods: [], recipe: r(["in-flour", 350], ["in-butter", 40], ["in-pandan", 20], ["in-eggs", 1]), pop: 2, outlets: ["riau"] },
	{ id: "p-brownie", name: "Fudge Brownie", cat: "cakes", price: 28_000, extra: 4_500, photo: "brownie", mods: PASTRY, recipe: r(["in-choco", 30], ["in-butter", 30], ["in-eggs", 0.5], ["in-flour", 20]), pop: 5 },
	{ id: "p-cookie", name: "Chocolate Chip Cookie", cat: "cakes", price: 20_000, extra: 3_500, photo: "cookie", mods: [], recipe: r(["in-flour", 35], ["in-butter", 20], ["in-choco", 12]), pop: 5 },
	{ id: "p-choc-cake", name: "Chocolate Fudge Cake", cat: "cakes", price: 45_000, extra: 6_000, photo: "chocolate-cake", mods: [], recipe: r(["in-choco", 30], ["in-butter", 35], ["in-eggs", 1], ["in-flour", 40], ["in-cream", 30]), pop: 3 },
	{ id: "p-redvelvet-cake", name: "Red Velvet Cake", cat: "cakes", price: 48_000, extra: 6_000, photo: "red-velvet-cake", mods: [], recipe: r(["in-redvelvet", 20], ["in-butter", 30], ["in-eggs", 1], ["in-flour", 40], ["in-cream", 40]), pop: 3 },
	{ id: "p-basque", name: "Basque Burnt Cheesecake", cat: "cakes", price: 52_000, extra: 12_000, mods: [], recipe: r(["in-cream", 60], ["in-eggs", 1]), pop: 3, outlets: ["kemang"] },
	{ id: "p-ham-cheese", name: "Ham & Cheese Sourdough", cat: "savoury", price: 58_000, extra: 4_000, photo: "ham-cheese-sandwich", mods: SAVOURY, recipe: r(["in-flour", 120], ["in-ham", 60], ["in-cheese", 2], ["in-butter", 10]), pop: 5 },
	{ id: "p-chicken-sandwich", name: "Grilled Chicken Sandwich", cat: "savoury", price: 62_000, extra: 5_000, photo: "chicken-sandwich", mods: SAVOURY, recipe: r(["in-flour", 120], ["in-chicken", 120], ["in-cheese", 1]), pop: 4 },
	{ id: "p-toastie", name: "Tuna Melt Toastie", cat: "savoury", price: 52_000, extra: 9_000, photo: "toastie", mods: SAVOURY, recipe: r(["in-flour", 100], ["in-cheese", 2], ["in-butter", 10]), pop: 3 },
	{ id: "p-avocado-toast", name: "Avocado Toast & Egg", cat: "savoury", price: 56_000, extra: 3_000, photo: "avocado-toast", mods: SAVOURY, recipe: r(["in-flour", 90], ["in-avocado", 0.5], ["in-eggs", 1]), pop: 4 },
	{ id: "p-rendang-croissant", name: "Beef Rendang Croissant", cat: "savoury", price: 48_000, extra: 14_000, mods: PASTRY, recipe: r(["in-flour", 60], ["in-butter", 35]), pop: 3 },
];

interface RetailSeed {
	id: string;
	name: string;
	cat: string;
	price: number;
	cost: number;
	photo?: string;
	stock: [number, number];
	pop: number;
	description?: string;
}

const RETAIL: RetailSeed[] = [
	{ id: "r-house-250", name: "Lumbung House Blend Beans 250 g", cat: "beans", price: 95_000, cost: 52_000, photo: "beans-house", stock: [34, 10], pop: 5 },
	{ id: "r-house-1kg", name: "Lumbung House Blend Beans 1 kg", cat: "beans", price: 320_000, cost: 196_000, photo: "beans-bag", stock: [12, 4], pop: 2 },
	{ id: "r-gayo-200", name: "Gayo Washed Single Origin 200 g", cat: "beans", price: 125_000, cost: 72_000, photo: "beans-single", stock: [18, 6], pop: 3 },
	{ id: "r-kintamani-200", name: "Kintamani Natural 200 g", cat: "beans", price: 135_000, cost: 78_000, stock: [14, 6], pop: 2 },
	{ id: "r-toraja-200", name: "Toraja Sapan 200 g", cat: "beans", price: 140_000, cost: 82_000, stock: [9, 6], pop: 2 },
	{ id: "r-flores-200", name: "Flores Bajawa 200 g", cat: "beans", price: 130_000, cost: 75_000, stock: [11, 6], pop: 2 },
	{ id: "r-preanger-200", name: "Java Preanger Honey 200 g", cat: "beans", price: 128_000, cost: 74_000, stock: [16, 6], pop: 2 },
	{ id: "r-decaf-200", name: "Swiss Water Decaf 200 g", cat: "beans", price: 145_000, cost: 88_000, stock: [6, 4], pop: 1 },
	{ id: "r-dripbag", name: "Drip Bag Sampler, box of 10", cat: "beans", price: 85_000, cost: 41_000, stock: [26, 8], pop: 3 },
	{ id: "r-mug", name: "Lumbung Stoneware Mug", cat: "merch", price: 145_000, cost: 68_000, photo: "mug", stock: [15, 5], pop: 2 },
	{ id: "r-tumbler", name: "Insulated Tumbler 500 ml", cat: "merch", price: 225_000, cost: 112_000, stock: [10, 4], pop: 2 },
	{ id: "r-tote", name: "Canvas Tote Bag", cat: "merch", price: 89_000, cost: 38_000, photo: "tote", stock: [22, 6], pop: 2 },
	{ id: "r-cap", name: "Washed Cotton Cap", cat: "merch", price: 135_000, cost: 61_000, stock: [8, 4], pop: 1 },
	{ id: "r-tshirt", name: "Roti Club T-shirt", cat: "merch", price: 185_000, cost: 84_000, stock: [14, 5], pop: 1 },
	{ id: "r-giftcard", name: "Gift Card Rp 200.000", cat: "merch", price: 200_000, cost: 0, stock: [40, 10], pop: 1, description: "Not taxed: PPN applies when the card is spent" },
	{ id: "r-granola", name: "Honey Granola Jar 400 g", cat: "pantry", price: 78_000, cost: 36_000, stock: [18, 6], pop: 2 },
	{ id: "r-kaya", name: "Pandan Kaya Jam 250 g", cat: "pantry", price: 65_000, cost: 27_000, stock: [20, 6], pop: 2 },
	{ id: "r-choc-bar", name: "Aceh Dark Chocolate Bar 70%", cat: "pantry", price: 55_000, cost: 26_000, stock: [24, 8], pop: 2 },
	{ id: "r-aren-bottle", name: "Gula Aren Syrup Bottle 500 ml", cat: "pantry", price: 68_000, cost: 29_000, stock: [12, 5], pop: 1 },
	{ id: "r-butter-cookies", name: "Butter Cookies Tin", cat: "pantry", price: 98_000, cost: 44_000, stock: [3, 6], pop: 2 },
];

function ean13(seed: number): string {
	const base = `899${String(seed).padStart(9, "0")}`;
	const sum = base.split("").reduce((acc, digit, index) => acc + Number(digit) * (index % 2 === 0 ? 1 : 3), 0);
	return `${base}${(10 - (sum % 10)) % 10}`;
}

const SKU_PREFIX: Record<string, string> = {
	coffee: "COF",
	iced: "ICE",
	noncoffee: "NCF",
	tea: "TEA",
	pastry: "PAS",
	bread: "BRD",
	cakes: "CAK",
	savoury: "SAV",
	beans: "BNS",
	merch: "MER",
	pantry: "PAN",
};

export function buildProducts(): Product[] {
	const counters: Record<string, number> = {};
	const sku = (cat: string) => {
		counters[cat] = (counters[cat] ?? 0) + 1;
		return `${SKU_PREFIX[cat] ?? "GEN"}-${String(counters[cat]).padStart(3, "0")}`;
	};
	const menu: Product[] = MENU.map((item, index) => ({
		id: item.id,
		name: item.name,
		sku: sku(item.cat),
		barcode: ean13(1000 + index),
		categoryId: item.cat,
		kind: "menu",
		price: item.price,
		cost: item.extra,
		taxable: true,
		modifierGroupIds: item.mods,
		outlets: item.outlets ?? BOTH,
		photo: item.photo,
		recipe: item.recipe,
		active: true,
		description: item.description,
	}));
	const retail: Product[] = RETAIL.map((item, index) => ({
		id: item.id,
		name: item.name,
		sku: sku(item.cat),
		barcode: ean13(5000 + index),
		categoryId: item.cat,
		kind: "retail",
		price: item.price,
		cost: item.cost,
		taxable: item.id !== "r-giftcard",
		modifierGroupIds: [],
		outlets: BOTH,
		photo: item.photo,
		recipe: [],
		active: true,
		description: item.description,
	}));
	return [...menu, ...retail];
}

export const POPULARITY: Record<string, number> = Object.fromEntries([
	...MENU.map((item) => [item.id, item.pop] as const),
	...RETAIL.map((item) => [item.id, item.pop] as const),
]);

export const RETAIL_STOCK: Record<string, [number, number]> = Object.fromEntries(RETAIL.map((item) => [item.id, item.stock]));

export const PROMOTIONS: Promotion[] = [
	{
		id: "pr-happy",
		name: "Sore Happy Hour",
		type: "happy-hour",
		active: true,
		outlets: ["kemang", "riau"],
		days: [1, 2, 3, 4, 5],
		startMinute: 14 * 60,
		endMinute: 17 * 60,
		categoryId: "iced",
		percent: 20,
		description: "20% off every iced coffee on weekday afternoons, 14.00 to 17.00",
	},
	{
		id: "pr-b2g1",
		name: "Croissant 2 + 1",
		type: "bxgy",
		active: true,
		outlets: ["kemang", "riau"],
		days: [0, 1, 2, 3, 4, 5, 6],
		startMinute: 0,
		endMinute: 1440,
		productIds: ["p-croissant", "p-almond-croissant", "p-pain-choc"],
		buyQty: 2,
		getQty: 1,
		description: "Buy any 2 croissants, the cheapest third one is on us",
	},
	{
		id: "pr-bundle",
		name: "Pagi Bundle",
		type: "bundle",
		active: true,
		outlets: ["kemang", "riau"],
		days: [0, 1, 2, 3, 4, 5, 6],
		startMinute: 7 * 60,
		endMinute: 11 * 60,
		slots: [
			{ label: "Es Kopi Susu Gula Aren or Cafe Latte", productIds: ["p-eskopisusu", "p-latte"] },
			{ label: "Butter Croissant", productIds: ["p-croissant"] },
		],
		bundlePrice: 52_000,
		description: "Es Kopi Susu or Cafe Latte with a Butter Croissant for Rp 52.000, 07.00 to 11.00",
	},
	{
		id: "pr-weekend-bread",
		name: "Weekend Loaf Deal",
		type: "happy-hour",
		active: false,
		outlets: ["riau"],
		days: [0, 6],
		startMinute: 18 * 60,
		endMinute: 21 * 60 + 30,
		categoryId: "bread",
		percent: 30,
		description: "30% off whole loaves in the last hours before closing on weekends",
	},
];

export const DELIVERY_PARTNERS = ["GoFood", "GrabFood", "ShopeeFood"];
export const EWALLETS = ["GoPay", "OVO", "ShopeePay", "DANA", "LinkAja"];
export const CARD_NETWORKS = ["Visa", "Mastercard", "GPN Debit", "JCB"];

export const FIRST_NAMES = [
	"Adi", "Agus", "Ahmad", "Aisyah", "Alya", "Andi", "Anisa", "Arief", "Ayu", "Bagas", "Bambang", "Bella", "Budi", "Cahya", "Citra", "Dafa", "Dewi", "Dian", "Dina", "Eka", "Elsa", "Fajar", "Farah", "Fikri", "Gita", "Hana", "Hendra", "Indah", "Irfan", "Joko", "Kartika", "Kevin", "Laras", "Lestari", "Maya", "Mega", "Nanda", "Nur", "Oki", "Putra", "Putri", "Rahmat", "Rani", "Reza", "Rina", "Rizky", "Salsa", "Sari", "Siti", "Tari", "Teguh", "Tika", "Utami", "Vina", "Wahyu", "Wulan", "Yoga", "Yudha", "Yuni", "Zahra",
];
export const LAST_NAMES = [
	"Pratama", "Saputra", "Wijaya", "Hidayat", "Kurniawan", "Santoso", "Setiawan", "Nugroho", "Lestari", "Wulandari", "Permana", "Siregar", "Nasution", "Simanjuntak", "Harahap", "Gunawan", "Halim", "Tanoto", "Sutanto", "Rahayu", "Maharani", "Anggraini", "Purnomo", "Hakim", "Firmansyah", "Ramadhan", "Kusuma", "Suryadi", "Hartono", "Pangestu", "Sitompul", "Manurung", "Sembiring", "Tarigan", "Ginting", "Susanti",
];
