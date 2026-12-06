import type { Customer, Delivery, Invoice, InvoiceLine, Lot, LotPick, Product, SalesOrder, Series, Settings, Terms } from "../db/types";
import { lineNet, PPN_RATE, uomFactor } from "./calc";
import { addDays, diffDays, TODAY } from "./dates";

export const TERMS_DAYS: Record<Terms, number> = { COD: 0, NET14: 14, NET30: 30 };
export const TERMS_LABEL: Record<Terms, string> = { COD: "Cash on delivery", NET14: "NET 14", NET30: "NET 30" };

export const DEFAULT_PREFIXES: Record<Series, string> = {
	QT: "QT",
	SO: "SO",
	DO: "DO",
	INV: "INV",
	TAX: "TX-DEMO",
	PAY: "PAY",
	RT: "RT",
	CN: "CN",
	TR: "TR",
};

export const SERIES_LABEL: Record<Series, string> = {
	QT: "Quotation",
	SO: "Sales order",
	DO: "Delivery order (surat jalan)",
	INV: "Invoice",
	TAX: "Tax invoice (sample series)",
	PAY: "Payment receipt",
	RT: "Return request",
	CN: "Credit note",
	TR: "Stock transfer",
};

/** "SO-2612-0042"; tax invoices run per year: "TX-DEMO-26-000412". */
export function docNumber(series: Series, prefix: string, date: string, seq: number): string {
	const yy = date.slice(2, 4);
	if (series === "TAX") return `${prefix}-${yy}-${String(seq).padStart(6, "0")}`;
	return `${prefix}-${yy}${date.slice(5, 7)}-${String(seq).padStart(4, "0")}`;
}

export function counterKey(series: Series, date: string): string {
	return series === "TAX" ? `${series}-${date.slice(2, 4)}` : `${series}-${date.slice(2, 4)}${date.slice(5, 7)}`;
}

/** Takes the next number in a series and advances the counter on the settings object. */
export function takeNumber(settings: Settings, series: Series, date: string): string {
	const key = counterKey(series, date);
	const seq = (settings.counters[key] ?? 0) + 1;
	settings.counters[key] = seq;
	return docNumber(series, settings.prefixes[series], date, seq);
}

export type AgingBucket = "current" | "d30" | "d60" | "d90" | "d90p";

export const AGING_BUCKETS: { key: AgingBucket; label: string; short: string; color: string }[] = [
	{ key: "current", label: "Current (not yet due)", short: "Current", color: "#0F766E" },
	{ key: "d30", label: "1 to 30 days overdue", short: "1 to 30", color: "#3A5FD0" },
	{ key: "d60", label: "31 to 60 days overdue", short: "31 to 60", color: "#D9861A" },
	{ key: "d90", label: "61 to 90 days overdue", short: "61 to 90", color: "#B45309" },
	{ key: "d90p", label: "Over 90 days overdue", short: "Over 90", color: "#C8302B" },
];

export function daysOverdue(dueDate: string, asOf = TODAY): number {
	return Math.max(0, diffDays(asOf, dueDate));
}

export function agingBucket(dueDate: string, asOf = TODAY): AgingBucket {
	const days = diffDays(asOf, dueDate);
	if (days <= 0) return "current";
	if (days <= 30) return "d30";
	if (days <= 60) return "d60";
	if (days <= 90) return "d90";
	return "d90p";
}

/** First-expiry-first-out picking across the lots of one product in one warehouse. Returns what could be picked. */
export function fefoPick(lots: readonly Lot[], pieces: number): LotPick[] {
	const picks: LotPick[] = [];
	let left = pieces;
	const sorted = lots.filter((lot) => lot.qty > 0).sort((a, b) => a.expiry.localeCompare(b.expiry) || a.lot.localeCompare(b.lot));
	for (const lot of sorted) {
		if (left <= 0) break;
		const take = Math.min(lot.qty, left);
		picks.push({ lot: lot.lot, expiry: lot.expiry, qty: take });
		left -= take;
	}
	return picks;
}

/**
 * Builds invoice lines and totals for the delivered quantities on the given deliveries.
 * Line nets carry the order's header discount so margin reports add up to the tax base.
 */
export function invoiceAmounts(
	order: Pick<SalesOrder, "lines" | "headerDiscountPct">,
	deliveries: readonly Pick<Delivery, "lines">[],
	products: ReadonlyMap<string, Product>,
): Pick<Invoice, "lines" | "subtotal" | "headerDiscount" | "dpp" | "ppn" | "total" | "cogs" | "headerDiscountPct"> {
	const qtyByLine = new Map<string, number>();
	for (const delivery of deliveries) {
		for (const line of delivery.lines) qtyByLine.set(line.lineId, (qtyByLine.get(line.lineId) ?? 0) + line.qty);
	}
	const keep = 1 - order.headerDiscountPct / 100;
	const lines: InvoiceLine[] = [];
	let subtotal = 0;
	let cogs = 0;
	for (const orderLine of order.lines) {
		const qty = qtyByLine.get(orderLine.id) ?? 0;
		if (qty <= 0) continue;
		const product = products.get(orderLine.productId);
		const gross = lineNet(orderLine, qty);
		const cost = Math.round(qty * uomFactor(product, orderLine.uom) * (product?.cost ?? 0));
		subtotal += gross;
		cogs += cost;
		lines.push({
			lineId: orderLine.id,
			productId: orderLine.productId,
			uom: orderLine.uom,
			qty,
			unitPrice: orderLine.unitPrice,
			discountPct: orderLine.discountPct,
			net: Math.round(gross * keep),
			cost,
		});
	}
	const dpp = Math.round(subtotal * keep);
	const ppn = Math.round(dpp * PPN_RATE);
	return { lines, subtotal, headerDiscount: subtotal - dpp, dpp, ppn, total: dpp + ppn, cogs, headerDiscountPct: order.headerDiscountPct };
}

export function dueDateFor(customer: Pick<Customer, "terms">, invoiceDate: string): string {
	return addDays(invoiceDate, TERMS_DAYS[customer.terms]);
}

export function priceFor(product: Product, group: Customer["group"], uom: "ctn" | "pcs"): number {
	return product.prices[group] * uomFactor(product, uom);
}
