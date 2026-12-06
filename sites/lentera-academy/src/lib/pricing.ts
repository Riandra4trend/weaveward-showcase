/**
 * Prices, instalments, the promo rule and date formatting. Pure functions shared by the
 * pages at build time and the enrolment, compare and dashboard scripts in the browser.
 */

export interface PriceInput {
	format: "live" | "self-paced";
	price: number;
	earlyBird?: { price: number; until: string };
}

export const RULES = {
	promoCode: "LENTERA20",
	promoPercent: 20,
	threeMonthMin: 1_000_000,
	sixMonthMin: 3_000_000,
	sixMonthFeePercent: 4,
} as const;

export type PlanId = "full" | "3" | "6";

export interface PlanQuote {
	id: PlanId;
	label: string;
	months: number;
	/** Every instalment except the last, rounded to the rupiah. */
	monthly: number;
	/** The final instalment, which absorbs the rounding: monthly * (months - 1) + lastMonthly === total. */
	lastMonthly: number;
	total: number;
	fee: number;
	available: boolean;
	/** Why a plan is unavailable, or what it includes. */
	note: string;
}

export function isEarlyBird(course: PriceInput, today: string): boolean {
	return Boolean(course.earlyBird && today <= course.earlyBird.until);
}

/** The price someone enrolling today pays before plans and promo codes. */
export function basePrice(course: PriceInput, today: string): number {
	return isEarlyBird(course, today) && course.earlyBird ? course.earlyBird.price : course.price;
}

/**
 * Full payment, 3 months at 0% and 6 months with a small service fee, computed from any amount.
 * Monthly amounts are rounded to the rupiah; the last instalment absorbs the rounding so totals stay exact.
 */
export function quotePlans(amount: number): PlanQuote[] {
	const sixTotal = amount + Math.round((amount * RULES.sixMonthFeePercent) / 100);
	const threeMonthly = Math.round(amount / 3);
	const sixMonthly = Math.round(sixTotal / 6);
	return [
		{ id: "full", label: "Pay in full", months: 1, monthly: amount, lastMonthly: amount, total: amount, fee: 0, available: true, note: "One payment, lowest total" },
		{
			id: "3",
			label: "3 monthly instalments",
			months: 3,
			monthly: threeMonthly,
			lastMonthly: amount - threeMonthly * 2,
			total: amount,
			fee: 0,
			available: amount >= RULES.threeMonthMin,
			note: amount >= RULES.threeMonthMin ? "0% interest, no service fee" : `Available from ${rupiah(RULES.threeMonthMin)}`,
		},
		{
			id: "6",
			label: "6 monthly instalments",
			months: 6,
			monthly: sixMonthly,
			lastMonthly: sixTotal - sixMonthly * 5,
			total: sixTotal,
			fee: sixTotal - amount,
			available: amount >= RULES.sixMonthMin,
			note: amount >= RULES.sixMonthMin ? `${RULES.sixMonthFeePercent}% service fee included` : `Available from ${rupiah(RULES.sixMonthMin)}`,
		},
	];
}

/** The instalment schedule in words: "3 x Rp 2.000.000", or "2 x Rp 1.583.333, then Rp 1.583.334" when the last one differs. */
export function scheduleText(plan: Pick<PlanQuote, "months" | "monthly" | "lastMonthly">): string {
	if (plan.months <= 1) return `1 x ${rupiah(plan.monthly)}`;
	return plan.lastMonthly === plan.monthly
		? `${plan.months} x ${rupiah(plan.monthly)}`
		: `${plan.months - 1} x ${rupiah(plan.monthly)}, then ${rupiah(plan.lastMonthly)}`;
}

/** The lowest monthly amount a course can be paid in, for "from Rp X a month" labels. */
export function fromMonthly(course: PriceInput, today: string): number | undefined {
	const plans = quotePlans(basePrice(course, today)).filter((plan) => plan.available && plan.id !== "full");
	return plans.length ? Math.min(...plans.map((plan) => plan.monthly)) : undefined;
}

export type PromoResult = { ok: true; percent: number; discount: number; message: string } | { ok: false; message: string };

/** LENTERA20 takes 20% off self-paced courses only. */
export function applyPromo(code: string, course: PriceInput, amount: number): PromoResult {
	const clean = code.trim().toUpperCase();
	if (!clean) return { ok: false, message: "Enter a promo code first." };
	if (clean !== RULES.promoCode) return { ok: false, message: `We do not recognise “${clean}”. Check the spelling and try again.` };
	if (course.format !== "self-paced") {
		return { ok: false, message: `${RULES.promoCode} works on self-paced courses only. Live cohorts have their own early-bird price instead.` };
	}
	const discount = Math.round((amount * RULES.promoPercent) / 100);
	return { ok: true, percent: RULES.promoPercent, discount, message: `${RULES.promoCode} applied: ${RULES.promoPercent}% off this self-paced course.` };
}

export function rupiah(value: number): string {
	return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const parts = (iso: string) => {
	const [year, month, day] = iso.split("-").map(Number);
	return { year, month, day, weekday: new Date(Date.UTC(year, month - 1, day)).getUTCDay() };
};

/** "12 January 2027" */
export function longDate(iso: string): string {
	const { year, month, day } = parts(iso);
	return `${day} ${MONTHS[month - 1]} ${year}`;
}

/** "12 Jan" */
export function shortDate(iso: string): string {
	const { month, day } = parts(iso);
	return `${day} ${MONTHS[month - 1].slice(0, 3)}`;
}

/** "Tue 12 Jan 2027" */
export function dayDate(iso: string): string {
	const { year, month, day, weekday } = parts(iso);
	return `${DAYS[weekday].slice(0, 3)} ${day} ${MONTHS[month - 1].slice(0, 3)} ${year}`;
}

/** "19.00 to 21.30 WIB" */
export function wibRange(start: string, end: string): string {
	return `${start.replace(":", ".")} to ${end.replace(":", ".")} WIB`;
}

/** Whole days from `from` to `to`, both ISO dates. */
export function daysBetween(from: string, to: string): number {
	const a = parts(from);
	const b = parts(to);
	return Math.round((Date.UTC(b.year, b.month - 1, b.day) - Date.UTC(a.year, a.month - 1, a.day)) / 86_400_000);
}

/** Adds days to an ISO date. */
export function addDays(iso: string, days: number): string {
	const { year, month, day } = parts(iso);
	return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}
