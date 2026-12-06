/**
 * The demo runs on a fixed business calendar so aging, due dates and month-to-date figures read the same
 * for every visitor. Dates are ISO strings: "2026-12-15" for days, "2026-12-15T09:40" for timestamps.
 */
export const TODAY = "2026-12-15";
export const DATA_START = "2026-08-03";

const DAY = 86_400_000;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function toTime(iso: string): number {
	const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
	return Date.UTC(y ?? 1970, (m ?? 1) - 1, d ?? 1);
}

function fromTime(time: number): string {
	return new Date(time).toISOString().slice(0, 10);
}

export function addDays(iso: string, days: number): string {
	return fromTime(toTime(iso) + days * DAY);
}

/** Whole days from `b` to `a` (positive when `a` is later). */
export function diffDays(a: string, b: string): number {
	return Math.round((toTime(a) - toTime(b)) / DAY);
}

export function dayOfWeek(iso: string): number {
	return new Date(toTime(iso)).getUTCDay();
}

export function isWorkday(iso: string): boolean {
	return dayOfWeek(iso) !== 0;
}

/** Next working day (Monday to Saturday) on or after `iso`. */
export function nextWorkday(iso: string): string {
	let day = iso.slice(0, 10);
	while (!isWorkday(day)) day = addDays(day, 1);
	return day;
}

export function addWorkdays(iso: string, count: number): string {
	let day = iso.slice(0, 10);
	let left = count;
	while (left > 0) {
		day = addDays(day, 1);
		if (isWorkday(day)) left -= 1;
	}
	return day;
}

export function monthKey(iso: string): string {
	return iso.slice(0, 7);
}

export function monthStart(iso: string): string {
	return `${iso.slice(0, 7)}-01`;
}

export function daysInMonth(iso: string): number {
	const [y, m] = iso.split("-").map(Number);
	return new Date(Date.UTC(y ?? 1970, m ?? 1, 0)).getUTCDate();
}

export function monthLabel(key: string, long = false): string {
	const [y, m] = key.split("-").map(Number);
	const name = (long ? MONTHS_LONG : MONTHS)[(m ?? 1) - 1] ?? "";
	return `${name} ${y}`;
}

export function shiftMonth(key: string, delta: number): string {
	const [y, m] = key.split("-").map(Number);
	const date = new Date(Date.UTC(y ?? 1970, (m ?? 1) - 1 + delta, 1));
	return date.toISOString().slice(0, 7);
}

/** "15 Dec 2026" */
export function fmtDate(iso: string | undefined): string {
	if (!iso) return "";
	const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
	return `${d} ${MONTHS[(m ?? 1) - 1]} ${y}`;
}

/** "15 Dec" */
export function fmtDay(iso: string | undefined): string {
	if (!iso) return "";
	const [, m, d] = iso.slice(0, 10).split("-").map(Number);
	return `${d} ${MONTHS[(m ?? 1) - 1]}`;
}

/** "Tue 15 Dec" */
export function fmtWeekday(iso: string): string {
	return `${WEEKDAYS[dayOfWeek(iso)]} ${fmtDay(iso)}`;
}

/** "15 Dec 2026, 09:40" */
export function fmtStamp(stamp: string | undefined): string {
	if (!stamp) return "";
	const time = stamp.length > 10 ? stamp.slice(11, 16) : "";
	return time ? `${fmtDate(stamp)}, ${time}` : fmtDate(stamp);
}

/** A timestamp on the demo calendar day with the visitor's wall-clock time, for new actions. */
export function nowStamp(): string {
	const now = new Date();
	const hh = String(now.getHours()).padStart(2, "0");
	const mm = String(now.getMinutes()).padStart(2, "0");
	return `${TODAY}T${hh}:${mm}`;
}

export function relativeDays(iso: string): string {
	const days = diffDays(TODAY, iso);
	if (days === 0) return "today";
	if (days === 1) return "yesterday";
	if (days === -1) return "tomorrow";
	if (days > 0) return `${days} days ago`;
	return `in ${-days} days`;
}
