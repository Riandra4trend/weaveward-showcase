/**
 * Browser helpers shared by checkout, the payment page, the confirmation and
 * order tracking: phone checks, order numbers, putting an order back in the bag
 * and the simulated parcel timeline.
 */
import { POLICY } from "../data/site";
import { addToBag, applyPromo, colourThumb, escapeHtml, itemBySku, ORDER_KEY, rupiah, saveOrder, setGift } from "./bag";
import { addDeliveryDays, couriersFor, dispatchDate } from "./shipping";
import type { OrderRecord } from "./types";

/** Draft of the checkout form, so a refresh keeps what was typed. Card details are never stored. */
export const DRAFT_KEY = "sekar:checkout:v1";

/** Digits only, with +62 or 62 rewritten to the local leading 0. */
export function normalisePhone(value: string): string {
	const digits = value.replace(/[^\d+]/g, "");
	if (digits.startsWith("+62")) return `0${digits.slice(3)}`;
	if (digits.startsWith("62")) return `0${digits.slice(2)}`;
	return digits.replace(/\+/g, "");
}

/** Indonesian mobile numbers: 08 or +62 8, then 8 to 11 more digits. */
export function validPhone(value: string): boolean {
	const cleaned = value.replace(/[\s.-]/g, "");
	if (!/^(\+62|0)8/.test(cleaned)) return false;
	return /^08[1-9]\d{7,10}$/.test(normalisePhone(cleaned));
}

/** 0812 3456 7890 style grouping for display. */
export function formatPhone(value: string): string {
	return normalisePhone(value).replace(/^(\d{4})(\d{4})(\d+)$/, "$1 $2 $3");
}

/** Order numbers read like SK-261214-4821: the year, month and day, then four random digits. */
export function makeOrderNumber(now = new Date()): string {
	const pad = (value: number) => String(value).padStart(2, "0");
	const stamp = `${pad(now.getFullYear() % 100)}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
	return `SK-${stamp}-${String(1000 + Math.floor(Math.random() * 9000))}`;
}

/** Puts every line of an order back in the bag, with its live code and gift box. */
export function restoreOrderToBag(order: OrderRecord): void {
	for (const line of [...order.lines].reverse()) addToBag({ sku: line.sku, colour: line.colour, size: line.size }, line.qty);
	if (order.promo) applyPromo(order.promo);
	if (order.giftBox > 0) setGift(true);
}

/** Cancels the order: the lines return to the bag and the stored order is dropped. */
export function cancelOrder(order: OrderRecord): void {
	restoreOrderToBag(order);
	try {
		localStorage.removeItem(ORDER_KEY);
		sessionStorage.removeItem(ORDER_KEY);
	} catch {
		/* Storage unavailable: nothing to remove. */
	}
}

export function markExpired(order: OrderRecord): OrderRecord {
	const next = { ...order, status: "expired" as const };
	saveOrder(next);
	return next;
}

export function markPaid(order: OrderRecord, now = new Date()): OrderRecord {
	const next = { ...order, status: "paid" as const, paidAt: now.toISOString() };
	saveOrder(next);
	return next;
}

const DATE_TIME = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false });
const TIME = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false });

/** "Mon 14 Dec, 13.40" in the shopper's clock, with the dot Indonesians use for times. */
export function formatDateTime(date: Date): string {
	return DATE_TIME.format(date).replace(/(\d{2}):(\d{2})/, "$1.$2");
}

export function formatTime(date: Date): string {
	return TIME.format(date).replace(":", ".");
}

/**
 * The order's lines and totals as markup, for the confirmation and tracking pages. Thumbnails and
 * links come from the current catalogue when the piece still exists, since image URLs change per build.
 */
export function orderLinesHtml(order: OrderRecord): string {
	return order.lines
		.map((line) => {
			const item = itemBySku(line.sku);
			const thumb = item ? colourThumb(item, line.colour) : line.thumb;
			const url = item?.url ?? line.url;
			return `<li class="o-line">
				<img src="${escapeHtml(thumb)}" alt="" width="64" height="80" loading="lazy" />
				<div class="o-line__body">
					<a class="o-line__name" href="${escapeHtml(url)}">${escapeHtml(line.name)}</a>
					<p class="o-line__meta">${escapeHtml([line.colour, line.size].filter(Boolean).join(", "))}, qty ${line.qty}</p>
				</div>
				<span class="o-line__price">${rupiah(line.price * line.qty)}</span>
			</li>`;
		})
		.join("");
}

export function orderTotalsHtml(order: OrderRecord): string {
	const rows: [string, string, string?][] = [["Subtotal", rupiah(order.subtotal)]];
	if (order.discount) rows.push([`Live code ${order.promo ?? ""}`.trim(), `minus ${rupiah(order.discount)}`, "is-minus"]);
	if (order.giftBox) rows.push(["Gift box", rupiah(order.giftBox)]);
	rows.push([`Shipping, ${order.courier}`, order.shipping ? rupiah(order.shipping) : "Free"]);
	if (order.codFee) rows.push(["Cash on delivery fee", rupiah(order.codFee)]);
	return `${rows.map(([label, value, cls]) => `<div${cls ? ` class="${cls}"` : ""}><dt>${escapeHtml(label)}</dt><dd>${value}</dd></div>`).join("")}<div class="is-total"><dt>Total, charged in rupiah</dt><dd>${rupiah(order.total)}</dd></div>`;
}

const TRACKING_PREFIX: Record<string, string> = {
	"jne-reg": "BDOJN",
	"jne-yes": "BDOYS",
	jnt: "JX",
	sicepat: "0042",
	anteraja: "AA1",
	gosend: "GK-6-",
	grab: "IN-",
};

/** A sample tracking number derived from the order number; it is not a real air waybill. */
export function trackingNumber(order: OrderRecord): string {
	const digits = order.number.replace(/\D/g, "");
	return `${TRACKING_PREFIX[order.courierId] ?? "SK"}${digits}`;
}

export interface TrackStep {
	id: string;
	title: string;
	detail: string;
	at: Date | null;
	done: boolean;
}

function atHour(date: Date, hours: number, minutes = 0): Date {
	const next = new Date(date);
	next.setHours(hours, minutes, 0, 0);
	return next;
}

/**
 * The parcel timeline, computed from when the order was placed and paid. Steps
 * whose time has passed on the shopper's clock count as done.
 */
export function trackingSteps(order: OrderRecord, now = new Date()): TrackStep[] {
	const placed = new Date(order.placedAt);
	const base = order.status === "cod" ? placed : order.paidAt ? new Date(order.paidAt) : null;
	const rate = couriersFor(order.city).find((option) => option.courier.id === order.courierId)?.rate;
	const days = rate?.days ?? [2, 3];
	const tracking = trackingNumber(order);

	let packed: Date | null = null;
	let handed: Date | null = null;
	let transit: Date | null = null;
	let out: Date | null = null;
	let delivered: Date | null = null;
	if (base) {
		packed = new Date(base.getTime() + 75 * 60_000);
		if (days[1] === 0) {
			handed = new Date(base.getTime() + 105 * 60_000);
			transit = new Date(base.getTime() + 120 * 60_000);
			out = new Date(base.getTime() + 135 * 60_000);
			delivered = new Date(base.getTime() + 190 * 60_000);
		} else {
			const leaves = dispatchDate(base);
			handed = leaves.toDateString() === base.toDateString() ? new Date(Math.max(atHour(leaves, 16, 30).getTime(), packed.getTime() + 30 * 60_000)) : atHour(leaves, 11, 0);
			transit = new Date(handed.getTime() + 4 * 3_600_000);
			const arrives = addDeliveryDays(leaves, days[0]);
			out = atHour(arrives, 8, 40);
			delivered = atHour(arrives, 14, 15);
			if (transit > out) transit = new Date(out.getTime() - 3 * 3_600_000);
		}
	}
	const reached = (date: Date | null) => Boolean(date && date.getTime() <= now.getTime());
	const paymentDetail =
		order.status === "cod"
			? `Cash on delivery: pay the courier ${rupiah(order.total)} on arrival`
			: order.status === "paid"
				? `Paid by ${order.paymentLabel}`
				: order.status === "expired"
					? "The payment window closed before payment arrived"
					: `Waiting for ${order.paymentLabel} payment`;

	return [
		{ id: "placed", title: "Order placed", detail: `Order ${order.number} for ${rupiah(order.total)}`, at: placed, done: true },
		{
			id: "payment",
			title: order.status === "cod" ? "Order confirmed for cash on delivery" : "Payment confirmed",
			detail: paymentDetail,
			at: order.status === "cod" ? new Date(placed.getTime() + 60_000) : base,
			done: order.status === "cod" || order.status === "paid",
		},
		{ id: "packed", title: "Packed in Bandung", detail: "Folded with tissue and sealed at our Cihapit studio", at: packed, done: reached(packed) },
		{ id: "handed", title: `Handed to ${order.courier}`, detail: `Sample tracking number ${tracking}`, at: handed, done: reached(handed) },
		{ id: "transit", title: "In transit", detail: days[1] === 0 ? "The rider is on the way across town" : `Moving from the Bandung hub to ${order.city}`, at: transit, done: reached(transit) },
		{ id: "out", title: "Out for delivery", detail: `With the local ${order.courier} driver in ${order.city}`, at: out, done: reached(out) },
		{
			id: "delivered",
			title: "Delivered",
			detail: order.status === "cod" ? `Pay ${rupiah(order.total)} in cash to the courier` : `Expected ${order.arrival}`,
			at: delivered,
			done: reached(delivered),
		},
	];
}

/** The cash on delivery rules, shared by checkout and the help copy. */
export function codAllowed(courierCod: boolean, total: number): boolean {
	return courierCod && total + POLICY.codFee <= POLICY.codMax;
}
