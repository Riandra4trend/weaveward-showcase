import type { Invoice, ReturnDoc, Settings } from "../db/types";
import type { Store } from "../state/store";
import { outstanding, uomFactor } from "./calc";
import { TODAY } from "./dates";
import { type AgingBucket, agingBucket } from "./domain";

/**
 * Revenue is recognised at invoice: the tax base (DPP) of posted invoices, less the tax base of credit notes
 * on the credit note date. Cost of goods follows the same rule, so margin and targets agree with invoices.
 */
export interface SaleFact {
	date: string;
	customerId: string;
	salespersonId: string;
	productId: string;
	revenue: number;
	cost: number;
	/** Pieces sold (negative for returns). */
	pieces: number;
	docId: string;
}

export function saleFacts(store: Store, filter?: (doc: Invoice | ReturnDoc) => boolean): SaleFact[] {
	const facts: SaleFact[] = [];
	for (const invoice of store.invoices) {
		if (filter && !filter(invoice)) continue;
		for (const line of invoice.lines) {
			const product = store.productById.get(line.productId);
			facts.push({
				date: invoice.date,
				customerId: invoice.customerId,
				salespersonId: invoice.salespersonId,
				productId: line.productId,
				revenue: line.net,
				cost: line.cost,
				pieces: line.qty * uomFactor(product, line.uom),
				docId: invoice.id,
			});
		}
	}
	for (const doc of store.returns) {
		if (!doc.creditNote || (filter && !filter(doc))) continue;
		for (const line of doc.lines) {
			const product = store.productById.get(line.productId);
			const pieces = line.qty * uomFactor(product, line.uom);
			facts.push({
				date: doc.creditNote.date,
				customerId: doc.customerId,
				salespersonId: doc.salespersonId,
				productId: line.productId,
				revenue: -line.qty * line.unitNet,
				// Resellable goods go back to stock at cost; damaged goods stay a cost of sale.
				cost: line.condition === "resell" ? -pieces * (product?.cost ?? 0) : 0,
				pieces: -pieces,
				docId: doc.id,
			});
		}
	}
	return facts;
}

export function sumBy<T>(items: readonly T[], key: (item: T) => string, value: (item: T) => number): Map<string, number> {
	const map = new Map<string, number>();
	for (const item of items) map.set(key(item), (map.get(key(item)) ?? 0) + value(item));
	return map;
}

export interface AgingRow {
	current: number;
	d30: number;
	d60: number;
	d90: number;
	d90p: number;
	total: number;
	count: number;
}

export function emptyAging(): AgingRow {
	return { current: 0, d30: 0, d60: 0, d90: 0, d90p: 0, total: 0, count: 0 };
}

export function aging(invoices: readonly Invoice[], asOf = TODAY): AgingRow {
	const row = emptyAging();
	for (const invoice of invoices) {
		const open = outstanding(invoice);
		if (open <= 0) continue;
		const bucket: AgingBucket = agingBucket(invoice.dueDate, asOf);
		row[bucket] += open;
		row.total += open;
		row.count += 1;
	}
	return row;
}

/** Commission on achieved revenue: nothing below the floor, the base rate up to target, the accelerated rate on all of it at or above target. */
export function commission(achieved: number, target: number, settings: Settings): { rate: number; amount: number } {
	const ratio = target > 0 ? achieved / target : 0;
	const { floorPct, baseRate, acceleratedRate } = settings.commission;
	const rate = ratio * 100 < floorPct ? 0 : ratio >= 1 ? acceleratedRate : baseRate;
	return { rate, amount: Math.round((achieved * rate) / 100) };
}
