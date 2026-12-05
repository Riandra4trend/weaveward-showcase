/**
 * Departure availability and per-date prices. The departure list is generated
 * deterministically from the trip and the date, so the calendar, the listing,
 * the planner and the checkout always agree on how many seats are left.
 * This module runs both at build time and in the browser.
 */

export interface PricedTrip {
	slug: string;
	slots: string[];
	capacity: number;
	price: { adult: number; child: number | null; infant: number | null };
	closedWeekdays?: number[];
	closedMonths?: number[];
}

export type DayStatus = "open" | "few" | "soldout" | "closed" | "past";

export interface SlotState {
	time: string;
	seatsLeft: number;
	capacity: number;
	status: "open" | "few" | "soldout";
}

export interface DayState {
	date: string;
	status: DayStatus;
	/** Multiplier on the base price for this date. */
	factor: number;
	/** Why the price moves on this date, if it does. */
	priceNote: string | null;
	adult: number;
	child: number | null;
	infant: number | null;
	slots: SlotState[];
	seatsLeft: number;
}

/** How many days ahead the calendar opens. */
export const BOOKING_WINDOW_DAYS = 180;

/** FNV-1a: a small stable hash so the same trip, date and slot always give the same departure list. */
function hash(text: string): number {
	let value = 0x811c9dc5;
	for (let index = 0; index < text.length; index += 1) {
		value ^= text.charCodeAt(index);
		value = Math.imul(value, 0x01000193);
	}
	return value >>> 0;
}

export function isoDate(date: Date): string {
	const month = String(date.getMonth() + 1).padStart(2, "0");
	const day = String(date.getDate()).padStart(2, "0");
	return `${date.getFullYear()}-${month}-${day}`;
}

export function parseIso(value: string): Date {
	const [year, month, day] = value.split("-").map(Number);
	return new Date(year ?? 1970, (month ?? 1) - 1, day ?? 1);
}

export function addDays(value: string, days: number): string {
	const date = parseIso(value);
	date.setDate(date.getDate() + days);
	return isoDate(date);
}

export function todayIso(): string {
	return isoDate(new Date());
}

/** Peak dates: Christmas and New Year, Idul Fitri school holidays and the July to August high season. */
function priceFactor(date: Date): { factor: number; note: string | null } {
	const month = date.getMonth() + 1;
	const day = date.getDate();
	if ((month === 12 && day >= 20) || (month === 1 && day <= 4)) return { factor: 1.2, note: "Year-end peak" };
	if (month === 7 || month === 8) return { factor: 1.1, note: "High season" };
	const weekday = date.getDay();
	if (weekday === 6 || weekday === 0) return { factor: 1.1, note: "Weekend" };
	return { factor: 1, note: null };
}

/** Rounds to the nearest Rp 5.000 so per-date prices look like prices. */
const round5k = (value: number) => Math.round(value / 5000) * 5000;

export function dayState(trip: PricedTrip, date: string, today: string = todayIso()): DayState {
	const parsed = parseIso(date);
	const { factor, note } = priceFactor(parsed);
	const base = {
		date,
		factor,
		priceNote: note,
		adult: round5k(trip.price.adult * factor),
		child: trip.price.child === null ? null : round5k(trip.price.child * factor),
		infant: trip.price.infant === null ? null : round5k(trip.price.infant * factor),
	};
	const horizon = addDays(today, BOOKING_WINDOW_DAYS);
	if (date <= today || date > horizon) return { ...base, status: "past", slots: [], seatsLeft: 0 };
	const closed = trip.closedWeekdays?.includes(parsed.getDay()) || trip.closedMonths?.includes(parsed.getMonth() + 1);
	if (closed) return { ...base, status: "closed", slots: [], seatsLeft: 0 };

	const demand = factor > 1 ? 0.35 : 0;
	const slots: SlotState[] = trip.slots.map((time) => {
		const roll = hash(`${trip.slug}|${date}|${time}`);
		const fill = ((roll % 1000) / 1000) * 0.85 + demand;
		const soldOut = roll % 17 === 0;
		const booked = soldOut ? trip.capacity : Math.min(trip.capacity, Math.floor(trip.capacity * fill));
		const seatsLeft = trip.capacity - booked;
		return { time, seatsLeft, capacity: trip.capacity, status: seatsLeft === 0 ? "soldout" : seatsLeft <= 3 ? "few" : "open" };
	});
	const seatsLeft = slots.reduce((sum, slot) => sum + slot.seatsLeft, 0);
	const status: DayStatus = seatsLeft === 0 ? "soldout" : slots.every((slot) => slot.status !== "open") ? "few" : "open";
	return { ...base, status, slots, seatsLeft };
}

/** The first bookable date from tomorrow on, or null when the window holds none. */
export function nextOpenDate(trip: PricedTrip, from: string = todayIso()): DayState | null {
	for (let offset = 1; offset <= BOOKING_WINDOW_DAYS; offset += 1) {
		const state = dayState(trip, addDays(from, offset), from);
		if (state.status === "open" || state.status === "few") return state;
	}
	return null;
}

export interface Party {
	adult: number;
	child: number;
	infant: number;
}

export interface AddOnLine {
	id: string;
	name: string;
	price: number;
	per: "person" | "booking";
}

export interface PriceBreakdown {
	lines: { label: string; amount: number }[];
	total: number;
}

/** The checkout total: participants at the date's prices, add-ons and any pickup fee. Nothing else is added. */
export function priceBooking(day: DayState, party: Party, addOns: AddOnLine[], pickupFee: number): PriceBreakdown {
	const lines: { label: string; amount: number }[] = [];
	if (party.adult) lines.push({ label: `${party.adult} × adult`, amount: party.adult * day.adult });
	if (party.child && day.child !== null) lines.push({ label: `${party.child} × child`, amount: party.child * day.child });
	if (party.infant && day.infant !== null) lines.push({ label: `${party.infant} × infant`, amount: party.infant * day.infant });
	const payingHeads = party.adult + party.child;
	for (const addOn of addOns) {
		const amount = addOn.per === "person" ? addOn.price * payingHeads : addOn.price;
		lines.push({ label: addOn.per === "person" ? `${addOn.name} × ${payingHeads}` : addOn.name, amount });
	}
	if (pickupFee) lines.push({ label: "Pickup fee for your area", amount: pickupFee });
	return { lines, total: lines.reduce((sum, line) => sum + line.amount, 0) };
}

/** Short price for calendar cells: 1.650.000 becomes 1,65 jt, 650.000 becomes 650 rb. */
export function shortIdr(value: number): string {
	if (value >= 1_000_000) return `${String(Number((value / 1_000_000).toFixed(2))).replace(".", ",")} jt`;
	return `${Math.round(value / 1000)} rb`;
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** "Sat 20 Dec 2026" */
export function formatDate(value: string, withYear = true): string {
	const date = parseIso(value);
	return `${WEEKDAYS[date.getDay()]} ${date.getDate()} ${MONTHS[date.getMonth()]}${withYear ? ` ${date.getFullYear()}` : ""}`;
}
