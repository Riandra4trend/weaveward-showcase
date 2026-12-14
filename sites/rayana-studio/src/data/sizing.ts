/** Body measurements in centimetres for each Rayana size, used by the size guide, the product pages and the finder. */

export interface SizeRow {
	size: string;
	bust: [number, number];
	waist: [number, number];
	hip: [number, number];
}

/** Body measurements the S to XXL sizes are cut for. */
export const BODY: SizeRow[] = [
	{ size: "S", bust: [80, 86], waist: [62, 68], hip: [86, 92] },
	{ size: "M", bust: [87, 93], waist: [69, 75], hip: [93, 99] },
	{ size: "L", bust: [94, 100], waist: [76, 82], hip: [100, 106] },
	{ size: "XL", bust: [101, 107], waist: [83, 89], hip: [107, 113] },
	{ size: "XXL", bust: [108, 114], waist: [90, 96], hip: [114, 120] },
];

/** All size and Jumbo cover a range rather than a single size. */
export const ALL_SIZE = [
	{ size: "All size", fits: "S to L", bust: [80, 104], waist: [62, 84], hip: [86, 108] },
	{ size: "Jumbo", fits: "XL to XXXL", bust: [100, 120], waist: [80, 100], hip: [104, 124] },
] as const;

/** Garment measurements, laid flat and doubled, by chart. */
export const GARMENT: Record<"set" | "top" | "bottom" | "allsize", { headers: string[]; rows: (string | number)[][] }> = {
	set: {
		headers: ["Size", "Top chest", "Top length", "Sleeve", "Trouser waist (stretched)", "Trouser length"],
		rows: [
			["S", 96, 68, 56, "64 to 84", 96],
			["M", 102, 70, 57, "70 to 90", 98],
			["L", 108, 72, 58, "76 to 96", 99],
			["XL", 114, 74, 58, "82 to 102", 100],
		],
	},
	top: {
		headers: ["Size", "Chest", "Length", "Shoulder", "Sleeve"],
		rows: [
			["S", 96, 70, 38, 56],
			["M", 102, 72, 40, 57],
			["L", 108, 74, 42, 58],
			["XL", 114, 76, 44, 58],
			["XXL", 120, 78, 46, 59],
		],
	},
	bottom: {
		headers: ["Size", "Waist (stretched)", "Hip", "Rise", "Length"],
		rows: [
			["S", "62 to 80", 100, 30, 94],
			["M", "68 to 86", 106, 31, 96],
			["L", "74 to 92", 112, 32, 97],
			["XL", "80 to 98", 118, 33, 98],
			["XXL", "86 to 104", 124, 34, 99],
		],
	},
	allsize: {
		headers: ["Size", "Chest or hip", "Waist (stretched)", "Length", "Fits"],
		rows: [
			["All size", 112, "64 to 96", "95 to 120", "S to L"],
			["Jumbo", 128, "76 to 112", "97 to 122", "XL to XXXL"],
		],
	},
};

/** Suggests a size from bust and hip, taking the larger of the two so nothing pulls. */
export function suggestSize(bust: number, hip: number): string | null {
	const b = BODY.findIndex((row) => bust <= row.bust[1]);
	const h = BODY.findIndex((row) => hip <= row.hip[1]);
	if (b < 0 || h < 0) return bust <= 120 && hip <= 124 ? "Jumbo" : null;
	return BODY[Math.max(b, h)].size;
}
