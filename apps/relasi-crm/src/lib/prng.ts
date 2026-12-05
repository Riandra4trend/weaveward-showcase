export interface Rng {
	/** Uniform float in [0, 1). */
	next(): number;
	/** Integer in [min, max], both inclusive. */
	int(min: number, max: number): number;
	pick<T>(list: readonly T[]): T;
	weighted<T>(entries: readonly (readonly [T, number])[]): T;
	chance(probability: number): boolean;
	sample<T>(list: readonly T[], count: number): T[];
}

/** Mulberry32: small, fast and deterministic for a given seed. */
export function createRng(seed: number): Rng {
	let state = seed >>> 0;
	const next = () => {
		state = (state + 0x6d2b79f5) >>> 0;
		let t = state;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
	return {
		next,
		int: (min, max) => Math.floor(next() * (max - min + 1)) + min,
		pick(list) {
			const item = list[Math.floor(next() * list.length)];
			if (item === undefined) throw new Error("pick() needs a non-empty list");
			return item;
		},
		weighted(entries) {
			const total = entries.reduce((sum, [, weight]) => sum + weight, 0);
			let roll = next() * total;
			for (const [value, weight] of entries) {
				roll -= weight;
				if (roll <= 0) return value;
			}
			const last = entries[entries.length - 1];
			if (!last) throw new Error("weighted() needs entries");
			return last[0];
		},
		chance: (probability) => next() < probability,
		sample(list, count) {
			const copy = [...list];
			for (let i = copy.length - 1; i > 0; i -= 1) {
				const j = Math.floor(next() * (i + 1));
				[copy[i], copy[j]] = [copy[j] as (typeof copy)[number], copy[i] as (typeof copy)[number]];
			}
			return copy.slice(0, count);
		},
	};
}
