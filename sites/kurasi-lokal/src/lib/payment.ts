/**
 * Simulated payment methods: labels, validity windows, virtual account numbers,
 * per-bank instructions, card checks and the order status timeline. Nothing here
 * talks to a payment provider; every step is a demo.
 */
import type { Order, PaymentMethod } from "./store";

export const BANKS = ["BCA", "Mandiri", "BNI", "BRI"] as const;
export const WALLETS = ["GoPay", "OVO", "DANA", "ShopeePay"] as const;
export type Bank = (typeof BANKS)[number];
export type Wallet = (typeof WALLETS)[number];

/** Minutes a payment stays open before it expires. */
export const VALIDITY: Record<Exclude<PaymentMethod, "cod">, number> = {
	qris: 15,
	va: 24 * 60,
	ewallet: 15,
	card: 10,
};

export const METHOD_LABEL: Record<PaymentMethod, string> = {
	qris: "QRIS",
	va: "Bank virtual account",
	ewallet: "E-wallet",
	card: "Credit or debit card",
	cod: "Cash on delivery",
};

/** Company codes are fictional prefixes; the rest of the number comes from the order. */
const VA_PREFIX: Record<Bank, string> = { BCA: "39871", Mandiri: "88608", BNI: "98820", BRI: "26215" };

export function vaNumber(bank: Bank, orderNumber: string, phone: string): string {
	const digits = `${orderNumber.replace(/\D/g, "")}${phone.replace(/\D/g, "")}`.slice(-11).padStart(11, "0");
	return `${VA_PREFIX[bank]}${digits}`;
}

export function formatVa(value: string): string {
	return value.replace(/(\d{4})(?=\d)/g, "$1 ");
}

export interface Instruction {
	channel: string;
	steps: string[];
}

/** Step-by-step payment instructions per bank, in the order each channel shows its menus. */
export function vaInstructions(bank: Bank, va: string, amount: string): Instruction[] {
	const app = { BCA: "BCA mobile", Mandiri: "Livin' by Mandiri", BNI: "BNI Mobile Banking", BRI: "BRImo" }[bank];
	const web = { BCA: "KlikBCA", Mandiri: "Mandiri Internet Banking", BNI: "BNI Internet Banking", BRI: "BRI Internet Banking" }[bank];
	const menu = { BCA: "m-Transfer, then BCA Virtual Account", Mandiri: "Pay, then Multipayment, then search Kurasi", BNI: "Transfer, then Virtual Account Billing", BRI: "Payment, then BRIVA" }[bank];
	return [
		{
			channel: "ATM",
			steps: [
				`Insert your ${bank} card and enter your PIN`,
				bank === "BCA" ? "Choose Other Transactions, then Transfer, then BCA Virtual Account" : bank === "Mandiri" ? "Choose Pay/Purchase, then Multipayment" : bank === "BNI" ? "Choose Other Menu, then Transfer, then Virtual Account Billing" : "Choose Other Transactions, then Payment, then BRIVA",
				`Enter the virtual account number ${va}`,
				`Check that the name shows Kurasi and the amount is ${amount}`,
				"Confirm and keep the receipt",
			],
		},
		{
			channel: "Mobile banking",
			steps: [`Open ${app} and sign in`, `Choose ${menu}`, `Enter ${va}`, `Check the name Kurasi and the amount ${amount}`, "Confirm with your PIN"],
		},
		{
			channel: "Internet banking",
			steps: [`Sign in to ${web}`, "Choose Transfer or Payment, then Virtual Account", `Enter ${va}`, `Check the amount ${amount}`, "Confirm with your token or OTP"],
		},
	];
}

/** Luhn checksum for card numbers. */
export function luhn(number: string): boolean {
	const digits = number.replace(/\D/g, "");
	if (digits.length < 13 || digits.length > 19) return false;
	let sum = 0;
	let double = false;
	for (let i = digits.length - 1; i >= 0; i -= 1) {
		let digit = Number(digits[i]);
		if (double) {
			digit *= 2;
			if (digit > 9) digit -= 9;
		}
		sum += digit;
		double = !double;
	}
	return sum % 10 === 0;
}

export function cardNetwork(number: string): string {
	const digits = number.replace(/\D/g, "");
	if (/^4/.test(digits)) return "Visa";
	if (/^(5[1-5]|2[2-7])/.test(digits)) return "Mastercard";
	if (/^35/.test(digits)) return "JCB";
	return "Card";
}

/** "MM/YY" in the future, checked against the current month. */
export function expiryValid(value: string, now = new Date()): boolean {
	const match = /^(\d{2})\s*\/\s*(\d{2})$/.exec(value.trim());
	if (!match) return false;
	const month = Number(match[1]);
	const year = 2000 + Number(match[2]);
	if (month < 1 || month > 12) return false;
	const lastDay = new Date(year, month, 0, 23, 59, 59);
	return lastDay >= now && year <= now.getFullYear() + 15;
}

/** The payload a QRIS code would carry; a readable demo string, not a real merchant payload. */
export function qrisPayload(order: Order): string {
	return `KURASI-DEMO|${order.number}|IDR${order.total}|NOT-A-REAL-PAYMENT`;
}

export interface TimelineStep {
	label: string;
	detail: string;
	at: Date | null;
	done: boolean;
}

const HOUR = 3_600_000;

/** Order progress based on the time since payment, for the tracking page. */
export function timeline(order: Order, now = new Date()): TimelineStep[] {
	const placed = new Date(order.placedAt);
	const paidAt = order.payment.paidAt ? new Date(order.payment.paidAt) : order.status === "cod" ? placed : null;
	const preorder = order.lines.find((line) => line.preorder)?.preorder ?? null;
	const start = paidAt ?? placed;
	const steps: { label: string; detail: string; offset: number | null }[] = [
		{ label: "Order placed", detail: `Order ${order.number} received`, offset: 0 },
		{
			label: order.status === "cod" ? "Cash on delivery confirmed" : "Payment confirmed",
			detail: order.status === "cod" ? "Pay the courier when it arrives" : `${order.payment.label} payment received`,
			offset: paidAt ? 0 : null,
		},
		{
			label: preorder ? "Waiting for the pre-order batch" : "Packed by the label",
			detail: preorder ? `Estimated ship date ${preorder}` : "Wrapped in cloth at the workshop",
			offset: paidAt ? 3 : null,
		},
		{ label: "Handed to the courier", detail: order.courier.name, offset: paidAt && !preorder ? 20 : null },
		{
			label: "On the way",
			detail: preorder ? `Arrives a few days after the batch ships, ${preorder}` : `Estimated arrival ${order.courier.arrival}`,
			offset: paidAt && !preorder ? 30 : null,
		},
		{ label: "Delivered", detail: `${order.address.city}`, offset: null },
	];
	return steps.map((step) => {
		const at = step.offset === null ? null : new Date((step.offset === 0 && step.label === "Order placed" ? placed : start).getTime() + step.offset * HOUR);
		return { label: step.label, detail: step.detail, at, done: Boolean(at && at <= now) };
	});
}
