import { endOfDay, startOfDay, uid } from "../lib/format";
import { stockDraw, type PricedCart } from "../lib/pricing";
import {
	type Cart,
	type CashEntry,
	type Customer,
	db,
	type HeldOrder,
	type ItemType,
	type Movement,
	type MovementReason,
	type Order,
	type OutletId,
	type Payment,
	type PaymentMethod,
	type PurchaseOrder,
	type Refund,
	type Shift,
	type StockCountLine,
	stockId,
	type Transfer,
	type TransferLine,
} from "./schema";

const OUTLET_CODE: Record<OutletId, string> = { kemang: "KMG", riau: "RIU" };

function dayCode(at: number): string {
	const d = new Date(at);
	return `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
}

/** Changes one stock level and writes the matching ledger row. Call inside a transaction. */
export async function moveStock(
	outletId: OutletId,
	itemId: string,
	itemType: ItemType,
	qty: number,
	reason: MovementReason,
	ref: string,
	staffId: string,
	note?: string,
	at = Date.now(),
): Promise<void> {
	const id = stockId(outletId, itemId);
	const level = (await db.stock.get(id)) ?? { id, outletId, itemId, itemType, qty: 0, threshold: 0 };
	const balance = Math.round((level.qty + qty) * 100) / 100;
	await db.stock.put({ ...level, qty: balance });
	const movement: Movement = { at, outletId, itemId, itemType, qty, balance, reason, ref, staffId, note };
	await db.movements.add(movement);
}

export interface SaleInput {
	cart: Cart;
	priced: PricedCart;
	payments: Payment[];
	outletId: OutletId;
	staffId: string;
	shiftId?: string;
	heldId?: string;
	approvedBy?: string;
}

/** Records a paid order: the order, ingredient and retail stock, loyalty points and the held ticket it came from. */
export async function completeSale(input: SaleInput): Promise<Order> {
	const now = Date.now();
	return db.transaction("rw", [db.orders, db.stock, db.movements, db.customers, db.held, db.products, db.modifierGroups], async () => {
		const todayCount = await db.orders
			.where("[outletId+at]")
			.between([input.outletId, startOfDay(now)], [input.outletId, endOfDay(now)])
			.count();
		const no = `${OUTLET_CODE[input.outletId]}-${dayCode(now)}-${String(todayCount + 1).padStart(4, "0")}`;
		const order: Order = {
			id: no,
			no,
			outletId: input.outletId,
			at: now,
			staffId: input.staffId,
			shiftId: input.shiftId,
			customerId: input.cart.customerId,
			type: input.cart.type,
			table: input.cart.type === "dine-in" ? input.cart.table : undefined,
			deliveryPartner: input.cart.type === "delivery" ? input.cart.deliveryPartner : undefined,
			lines: input.priced.lines,
			orderDiscount: input.cart.orderDiscount,
			promos: input.priced.promos,
			gross: input.priced.gross,
			discountTotal: input.priced.discountTotal,
			net: input.priced.net,
			service: input.priced.service,
			tax: input.priced.tax,
			total: input.priced.total,
			payments: input.payments,
			pointsEarned: input.priced.pointsEarned,
			pointsRedeemed: input.cart.redeemPoints,
			status: "paid",
			refunds: [],
			note: input.cart.note,
		};
		await db.orders.add(order);

		const groups = new Map((await db.modifierGroups.toArray()).map((group) => [group.id, group]));
		for (const line of order.lines) {
			const product = await db.products.get(line.productId);
			if (!product) continue;
			for (const draw of stockDraw(product, line.modifiers, line.qty, groups)) {
				await moveStock(input.outletId, draw.itemId, draw.itemType, -draw.qty, "sale", no, input.staffId, undefined, now);
			}
		}

		if (order.customerId) {
			const customer = await db.customers.get(order.customerId);
			if (customer) {
				await db.customers.put({
					...customer,
					points: Math.max(0, customer.points + order.pointsEarned - order.pointsRedeemed),
					totalSpent: customer.totalSpent + order.total,
					visits: customer.visits + 1,
					lastVisit: now,
				});
			}
		}
		if (input.heldId) await db.held.delete(input.heldId);
		return order;
	});
}

export interface RefundInput {
	orderId: string;
	lines: { lineId: string; qty: number }[];
	restock: boolean;
	reason: string;
	staffId: string;
	approvedBy?: string;
	shiftId?: string;
}

/** Full or partial refund, paid back to the first payment method, with optional restock. */
export async function refundOrder(input: RefundInput): Promise<Refund> {
	return db.transaction("rw", [db.orders, db.stock, db.movements, db.customers, db.products, db.modifierGroups], async () => {
		const order = await db.orders.get(input.orderId);
		if (!order) throw new Error("Order not found");
		const now = Date.now();
		const refundLines: Refund["lines"] = [];
		const groups = new Map((await db.modifierGroups.toArray()).map((group) => [group.id, group]));
		for (const request of input.lines) {
			const line = order.lines.find((candidate) => candidate.id === request.lineId);
			if (!line) continue;
			const qty = Math.min(request.qty, line.qty - line.refundedQty);
			if (qty <= 0) continue;
			const share = qty / line.qty;
			refundLines.push({
				lineId: line.id,
				qty,
				amount: Math.round(line.paid * share),
				net: Math.round(line.net * share),
				tax: Math.round(line.tax * share),
				service: Math.round(line.service * share),
				cost: Math.round(line.cost * share),
			});
			line.refundedQty += qty;
			if (input.restock) {
				const product = await db.products.get(line.productId);
				if (product) {
					for (const draw of stockDraw(product, line.modifiers, qty, groups)) {
						await moveStock(order.outletId, draw.itemId, draw.itemType, draw.qty, "refund", order.no, input.staffId, input.reason, now);
					}
				}
			}
		}
		if (!refundLines.length) throw new Error("Nothing left to refund on this order");
		const amount = refundLines.reduce((sum, line) => sum + line.amount, 0);
		const pointsReversed = order.pointsEarned ? Math.min(order.pointsEarned, Math.floor((order.pointsEarned * amount) / order.total)) : 0;
		const method: PaymentMethod = order.payments.find((payment) => payment.method === "cash") ? "cash" : (order.payments[0]?.method ?? "cash");
		const refund: Refund = {
			id: uid("rf"),
			at: now,
			lines: refundLines,
			amount,
			restock: input.restock,
			reason: input.reason,
			staffId: input.staffId,
			approvedBy: input.approvedBy,
			method,
			shiftId: method === "cash" ? input.shiftId : undefined,
			pointsReversed,
		};
		order.refunds.push(refund);
		order.status = order.lines.every((line) => line.refundedQty >= line.qty) ? "refunded" : "partially-refunded";
		await db.orders.put(order);
		if (order.customerId) {
			const customer = await db.customers.get(order.customerId);
			if (customer) await db.customers.put({ ...customer, points: Math.max(0, customer.points - pointsReversed), totalSpent: Math.max(0, customer.totalSpent - amount) });
		}
		return refund;
	});
}

/* Shifts */

export interface ShiftSummary {
	orderCount: number;
	sales: number;
	byMethod: Record<PaymentMethod, number>;
	cashSales: number;
	cashRefunds: number;
	refunds: number;
	cashIn: number;
	cashOut: number;
	expected: number;
	discounts: number;
	tax: number;
	service: number;
}

export function summariseShift(shift: Shift, orders: Order[]): ShiftSummary {
	const own = orders.filter((order) => order.shiftId === shift.id);
	const byMethod: Record<PaymentMethod, number> = { cash: 0, qris: 0, card: 0, ewallet: 0 };
	for (const order of own) for (const payment of order.payments) byMethod[payment.method] += payment.amount;
	const refunds = orders.flatMap((order) => order.refunds).filter((refund) => refund.shiftId === shift.id);
	const cashRefunds = refunds.filter((refund) => refund.method === "cash").reduce((sum, refund) => sum + refund.amount, 0);
	const cashIn = shift.cash.filter((entry) => entry.kind === "in").reduce((sum, entry) => sum + entry.amount, 0);
	const cashOut = shift.cash.filter((entry) => entry.kind === "out").reduce((sum, entry) => sum + entry.amount, 0);
	return {
		orderCount: own.length,
		sales: own.reduce((sum, order) => sum + order.total, 0),
		byMethod,
		cashSales: byMethod.cash,
		cashRefunds,
		refunds: refunds.reduce((sum, refund) => sum + refund.amount, 0),
		cashIn,
		cashOut,
		expected: shift.float + byMethod.cash - cashRefunds + cashIn - cashOut,
		discounts: own.reduce((sum, order) => sum + order.discountTotal, 0),
		tax: own.reduce((sum, order) => sum + order.tax, 0),
		service: own.reduce((sum, order) => sum + order.service, 0),
	};
}

export async function openShift(outletId: OutletId, staffId: string, float: number): Promise<Shift> {
	const existing = await db.shifts.where("outletId").equals(outletId).filter((shift) => shift.status === "open").first();
	if (existing) return existing;
	const now = Date.now();
	const todays = await db.shifts.where("openedAt").between(startOfDay(now), endOfDay(now)).filter((shift) => shift.outletId === outletId).count();
	const shift: Shift = {
		id: uid("sh"),
		no: `${OUTLET_CODE[outletId]}-S${dayCode(now)}-${todays + 1}`,
		outletId,
		staffId,
		openedAt: now,
		float,
		cash: [],
		status: "open",
	};
	await db.shifts.add(shift);
	return shift;
}

export async function addCashEntry(shiftId: string, kind: CashEntry["kind"], amount: number, reason: string, staffId: string): Promise<void> {
	const shift = await db.shifts.get(shiftId);
	if (!shift || shift.status !== "open") throw new Error("This shift is closed");
	shift.cash.push({ id: uid("ce"), at: Date.now(), kind, amount, reason, staffId });
	await db.shifts.put(shift);
}

export async function closeShift(shiftId: string, counted: number, staffId: string, denominations?: Record<string, number>, note?: string): Promise<Shift> {
	const shift = await db.shifts.get(shiftId);
	if (!shift) throw new Error("Shift not found");
	const orders = await db.orders.where("at").aboveOrEqual(shift.openedAt).toArray();
	const summary = summariseShift(shift, orders);
	const closed: Shift = {
		...shift,
		status: "closed",
		closedAt: Date.now(),
		expectedCash: summary.expected,
		countedCash: counted,
		closedBy: staffId,
		denominations,
		closeNote: note,
	};
	await db.shifts.put(closed);
	return closed;
}

/* Held orders and customers */

export async function holdCart(outletId: OutletId, staffId: string, cart: Cart, label: string): Promise<HeldOrder> {
	const held: HeldOrder = { id: uid("hd"), outletId, at: Date.now(), label, staffId, cart };
	await db.held.add(held);
	return held;
}

export async function createCustomer(input: Pick<Customer, "name" | "phone"> & Partial<Pick<Customer, "email" | "favouriteOutlet" | "birthday" | "note">>): Promise<Customer> {
	const count = await db.customers.count();
	const customer: Customer = {
		id: `cu-${String(count + 1).padStart(3, "0")}-${Date.now().toString(36).slice(-3)}`,
		name: input.name.trim(),
		phone: input.phone.trim(),
		email: input.email?.trim() ?? "",
		points: 0,
		totalSpent: 0,
		visits: 0,
		joinedAt: Date.now(),
		favouriteOutlet: input.favouriteOutlet ?? "kemang",
		birthday: input.birthday,
		note: input.note,
	};
	await db.customers.add(customer);
	return customer;
}

/* Inventory */

export async function adjustStock(
	outletId: OutletId,
	itemId: string,
	itemType: ItemType,
	delta: number,
	reason: "adjustment" | "waste",
	note: string,
	staffId: string,
): Promise<void> {
	await db.transaction("rw", [db.stock, db.movements], () =>
		moveStock(outletId, itemId, itemType, delta, reason, reason === "waste" ? "Waste log" : "Manual adjustment", staffId, note),
	);
}

export async function setThreshold(outletId: OutletId, itemId: string, itemType: ItemType, threshold: number): Promise<void> {
	const id = stockId(outletId, itemId);
	const level = (await db.stock.get(id)) ?? { id, outletId, itemId, itemType, qty: 0, threshold: 0 };
	await db.stock.put({ ...level, threshold });
}

export async function requestTransfer(from: OutletId, to: OutletId, lines: TransferLine[], requestedBy: string, note?: string): Promise<Transfer> {
	const count = await db.transfers.count();
	const transfer: Transfer = {
		id: uid("tr"),
		no: `TRF-2026-${String(41 + count).padStart(4, "0")}`,
		from,
		to,
		status: "requested",
		lines,
		createdAt: Date.now(),
		requestedBy,
		note,
	};
	await db.transfers.add(transfer);
	return transfer;
}

export async function sendTransfer(id: string, staffId: string): Promise<void> {
	await db.transaction("rw", [db.transfers, db.stock, db.movements], async () => {
		const transfer = await db.transfers.get(id);
		if (!transfer || transfer.status !== "requested") throw new Error("Only requested transfers can be sent");
		const now = Date.now();
		for (const line of transfer.lines) await moveStock(transfer.from, line.itemId, line.itemType, -line.qty, "transfer-out", transfer.no, staffId, undefined, now);
		await db.transfers.put({ ...transfer, status: "sent", sentAt: now });
	});
}

export async function receiveTransfer(id: string, staffId: string): Promise<void> {
	await db.transaction("rw", [db.transfers, db.stock, db.movements], async () => {
		const transfer = await db.transfers.get(id);
		if (!transfer || transfer.status !== "sent") throw new Error("Only sent transfers can be received");
		const now = Date.now();
		for (const line of transfer.lines) await moveStock(transfer.to, line.itemId, line.itemType, line.qty, "transfer-in", transfer.no, staffId, undefined, now);
		await db.transfers.put({ ...transfer, status: "received", receivedAt: now });
	});
}

export async function cancelTransfer(id: string): Promise<void> {
	const transfer = await db.transfers.get(id);
	if (!transfer || transfer.status !== "requested") throw new Error("Only requested transfers can be cancelled");
	await db.transfers.put({ ...transfer, status: "cancelled" });
}

/** Posts a stock count: each variance becomes a "count" movement and the level is set to what was counted. */
export async function postStockCount(outletId: OutletId, lines: StockCountLine[], staffId: string, note?: string): Promise<string> {
	return db.transaction("rw", [db.counts, db.stock, db.movements], async () => {
		const count = await db.counts.count();
		const no = `CNT-${OUTLET_CODE[outletId]}-2026-${String(18 + count).padStart(3, "0")}`;
		const now = Date.now();
		for (const line of lines) {
			const variance = Math.round((line.counted - line.expected) * 100) / 100;
			if (variance) await moveStock(outletId, line.itemId, line.itemType, variance, "count", no, staffId, undefined, now);
		}
		await db.counts.add({ id: uid("sc"), no, outletId, at: now, staffId, lines, status: "posted", note });
		return no;
	});
}

/* Purchasing */

/**
 * Receives goods against a purchase order. Stock goes up at the PO's outlet and the item's
 * moving-average cost is re-weighted across both outlets' stock on hand.
 */
export async function receivePurchase(poId: string, received: Record<string, number>, staffId: string): Promise<PurchaseOrder> {
	return db.transaction("rw", [db.purchaseOrders, db.stock, db.movements, db.ingredients, db.products], async () => {
		const po = await db.purchaseOrders.get(poId);
		if (!po) throw new Error("Purchase order not found");
		const now = Date.now();
		for (const line of po.lines) {
			const qty = Math.min(received[line.itemId] ?? 0, line.qty - line.received);
			if (qty <= 0) continue;
			const levels = await db.stock.where("itemId").equals(line.itemId).toArray();
			const onHand = Math.max(0, levels.reduce((sum, level) => sum + level.qty, 0));
			if (line.itemType === "ingredient") {
				const ingredient = await db.ingredients.get(line.itemId);
				if (ingredient) {
					const cost = (onHand * ingredient.cost + qty * line.unitCost) / (onHand + qty);
					await db.ingredients.put({ ...ingredient, cost: Math.round(cost * 100) / 100 });
				}
			} else {
				const product = await db.products.get(line.itemId);
				if (product) {
					const cost = (onHand * product.cost + qty * line.unitCost) / (onHand + qty);
					await db.products.put({ ...product, cost: Math.round(cost) });
				}
			}
			await moveStock(po.outletId, line.itemId, line.itemType, qty, "receive", po.no, staffId, undefined, now);
			line.received += qty;
		}
		po.status = po.lines.every((line) => line.received >= line.qty) ? "received" : "partial";
		po.receivedAt = now;
		await db.purchaseOrders.put(po);
		return po;
	});
}
