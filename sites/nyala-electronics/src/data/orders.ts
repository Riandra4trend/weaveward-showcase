/**
 * Order helpers shared by the bag, checkout and tracking pages: the one demo
 * promo code, the order number format and four fictional orders that the
 * tracking page can look up. Every name, number and parcel here is invented.
 */

/** The single fictional promo code the demo accepts. */
export const PROMO = {
	code: "NYALA50",
	amount: 50_000,
	minSubtotal: 500_000,
	/** localStorage key holding the applied code, read by the bag and checkout. */
	storageKey: "nyala:promo",
} as const;

export type PromoCheck = { ok: true; discount: number } | { ok: false; reason: "empty" | "unknown" | "minimum"; shortBy?: number };

/** Checks a code against the bag subtotal (after deals, before shipping). */
export function checkPromo(raw: string, subtotal: number): PromoCheck {
	const code = raw.trim().toUpperCase();
	if (!code) return { ok: false, reason: "empty" };
	if (code !== PROMO.code) return { ok: false, reason: "unknown" };
	if (subtotal < PROMO.minSubtotal) return { ok: false, reason: "minimum", shortBy: PROMO.minSubtotal - subtotal };
	return { ok: true, discount: PROMO.amount };
}

/** Order numbers look like NY-2612-50377: year and month, then a five-digit serial. */
export const ORDER_PATTERN = /^NY-\d{4}-\d{5}$/;

/** Trims, drops inner spaces and upper-cases what a shopper typed. */
export function normalizeOrderNumber(raw: string): string {
	return raw.replace(/\s+/g, "").toUpperCase();
}

export type TrackStep = "placed" | "paid" | "packed" | "handed" | "out" | "delivered";

export const TRACK_STEPS: { key: TrackStep; label: string }[] = [
	{ key: "placed", label: "Order placed" },
	{ key: "paid", label: "Payment confirmed" },
	{ key: "packed", label: "Packed" },
	{ key: "handed", label: "Handed to courier" },
	{ key: "out", label: "Out for delivery" },
	{ key: "delivered", label: "Delivered" },
];

export interface TrackEvent {
	step: TrackStep;
	detail: string;
	/** ISO time with the +07:00 WIB offset. */
	at: string;
	location: string;
}

export interface SampleOrder {
	number: string;
	placedAt: string;
	/** The step the order is on now; "delivered" means every step is done. */
	status: TrackStep;
	statusLabel: string;
	tone: "lime" | "cyan" | "warn";
	/** What is happening at the current step when it has no event yet. */
	note?: string;
	recipient: string;
	destination: string;
	courier: string;
	courierId: string;
	/** The courier waybill, or null until the parcel is booked. */
	awb: string | null;
	payment: string;
	items: { slug: string; colour: string; option?: string; qty: number }[];
	events: TrackEvent[];
}

export const SAMPLE_ORDERS: SampleOrder[] = [
	{
		number: "NY-2611-48213",
		placedAt: "2026-11-25T20:14:00+07:00",
		status: "delivered",
		statusLabel: "Delivered",
		tone: "lime",
		recipient: "Raka Pratama",
		destination: "Bandung",
		courier: "JNE REG",
		courierId: "jne-reg",
		awb: "JX2611 4821 3307",
		payment: "QRIS",
		items: [
			{ slug: "nyala-aura-anc", colour: "Graphite", qty: 1 },
			{ slug: "nyala-braid-cable", colour: "Grey", option: "1 m", qty: 2 },
		],
		events: [
			{ step: "placed", detail: "Order placed online", at: "2026-11-25T20:14:00+07:00", location: "Nyala online store" },
			{ step: "paid", detail: "QRIS payment received", at: "2026-11-25T20:16:00+07:00", location: "Nyala online store" },
			{ step: "packed", detail: "Checked, sealed and packed in one parcel", at: "2026-11-26T10:05:00+07:00", location: "Cikarang warehouse" },
			{ step: "handed", detail: "Collected by JNE REG, waybill issued", at: "2026-11-26T15:40:00+07:00", location: "Cikarang warehouse" },
			{ step: "handed", detail: "Arrived at the JNE sorting hub", at: "2026-11-27T02:18:00+07:00", location: "JNE hub, Bandung" },
			{ step: "out", detail: "With the courier for delivery today", at: "2026-11-28T08:32:00+07:00", location: "Coblong, Bandung" },
			{ step: "delivered", detail: "Delivered and signed for by Raka", at: "2026-11-28T13:47:00+07:00", location: "Coblong, Bandung" },
		],
	},
	{
		number: "NY-2612-50377",
		placedAt: "2026-12-04T21:03:00+07:00",
		status: "out",
		statusLabel: "Out for delivery",
		tone: "cyan",
		recipient: "Dewi Lestari",
		destination: "Surabaya",
		courier: "SiCepat BEST",
		courierId: "sicepat-best",
		awb: "SCB0050 3779 1204",
		payment: "Card instalments, 6 months",
		items: [
			{ slug: "nyala-orbit-watch-2", colour: "Midnight", option: "16 GB", qty: 1 },
			{ slug: "nyala-magdock-3in1", colour: "White", qty: 1 },
		],
		events: [
			{ step: "placed", detail: "Order placed online", at: "2026-12-04T21:03:00+07:00", location: "Nyala online store" },
			{ step: "paid", detail: "Nyala Plus Card instalment approved", at: "2026-12-04T21:05:00+07:00", location: "Nyala online store" },
			{ step: "packed", detail: "Checked, sealed and packed in one parcel", at: "2026-12-05T09:20:00+07:00", location: "Cikarang warehouse" },
			{ step: "handed", detail: "Collected by SiCepat BEST, waybill issued", at: "2026-12-05T14:55:00+07:00", location: "Cikarang warehouse" },
			{ step: "handed", detail: "Arrived at the SiCepat sorting hub", at: "2026-12-06T04:10:00+07:00", location: "SiCepat hub, Surabaya" },
			{ step: "out", detail: "Courier is on the way, expected before 17:00 WIB", at: "2026-12-06T08:45:00+07:00", location: "Wonokromo, Surabaya" },
		],
	},
	{
		number: "NY-2612-51904",
		placedAt: "2026-12-05T16:22:00+07:00",
		status: "packed",
		statusLabel: "Packed",
		tone: "cyan",
		note: "Booked on the AnterAja pickup on Monday 7 Dec at 15:00 WIB; we do not dispatch on Sundays",
		recipient: "Bonar Siregar",
		destination: "Medan",
		courier: "AnterAja Regular",
		courierId: "anteraja-reg",
		awb: "AA1000 8826 5190",
		payment: "PayLater",
		items: [
			{ slug: "ombak-tide-speaker", colour: "Lagoon", qty: 1 },
			{ slug: "kilat-band-5", colour: "Lime", qty: 1 },
		],
		events: [
			{ step: "placed", detail: "Order placed online", at: "2026-12-05T16:22:00+07:00", location: "Nyala online store" },
			{ step: "paid", detail: "PayLater approved in the app", at: "2026-12-05T16:24:00+07:00", location: "Nyala online store" },
			{ step: "packed", detail: "Checked, sealed and packed in one parcel, waybill booked", at: "2026-12-05T19:10:00+07:00", location: "Cikarang warehouse" },
		],
	},
	{
		number: "NY-2612-52266",
		placedAt: "2026-12-06T09:41:00+07:00",
		status: "paid",
		statusLabel: "Awaiting payment",
		tone: "warn",
		note: "Waiting for the Mandiri virtual account payment, due 7 Dec 2026, 09:41 WIB",
		recipient: "Putri Anggraini",
		destination: "Yogyakarta",
		courier: "JNE REG",
		courierId: "jne-reg",
		awb: null,
		payment: "Mandiri virtual account",
		items: [
			{ slug: "nyala-pulse-buds-pro", colour: "Obsidian", qty: 1 },
			{ slug: "nyala-gan-65", colour: "Black", qty: 1 },
		],
		events: [{ step: "placed", detail: "Order placed online, virtual account issued", at: "2026-12-06T09:41:00+07:00", location: "Nyala online store" }],
	},
];
