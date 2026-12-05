import { addDays, businessDay, fmtDay } from "../lib/format";
import { priceCart, stockDraw, type PricingContext } from "../lib/pricing";
import { createRng, type Rng } from "../lib/prng";
import {
	buildProducts,
	CARD_NETWORKS,
	CATEGORIES,
	DEFAULT_CONFIG,
	DELIVERY_PARTNERS,
	EWALLETS,
	FIRST_NAMES,
	INGREDIENT_STOCK,
	INGREDIENTS,
	LAST_NAMES,
	MODIFIER_GROUPS,
	OUTLETS,
	POPULARITY,
	PROMOTIONS,
	RETAIL_STOCK,
	STAFF,
	SUPPLIERS,
} from "./catalog";
import {
	type Cart,
	type CartLine,
	type Customer,
	db,
	type HeldOrder,
	type ItemType,
	type LineModifier,
	type Movement,
	type Order,
	type OrderType,
	type OutletId,
	type Payment,
	type PaymentMethod,
	type Product,
	type PurchaseOrder,
	type Shift,
	type StockCount,
	type StockLevel,
	stockId,
	type Transfer,
} from "./schema";

export const SEED_VERSION = 1;
const DAYS = 60;
const HOUR_WEIGHTS: [number, number][] = [
	[7, 6],
	[8, 10],
	[9, 9],
	[10, 7],
	[11, 6],
	[12, 8],
	[13, 7],
	[14, 7],
	[15, 9],
	[16, 9],
	[17, 6],
	[18, 5],
	[19, 5],
	[20, 4],
	[21, 2],
];
const CASHIERS: Record<OutletId, [string, string]> = { kemang: ["st-bayu", "st-nadia"], riau: ["st-galih", "st-intan"] };
const MANAGER: Record<OutletId, string> = { kemang: "st-dimas", riau: "st-sekar" };

function pad(value: number, size = 2): string {
	return String(value).padStart(size, "0");
}

function dayCode(at: number): string {
	const d = new Date(at);
	return `${String(d.getFullYear()).slice(2)}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
}

function at(day: number, hour: number, minute = 0): number {
	const d = new Date(day);
	d.setHours(hour, minute, 0, 0);
	return d.getTime();
}

function tenderFor(total: number, rng: Rng): number {
	const notes = [20_000, 50_000, 100_000];
	if (rng.chance(0.25)) return total;
	for (const note of notes) if (note >= total && rng.chance(0.7)) return note;
	return Math.ceil(total / 50_000) * 50_000 + (rng.chance(0.3) ? 50_000 : 0);
}

function reference(prefix: string, rng: Rng): string {
	return `${prefix}${rng.int(100000, 999999)}${rng.int(10, 99)}`;
}

function pickModifiers(product: Product, rng: Rng): LineModifier[] {
	const chosen: LineModifier[] = [];
	for (const groupId of product.modifierGroupIds) {
		const group = MODIFIER_GROUPS.find((candidate) => candidate.id === groupId);
		if (!group) continue;
		if (group.mode === "single") {
			const option =
				group.id === "mg-size"
					? rng.weighted([
							[group.options[0], 62],
							[group.options[1], 38],
						] as const)
					: rng.chance(0.75)
						? group.options[0]
						: rng.pick(group.options);
			if (option) chosen.push({ groupId: group.id, groupName: group.name, optionId: option.id, name: option.name, price: option.price });
		} else if (rng.chance(0.18)) {
			const option = rng.pick(group.options);
			chosen.push({ groupId: group.id, groupName: group.name, optionId: option.id, name: option.name, price: option.price });
		}
	}
	return chosen;
}

export interface SeedProgress {
	(step: string): void;
}

export async function seedDatabase(onProgress: SeedProgress = () => {}): Promise<void> {
	const rng = createRng(20261206);
	const now = Date.now();
	const today = businessDay(now);
	const products = buildProducts();
	const productMap = new Map(products.map((product) => [product.id, product]));
	const ingredientMap = new Map(INGREDIENTS.map((ingredient) => [ingredient.id, ingredient]));
	const groupMap = new Map(MODIFIER_GROUPS.map((group) => [group.id, group]));

	onProgress("Setting up outlets and menu");

	// Customers
	const customers: Customer[] = [];
	for (let index = 0; index < 300; index += 1) {
		const first = rng.pick(FIRST_NAMES);
		const last = rng.pick(LAST_NAMES);
		const recent = rng.chance(0.07);
		const joinedAt = addDays(today, recent ? -rng.int(1, 28) : -rng.int(70, 720));
		// Spend from before the 60-day window, so loyalty tiers have a realistic spread
		const priorSpend = recent ? 0 : Math.round((rng.next() ** 1.6 * 4_200_000) / 1000) * 1000;
		customers.push({
			id: `cu-${pad(index + 1, 3)}`,
			name: `${first} ${last}`,
			phone: `+62 21 0${rng.int(100, 999)} ${rng.int(1000, 9999)}`,
			email: `${first}.${last}${index % 7 === 0 ? index : ""}@mail.example`.toLowerCase(),
			points: recent ? 0 : rng.int(0, 140),
			totalSpent: priorSpend,
			visits: Math.round(priorSpend / 95_000),
			joinedAt,
			favouriteOutlet: rng.chance(0.56) ? "kemang" : "riau",
			birthday: rng.chance(0.6) ? `${pad(rng.int(1, 28))}-${pad(rng.int(1, 12))}` : undefined,
		});
	}
	const regulars = customers.slice(0, 60);

	// Stock levels (current state; ledger balances are computed backwards from these)
	const stock: StockLevel[] = [];
	for (const outlet of OUTLETS) {
		const scale = outlet.id === "kemang" ? 1 : 0.8;
		for (const ingredient of INGREDIENTS) {
			const [base, threshold] = INGREDIENT_STOCK[ingredient.id] ?? [0, 0];
			const qty = Math.round(base * scale * (0.75 + rng.next() * 0.6));
			stock.push({ id: stockId(outlet.id, ingredient.id), outletId: outlet.id, itemId: ingredient.id, itemType: "ingredient", qty, threshold: Math.round(threshold * scale) });
		}
		for (const [productId, [base, threshold]] of Object.entries(RETAIL_STOCK)) {
			stock.push({ id: stockId(outlet.id, productId), outletId: outlet.id, itemId: productId, itemType: "product", qty: Math.max(0, Math.round(base * scale * (0.8 + rng.next() * 0.5))), threshold });
		}
	}
	const setQty = (outletId: OutletId, itemId: string, qty: number) => {
		const level = stock.find((entry) => entry.id === stockId(outletId, itemId));
		if (level) level.qty = qty;
	};
	setQty("kemang", "in-oat", 2_650);
	setQty("kemang", "in-avocado", 6);
	setQty("kemang", "r-butter-cookies", 3);
	setQty("riau", "in-matcha", 260);
	setQty("riau", "in-almond", 1_900);
	setQty("riau", "r-decaf-200", 2);
	setQty("riau", "in-lemon", 11);

	// Shifts and orders
	onProgress("Replaying 60 days of sales");
	const shifts: Shift[] = [];
	const orders: Order[] = [];
	const movements: Movement[] = [];
	const dailyUse = new Map<string, { outletId: OutletId; day: number; itemId: string; itemType: ItemType; qty: number }>();
	const dayCounts = new Map<string, number>();
	const sellable = (outletId: OutletId) => products.filter((product) => product.active && product.outlets.includes(outletId));
	const weightsByOutlet = new Map<OutletId, [Product, number][]>(
		OUTLETS.map((outlet) => [outlet.id, sellable(outlet.id).map((product) => [product, POPULARITY[product.id] ?? 1] as [Product, number])]),
	);

	for (let back = DAYS - 1; back >= 0; back -= 1) {
		const day = addDays(today, -back);
		const weekday = new Date(day).getDay();
		const isToday = back === 0;
		for (const outlet of OUTLETS) {
			const closeHour = outlet.id === "kemang" ? 22 : 21.5;
			// The last trading day keeps its current shift open so the register can take payments at any hour
			const eveningStart = at(day, 15, rng.int(0, 8));
			const morningOnly = isToday && now < eveningStart;
			const morning: Shift = {
				id: `sh-${outlet.code}-${dayCode(day)}-1`,
				no: `${outlet.code}-S${dayCode(day)}-1`,
				outletId: outlet.id,
				staffId: CASHIERS[outlet.id][0],
				openedAt: isToday ? Math.min(at(day, 6, 45), now - 5 * 60_000) : at(day, 6, 45 + rng.int(0, 10)),
				float: 500_000,
				cash: [],
				status: morningOnly ? "open" : "closed",
			};
			const evening: Shift | undefined = morningOnly
				? undefined
				: {
						id: `sh-${outlet.code}-${dayCode(day)}-2`,
						no: `${outlet.code}-S${dayCode(day)}-2`,
						outletId: outlet.id,
						staffId: CASHIERS[outlet.id][1],
						openedAt: eveningStart,
						float: 500_000,
						cash: [],
						status: isToday ? "open" : "closed",
					};
			if (!morningOnly) morning.closedAt = Math.min(eveningStart, at(day, 15, rng.int(0, 6)));
			if (evening && !isToday) evening.closedAt = at(day, Math.floor(closeHour), outlet.id === "kemang" ? rng.int(5, 25) : 30 + rng.int(5, 20));
			shifts.push(morning);
			if (evening) shifts.push(evening);

			const trend = 0.9 + (0.15 * (DAYS - back)) / DAYS;
			const weekdayFactor = weekday === 0 || weekday === 6 ? 1.32 : weekday === 5 ? 1.1 : 1;
			const base = outlet.id === "kemang" ? 27 : 22;
			const count = Math.round(base * trend * weekdayFactor * (0.85 + rng.next() * 0.3));
			const times: number[] = [];
			for (let index = 0; index < count; index += 1) {
				const hour = rng.weighted(HOUR_WEIGHTS);
				if (hour + 0.5 > closeHour) continue;
				const time = at(day, hour, rng.int(0, 59)) + rng.int(0, 59) * 1000;
				if (isToday && time > now - 2 * 60_000) continue;
				times.push(time);
			}
			times.sort((a, b) => a - b);

			let seq = 0;
			const dayStartIndex = orders.length;
			for (const time of times) {
				seq += 1;
				const shift = evening && time >= evening.openedAt ? evening : morning;
				const lineCount = rng.weighted([
					[1, 35],
					[2, 38],
					[3, 18],
					[4, 9],
				] as const);
				const cartLines: CartLine[] = [];
				for (let index = 0; index < lineCount; index += 1) {
					const product = rng.weighted(weightsByOutlet.get(outlet.id) ?? []);
					cartLines.push({
						id: `l${index + 1}`,
						productId: product.id,
						qty: rng.chance(0.14) ? 2 : 1,
						modifiers: pickModifiers(product, rng),
						discount: rng.chance(0.02) ? { kind: "pct", value: 10 } : undefined,
					});
				}
				const type: OrderType = rng.weighted([
					["dine-in", 50],
					["takeaway", 35],
					["delivery", 15],
				] as const);
				const customer = type !== "delivery" && rng.chance(0.42) ? (rng.chance(0.55) ? rng.pick(regulars) : rng.pick(customers)) : undefined;
				const redeem = customer && customer.points >= 120 && rng.chance(0.08) ? 100 : 0;
				const cart: Cart = {
					lines: cartLines,
					customerId: customer?.id,
					type,
					table: type === "dine-in" ? String(rng.int(1, outlet.tables)) : undefined,
					deliveryPartner: type === "delivery" ? rng.pick(DELIVERY_PARTNERS) : undefined,
					orderDiscount: rng.chance(0.025) ? { kind: "pct", value: rng.pick([10, 15]) } : undefined,
					redeemPoints: redeem,
				};
				const ctx: PricingContext = {
					products: productMap,
					ingredients: ingredientMap,
					modifierGroups: groupMap,
					config: DEFAULT_CONFIG,
					promotions: PROMOTIONS,
					outletId: outlet.id,
					at: time,
				};
				const priced = priceCart(cart, ctx);
				if (!priced.lines.length) continue;

				const method: PaymentMethod | "split" =
					type === "delivery"
						? "ewallet"
						: rng.weighted([
								["qris", 42],
								["cash", 20],
								["card", 13],
								["ewallet", 20],
								["split", 5],
							] as const);
				const payments: Payment[] = [];
				const pay = (kind: PaymentMethod, amount: number) => {
					if (kind === "cash") {
						const tendered = tenderFor(amount, rng);
						payments.push({ method: "cash", amount, tendered, change: tendered - amount });
					} else if (kind === "card") payments.push({ method: "card", amount, ref: String(rng.int(100000, 999999)), provider: rng.pick(CARD_NETWORKS) });
					else if (kind === "qris") payments.push({ method: "qris", amount, ref: reference("QR", rng) });
					else payments.push({ method: "ewallet", amount, ref: reference("EW", rng), provider: type === "delivery" ? cart.deliveryPartner : rng.pick(EWALLETS) });
				};
				if (method === "split") {
					const first = Math.round((priced.total * rng.int(30, 70)) / 100 / 1000) * 1000;
					pay("qris", first);
					pay("cash", priced.total - first);
				} else pay(method, priced.total);

				const order: Order = {
					id: `${outlet.code}-${dayCode(day)}-${pad(seq, 4)}`,
					no: `${outlet.code}-${dayCode(day)}-${pad(seq, 4)}`,
					outletId: outlet.id,
					at: time,
					staffId: shift.staffId,
					shiftId: shift.id,
					customerId: customer?.id,
					type,
					table: cart.table,
					deliveryPartner: cart.deliveryPartner,
					lines: priced.lines,
					orderDiscount: cart.orderDiscount,
					promos: priced.promos,
					gross: priced.gross,
					discountTotal: priced.discountTotal,
					net: priced.net,
					service: priced.service,
					tax: priced.tax,
					total: priced.total,
					payments,
					pointsEarned: priced.pointsEarned,
					pointsRedeemed: redeem,
					status: "paid",
					refunds: [],
				};
				if (customer) {
					customer.points += priced.pointsEarned - redeem;
					customer.totalSpent += priced.total;
					customer.visits += 1;
					customer.lastVisit = time;
				}

				if (!isToday && rng.chance(0.008)) {
					const refundLines = order.lines.map((line) => ({ lineId: line.id, qty: line.qty, amount: line.paid, net: line.net, tax: line.tax, service: line.service, cost: line.cost }));
					for (const line of order.lines) line.refundedQty = line.qty;
					order.refunds.push({
						id: `rf-${order.id}`,
						at: time + rng.int(5, 40) * 60_000,
						lines: refundLines,
						amount: order.total,
						restock: false,
						reason: rng.pick(["Wrong order made", "Customer changed mind", "Drink quality complaint", "Duplicate charge"]),
						staffId: shift.staffId,
						approvedBy: MANAGER[outlet.id],
						method: payments[0]?.method ?? "cash",
						shiftId: shift.id,
						pointsReversed: order.pointsEarned,
					});
					order.status = "refunded";
					if (customer) {
						customer.points -= order.pointsEarned;
						customer.totalSpent -= order.total;
					}
				}
				orders.push(order);

				if (back < 14) {
					for (const line of order.lines) {
						const product = productMap.get(line.productId);
						if (!product) continue;
						for (const draw of stockDraw(product, line.modifiers, line.qty, groupMap)) {
							if (isToday) {
								movements.push({ at: time, outletId: outlet.id, itemId: draw.itemId, itemType: draw.itemType, qty: -draw.qty, balance: 0, reason: "sale", ref: order.no, staffId: order.staffId });
							} else {
								const key = `${outlet.id}|${day}|${draw.itemId}`;
								const entry = dailyUse.get(key) ?? { outletId: outlet.id, day, itemId: draw.itemId, itemType: draw.itemType, qty: 0 };
								entry.qty += draw.qty;
								dailyUse.set(key, entry);
							}
						}
					}
				}
			}

			// Cash movements and shift close
			const dayOrders = orders.slice(dayStartIndex);
			dayCounts.set(`${outlet.id}|${day}`, dayOrders.length);
			for (const shift of evening ? [morning, evening] : [morning]) {
				if (rng.chance(0.35)) {
					shift.cash.push({
						id: `ce-${shift.id}-1`,
						at: shift.openedAt + rng.int(60, 300) * 60_000,
						kind: "out",
						amount: rng.pick([35_000, 45_000, 60_000, 85_000]),
						reason: rng.pick(["Ice cube delivery", "LPG refill", "Parking and courier", "Fresh lemons from the market"]),
						staffId: shift.staffId,
					});
				}
				if (shift.status === "closed") {
					const shiftOrders = dayOrders.filter((order) => order.shiftId === shift.id);
					const cashSales = shiftOrders.reduce((sum, order) => sum + order.payments.filter((payment) => payment.method === "cash").reduce((acc, payment) => acc + payment.amount, 0), 0);
					const cashRefunds = dayOrders
						.flatMap((order) => order.refunds)
						.filter((refund) => refund.shiftId === shift.id && refund.method === "cash")
						.reduce((sum, refund) => sum + refund.amount, 0);
					const cashIn = shift.cash.filter((entry) => entry.kind === "in").reduce((sum, entry) => sum + entry.amount, 0);
					const cashOut = shift.cash.filter((entry) => entry.kind === "out").reduce((sum, entry) => sum + entry.amount, 0);
					const expected = shift.float + cashSales - cashRefunds + cashIn - cashOut;
					const variance = rng.weighted([
						[0, 70],
						[-rng.int(1, 10) * 1000, 18],
						[rng.int(1, 6) * 1000, 12],
					] as const);
					shift.expectedCash = expected;
					shift.countedCash = expected + variance;
					shift.closedBy = shift.staffId;
					if (variance < 0) shift.closeNote = "Short, recounted twice";
				}
			}
		}
	}

	for (const entry of dailyUse.values()) {
		const dayOrders = dayCounts.get(`${entry.outletId}|${entry.day}`) ?? 0;
		movements.push({
			at: at(entry.day, 22, 15),
			outletId: entry.outletId,
			itemId: entry.itemId,
			itemType: entry.itemType,
			qty: -Math.round(entry.qty * 100) / 100,
			balance: 0,
			reason: "sale",
			ref: `Daily sales ${fmtDay(entry.day)}`,
			note: `${dayOrders} orders`,
			staffId: "system",
		});
	}

	// Purchasing
	onProgress("Stocking suppliers and purchase orders");
	const purchaseOrders: PurchaseOrder[] = [];
	const poSpecs: { supplierId: string; outletId: OutletId; back: number; status: PurchaseOrder["status"]; items: [string, ItemType, number][] }[] = [
		{ supplierId: "sp-gayo", outletId: "kemang", back: 24, status: "received", items: [["in-beans", "ingredient", 15_000], ["in-gayo", "ingredient", 4_000], ["r-house-250", "product", 24]] },
		{ supplierId: "sp-susu", outletId: "kemang", back: 9, status: "received", items: [["in-milk", "ingredient", 60_000], ["in-cream", "ingredient", 6_000], ["in-butter", "ingredient", 10_000]] },
		{ supplierId: "sp-tepung", outletId: "riau", back: 12, status: "received", items: [["in-flour", "ingredient", 50_000], ["in-eggs", "ingredient", 180]] },
		{ supplierId: "sp-sirup", outletId: "riau", back: 6, status: "received", items: [["in-aren", "ingredient", 6_000], ["in-vanilla", "ingredient", 2_250], ["in-matcha", "ingredient", 1_000]] },
		{ supplierId: "sp-segar", outletId: "kemang", back: 3, status: "received", items: [["in-avocado", "ingredient", 20], ["in-ham", "ingredient", 3_000], ["in-cheese", "ingredient", 168]] },
		{ supplierId: "sp-gayo", outletId: "riau", back: 4, status: "partial", items: [["in-beans", "ingredient", 12_000], ["r-gayo-200", "product", 18], ["r-kintamani-200", "product", 12]] },
		{ supplierId: "sp-plant", outletId: "kemang", back: 2, status: "sent", items: [["in-oat", "ingredient", 12_000], ["in-almond", "ingredient", 6_000]] },
		{ supplierId: "sp-susu", outletId: "riau", back: 1, status: "sent", items: [["in-milk", "ingredient", 48_000], ["in-butter", "ingredient", 8_000]] },
		{ supplierId: "sp-sirup", outletId: "kemang", back: 0, status: "draft", items: [["in-caramel", "ingredient", 3_000], ["in-choco", "ingredient", 4_000], ["in-peach", "ingredient", 1_500]] },
		{ supplierId: "sp-tepung", outletId: "kemang", back: 0, status: "draft", items: [["in-flour", "ingredient", 25_000], ["r-butter-cookies", "product", 24]] },
	];
	poSpecs.forEach((spec, index) => {
		const created = at(addDays(today, -spec.back - 1), 10, 15 + index);
		const supplier = SUPPLIERS.find((candidate) => candidate.id === spec.supplierId);
		const po: PurchaseOrder = {
			id: `po-${pad(index + 1, 3)}`,
			no: `PO-2026-${pad(311 + index, 4)}`,
			supplierId: spec.supplierId,
			outletId: spec.outletId,
			status: spec.status,
			createdAt: created,
			sentAt: spec.status === "draft" ? undefined : created + 30 * 60_000,
			expectedAt: addDays(created, supplier?.leadDays ?? 2),
			lines: spec.items.map(([itemId, itemType, qty]) => {
				const unitCost = itemType === "ingredient" ? (ingredientMap.get(itemId)?.cost ?? 0) : (productMap.get(itemId)?.cost ?? 0);
				const received = spec.status === "received" ? qty : spec.status === "partial" && itemType === "ingredient" ? qty : 0;
				return { itemId, itemType, qty, received, unitCost };
			}),
			createdBy: spec.outletId === "kemang" ? "st-dimas" : "st-sekar",
			note: spec.status === "partial" ? "Single-origin bags short shipped, balance promised Tuesday" : undefined,
		};
		if (spec.status === "received" || spec.status === "partial") {
			po.receivedAt = addDays(created, supplier?.leadDays ?? 2);
			for (const line of po.lines) {
				if (line.received <= 0) continue;
				movements.push({ at: po.receivedAt, outletId: po.outletId, itemId: line.itemId, itemType: line.itemType, qty: line.received, balance: 0, reason: "receive", ref: po.no, staffId: po.createdBy });
			}
		}
		purchaseOrders.push(po);
	});

	// Transfers
	const transfers: Transfer[] = [
		{
			id: "tr-001",
			no: "TRF-2026-0041",
			from: "kemang",
			to: "riau",
			status: "received",
			lines: [
				{ itemId: "in-gayo", itemType: "ingredient", qty: 1_000 },
				{ itemId: "r-house-250", itemType: "product", qty: 6 },
			],
			createdAt: at(addDays(today, -6), 9, 20),
			sentAt: at(addDays(today, -6), 13, 5),
			receivedAt: at(addDays(today, -5), 10, 40),
			requestedBy: "st-sekar",
			note: "Weekend cupping event at Jalan Riau",
		},
		{
			id: "tr-002",
			no: "TRF-2026-0042",
			from: "riau",
			to: "kemang",
			status: "sent",
			lines: [{ itemId: "in-pandan", itemType: "ingredient", qty: 1_000 }],
			createdAt: at(addDays(today, -1), 11, 0),
			sentAt: at(addDays(today, -1), 16, 30),
			requestedBy: "st-dimas",
			note: "Via Lalamove, arrives tomorrow morning",
		},
		{
			id: "tr-003",
			no: "TRF-2026-0043",
			from: "riau",
			to: "kemang",
			status: "requested",
			lines: [
				{ itemId: "in-oat", itemType: "ingredient", qty: 3_000 },
				{ itemId: "r-butter-cookies", itemType: "product", qty: 4 },
			],
			createdAt: Math.min(now - 20 * 60_000, at(today, 8, 10)),
			requestedBy: "st-dimas",
			note: "Oat milk below par until Nabati delivery",
		},
	];
	for (const transfer of transfers) {
		for (const line of transfer.lines) {
			if (transfer.sentAt) movements.push({ at: transfer.sentAt, outletId: transfer.from, itemId: line.itemId, itemType: line.itemType, qty: -line.qty, balance: 0, reason: "transfer-out", ref: transfer.no, staffId: MANAGER[transfer.from] });
			if (transfer.receivedAt) movements.push({ at: transfer.receivedAt, outletId: transfer.to, itemId: line.itemId, itemType: line.itemType, qty: line.qty, balance: 0, reason: "transfer-in", ref: transfer.no, staffId: MANAGER[transfer.to] });
		}
	}

	// Adjustments and a posted stock count
	const adjustments: [OutletId, number, string, ItemType, number, Movement["reason"], string][] = [
		["kemang", 5, "in-milk", "ingredient", -2_000, "waste", "Two cartons spoiled, chiller door left open"],
		["riau", 4, "in-eggs", "ingredient", -12, "waste", "Cracked tray on delivery"],
		["riau", 3, "r-mug", "product", -1, "adjustment", "Display mug chipped, written off"],
		["kemang", 1, "in-cream", "ingredient", -500, "waste", "Past best-before date"],
		["riau", 8, "in-flour", "ingredient", 2_000, "adjustment", "Found unopened sack in back storage"],
	];
	for (const [outletId, back, itemId, itemType, qty, reason, note] of adjustments) {
		if (!qty) continue;
		movements.push({ at: at(addDays(today, -back), 16, 20), outletId, itemId, itemType, qty, balance: 0, reason, ref: reason === "waste" ? "Waste log" : "Manual adjustment", note, staffId: MANAGER[outletId] });
	}
	const countAt = at(addDays(today, -((new Date(today).getDay() + 7) % 7 || 7)), 21, 45);
	const countItems: [string, ItemType, number][] = [
		["in-beans", "ingredient", -140],
		["in-milk", "ingredient", -600],
		["in-choco", "ingredient", 0],
		["in-matcha", "ingredient", -22],
		["in-butter", "ingredient", 150],
		["r-house-250", "product", -1],
	];
	const stockCount: StockCount = {
		id: "sc-001",
		no: "CNT-KMG-2026-018",
		outletId: "kemang",
		at: countAt,
		staffId: "st-dimas",
		status: "posted",
		note: "Weekly Sunday count after close",
		lines: countItems.map(([itemId, itemType, variance]) => {
			const level = stock.find((entry) => entry.id === stockId("kemang", itemId));
			const expected = Math.round((level?.qty ?? 0) * 1.4);
			return { itemId, itemType, expected, counted: expected + variance };
		}),
	};
	for (const line of stockCount.lines) {
		const variance = line.counted - line.expected;
		if (variance) movements.push({ at: countAt, outletId: "kemang", itemId: line.itemId, itemType: line.itemType, qty: variance, balance: 0, reason: "count", ref: stockCount.no, staffId: "st-dimas" });
	}

	// Ledger balances: walk back from today's stock
	movements.sort((a, b) => b.at - a.at);
	const running = new Map(stock.map((level) => [level.id, level.qty]));
	for (const movement of movements) {
		const key = stockId(movement.outletId, movement.itemId);
		const balance = running.get(key) ?? 0;
		movement.balance = Math.round(balance * 100) / 100;
		running.set(key, balance - movement.qty);
	}
	movements.reverse();

	// A held order so the resume flow has something to show
	const held: HeldOrder[] = [
		{
			id: "hd-001",
			outletId: "kemang",
			at: Math.max(today + 7 * 3_600_000, now - 18 * 60_000),
			label: "Table 4, waiting for a friend",
			staffId: "st-bayu",
			cart: {
				lines: [
					{ id: "h1", productId: "p-flatwhite", qty: 1, modifiers: [{ groupId: "mg-size", groupName: "Size", optionId: "regular", name: "Regular 8 oz", price: 0 }, { groupId: "mg-milk", groupName: "Milk", optionId: "oat", name: "Oat milk", price: 8_000 }, { groupId: "mg-sugar", groupName: "Sugar level", optionId: "none", name: "No sugar", price: 0 }] },
					{ id: "h2", productId: "p-almond-croissant", qty: 1, modifiers: [{ groupId: "mg-serve", groupName: "Serve", optionId: "warm", name: "Warmed up", price: 0 }] },
				],
				type: "dine-in",
				table: "4",
				redeemPoints: 0,
			},
		},
	];

	for (const customer of customers) customer.points = Math.max(0, customer.points);

	onProgress("Saving to this browser");
	await db.transaction("rw", db.tables, async () => {
		await Promise.all(db.tables.map((table) => table.clear()));
		await db.outlets.bulkAdd(OUTLETS);
		await db.settings.put(DEFAULT_CONFIG);
		await db.staff.bulkAdd(STAFF);
		await db.categories.bulkAdd(CATEGORIES);
		await db.modifierGroups.bulkAdd(MODIFIER_GROUPS);
		await db.products.bulkAdd(products);
		await db.ingredients.bulkAdd(INGREDIENTS);
		await db.stock.bulkAdd(stock);
		await db.movements.bulkAdd(movements);
		await db.transfers.bulkAdd(transfers);
		await db.counts.bulkAdd([stockCount]);
		await db.suppliers.bulkAdd(SUPPLIERS);
		await db.purchaseOrders.bulkAdd(purchaseOrders);
		await db.customers.bulkAdd(customers);
		await db.orders.bulkAdd(orders);
		await db.held.bulkAdd(held);
		await db.shifts.bulkAdd(shifts);
		await db.promotions.bulkAdd(PROMOTIONS);
		await db.meta.bulkPut([
			{ key: "seedVersion", value: SEED_VERSION },
			{ key: "seededAt", value: now },
			{ key: "orderCount", value: orders.length },
		]);
	});
}

let seeding: Promise<void> | undefined;

/** Seeds once per browser; safe to call from StrictMode double effects. */
export function ensureSeeded(onProgress?: SeedProgress): Promise<void> {
	seeding ??= (async () => {
		const version = await db.meta.get("seedVersion").catch(() => undefined);
		if (version?.value === SEED_VERSION) return;
		await seedDatabase(onProgress);
	})();
	return seeding;
}

export async function resetDemoData(onProgress?: SeedProgress): Promise<void> {
	seeding = seedDatabase(onProgress);
	await seeding;
}
