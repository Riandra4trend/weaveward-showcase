/**
 * Everything Inapura remembers lives in this browser's localStorage: the
 * compare list, recently viewed hotels, saved searches, the price display mode
 * and demo bookings. Nothing is sent anywhere.
 */
import type { PlanId, Quote } from "./pricing";

export const KEYS = {
	compare: "inapura:compare",
	recent: "inapura:recent",
	saved: "inapura:saved-searches",
	trips: "inapura:trips",
	priceMode: "inapura:price-mode",
	lastSearch: "inapura:last-search",
} as const;

export const COMPARE_LIMIT = 3;

export interface CompareItem {
	hotel: string;
	/** Set when comparing a specific room rather than the whole hotel. */
	room?: string;
	/** Display snapshot for the compare tray, so every page can show it without the catalogue. */
	name: string;
	photo: string;
}

export interface SavedSearch {
	id: string;
	label: string;
	query: string;
	savedAt: string;
}

export interface Booking {
	id: string;
	createdAt: string;
	status: "confirmed" | "cancelled";
	hotel: string;
	hotelName: string;
	area: string;
	tz: "WIB" | "WITA";
	address: string;
	roomId: string;
	roomName: string;
	plan: PlanId;
	planName: string;
	checkIn: string;
	checkOut: string;
	checkInTime: string;
	checkOutTime: string;
	adults: number;
	children: number;
	rooms: number;
	guest: { firstName: string; lastName: string; email: string; phone: string };
	requests: string[];
	note: string;
	arrival: string;
	payment: "card" | "va" | "qris" | "hotel";
	paymentLabel: string;
	quote: Quote;
	cancellation: { freeDays: number; partialDays: number; partialCharge: "first-night" | "half" };
	refundable: boolean;
	cancelledAt?: string;
	refund?: number;
	fee?: number;
}

export type PriceMode = "night" | "total";

export function readJSON<T>(key: string, fallback: T): T {
	try {
		const raw = localStorage.getItem(key);
		return raw ? (JSON.parse(raw) as T) : fallback;
	} catch {
		return fallback;
	}
}

/** Writes a value and tells every listener on this page; other tabs hear the native storage event. */
export function writeJSON(key: string, value: unknown): void {
	try {
		localStorage.setItem(key, JSON.stringify(value));
	} catch {
		/* Storage full or blocked: the page keeps working without persistence. */
	}
	window.dispatchEvent(new CustomEvent("inapura:store", { detail: { key } }));
}

/** Runs `callback` whenever `key` changes in this tab or another one. */
export function onStore(keys: string[], callback: () => void): void {
	window.addEventListener("inapura:store", (event) => {
		if (keys.includes((event as CustomEvent<{ key: string }>).detail.key)) callback();
	});
	window.addEventListener("storage", (event) => {
		if (!event.key || keys.includes(event.key)) callback();
	});
}

export function getCompare(): CompareItem[] {
	return readJSON<CompareItem[]>(KEYS.compare, []).slice(0, COMPARE_LIMIT);
}

export function sameItem(a: CompareItem, b: CompareItem): boolean {
	return a.hotel === b.hotel && (a.room ?? "") === (b.room ?? "");
}

/** Adds or removes an item; returns "added", "removed" or "full". */
export function toggleCompare(item: CompareItem): "added" | "removed" | "full" {
	const list = getCompare();
	const index = list.findIndex((entry) => sameItem(entry, item));
	if (index >= 0) {
		list.splice(index, 1);
		writeJSON(KEYS.compare, list);
		return "removed";
	}
	if (list.length >= COMPARE_LIMIT) return "full";
	list.push(item);
	writeJSON(KEYS.compare, list);
	return "added";
}

export function getPriceMode(): PriceMode {
	return readJSON<PriceMode>(KEYS.priceMode, "night") === "total" ? "total" : "night";
}

export function getTrips(): Booking[] {
	return readJSON<Booking[]>(KEYS.trips, []);
}

export function saveTrip(booking: Booking): void {
	writeJSON(KEYS.trips, [booking, ...getTrips().filter((trip) => trip.id !== booking.id)]);
}

export function pushRecent(slug: string): void {
	const list = readJSON<string[]>(KEYS.recent, []).filter((entry) => entry !== slug);
	writeJSON(KEYS.recent, [slug, ...list].slice(0, 8));
}
