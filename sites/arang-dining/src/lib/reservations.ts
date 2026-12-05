/**
 * Reservation rules shared by the booking page, the confirmation page and the home page.
 *
 * Availability is computed in the browser: a deterministic "already booked" load per slot
 * stands in for other guests, and reservations made on this device are held in localStorage
 * so they reduce the remaining capacity exactly like real bookings would.
 */

export type SeatingId = "dining" | "counter" | "terrace" | "private";

export interface Seating {
	id: SeatingId;
	name: string;
	description: string;
	/** Covers that can be seated per 30-minute slot. */
	capacity: number;
	minParty: number;
	maxParty: number;
}

export const SEATINGS: Seating[] = [
	{ id: "dining", name: "Dining room", description: "Banquettes under brass lamps, the full menu", capacity: 28, minParty: 1, maxParty: 8 },
	{ id: "counter", name: "Counter by the grill", description: "Watch the cooks work the coals, up to 4 guests", capacity: 8, minParty: 1, maxParty: 4 },
	{ id: "terrace", name: "Terrace", description: "Open air under the frangipani, smoking allowed", capacity: 16, minParty: 1, maxParty: 8 },
	{ id: "private", name: "Private room", description: "Ruang Bara for 8 to 18, one party per sitting", capacity: 18, minParty: 8, maxParty: 18 },
];

export const OCCASIONS = ["None", "Birthday", "Anniversary", "Date night", "Business dinner", "Celebration", "First visit"] as const;

export const MAX_PARTY = 18;
/** How far ahead the book opens. */
export const BOOKING_WINDOW_DAYS = 60;
/** Same-day bookings need this much notice. */
export const LEAD_MINUTES = 60;
export const STORAGE_KEY = "arang.reservations.v1";

export interface Reservation {
	id: string;
	date: string;
	time: string;
	party: number;
	seating: SeatingId;
	occasion: string;
	requests: string;
	name: string;
	email: string;
	phone: string;
	event?: string;
	createdAt: string;
}

export type SlotState = "open" | "low" | "full" | "past";

export interface Slot {
	time: string;
	service: "brunch" | "dinner";
	state: SlotState;
	remaining: number;
}

/** yyyy-mm-dd in local time. */
export function isoDate(date: Date): string {
	const m = String(date.getMonth() + 1).padStart(2, "0");
	const d = String(date.getDate()).padStart(2, "0");
	return `${date.getFullYear()}-${m}-${d}`;
}

export function parseIso(iso: string): Date {
	const [y, m, d] = iso.split("-").map(Number);
	return new Date(y, m - 1, d);
}

function timesBetween(first: string, last: string): string[] {
	const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
	const out: string[] = [];
	for (let m = toMin(first); m <= toMin(last); m += 30) {
		out.push(`${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`);
	}
	return out;
}

/** Seating times for a date: closed Mondays, last dinner seating 21:30 (21:00 on Sunday). */
export function serviceTimes(date: Date): { time: string; service: "brunch" | "dinner" }[] {
	const day = date.getDay();
	if (day === 1) return [];
	const dinner = timesBetween("17:30", day === 0 ? "21:00" : "21:30").map((time) => ({ time, service: "dinner" as const }));
	if (day !== 0) return dinner;
	return [...timesBetween("11:00", "13:30").map((time) => ({ time, service: "brunch" as const })), ...dinner];
}

/** A stable 0..1 value from a string (FNV-1a), so the simulated diary looks the same on every visit. */
function noise(key: string): number {
	let h = 2166136261;
	for (let i = 0; i < key.length; i += 1) {
		h ^= key.charCodeAt(i);
		h = Math.imul(h, 16777619);
	}
	return ((h >>> 0) % 10000) / 10000;
}

/** Covers other guests already hold, shaped by weekday and hour like a real diary. */
function seededCovers(iso: string, time: string, seating: Seating): number {
	const day = parseIso(iso).getDay();
	const hour = Number(time.slice(0, 2)) + Number(time.slice(3)) / 60;
	const dayLoad = [0.7, 0, 0.35, 0.45, 0.6, 0.85, 0.9][day];
	const peak = hour >= 19 && hour <= 20.5 ? 1.15 : hour < 18.5 && hour > 15 ? 0.6 : hour < 15 ? 0.8 : 0.85;
	const load = Math.min(1, dayLoad * peak * (0.55 + 0.6 * noise(`${iso}|${time}|${seating.id}`)));
	return Math.round(seating.capacity * load);
}

export function readReservations(): Reservation[] {
	try {
		const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
		return Array.isArray(parsed) ? (parsed as Reservation[]) : [];
	} catch {
		return [];
	}
}

export function writeReservations(list: Reservation[]): void {
	localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

export function seatingById(id: string): Seating | undefined {
	return SEATINGS.find((seating) => seating.id === id);
}

export function today(now = new Date()): Date {
	return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

export function lastBookableDate(now = new Date()): Date {
	const last = today(now);
	last.setDate(last.getDate() + BOOKING_WINDOW_DAYS);
	return last;
}

/** Every slot for a date with its state for this party and seating. */
export function slotsFor(iso: string, party: number, seatingId: SeatingId, held = readReservations(), now = new Date()): Slot[] {
	const date = parseIso(iso);
	const seating = seatingById(seatingId) ?? SEATINGS[0];
	const isToday = iso === isoDate(now);
	const nowMin = now.getHours() * 60 + now.getMinutes();
	const sameDay = held.filter((r) => r.date === iso);

	return serviceTimes(date).map(({ time, service }) => {
		const slotMin = Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
		if (date < today(now) || (isToday && slotMin - nowMin < LEAD_MINUTES)) return { time, service, state: "past", remaining: 0 };

		let remaining: number;
		if (seating.id === "private") {
			// One party per sitting: brunch or dinner, and the simulated diary books about a third of sittings.
			const taken = sameDay.some((r) => r.seating === "private" && serviceOf(date, r.time) === service) || noise(`${iso}|${service}|private`) < 0.32;
			remaining = taken ? 0 : seating.capacity;
		} else {
			const mine = sameDay.filter((r) => r.seating === seating.id && r.time === time).reduce((sum, r) => sum + r.party, 0);
			remaining = Math.max(0, seating.capacity - seededCovers(iso, time, seating) - mine);
		}

		const fits = remaining >= party && party >= seating.minParty && party <= seating.maxParty;
		const state: SlotState = !fits ? "full" : seating.id !== "private" && remaining - party < 4 ? "low" : "open";
		return { time, service, state, remaining };
	});
}

function serviceOf(date: Date, time: string): "brunch" | "dinner" {
	return serviceTimes(date).find((slot) => slot.time === time)?.service ?? "dinner";
}

/** Why a date cannot be chosen, or null when at least one slot fits. */
export function dateStatus(iso: string, party: number, seatingId: SeatingId, held = readReservations(), now = new Date()): "closed" | "past" | "beyond" | "full" | null {
	const date = parseIso(iso);
	if (date < today(now)) return "past";
	if (date > lastBookableDate(now)) return "beyond";
	if (date.getDay() === 1) return "closed";
	const slots = slotsFor(iso, party, seatingId, held, now);
	return slots.some((slot) => slot.state === "open" || slot.state === "low") ? null : "full";
}

export function newReservationId(): string {
	const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
	const bytes = crypto.getRandomValues(new Uint8Array(6));
	return `ARG-${Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("")}`;
}

export function formatLongDate(iso: string): string {
	return new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(parseIso(iso));
}

export function formatShortDate(iso: string): string {
	return new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short" }).format(parseIso(iso));
}

/** Minutes a table is kept for each service, used for calendar files. */
export function sittingMinutes(seating: SeatingId, time: string): number {
	if (Number(time.slice(0, 2)) < 15) return 150;
	return seating === "private" ? 210 : 120;
}

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
/** Indonesian numbers: +62 or 0, then 8 to 13 more digits; spaces and dashes are ignored. */
export const PHONE_PATTERN = /^(\+62|62|0)\d{8,13}$/;

export function normalisePhone(value: string): string {
	return value.replace(/[\s()-]/g, "");
}
