import { addDays, fmtDayTime, rp, slugify, startOfDay } from "../lib/format";
import { createRng, type Rng } from "../lib/prng";
import { COURIER_MAP, insuranceFee, makeResi, ORIGIN, quotes, shippingCost, zoneOf } from "../lib/shipping";
import { PAYMENT_MAP } from "../lib/payment";
import { BANNERS, CATEGORIES, CITY_WEIGHTS, CONDITION_LABEL, BRAND_NAME, FIRST_NAMES, LAST_NAMES, PRODUCT_SEEDS, RAILS, SERIES, STREETS, TYPE_COPY, TYPE_IMAGE } from "./catalog";
import {
	type Address,
	type AdminUser,
	type Banner,
	type CartLine,
	type CourierId,
	type Customer,
	db,
	DEMO_CUSTOMER_ID,
	type Notice,
	type Order,
	type OrderEvent,
	type OrderItem,
	type PaymentMethod,
	type Product,
} from "./schema";

export const SEED_VERSION = 1;
const HISTORY_DAYS = 100;
const HOUR = 3_600_000;
const MINUTE = 60_000;

/** "iR 5000/5050/6000/6570": the first model in full, the rest without the shared prefix. */
export function modelsJoined(models: string[]): string {
	const [first, ...rest] = models;
	if (!first) return "";
	const prefix = first.replace(/[\w-]+$/, "");
	return [first, ...rest.map((model) => (prefix && model.startsWith(prefix) ? model.slice(prefix.length) : model))].join("/");
}

/** "iR 5000 · 5050 · 6000 · 6570" for the compatibility line on product pages. */
export function modelsDotted(models: string[]): string {
	return modelsJoined(models).split("/").join(" · ");
}

export function buildProducts(now: number, rng: Rng): Product[] {
	return PRODUCT_SEEDS.map((seed, index) => {
		const first = seed.variants[0];
		if (!first) throw new Error(`${seed.name} has no variant`);
		const compat = seed.series.flatMap((key) => SERIES[key]?.models ?? []);
		const copy = TYPE_COPY[seed.type];
		const brand = BRAND_NAME[seed.brand];
		return {
			id: slugify(seed.name),
			sku: `HL-${seed.sku}`,
			name: seed.name,
			brand: seed.brand,
			category: seed.category,
			type: seed.type,
			image: TYPE_IMAGE[seed.type] ?? "drum",
			condition: first.condition,
			price: first.price,
			compareAt: first.compareAt,
			stock: first.stock,
			variants: seed.variants,
			compat,
			series: seed.series.map((key) => SERIES[key]?.label ?? key),
			weightKg: seed.weightKg,
			dims: seed.dims,
			description: copy ? copy.text(CONDITION_LABEL[first.condition].toLowerCase(), brand, modelsJoined(compat)) : seed.name,
			life: copy?.life,
			warrantyDays: seed.category === "mesin" ? 90 : 7,
			visible: seed.visible ?? true,
			featured: seed.featured ?? false,
			sold: seed.sold,
			rating: Math.round((4.5 + rng.next() * 0.5) * 10) / 10,
			reviews: Math.max(3, Math.round(seed.sold * (0.25 + rng.next() * 0.2))),
			// Catalogue order doubles as arrival order, so "Terbaru" lists the core parts first.
			createdAt: addDays(startOfDay(now), -2 - index * 2) + rng.int(8, 18) * HOUR,
			source: "seed",
		};
	});
}

function pad(value: number, size = 2): string {
	return String(value).padStart(size, "0");
}

/** HLM-yymmdd-nnnn */
export function orderCode(at: number, seq: number): string {
	const d = new Date(at);
	return `HLM-${pad(d.getFullYear() % 100)}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(seq, 4)}`;
}

/** Banner schedules move with the calendar so the demo always has a current, a scheduled and an ended banner. */
function datedBanners(now: number): Banner[] {
	const d = new Date(now);
	const iso = (y: number, m: number, day: number) => {
		const date = new Date(y, m, day);
		return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
	};
	const y = d.getFullYear();
	const m = d.getMonth();
	const ranges: Record<string, [string, string]> = {
		"bn-fuser": [iso(y, m, 1), iso(y, m + 1, 0)],
		"bn-drum": [iso(y, m, 1), iso(y, m, 15) < iso(y, m, d.getDate()) ? iso(y, m + 1, 0) : iso(y, m, 15)],
		"bn-canon": [iso(y, m + 1, 1), iso(y, m + 2, 0)],
		"bn-mesin": [iso(y, m - 1, 1), iso(y, m, 0)],
	};
	return BANNERS.map((banner) => {
		const range = ranges[banner.id];
		return range ? { ...banner, start: range[0], end: range[1] } : banner;
	});
}

interface DraftOrder {
	createdAt: number;
	customer: Customer;
	city: string;
	items: OrderItem[];
	courier: CourierId;
	payment: PaymentMethod;
	insurance: boolean;
	channel: Order["channel"];
}

function itemFrom(product: Product, variantIndex: number, qty: number): OrderItem {
	const variant = product.variants[variantIndex] ?? product.variants[0];
	if (!variant) throw new Error("variant missing");
	return {
		productId: product.id,
		name: product.name,
		variant: variant.name,
		image: product.image,
		brand: product.brand,
		condition: variant.condition,
		qty,
		price: variant.price,
		weightKg: product.weightKg,
	};
}

function addressOf(customer: Customer, city: string): Order["address"] {
	const street = STREETS[city]?.[0];
	return {
		label: "Rumah",
		recipient: customer.name,
		phone: customer.phone,
		line: customer.address,
		district: street?.district ?? "",
		city,
		province: street?.province ?? "",
		postal: street?.postal ?? "",
	};
}

function finalise(draft: DraftOrder, id: string): Order {
	const subtotal = draft.items.reduce((sum, item) => sum + item.price * item.qty, 0);
	const weight = draft.items.reduce((sum, item) => sum + item.weightKg * item.qty, 0);
	const shipping = shippingCost(draft.courier, draft.city, weight) ?? 0;
	const insurance = draft.insurance ? insuranceFee(subtotal) : 0;
	const windowMin = PAYMENT_MAP.get(draft.payment)?.windowMin ?? 15;
	return {
		id,
		createdAt: draft.createdAt,
		customerId: draft.customer.id,
		customerName: draft.customer.name,
		customerPhone: draft.customer.phone,
		customerEmail: draft.customer.email,
		address: addressOf(draft.customer, draft.city),
		items: draft.items,
		subtotal,
		shipping,
		insurance,
		total: subtotal + shipping + insurance,
		courier: draft.courier,
		payment: draft.payment,
		expiresAt: draft.createdAt + windowMin * MINUTE,
		status: "unpaid",
		channel: draft.channel,
		events: [
			{ at: draft.createdAt, text: `Menunggu pembayaran ${PAYMENT_MAP.get(draft.payment)?.label ?? ""}`.trim(), by: "sistem", kind: "payment" },
			{ at: draft.createdAt, text: "Pesanan dibuat", by: draft.channel === "ios" ? "aplikasi iOS" : draft.channel === "android" ? "aplikasi Android" : "web", kind: "status" },
		],
	};
}

const TX_PREFIX: Record<string, string> = { qris: "Q", gopay: "G", shopeepay: "S", dana: "D", ovo: "O", card: "C" };

/** Marks an order paid at `at` with a gateway-style transaction id and the settlement log entry. */
export function markPaid(order: Order, at: number): void {
	order.paidAt = at;
	order.status = "processing";
	const d = new Date(at);
	order.transactionId = `${TX_PREFIX[order.payment] ?? "V"}${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}${pad(d.getHours())}${pad(d.getMinutes())}${order.id.slice(-4)}`;
	order.events.unshift({ at, text: `Pembayaran diterima (${PAYMENT_MAP.get(order.payment)?.label ?? "gateway"})`, by: "sistem", kind: "payment" });
}

/** Tracking scans between pickup and delivery, written the way courier apps phrase them. */
export function trackingEvents(order: Order, pickedUp: number, deliveredBy: number, now: number): OrderEvent[] {
	const city = order.address.city;
	const local = zoneOf(city) === "jakarta";
	const span = Math.max(deliveredBy - pickedUp, 10 * HOUR);
	const steps: { offset: number; text: string; place: string }[] = [
		{ offset: 0, text: "Paket dijemput kurir", place: ORIGIN.name },
		{ offset: 0.25, text: "Paket dalam perjalanan", place: local ? "Gateway Jakarta" : "Hub Jakarta Selatan" },
		...(local ? [] : [{ offset: 0.55, text: "Paket transit di hub kota tujuan", place: `Hub ${city}` }]),
		{ offset: 0.8, text: "Paket tiba di gudang tujuan", place: `DC ${order.address.district || city}` },
		{ offset: 0.93, text: "Paket sedang diantar kurir ke alamatmu", place: city },
	];
	return steps
		.map((step) => ({ at: Math.round(pickedUp + span * step.offset), text: step.text, by: COURIER_MAP.get(order.courier)?.name ?? "kurir", place: step.place, kind: "tracking" as const }))
		.filter((event) => event.at <= now);
}

function shipOrder(order: Order, processedAt: number, pickedUp: number, now: number, seq: number): void {
	order.events.unshift({ at: processedAt, text: "Pesanan diproses penjual", by: "Agus Setiawan", kind: "status" });
	order.resi = makeResi(order.courier, seq);
	order.pickupRequested = true;
	order.shippedAt = pickedUp;
	order.status = "shipped";
	const courier = COURIER_MAP.get(order.courier);
	const days = courier?.days[zoneOf(order.address.city)] ?? [2, 3];
	const deliveredBy = addDays(startOfDay(pickedUp), Math.max(1, days[1])) + 11 * HOUR;
	order.events.unshift(...trackingEvents(order, pickedUp, deliveredBy, now).reverse());
	if (deliveredBy < now) {
		order.deliveredAt = deliveredBy;
		order.completedAt = deliveredBy + 3 * HOUR;
		order.status = "completed";
		order.events.unshift({ at: deliveredBy, text: "Paket diterima", by: order.customerName, place: order.address.city, kind: "tracking" });
		order.events.unshift({ at: order.completedAt, text: "Pesanan selesai", by: "sistem", kind: "status" });
	}
}

export async function seedDatabase(now = Date.now()): Promise<void> {
	const rng = createRng(20270108);
	const today = startOfDay(now);
	const products = buildProducts(now, rng);
	const productMap = new Map(products.map((product) => [product.id, product]));
	const get = (id: string) => {
		const product = productMap.get(id);
		if (!product) throw new Error(`Unknown product ${id}`);
		return product;
	};

	// Customers: forty technicians, copy shops and offices, plus the signed-in demo shopper.
	const rina: Customer = {
		id: DEMO_CUSTOMER_ID,
		name: "Rina Ayu Lestari",
		email: "rina.ayu@email.example",
		phone: "+62 21 0345 6789",
		city: "Jakarta Selatan",
		address: "Jl. Kemang Raya No. 18, Bangka, Mampang Prapatan",
		createdAt: addDays(today, -210),
	};
	const customers: Customer[] = [rina];
	const usedNames = new Set<string>([rina.name]);
	while (customers.length < 41) {
		const name = `${rng.pick(FIRST_NAMES)} ${rng.pick(LAST_NAMES)}`;
		if (usedNames.has(name) || name.split(" ")[0] === name.split(" ")[1]) continue;
		usedNames.add(name);
		const city = rng.weighted(CITY_WEIGHTS);
		const street = STREETS[city]?.[0];
		const index = customers.length;
		customers.push({
			id: `cust-${pad(index, 3)}`,
			name,
			email: `${slugify(name).replace(/-/g, ".")}@email.example`,
			phone: `+62 21 0${rng.int(100, 999)} ${rng.int(1000, 9999)}`,
			city,
			address: `${street?.street ?? "Jl. Merdeka No. 1"}, ${street?.district ?? city}`,
			createdAt: addDays(today, -rng.int(30, 400)),
		});
	}
	const shoppers = customers.slice(1);

	// Order history: about four orders a day for a hundred days, busier today.
	const sellable = products.filter((product) => product.visible);
	const parts = sellable.filter((product) => product.category !== "mesin");
	const machines = sellable.filter((product) => product.category === "mesin");
	const partWeights = parts.map((product) => [product, product.sold + 8] as const);
	const paymentWeights: [PaymentMethod, number][] = [
		["qris", 25],
		["gopay", 15],
		["shopeepay", 12],
		["dana", 10],
		["ovo", 8],
		["va-bca", 14],
		["va-mandiri", 7],
		["va-bni", 4],
		["va-bri", 4],
		["card", 2],
	];
	const drafts: DraftOrder[] = [];
	for (let day = HISTORY_DAYS - 1; day >= 0; day -= 1) {
		const dayStart = addDays(today, -day);
		const count = day === 0 ? 12 : day < 30 ? rng.int(3, 6) : rng.int(2, 5);
		const latest = day === 0 ? Math.min(now - 20 * MINUTE, dayStart + 22 * HOUR) : dayStart + 22 * HOUR;
		const earliest = day === 0 ? Math.min(dayStart + 6 * HOUR, latest - 6 * HOUR) : dayStart + 7 * HOUR;
		for (let index = 0; index < count; index += 1) {
			const createdAt = Math.round(earliest + rng.next() * (latest - earliest));
			const customer = rng.chance(0.55) ? (shoppers[rng.int(0, 11)] ?? rng.pick(shoppers)) : rng.pick(shoppers);
			const city = customer.city;
			const items: OrderItem[] = [];
			if (rng.chance(0.03) && machines.length) {
				items.push(itemFrom(rng.pick(machines), 0, 1));
			} else {
				const lines = rng.weighted([
					[1, 50],
					[2, 30],
					[3, 15],
					[4, 5],
				] as const);
				const used = new Set<string>();
				while (items.length < lines) {
					const product = rng.weighted(partWeights);
					if (used.has(product.id)) continue;
					used.add(product.id);
					const consumable = product.category === "toner" || product.type === "Separation Pad";
					const variantIndex = product.variants.length > 1 && rng.chance(0.25) ? rng.int(1, product.variants.length - 1) : 0;
					items.push(itemFrom(product, variantIndex, consumable ? rng.int(1, 3) : rng.chance(0.2) ? 2 : 1));
				}
			}
			const weight = items.reduce((sum, item) => sum + item.weightKg * item.qty, 0);
			const options = quotes(city, weight, createdAt).filter((quote) => (weight > 50 ? quote.courier.group === "kargo" : quote.courier.group !== "kargo"));
			const courier =
				options.length === 0
					? "jnt-cargo"
					: rng.weighted(
							options.map((quote) => [quote.courier.id, quote.courier.id === "jnt-ez" ? 30 : quote.courier.id === "jne-reg" ? 24 : quote.courier.id === "sicepat-reg" ? 18 : quote.courier.group === "kilat" ? 6 : 10] as const),
						);
			drafts.push({
				createdAt,
				customer,
				city,
				items,
				courier,
				payment: rng.weighted(paymentWeights),
				insurance: rng.chance(0.6) || weight > 20,
				channel: rng.weighted([
					["android", 55],
					["ios", 30],
					["web", 15],
				] as const),
			});
		}
	}
	drafts.sort((a, b) => a.createdAt - b.createdAt);

	// The demo shopper's own orders, timed against now so the story reads the same on any date.
	const shippedPaid = now - (47 * HOUR + 39 * MINUTE);
	const rinaShipped: DraftOrder = { createdAt: shippedPaid - 2 * MINUTE, customer: rina, city: rina.city, items: [itemFrom(get("drum-opc-canon-ir-5000-6000"), 0, 1), itemFrom(get("toner-canon-npg-28-black"), 0, 1)], courier: "jnt-ez", payment: "gopay", insurance: true, channel: "ios" };
	const rinaUnpaid: DraftOrder = { createdAt: now - (21 * HOUR + 50 * MINUTE), customer: rina, city: rina.city, items: [itemFrom(get("developer-fuji-xerox-dc-iv-3065"), 0, 1)], courier: "sicepat-reg", payment: "va-bca", insurance: false, channel: "ios" };
	const rinaPast: { draft: DraftOrder; seq: number }[] = [
		{ draft: { createdAt: addDays(today, -19) + 10 * HOUR + 12 * MINUTE, customer: rina, city: rina.city, items: [itemFrom(get("pressure-roller-canon-ir-6000"), 0, 1)], courier: "sicepat-reg", payment: "qris", insurance: false, channel: "ios" }, seq: 144 },
		{ draft: { createdAt: addDays(today, -37) + 15 * HOUR + 40 * MINUTE, customer: rina, city: rina.city, items: [itemFrom(get("gear-fuser-40t-canon-ir-6570"), 0, 1)], courier: "jnt-ez", payment: "dana", insurance: false, channel: "ios" }, seq: 87 },
		{ draft: { createdAt: addDays(today, -55) + 9 * HOUR + 5 * MINUTE, customer: rina, city: rina.city, items: [itemFrom(get("heat-roller-canon-ir-5000-6000"), 0, 1)], courier: "jne-reg", payment: "va-bca", insurance: true, channel: "web" }, seq: 52 },
		{ draft: { createdAt: addDays(today, -72) + 13 * HOUR + 30 * MINUTE, customer: rina, city: rina.city, items: [itemFrom(get("fixing-film-ricoh-mp-2014"), 0, 1)], courier: "jnt-ez", payment: "gopay", insurance: false, channel: "ios" }, seq: 66 },
	];

	// Order numbers run per day across every sales channel, so they skip a little.
	const reserved = new Set<string>([orderCode(rinaShipped.createdAt, 12), orderCode(rinaUnpaid.createdAt, 31), ...rinaPast.map((entry) => orderCode(entry.draft.createdAt, entry.seq))]);
	const counters = new Map<number, number>();
	const orders: Order[] = [];
	for (const draft of drafts) {
		const dayKey = startOfDay(draft.createdAt);
		let seq = counters.get(dayKey) ?? rng.int(0, 2);
		let id = "";
		do {
			seq += rng.int(1, 2);
			id = orderCode(draft.createdAt, seq);
		} while (reserved.has(id));
		counters.set(dayKey, seq);
		orders.push(finalise(draft, id));
	}

	// Statuses by age, newest first: today's orders wait for payment or processing, yesterday's wait for pickup,
	// the last few days are on the road and the rest are complete. About one in twenty never got paid.
	const newestFirst = [...orders].sort((a, b) => b.createdAt - a.createdAt);
	let unpaidLeft = 4;
	let readyLeft = 5;
	let resiLeft = 3;
	newestFirst.forEach((order, index) => {
		const ageDays = Math.floor((today - startOfDay(order.createdAt)) / 86_400_000);
		if (ageDays === 0) {
			if (unpaidLeft > 0 && index % 3 === 1) {
				unpaidLeft -= 1;
				order.payment = rng.pick(["va-bca", "va-mandiri", "va-bni"] as const);
				order.expiresAt = order.createdAt + 24 * 60 * MINUTE;
				order.events = order.events.map((event) => (event.kind === "payment" ? { ...event, text: `Menunggu pembayaran ${PAYMENT_MAP.get(order.payment)?.label ?? ""}` } : event));
				return;
			}
			markPaid(order, order.createdAt + rng.int(1, 6) * MINUTE);
			return;
		}
		if (rng.chance(0.05)) {
			order.status = "cancelled";
			order.cancelledAt = order.expiresAt;
			order.cancelReason = "Batas waktu pembayaran habis";
			order.events.unshift({ at: order.expiresAt, text: "Dibatalkan otomatis: batas waktu pembayaran habis", by: "sistem", kind: "status" });
			return;
		}
		markPaid(order, order.createdAt + rng.int(1, 9) * MINUTE);
		const processedAt = (order.paidAt ?? order.createdAt) + rng.int(40, 180) * MINUTE;
		if (readyLeft > 0 && ageDays <= 2) {
			readyLeft -= 1;
			order.status = "ready";
			order.events.unshift({ at: Math.min(processedAt, now - 30 * MINUTE), text: "Pesanan dikemas, siap dikirim", by: "Agus Setiawan", kind: "status" });
			if (resiLeft > 0) {
				resiLeft -= 1;
				order.resi = makeResi(order.courier, index + 31);
				order.pickupRequested = true;
				order.events.unshift({ at: Math.min(processedAt + 20 * MINUTE, now - 10 * MINUTE), text: `Resi terbit, pickup ${COURIER_MAP.get(order.courier)?.name ?? "kurir"} diminta`, by: "Dewi Santoso", kind: "status" });
			}
			return;
		}
		const pickup = Math.max(processedAt + 2 * HOUR, startOfDay(processedAt) + 15 * HOUR);
		shipOrder(order, processedAt, Math.min(pickup, now - HOUR), now, index);
	});

	// The demo shopper's orders: one on the road, one waiting for a BCA transfer, and four delivered.
	const shipped = finalise(rinaShipped, orderCode(rinaShipped.createdAt, 12));
	markPaid(shipped, shippedPaid);
	shipped.events.unshift({ at: now - (45 * HOUR + 20 * MINUTE), text: "Pesanan diproses penjual", by: "Agus Setiawan", kind: "status" });
	shipped.resi = "JX4402189937";
	shipped.pickupRequested = true;
	shipped.status = "shipped";
	shipped.shippedAt = now - (22 * HOUR + 58 * MINUTE);
	const scans: [number, string, string][] = [
		[22 * HOUR + 58 * MINUTE, "Paket dijemput kurir", ORIGIN.name],
		[16 * HOUR + 27 * MINUTE, "Paket dalam perjalanan", "Gateway Jakarta"],
		[8 * HOUR + 50 * MINUTE, "Paket tiba di gudang tujuan", "DC Mampang"],
		[5 * HOUR + 18 * MINUTE, "Paket sedang diantar kurir ke alamatmu", "Jakarta Selatan"],
	];
	for (const [ago, text, place] of scans) shipped.events.unshift({ at: now - ago, text, by: "J&T Express", place, kind: "tracking" });
	const unpaid = finalise(rinaUnpaid, orderCode(rinaUnpaid.createdAt, 31));
	const past = rinaPast.map(({ draft, seq }, index) => {
		const order = finalise(draft, orderCode(draft.createdAt, seq));
		markPaid(order, draft.createdAt + 3 * MINUTE);
		shipOrder(order, draft.createdAt + 2 * HOUR, draft.createdAt + 26 * HOUR, now, 900 + index);
		return order;
	});
	orders.push(shipped, unpaid, ...past);

	const addresses: Address[] = [
		{ id: "addr-rumah", label: "Rumah", recipient: rina.name, phone: rina.phone, district: "Mampang Prapatan", city: "Jakarta Selatan", province: "DKI Jakarta", postal: "12730", line: "Jl. Kemang Raya No. 18, Bangka", primary: true, pin: { x: 0.5, y: 0.44 } },
		{ id: "addr-kantor", label: "Kantor", recipient: rina.name, phone: rina.phone, district: "Pasar Minggu", city: "Jakarta Selatan", province: "DKI Jakarta", postal: "12520", line: "Gedung Arkadia Tower C Lt. 7, Jl. TB Simatupang Kav. 88", primary: false, pin: { x: 0.62, y: 0.58 } },
	];

	const admins: AdminUser[] = [
		{ id: "adm-dewi", name: "Dewi Santoso", email: "dewi@hollm.example", role: "admin", lastLogin: today + 8 * HOUR + 12 * MINUTE, active: true },
		{ id: "adm-rizky", name: "Rizky Ramadhan", email: "rizky@hollm.example", role: "admin", lastLogin: addDays(today, -1) + 19 * HOUR + 40 * MINUTE, active: true },
		{ id: "adm-agus", name: "Agus Setiawan", email: "gudang1@hollm.example", role: "gudang", lastLogin: today + 7 * HOUR + 55 * MINUTE, active: true },
		{ id: "adm-sinta", name: "Sinta Wulandari", email: "gudang2@hollm.example", role: "gudang", lastLogin: addDays(today, -3) + 17 * HOUR, active: false },
	];

	const cart: CartLine[] = [
		{ id: "drum-opc-canon-ir-5000-6000::Original", productId: "drum-opc-canon-ir-5000-6000", variant: "Original", qty: 1, selected: true, addedAt: now - 3 * HOUR },
		{ id: "toner-canon-npg-28-black::Original", productId: "toner-canon-npg-28-black", variant: "Original", qty: 1, selected: true, addedAt: now - 2 * HOUR },
		{ id: "gear-fuser-40t-canon-ir-6570::40T", productId: "gear-fuser-40t-canon-ir-6570", variant: "40T", qty: 2, selected: false, addedAt: addDays(now, -21) },
	];
	const wishlist = ["toner-canon-npg-28-black", "cleaning-blade-canon-ir-6570", "developer-fuji-xerox-dc-iv-3065", "mesin-fotocopy-canon-ir-6570-rekondisi"].map((productId, index) => ({ productId, addedAt: now - (index + 1) * 26 * HOUR }));

	const delivered = past[0];
	const notices: Notice[] = [
		{ id: "nt-1", kind: "transaksi", icon: "truck", title: "Paket sedang diantar", body: `Pesanan ${shipped.id} akan tiba hari ini. Pastikan ada yang menerima ya.`, at: now - (5 * HOUR + 18 * MINUTE), read: false, link: `/pesanan/${shipped.id}` },
		{ id: "nt-2", kind: "transaksi", icon: "check", title: "Pembayaran berhasil", body: `Pembayaran ${rp(shipped.total)} via GoPay sudah kami terima.`, at: shippedPaid, read: false, link: `/pesanan/${shipped.id}` },
		{ id: "nt-3", kind: "transaksi", icon: "clock", title: "Menunggu pembayaran", body: `Selesaikan pembayaran ${unpaid.id} sebelum ${fmtDayTime(unpaid.expiresAt)}.`, at: unpaid.createdAt, read: true, link: `/bayar/${unpaid.id}` },
		{ id: "nt-4", kind: "transaksi", icon: "box", title: "Pesanan sampai", body: `${delivered?.id ?? ""} sudah diterima. Bagaimana sparepart-nya?`, at: delivered?.deliveredAt ?? addDays(now, -17), read: true, link: "/riwayat" },
		{ id: "nt-5", kind: "transaksi", icon: "bag", title: "Barang di keranjang", body: "Gear Fuser 40T Canon iR 6570 masih menunggumu di keranjang.", at: addDays(now, -21), read: true, link: "/keranjang" },
		{ id: "nt-6", kind: "promo", icon: "tag", title: "Paket Servis Fuser hemat hingga 20%", body: "Heat roller, pressure roller dan bushing dalam satu paket untuk Canon iR 5000/6000.", at: now - 6 * HOUR, read: false, link: "/kategori/fuser" },
		{ id: "nt-7", kind: "promo", icon: "truck", title: "Ongkir hemat se-Jabodetabek", body: "Pakai J&T Express EZ mulai Rp9.000 per kg untuk alamat di Jakarta.", at: addDays(now, -3), read: true, link: "/produk" },
		{ id: "nt-8", kind: "promo", icon: "tag", title: "Toner NPG-28 restock", body: "Stok original sudah masuk lagi. Amankan sebelum habis.", at: addDays(now, -6), read: true, link: "/produk/toner-canon-npg-28-black" },
	];

	await db.transaction("rw", [db.products, db.categories, db.banners, db.rails, db.addresses, db.customers, db.orders, db.cart, db.wishlist, db.notices, db.admins, db.meta], async () => {
		await Promise.all([db.products.clear(), db.categories.clear(), db.banners.clear(), db.rails.clear(), db.addresses.clear(), db.customers.clear(), db.orders.clear(), db.cart.clear(), db.wishlist.clear(), db.notices.clear(), db.admins.clear(), db.meta.clear()]);
		await db.products.bulkAdd(products);
		await db.categories.bulkAdd(CATEGORIES);
		await db.banners.bulkAdd(datedBanners(now));
		await db.rails.bulkAdd(RAILS);
		await db.addresses.bulkAdd(addresses);
		await db.customers.bulkAdd(customers);
		await db.orders.bulkAdd(orders);
		await db.cart.bulkAdd(cart);
		await db.wishlist.bulkAdd(wishlist);
		await db.notices.bulkAdd(notices);
		await db.admins.bulkAdd(admins);
		await db.meta.bulkAdd([
			{ key: "seedVersion", value: SEED_VERSION },
			{ key: "customerSession", value: { signedIn: true } },
			{ key: "adminSession", value: { userId: "adm-dewi" } },
			{ key: "recentSearches", value: ["heat roller 6570", "npg 28", "gear fuser"] },
			{ key: "recentlyViewed", value: ["developer-fuji-xerox-dc-iv-3065", "pickup-roller-kit-konica-bizhub-283", "gear-fuser-40t-canon-ir-6570", "mesin-fotocopy-canon-ir-6570-rekondisi"] },
		]);
	});
}

let seeding: Promise<void> | undefined;

export function ensureSeeded(): Promise<void> {
	seeding ??= (async () => {
		const version = await db.meta.get("seedVersion").catch(() => undefined);
		if (version?.value === SEED_VERSION) return;
		await seedDatabase();
	})();
	return seeding;
}

export async function resetDemoData(): Promise<void> {
	seeding = seedDatabase();
	await seeding;
}
