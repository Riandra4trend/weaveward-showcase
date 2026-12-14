import type { Banner, BrandId, Category, CategoryId, Condition, ImageKey, Rail, Variant } from "./schema";

export const BRANDS: { id: BrandId; name: string; tab: string }[] = [
	{ id: "canon", name: "Canon", tab: "Canon" },
	{ id: "fuji", name: "Fuji Xerox", tab: "Fuji Xerox" },
	{ id: "konica", name: "Konica Minolta", tab: "Konica" },
	{ id: "ricoh", name: "Ricoh", tab: "Ricoh" },
];

export const BRAND_NAME: Record<BrandId, string> = { canon: "Canon", fuji: "Fuji Xerox", konica: "Konica Minolta", ricoh: "Ricoh" };

export const CONDITION_LABEL: Record<Condition, string> = { original: "Original", compatible: "Compatible", rekondisi: "Rekondisi" };

/** Machine series families. The label is what shoppers search for; models are what the part fits. */
export const SERIES: Record<string, { brand: BrandId; label: string; models: string[] }> = {
	S1: { brand: "canon", label: "iR 5000/6000", models: ["iR 5000", "iR 5050", "iR 6000", "iR 6570"] },
	S2: { brand: "canon", label: "iR 3300/2800", models: ["iR 2800", "iR 3300", "iR 3570", "iR 4570"] },
	S3: { brand: "canon", label: "iR ADV 6075", models: ["iR ADV 6055", "iR ADV 6065", "iR ADV 6075"] },
	S4: { brand: "canon", label: "iR 2520/2525", models: ["iR 2520", "iR 2525", "iR 2530"] },
	F1: { brand: "fuji", label: "DC-IV 3065", models: ["DC-IV 2060", "DC-IV 3060", "DC-IV 3065"] },
	F2: { brand: "fuji", label: "DC-V 4070", models: ["DC-V 3065", "DC-V 4070", "DC-V 5070"] },
	K1: { brand: "konica", label: "bizhub 283/363", models: ["bizhub 223", "bizhub 283", "bizhub 363", "bizhub 423"] },
	K2: { brand: "konica", label: "bizhub 654e", models: ["bizhub 654e", "bizhub 754e"] },
	K3: { brand: "konica", label: "bizhub C258", models: ["bizhub C258", "bizhub C308", "bizhub C368"] },
	R1: { brand: "ricoh", label: "MP 2014", models: ["MP 2014", "MP 2014D", "MP 2014AD"] },
	R2: { brand: "ricoh", label: "MP 4002/5002", models: ["MP 4002", "MP 5002", "MP 4054", "MP 5054"] },
	R3: { brand: "ricoh", label: "Aficio 1075/2075", models: ["Aficio 1060", "Aficio 1075", "Aficio 2060", "Aficio 2075"] },
};

export const CATEGORIES: Category[] = [
	{ id: "drum", name: "Drum & Cleaning Blade", short: "Drum & Blade", image: "drum", sort: 1, visible: true, types: ["Drum OPC", "Blade", "Drum Unit"] },
	{ id: "fuser", name: "Fuser · Heat & Pressure Roller", short: "Fuser", image: "heat", sort: 2, visible: true, types: ["Heat Roller", "Pressure Roller", "Fixing Film"] },
	{ id: "toner", name: "Toner & Developer", short: "Toner", image: "toner", sort: 3, visible: true, types: ["Toner", "Developer"] },
	{ id: "roller", name: "Roller & Paper Feed", short: "Roller", image: "pickup", sort: 4, visible: true, types: ["Pickup Roller", "Feed Roller", "Separation Pad"] },
	{ id: "gear", name: "Gear & Bushing", short: "Gear", image: "gear", sort: 5, visible: false, types: ["Gear", "Bushing"] },
	{ id: "elektrik", name: "Elektrik & Sensor", short: "Elektrik", image: "thermo", sort: 6, visible: false, types: ["Thermistor", "Thermostat", "Sensor"] },
	{ id: "mesin", name: "Mesin Fotocopy Rekondisi", short: "Mesin", image: "machine", sort: 7, visible: true, types: ["Mesin"] },
];

/** Short name used in admin tables, matching the Figma admin copy. */
export const CATEGORY_ADMIN_LABEL: Record<CategoryId, string> = {
	drum: "Drum & Blade",
	fuser: "Fuser",
	toner: "Toner & Developer",
	roller: "Roller & Paper Feed",
	gear: "Gear & Bushing",
	elektrik: "Elektrik & Sensor",
	mesin: "Mesin Rekondisi",
};

export const TYPE_IMAGE: Record<string, ImageKey> = {
	"Drum OPC": "drum",
	Blade: "blade",
	"Drum Unit": "drum",
	"Heat Roller": "heat",
	"Pressure Roller": "press",
	"Fixing Film": "film",
	Toner: "toner",
	Developer: "dev",
	"Pickup Roller": "pickup",
	"Feed Roller": "pickup",
	"Separation Pad": "blade",
	Gear: "gear",
	Bushing: "gear",
	Thermistor: "thermo",
	Thermostat: "thermo",
	Sensor: "thermo",
	Mesin: "machine",
};

export interface ProductSeed {
	name: string;
	brand: BrandId;
	category: CategoryId;
	type: string;
	series: string[];
	variants: Variant[];
	weightKg: number;
	dims: [number, number, number];
	sold: number;
	visible?: boolean;
	featured?: boolean;
	sku: number;
}

const v = (name: string, condition: Condition, price: number, stock: number, compareAt?: number): Variant => ({ name, condition, price, stock, compareAt });
const single = (condition: Condition, price: number, stock: number, compareAt?: number): Variant[] => [
	v(condition === "original" ? "Original" : condition === "compatible" ? "Compatible" : "Rekondisi", condition, price, stock, compareAt),
];

/** Sixty-four parts and machines. Prices follow marketplace levels for copier spare parts in Jakarta. */
export const PRODUCT_SEEDS: ProductSeed[] = [
	// Drum & Cleaning Blade
	{ sku: 1189, name: "Drum OPC Canon iR 5000/6000", brand: "canon", category: "drum", type: "Drum OPC", series: ["S1"], variants: [v("Original", "original", 185000, 24, 230000), v("Compatible", "compatible", 120000, 40)], weightKg: 0.7, dims: [40, 12, 12], sold: 250, featured: true },
	{ sku: 1196, name: "Cleaning Blade Canon iR 6570", brand: "canon", category: "drum", type: "Blade", series: ["S1"], variants: [v("Compatible", "compatible", 95000, 31, 115000), v("Original", "original", 175000, 8)], weightKg: 0.2, dims: [40, 6, 3], sold: 96 },
	{ sku: 1190, name: "Drum OPC Canon iR 3300/2800", brand: "canon", category: "drum", type: "Drum OPC", series: ["S2"], variants: single("compatible", 95000, 30), weightKg: 0.6, dims: [38, 10, 10], sold: 74 },
	{ sku: 1191, name: "Drum OPC Canon iR ADV 6075", brand: "canon", category: "drum", type: "Drum OPC", series: ["S3"], variants: single("original", 465000, 8, 520000), weightKg: 0.8, dims: [42, 12, 12], sold: 22 },
	{ sku: 1197, name: "Cleaning Blade Canon iR 3300", brand: "canon", category: "drum", type: "Blade", series: ["S2"], variants: single("compatible", 65000, 26), weightKg: 0.2, dims: [38, 6, 3], sold: 51 },
	{ sku: 1198, name: "Drum Unit Canon iR 2520/2525", brand: "canon", category: "drum", type: "Drum Unit", series: ["S4"], variants: single("compatible", 650000, 6, 720000), weightKg: 1.4, dims: [45, 18, 14], sold: 18 },
	{ sku: 1220, name: "Drum OPC Fuji Xerox DC-IV 3065", brand: "fuji", category: "drum", type: "Drum OPC", series: ["F1"], variants: single("compatible", 145000, 18), weightKg: 0.6, dims: [40, 10, 10], sold: 47 },
	{ sku: 1221, name: "Cleaning Blade Fuji Xerox DC-IV 3065", brand: "fuji", category: "drum", type: "Blade", series: ["F1"], variants: single("compatible", 85000, 20, 95000), weightKg: 0.2, dims: [38, 6, 3], sold: 33 },
	{ sku: 1222, name: "Drum Unit Fuji Xerox DC-V 4070", brand: "fuji", category: "drum", type: "Drum Unit", series: ["F2"], variants: single("original", 1350000, 4, 1500000), weightKg: 1.8, dims: [48, 20, 16], sold: 9 },
	{ sku: 1240, name: "Drum OPC Konica bizhub 283/363", brand: "konica", category: "drum", type: "Drum OPC", series: ["K1"], variants: single("compatible", 135000, 25), weightKg: 0.6, dims: [40, 10, 10], sold: 58 },
	{ sku: 1241, name: "Cleaning Blade Konica bizhub 654e", brand: "konica", category: "drum", type: "Blade", series: ["K2"], variants: single("compatible", 110000, 12), weightKg: 0.2, dims: [40, 6, 3], sold: 14 },
	{ sku: 1260, name: "Drum OPC Ricoh MP 4002/5002", brand: "ricoh", category: "drum", type: "Drum OPC", series: ["R2"], variants: [v("Compatible", "compatible", 155000, 16, 175000), v("Original", "original", 285000, 5)], weightKg: 0.6, dims: [40, 10, 10], sold: 39 },
	{ sku: 1261, name: "Drum OPC Ricoh Aficio 1075/2075", brand: "ricoh", category: "drum", type: "Drum OPC", series: ["R3"], variants: single("compatible", 98000, 28), weightKg: 0.6, dims: [40, 10, 10], sold: 61 },
	{ sku: 1262, name: "Cleaning Blade Ricoh MP 2014", brand: "ricoh", category: "drum", type: "Blade", series: ["R1"], variants: single("compatible", 55000, 0), weightKg: 0.15, dims: [34, 6, 3], sold: 44 },
	// Fuser
	{ sku: 1210, name: "Heat Roller Canon iR 5000/6000", brand: "canon", category: "fuser", type: "Heat Roller", series: ["S1"], variants: [v("Compatible", "compatible", 275000, 18), v("Original", "original", 520000, 4, 585000), v("Paket + Pressure Roller", "compatible", 495000, 6)], weightKg: 0.9, dims: [45, 10, 10], sold: 232, featured: true },
	{ sku: 1203, name: "Pressure Roller Canon iR 6000", brand: "canon", category: "fuser", type: "Pressure Roller", series: ["S1"], variants: [v("Compatible", "compatible", 240000, 40), v("Original", "original", 445000, 3, 495000)], weightKg: 0.8, dims: [45, 10, 10], sold: 63 },
	{ sku: 1211, name: "Heat Roller Canon iR 3300/2800", brand: "canon", category: "fuser", type: "Heat Roller", series: ["S2"], variants: single("compatible", 225000, 14, 250000), weightKg: 0.8, dims: [42, 10, 10], sold: 41 },
	{ sku: 1212, name: "Fixing Film Canon iR 2520/2525", brand: "canon", category: "fuser", type: "Fixing Film", series: ["S4"], variants: single("compatible", 135000, 22), weightKg: 0.2, dims: [36, 6, 6], sold: 37 },
	{ sku: 1225, name: "Heat Roller Fuji Xerox DC-IV 3065", brand: "fuji", category: "fuser", type: "Heat Roller", series: ["F1"], variants: single("compatible", 260000, 11), weightKg: 0.9, dims: [45, 10, 10], sold: 29 },
	{ sku: 1226, name: "Pressure Roller Fuji Xerox DC-IV 3065", brand: "fuji", category: "fuser", type: "Pressure Roller", series: ["F1"], variants: single("compatible", 230000, 9), weightKg: 0.8, dims: [45, 10, 10], sold: 21 },
	{ sku: 1245, name: "Heat Roller Konica bizhub 283/363", brand: "konica", category: "fuser", type: "Heat Roller", series: ["K1"], variants: single("compatible", 245000, 13, 275000), weightKg: 0.9, dims: [45, 10, 10], sold: 34 },
	{ sku: 1246, name: "Pressure Roller Konica bizhub 654e", brand: "konica", category: "fuser", type: "Pressure Roller", series: ["K2"], variants: single("original", 690000, 3), weightKg: 1, dims: [48, 10, 10], sold: 6, visible: false },
	{ sku: 1265, name: "Fixing Film Ricoh MP 2014", brand: "ricoh", category: "fuser", type: "Fixing Film", series: ["R1"], variants: single("compatible", 150000, 15), weightKg: 0.2, dims: [34, 6, 6], sold: 52 },
	{ sku: 1266, name: "Heat Roller Ricoh MP 4002/5002", brand: "ricoh", category: "fuser", type: "Heat Roller", series: ["R2"], variants: single("compatible", 295000, 10), weightKg: 0.9, dims: [45, 10, 10], sold: 26 },
	{ sku: 1267, name: "Pressure Roller Ricoh Aficio 1075/2075", brand: "ricoh", category: "fuser", type: "Pressure Roller", series: ["R3"], variants: single("compatible", 185000, 17), weightKg: 0.8, dims: [45, 10, 10], sold: 31 },
	// Toner & Developer
	{ sku: 1168, name: "Toner Canon NPG-28 Black", brand: "canon", category: "toner", type: "Toner", series: ["S1"], variants: single("original", 385000, 2), weightKg: 0.5, dims: [30, 10, 10], sold: 214, featured: true },
	{ sku: 1169, name: "Toner Canon NPG-20 Black", brand: "canon", category: "toner", type: "Toner", series: ["S2"], variants: single("compatible", 165000, 45, 185000), weightKg: 0.5, dims: [30, 10, 10], sold: 120 },
	{ sku: 1170, name: "Toner Canon NPG-59 Black", brand: "canon", category: "toner", type: "Toner", series: ["S4"], variants: single("original", 495000, 12), weightKg: 0.5, dims: [30, 10, 10], sold: 48 },
	{ sku: 1171, name: "Developer Canon iR 5000/6000", brand: "canon", category: "toner", type: "Developer", series: ["S1"], variants: single("compatible", 175000, 14), weightKg: 0.6, dims: [25, 18, 6], sold: 36 },
	{ sku: 1217, name: "Developer Fuji Xerox DC-IV 3065", brand: "fuji", category: "toner", type: "Developer", series: ["F1"], variants: single("original", 210000, 12), weightKg: 0.6, dims: [25, 18, 6], sold: 45 },
	{ sku: 1218, name: "Toner Fuji Xerox CT201734 DC-IV 3065", brand: "fuji", category: "toner", type: "Toner", series: ["F1"], variants: single("original", 425000, 18, 470000), weightKg: 0.6, dims: [30, 10, 10], sold: 66 },
	{ sku: 1219, name: "Toner Fuji Xerox DC-V 4070", brand: "fuji", category: "toner", type: "Toner", series: ["F2"], variants: single("compatible", 255000, 20), weightKg: 0.6, dims: [30, 10, 10], sold: 31 },
	{ sku: 1247, name: "Toner Konica TN-217 bizhub 223/283", brand: "konica", category: "toner", type: "Toner", series: ["K1"], variants: single("compatible", 145000, 40), weightKg: 0.5, dims: [30, 10, 10], sold: 88 },
	{ sku: 1248, name: "Developer Konica DV-512 bizhub C258", brand: "konica", category: "toner", type: "Developer", series: ["K3"], variants: single("compatible", 320000, 8), weightKg: 0.6, dims: [25, 18, 6], sold: 12 },
	{ sku: 1268, name: "Toner Ricoh MP 2014", brand: "ricoh", category: "toner", type: "Toner", series: ["R1"], variants: [v("Compatible", "compatible", 85000, 60, 99000), v("Original", "original", 165000, 20)], weightKg: 0.3, dims: [26, 8, 8], sold: 143 },
	{ sku: 1269, name: "Toner Ricoh MP 4500S MP 5002", brand: "ricoh", category: "toner", type: "Toner", series: ["R2"], variants: single("original", 365000, 9), weightKg: 0.6, dims: [30, 10, 10], sold: 40 },
	{ sku: 1270, name: "Developer Ricoh Aficio 1075", brand: "ricoh", category: "toner", type: "Developer", series: ["R3"], variants: single("compatible", 155000, 11), weightKg: 0.6, dims: [25, 18, 6], sold: 19 },
	// Roller & Paper Feed
	{ sku: 1250, name: "Pickup Roller Kit Konica bizhub 283", brand: "konica", category: "roller", type: "Pickup Roller", series: ["K1"], variants: single("compatible", 120000, 22, 140000), weightKg: 0.2, dims: [15, 10, 6], sold: 54 },
	{ sku: 1172, name: "Pickup Roller Canon iR 5000/6000", brand: "canon", category: "roller", type: "Pickup Roller", series: ["S1"], variants: single("compatible", 85000, 35), weightKg: 0.15, dims: [12, 8, 6], sold: 72 },
	{ sku: 1173, name: "Feed Roller Canon iR 3300", brand: "canon", category: "roller", type: "Feed Roller", series: ["S2"], variants: single("compatible", 45000, 50), weightKg: 0.1, dims: [10, 6, 6], sold: 81 },
	{ sku: 1227, name: "Pickup Roller Fuji Xerox DC-IV 3065", brand: "fuji", category: "roller", type: "Pickup Roller", series: ["F1"], variants: single("compatible", 75000, 27, 85000), weightKg: 0.15, dims: [12, 8, 6], sold: 39 },
	{ sku: 1271, name: "Separation Pad Ricoh MP 2014", brand: "ricoh", category: "roller", type: "Separation Pad", series: ["R1"], variants: single("compatible", 35000, 70), weightKg: 0.05, dims: [8, 4, 2], sold: 95 },
	{ sku: 1272, name: "Feed Roller Ricoh MP 4002", brand: "ricoh", category: "roller", type: "Feed Roller", series: ["R2"], variants: single("compatible", 65000, 30), weightKg: 0.1, dims: [10, 6, 6], sold: 28 },
	{ sku: 1251, name: "Pickup Roller Konica bizhub 654e", brand: "konica", category: "roller", type: "Pickup Roller", series: ["K2"], variants: single("original", 175000, 6), weightKg: 0.2, dims: [15, 10, 6], sold: 10 },
	// Gear & Bushing
	{ sku: 1199, name: "Gear Fuser 40T Canon iR 6570", brand: "canon", category: "gear", type: "Gear", series: ["S1"], variants: [v("40T", "compatible", 65000, 4)], weightKg: 0.1, dims: [8, 8, 3], sold: 58 },
	{ sku: 1174, name: "Gear Drive 25T Canon iR 3300", brand: "canon", category: "gear", type: "Gear", series: ["S2"], variants: [v("25T", "compatible", 35000, 40)], weightKg: 0.05, dims: [6, 6, 3], sold: 47 },
	{ sku: 1175, name: "Bushing Heat Roller Canon iR 5000 (sepasang)", brand: "canon", category: "gear", type: "Bushing", series: ["S1"], variants: single("compatible", 45000, 55), weightKg: 0.05, dims: [6, 6, 3], sold: 66 },
	{ sku: 1228, name: "Gear Fuser Fuji Xerox DC-IV 3065", brand: "fuji", category: "gear", type: "Gear", series: ["F1"], variants: single("compatible", 55000, 0), weightKg: 0.05, dims: [7, 7, 3], sold: 23 },
	{ sku: 1252, name: "Bushing Pressure Roller Konica bizhub 283", brand: "konica", category: "gear", type: "Bushing", series: ["K1"], variants: single("compatible", 40000, 38), weightKg: 0.05, dims: [6, 6, 3], sold: 31 },
	{ sku: 1273, name: "Gear Fuser 30T Ricoh MP 4002", brand: "ricoh", category: "gear", type: "Gear", series: ["R2"], variants: [v("30T", "compatible", 48000, 25)], weightKg: 0.05, dims: [7, 7, 3], sold: 29 },
	{ sku: 1274, name: "Gear Developer Ricoh Aficio 1075", brand: "ricoh", category: "gear", type: "Gear", series: ["R3"], variants: single("compatible", 42000, 3), weightKg: 0.05, dims: [6, 6, 3], sold: 18 },
	// Elektrik & Sensor
	{ sku: 1176, name: "Thermistor Fuser Canon iR 5000/6000", brand: "canon", category: "elektrik", type: "Thermistor", series: ["S1"], variants: single("compatible", 95000, 19), weightKg: 0.05, dims: [12, 4, 3], sold: 41 },
	{ sku: 1177, name: "Thermostat Fuser Canon iR 3300", brand: "canon", category: "elektrik", type: "Thermostat", series: ["S2"], variants: single("compatible", 75000, 15), weightKg: 0.05, dims: [8, 4, 3], sold: 26 },
	{ sku: 1178, name: "Thermal Fuse Canon iR ADV 6075", brand: "canon", category: "elektrik", type: "Thermostat", series: ["S3"], variants: single("original", 185000, 5), weightKg: 0.05, dims: [8, 4, 3], sold: 5 },
	{ sku: 1229, name: "Thermistor Fuji Xerox DC-IV 3065", brand: "fuji", category: "elektrik", type: "Thermistor", series: ["F1"], variants: single("compatible", 110000, 9), weightKg: 0.05, dims: [12, 4, 3], sold: 17 },
	{ sku: 1253, name: "Sensor Kertas Konica bizhub 283", brand: "konica", category: "elektrik", type: "Sensor", series: ["K1"], variants: single("original", 135000, 7), weightKg: 0.05, dims: [8, 5, 3], sold: 9 },
	{ sku: 1275, name: "Thermistor Ricoh MP 2014", brand: "ricoh", category: "elektrik", type: "Thermistor", series: ["R1"], variants: single("compatible", 70000, 21), weightKg: 0.05, dims: [12, 4, 3], sold: 33 },
	{ sku: 1276, name: "Sensor Toner Ricoh MP 4002", brand: "ricoh", category: "elektrik", type: "Sensor", series: ["R2"], variants: single("original", 245000, 4), weightKg: 0.05, dims: [8, 5, 3], sold: 7, visible: false },
	// Mesin rekondisi
	{ sku: 1290, name: "Mesin Fotocopy Canon iR 6570 Rekondisi", brand: "canon", category: "mesin", type: "Mesin", series: ["S1"], variants: single("rekondisi", 18500000, 3), weightKg: 195, dims: [70, 75, 120], sold: 4, featured: true },
	{ sku: 1291, name: "Mesin Fotocopy Canon iR ADV 6075 Rekondisi", brand: "canon", category: "mesin", type: "Mesin", series: ["S3"], variants: single("rekondisi", 42500000, 1, 46000000), weightKg: 210, dims: [70, 80, 122], sold: 1 },
	{ sku: 1292, name: "Mesin Fotocopy Fuji Xerox DC-IV 3065 Rekondisi", brand: "fuji", category: "mesin", type: "Mesin", series: ["F1"], variants: single("rekondisi", 16750000, 2), weightKg: 160, dims: [64, 70, 115], sold: 3 },
	{ sku: 1293, name: "Mesin Fotocopy Konica bizhub 363 Rekondisi", brand: "konica", category: "mesin", type: "Mesin", series: ["K1"], variants: single("rekondisi", 14500000, 2, 15900000), weightKg: 150, dims: [62, 68, 112], sold: 2 },
	{ sku: 1294, name: "Mesin Fotocopy Ricoh MP 5002 Rekondisi", brand: "ricoh", category: "mesin", type: "Mesin", series: ["R2"], variants: single("rekondisi", 15900000, 3), weightKg: 170, dims: [66, 72, 118], sold: 3 },
	{ sku: 1295, name: "Mesin Fotocopy Ricoh Aficio 2075 Rekondisi", brand: "ricoh", category: "mesin", type: "Mesin", series: ["R3"], variants: single("rekondisi", 12500000, 1), weightKg: 185, dims: [68, 74, 120], sold: 2 },
];

/** Plain-language life and description templates per part type. */
export const TYPE_COPY: Record<string, { life?: string; text: (cond: string, brand: string, models: string) => string }> = {
	"Drum OPC": { life: "umur ±150.000 lembar", text: (c, b, m) => `Drum OPC ${c} untuk ${b} ${m}, umur ±150.000 lembar. Lapisan fotokonduktor rata sehingga hasil copy tajam tanpa garis.` },
	Blade: { life: "umur ±150.000 lembar", text: (c, b, m) => `Cleaning blade ${c} untuk ${b} ${m}. Bilah karet presisi membersihkan sisa toner di drum; ganti bersamaan dengan drum agar drum tidak cepat tergores.` },
	"Drum Unit": { life: "umur ±200.000 lembar", text: (c, b, m) => `Drum unit ${c} lengkap untuk ${b} ${m}: drum, charge roller dan blade dalam satu rumah, tinggal pasang.` },
	"Heat Roller": { life: "umur ±300.000 lembar", text: (c, b, m) => `Heat roller (upper fuser roller) ${c} untuk ${b} ${m}. Lapisan teflon tahan panas, sudah termasuk bushing. Garansi 7 hari pemasangan.` },
	"Pressure Roller": { life: "umur ±300.000 lembar", text: (c, b, m) => `Pressure roller (lower fuser roller) ${c} untuk ${b} ${m}. Karet silikon menjaga tekanan rata sehingga toner menempel sempurna dan kertas tidak kusut.` },
	"Fixing Film": { life: "umur ±120.000 lembar", text: (c, b, m) => `Fixing film ${c} untuk ${b} ${m}. Film tipis dengan grease bawaan, cocok untuk unit fuser tipe on-demand.` },
	Toner: { text: (c, b, m) => `Toner ${c} untuk ${b} ${m}. Butiran halus, hitam pekat dan rata dari halaman pertama sampai botol habis.` },
	Developer: { life: "umur ±100.000 lembar", text: (c, b, m) => `Developer ${c} untuk ${b} ${m}. Campuran carrier yang stabil menjaga kepekatan dan mengurangi background abu-abu.` },
	"Pickup Roller": { life: "umur ±100.000 lembar", text: (c, b, m) => `Pickup roller ${c} untuk ${b} ${m}. Karet bertekstur menarik kertas satu per satu; solusi untuk kertas tidak masuk atau masuk dobel.` },
	"Feed Roller": { life: "umur ±100.000 lembar", text: (c, b, m) => `Feed roller ${c} untuk ${b} ${m}. Mengantar kertas dari kaset ke jalur registrasi tanpa selip.` },
	"Separation Pad": { text: (c, b, m) => `Separation pad ${c} untuk ${b} ${m}. Mencegah kertas tertarik dobel dari bypass tray.` },
	Gear: { text: (c, b, m) => `Gear ${c} untuk ${b} ${m}. Bahan POM tahan panas, gigi presisi agar putaran fuser halus dan tidak berbunyi.` },
	Bushing: { text: (c, b, m) => `Bushing ${c} untuk ${b} ${m}. Penahan poros roller tahan panas, ganti saat roller mulai goyang atau berbunyi.` },
	Thermistor: { text: (c, b, m) => `Thermistor fuser ${c} untuk ${b} ${m}. Sensor suhu pemanas; solusi untuk kode error suhu fuser.` },
	Thermostat: { text: (c, b, m) => `Pengaman suhu ${c} untuk ${b} ${m}. Memutus arus pemanas saat suhu berlebih agar fuser tidak rusak.` },
	Sensor: { text: (c, b, m) => `Sensor ${c} untuk ${b} ${m}. Cocok untuk kode error kertas macet atau toner tidak terdeteksi.` },
	Mesin: { text: (_c, b, m) => `Mesin fotocopy ${b} ${m} rekondisi: sudah dibongkar, dibersihkan dan diganti part aus (drum, blade, roller fuser). Counter rendah, siap pakai untuk usaha fotocopy. Garansi 3 bulan dan bantuan instalasi di Jabodetabek.` },
};

export const BANNERS: Banner[] = [
	{ id: "bn-fuser", kicker: "Siap kirim hari ini", title: "Paket Servis Fuser", cta: "Hemat hingga 20%", photo: "office", link: "/kategori/fuser", active: true, start: "2027-01-01", end: "2027-01-31", sort: 1 },
	{ id: "bn-drum", kicker: "Stok lengkap", title: "Drum & Blade Original", cta: "Lihat koleksi", photo: "inside", link: "/kategori/drum", active: true, start: "2027-01-01", end: "2027-01-15", sort: 2 },
	{ id: "bn-canon", kicker: "Mulai 1 Februari", title: "Sparepart Canon iR 5000", cta: "Lihat sparepart", photo: "parts", link: "/produk?seri=iR%205000%2F6000", active: false, start: "2027-02-01", end: "2027-02-28", sort: 3 },
	{ id: "bn-mesin", kicker: "Garansi 3 bulan", title: "Mesin Rekondisi Bergaransi", cta: "Lihat mesin", photo: "machine", link: "/kategori/mesin", active: false, start: "2026-12-01", end: "2026-12-31", sort: 4 },
];

export const RAILS: Rail[] = [
	{ id: "rl-terlaris", title: "Terlaris Minggu Ini", subtitle: "Part yang paling sering dibeli teknisi minggu ini", rule: "terlaris", visible: true, sort: 1 },
	{ id: "rl-promo", title: "Promo Hemat", subtitle: "Harga coret untuk stok terbatas", rule: "promo", visible: true, sort: 2 },
	{ id: "rl-ir5000", title: "Siap Servis Canon iR 5000/6000", subtitle: "Drum, fuser, gear dan toner untuk seri paling populer", rule: "seri:iR 5000/6000", visible: true, sort: 3 },
	{ id: "rl-toner", title: "Toner & Developer", subtitle: "Original dan compatible, hitam pekat sampai habis", rule: "kategori:toner", visible: true, sort: 4 },
	{ id: "rl-ricoh", title: "Pilihan untuk Ricoh", subtitle: "MP 2014, MP 4002/5002 dan Aficio", rule: "merek:ricoh", visible: true, sort: 5 },
	{ id: "rl-mesin", title: "Mesin Rekondisi Bergaransi", subtitle: "Dibongkar, dibersihkan dan diuji sebelum dikirim", rule: "kategori:mesin", visible: true, sort: 6 },
	{ id: "rl-baru", title: "Baru Masuk", subtitle: "Stok terbaru dari gudang Jakarta Selatan", rule: "baru", visible: false, sort: 7 },
];

export const FIRST_NAMES = ["Andini", "Bima", "Citra", "Dimas", "Eka", "Fajar", "Gita", "Hendra", "Intan", "Joko", "Kartika", "Lukman", "Maya", "Nanda", "Oki", "Putri", "Rudi", "Sari", "Teguh", "Umar", "Vina", "Wahyu", "Yoga", "Zahra", "Arif", "Bayu", "Dewi", "Fikri", "Hana", "Irfan", "Lestari", "Rahmat"];
export const LAST_NAMES = ["Putri", "Prasetyo", "Lestari", "Wahyu", "Saputri", "Nugroho", "Maharani", "Kurnia", "Permata", "Susanto", "Sari", "Hakim", "Hartono", "Wibowo", "Setiawan", "Siregar", "Nasution", "Pratama", "Utami", "Gunawan", "Halim", "Rahayu", "Sembiring", "Kusuma"];

export const STREETS: Record<string, { street: string; district: string; postal: string; province: string }[]> = {
	"Jakarta Selatan": [
		{ street: "Jl. Bangka Raya 45", district: "Mampang Prapatan", postal: "12720", province: "DKI Jakarta" },
		{ street: "Jl. Fatmawati No. 21", district: "Cilandak", postal: "12430", province: "DKI Jakarta" },
	],
	"Jakarta Barat": [{ street: "Jl. Tanjung Duren Raya No. 8", district: "Grogol Petamburan", postal: "11470", province: "DKI Jakarta" }],
	"Jakarta Timur": [{ street: "Jl. Pemuda No. 66", district: "Pulo Gadung", postal: "13220", province: "DKI Jakarta" }],
	"Jakarta Pusat": [{ street: "Jl. Kramat Raya No. 102", district: "Senen", postal: "10450", province: "DKI Jakarta" }],
	Depok: [{ street: "Jl. Margonda Raya No. 310", district: "Beji", postal: "16424", province: "Jawa Barat" }],
	Bekasi: [{ street: "Jl. Ahmad Yani No. 12", district: "Bekasi Selatan", postal: "17141", province: "Jawa Barat" }],
	"Tangerang Selatan": [{ street: "Jl. Pahlawan Seribu No. 5", district: "Serpong", postal: "15322", province: "Banten" }],
	Bogor: [{ street: "Jl. Pajajaran No. 77", district: "Bogor Tengah", postal: "16128", province: "Jawa Barat" }],
	Bandung: [{ street: "Jl. Cihampelas No. 160", district: "Coblong", postal: "40131", province: "Jawa Barat" }],
	Semarang: [{ street: "Jl. Pandanaran No. 40", district: "Semarang Tengah", postal: "50134", province: "Jawa Tengah" }],
	Yogyakarta: [{ street: "Jl. Kaliurang Km 5 No. 9", district: "Depok, Sleman", postal: "55281", province: "DI Yogyakarta" }],
	Surabaya: [{ street: "Jl. Darmo Permai III/12", district: "Sukomanunggal", postal: "60226", province: "Jawa Timur" }],
	Malang: [{ street: "Jl. Soekarno Hatta No. 18", district: "Lowokwaru", postal: "65141", province: "Jawa Timur" }],
	Medan: [{ street: "Jl. Gatot Subroto 88", district: "Medan Petisah", postal: "20112", province: "Sumatera Utara" }],
	Makassar: [{ street: "Jl. Pengayoman No. 14", district: "Panakkukang", postal: "90231", province: "Sulawesi Selatan" }],
	Denpasar: [{ street: "Jl. Teuku Umar No. 30", district: "Denpasar Barat", postal: "80113", province: "Bali" }],
	Palembang: [{ street: "Jl. Jenderal Sudirman No. 55", district: "Ilir Timur I", postal: "30126", province: "Sumatera Selatan" }],
};

/** Weighted destination mix: most buyers are technicians and copy shops around Jakarta. */
export const CITY_WEIGHTS: [string, number][] = [
	["Jakarta Selatan", 14],
	["Jakarta Barat", 8],
	["Jakarta Timur", 8],
	["Jakarta Pusat", 5],
	["Depok", 7],
	["Bekasi", 8],
	["Tangerang Selatan", 7],
	["Bogor", 5],
	["Bandung", 8],
	["Semarang", 4],
	["Yogyakarta", 4],
	["Surabaya", 6],
	["Malang", 3],
	["Medan", 4],
	["Makassar", 3],
	["Denpasar", 2],
	["Palembang", 3],
];

export const TESTIMONIALS = [
	{ name: "Hendra K.", role: "Teknisi panggilan, Bekasi", rating: 5, at: "Des 2026", text: "Drum OPC iR 5000 yang original benar-benar original, hasil copy langsung bersih. Paket sampai besok paginya." },
	{ name: "Maya S.", role: "Usaha fotocopy, Depok", rating: 5, at: "Des 2026", text: "Biasanya bingung cari heat roller yang pas. Di sini tinggal pilih seri mesin, langsung keluar part yang kompatibel." },
	{ name: "Rudi H.", role: "Servis mesin kantor, Medan", rating: 4, at: "Nov 2026", text: "Kirim pakai kargo ke Medan aman, packing kayu rapi. Resi otomatis masuk ke aplikasi jadi gampang dilacak." },
	{ name: "Lestari W.", role: "Admin kantor, Jakarta Pusat", rating: 5, at: "Jan 2027", text: "Bayar pakai QRIS selesai dalam semenit, invoice bisa diunduh untuk laporan kantor. CS di WhatsApp juga cepat balas." },
];
