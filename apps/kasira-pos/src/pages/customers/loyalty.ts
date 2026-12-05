import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../../db/schema";
import { uid } from "../../lib/format";

export const TIERS = [
	{ name: "Biji", from: 0 },
	{ name: "Roti", from: 1_000_000 },
	{ name: "Lumbung", from: 3_000_000 },
] as const;

/** Where a customer sits between their tier and the next one, by lifetime spend. */
export function tierProgress(totalSpent: number): { next?: (typeof TIERS)[number]; remaining: number; ratio: number } {
	const index = TIERS.findLastIndex((tier) => totalSpent >= tier.from);
	const current = TIERS[Math.max(0, index)] ?? TIERS[0];
	const next = TIERS[index + 1];
	if (!next) return { remaining: 0, ratio: 1 };
	return { next, remaining: next.from - totalSpent, ratio: (totalSpent - current.from) / (next.from - current.from) };
}

export interface PointAdjustment {
	id: string;
	at: number;
	delta: number;
	reason: string;
	staffId: string;
}

const metaKey = (customerId: string) => `points-adjust:${customerId}`;

function parse(value: string | number | undefined): PointAdjustment[] {
	if (typeof value !== "string") return [];
	try {
		const parsed = JSON.parse(value) as unknown;
		return Array.isArray(parsed) ? (parsed as PointAdjustment[]) : [];
	} catch {
		return [];
	}
}

/** Manual adjustments for one customer, kept in the meta table so the ledger can show them. */
export function usePointAdjustments(customerId: string | undefined): PointAdjustment[] | undefined {
	return useLiveQuery(async () => (customerId ? parse((await db.meta.get(metaKey(customerId)))?.value) : []), [customerId]);
}

/**
 * Adds or removes points by hand. The balance never drops below zero; the applied delta is
 * what gets logged, so the ledger always agrees with the balance change.
 */
export async function adjustPoints(customerId: string, delta: number, reason: string, staffId: string): Promise<number> {
	return db.transaction("rw", db.customers, db.meta, async () => {
		const customer = await db.customers.get(customerId);
		if (!customer) throw new Error("Customer not found");
		const points = Math.max(0, customer.points + delta);
		const applied = points - customer.points;
		await db.customers.put({ ...customer, points });
		const key = metaKey(customerId);
		const log = parse((await db.meta.get(key))?.value);
		log.push({ id: uid("pa"), at: Date.now(), delta: applied, reason, staffId });
		await db.meta.put({ key, value: JSON.stringify(log) });
		return applied;
	});
}
