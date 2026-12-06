import { useLiveQuery } from "dexie-react-hooks";
import { createContext, type ReactNode, useContext, useMemo } from "react";
import { db } from "../db/db";
import { seededSnapshot } from "../db/seed";
import type {
	Customer,
	Delivery,
	Invoice,
	Lot,
	Payment,
	Product,
	Quotation,
	ReturnDoc,
	SalesOrder,
	Settings,
	StockRow,
	Target,
	Transfer,
} from "../db/types";
import { outstanding, uninvoicedValue } from "../lib/calc";
import { TODAY } from "../lib/dates";

export interface CustomerCredit {
	receivables: number;
	overdue: number;
	openOrders: number;
	exposure: number;
	limit: number;
	/** Exposure as a share of the limit; 0 for cash-on-delivery customers. */
	usage: number;
	available: number;
	/** Unallocated payments and credit notes above what the invoices owe. */
	onAccount: number;
}

export interface Store {
	products: Product[];
	productById: Map<string, Product>;
	stock: StockRow[];
	stockById: Map<string, StockRow>;
	lots: Lot[];
	lotsByKey: Map<string, Lot[]>;
	customers: Customer[];
	customerById: Map<string, Customer>;
	quotations: Quotation[];
	quotationById: Map<string, Quotation>;
	orders: SalesOrder[];
	orderById: Map<string, SalesOrder>;
	deliveries: Delivery[];
	deliveryById: Map<string, Delivery>;
	deliveriesByOrder: Map<string, Delivery[]>;
	invoices: Invoice[];
	invoiceById: Map<string, Invoice>;
	invoicesByOrder: Map<string, Invoice[]>;
	invoicesByCustomer: Map<string, Invoice[]>;
	payments: Payment[];
	paymentById: Map<string, Payment>;
	paymentsByInvoice: Map<string, { payment: Payment; amount: number }[]>;
	returns: ReturnDoc[];
	returnById: Map<string, ReturnDoc>;
	returnsByInvoice: Map<string, ReturnDoc[]>;
	transfers: Transfer[];
	transferById: Map<string, Transfer>;
	targets: Target[];
	settings: Settings;
	credit: Map<string, CustomerCredit>;
}

/** Orders whose uninvoiced value counts toward credit exposure. */
export const EXPOSED_STATUSES: SalesOrder["status"][] = ["confirmed", "in_fulfilment", "delivered"];

function group<T>(items: readonly T[], key: (item: T) => string): Map<string, T[]> {
	const map = new Map<string, T[]>();
	for (const item of items) {
		const k = key(item);
		const list = map.get(k);
		if (list) list.push(item);
		else map.set(k, [item]);
	}
	return map;
}

function build(raw: RawData): Store | null {
	const settings = raw.settings[0];
	if (!settings) return null;
	const byDate = <T extends { date: string; id: string }>(a: T, b: T) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id);
	const quotations = raw.quotations.slice().sort(byDate);
	const orders = raw.orders.slice().sort(byDate);
	const deliveries = raw.deliveries.slice().sort(byDate);
	const invoices = raw.invoices.slice().sort(byDate);
	const payments = raw.payments.slice().sort(byDate);
	const returns = raw.returns.slice().sort(byDate);
	const transfers = raw.transfers.slice().sort(byDate);

	const paymentsByInvoice = new Map<string, { payment: Payment; amount: number }[]>();
	for (const payment of payments) {
		for (const allocation of payment.allocations) {
			const list = paymentsByInvoice.get(allocation.invoiceId) ?? [];
			list.push({ payment, amount: allocation.amount });
			paymentsByInvoice.set(allocation.invoiceId, list);
		}
	}

	const credit = new Map<string, CustomerCredit>();
	for (const customer of raw.customers) {
		credit.set(customer.id, { receivables: 0, overdue: 0, openOrders: 0, exposure: 0, limit: customer.creditLimit, usage: 0, available: 0, onAccount: 0 });
	}
	for (const invoice of invoices) {
		const entry = credit.get(invoice.customerId);
		if (!entry) continue;
		const open = outstanding(invoice);
		entry.receivables += open;
		if (open > 0 && invoice.dueDate < TODAY) entry.overdue += open;
		const excess = invoice.paid + invoice.credited - invoice.total;
		if (excess > 0) entry.onAccount += excess;
	}
	for (const payment of payments) {
		const entry = credit.get(payment.customerId);
		if (entry) entry.onAccount += payment.unallocated;
	}
	for (const order of orders) {
		if (!EXPOSED_STATUSES.includes(order.status)) continue;
		const entry = credit.get(order.customerId);
		if (entry) entry.openOrders += uninvoicedValue(order);
	}
	for (const entry of credit.values()) {
		entry.exposure = entry.receivables + entry.openOrders;
		entry.usage = entry.limit > 0 ? entry.exposure / entry.limit : 0;
		entry.available = entry.limit - entry.exposure;
	}

	return {
		products: raw.products,
		productById: new Map(raw.products.map((p) => [p.id, p])),
		stock: raw.stock,
		stockById: new Map(raw.stock.map((s) => [s.id, s])),
		lots: raw.lots,
		lotsByKey: group(raw.lots, (lot) => `${lot.productId}@${lot.warehouseId}`),
		customers: raw.customers,
		customerById: new Map(raw.customers.map((c) => [c.id, c])),
		quotations,
		quotationById: new Map(quotations.map((q) => [q.id, q])),
		orders,
		orderById: new Map(orders.map((o) => [o.id, o])),
		deliveries,
		deliveryById: new Map(deliveries.map((d) => [d.id, d])),
		deliveriesByOrder: group(deliveries, (d) => d.orderId),
		invoices,
		invoiceById: new Map(invoices.map((i) => [i.id, i])),
		invoicesByOrder: group(invoices, (i) => i.orderId),
		invoicesByCustomer: group(invoices, (i) => i.customerId),
		payments,
		paymentById: new Map(payments.map((p) => [p.id, p])),
		paymentsByInvoice,
		returns,
		returnById: new Map(returns.map((r) => [r.id, r])),
		returnsByInvoice: group(returns, (r) => r.invoiceId),
		transfers,
		transferById: new Map(transfers.map((t) => [t.id, t])),
		targets: raw.targets,
		settings,
		credit,
	};
}

interface RawData {
	products: Product[];
	stock: StockRow[];
	lots: Lot[];
	customers: Customer[];
	quotations: Quotation[];
	orders: SalesOrder[];
	deliveries: Delivery[];
	invoices: Invoice[];
	payments: Payment[];
	returns: ReturnDoc[];
	transfers: Transfer[];
	targets: Target[];
	settings: Settings[];
}

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children, fallback }: { children: ReactNode; fallback: ReactNode }) {
	const raw = useLiveQuery(async (): Promise<RawData> => {
		const [products, stock, lots, customers, quotations, orders, deliveries, invoices, payments, returns, transfers, targets, settings] = await Promise.all([
			db.products.toArray(),
			db.stock.toArray(),
			db.lots.toArray(),
			db.customers.toArray(),
			db.quotations.toArray(),
			db.orders.toArray(),
			db.deliveries.toArray(),
			db.invoices.toArray(),
			db.payments.toArray(),
			db.returns.toArray(),
			db.transfers.toArray(),
			db.targets.toArray(),
			db.settings.toArray(),
		]);
		return { products, stock, lots, customers, quotations, orders, deliveries, invoices, payments, returns, transfers, targets, settings };
	}, []);
	const store = useMemo(() => {
		if (raw) return build(raw);
		const seeded = seededSnapshot();
		return seeded ? build({ ...seeded, settings: [seeded.settings] }) : null;
	}, [raw]);
	if (!store) return <>{fallback}</>;
	return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
	const store = useContext(StoreContext);
	if (!store) throw new Error("useStore must be used inside StoreProvider");
	return store;
}
