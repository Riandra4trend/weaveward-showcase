/**
 * Appointment availability, computed in the browser from each dentist's weekly
 * schedule, the clinic breaks and closures, a deterministic set of slots held by
 * other (simulated) patients, and the bookings saved on this device.
 */
import { CLINICS, CLOSED_DATES, type ClinicSlug } from "../data/clinics";
import { canTreat, DENTISTS, type Dentist } from "../data/dentists";
import { CONSULTATION, TREATMENTS } from "../data/treatments";

export const SLOT_STEP = 30;
export const BOOKING_WINDOW_DAYS = 56;
/** Online bookings need this much notice; anything sooner is a phone call. */
export const LEAD_MINUTES = 90;
const BOOKINGS_KEY = "rekah-bookings";
const DRAFT_KEY = "rekah-booking-draft";
export const BOOKINGS_EVENT = "rekah:bookings-changed";

export interface PatientDetails {
	kind: "new" | "returning";
	name: string;
	phone: string;
	email: string;
	dob: string;
	patientNumber: string;
	notes: string;
	reminder: boolean;
}

export interface Booking {
	ref: string;
	reason: string;
	clinic: ClinicSlug;
	dentist: string;
	date: string;
	time: string;
	minutes: number;
	patient: PatientDetails;
	createdAt: string;
}

export interface Draft {
	reason?: string;
	clinic?: ClinicSlug;
	/** A dentist slug, or "any" for the first available dentist. */
	dentist?: string;
	date?: string;
	time?: string;
	/** The dentist actually assigned to the chosen slot. */
	assigned?: string;
	patient?: Partial<PatientDetails>;
}

export interface ReasonInfo {
	slug: string;
	name: string;
	short: string;
	minutes: number;
	label: string;
	priceFrom: number;
}

export const REASONS: ReasonInfo[] = [
	...TREATMENTS.map((treatment) => ({
		slug: treatment.slug,
		name: treatment.name,
		short: treatment.short,
		minutes: treatment.bookingMinutes,
		label: treatment.bookingLabel,
		priceFrom: treatment.priceFrom,
	})),
	{
		slug: CONSULTATION.slug,
		name: CONSULTATION.name,
		short: CONSULTATION.short,
		minutes: CONSULTATION.bookingMinutes,
		label: CONSULTATION.bookingLabel,
		priceFrom: CONSULTATION.priceFrom,
	},
];

export function getReason(slug: string | undefined): ReasonInfo | undefined {
	return REASONS.find((reason) => reason.slug === slug);
}

/* ---------- time helpers (all in Asia/Jakarta, UTC+7, no daylight saving) ---------- */

const JAKARTA_OFFSET_MINUTES = 7 * 60;

export function toMinutes(time: string): number {
	const [hours, minutes] = time.split(":").map(Number);
	return (hours ?? 0) * 60 + (minutes ?? 0);
}

export function toTime(minutes: number): string {
	return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}

/** The current date key and minute of the day in Jakarta. */
export function jakartaNow(now: Date = new Date()): { date: string; minutes: number } {
	const shifted = new Date(now.getTime() + JAKARTA_OFFSET_MINUTES * 60000);
	return { date: shifted.toISOString().slice(0, 10), minutes: shifted.getUTCHours() * 60 + shifted.getUTCMinutes() };
}

export function addDays(date: string, days: number): string {
	const value = new Date(`${date}T00:00:00Z`);
	value.setUTCDate(value.getUTCDate() + days);
	return value.toISOString().slice(0, 10);
}

export function weekday(date: string): number {
	return new Date(`${date}T00:00:00Z`).getUTCDay();
}

const dateFormat = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const shortFormat = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });

export function formatDate(date: string): string {
	return dateFormat.format(new Date(`${date}T00:00:00Z`));
}

export function formatShortDate(date: string): string {
	return shortFormat.format(new Date(`${date}T00:00:00Z`));
}

/** Lunch is 12:00 to 13:00; on Fridays the break starts at 11:30 for Friday prayers. */
export function breakFor(day: number): [number, number] {
	return day === 5 ? [toMinutes("11:30"), toMinutes("13:00")] : [toMinutes("12:00"), toMinutes("13:00")];
}

export function isClosed(date: string): boolean {
	return CLOSED_DATES.some((closure) => closure.date === date);
}

/* ---------- simulated patients ---------- */

/** FNV-1a, so the same slot is always held by the same simulated patient. */
function hash(text: string): number {
	let value = 0x811c9dc5;
	for (let index = 0; index < text.length; index += 1) {
		value ^= text.charCodeAt(index);
		value = Math.imul(value, 0x01000193);
	}
	return (value >>> 0) / 0xffffffff;
}

/** Roughly a third of each diary is already booked by other patients. */
function heldByOthers(dentist: string, date: string, minutes: number): boolean {
	const block = Math.floor(minutes / 60);
	return hash(`${dentist}|${date}|${block}`) < 0.22 || hash(`${dentist}|${date}|${minutes}`) < 0.14;
}

/* ---------- storage ---------- */

export function loadBookings(): Booking[] {
	try {
		const parsed = JSON.parse(localStorage.getItem(BOOKINGS_KEY) ?? "[]");
		return Array.isArray(parsed) ? (parsed as Booking[]) : [];
	} catch {
		return [];
	}
}

function storeBookings(bookings: Booking[]): void {
	localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
	window.dispatchEvent(new Event(BOOKINGS_EVENT));
}

export function loadDraft(): Draft {
	try {
		const parsed = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? "{}");
		return parsed && typeof parsed === "object" ? (parsed as Draft) : {};
	} catch {
		return {};
	}
}

export function saveDraft(draft: Draft): void {
	localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
}

export function clearDraft(): void {
	localStorage.removeItem(DRAFT_KEY);
}

export function findBooking(ref: string): Booking | undefined {
	return loadBookings().find((booking) => booking.ref === ref);
}

export function cancelBooking(ref: string): void {
	storeBookings(loadBookings().filter((booking) => booking.ref !== ref));
}

/* ---------- availability ---------- */

function overlaps(startA: number, endA: number, startB: number, endB: number): boolean {
	return startA < endB && startB < endA;
}

export function dentistsFor(reason: string, clinic: ClinicSlug): Dentist[] {
	return DENTISTS.filter((dentist) => canTreat(dentist, reason) && dentist.schedule.some((block) => block.clinic === clinic));
}

/** Free start times for one dentist at one clinic on one date. */
export function freeStarts(
	dentist: Dentist,
	clinic: ClinicSlug,
	date: string,
	length: number,
	bookings: Booking[],
	now = jakartaNow(),
): number[] {
	if (isClosed(date) || date < now.date || date > addDays(now.date, BOOKING_WINDOW_DAYS)) return [];
	const day = weekday(date);
	const clinicHours = CLINICS.find((entry) => entry.slug === clinic)?.hours.find((hours) => hours.day === day);
	if (!clinicHours) return [];
	const [breakStart, breakEnd] = breakFor(day);
	const mine = bookings.filter((booking) => booking.dentist === dentist.slug && booking.date === date);
	const earliest = date === now.date ? now.minutes + LEAD_MINUTES : 0;
	const starts: number[] = [];
	for (const block of dentist.schedule) {
		if (block.clinic !== clinic || block.day !== day) continue;
		const open = Math.max(toMinutes(block.start), toMinutes(clinicHours.open));
		const close = Math.min(toMinutes(block.end), toMinutes(clinicHours.close));
		for (let start = open; start + length <= close; start += SLOT_STEP) {
			const end = start + length;
			if (start < earliest) continue;
			if (overlaps(start, end, breakStart, breakEnd)) continue;
			let free = true;
			for (let cell = start; cell < end; cell += SLOT_STEP) {
				if (heldByOthers(dentist.slug, date, cell)) {
					free = false;
					break;
				}
			}
			if (!free) continue;
			if (mine.some((booking) => overlaps(start, end, toMinutes(booking.time), toMinutes(booking.time) + booking.minutes))) continue;
			starts.push(start);
		}
	}
	return starts;
}

export interface SlotOption {
	time: string;
	/** Dentists free at this time, best match first. */
	dentists: string[];
}

export function slotsForDate(
	reason: string,
	clinic: ClinicSlug,
	dentist: string,
	date: string,
	bookings: Booking[] = loadBookings(),
	now = jakartaNow(),
): SlotOption[] {
	const info = getReason(reason);
	if (!info) return [];
	const candidates = dentistsFor(reason, clinic).filter((entry) => dentist === "any" || entry.slug === dentist);
	const byTime = new Map<number, string[]>();
	for (const candidate of candidates) {
		for (const start of freeStarts(candidate, clinic, date, info.minutes, bookings, now)) {
			const list = byTime.get(start) ?? [];
			list.push(candidate.slug);
			byTime.set(start, list);
		}
	}
	return [...byTime.entries()].sort((a, b) => a[0] - b[0]).map(([start, dentists]) => ({ time: toTime(start), dentists }));
}

export interface NextSlot {
	date: string;
	time: string;
	dentist: string;
	clinic: ClinicSlug;
}

export function nextAvailable(
	reason: string,
	clinics: ClinicSlug[],
	dentist = "any",
	bookings: Booking[] = loadBookings(),
	now = jakartaNow(),
): NextSlot | undefined {
	for (let offset = 0; offset <= BOOKING_WINDOW_DAYS; offset += 1) {
		const date = addDays(now.date, offset);
		let best: NextSlot | undefined;
		for (const clinic of clinics) {
			const first = slotsForDate(reason, clinic, dentist, date, bookings, now)[0];
			if (first && (!best || first.time < best.time)) best = { date, time: first.time, dentist: first.dentists[0] ?? "", clinic };
		}
		if (best) return best;
	}
	return undefined;
}

/** Re-checks a slot right before saving, so two tabs can never book the same chair. */
export function isStillFree(candidate: Omit<Booking, "ref" | "createdAt">): boolean {
	const dentist = DENTISTS.find((entry) => entry.slug === candidate.dentist);
	if (!dentist) return false;
	return freeStarts(dentist, candidate.clinic, candidate.date, candidate.minutes, loadBookings()).includes(toMinutes(candidate.time));
}

export function createBooking(candidate: Omit<Booking, "ref" | "createdAt">): Booking | undefined {
	if (!isStillFree(candidate)) return undefined;
	const ref = `RKH-${Date.now().toString(36).slice(-4).toUpperCase()}${Math.floor(Math.random() * 1296)
		.toString(36)
		.toUpperCase()
		.padStart(2, "0")}`;
	const booking: Booking = { ...candidate, ref, createdAt: new Date().toISOString() };
	storeBookings([...loadBookings(), booking]);
	return booking;
}

/* ---------- calendar file ---------- */

function icsEscape(text: string): string {
	return text.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
}

export function bookingIcs(booking: Booking, clinicName: string, address: string, dentistName: string, reasonName: string): string {
	const stamp = (date: string, minutes: number) => `${date.replace(/-/g, "")}T${toTime(minutes).replace(":", "")}00`;
	const start = toMinutes(booking.time);
	const created = new Date(booking.createdAt).toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
	return [
		"BEGIN:VCALENDAR",
		"VERSION:2.0",
		"PRODID:-//Rekah Dental//Booking demo//EN",
		"CALSCALE:GREGORIAN",
		"BEGIN:VTIMEZONE",
		"TZID:Asia/Jakarta",
		"BEGIN:STANDARD",
		"DTSTART:19700101T000000",
		"TZOFFSETFROM:+0700",
		"TZOFFSETTO:+0700",
		"TZNAME:WIB",
		"END:STANDARD",
		"END:VTIMEZONE",
		"BEGIN:VEVENT",
		`UID:${booking.ref}@rekah.example`,
		`DTSTAMP:${created}`,
		`DTSTART;TZID=Asia/Jakarta:${stamp(booking.date, start)}`,
		`DTEND;TZID=Asia/Jakarta:${stamp(booking.date, start + booking.minutes)}`,
		`SUMMARY:${icsEscape(`${reasonName} at ${clinicName}`)}`,
		`LOCATION:${icsEscape(address)}`,
		`DESCRIPTION:${icsEscape(`With ${dentistName}. Booking ${booking.ref}. Demo booking: nothing was booked with a real clinic.`)}`,
		"BEGIN:VALARM",
		"TRIGGER:-PT2H",
		"ACTION:DISPLAY",
		"DESCRIPTION:Dental appointment in 2 hours",
		"END:VALARM",
		"END:VEVENT",
		"END:VCALENDAR",
		"",
	].join("\r\n");
}
