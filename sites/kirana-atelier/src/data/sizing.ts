/** Body measurements in centimetres for each Kirana size. */
export interface SizeRow {
	size: string;
	chest: [number, number];
	waist: [number, number];
	hip: [number, number];
}

export const SIZE_CHARTS: Record<"women" | "men" | "unisex", SizeRow[]> = {
	women: [
		{ size: "XS", chest: [78, 83], waist: [60, 65], hip: [86, 90] },
		{ size: "S", chest: [83, 88], waist: [65, 70], hip: [90, 95] },
		{ size: "M", chest: [88, 94], waist: [70, 76], hip: [95, 100] },
		{ size: "L", chest: [94, 100], waist: [76, 82], hip: [100, 106] },
		{ size: "XL", chest: [100, 108], waist: [82, 90], hip: [106, 114] },
	],
	men: [
		{ size: "S", chest: [90, 96], waist: [74, 80], hip: [90, 96] },
		{ size: "M", chest: [96, 102], waist: [80, 86], hip: [96, 102] },
		{ size: "L", chest: [102, 108], waist: [86, 92], hip: [102, 108] },
		{ size: "XL", chest: [108, 114], waist: [92, 98], hip: [108, 114] },
		{ size: "XXL", chest: [114, 122], waist: [98, 106], hip: [114, 122] },
	],
	unisex: [
		{ size: "S/M", chest: [80, 100], waist: [62, 82], hip: [88, 104] },
		{ size: "L/XL", chest: [100, 120], waist: [82, 102], hip: [104, 120] },
	],
};
