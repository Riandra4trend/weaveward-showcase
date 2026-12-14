/**
 * Sample states for the showcase captures and the QA gate (`setup` in
 * showcase.json): a filled bag, a wishlist and a placed order at any stage of
 * the payment flow. Everything stays in this browser's localStorage.
 */
import { arrivalWindow, COURIERS } from "./shipping";
import { PAYMENT_WINDOW, vaNumber, type Bank } from "./payment";
import {
	BAG_KEY,
	type BagLine,
	itemBySku,
	ORDER_KEY,
	type OrderRecord,
	type OrderStatus,
	type PaymentMethod,
	saveOrder,
	unitPrice,
	variantOf,
	WISH_KEY,
	writeBag,
} from "./store";

const SAMPLE_LINES: BagLine[] = [
	{ sku: "GR-TP-001", variant: "grey", size: "L", qty: 1, print: null },
	{ sku: "GR-JR-001", variant: "yellow", size: "M", qty: 1, print: { name: "RIZKY", number: "14" } },
	{ sku: "GR-RS-001", variant: "black", size: "M", qty: 2, print: null },
];

const PROVIDER: Record<PaymentMethod, string> = { qris: "QRIS", va: "BCA", ewallet: "GoPay", card: "Visa", cod: "Cash" };

function notify(key: string): void {
	window.dispatchEvent(new StorageEvent("storage", { key }));
}

function bag(promo = true): void {
	writeBag({ lines: SAMPLE_LINES.map((line) => ({ ...line })), promo: promo ? "GERAKPAGI" : null });
	notify(BAG_KEY);
}

function wish(): void {
	localStorage.setItem(WISH_KEY, JSON.stringify(["GR-WB-001", "GR-JG-002", "GR-TJ-003", "GR-AC-002"]));
	notify(WISH_KEY);
}

/** A placed order paid by `method`; `hoursAgo` moves it back in time so tracking shows progress. */
function order(method: PaymentMethod = "qris", status?: OrderStatus, hoursAgo = 0): OrderRecord {
	const now = Date.now();
	const placed = new Date(now - hoursAgo * 3_600_000);
	const lines = SAMPLE_LINES.map((line) => {
		const item = itemBySku(line.sku);
		if (!item) throw new Error(`Unknown SKU ${line.sku}`);
		const variant = variantOf(item, line.variant);
		return { ...line, name: item.name, color: variant.color, unitPrice: unitPrice(item, line), thumb: variant.thumb, url: item.url };
	});
	const subtotal = lines.reduce((sum, line) => sum + line.unitPrice * line.qty, 0);
	const discount = Math.round(subtotal * 0.1);
	const courier = COURIERS.find((entry) => entry.id === "jne-reg");
	const shipping = subtotal - discount >= 300_000 ? 0 : 14_000;
	const codFee = method === "cod" ? 4_000 : 0;
	const resolved: OrderStatus = status ?? (method === "cod" ? "cod" : "awaiting-payment");
	const record: OrderRecord = {
		number: "GR-261214-4821",
		placedAt: placed.toISOString(),
		status: resolved,
		contact: { name: "Rizky Pratama", email: "rizky.pratama@gmail.com", phone: "0812 2045 7781" },
		address: { street: "Jalan Cihampelas No. 160, RT 03 RW 05", district: "Coblong", city: "Bandung", postcode: "40131", notes: "Green gate next to the laundry" },
		courier: { id: "jne-reg", name: courier?.name ?? "JNE REG", price: shipping, arrival: arrivalWindow([1, 2], placed) },
		payment: {
			method,
			provider: PROVIDER[method],
			last4: method === "card" ? "4242" : "",
			vaNumber: method === "va" ? vaNumber("BCA" as Bank, "081220457781") : "",
			expiresAt: new Date(placed.getTime() + (method === "cod" ? 0 : PAYMENT_WINDOW[method]) * 60_000).toISOString(),
			paidAt: resolved === "paid" ? new Date(placed.getTime() + 4 * 60_000).toISOString() : null,
		},
		lines,
		subtotal,
		discount,
		shipping,
		codFee,
		total: subtotal - discount + shipping + codFee,
		promo: "GERAKPAGI",
	};
	saveOrder(record);
	notify(ORDER_KEY);
	return record;
}

declare global {
	interface Window {
		gerakDemo: { bag: typeof bag; wish: typeof wish; order: typeof order };
	}
}

window.gerakDemo = { bag, wish, order };
