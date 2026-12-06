/**
 * Deterministic demo tenant for PT Sinar Niaga Distribusi. Everything is derived from one seeded PRNG, so
 * document numbers, amounts and statuses are identical on every first load. The generator simulates four and a
 * half months of order-to-cash: quotations, orders, deliveries, invoices, payments, returns and transfers, then
 * sets stock, reservations, credit limits and targets from the result so every figure ties out.
 */
import { outstanding, PPN_RATE, totals, uninvoicedValue, uomFactor } from "../lib/calc";
import { addDays, addWorkdays, DATA_START, dayOfWeek, diffDays, isWorkday, monthKey, TODAY } from "../lib/dates";
import { DEFAULT_PREFIXES, docNumber, fefoPick, invoiceAmounts, TERMS_DAYS } from "../lib/domain";
import { Rng } from "../lib/prng";
import {
	BANKS,
	CATEGORY_PREFIX,
	COMPANY,
	DRIVERS,
	FAMILIES,
	FIRST_NAMES,
	LAST_NAMES,
	LOST_REASONS,
	NAME_WORDS,
	RETURN_REASONS,
	SALESPEOPLE,
	STREETS,
	TERRITORIES,
	TERRITORY_CITIES,
} from "./catalog";
import type {
	Allocation,
	Category,
	Contact,
	Customer,
	CustomerGroup,
	Delivery,
	DeliveryLine,
	Invoice,
	Lot,
	OrderLine,
	Payment,
	Product,
	Quotation,
	ReturnDoc,
	SalesOrder,
	Segment,
	Series,
	Settings,
	StockRow,
	Target,
	Terms,
	Transfer,
	Uom,
	WarehouseId,
} from "./types";

export interface Dataset {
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
	settings: Settings;
	/** Documents the portfolio screens open directly. */
	showcase: { orderId: string; holdOrderId: string; quotationId: string; deliveryId: string; invoiceId: string };
}

type Behaviour = "prompt" | "slow" | "late" | "bad";

const NOW = `${TODAY}T11:00`;
const FINANCE = "Ratna Kusuma";
const DIRECTOR = "Hendra Gunawan";
const JUTA = 1_000_000;

const SEGMENT_PLAN: [Segment, number][] = [
	["Grocery store", 60],
	["Minimarket", 45],
	["Horeca", 35],
	["Wholesaler", 28],
	["Sub-distributor", 12],
];

const SEGMENT_GROUP: Record<Segment, CustomerGroup> = {
	"Grocery store": "retail",
	Minimarket: "retail",
	Horeca: "horeca",
	Wholesaler: "wholesale",
	"Sub-distributor": "wholesale",
};

/** Average calendar days between orders. */
const ORDER_INTERVAL: Record<Segment, number> = {
	"Grocery store": 46,
	Minimarket: 34,
	Horeca: 38,
	Wholesaler: 26,
	"Sub-distributor": 19,
};

/** Order size before PPN, in juta. */
const ORDER_SIZE: Record<Segment, [number, number]> = {
	"Grocery store": [3.5, 9],
	Minimarket: [9, 24],
	Horeca: [6, 16],
	Wholesaler: [45, 110],
	"Sub-distributor": [90, 220],
};

const LINE_COUNT: Record<Segment, [number, number]> = {
	"Grocery store": [4, 9],
	Minimarket: [6, 14],
	Horeca: [4, 10],
	Wholesaler: [8, 18],
	"Sub-distributor": [12, 24],
};

const CATEGORY_WEIGHT: Record<Segment, Record<Category, number>> = {
	"Grocery store": { Beverages: 1.2, Snacks: 1.2, Household: 1, "Personal care": 1 },
	Minimarket: { Beverages: 1.2, Snacks: 1.3, Household: 0.9, "Personal care": 1 },
	Horeca: { Beverages: 3, Snacks: 0.5, Household: 1.4, "Personal care": 0.4 },
	Wholesaler: { Beverages: 1.1, Snacks: 1, Household: 1.1, "Personal care": 1 },
	"Sub-distributor": { Beverages: 1.1, Snacks: 1, Household: 1, "Personal care": 1 },
};

const CONTACT_ROLES: Record<Segment, string[]> = {
	"Grocery store": ["Owner", "Store keeper"],
	Minimarket: ["Store manager", "Purchasing", "Accounts payable"],
	Horeca: ["F&B manager", "Purchasing", "Accounts payable"],
	Wholesaler: ["Owner", "Purchasing", "Accounts payable"],
	"Sub-distributor": ["Director", "Purchasing manager", "Finance manager"],
};

function round50(value: number): number {
	return Math.max(50, Math.round(value / 50) * 50);
}

function slug(text: string): string {
	return text
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "")
		.slice(0, 18);
}

function prevWorkday(iso: string, count: number): string {
	let day = iso;
	let left = count;
	while (left > 0) {
		day = addDays(day, -1);
		if (isWorkday(day)) left -= 1;
	}
	return day;
}

function stamp(day: string, rng: Rng, fromHour: number, toHour: number): string {
	const hour = rng.int(fromHour, toHour);
	const minute = rng.int(0, 11) * 5;
	return `${day}T${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

export function generateDataset(): Dataset {
	const rng = new Rng(20261215);

	/* ---------- products ---------- */
	const products: Product[] = [];
	const seqByCategory: Record<Category, number> = { Beverages: 1000, Snacks: 1000, Household: 1000, "Personal care": 1000 };
	for (const family of FAMILIES) {
		for (const variant of family.variants) {
			family.sizes.forEach((size, sizeIndex) => {
				seqByCategory[family.category] += 1;
				const sku = `${CATEGORY_PREFIX[family.category]}-${seqByCategory[family.category]}`;
				const parts = [family.brand, family.line];
				if (family.variants.length > 1 || !["Still", "Classic"].includes(variant)) parts.push(variant);
				if (!["pack", "each", "single"].includes(size.label)) parts.push(size.label);
				const cost = Math.round((size.cost * rng.range(0.96, 1.04)) / 10) * 10;
				products.push({
					id: sku,
					sku,
					name: parts.join(" "),
					brand: family.brand,
					category: family.category,
					family: `${family.brand} ${family.line}`,
					size: size.label,
					caseQty: size.caseQty,
					cost,
					prices: {
						wholesale: round50(cost * rng.range(1.085, 1.11)),
						horeca: round50(cost * rng.range(1.135, 1.165)),
						retail: round50(cost * rng.range(1.165, 1.2)),
					},
					reorderPoint: 0,
					shelfLifeDays: family.shelf,
					barcode: `20${String(products.length * 7919 + 100003).padStart(11, "0")}`,
					weightKg: size.kg,
					popularity: family.popularity * rng.range(0.5, 1.5) * (sizeIndex === 0 ? 1.15 : 1),
				});
			});
		}
	}
	const productById = new Map(products.map((product) => [product.id, product]));

	/* ---------- customers ---------- */
	const customers: Customer[] = [];
	const behaviour = new Map<string, Behaviour>();
	const payPreference = new Map<string, { method: Payment["method"]; bank: string }>();
	const usedNames = new Set<string>();
	const spCounter: Record<string, number> = {};
	const territoryIds = TERRITORIES.map((territory) => territory.id);
	const territoryWeights = [0.34, 0.22, 0.19, 0.25];
	let customerSeq = 1000;
	for (const [segment, count] of SEGMENT_PLAN) {
		for (let i = 0; i < count; i += 1) {
			const territoryId = segment === "Sub-distributor" ? (territoryIds[i % 4] as string) : rng.weighted(territoryIds, territoryWeights);
			const territory = TERRITORIES.find((t) => t.id === territoryId) ?? TERRITORIES[0];
			if (!territory) throw new Error("Territory list is empty");
			const team = SALESPEOPLE.filter((sp) => sp.territoryId === territoryId);
			spCounter[territoryId] = (spCounter[territoryId] ?? 0) + 1;
			const salesperson = team[(spCounter[territoryId] ?? 0) % team.length] ?? team[0];
			if (!salesperson) throw new Error("Territory without salespeople");
			const city = rng.pick(TERRITORY_CITIES[territoryId] ?? ["Jakarta Timur"]);
			let name = "";
			for (let attempt = 0; attempt < 12 && (!name || usedNames.has(name)); attempt += 1) {
				const word = rng.pick(NAME_WORDS);
				const word2 = rng.pick(NAME_WORDS);
				name = {
					"Grocery store": rng.pick([`Toko ${word}`, `Toko Kelontong ${word}`, `UD ${word}`]),
					Minimarket: rng.pick([`${word} Mart`, `Minimarket ${word}`, `Swalayan ${word}`]),
					Horeca: rng.pick([`Hotel ${word}`, `Rumah Makan ${word}`, `Kafe ${word}`, `Restoran ${word}`, `Katering ${word}`]),
					Wholesaler: rng.pick([`Grosir ${word}`, `UD ${word} Grosir`, `Toko Grosir ${word}`]),
					"Sub-distributor": rng.pick([`CV ${word} ${word2 === word ? "Utama" : word2}`, `PT ${word} Distrindo`]),
				}[segment];
			}
			if (usedNames.has(name)) name = `${name} ${city}`;
			usedNames.add(name);
			customerSeq += 1;
			const terms: Terms = {
				"Grocery store": rng.chance(0.55) ? "COD" : "NET14",
				Minimarket: rng.chance(0.7) ? "NET14" : "NET30",
				Horeca: rng.chance(0.5) ? "NET14" : "NET30",
				Wholesaler: rng.chance(0.8) ? "NET30" : "NET14",
				"Sub-distributor": "NET30",
			}[segment] as Terms;
			const domain = `${slug(name)}.example`;
			const contacts: Contact[] = CONTACT_ROLES[segment].slice(0, rng.int(1, CONTACT_ROLES[segment].length)).map((role, index) => {
				const first = rng.pick(FIRST_NAMES);
				const last = rng.pick(LAST_NAMES);
				return {
					name: `${first} ${last}`,
					role,
					phone: `+62 21 0${rng.int(100, 999)} ${rng.int(1000, 9999)}`,
					email: `${first.toLowerCase()}@${domain}`,
					primary: index === 0,
				};
			});
			const id = `C-${customerSeq}`;
			customers.push({
				id,
				code: id,
				name,
				segment,
				group: SEGMENT_GROUP[segment],
				territoryId,
				salespersonId: salesperson.id,
				warehouseId: territory.warehouseId,
				city,
				address: `${rng.pick(STREETS)} No. ${rng.int(2, 188)}, ${city}`,
				phone: `+62 21 0${rng.int(100, 999)} ${rng.int(1000, 9999)}`,
				email: `orders@${domain}`,
				npwp: segment === "Grocery store" ? "" : `99.${rng.int(100, 999)}.${rng.int(100, 999)}.${rng.int(1, 9)}-${rng.int(100, 999)}.000 (sample)`,
				terms,
				creditLimit: 0,
				since: `${rng.int(2016, 2025)}-${String(rng.int(1, 12)).padStart(2, "0")}-${String(rng.int(1, 28)).padStart(2, "0")}`,
				contacts,
			});
			behaviour.set(id, rng.weighted<Behaviour>(["prompt", "slow", "late", "bad"], [0.53, 0.3, 0.12, 0.05]));
			payPreference.set(id, { method: rng.chance(0.42) ? "Virtual account" : "Bank transfer", bank: rng.weighted(BANKS, [4, 3, 2, 2, 1]) });
		}
	}
	const customerById = new Map(customers.map((customer) => [customer.id, customer]));

	/* ---------- product picking per segment ---------- */
	const pickers = new Map<Segment, { items: Product[]; weights: number[] }>();
	for (const [segment] of SEGMENT_PLAN) {
		pickers.set(segment, { items: products, weights: products.map((p) => p.popularity * CATEGORY_WEIGHT[segment][p.category]) });
	}

	function buildLines(customer: Customer, scale = 1): OrderLine[] {
		const picker = pickers.get(customer.segment);
		if (!picker) return [];
		const [minLines, maxLines] = LINE_COUNT[customer.segment];
		const lineCount = rng.int(minLines, maxLines);
		const [minSize, maxSize] = ORDER_SIZE[customer.segment];
		const target = rng.range(minSize, maxSize) * JUTA * scale;
		const chosen = new Set<string>();
		const lines: OrderLine[] = [];
		for (let guard = 0; lines.length < lineCount && guard < lineCount * 6; guard += 1) {
			const product = rng.weighted(picker.items, picker.weights);
			if (chosen.has(product.id)) continue;
			chosen.add(product.id);
			const piece = product.prices[customer.group];
			const casePrice = piece * product.caseQty;
			const lineTarget = (target / lineCount) * rng.range(0.5, 1.6);
			let uom: Uom = "ctn";
			let qty = Math.max(1, Math.round(lineTarget / casePrice));
			const small = customer.segment === "Grocery store" || customer.segment === "Horeca";
			if (small && casePrice > lineTarget * 1.4 && product.caseQty >= 12) {
				const pieces = Math.max(6, Math.round(lineTarget / piece / 6) * 6);
				if (pieces < product.caseQty) {
					uom = "pcs";
					qty = pieces;
				}
			}
			lines.push({
				id: `L${lines.length + 1}`,
				productId: product.id,
				uom,
				qty,
				unitPrice: uom === "ctn" ? casePrice : piece,
				discountPct: rng.chance(0.12) ? rng.pick([2.5, 5]) : 0,
				reserved: 0,
				shipped: 0,
				invoiced: 0,
				returned: 0,
			});
		}
		return lines;
	}

	/* ---------- documents ---------- */
	const quotations: Quotation[] = [];
	const orders: SalesOrder[] = [];
	const deliveries: Delivery[] = [];
	const invoices: Invoice[] = [];
	const returns: ReturnDoc[] = [];
	const stamps = new Map<string, string>();
	let tmp = 0;
	const tmpId = (kind: string) => `${kind}~${(tmp += 1)}`;

	function makeQuotation(customer: Customer, day: string, lines: OrderLine[], headerDiscountPct: number, status: Quotation["status"]): Quotation {
		const id = tmpId("QT");
		const quotation: Quotation = {
			id,
			number: "",
			customerId: customer.id,
			salespersonId: customer.salespersonId,
			date: day,
			validUntil: addDays(day, 14),
			status,
			lines: lines.map(({ id: lineId, productId, uom, qty, unitPrice, discountPct }) => ({ id: lineId, productId, uom, qty, unitPrice, discountPct })),
			headerDiscountPct,
			notes: rng.pick([
				"Prices valid for the quantities quoted. Delivery from our nearest DC within two working days of order.",
				"Includes year-end display support for the beverage range.",
				"Quoted at the customer group price list. Free delivery above Rp 5.000.000.",
				"",
			]),
			updatedAt: `${day}T10:00`,
		};
		if (status === "lost") quotation.lostReason = rng.pick(LOST_REASONS);
		stamps.set(id, stamp(day, rng, 8, 16));
		quotations.push(quotation);
		return quotation;
	}

	function creditSnapshot(limitGuess: number, orderTotal: number, at: string): SalesOrder["creditCheck"] {
		const receivables = Math.round(limitGuess * rng.range(0.15, 0.55));
		const openOrders = Math.round(limitGuess * rng.range(0.04, 0.14));
		return { at, result: "pass", limit: limitGuess, receivables, openOrders, orderTotal };
	}

	interface Plan {
		quote?: boolean;
		partial?: boolean;
		/** Day the second (backorder) delivery is picked, for the showcase order. */
		secondPickDay?: string;
		firstPickDay?: string;
		cancel?: boolean;
	}

	function makeOrder(customer: Customer, day: string, plan: Plan = {}, scale = 1): SalesOrder {
		const id = tmpId("SO");
		const lines = buildLines(customer, scale);
		let headerDiscountPct = customer.group === "wholesale" && rng.chance(0.35) ? rng.pick([1, 2, 3]) : 0;
		const approvals: SalesOrder["approvals"] = [];
		const created = stamp(day, rng, 8, 15);
		if (rng.chance(0.025) && lines[0]) {
			lines[0].discountPct = rng.pick([12, 15]);
			headerDiscountPct = 0;
			approvals.push({
				id: "A1",
				kind: "discount",
				status: "approved",
				reason: `Line discount of ${lines[0].discountPct}% is above the 10% limit`,
				requestedAt: created,
				decidedAt: `${day}T${created.slice(11, 13) < "15" ? "16:10" : "17:20"}`,
				decidedBy: DIRECTOR,
				note: rng.pick(["Approved: clearance of short-dated stock", "Approved: matching a competitor price for the year-end program", "Approved: new store opening support"]),
			});
		}
		const orderTotal = totals(lines, headerDiscountPct).total;
		const order: SalesOrder = {
			id,
			number: "",
			customerId: customer.id,
			salespersonId: customer.salespersonId,
			date: day,
			requestedDate: addWorkdays(day, rng.int(1, 3)),
			warehouseId: customer.warehouseId,
			status: "confirmed",
			lines,
			headerDiscountPct,
			poNumber: customer.segment === "Grocery store" ? "" : `PO/${slug(customer.name).slice(0, 4).toUpperCase()}/${day.slice(2, 4)}${day.slice(5, 7)}/${rng.int(100, 999)}`,
			notes: "",
			approvals,
			creditCheck:
				customer.terms === "COD"
					? { at: created, result: "skipped", limit: 0, receivables: 0, openOrders: 0, orderTotal }
					: creditSnapshot(Math.max(orderTotal * 3, 25 * JUTA), orderTotal, created),
			updatedAt: created,
		};
		stamps.set(id, created);
		orders.push(order);

		const quoteChance = { "Grocery store": 0.12, Minimarket: 0.3, Horeca: 0.55, Wholesaler: 0.45, "Sub-distributor": 0.5 }[customer.segment];
		if (plan.quote || rng.chance(quoteChance)) {
			const quotation = makeQuotation(customer, prevWorkday(day, rng.int(1, 5)), lines, headerDiscountPct, "converted");
			quotation.orderId = id;
			order.quotationId = quotation.id;
		}

		const age = diffDays(TODAY, day);
		if (plan.cancel || (!plan.firstPickDay && age > 6 && rng.chance(0.015))) {
			order.status = "cancelled";
			order.cancelReason = rng.pick(["Customer cancelled: store under renovation", "Duplicate of a phone order", "Customer asked to merge with next week's order"]);
			return order;
		}

		// Fulfilment plan: one delivery, or two when some lines are short at the first pick.
		const firstPick = plan.firstPickDay ?? (rng.chance(0.25) ? day : addWorkdays(day, 1));
		const shipments: { pickDay: string; qty: Map<string, number> }[] = [{ pickDay: firstPick, qty: new Map() }];
		const partial = plan.partial || (lines.length > 3 && rng.chance(0.09));
		const secondQty = new Map<string, number>();
		lines.forEach((line, index) => {
			let first = line.qty;
			if (partial && (index === 1 || index === 3 || (plan.partial && index === 5))) {
				first = line.qty >= 2 ? Math.floor(line.qty * rng.range(0.4, 0.75)) : 0;
				secondQty.set(line.id, line.qty - first);
			}
			if (first > 0) shipments[0]?.qty.set(line.id, first);
		});
		if (secondQty.size) shipments.push({ pickDay: plan.secondPickDay ?? addWorkdays(firstPick, rng.int(3, 8)), qty: secondQty });

		const far = ["Denpasar", "Tasikmalaya", "Tegal", "Kediri", "Cirebon"].includes(customer.city);
		for (const shipment of shipments) {
			const pickedAt = stamp(shipment.pickDay, rng, 8, 10);
			if (pickedAt > NOW) continue;
			const shipDay = addWorkdays(shipment.pickDay, 1);
			const deliveredDay = far || rng.chance(0.12) ? addWorkdays(shipDay, 1) : shipDay;
			const packedAt = stamp(shipment.pickDay, rng, 13, 15);
			const shippedAt = `${shipDay}T07:${rng.pick(["15", "30", "45"])}`;
			const deliveredAt = plan.secondPickDay && shipment.pickDay === plan.secondPickDay ? `${TODAY}T14:30` : stamp(deliveredDay, rng, 10, 16);
			const crew = rng.pick(DRIVERS[customer.warehouseId]);
			const dlines: DeliveryLine[] = [];
			let weight = 0;
			let packages = 0;
			for (const [lineId, qty] of shipment.qty) {
				const line = lines.find((l) => l.id === lineId);
				const product = line ? productById.get(line.productId) : undefined;
				if (!line || !product) continue;
				dlines.push({ lineId, productId: line.productId, uom: line.uom, qty, lots: [] });
				const cases = line.uom === "ctn" ? qty : qty / product.caseQty;
				weight += cases * product.weightKg;
				packages += line.uom === "ctn" ? qty : 0;
			}
			const looseLines = dlines.filter((l) => l.uom === "pcs").length;
			const delivery: Delivery = {
				id: tmpId("DO"),
				number: "",
				orderId: id,
				customerId: customer.id,
				salespersonId: customer.salespersonId,
				warehouseId: customer.warehouseId,
				date: shipment.pickDay,
				status: "picking",
				lines: dlines,
				packages: packages + Math.ceil(looseLines / 3),
				weightKg: Math.round(weight * 10) / 10,
				pickedAt,
			};
			stamps.set(delivery.id, pickedAt);
			deliveries.push(delivery);
			if (packedAt <= NOW) {
				delivery.status = "packed";
				delivery.packedAt = packedAt;
			}
			if (shippedAt <= NOW) {
				delivery.status = "shipped";
				delivery.shippedAt = shippedAt;
				delivery.driver = crew.name;
				delivery.vehicle = crew.vehicle;
				for (const dline of dlines) {
					const line = lines.find((l) => l.id === dline.lineId);
					if (line) line.shipped += dline.qty;
				}
			}
			if (deliveredAt <= NOW && delivery.status === "shipped") {
				delivery.status = "delivered";
				delivery.deliveredAt = deliveredAt;
				const contact = customer.contacts[rng.int(0, customer.contacts.length - 1)] ?? customer.contacts[0];
				const exception = rng.chance(0.04);
				delivery.pod = {
					receivedBy: contact ? `${contact.name} (${contact.role.toLowerCase()})` : "Store staff",
					at: deliveredAt,
					condition: exception ? "exception" : "good",
					note: exception ? "One carton dented on arrival, accepted by the store" : "",
				};
				// Finance posts invoices from proofs of delivery at 16:00; drops after 12:00 wait for the next day's 13:00 run.
				const podDay = deliveredAt.slice(0, 10);
				const late = deliveredAt.slice(11) > "12:00";
				const invoiceAt = `${late ? addWorkdays(podDay, 1) : podDay}T${late ? "13" : "16"}:${rng.pick(["10", "25", "40"])}`;
				if (invoiceAt <= NOW) {
					const amounts = invoiceAmounts(order, [delivery], productById);
					const invoiceDay = invoiceAt.slice(0, 10);
					const invoice: Invoice = {
						id: tmpId("INV"),
						number: "",
						taxNumber: "",
						orderId: id,
						deliveryIds: [delivery.id],
						customerId: customer.id,
						salespersonId: customer.salespersonId,
						date: invoiceDay,
						dueDate: addDays(invoiceDay, TERMS_DAYS[customer.terms]),
						terms: customer.terms,
						...amounts,
						paid: 0,
						credited: 0,
						postedBy: FINANCE,
					};
					stamps.set(invoice.id, invoiceAt);
					invoices.push(invoice);
					delivery.invoiceId = invoice.id;
					for (const iline of invoice.lines) {
						const line = lines.find((l) => l.id === iline.lineId);
						if (line) line.invoiced += iline.qty;
					}
				}
			}
		}
		return order;
	}

	// Regular order flow, generated per customer then processed in date order.
	const events: { day: string; customer: Customer }[] = [];
	for (const customer of customers) {
		const interval = ORDER_INTERVAL[customer.segment];
		let day = addDays(DATA_START, rng.int(0, interval));
		while (day <= TODAY) {
			if (isWorkday(day)) events.push({ day, customer });
			day = addDays(day, Math.max(3, Math.round(interval * rng.range(0.6, 1.4))));
		}
	}
	events.sort((a, b) => a.day.localeCompare(b.day) || a.customer.id.localeCompare(b.customer.id));
	for (const event of events) makeOrder(event.customer, event.day);

	// Quotations that did not become orders.
	const workdays: string[] = [];
	for (let day = DATA_START; day <= TODAY; day = addDays(day, 1)) if (isWorkday(day)) workdays.push(day);
	for (let i = 0; i < 96; i += 1) {
		const customer = rng.pick(customers.filter((c) => c.segment !== "Grocery store"));
		const day = i < 14 ? rng.pick(workdays.slice(-10)) : rng.pick(workdays);
		const validUntil = addDays(day, 14);
		const status: Quotation["status"] = validUntil < TODAY ? (rng.chance(0.55) ? "expired" : "lost") : rng.chance(0.72) ? "sent" : "draft";
		makeQuotation(customer, day, buildLines(customer, 0.9), customer.group === "wholesale" && rng.chance(0.3) ? 2 : 0, status);
	}

	/* ---------- showcase documents ---------- */
	const pickCustomer = (predicate: (c: Customer) => boolean, skip = 0): Customer => {
		const found = customers.filter(predicate)[skip];
		if (!found) throw new Error("No customer matches the showcase predicate");
		return found;
	};
	// An order taken from a quotation, shipped in two drops: the first invoiced and part paid, the backorder on the road today.
	const flowCustomer = pickCustomer((c) => c.segment === "Wholesaler" && c.territoryId === "JBD" && c.terms === "NET30");
	behaviour.set(flowCustomer.id, "slow");
	const flowDay = prevWorkday(TODAY, 12);
	const flowOrder = makeOrder(flowCustomer, flowDay, { quote: true, partial: true, firstPickDay: addWorkdays(flowDay, 1), secondPickDay: prevWorkday(TODAY, 1) }, 1.1);
	flowOrder.poNumber = `PO/GRS/${TODAY.slice(2, 4)}${flowDay.slice(5, 7)}/0187`;
	flowOrder.notes = "Deliver through the rear loading bay; unloading between 07:00 and 15:00.";
	const flowInvoice = invoices.find((invoice) => invoice.orderId === flowOrder.id);
	const flowSecond = deliveries.filter((delivery) => delivery.orderId === flowOrder.id)[1];
	if (!flowInvoice || !flowSecond) throw new Error("Showcase order did not produce an invoice and a second delivery");

	// A draft quotation open in the editor.
	const quoteCustomer = pickCustomer((c) => c.segment === "Horeca" && c.territoryId === "JBD");
	const draftLines = buildLines(quoteCustomer, 1.2).slice(0, 7);
	if (draftLines[2]) draftLines[2].discountPct = 5;
	const draftQuote = makeQuotation(quoteCustomer, TODAY, draftLines, 0, "draft");
	draftQuote.notes = "Year-end banquet season stock for the hotel's three outlets. Prices follow the horeca price list.";

	/* ---------- returns and credit notes (before payments, so payments settle the net balance) ---------- */
	const returnable = invoices.filter((invoice) => invoice.date <= addDays(TODAY, -4) && invoice.id !== flowInvoice.id);
	const returnSet = rng.sample(returnable, 38);
	for (const invoice of returnSet) {
		const order = orders.find((o) => o.id === invoice.orderId);
		const customer = customerById.get(invoice.customerId);
		if (!order || !customer) continue;
		const day = addWorkdays(invoice.date, rng.int(1, 6));
		if (day > TODAY) continue;
		const reason = rng.pick(RETURN_REASONS);
		const damaged = reason === "Damaged in transit" || reason === "Leaking or broken seal";
		const lines = rng.sample(invoice.lines, rng.int(1, Math.min(2, invoice.lines.length))).map((line) => {
			const qty = Math.max(1, Math.min(line.qty, rng.int(1, line.uom === "ctn" ? 2 : 6)));
			return { lineId: line.lineId, productId: line.productId, uom: line.uom, qty, unitNet: Math.round(line.net / line.qty), condition: damaged ? ("damaged" as const) : ("resell" as const) };
		});
		const dpp = lines.reduce((sum, line) => sum + line.qty * line.unitNet, 0);
		const ppn = Math.round(dpp * PPN_RATE);
		const doc: ReturnDoc = {
			id: tmpId("RT"),
			number: "",
			invoiceId: invoice.id,
			orderId: order.id,
			customerId: customer.id,
			salespersonId: customer.salespersonId,
			warehouseId: order.warehouseId,
			date: day,
			reason,
			status: "requested",
			lines,
			dpp,
			ppn,
			total: dpp + ppn,
			notes: damaged ? "Photos from the driver attached to the delivery record." : "",
		};
		stamps.set(doc.id, stamp(day, rng, 9, 15));
		returns.push(doc);
		if (rng.chance(0.08) && diffDays(TODAY, day) > 3) {
			doc.status = "rejected";
			doc.notes = "Rejected: outside the 7 day return window for this item.";
			continue;
		}
		const approvedDay = addWorkdays(day, 1);
		const receivedDay = addWorkdays(day, 3);
		const creditDay = addWorkdays(day, 5);
		if (approvedDay <= TODAY) doc.status = "approved";
		if (receivedDay <= TODAY) {
			doc.status = "received";
			doc.receivedAt = `${receivedDay}T10:30`;
		}
		if (creditDay < TODAY) {
			doc.status = "credited";
			doc.creditNote = { number: tmpId("CN"), date: creditDay, amount: doc.total, invoiceId: invoice.id };
			stamps.set(doc.creditNote.number, `${creditDay}T16:00`);
			invoice.credited += doc.total;
			for (const line of lines) {
				const orderLine = order.lines.find((l) => l.id === line.lineId);
				if (orderLine) orderLine.returned += line.qty;
			}
		}
	}
	const creditDayByInvoice = new Map(returns.filter((r) => r.creditNote).map((r) => [r.invoiceId, r.creditNote?.date ?? TODAY]));

	/* ---------- payments ---------- */
	const paymentGroups = new Map<string, { customer: Customer; day: string; allocations: Allocation[] }>();
	const addPayment = (customer: Customer, day: string, invoiceId: string, amount: number) => {
		if (day > TODAY || amount <= 0) return;
		const key = `${customer.id}|${day}`;
		const group = paymentGroups.get(key) ?? { customer, day, allocations: [] };
		group.allocations.push({ invoiceId, amount });
		paymentGroups.set(key, group);
	};
	for (const invoice of invoices) {
		const customer = customerById.get(invoice.customerId);
		if (!customer) continue;
		const style = behaviour.get(customer.id) ?? "prompt";
		const cod = customer.terms === "COD";
		let day: string | null;
		if (style === "bad" && rng.chance(0.7)) day = null;
		else {
			const offset = {
				prompt: cod ? rng.int(0, 1) : rng.int(-5, 2),
				slow: cod ? rng.int(2, 10) : rng.int(3, 28),
				late: cod ? rng.int(10, 40) : rng.int(25, 70),
				bad: rng.int(45, 100),
			}[style];
			day = addDays(invoice.dueDate, offset);
			if (day < invoice.date) day = invoice.date;
			if (!cod && (customer.segment === "Wholesaler" || customer.segment === "Sub-distributor")) {
				while (dayOfWeek(day) !== 5) day = addDays(day, 1);
			}
			if (!isWorkday(day)) day = addDays(day, 1);
			const creditDay = creditDayByInvoice.get(invoice.id);
			if (creditDay && day <= creditDay) day = addWorkdays(creditDay, 1);
		}
		if (invoice.id === flowInvoice.id) day = null;
		if (!day) continue;
		const due = invoice.total - invoice.credited;
		if (rng.chance(0.07)) {
			const first = Math.round((due * rng.range(0.4, 0.7)) / 1000) * 1000;
			addPayment(customer, day, invoice.id, first);
			if (style !== "bad") addPayment(customer, addWorkdays(day, rng.int(8, 25)), invoice.id, due - first);
		} else addPayment(customer, day, invoice.id, due);
	}
	// The showcase invoice has a part payment on account three working days ago.
	addPayment(flowCustomer, prevWorkday(TODAY, 3), flowInvoice.id, Math.round((flowInvoice.total * 0.5) / 1_000_000) * 1_000_000);

	const invoiceById = new Map(invoices.map((invoice) => [invoice.id, invoice]));
	const payments: Payment[] = [];
	for (const group of [...paymentGroups.values()].sort((a, b) => a.day.localeCompare(b.day) || a.customer.id.localeCompare(b.customer.id))) {
		const preference = payPreference.get(group.customer.id) ?? { method: "Bank transfer" as const, bank: "BCA" };
		const amount = group.allocations.reduce((sum, a) => sum + a.amount, 0);
		const yymmdd = `${group.day.slice(2, 4)}${group.day.slice(5, 7)}${group.day.slice(8, 10)}`;
		const payment: Payment = {
			id: tmpId("PAY"),
			number: "",
			customerId: group.customer.id,
			salespersonId: group.customer.salespersonId,
			date: group.day,
			method: preference.method,
			bank: preference.bank,
			reference: preference.method === "Virtual account" ? `VA 8808 ${String(rng.int(1000, 9999))} ${String(rng.int(1000, 9999))}` : `TRF/${preference.bank}/${yymmdd}/${rng.int(1000, 9999)}`,
			amount,
			allocations: group.allocations,
			unallocated: 0,
			recordedBy: FINANCE,
			note: "",
		};
		stamps.set(payment.id, stamp(group.day, rng, 10, 16));
		payments.push(payment);
		for (const allocation of group.allocations) {
			const invoice = invoiceById.get(allocation.invoiceId);
			if (invoice) invoice.paid += allocation.amount;
		}
	}

	/* ---------- stock, reservations and lots ---------- */
	const weeks = diffDays(TODAY, DATA_START) / 7;
	const shippedPieces = new Map<string, number>();
	for (const delivery of deliveries) {
		if (!delivery.shippedAt) continue;
		for (const line of delivery.lines) {
			const product = productById.get(line.productId);
			const key = `${line.productId}@${delivery.warehouseId}`;
			shippedPieces.set(key, (shippedPieces.get(key) ?? 0) + line.qty * uomFactor(product, line.uom));
		}
	}
	const stockById = new Map<string, StockRow>();
	const warehouseIds: WarehouseId[] = ["CKR", "SDA"];
	for (const product of products) {
		let weeklyMax = 0;
		for (const warehouseId of warehouseIds) {
			const weekly = (shippedPieces.get(`${product.id}@${warehouseId}`) ?? 0) / weeks;
			weeklyMax = Math.max(weeklyMax, weekly);
			const cover = rng.range(3.4, 7.2);
			const cases = Math.max(warehouseId === "SDA" ? 2 : 4, Math.round((weekly * cover) / product.caseQty));
			const id = `${product.id}@${warehouseId}`;
			stockById.set(id, { id, productId: product.id, warehouseId, onHand: cases * product.caseQty, reserved: 0 });
		}
		product.reorderPoint = Math.max(2, Math.ceil((weeklyMax * 1.4) / product.caseQty)) * product.caseQty;
	}
	// A handful of items run low so reorder suggestions and transfers have something to say.
	for (const row of rng.sample([...stockById.values()], 14)) {
		const product = productById.get(row.productId);
		if (product) row.onHand = Math.floor((product.reorderPoint * rng.range(0.2, 0.7)) / product.caseQty) * product.caseQty;
	}

	const openOrders = orders.filter((o) => o.status === "confirmed").sort((a, b) => a.date.localeCompare(b.date));
	// Some open lines meet an empty shelf, producing backorders.
	const shortKeys = new Set<string>();
	const ordersWithDelivery = new Set(deliveries.map((d) => d.orderId));
	for (const order of rng.sample(openOrders.filter((o) => !ordersWithDelivery.has(o.id)), 2)) {
		const line = order.lines.find((l) => l.shipped === 0 && l.uom === "ctn");
		if (line) shortKeys.add(`${line.productId}@${order.warehouseId}`);
	}
	for (const key of shortKeys) {
		const row = stockById.get(key);
		if (row) row.onHand = 0;
	}

	// Pending (not yet shipped) deliveries must be covered first; then open quantities are reserved in order date order.
	const pendingByLine = new Map<string, number>();
	for (const delivery of deliveries) {
		if (delivery.shippedAt) continue;
		for (const line of delivery.lines) pendingByLine.set(`${delivery.orderId}|${line.lineId}`, (pendingByLine.get(`${delivery.orderId}|${line.lineId}`) ?? 0) + line.qty);
	}
	for (const order of openOrders) {
		for (const line of order.lines) {
			const pending = pendingByLine.get(`${order.id}|${line.id}`) ?? 0;
			if (!pending) continue;
			const product = productById.get(line.productId);
			const row = stockById.get(`${line.productId}@${order.warehouseId}`);
			if (!product || !row) continue;
			const pieces = pending * uomFactor(product, line.uom);
			if (row.onHand - row.reserved < pieces) row.onHand = row.reserved + Math.ceil(pieces / product.caseQty) * product.caseQty;
			row.reserved += pieces;
			line.reserved = pending;
		}
	}
	for (const order of openOrders) {
		for (const line of order.lines) {
			const open = line.qty - line.shipped - line.reserved;
			if (open <= 0) continue;
			const product = productById.get(line.productId);
			const row = stockById.get(`${line.productId}@${order.warehouseId}`);
			if (!product || !row) continue;
			const factor = uomFactor(product, line.uom);
			const take = Math.max(0, Math.min(open, Math.floor((row.onHand - row.reserved) / factor)));
			line.reserved += take;
			row.reserved += take * factor;
		}
	}

	const lots: Lot[] = [];
	const letters = ["A", "B", "C"];
	for (const row of stockById.values()) {
		const product = productById.get(row.productId);
		if (!product || row.onHand <= 0) continue;
		const lotCount = row.onHand >= product.caseQty * 6 ? rng.int(1, 3) : 1;
		let left = row.onHand;
		for (let i = 0; i < lotCount; i += 1) {
			const qty = i === lotCount - 1 ? left : Math.floor((left * rng.range(0.25, 0.55)) / product.caseQty) * product.caseQty;
			if (qty <= 0) continue;
			left -= qty;
			const received = addDays(TODAY, -rng.int(4 + i * 12, 20 + i * 25));
			const produced = addDays(received, -rng.int(10, 40));
			// A few short-dated lots make expiry visible in the warehouse view.
			const expiry = rng.chance(0.03) ? addDays(TODAY, rng.int(20, 55)) : addDays(produced, product.shelfLifeDays);
			lots.push({
				id: `${row.id}#${i + 1}`,
				productId: row.productId,
				warehouseId: row.warehouseId,
				lot: `L${produced.slice(2, 4)}${produced.slice(5, 7)}${produced.slice(8, 10)}${letters[i] ?? "A"}`,
				expiry,
				qty,
				receivedAt: received,
			});
		}
	}

	// Lots on deliveries: shipped ones get historical codes; pending ones get a FEFO pick plan from current lots.
	const planned = new Map<string, number>();
	for (const delivery of deliveries) {
		for (const line of delivery.lines) {
			const product = productById.get(line.productId);
			if (!product) continue;
			const pieces = line.qty * uomFactor(product, line.uom);
			if (delivery.shippedAt) {
				const produced = addDays(delivery.date, -rng.int(15, 70));
				line.lots = [{ lot: `L${produced.slice(2, 4)}${produced.slice(5, 7)}${produced.slice(8, 10)}${rng.pick(letters)}`, expiry: addDays(produced, product.shelfLifeDays), qty: pieces }];
			} else {
				const pool = lots
					.filter((lot) => lot.productId === line.productId && lot.warehouseId === delivery.warehouseId)
					.map((lot) => ({ ...lot, qty: lot.qty - (planned.get(lot.id) ?? 0) }));
				line.lots = fefoPick(pool, pieces);
				for (const pick of line.lots) {
					const lot = pool.find((candidate) => candidate.lot === pick.lot);
					if (lot) planned.set(lot.id, (planned.get(lot.id) ?? 0) + pick.qty);
				}
			}
		}
	}

	/* ---------- transfers ---------- */
	const transfers: Transfer[] = [];
	for (let i = 0; i < 11; i += 1) {
		const inTransit = i === 10;
		const day = inTransit ? prevWorkday(TODAY, 1) : rng.pick(workdays.slice(0, -6));
		const from: WarehouseId = rng.chance(0.75) ? "CKR" : "SDA";
		const to: WarehouseId = from === "CKR" ? "SDA" : "CKR";
		const items = rng.sample(products, rng.int(3, 7)).map((product) => {
			const qty = rng.int(5, 30) * product.caseQty;
			const produced = addDays(day, -rng.int(10, 45));
			return { productId: product.id, qty, lots: [{ lot: `L${produced.slice(2, 4)}${produced.slice(5, 7)}${produced.slice(8, 10)}A`, expiry: addDays(produced, product.shelfLifeDays), qty }] };
		});
		const transfer: Transfer = {
			id: tmpId("TR"),
			number: "",
			from,
			to,
			date: day,
			status: inTransit ? "in_transit" : "received",
			lines: items,
			note: rng.pick(["Rebalancing year-end beverage stock", "Cover for East Java promo demand", "Move slow stock closer to demand", "Top up before Nataru peak"]),
		};
		if (!inTransit) transfer.receivedAt = `${addWorkdays(day, 2)}T13:00`;
		stamps.set(transfer.id, stamp(day, rng, 8, 11));
		transfers.push(transfer);
	}

	/* ---------- order statuses ---------- */
	const deliveriesByOrder = new Map<string, Delivery[]>();
	for (const delivery of deliveries) deliveriesByOrder.set(delivery.orderId, [...(deliveriesByOrder.get(delivery.orderId) ?? []), delivery]);
	for (const order of orders) {
		if (order.status === "cancelled") continue;
		const list = deliveriesByOrder.get(order.id) ?? [];
		const allShipped = order.lines.every((line) => line.shipped >= line.qty);
		const allInvoiced = order.lines.every((line) => line.invoiced >= line.qty);
		if (allInvoiced) order.status = "invoiced";
		else if (allShipped && list.every((d) => d.status === "delivered")) order.status = "delivered";
		else if (list.length) order.status = "in_fulfilment";
		else order.status = "confirmed";
		const last = list.map((d) => d.deliveredAt ?? d.shippedAt ?? d.pickedAt ?? "").sort().pop();
		if (last) order.updatedAt = last;
	}

	/* ---------- credit limits ---------- */
	const receivables = new Map<string, number>();
	for (const invoice of invoices) receivables.set(invoice.customerId, (receivables.get(invoice.customerId) ?? 0) + outstanding(invoice));
	const openValue = new Map<string, number>();
	const avgOrder = new Map<string, { sum: number; n: number }>();
	for (const order of orders) {
		if (["confirmed", "in_fulfilment", "delivered"].includes(order.status)) openValue.set(order.customerId, (openValue.get(order.customerId) ?? 0) + uninvoicedValue(order));
		const stats = avgOrder.get(order.customerId) ?? { sum: 0, n: 0 };
		stats.sum += totals(order.lines, order.headerDiscountPct).total;
		stats.n += 1;
		avgOrder.set(order.customerId, stats);
	}
	const fiveJuta = 5 * JUTA;
	for (const customer of customers) {
		if (customer.terms === "COD") continue;
		const exposure = (receivables.get(customer.id) ?? 0) + (openValue.get(customer.id) ?? 0);
		const stats = avgOrder.get(customer.id);
		const typical = stats && stats.n ? stats.sum / stats.n : 10 * JUTA;
		customer.creditLimit = Math.ceil(Math.max(exposure * rng.range(1.35, 2.1), typical * 2.6, 15 * JUTA) / fiveJuta) * fiveJuta;
	}
	// Two customers run close to their limit.
	for (const customer of rng.sample(customers.filter((c) => c.terms !== "COD" && behaviour.get(c.id) === "slow" && c.id !== flowCustomer.id), 2)) {
		const exposure = (receivables.get(customer.id) ?? 0) + (openValue.get(customer.id) ?? 0);
		if (exposure > 0) customer.creditLimit = Math.ceil(exposure / rng.range(0.86, 0.94) / fiveJuta) * fiveJuta;
	}

	/* ---------- orders waiting for a decision today ---------- */
	const yesterday = prevWorkday(TODAY, 1);
	const holdCustomers = customers
		.filter((c) => c.terms !== "COD" && (behaviour.get(c.id) === "late" || behaviour.get(c.id) === "bad") && (receivables.get(c.id) ?? 0) > 0)
		.sort((a, b) => (receivables.get(b.id) ?? 0) - (receivables.get(a.id) ?? 0))
		.slice(0, 3);
	const heldOrders: SalesOrder[] = [];
	holdCustomers.forEach((customer, index) => {
		const ar = receivables.get(customer.id) ?? 0;
		const open = openValue.get(customer.id) ?? 0;
		const exposure = ar + open;
		customer.creditLimit = Math.max(fiveJuta * 2, Math.floor((exposure * rng.range(1.0, 1.06)) / fiveJuta) * fiveJuta);
		const day = index === 0 ? TODAY : yesterday;
		const order = makeOrder(customer, day, {});
		order.lines.forEach((line) => {
			line.discountPct = Math.min(line.discountPct, 5);
		});
		order.approvals = [];
		const orderTotal = totals(order.lines, order.headerDiscountPct).total;
		const at = index === 0 ? `${TODAY}T09:20` : `${yesterday}T15:40`;
		const over = exposure + orderTotal - customer.creditLimit;
		order.status = "credit_hold";
		order.creditCheck = { at, result: "hold", limit: customer.creditLimit, receivables: ar, openOrders: open, orderTotal };
		order.approvals.push({ id: "A1", kind: "credit", status: "pending", reason: `Exposure after this order is over the credit limit by ${Math.round(over).toLocaleString("id-ID")} rupiah`, requestedAt: at });
		order.updatedAt = at;
		stamps.set(order.id, at);
		heldOrders.push(order);
		// Held orders stop before the warehouse: remove anything makeOrder planned.
		for (let i = deliveries.length - 1; i >= 0; i -= 1) if (deliveries[i]?.orderId === order.id) deliveries.splice(i, 1);
		for (let i = invoices.length - 1; i >= 0; i -= 1) if (invoices[i]?.orderId === order.id) invoices.splice(i, 1);
		order.lines.forEach((line) => {
			line.shipped = 0;
			line.invoiced = 0;
			line.reserved = 0;
		});
	});
	const holdOrder = heldOrders[0];
	if (!holdOrder) throw new Error("No credit hold showcase order");

	const discountCustomers = customers.filter((c) => c.segment !== "Grocery store" && !holdCustomers.includes(c) && c.id !== flowCustomer.id && c.id !== quoteCustomer.id);
	for (let i = 0; i < 3; i += 1) {
		const customer = discountCustomers[i * 17 + 5] ?? discountCustomers[i];
		if (!customer) continue;
		const day = i === 0 ? TODAY : yesterday;
		const order = makeOrder(customer, day, {});
		for (let j = deliveries.length - 1; j >= 0; j -= 1) if (deliveries[j]?.orderId === order.id) deliveries.splice(j, 1);
		for (let j = invoices.length - 1; j >= 0; j -= 1) if (invoices[j]?.orderId === order.id) invoices.splice(j, 1);
		order.lines.forEach((line, index) => {
			line.shipped = 0;
			line.invoiced = 0;
			line.reserved = 0;
			if (index < 2) line.discountPct = [12, 15, 12.5][i] ?? 12;
		});
		const at = i === 0 ? `${TODAY}T08:50` : `${yesterday}T14:15`;
		order.status = "pending_approval";
		order.approvals = [{ id: "A1", kind: "discount", status: "pending", reason: `Line discount of ${order.lines[0]?.discountPct ?? 12}% is above the 10% limit`, requestedAt: at }];
		order.notes = ["Year-end display program: two lines at program price, agreed with the customer's buyer.", "Matching a competitor offer on the soft drink range for December.", "Clearance price for short-dated lots, customer takes the full lot."][i] ?? "";
		const orderTotal = totals(order.lines, order.headerDiscountPct).total;
		order.creditCheck =
			customer.terms === "COD"
				? { at, result: "skipped", limit: 0, receivables: 0, openOrders: 0, orderTotal }
				: { at, result: "pass", limit: customer.creditLimit, receivables: receivables.get(customer.id) ?? 0, openOrders: openValue.get(customer.id) ?? 0, orderTotal };
		if (customer.terms !== "COD" && (receivables.get(customer.id) ?? 0) + (openValue.get(customer.id) ?? 0) + orderTotal > customer.creditLimit) {
			customer.creditLimit = Math.ceil(((receivables.get(customer.id) ?? 0) + (openValue.get(customer.id) ?? 0) + orderTotal) * 1.3 / fiveJuta) * fiveJuta;
			order.creditCheck.limit = customer.creditLimit;
		}
		order.updatedAt = at;
		stamps.set(order.id, at);
	}

	// Historical credit snapshots use the customer's real limit.
	for (const order of orders) {
		const customer = customerById.get(order.customerId);
		if (!customer || order.creditCheck.result !== "pass" || order.status === "pending_approval") continue;
		const limit = customer.creditLimit;
		const headroom = Math.max(0, limit - order.creditCheck.orderTotal);
		order.creditCheck.limit = limit;
		order.creditCheck.receivables = Math.round(headroom * rng.range(0.25, 0.6));
		order.creditCheck.openOrders = Math.round(headroom * rng.range(0.03, 0.15));
	}

	/* ---------- numbering ---------- */
	const settings: Settings = {
		id: "app",
		company: { name: COMPANY.name, npwp: COMPANY.npwp, address: COMPANY.address, phone: COMPANY.phone, email: COMPANY.email, bank: COMPANY.bank },
		ppnRate: PPN_RATE,
		counters: {},
		prefixes: { ...DEFAULT_PREFIXES },
		approval: { discountPct: 10, creditApprovers: ["director", "finance"], discountApprovers: ["director"] },
		commission: { floorPct: 80, baseRate: 1.5, acceleratedRate: 2.5 },
	};
	const idMap = new Map<string, string>();
	function number<T extends { id: string; number: string; date: string }>(series: Series, docs: T[], keepId = true): void {
		docs.sort((a, b) => (stamps.get(a.id) ?? a.date).localeCompare(stamps.get(b.id) ?? b.date));
		for (const doc of docs) {
			const key = `${series}-${doc.date.slice(2, 4)}${doc.date.slice(5, 7)}`;
			const seq = (settings.counters[key] ?? 0) + 1;
			settings.counters[key] = seq;
			doc.number = docNumber(series, settings.prefixes[series], doc.date, seq);
			if (keepId) {
				idMap.set(doc.id, doc.number);
				doc.id = doc.number;
			}
		}
	}
	number("QT", quotations);
	number("SO", orders);
	number("DO", deliveries);
	number("INV", invoices);
	number("PAY", payments);
	number("RT", returns);
	number("TR", transfers);
	for (const invoice of invoices) {
		const key = `TAX-${invoice.date.slice(2, 4)}`;
		const seq = (settings.counters[key] ?? 410) + 1;
		settings.counters[key] = seq;
		invoice.taxNumber = docNumber("TAX", settings.prefixes.TAX, invoice.date, seq);
	}
	const creditNotes = returns.filter((r) => r.creditNote).sort((a, b) => (a.creditNote?.date ?? "").localeCompare(b.creditNote?.date ?? ""));
	for (const doc of creditNotes) {
		if (!doc.creditNote) continue;
		const key = `CN-${doc.creditNote.date.slice(2, 4)}${doc.creditNote.date.slice(5, 7)}`;
		const seq = (settings.counters[key] ?? 0) + 1;
		settings.counters[key] = seq;
		doc.creditNote.number = docNumber("CN", settings.prefixes.CN, doc.creditNote.date, seq);
	}
	const map = (id: string | undefined) => (id ? (idMap.get(id) ?? id) : id);
	for (const q of quotations) q.orderId = map(q.orderId);
	for (const o of orders) o.quotationId = map(o.quotationId);
	for (const d of deliveries) {
		d.orderId = map(d.orderId) ?? d.orderId;
		d.invoiceId = map(d.invoiceId);
	}
	for (const inv of invoices) {
		inv.orderId = map(inv.orderId) ?? inv.orderId;
		inv.deliveryIds = inv.deliveryIds.map((id) => map(id) ?? id);
	}
	for (const p of payments) for (const a of p.allocations) a.invoiceId = map(a.invoiceId) ?? a.invoiceId;
	for (const r of returns) {
		r.invoiceId = map(r.invoiceId) ?? r.invoiceId;
		r.orderId = map(r.orderId) ?? r.orderId;
		if (r.creditNote) r.creditNote.invoiceId = map(r.creditNote.invoiceId) ?? r.creditNote.invoiceId;
	}

	/* ---------- targets ---------- */
	const revenue = new Map<string, number>();
	for (const invoice of invoices) {
		const key = `${invoice.salespersonId}:${monthKey(invoice.date)}`;
		revenue.set(key, (revenue.get(key) ?? 0) + invoice.dpp);
	}
	const targets: Target[] = [];
	const months = ["2026-08", "2026-09", "2026-10", "2026-11", "2026-12"];
	for (const sp of SALESPEOPLE) {
		const history = months.slice(1, 4).map((m) => revenue.get(`${sp.id}:${m}`) ?? 0);
		const average = history.reduce((sum, v) => sum + v, 0) / history.length;
		for (const month of months) {
			const actual = revenue.get(`${sp.id}:${month}`) ?? 0;
			const base = month === "2026-12" ? average * rng.range(1.02, 1.16) : month === "2026-08" ? actual * rng.range(0.92, 1.12) : actual * rng.range(0.86, 1.14);
			targets.push({ id: `${sp.id}:${month}`, salespersonId: sp.id, month, amount: Math.max(25 * JUTA, Math.round(base / (25 * JUTA)) * 25 * JUTA) });
		}
	}

	const stock = [...stockById.values()];
	return {
		products,
		stock,
		lots,
		customers,
		quotations,
		orders,
		deliveries,
		invoices,
		payments,
		returns,
		transfers,
		targets,
		settings,
		showcase: {
			orderId: flowOrder.id,
			holdOrderId: holdOrder.id,
			quotationId: draftQuote.id,
			deliveryId: flowSecond.id,
			invoiceId: flowInvoice.id,
		},
	};
}

