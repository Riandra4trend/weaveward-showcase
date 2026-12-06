/** Small seeded PRNG (mulberry32) so the demo tenant is identical on every first load. */
export class Rng {
	private state: number;

	constructor(seed: number) {
		this.state = seed >>> 0;
	}

	next(): number {
		this.state = (this.state + 0x6d2b79f5) >>> 0;
		let t = this.state;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	}

	/** Integer in [min, max], both inclusive. */
	int(min: number, max: number): number {
		return min + Math.floor(this.next() * (max - min + 1));
	}

	range(min: number, max: number): number {
		return min + this.next() * (max - min);
	}

	chance(probability: number): boolean {
		return this.next() < probability;
	}

	pick<T>(items: readonly T[]): T {
		const item = items[Math.floor(this.next() * items.length)];
		if (item === undefined) throw new Error("pick() needs a non-empty list");
		return item;
	}

	weighted<T>(items: readonly T[], weights: readonly number[]): T {
		const total = weights.reduce((sum, w) => sum + w, 0);
		let roll = this.next() * total;
		for (let i = 0; i < items.length; i += 1) {
			roll -= weights[i] ?? 0;
			if (roll <= 0) return items[i] as T;
		}
		return items[items.length - 1] as T;
	}

	shuffle<T>(items: readonly T[]): T[] {
		const copy = items.slice();
		for (let i = copy.length - 1; i > 0; i -= 1) {
			const j = Math.floor(this.next() * (i + 1));
			[copy[i], copy[j]] = [copy[j] as T, copy[i] as T];
		}
		return copy;
	}

	sample<T>(items: readonly T[], count: number): T[] {
		return this.shuffle(items).slice(0, Math.min(count, items.length));
	}
}
