/**
 * Every write in the app goes through these functions. Each runs in one IndexedDB transaction so stock,
 * reservations, credit exposure, receivables and document links always move together.
 */
import { maxDiscountPct, outstanding, PPN_RATE, totals, uninvoicedValue, uomFactor } from "../lib/calc";
import { addDays, fmtDate, nowStamp, TODAY } from "../lib/dates";
import { dueDateFor, fefoPick, invoiceAmounts, takeNumber } from "../lib/domain";
import { rp } from "../lib/format";
import { db } from "./db";
import type {
	Allocation,
	Approval,
	Contact,
	CreditCheck,
	Customer,
	Delivery,
	DeliveryLine,
	Line,
	LotPick,
	OrderLine,
	Payment,
	Product,
	Quotation,
	ReturnDoc,
	SalesOrder,
	Settings,
	StockRow,
	Transfer,
	User,
	WarehouseId,
} from "./types";

type Actor = Pick<User, "name" | "role">;

const EXPOSED: SalesOrder["status"][] = ["confirmed", "in_fulfilment", "delivered"];

function tx<T>(work: () => Promise<T>): Promise<T> {
	return db.transaction(
		"rw",
		[db.products, db.stock, db.lots, db.customers, db.quotations, db.orders, db.deliveries, db.invoices, db.payments, db.returns, db.transfers, db.targets, db.settings],
		work,
	);
}

async function settingsOrThrow(): Promise<Settings> {
	const settings = await db.settings.get("app");
	if (!settings) throw new Error("Company settings are missing. Reset the demo data in Settings.");
	return settings;
}

async function getOrThrow<T>(promise: Promise<T | undefined>, what: string): Promise<T> {
	const value = await promise;
	if (!value) throw new Error(`${what} was not found`);
	return value;
}

async function productMap(ids: Iterable<string>): Promise<Map<string, Product>> {
	const list = await db.products.bulkGet([...new Set(ids)]);
	return new Map(list.filter((p): p is Product => Boolean(p)).map((p) => [p.id, p]));
}

/* ---------------------------------------------------------------- quotations */

export interface QuotationInput {
	id?: string;
	customerId: string;
	validUntil: string;
	lines: Line[];
	headerDiscountPct: number;
	notes: string;
}

export function saveQuotation(input: QuotationInput, status: "draft" | "sent"): Promise<string> {
	return tx(async () => {
		const customer = await getOrThrow(db.customers.get(input.customerId), "Customer");
		if (!input.lines.length) throw new Error("Add at least one line before saving");
		const lines = input.lines.map((line, index) => ({ ...line, id: `L${index + 1}` }));
		if (input.id) {
			const existing = await getOrThrow(db.quotations.get(input.id), "Quotation");
			if (existing.status === "converted") throw new Error(`${existing.number} is already an order and can no longer change`);
			await db.quotations.put({
				...existing,
				customerId: customer.id,
				salespersonId: customer.salespersonId,
				validUntil: input.validUntil,
				lines,
				headerDiscountPct: input.headerDiscountPct,
				notes: input.notes,
				status,
				updatedAt: nowStamp(),
			});
			return existing.id;
		}
		const settings = await settingsOrThrow();
		const number = takeNumber(settings, "QT", TODAY);
		await db.settings.put(settings);
		await db.quotations.add({
			id: number,
			number,
			customerId: customer.id,
			salespersonId: customer.salespersonId,
			date: TODAY,
			validUntil: input.validUntil,
			status,
			lines,
			headerDiscountPct: input.headerDiscountPct,
			notes: input.notes,
			updatedAt: nowStamp(),
		});
		return number;
	});
}

export function setQuotationStatus(id: string, status: "sent" | "lost" | "draft", lostReason?: string): Promise<void> {
	return tx(async () => {
		const quotation = await getOrThrow(db.quotations.get(id), "Quotation");
		if (quotation.status === "converted") throw new Error("Converted quotations cannot change status");
		const next: Quotation = { ...quotation, status, updatedAt: nowStamp() };
		if (status === "sent" && quotation.validUntil < TODAY) next.validUntil = addDays(TODAY, 14);
		if (status === "lost") next.lostReason = lostReason ?? "Not stated";
		else delete next.lostReason;
		await db.quotations.put(next);
	});
}

export function convertQuotation(id: string): Promise<SalesOrder> {
	return tx(async () => {
		const quotation = await getOrThrow(db.quotations.get(id), "Quotation");
		if (quotation.status === "converted") throw new Error(`${quotation.number} was already converted`);
		if (quotation.status === "lost") throw new Error("Reopen the quotation before converting it");
		if (quotation.validUntil < TODAY) throw new Error(`${quotation.number} expired on ${fmtDate(quotation.validUntil)}. Extend the validity first.`);
		const order = await createOrderInTx(
			{
				customerId: quotation.customerId,
				lines: quotation.lines,
				headerDiscountPct: quotation.headerDiscountPct,
				poNumber: "",
				notes: quotation.notes,
				requestedDate: addDays(TODAY, 2),
				quotationId: quotation.id,
			},
		);
		await db.quotations.put({ ...quotation, status: "converted", orderId: order.id, updatedAt: nowStamp() });
		return order;
	});
}

/* ---------------------------------------------------------------- orders */

export interface OrderInput {
	customerId: string;
	lines: Line[];
	headerDiscountPct: number;
	poNumber: string;
	notes: string;
	requestedDate: string;
	warehouseId?: WarehouseId;
	quotationId?: string;
}

async function exposureFor(customerId: string, excludeOrderId?: string): Promise<{ receivables: number; openOrders: number }> {
	const [invoices, orders] = await Promise.all([db.invoices.where("customerId").equals(customerId).toArray(), db.orders.where("customerId").equals(customerId).toArray()]);
	const receivables = invoices.reduce((sum, invoice) => sum + outstanding(invoice), 0);
	const openOrders = orders.filter((o) => o.id !== excludeOrderId && EXPOSED.includes(o.status)).reduce((sum, o) => sum + uninvoicedValue(o), 0);
	return { receivables, openOrders };
}

async function creditCheckFor(customer: Customer, orderTotal: number, at: string, excludeOrderId?: string): Promise<CreditCheck> {
	if (customer.terms === "COD") return { at, result: "skipped", limit: 0, receivables: 0, openOrders: 0, orderTotal };
	const { receivables, openOrders } = await exposureFor(customer.id, excludeOrderId);
	const result = receivables + openOrders + orderTotal > customer.creditLimit ? "hold" : "pass";
	return { at, result, limit: customer.creditLimit, receivables, openOrders, orderTotal };
}

/** Reserves available stock for the open quantity of every line, first come first served. Returns lines still short. */
async function reserveOrder(order: SalesOrder): Promise<number> {
	const products = await productMap(order.lines.map((l) => l.productId));
	let short = 0;
	for (const line of order.lines) {
		const open = line.qty - line.shipped - line.reserved;
		if (open <= 0) continue;
		const product = products.get(line.productId);
		const row = await db.stock.get(`${line.productId}@${order.warehouseId}`);
		if (!product || !row) {
			short += 1;
			continue;
		}
		const factor = uomFactor(product, line.uom);
		const take = Math.max(0, Math.min(open, Math.floor((row.onHand - row.reserved) / factor)));
		if (take > 0) {
			line.reserved += take;
			await db.stock.put({ ...row, reserved: row.reserved + take * factor });
		}
		if (take < open) short += 1;
	}
	return short;
}

async function releaseReservations(order: SalesOrder): Promise<void> {
	const products = await productMap(order.lines.map((l) => l.productId));
	for (const line of order.lines) {
		if (line.reserved <= 0) continue;
		const product = products.get(line.productId);
		const row = await db.stock.get(`${line.productId}@${order.warehouseId}`);
		if (product && row) await db.stock.put({ ...row, reserved: Math.max(0, row.reserved - line.reserved * uomFactor(product, line.uom)) });
		line.reserved = 0;
	}
}

/** Order status from what has shipped, been delivered and been invoiced. Holds and cancellations are left alone. */
function deriveStatus(order: SalesOrder, deliveries: readonly Delivery[]): SalesOrder["status"] {
	if (order.status === "cancelled" || order.status === "credit_hold" || order.status === "pending_approval") return order.status;
	const allInvoiced = order.lines.every((line) => line.invoiced >= line.qty);
	const allShipped = order.lines.every((line) => line.shipped >= line.qty);
	if (allInvoiced) return "invoiced";
	if (allShipped && deliveries.every((d) => d.status === "delivered")) return "delivered";
	if (deliveries.length) return "in_fulfilment";
	return "confirmed";
}

async function refreshOrderStatus(order: SalesOrder): Promise<void> {
	const deliveries = await db.deliveries.where("orderId").equals(order.id).toArray();
	order.status = deriveStatus(order, deliveries);
	order.updatedAt = nowStamp();
	await db.orders.put(order);
}

async function createOrderInTx(input: OrderInput): Promise<SalesOrder> {
	const settings = await settingsOrThrow();
	const customer = await getOrThrow(db.customers.get(input.customerId), "Customer");
	if (!input.lines.length) throw new Error("Add at least one line before creating the order");
	const at = nowStamp();
	const number = takeNumber(settings, "SO", TODAY);
	const lines: OrderLine[] = input.lines.map((line, index) => ({ ...line, id: `L${index + 1}`, reserved: 0, shipped: 0, invoiced: 0, returned: 0 }));
	const orderTotal = totals(lines, input.headerDiscountPct).total;
	const approvals: Approval[] = [];
	const discount = maxDiscountPct(lines, input.headerDiscountPct);
	if (discount > settings.approval.discountPct) {
		approvals.push({ id: "A1", kind: "discount", status: "pending", reason: `Discount of ${discount}% is above the ${settings.approval.discountPct}% limit`, requestedAt: at });
	}
	const creditCheck = await creditCheckFor(customer, orderTotal, at);
	if (creditCheck.result === "hold") {
		const over = creditCheck.receivables + creditCheck.openOrders + orderTotal - creditCheck.limit;
		approvals.push({ id: `A${approvals.length + 1}`, kind: "credit", status: "pending", reason: `Exposure after this order is over the credit limit by ${rp(over)}`, requestedAt: at });
	}
	const order: SalesOrder = {
		id: number,
		number,
		customerId: customer.id,
		salespersonId: customer.salespersonId,
		quotationId: input.quotationId,
		date: TODAY,
		requestedDate: input.requestedDate,
		warehouseId: input.warehouseId ?? customer.warehouseId,
		status: approvals.some((a) => a.kind === "credit") ? "credit_hold" : approvals.length ? "pending_approval" : "confirmed",
		lines,
		headerDiscountPct: input.headerDiscountPct,
		poNumber: input.poNumber,
		notes: input.notes,
		approvals,
		creditCheck,
		updatedAt: at,
	};
	if (order.status === "confirmed") await reserveOrder(order);
	await db.settings.put(settings);
	await db.orders.add(order);
	return order;
}

export function createOrder(input: OrderInput): Promise<SalesOrder> {
	return tx(() => createOrderInTx(input));
}

export function decideApproval(orderId: string, approvalId: string, approve: boolean, note: string, actor: Actor): Promise<SalesOrder> {
	return tx(async () => {
		const order = await getOrThrow(db.orders.get(orderId), "Order");
		const approval = order.approvals.find((a) => a.id === approvalId);
		if (!approval || approval.status !== "pending") throw new Error("This approval was already decided");
		approval.status = approve ? "approved" : "rejected";
		approval.decidedAt = nowStamp();
		approval.decidedBy = actor.name;
		approval.note = note.trim() || undefined;
		if (!approve) {
			order.status = "cancelled";
			order.cancelReason = `${approval.kind === "credit" ? "Credit hold" : "Discount approval"} rejected by ${actor.name}${note.trim() ? `: ${note.trim()}` : ""}`;
			for (const other of order.approvals) if (other.status === "pending") other.status = "rejected";
		} else {
			const pending = order.approvals.filter((a) => a.status === "pending");
			if (pending.some((a) => a.kind === "credit")) order.status = "credit_hold";
			else if (pending.length) order.status = "pending_approval";
			else {
				order.status = "confirmed";
				await reserveOrder(order);
			}
		}
		order.updatedAt = nowStamp();
		await db.orders.put(order);
		return order;
	});
}

export function cancelOrder(orderId: string, reason: string): Promise<void> {
	return tx(async () => {
		const order = await getOrThrow(db.orders.get(orderId), "Order");
		const deliveries = await db.deliveries.where("orderId").equals(orderId).count();
		if (deliveries) throw new Error("Orders with a delivery cannot be cancelled. Cancel the backorder instead.");
		await releaseReservations(order);
		order.status = "cancelled";
		order.cancelReason = reason.trim() || "Cancelled";
		order.updatedAt = nowStamp();
		for (const approval of order.approvals) if (approval.status === "pending") approval.status = "rejected";
		await db.orders.put(order);
	});
}

/** Tries to reserve stock for backordered quantities. Returns how many lines are still short. */
export function recheckAvailability(orderId: string): Promise<number> {
	return tx(async () => {
		const order = await getOrThrow(db.orders.get(orderId), "Order");
		const short = await reserveOrder(order);
		order.updatedAt = nowStamp();
		await db.orders.put(order);
		return short;
	});
}

/** Drops quantities that are neither shipped nor reserved, so the order can close on what was supplied. */
export function cancelBackorder(orderId: string): Promise<void> {
	return tx(async () => {
		const order = await getOrThrow(db.orders.get(orderId), "Order");
		order.lines = order.lines
			.map((line) => ({ ...line, qty: Math.min(line.qty, line.shipped + line.reserved) }))
			.filter((line) => line.qty > 0 || line.shipped > 0 || line.invoiced > 0);
		if (!order.lines.length) {
			order.status = "cancelled";
			order.cancelReason = "Backorder cancelled: nothing could be supplied";
			order.updatedAt = nowStamp();
			await db.orders.put(order);
			return;
		}
		await refreshOrderStatus(order);
	});
}

/* ---------------------------------------------------------------- deliveries */

async function plannedByOthers(productId: string, warehouseId: WarehouseId, excludeId?: string): Promise<Map<string, number>> {
	const pending = await db.deliveries.where("status").anyOf(["picking", "packed"]).toArray();
	const planned = new Map<string, number>();
	for (const delivery of pending) {
		if (delivery.id === excludeId || delivery.warehouseId !== warehouseId) continue;
		for (const line of delivery.lines) {
			if (line.productId !== productId) continue;
			for (const pick of line.lots) planned.set(pick.lot, (planned.get(pick.lot) ?? 0) + pick.qty);
		}
	}
	return planned;
}

/** Quantity per order line that is reserved but not yet on a pick list. */
export function pickableQty(order: SalesOrder, deliveries: readonly Delivery[]): Map<string, number> {
	const pending = new Map<string, number>();
	for (const delivery of deliveries) {
		if (delivery.status !== "picking" && delivery.status !== "packed") continue;
		for (const line of delivery.lines) pending.set(line.lineId, (pending.get(line.lineId) ?? 0) + line.qty);
	}
	return new Map(order.lines.map((line) => [line.id, Math.max(0, line.reserved - (pending.get(line.id) ?? 0))]));
}

export function createDelivery(orderId: string, picks: { lineId: string; qty: number }[]): Promise<string> {
	return tx(async () => {
		const order = await getOrThrow(db.orders.get(orderId), "Order");
		if (order.status !== "confirmed" && order.status !== "in_fulfilment") throw new Error(`${order.number} is not ready for delivery`);
		const existing = await db.deliveries.where("orderId").equals(orderId).toArray();
		const pickable = pickableQty(order, existing);
		const products = await productMap(order.lines.map((l) => l.productId));
		const lines: DeliveryLine[] = [];
		let weight = 0;
		let packages = 0;
		for (const pick of picks) {
			if (pick.qty <= 0) continue;
			const line = order.lines.find((l) => l.id === pick.lineId);
			const product = line ? products.get(line.productId) : undefined;
			if (!line || !product) continue;
			if (pick.qty > (pickable.get(line.id) ?? 0)) throw new Error(`Only ${pickable.get(line.id) ?? 0} ${line.uom} of ${product.name} is reserved and free to pick`);
			const pieces = pick.qty * uomFactor(product, line.uom);
			const planned = await plannedByOthers(line.productId, order.warehouseId);
			const lots = (await db.lots.where("[productId+warehouseId]").equals([line.productId, order.warehouseId]).toArray()).map((lot) => ({ ...lot, qty: lot.qty - (planned.get(lot.lot) ?? 0) }));
			lines.push({ lineId: line.id, productId: line.productId, uom: line.uom, qty: pick.qty, lots: fefoPick(lots, pieces) });
			weight += (pieces / product.caseQty) * product.weightKg;
			packages += line.uom === "ctn" ? pick.qty : 0;
		}
		if (!lines.length) throw new Error("Choose at least one line to pick");
		const settings = await settingsOrThrow();
		const number = takeNumber(settings, "DO", TODAY);
		const loose = lines.filter((l) => l.uom === "pcs").length;
		await db.deliveries.add({
			id: number,
			number,
			orderId: order.id,
			customerId: order.customerId,
			salespersonId: order.salespersonId,
			warehouseId: order.warehouseId,
			date: TODAY,
			status: "picking",
			lines,
			packages: packages + Math.ceil(loose / 3),
			weightKg: Math.round(weight * 10) / 10,
			pickedAt: nowStamp(),
		});
		await db.settings.put(settings);
		await refreshOrderStatus(order);
		return number;
	});
}

export function packDelivery(id: string, packages: number, weightKg: number): Promise<void> {
	return tx(async () => {
		const delivery = await getOrThrow(db.deliveries.get(id), "Delivery");
		if (delivery.status !== "picking") throw new Error(`${delivery.number} is already packed`);
		await db.deliveries.put({ ...delivery, status: "packed", packages, weightKg, packedAt: nowStamp() });
	});
}

export function shipDelivery(id: string, driver: string, vehicle: string): Promise<void> {
	return tx(async () => {
		const delivery = await getOrThrow(db.deliveries.get(id), "Delivery");
		if (delivery.status !== "packed") throw new Error("Pack the delivery before dispatching it");
		if (!driver.trim() || !vehicle.trim()) throw new Error("Choose a driver and a vehicle");
		const order = await getOrThrow(db.orders.get(delivery.orderId), "Order");
		const products = await productMap(delivery.lines.map((l) => l.productId));
		for (const dline of delivery.lines) {
			const product = products.get(dline.productId);
			if (!product) continue;
			const pieces = dline.qty * uomFactor(product, dline.uom);
			const lots = await db.lots.where("[productId+warehouseId]").equals([dline.productId, delivery.warehouseId]).toArray();
			// Take the planned lots first, then fall back to FEFO for anything another dispatch already used.
			const used: LotPick[] = [];
			let left = pieces;
			for (const plan of dline.lots) {
				const lot = lots.find((candidate) => candidate.lot === plan.lot);
				if (!lot || left <= 0) continue;
				const take = Math.min(lot.qty, plan.qty, left);
				if (take <= 0) continue;
				lot.qty -= take;
				left -= take;
				used.push({ lot: lot.lot, expiry: lot.expiry, qty: take });
			}
			if (left > 0) {
				for (const pick of fefoPick(lots, left)) {
					const lot = lots.find((candidate) => candidate.lot === pick.lot);
					if (!lot) continue;
					lot.qty -= pick.qty;
					left -= pick.qty;
					const same = used.find((u) => u.lot === pick.lot);
					if (same) same.qty += pick.qty;
					else used.push(pick);
				}
			}
			if (left > 0) throw new Error(`Not enough ${product.name} on the shelf in this warehouse to dispatch`);
			for (const lot of lots) {
				if (lot.qty <= 0) await db.lots.delete(lot.id);
				else await db.lots.put(lot);
			}
			dline.lots = used;
			const row = await getOrThrow(db.stock.get(`${dline.productId}@${delivery.warehouseId}`), "Stock row");
			await db.stock.put({ ...row, onHand: row.onHand - pieces, reserved: Math.max(0, row.reserved - pieces) });
			const line = order.lines.find((l) => l.id === dline.lineId);
			if (line) {
				line.shipped += dline.qty;
				line.reserved = Math.max(0, line.reserved - dline.qty);
			}
		}
		await db.deliveries.put({ ...delivery, status: "shipped", driver: driver.trim(), vehicle: vehicle.trim(), shippedAt: nowStamp() });
		await refreshOrderStatus(order);
	});
}

export function confirmDelivery(id: string, pod: { receivedBy: string; condition: "good" | "exception"; note: string }): Promise<void> {
	return tx(async () => {
		const delivery = await getOrThrow(db.deliveries.get(id), "Delivery");
		if (delivery.status !== "shipped") throw new Error("Only a dispatched delivery can be confirmed");
		if (!pod.receivedBy.trim()) throw new Error("Enter who received the goods");
		const at = nowStamp();
		await db.deliveries.put({ ...delivery, status: "delivered", deliveredAt: at, pod: { ...pod, receivedBy: pod.receivedBy.trim(), note: pod.note.trim(), at } });
		const order = await getOrThrow(db.orders.get(delivery.orderId), "Order");
		await refreshOrderStatus(order);
	});
}

/* ---------------------------------------------------------------- invoices */

export function postInvoice(orderId: string, actor: Actor): Promise<string> {
	return tx(async () => {
		const order = await getOrThrow(db.orders.get(orderId), "Order");
		const customer = await getOrThrow(db.customers.get(order.customerId), "Customer");
		const ready = (await db.deliveries.where("orderId").equals(orderId).toArray()).filter((d) => d.status === "delivered" && !d.invoiceId);
		if (!ready.length) throw new Error("There is no delivered, uninvoiced quantity on this order");
		const products = await productMap(order.lines.map((l) => l.productId));
		const amounts = invoiceAmounts(order, ready, products);
		const settings = await settingsOrThrow();
		const number = takeNumber(settings, "INV", TODAY);
		const taxNumber = takeNumber(settings, "TAX", TODAY);
		await db.settings.put(settings);
		await db.invoices.add({
			id: number,
			number,
			taxNumber,
			orderId,
			deliveryIds: ready.map((d) => d.id),
			customerId: customer.id,
			salespersonId: order.salespersonId,
			date: TODAY,
			dueDate: dueDateFor(customer, TODAY),
			terms: customer.terms,
			...amounts,
			paid: 0,
			credited: 0,
			postedBy: actor.name,
		});
		for (const delivery of ready) await db.deliveries.put({ ...delivery, invoiceId: number });
		for (const iline of amounts.lines) {
			const line = order.lines.find((l) => l.id === iline.lineId);
			if (line) line.invoiced += iline.qty;
		}
		await refreshOrderStatus(order);
		return number;
	});
}

/* ---------------------------------------------------------------- payments */

export interface PaymentInput {
	customerId: string;
	date: string;
	method: Payment["method"];
	bank: string;
	reference: string;
	amount: number;
	allocations: Allocation[];
	note: string;
}

async function applyAllocations(customerId: string, allocations: Allocation[]): Promise<number> {
	let total = 0;
	for (const allocation of allocations) {
		if (allocation.amount <= 0) continue;
		const invoice = await getOrThrow(db.invoices.get(allocation.invoiceId), "Invoice");
		if (invoice.customerId !== customerId) throw new Error(`${invoice.number} belongs to another customer`);
		if (allocation.amount > outstanding(invoice)) throw new Error(`${rp(allocation.amount)} is more than the ${rp(outstanding(invoice))} still open on ${invoice.number}`);
		await db.invoices.put({ ...invoice, paid: invoice.paid + allocation.amount });
		total += allocation.amount;
	}
	return total;
}

export function recordPayment(input: PaymentInput, actor: Actor): Promise<string> {
	return tx(async () => {
		const customer = await getOrThrow(db.customers.get(input.customerId), "Customer");
		if (input.amount <= 0) throw new Error("Enter the amount received");
		if (!input.reference.trim()) throw new Error("Enter the bank or virtual account reference");
		const allocations = input.allocations.filter((a) => a.amount > 0);
		const allocated = allocations.reduce((sum, a) => sum + a.amount, 0);
		if (allocated > input.amount) throw new Error("Allocations add up to more than the amount received");
		await applyAllocations(customer.id, allocations);
		const settings = await settingsOrThrow();
		const number = takeNumber(settings, "PAY", input.date);
		await db.settings.put(settings);
		await db.payments.add({
			id: number,
			number,
			customerId: customer.id,
			salespersonId: customer.salespersonId,
			date: input.date,
			method: input.method,
			bank: input.bank,
			reference: input.reference.trim(),
			amount: input.amount,
			allocations,
			unallocated: input.amount - allocated,
			recordedBy: actor.name,
			note: input.note.trim(),
		});
		return number;
	});
}

export function allocatePayment(paymentId: string, allocations: Allocation[]): Promise<void> {
	return tx(async () => {
		const payment = await getOrThrow(db.payments.get(paymentId), "Payment");
		const list = allocations.filter((a) => a.amount > 0);
		const total = list.reduce((sum, a) => sum + a.amount, 0);
		if (total > payment.unallocated) throw new Error(`Only ${rp(payment.unallocated)} is left to allocate`);
		await applyAllocations(payment.customerId, list);
		const merged = [...payment.allocations];
		for (const allocation of list) {
			const same = merged.find((a) => a.invoiceId === allocation.invoiceId);
			if (same) same.amount += allocation.amount;
			else merged.push({ ...allocation });
		}
		await db.payments.put({ ...payment, allocations: merged, unallocated: payment.unallocated - total });
	});
}

/* ---------------------------------------------------------------- returns */

export interface ReturnInput {
	invoiceId: string;
	reason: string;
	notes: string;
	lines: { lineId: string; qty: number; condition: "resell" | "damaged" }[];
}

export function createReturn(input: ReturnInput): Promise<string> {
	return tx(async () => {
		const invoice = await getOrThrow(db.invoices.get(input.invoiceId), "Invoice");
		const order = await getOrThrow(db.orders.get(invoice.orderId), "Order");
		const previous = (await db.returns.where("invoiceId").equals(invoice.id).toArray()).filter((r) => r.status !== "rejected");
		const lines: ReturnDoc["lines"] = [];
		for (const pick of input.lines) {
			if (pick.qty <= 0) continue;
			const iline = invoice.lines.find((l) => l.lineId === pick.lineId);
			if (!iline) continue;
			const already = previous.flatMap((r) => r.lines).filter((l) => l.lineId === pick.lineId).reduce((sum, l) => sum + l.qty, 0);
			if (pick.qty > iline.qty - already) throw new Error(`Only ${iline.qty - already} ${iline.uom} of that line can still be returned`);
			lines.push({ lineId: pick.lineId, productId: iline.productId, uom: iline.uom, qty: pick.qty, unitNet: Math.round(iline.net / iline.qty), condition: pick.condition });
		}
		if (!lines.length) throw new Error("Enter a quantity on at least one line");
		if (!input.reason) throw new Error("Choose a return reason");
		const dpp = lines.reduce((sum, l) => sum + l.qty * l.unitNet, 0);
		const ppn = Math.round(dpp * PPN_RATE);
		const settings = await settingsOrThrow();
		const number = takeNumber(settings, "RT", TODAY);
		await db.settings.put(settings);
		await db.returns.add({
			id: number,
			number,
			invoiceId: invoice.id,
			orderId: order.id,
			customerId: invoice.customerId,
			salespersonId: invoice.salespersonId,
			warehouseId: order.warehouseId,
			date: TODAY,
			reason: input.reason,
			status: "requested",
			lines,
			dpp,
			ppn,
			total: dpp + ppn,
			notes: input.notes.trim(),
		});
		return number;
	});
}

export function decideReturn(id: string, approve: boolean, note: string): Promise<void> {
	return tx(async () => {
		const doc = await getOrThrow(db.returns.get(id), "Return");
		if (doc.status !== "requested") throw new Error("This return was already decided");
		await db.returns.put({ ...doc, status: approve ? "approved" : "rejected", notes: note.trim() ? note.trim() : doc.notes });
	});
}

export function receiveReturn(id: string): Promise<{ restocked: number; writtenOff: number }> {
	return tx(async () => {
		const doc = await getOrThrow(db.returns.get(id), "Return");
		if (doc.status !== "approved") throw new Error("Approve the return before receiving the goods");
		const products = await productMap(doc.lines.map((l) => l.productId));
		const deliveries = await db.deliveries.where("orderId").equals(doc.orderId).toArray();
		let restocked = 0;
		let writtenOff = 0;
		for (const line of doc.lines) {
			const product = products.get(line.productId);
			if (!product) continue;
			const pieces = line.qty * uomFactor(product, line.uom);
			if (line.condition === "damaged") {
				writtenOff += pieces;
				continue;
			}
			const source = deliveries.flatMap((d) => d.lines).find((l) => l.lineId === line.lineId)?.lots[0];
			const lots = await db.lots.where("[productId+warehouseId]").equals([line.productId, doc.warehouseId]).toArray();
			const existing = lots.find((lot) => lot.lot === (source?.lot ?? ""));
			if (existing) await db.lots.put({ ...existing, qty: existing.qty + pieces });
			else {
				await db.lots.add({
					id: `${line.productId}@${doc.warehouseId}#${doc.id}-${line.lineId}`,
					productId: line.productId,
					warehouseId: doc.warehouseId,
					lot: source?.lot ?? `R${doc.number.slice(-4)}`,
					expiry: source?.expiry ?? addDays(TODAY, Math.round(product.shelfLifeDays / 2)),
					qty: pieces,
					receivedAt: TODAY,
				});
			}
			const row = await db.stock.get(`${line.productId}@${doc.warehouseId}`);
			if (row) await db.stock.put({ ...row, onHand: row.onHand + pieces });
			restocked += pieces;
		}
		await db.returns.put({ ...doc, status: "received", receivedAt: nowStamp() });
		return { restocked, writtenOff };
	});
}

export function issueCreditNote(id: string): Promise<string> {
	return tx(async () => {
		const doc = await getOrThrow(db.returns.get(id), "Return");
		if (doc.status !== "received") throw new Error("Receive the goods before issuing the credit note");
		const invoice = await getOrThrow(db.invoices.get(doc.invoiceId), "Invoice");
		const order = await getOrThrow(db.orders.get(doc.orderId), "Order");
		const settings = await settingsOrThrow();
		const number = takeNumber(settings, "CN", TODAY);
		await db.settings.put(settings);
		await db.invoices.put({ ...invoice, credited: invoice.credited + doc.total });
		for (const line of doc.lines) {
			const orderLine = order.lines.find((l) => l.id === line.lineId);
			if (orderLine) orderLine.returned += line.qty;
		}
		await db.orders.put(order);
		await db.returns.put({ ...doc, status: "credited", creditNote: { number, date: TODAY, amount: doc.total, invoiceId: invoice.id } });
		return number;
	});
}

/* ---------------------------------------------------------------- inventory */

export function createTransfer(input: { from: WarehouseId; to: WarehouseId; note: string; lines: { productId: string; qty: number }[] }): Promise<string> {
	return tx(async () => {
		if (input.from === input.to) throw new Error("Choose two different warehouses");
		const lines: Transfer["lines"] = [];
		const products = await productMap(input.lines.map((l) => l.productId));
		for (const item of input.lines) {
			if (item.qty <= 0) continue;
			const product = products.get(item.productId);
			const row = await db.stock.get(`${item.productId}@${input.from}`);
			if (!product || !row) continue;
			if (item.qty > row.onHand - row.reserved) throw new Error(`Only ${row.onHand - row.reserved} pcs of ${product.name} are free to move`);
			const lots = await db.lots.where("[productId+warehouseId]").equals([item.productId, input.from]).toArray();
			const picks = fefoPick(lots, item.qty);
			for (const pick of picks) {
				const lot = lots.find((candidate) => candidate.lot === pick.lot);
				if (!lot) continue;
				if (lot.qty - pick.qty <= 0) await db.lots.delete(lot.id);
				else await db.lots.put({ ...lot, qty: lot.qty - pick.qty });
			}
			await db.stock.put({ ...row, onHand: row.onHand - item.qty });
			lines.push({ productId: item.productId, qty: item.qty, lots: picks });
		}
		if (!lines.length) throw new Error("Add at least one item to transfer");
		const settings = await settingsOrThrow();
		const number = takeNumber(settings, "TR", TODAY);
		await db.settings.put(settings);
		await db.transfers.add({ id: number, number, from: input.from, to: input.to, date: TODAY, status: "in_transit", lines, note: input.note.trim() });
		return number;
	});
}

/** Receives a transfer, then offers the new stock to backordered orders in that warehouse, oldest first. */
export function receiveTransfer(id: string): Promise<number> {
	return tx(async () => {
		const transfer = await getOrThrow(db.transfers.get(id), "Transfer");
		if (transfer.status !== "in_transit") throw new Error(`${transfer.number} was already received`);
		for (const line of transfer.lines) {
			const lots = await db.lots.where("[productId+warehouseId]").equals([line.productId, transfer.to]).toArray();
			for (const pick of line.lots) {
				const same = lots.find((lot) => lot.lot === pick.lot);
				if (same) {
					same.qty += pick.qty;
					await db.lots.put(same);
				} else {
					await db.lots.add({ id: `${line.productId}@${transfer.to}#${transfer.id}-${pick.lot}`, productId: line.productId, warehouseId: transfer.to, lot: pick.lot, expiry: pick.expiry, qty: pick.qty, receivedAt: TODAY });
				}
			}
			const row = await db.stock.get(`${line.productId}@${transfer.to}`);
			const next: StockRow = row ?? { id: `${line.productId}@${transfer.to}`, productId: line.productId, warehouseId: transfer.to, onHand: 0, reserved: 0 };
			await db.stock.put({ ...next, onHand: next.onHand + line.qty });
		}
		await db.transfers.put({ ...transfer, status: "received", receivedAt: nowStamp() });
		const moved = new Set(transfer.lines.map((l) => l.productId));
		const waiting = (await db.orders.where("status").anyOf(["confirmed", "in_fulfilment"]).toArray())
			.filter((o) => o.warehouseId === transfer.to && o.lines.some((l) => moved.has(l.productId) && l.qty - l.shipped - l.reserved > 0))
			.sort((a, b) => a.date.localeCompare(b.date));
		let allocated = 0;
		for (const order of waiting) {
			const before = order.lines.reduce((sum, l) => sum + l.reserved, 0);
			await reserveOrder(order);
			if (order.lines.reduce((sum, l) => sum + l.reserved, 0) > before) allocated += 1;
			await db.orders.put(order);
		}
		return allocated;
	});
}

/* ---------------------------------------------------------------- master data */

export function setCreditLimit(customerId: string, limit: number): Promise<void> {
	return tx(async () => {
		const customer = await getOrThrow(db.customers.get(customerId), "Customer");
		if (limit < 0) throw new Error("The limit cannot be negative");
		await db.customers.put({ ...customer, creditLimit: Math.round(limit) });
	});
}

export function addContact(customerId: string, contact: Contact): Promise<void> {
	return tx(async () => {
		const customer = await getOrThrow(db.customers.get(customerId), "Customer");
		await db.customers.put({ ...customer, contacts: [...customer.contacts, contact] });
	});
}

export function setTarget(id: string, amount: number): Promise<void> {
	return tx(async () => {
		const target = await getOrThrow(db.targets.get(id), "Target");
		if (amount <= 0) throw new Error("Targets must be above zero");
		await db.targets.put({ ...target, amount: Math.round(amount) });
	});
}

export function updateSettings(patch: Partial<Omit<Settings, "id">>): Promise<void> {
	return tx(async () => {
		const settings = await settingsOrThrow();
		await db.settings.put({ ...settings, ...patch });
	});
}
