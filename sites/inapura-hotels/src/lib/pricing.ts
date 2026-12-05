/**
 * Pricing, dates and cancellation rules shared by the static pages and the
 * browser scripts. Everything is deterministic so a price shown on a card is
 * the same price shown at booking.
 */
import type { RegionSlug } from "../data/types";

/** 10 percent service plus 10 percent government tax on top: 21 percent in total. */
export const TAX_RATE = 0.21;

export const DEFAULT_CHECK_IN = "2026-12-18";
export const DEFAULT_CHECK_OUT = "2026-12-21";
export const MAX_NIGHTS = 30;

/* ---------- dates (ISO yyyy-mm-dd, computed in UTC so no timezone drift) ---------- */

export function parseISO(iso: string): Date {
	const [y, m, d] = iso.split("-").map(Number);
	return new Date(Date.UTC(y ?? 1970, (m ?? 1) - 1, d ?? 1, 12));
}

export function toISO(date: Date): string {
	return date.toISOString().slice(0, 10);
}

export function addDays(iso: string, days: number): string {
	const date = parseISO(iso);
	date.setUTCDate(date.getUTCDate() + days);
	return toISO(date);
}

export function nightsBetween(checkIn: string, checkOut: string): number {
	return Math.round((parseISO(checkOut).getTime() - parseISO(checkIn).getTime()) / 86400000);
}

export function isISODate(value: string | null | undefined): value is string {
	return !!value && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(parseISO(value).getTime()) && toISO(parseISO(value)) === value;
}

/** Today's date in the visitor's own calendar. */
export function todayISO(): string {
	const now = new Date();
	return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

const DAY = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
const DAY_YEAR = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const LONG = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const SHORT = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

/** "Fri 18 Dec" */
export const formatDay = (iso: string): string => DAY.format(parseISO(iso)).replace(",", "");
/** "Fri 18 Dec 2026" */
export const formatDayYear = (iso: string): string => DAY_YEAR.format(parseISO(iso)).replace(",", "");
/** "Friday 18 December 2026" */
export const formatLong = (iso: string): string => LONG.format(parseISO(iso)).replace(",", "");
/** "18 Dec" */
export const formatShort = (iso: string): string => SHORT.format(parseISO(iso));

export function formatRange(checkIn: string, checkOut: string): string {
	return `${formatShort(checkIn)} to ${formatShort(checkOut)}`;
}

/**
 * The default stay: the demo's own dates while they are still ahead,
 * otherwise the first Friday at least a week away, for three nights.
 */
export function defaultDates(today: string = todayISO()): { checkIn: string; checkOut: string } {
	if (today < addDays(DEFAULT_CHECK_IN, -1)) return { checkIn: DEFAULT_CHECK_IN, checkOut: DEFAULT_CHECK_OUT };
	let start = addDays(today, 7);
	while (parseISO(start).getUTCDay() !== 5) start = addDays(start, 1);
	return { checkIn: start, checkOut: addDays(start, 3) };
}

/* ---------- money ---------- */

export function roundRupiah(value: number): number {
	return Math.round(value / 1000) * 1000;
}

const RUPIAH = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });
/** Same output as formatRupiah in @showcase/seo, safe to bundle into browser scripts. */
export const rupiah = (value: number): string => RUPIAH.format(value).replace(/\u00a0/g, " ");

/** "Rp 1,4 jt" style short label for map pins. */
export function rupiahShort(value: number): string {
	if (value >= 1_000_000) return `Rp ${(value / 1_000_000).toFixed(value >= 10_000_000 ? 0 : 1).replace(".", ",")} jt`;
	return `Rp ${Math.round(value / 1000)} rb`;
}

/* ---------- nightly rate ---------- */

const LEISURE: RegionSlug[] = ["bali", "lombok", "labuan-bajo", "yogyakarta", "bandung", "malang"];
const WEEKENDER: RegionSlug[] = ["bandung", "malang"];
const ISLAND_SUMMER: RegionSlug[] = ["bali", "lombok", "labuan-bajo"];

function hash(text: string): number {
	let value = 2166136261;
	for (let index = 0; index < text.length; index += 1) {
		value ^= text.charCodeAt(index);
		value = Math.imul(value, 16777619);
	}
	return (value >>> 0) / 4294967295;
}

/** How much one night costs relative to the base rate: weekends, school holidays, year end and Lebaran. */
export function nightFactor(iso: string, region: RegionSlug): number {
	const date = parseISO(iso);
	const weekday = date.getUTCDay();
	const md = iso.slice(5);
	const leisure = LEISURE.includes(region);
	let factor = 1;
	const weekendNight = weekday === 5 || weekday === 6;
	if (weekendNight) factor *= leisure ? (WEEKENDER.includes(region) ? 1.18 : 1.1) : 0.9;
	if (md >= "12-20" || md <= "01-04") factor *= leisure ? 1.28 : 1.05;
	else if (md >= "06-24" && md <= "07-14") factor *= leisure ? 1.15 : 1;
	else if (md >= "07-15" && md <= "08-31" && ISLAND_SUMMER.includes(region)) factor *= 1.1;
	else if (iso >= "2027-03-17" && iso <= "2027-03-24") factor *= leisure ? 1.2 : 0.85;
	factor *= 0.97 + hash(`${iso}:${region}`) * 0.06;
	return factor;
}

/** Pre-tax room-only rate for each night of the stay, rounded to Rp 1.000. */
export function nightlyRates(baseRate: number, region: RegionSlug, checkIn: string, nights: number): number[] {
	return Array.from({ length: nights }, (_, index) => roundRupiah(baseRate * nightFactor(addDays(checkIn, index), region)));
}

/* ---------- rate plans ---------- */

export type PlanId = "room-flex" | "bb-flex" | "bb-saver";

export interface RatePlan {
	id: PlanId;
	name: string;
	breakfast: boolean;
	refundable: boolean;
	payAtHotel: boolean;
}

export interface PricingHotel {
	region: RegionSlug;
	breakfastPerPerson: number;
	breakfastIncluded: boolean;
	payAtHotel: boolean;
	saverDiscount: number;
	cancellation: CancellationPolicy;
}

export function ratePlans(hotel: Pick<PricingHotel, "breakfastIncluded" | "payAtHotel">): RatePlan[] {
	const plans: RatePlan[] = [];
	if (!hotel.breakfastIncluded) {
		plans.push({ id: "room-flex", name: "Room only, flexible", breakfast: false, refundable: true, payAtHotel: hotel.payAtHotel });
	}
	plans.push({ id: "bb-flex", name: "Breakfast included, flexible", breakfast: true, refundable: true, payAtHotel: hotel.payAtHotel });
	plans.push({ id: "bb-saver", name: "Breakfast included, saver", breakfast: true, refundable: false, payAtHotel: false });
	return plans;
}

export function planById(hotel: Pick<PricingHotel, "breakfastIncluded" | "payAtHotel">, id: string | null | undefined): RatePlan {
	const plans = ratePlans(hotel);
	return plans.find((plan) => plan.id === id) ?? plans[0]!;
}

export interface QuoteInput {
	hotel: PricingHotel;
	baseRate: number;
	plan: RatePlan;
	checkIn: string;
	checkOut: string;
	rooms: number;
	adults: number;
	children: number;
}

export interface Quote {
	nights: number;
	/** Pre-tax room charge for all rooms and nights. */
	roomCharge: number;
	/** Pre-tax breakfast charge, 0 when breakfast is not part of the plan or already included. */
	breakfastCharge: number;
	/** Saver discount on the pre-tax amount, as a positive number. */
	discount: number;
	preTax: number;
	tax: number;
	/** All-in total for the whole stay. */
	total: number;
	/** All-in per night for all rooms. */
	perNight: number;
	/** All-in charge of the first night, used by first-night cancellation fees. */
	firstNight: number;
}

export function quote(input: QuoteInput): Quote {
	const { hotel, baseRate, plan, checkIn, checkOut, rooms, adults, children } = input;
	const nights = Math.max(1, nightsBetween(checkIn, checkOut));
	const rates = nightlyRates(baseRate, hotel.region, checkIn, nights);
	const roomCharge = rates.reduce((sum, rate) => sum + rate, 0) * rooms;
	const breakfastGuests = adults + children * 0.5;
	const breakfastCharge = plan.breakfast && !hotel.breakfastIncluded ? roundRupiah(hotel.breakfastPerPerson * breakfastGuests * nights) : 0;
	const gross = roomCharge + breakfastCharge;
	const discount = plan.refundable ? 0 : roundRupiah(gross * hotel.saverDiscount);
	const preTax = gross - discount;
	const tax = roundRupiah(preTax * TAX_RATE);
	const total = preTax + tax;
	const firstNightShare = (rates[0]! * rooms) / Math.max(1, roomCharge);
	return {
		nights,
		roomCharge,
		breakfastCharge,
		discount,
		preTax,
		tax,
		total,
		perNight: roundRupiah(total / nights),
		firstNight: roundRupiah(total * firstNightShare),
	};
}

/* ---------- cancellation ---------- */

export interface CancellationPolicy {
	freeDays: number;
	partialDays: number;
	partialCharge: "first-night" | "half";
}

export interface CancellationStage {
	kind: "free" | "partial" | "none";
	/** Short headline, for example "Free cancellation". */
	title: string;
	/** Who pays what, for example "Full refund of Rp 4.356.000". */
	detail: string;
	/** Last day the stage applies (inclusive, until 23:59 local time); undefined for the final stage. */
	until?: string;
	/** Amount kept by the hotel if cancelled during this stage. */
	fee: number;
}

/**
 * The stages a booking moves through: free, then a partial charge, then no
 * refund. Stages that are already over on `today` are dropped, so a late
 * booking never shows a free window it cannot use.
 */
export function cancellationStages(
	policy: CancellationPolicy,
	refundable: boolean,
	checkIn: string,
	amounts: { total: number; firstNight: number },
	today: string = todayISO(),
): CancellationStage[] {
	if (!refundable) {
		return [{ kind: "none", title: "Non-refundable", detail: `Saver rate: cancelling or changing keeps the full ${rupiah(amounts.total)}`, fee: amounts.total }];
	}
	const partialFee = policy.partialCharge === "first-night" ? amounts.firstNight : roundRupiah(amounts.total / 2);
	const partialLabel = policy.partialCharge === "first-night" ? "first night charged" : "50 percent charged";
	const freeUntil = addDays(checkIn, -policy.freeDays);
	const noRefundFrom = addDays(checkIn, -policy.partialDays);
	const partialLast = addDays(noRefundFrom, -1);
	const stages: CancellationStage[] = [];
	if (today <= freeUntil) {
		stages.push({ kind: "free", title: "Free cancellation", detail: `Full refund of ${rupiah(amounts.total)}`, until: freeUntil, fee: 0 });
	}
	if (partialLast > freeUntil && today <= partialLast) {
		stages.push({
			kind: "partial",
			title: `Partial refund, ${partialLabel}`,
			detail: `You get back ${rupiah(amounts.total - partialFee)}; the hotel keeps ${rupiah(partialFee)}`,
			until: partialLast,
			fee: partialFee,
		});
	}
	stages.push({
		kind: "none",
		title: "No refund",
		detail: `The full ${rupiah(amounts.total)} is kept${policy.partialDays === 0 ? " from check-in day" : ""}`,
		fee: amounts.total,
	});
	return stages;
}

/** One-line summary for cards: "Free cancellation until Tue 15 Dec". */
export function cancellationSummary(policy: CancellationPolicy, refundable: boolean, checkIn: string, today: string = todayISO()): { free: boolean; text: string } {
	if (!refundable) return { free: false, text: "Non-refundable" };
	const freeUntil = addDays(checkIn, -policy.freeDays);
	if (today <= freeUntil) return { free: true, text: `Free cancellation until ${formatDay(freeUntil)}` };
	return { free: false, text: "Partial refund only for these dates" };
}

/** Which stage applies if cancelled today. */
export function feeIfCancelledOn(stages: CancellationStage[], day: string): CancellationStage {
	for (const stage of stages) {
		if (!stage.until || day <= stage.until) return stage;
	}
	return stages[stages.length - 1]!;
}
