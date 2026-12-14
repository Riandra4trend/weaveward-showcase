/** Size charts shared by the product page size guide, the help page and llms-full.txt. Measurements in centimetres. */

export interface WomenSize {
	size: string;
	bust: [number, number];
	hip: [number, number];
	garmentBust: number;
	gamisLength: number;
}

/** Gamis, tunik and outfit sets: body ranges each size fits, plus the garment's own measurements. */
export const WOMEN_SIZES: WomenSize[] = [
	{ size: "S", bust: [84, 88], hip: [90, 94], garmentBust: 92, gamisLength: 137 },
	{ size: "M", bust: [89, 93], hip: [95, 99], garmentBust: 96, gamisLength: 138 },
	{ size: "L", bust: [94, 99], hip: [100, 105], garmentBust: 102, gamisLength: 139 },
	{ size: "XL", bust: [100, 105], hip: [106, 111], garmentBust: 108, gamisLength: 140 },
	{ size: "XXL", bust: [106, 112], hip: [112, 118], garmentBust: 116, gamisLength: 141 },
];

export const MEN_SIZES = [
	{ size: "S", chest: [88, 94], garmentChest: 100, length: 74 },
	{ size: "M", chest: [95, 100], garmentChest: 104, length: 75 },
	{ size: "L", chest: [101, 106], garmentChest: 110, length: 76 },
	{ size: "XL", chest: [107, 112], garmentChest: 116, length: 77 },
	{ size: "XXL", chest: [113, 118], garmentChest: 124, length: 78 },
] as const;

export const KIDS_SIZES = [
	{ size: "2-3 y", height: "90 to 100", chest: 60 },
	{ size: "4-5 y", height: "101 to 112", chest: 64 },
	{ size: "6-7 y", height: "113 to 124", chest: 70 },
	{ size: "8-9 y", height: "125 to 136", chest: 76 },
] as const;

export const HIJAB_SIZES = [
	{ name: "Segi empat voal and bella", size: "115 x 115 cm" },
	{ name: "Segi empat paris", size: "110 x 110 cm" },
	{ name: "Pashmina", size: "70 to 75 x 175 to 190 cm" },
	{ name: "Instant serut S, M, L", size: "Head 52 to 54, 54 to 56, 56 to 58 cm" },
	{ name: "Bergo and khimar", size: "All size, front 60 to 75 cm" },
	{ name: "Kids instant hijab", size: "Head 46 to 54 cm, ages 2 to 10" },
	{ name: "Mukena Dewasa and Jumbo", size: "Up to 165 cm and up to 180 cm tall" },
] as const;

/** The smallest women's size whose body ranges cover both measurements. */
export function recommendWomenSize(bust: number, hip: number): string | null {
	const index = Math.max(
		WOMEN_SIZES.findIndex((entry) => bust <= entry.bust[1]),
		WOMEN_SIZES.findIndex((entry) => hip <= entry.hip[1]),
	);
	if (bust > WOMEN_SIZES[WOMEN_SIZES.length - 1].bust[1] || hip > WOMEN_SIZES[WOMEN_SIZES.length - 1].hip[1]) return null;
	return WOMEN_SIZES[Math.max(0, index)].size;
}
