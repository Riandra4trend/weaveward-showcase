/** Size charts shared by the product page size guide, the help page and llms-full.txt. */
import type { SizeKind } from "./products";

export interface FootRow {
	size: string;
	/** Foot length in cm, heel to longest toe. */
	cm: number;
}

export const WOMEN_FOOT: FootRow[] = [
	{ size: "36", cm: 23.0 },
	{ size: "37", cm: 23.7 },
	{ size: "38", cm: 24.3 },
	{ size: "39", cm: 25.0 },
	{ size: "40", cm: 25.7 },
	{ size: "41", cm: 26.3 },
];

export const MEN_FOOT: FootRow[] = [
	{ size: "39", cm: 25.0 },
	{ size: "40", cm: 25.7 },
	{ size: "41", cm: 26.3 },
	{ size: "42", cm: 27.0 },
	{ size: "43", cm: 27.7 },
	{ size: "44", cm: 28.3 },
];

export const KIDS_FOOT: (FootRow & { age: string })[] = [
	{ size: "24", cm: 15.0, age: "2 years" },
	{ size: "25", cm: 15.7, age: "2 to 3 years" },
	{ size: "26", cm: 16.3, age: "3 years" },
	{ size: "27", cm: 17.0, age: "4 years" },
	{ size: "28", cm: 17.7, age: "4 to 5 years" },
	{ size: "29", cm: 18.3, age: "5 to 6 years" },
	{ size: "30", cm: 19.0, age: "6 to 7 years" },
	{ size: "31", cm: 19.7, age: "7 to 8 years" },
];

export const MUKENA_SIZES = [
	{ size: "All size", height: "Up to 165 cm", top: "Top length 120 cm at the back", skirt: "Skirt length 105 cm, elastic waist 60 to 100 cm" },
	{ size: "Jumbo", height: "Up to 180 cm", top: "Top length 135 cm at the back", skirt: "Skirt length 115 cm, elastic waist 70 to 120 cm" },
];

export const KIDS_HIJAB_SIZES = [
	{ size: "S", age: "2 to 4 years", note: "Face opening 44 cm, front length 30 cm" },
	{ size: "M", age: "5 to 7 years", note: "Face opening 48 cm, front length 36 cm" },
	{ size: "L", age: "8 to 10 years", note: "Face opening 52 cm, front length 42 cm" },
];

export const FOOT_TABLE: Partial<Record<SizeKind, FootRow[]>> = {
	"women-eu": WOMEN_FOOT,
	"men-eu": MEN_FOOT,
	"kids-eu": KIDS_FOOT,
};

export const MEASURE_TIPS = [
	"Measure in the evening, when feet are at their largest",
	"Stand on a sheet of paper with your heel against a wall and mark the tip of your longest toe",
	"Measure heel to mark in centimetres and use the larger foot",
	"Between sizes: take the larger in wedges and heels, the smaller in slides",
];
