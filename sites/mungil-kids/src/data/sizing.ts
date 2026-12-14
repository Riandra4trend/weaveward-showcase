/**
 * The Mungil age size chart and the size finder logic, shared by the size
 * finder page, the product page dialog, the help page size guide and llms.txt.
 * Heights and weights follow typical growth for Indonesian children; every
 * size is cut with room to grow.
 */

export type SizeId = "0-3M" | "3-6M" | "6-12M" | "12-18M" | "18-24M" | "2Y" | "3Y" | "4Y" | "5Y" | "6Y";

export interface SizeRow {
	id: SizeId;
	age: string;
	/** Age range in months, upper bound exclusive. */
	months: [number, number];
	/** Height in cm, upper bound exclusive. */
	height: [number, number];
	/** Weight in kg, upper bound exclusive. */
	weight: [number, number];
	/** Finished garment chest, laid flat and doubled, in cm. */
	chest: number;
	/** Body length of a top or sleepsuit from shoulder to hem, in cm. */
	length: number;
}

export const SIZE_CHART: SizeRow[] = [
	{ id: "0-3M", age: "0 to 3 months", months: [0, 3], height: [48, 62], weight: [2.5, 6], chest: 42, length: 30 },
	{ id: "3-6M", age: "3 to 6 months", months: [3, 6], height: [62, 68], weight: [6, 7.8], chest: 45, length: 33 },
	{ id: "6-12M", age: "6 to 12 months", months: [6, 12], height: [68, 76], weight: [7.8, 10], chest: 48, length: 36 },
	{ id: "12-18M", age: "12 to 18 months", months: [12, 18], height: [76, 83], weight: [10, 11.5], chest: 51, length: 38 },
	{ id: "18-24M", age: "18 to 24 months", months: [18, 24], height: [83, 89], weight: [11.5, 12.8], chest: 53, length: 40 },
	{ id: "2Y", age: "2 years", months: [24, 36], height: [89, 97], weight: [12.8, 14.6], chest: 55, length: 42 },
	{ id: "3Y", age: "3 years", months: [36, 48], height: [97, 104], weight: [14.6, 16.6], chest: 57, length: 44 },
	{ id: "4Y", age: "4 years", months: [48, 60], height: [104, 111], weight: [16.6, 18.6], chest: 60, length: 47 },
	{ id: "5Y", age: "5 years", months: [60, 72], height: [111, 117], weight: [18.6, 20.8], chest: 62, length: 50 },
	{ id: "6Y", age: "6 years", months: [72, 84], height: [117, 124], weight: [20.8, 23.5], chest: 65, length: 53 },
];

export const SIZE_ORDER: SizeId[] = SIZE_CHART.map((row) => row.id);

export function sizeRow(id: string): SizeRow | undefined {
	return SIZE_CHART.find((row) => row.id === id);
}

export interface FinderInput {
	/** Age in months. */
	months?: number | null;
	heightCm?: number | null;
	weightKg?: number | null;
}

export interface FinderResult {
	size: SizeId;
	/** Which measurement decided the size. */
	basis: "height" | "weight" | "age";
	/** Plain-language reasoning shown under the result. */
	notes: string[];
	/** Set when the child sits near the top of the range. */
	sizeUp?: SizeId;
}

function indexFor(value: number, key: "months" | "height" | "weight"): number {
	const first = SIZE_CHART[0];
	const last = SIZE_CHART[SIZE_CHART.length - 1];
	if (!first || !last) return 0;
	if (value < first[key][0]) return 0;
	if (value >= last[key][1]) return SIZE_CHART.length - 1;
	const index = SIZE_CHART.findIndex((row) => value >= row[key][0] && value < row[key][1]);
	return index < 0 ? SIZE_CHART.length - 1 : index;
}

/**
 * Height decides length, weight decides width, age is the fallback.
 * When weight points to a larger size than height, the larger size wins so
 * the garment never pulls across the tummy; near the top of a height range
 * the next size up is offered for growing room.
 */
export function findSize(input: FinderInput): FinderResult | null {
	const { months, heightCm, weightKg } = input;
	const has = (value: number | null | undefined): value is number => typeof value === "number" && Number.isFinite(value) && value > 0;
	if (!has(months) && !has(heightCm) && !has(weightKg)) return null;

	const notes: string[] = [];
	let index: number;
	let basis: FinderResult["basis"];

	if (has(heightCm)) {
		index = indexFor(heightCm, "height");
		basis = "height";
		notes.push(`A height of ${heightCm} cm falls in our ${SIZE_CHART[index]?.id} range.`);
		if (has(weightKg)) {
			const byWeight = indexFor(weightKg, "weight");
			if (byWeight > index) {
				index = byWeight;
				basis = "weight";
				notes.push(`At ${weightKg} kg we move up to ${SIZE_CHART[index]?.id} so the fit stays roomy across the tummy.`);
			} else {
				notes.push(`A weight of ${weightKg} kg fits comfortably in that size.`);
			}
		}
	} else if (has(weightKg)) {
		index = indexFor(weightKg, "weight");
		basis = "weight";
		notes.push(`A weight of ${weightKg} kg matches our ${SIZE_CHART[index]?.id} range. Add a height for a closer match.`);
	} else {
		index = indexFor(months as number, "months");
		basis = "age";
		notes.push(`By age alone we suggest ${SIZE_CHART[index]?.id}. Children grow at their own pace, so a height gives a closer match.`);
	}

	if (has(months) && basis !== "age") {
		const byAge = indexFor(months, "months");
		if (Math.abs(byAge - index) >= 2) notes.push("That is a different size from the age label, which is common: measurements beat age every time.");
	}

	const row = SIZE_CHART[index] ?? SIZE_CHART[0]!;
	let sizeUp: SizeId | undefined;
	if (has(heightCm) && basis === "height" && heightCm >= row.height[1] - 2 && index < SIZE_CHART.length - 1) {
		sizeUp = SIZE_CHART[index + 1]?.id;
		notes.push(`Near the top of the range: choose ${sizeUp} if you want it to last a few more months.`);
	}

	return { size: row.id, basis, notes, sizeUp };
}

/** The nearest size a product actually carries, preferring the larger one when equally close. */
export function nearestAvailable(size: SizeId, available: readonly string[]): string | null {
	const target = SIZE_ORDER.indexOf(size);
	let best: string | null = null;
	let bestDistance = Number.POSITIVE_INFINITY;
	for (const candidate of available) {
		const index = SIZE_ORDER.indexOf(candidate as SizeId);
		if (index < 0) continue;
		const distance = Math.abs(index - target) - (index > target ? 0.1 : 0);
		if (distance < bestDistance) {
			bestDistance = distance;
			best = candidate;
		}
	}
	return best;
}
