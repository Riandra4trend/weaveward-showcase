import type { Invoice, Line, OrderLine, Product, SalesOrder, Uom } from "../db/types";

/** PPN (value added tax) applied to the tax base on every quotation, order and invoice. */
export const PPN_RATE = 0.11;

export function uomFactor(product: Pick<Product, "caseQty"> | undefined, uom: Uom): number {
	return uom === "ctn" ? (product?.caseQty ?? 1) : 1;
}

/** Net line amount after the line discount, before the header discount and PPN. */
export function lineNet(line: Pick<Line, "qty" | "unitPrice" | "discountPct">, qty = line.qty): number {
	return Math.round(qty * line.unitPrice * (1 - line.discountPct / 100));
}

export interface Totals {
	gross: number;
	lineDiscount: number;
	subtotal: number;
	headerDiscount: number;
	dpp: number;
	ppn: number;
	total: number;
}

export function totals(lines: readonly Pick<Line, "qty" | "unitPrice" | "discountPct">[], headerDiscountPct: number): Totals {
	let gross = 0;
	let subtotal = 0;
	for (const line of lines) {
		gross += Math.round(line.qty * line.unitPrice);
		subtotal += lineNet(line);
	}
	const headerDiscount = Math.round((subtotal * headerDiscountPct) / 100);
	const dpp = subtotal - headerDiscount;
	const ppn = Math.round(dpp * PPN_RATE);
	return { gross, lineDiscount: gross - subtotal, subtotal, headerDiscount, dpp, ppn, total: dpp + ppn };
}

/** Largest combined discount on any line (line discount compounded with the header discount), in percent. */
export function maxDiscountPct(lines: readonly Pick<Line, "discountPct">[], headerDiscountPct: number): number {
	let max = headerDiscountPct;
	for (const line of lines) {
		const combined = 100 * (1 - (1 - line.discountPct / 100) * (1 - headerDiscountPct / 100));
		if (combined > max) max = combined;
	}
	return Math.round(max * 100) / 100;
}

/** Value including PPN of the order quantities not yet invoiced: what the order still adds to credit exposure. */
export function uninvoicedValue(order: Pick<SalesOrder, "lines" | "headerDiscountPct" | "status">): number {
	if (order.status === "cancelled") return 0;
	let net = 0;
	for (const line of order.lines) {
		const open = Math.max(0, line.qty - line.invoiced);
		if (open > 0) net += lineNet(line, open);
	}
	const dpp = net * (1 - order.headerDiscountPct / 100);
	return Math.round(dpp * (1 + PPN_RATE));
}

export function outstanding(invoice: Pick<Invoice, "total" | "paid" | "credited">): number {
	return Math.max(0, invoice.total - invoice.paid - invoice.credited);
}

/** Units of the line that are neither shipped nor reserved: waiting for stock. */
export function backorder(line: Pick<OrderLine, "qty" | "shipped" | "reserved">): number {
	return Math.max(0, line.qty - line.shipped - line.reserved);
}

/** "12 ctn + 6 pcs" for a piece count. */
export function casesAndPieces(pieces: number, caseQty: number): string {
	if (caseQty <= 1) return `${pieces.toLocaleString("id-ID")} pcs`;
	const cases = Math.floor(pieces / caseQty);
	const rest = pieces - cases * caseQty;
	if (!rest) return `${cases.toLocaleString("id-ID")} ctn`;
	if (!cases) return `${rest} pcs`;
	return `${cases.toLocaleString("id-ID")} ctn + ${rest} pcs`;
}
