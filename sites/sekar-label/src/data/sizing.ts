/** Size charts used by the size guide on product pages and the help page. */

export interface BergoSize {
	size: string;
	/** Face opening (around the face) in cm. */
	face: [number, number];
	front: number;
	back: number;
	/** Typical wearer height in cm. */
	height: string;
}

export const BERGO_SIZES: BergoSize[] = [
	{ size: "S", face: [50, 53], front: 55, back: 45, height: "Up to 150 cm" },
	{ size: "M", face: [53, 56], front: 62, back: 50, height: "150 to 160 cm" },
	{ size: "L", face: [56, 59], front: 70, back: 55, height: "158 to 168 cm" },
	{ size: "XL", face: [59, 62], front: 78, back: 60, height: "165 cm and taller" },
];

export interface GirlSize {
	size: string;
	head: [number, number];
	front: number;
	height: string;
}

export const GIRL_SIZES: GirlSize[] = [
	{ size: "2 to 4 yrs", head: [46, 49], front: 30, height: "86 to 104 cm" },
	{ size: "5 to 7 yrs", head: [49, 51], front: 36, height: "104 to 122 cm" },
	{ size: "8 to 10 yrs", head: [51, 53], front: 42, height: "122 to 140 cm" },
	{ size: "11 to 12 yrs", head: [53, 55], front: 48, height: "140 to 152 cm" },
];

export const SQUARE_SIZES = [
	{ size: "90 x 90 cm", use: "Bandana ties, neck knots and layering over an inner" },
	{ size: "115 x 115 cm", use: "The classic square: a front fold that covers the neck and upper chest" },
	{ size: "130 x 130 cm", use: "Jumbo: longer styles that cover the chest fully" },
	{ size: "175 x 75 cm", use: "Pashmina: single or double wraps and loose drapes" },
	{ size: "180 x 80 cm and longer", use: "Extra-long pashmina for syar'i styles over the shoulders" },
];

/** Picks the bergo size for a face measurement; between sizes, the larger one gives more room. */
export function bergoFor(face: number): BergoSize | null {
	if (!Number.isFinite(face) || face < 45 || face > 66) return null;
	return BERGO_SIZES.find((entry) => face <= entry.face[1]) ?? BERGO_SIZES[BERGO_SIZES.length - 1];
}

export function girlFor(head: number): GirlSize | null {
	if (!Number.isFinite(head) || head < 42 || head > 58) return null;
	return GIRL_SIZES.find((entry) => head <= entry.head[1]) ?? GIRL_SIZES[GIRL_SIZES.length - 1];
}
