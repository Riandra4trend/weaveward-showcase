/**
 * Payment plans and KPR (mortgage) maths shared by the pages and the browser
 * scripts, so a figure on the unit drawer matches the calculator exactly.
 */

export interface PaymentPlan {
	key: "cash" | "cash12" | "cash24" | "kpr";
	name: string;
	short: string;
	discount: number;
	summary: string;
	steps: string[];
}

export const PAYMENT_PLANS: PaymentPlan[] = [
	{
		key: "cash",
		name: "Cash keras",
		short: "Full payment",
		discount: 0.08,
		summary: "Pay the full price within 30 days of booking and take 8 percent off the list price.",
		steps: ["Booking fee on reservation", "Balance within 30 days", "PPJB signed after full payment"],
	},
	{
		key: "cash12",
		name: "Cash bertahap 12x",
		short: "12 instalments",
		discount: 0.05,
		summary: "Twelve equal monthly instalments with no interest and 5 percent off the list price.",
		steps: ["Booking fee on reservation", "12 monthly instalments, no interest", "PPJB signed after the first instalment"],
	},
	{
		key: "cash24",
		name: "Cash bertahap 24x",
		short: "24 instalments",
		discount: 0.02,
		summary: "Twenty-four equal monthly instalments, finishing around handover, with 2 percent off.",
		steps: ["Booking fee on reservation", "24 monthly instalments, no interest", "PPJB signed after the first instalment"],
	},
	{
		key: "kpr",
		name: "KPR inden",
		short: "Mortgage",
		discount: 0,
		summary: "Pay a 20 percent down payment over 6 months; a bank mortgage covers the rest, released to us in stages as construction progresses.",
		steps: ["Booking fee on reservation", "20 percent down payment over 6 months", "80 percent through a bank KPR, subject to approval"],
	},
];

export interface PlanQuote {
	plan: PaymentPlan;
	total: number;
	saving: number;
	/** Cash plans: the monthly instalment; KPR: the monthly down payment instalment. */
	monthly: number;
	months: number;
	note: string;
}

export function quotePlan(plan: PaymentPlan, price: number, bookingFee: number): PlanQuote {
	const total = Math.round(price * (1 - plan.discount));
	const saving = price - total;
	if (plan.key === "cash") {
		return { plan, total, saving, monthly: total - bookingFee, months: 1, note: "Balance due within 30 days" };
	}
	if (plan.key === "kpr") {
		const downPayment = Math.round(price * 0.2);
		return { plan, total, saving, monthly: Math.round((downPayment - bookingFee) / 6), months: 6, note: `Down payment of ${Math.round(0.2 * 100)} percent over 6 months` };
	}
	const months = plan.key === "cash12" ? 12 : 24;
	return { plan, total, saving, monthly: Math.round((total - bookingFee) / months), months, note: `${months} monthly instalments` };
}

/* ---------- KPR ---------- */

export interface KprInput {
	price: number;
	downPaymentPercent: number;
	tenorYears: number;
	fixedRate: number;
	fixedYears: number;
	floatingRate: number;
}

export interface KprYear {
	year: number;
	rate: number;
	monthly: number;
	principal: number;
	interest: number;
	balance: number;
}

export interface KprResult {
	loan: number;
	downPayment: number;
	fixedMonthly: number;
	floatingMonthly: number;
	totalInterest: number;
	totalPaid: number;
	years: KprYear[];
}

/** Standard annuity instalment for a loan over `months` at an annual rate in percent. */
export function annuity(principal: number, annualRate: number, months: number): number {
	if (months <= 0) return 0;
	const r = annualRate / 100 / 12;
	if (r === 0) return principal / months;
	return (principal * r) / (1 - (1 + r) ** -months);
}

/**
 * Fixed-then-floating KPR: the instalment is set on the full tenor at the fixed
 * rate, then recalculated once on the remaining balance and months at the
 * floating rate, which is how Indonesian banks usually reprice.
 */
export function simulateKpr(input: KprInput): KprResult {
	const downPayment = Math.round((input.price * input.downPaymentPercent) / 100);
	const loan = Math.max(0, input.price - downPayment);
	const months = Math.round(input.tenorYears * 12);
	const fixedMonths = Math.min(months, Math.round(input.fixedYears * 12));
	let balance = loan;
	const fixedMonthly = annuity(loan, input.fixedRate, months);
	let floatingMonthly = 0;
	let totalInterest = 0;
	const years: KprYear[] = [];
	let monthly = fixedMonthly;
	let yearRow: KprYear | null = null;

	for (let month = 1; month <= months; month += 1) {
		const isFixed = month <= fixedMonths;
		const rate = isFixed ? input.fixedRate : input.floatingRate;
		if (month === fixedMonths + 1) {
			floatingMonthly = annuity(balance, input.floatingRate, months - fixedMonths);
			monthly = floatingMonthly;
		}
		const interest = (balance * rate) / 100 / 12;
		let principal = monthly - interest;
		if (month === months || principal > balance) principal = balance;
		balance = Math.max(0, balance - principal);
		totalInterest += interest;

		const yearIndex = Math.ceil(month / 12);
		if (!yearRow || yearRow.year !== yearIndex) {
			yearRow = { year: yearIndex, rate, monthly: principal + interest, principal: 0, interest: 0, balance };
			years.push(yearRow);
		}
		yearRow.principal += principal;
		yearRow.interest += interest;
		yearRow.balance = balance;
		yearRow.rate = rate;
	}

	return {
		loan,
		downPayment,
		fixedMonthly,
		floatingMonthly: floatingMonthly || fixedMonthly,
		totalInterest,
		totalPaid: loan + totalInterest,
		years,
	};
}

export const KPR_DEFAULTS: KprInput = {
	price: 2_450_000_000,
	downPaymentPercent: 20,
	tenorYears: 20,
	fixedRate: 4.75,
	fixedYears: 3,
	floatingRate: 10.25,
};
