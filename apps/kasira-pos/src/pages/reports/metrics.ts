import type { Category, Order, PaymentMethod, Product, Role, Staff } from "../../db/schema";
import { addDays, fmtDay, fmtWeekday, isoDay, startOfDay } from "../../lib/format";
import { orderCost, orderNet, refundedAmount, totals as sharedTotals } from "../../lib/metrics";

/*
 * Revenue definitions shared with the dashboard (src/lib/metrics.ts computes the headline figures):
 * Gross sales   = sum of line.gross
 * Discounts     = sum of order.discountTotal
 * Net sales     = sum of line.net minus refunded refund.lines[].net
 * PPN           = sum of line.tax minus refunded tax
 * Service       = sum of line.service minus refunded service
 * COGS          = sum of line.cost minus refunded cost
 * Gross profit  = Net sales minus COGS
 * Transactions  = orders whose status is not "refunded"
 * Refunds are counted against the order they belong to, so a period always reconciles on its own orders.
 */

export interface Totals {
	gross: number;
	discounts: number;
	net: number;
	tax: number;
	service: number;
	cost: number;
	profit: number;
	/** Money paid back to customers (refund.amount). */
	refunded: number;
	/** Net sales taken back by refunds. */
	refundedNet: number;
	refundCount: number;
	transactions: number;
	items: number;
}

export interface LineRefund {
	qty: number;
	net: number;
	tax: number;
	service: number;
	cost: number;
	amount: number;
}

export interface SeriesRow {
	key: string;
	label: string;
	/** Long label for tooltips and CSV. */
	title: string;
	net: number;
	orders: number;
	gross: number;
	discounts: number;
	cost: number;
	profit: number;
	refunded: number;
}

export interface ProductRow {
	id: string;
	name: string;
	categoryName: string;
	color: string;
	qty: number;
	gross: number;
	net: number;
	cost: number;
	profit: number;
	margin: number;
}

export interface CategoryRow {
	id: string;
	name: string;
	color: string;
	qty: number;
	gross: number;
	net: number;
	cost: number;
	profit: number;
	margin: number;
	share: number;
	profitShare: number;
}

export interface PaymentRow {
	method: PaymentMethod;
	count: number;
	collected: number;
	refunded: number;
	net: number;
	share: number;
}

export interface StaffRow {
	id: string;
	name: string;
	role: Role | undefined;
	orders: number;
	net: number;
	avg: number;
	refundCount: number;
	refunded: number;
}

export interface PpnRow {
	key: string;
	label: string;
	/** Net sales plus service on taxable lines, after refunds. */
	base: number;
	/** Net sales on lines that carry no PPN, after refunds. */
	exempt: number;
	ppn: number;
	ppnRefunded: number;
	ppnNet: number;
	service: number;
	serviceRefunded: number;
	serviceNet: number;
}

export interface Heatmap {
	/** Monday first. */
	weekdays: string[];
	hours: number[];
	orders: number[][];
	net: number[][];
}

export interface Report {
	totals: Totals;
	/** One row per day, or one per hour when the range is a single day. */
	series: SeriesRow[];
	hourly: boolean;
	products: ProductRow[];
	categories: CategoryRow[];
	payments: PaymentRow[];
	staff: StaffRow[];
	heat: Heatmap;
	ppn: PpnRow[];
	ppnTotal: PpnRow;
}

export const HEAT_HOURS = Array.from({ length: 15 }, (_, index) => index + 7);
export const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const PAYMENT_ORDER: PaymentMethod[] = ["qris", "cash", "card", "ewallet"];

export function refundsByLine(order: Order): Map<string, LineRefund> {
	const map = new Map<string, LineRefund>();
	for (const refund of order.refunds) {
		for (const line of refund.lines) {
			const entry = map.get(line.lineId) ?? { qty: 0, net: 0, tax: 0, service: 0, cost: 0, amount: 0 };
			entry.qty += line.qty;
			entry.net += line.net;
			entry.tax += line.tax;
			entry.service += line.service;
			entry.cost += line.cost;
			entry.amount += line.amount;
			map.set(line.lineId, entry);
		}
	}
	return map;
}

const NO_REFUND: LineRefund = { qty: 0, net: 0, tax: 0, service: 0, cost: 0, amount: 0 };

/** Headline figures for a set of orders: the dashboard's totals plus gross sales and refund detail. */
export function summarise(orders: Order[]): Totals {
	const shared = sharedTotals(orders);
	let gross = 0;
	let refundedNet = 0;
	let refundCount = 0;
	for (const order of orders) {
		refundCount += order.refunds.length;
		for (const line of order.lines) gross += line.gross;
		for (const refund of order.refunds) for (const line of refund.lines) refundedNet += line.net;
	}
	return {
		gross,
		discounts: shared.discounts,
		net: shared.net,
		tax: shared.tax,
		service: shared.service,
		cost: shared.cost,
		profit: shared.net - shared.cost,
		refunded: shared.refunds,
		refundedNet,
		refundCount,
		transactions: shared.orders,
		items: shared.items,
	};
}

function hourLabel(hour: number): string {
	return `${String(hour).padStart(2, "0")}.00`;
}

function emptyPpn(key: string, label: string): PpnRow {
	return { key, label, base: 0, exempt: 0, ppn: 0, ppnRefunded: 0, ppnNet: 0, service: 0, serviceRefunded: 0, serviceNet: 0 };
}

export function buildReport(
	orders: Order[],
	from: number,
	to: number,
	lookups: { products: Map<string, Product>; categories: Map<string, Category>; staff: Map<string, Staff> },
): Report {
	const totals = summarise(orders);
	const hourly = startOfDay(from) === startOfDay(to);

	const series = new Map<string, SeriesRow>();
	const ppn = new Map<string, PpnRow>();
	if (hourly) {
		for (const hour of HEAT_HOURS) {
			const key = String(hour);
			series.set(key, { key, label: hourLabel(hour), title: `${hourLabel(hour)} to ${hourLabel(hour + 1)}`, net: 0, orders: 0, gross: 0, discounts: 0, cost: 0, profit: 0, refunded: 0 });
		}
	}
	for (let day = startOfDay(from); day <= to; day = addDays(day, 1)) {
		const key = isoDay(day);
		if (!hourly) series.set(key, { key, label: fmtDay(day), title: fmtWeekday(day), net: 0, orders: 0, gross: 0, discounts: 0, cost: 0, profit: 0, refunded: 0 });
		ppn.set(key, emptyPpn(key, fmtWeekday(day)));
	}

	const products = new Map<string, ProductRow>();
	const categories = new Map<string, CategoryRow>();
	const payments = new Map<PaymentMethod, PaymentRow>(PAYMENT_ORDER.map((method) => [method, { method, count: 0, collected: 0, refunded: 0, net: 0, share: 0 }]));
	const staff = new Map<string, StaffRow>();
	const heatOrders = WEEKDAYS.map(() => HEAT_HOURS.map(() => 0));
	const heatNet = WEEKDAYS.map(() => HEAT_HOURS.map(() => 0));

	for (const order of orders) {
		const refunds = refundsByLine(order);
		const date = new Date(order.at);
		const hour = date.getHours();
		const live = order.status !== "refunded";
		const seriesKey = hourly ? String(Math.min(21, Math.max(7, hour))) : isoDay(order.at);
		const point = series.get(seriesKey);
		const ppnRow = ppn.get(isoDay(order.at));
		const person =
			staff.get(order.staffId) ??
			(() => {
				const member = lookups.staff.get(order.staffId);
				const row: StaffRow = { id: order.staffId, name: member?.name ?? "Former staff", role: member?.role, orders: 0, net: 0, avg: 0, refundCount: 0, refunded: 0 };
				staff.set(order.staffId, row);
				return row;
			})();

		const net = orderNet(order);
		const cost = orderCost(order);
		let orderGross = 0;
		for (const line of order.lines) {
			const back = refunds.get(line.id) ?? NO_REFUND;
			const lineNet = line.net - back.net;
			const lineCost = line.cost - back.cost;
			const qty = line.qty - back.qty;
			orderGross += line.gross;

			const product = lookups.products.get(line.productId);
			const category = lookups.categories.get(line.categoryId);
			const productRow =
				products.get(line.productId) ??
				(() => {
					const row: ProductRow = { id: line.productId, name: product?.name ?? line.name, categoryName: category?.name ?? "Other", color: category?.color ?? "#64748b", qty: 0, gross: 0, net: 0, cost: 0, profit: 0, margin: 0 };
					products.set(line.productId, row);
					return row;
				})();
			productRow.qty += qty;
			productRow.gross += line.gross;
			productRow.net += lineNet;
			productRow.cost += lineCost;

			const categoryRow =
				categories.get(line.categoryId) ??
				(() => {
					const row: CategoryRow = { id: line.categoryId, name: category?.name ?? "Other", color: category?.color ?? "#64748b", qty: 0, gross: 0, net: 0, cost: 0, profit: 0, margin: 0, share: 0, profitShare: 0 };
					categories.set(line.categoryId, row);
					return row;
				})();
			categoryRow.qty += qty;
			categoryRow.gross += line.gross;
			categoryRow.net += lineNet;
			categoryRow.cost += lineCost;

			if (ppnRow) {
				if (line.tax > 0) {
					ppnRow.base += line.net + line.service - back.net - back.service;
				} else {
					ppnRow.exempt += lineNet;
				}
				ppnRow.ppn += line.tax;
				ppnRow.ppnRefunded += back.tax;
				ppnRow.service += line.service;
				ppnRow.serviceRefunded += back.service;
			}
		}

		if (point) {
			point.net += net;
			point.gross += orderGross;
			point.discounts += order.discountTotal;
			point.cost += cost;
			point.refunded += refundedAmount(order);
			if (live) point.orders += 1;
		}

		if (live) {
			person.orders += 1;
			const weekday = (date.getDay() + 6) % 7;
			const column = Math.min(HEAT_HOURS.length - 1, Math.max(0, hour - 7));
			const heatOrderRow = heatOrders[weekday];
			const heatNetRow = heatNet[weekday];
			if (heatOrderRow && heatNetRow) {
				heatOrderRow[column] = (heatOrderRow[column] ?? 0) + 1;
				heatNetRow[column] = (heatNetRow[column] ?? 0) + net;
			}
		}
		person.net += net;
		person.refundCount += order.refunds.length;

		for (const payment of order.payments) {
			const row = payments.get(payment.method);
			if (!row) continue;
			row.count += 1;
			row.collected += payment.amount;
		}
		for (const refund of order.refunds) {
			person.refunded += refund.amount;
			const row = payments.get(refund.method);
			if (row) row.refunded += refund.amount;
		}
	}

	for (const row of series.values()) row.profit = row.net - row.cost;
	for (const row of products.values()) {
		row.profit = row.net - row.cost;
		row.margin = row.net > 0 ? row.profit / row.net : 0;
	}
	for (const row of categories.values()) {
		row.profit = row.net - row.cost;
		row.margin = row.net > 0 ? row.profit / row.net : 0;
		row.share = totals.net > 0 ? row.net / totals.net : 0;
		row.profitShare = totals.profit > 0 ? row.profit / totals.profit : 0;
	}
	const paymentRows = [...payments.values()];
	const collectedNet = paymentRows.reduce((sum, row) => sum + row.collected - row.refunded, 0);
	for (const row of paymentRows) {
		row.net = row.collected - row.refunded;
		row.share = collectedNet > 0 ? row.net / collectedNet : 0;
	}
	for (const row of staff.values()) row.avg = row.orders > 0 ? Math.round(row.net / row.orders) : 0;

	const ppnTotal = emptyPpn("total", "Total");
	for (const row of ppn.values()) {
		row.ppnNet = row.ppn - row.ppnRefunded;
		row.serviceNet = row.service - row.serviceRefunded;
		ppnTotal.base += row.base;
		ppnTotal.exempt += row.exempt;
		ppnTotal.ppn += row.ppn;
		ppnTotal.ppnRefunded += row.ppnRefunded;
		ppnTotal.ppnNet += row.ppnNet;
		ppnTotal.service += row.service;
		ppnTotal.serviceRefunded += row.serviceRefunded;
		ppnTotal.serviceNet += row.serviceNet;
	}

	return {
		totals,
		series: [...series.values()],
		hourly,
		products: [...products.values()].sort((a, b) => b.net - a.net),
		categories: [...categories.values()].sort((a, b) => b.net - a.net),
		payments: paymentRows,
		staff: [...staff.values()].sort((a, b) => b.net - a.net),
		heat: { weekdays: WEEKDAYS, hours: HEAT_HOURS, orders: heatOrders, net: heatNet },
		ppn: [...ppn.values()],
		ppnTotal,
	};
}

export function hourRange(hour: number): string {
	return `${hourLabel(hour)} to ${hourLabel(hour + 1)}`;
}
