/** GERAK body measurements per size, in centimetres, for the size guide, converter and llms.txt. */

export interface SizeRow {
	size: string;
	chest: [number, number];
	waist: [number, number];
	hip: [number, number];
	/** Garment measurements of a regular-fit tee laid flat. */
	teeWidth: number;
	teeLength: number;
	/** Inseam of the Harian training pants. */
	inseam: number;
	height: string;
}

export const SIZE_CHART: SizeRow[] = [
	{ size: "S", chest: [88, 94], waist: [66, 72], hip: [86, 92], teeWidth: 50, teeLength: 68, inseam: 70, height: "155 to 162 cm" },
	{ size: "M", chest: [94, 100], waist: [72, 78], hip: [92, 98], teeWidth: 52, teeLength: 70, inseam: 72, height: "160 to 168 cm" },
	{ size: "L", chest: [100, 106], waist: [78, 84], hip: [98, 104], teeWidth: 55, teeLength: 72, inseam: 74, height: "165 to 173 cm" },
	{ size: "XL", chest: [106, 112], waist: [84, 90], hip: [104, 110], teeWidth: 58, teeLength: 74, inseam: 75, height: "170 to 178 cm" },
	{ size: "XXL", chest: [112, 120], waist: [90, 98], hip: [110, 118], teeWidth: 61, teeLength: 76, inseam: 76, height: "173 to 182 cm" },
	{ size: "XXXL", chest: [120, 128], waist: [98, 106], hip: [118, 126], teeWidth: 64, teeLength: 78, inseam: 77, height: "175 to 185 cm" },
];

export const MEASURING_TIPS = [
	"Chest: measure around the fullest part, under the arms, keeping the tape level",
	"Waist: measure around your natural waist, where you wear training pants, without pulling the tape tight",
	"Hip: stand with feet together and measure around the fullest part of the seat",
	"Between two sizes: take the larger for oversized tees and joggers, the smaller for jerseys and running shorts",
];

/** The smallest size whose range covers every measurement given; null when nothing fits. */
export function recommendSize(measure: { chest?: number; waist?: number; hip?: number }): string | null {
	const fits = (value: number | undefined, [, max]: [number, number]) => value === undefined || value <= max;
	const row = SIZE_CHART.find((entry) => fits(measure.chest, entry.chest) && fits(measure.waist, entry.waist) && fits(measure.hip, entry.hip));
	return row?.size ?? null;
}
