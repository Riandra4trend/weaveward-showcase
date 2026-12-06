import Dexie, { type Table } from "dexie";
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
} from "./types";

/** Bump when the generator changes so returning visitors get the new tenant. */
export const DATA_VERSION = 3;

class NiagaDb extends Dexie {
	products!: Table<Product, string>;
	stock!: Table<StockRow, string>;
	lots!: Table<Lot, string>;
	customers!: Table<Customer, string>;
	quotations!: Table<Quotation, string>;
	orders!: Table<SalesOrder, string>;
	deliveries!: Table<Delivery, string>;
	invoices!: Table<Invoice, string>;
	payments!: Table<Payment, string>;
	returns!: Table<ReturnDoc, string>;
	transfers!: Table<Transfer, string>;
	targets!: Table<Target, string>;
	settings!: Table<Settings, string>;
	meta!: Table<{ key: string; value: number }, string>;

	constructor() {
		super("niaga-erp");
		this.version(1).stores({
			products: "id, category",
			stock: "id, productId, warehouseId",
			lots: "id, [productId+warehouseId]",
			customers: "id, salespersonId",
			quotations: "id, customerId, status",
			orders: "id, customerId, status",
			deliveries: "id, orderId, status",
			invoices: "id, orderId, customerId",
			payments: "id, customerId",
			returns: "id, invoiceId, status",
			transfers: "id, status",
			targets: "id, salespersonId",
			settings: "id",
			meta: "key",
		});
	}
}

export const db = new NiagaDb();

export const DATA_TABLES = [
	"products",
	"stock",
	"lots",
	"customers",
	"quotations",
	"orders",
	"deliveries",
	"invoices",
	"payments",
	"returns",
	"transfers",
	"targets",
	"settings",
] as const;
