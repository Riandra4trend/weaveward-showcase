/**
 * Payment methods for the simulated payment flow: labels, payment windows,
 * virtual account numbers and per-bank instructions, e-wallet steps and card
 * validation. Every method is a text label; no third-party logos.
 */
import type { PaymentMethod } from "./store";

export const METHODS: { id: PaymentMethod; label: string; note: string }[] = [
	{ id: "qris", label: "QRIS", note: "Scan with any banking or e-wallet app" },
	{ id: "va", label: "Bank virtual account", note: "BCA, Mandiri, BNI or BRI" },
	{ id: "ewallet", label: "E-wallet", note: "GoPay, OVO, DANA or ShopeePay" },
	{ id: "card", label: "Credit or debit card", note: "Visa, Mastercard or JCB, with 3-D Secure" },
	{ id: "cod", label: "Cash on delivery (COD)", note: "Pay the courier in cash, up to Rp 1.000.000" },
];

/** How long each payment stays open, in minutes. */
export const PAYMENT_WINDOW: Record<Exclude<PaymentMethod, "cod">, number> = {
	qris: 15,
	va: 24 * 60,
	ewallet: 15,
	card: 10,
};

export type Bank = "BCA" | "Mandiri" | "BNI" | "BRI";
export const BANKS: Bank[] = ["BCA", "Mandiri", "BNI", "BRI"];

/** Fictional merchant prefixes; digits after them come from the phone number. */
const VA_PREFIX: Record<Bank, string> = { BCA: "39017", Mandiri: "88608", BNI: "98829", BRI: "26215" };

export function vaNumber(bank: Bank, phone: string): string {
	const digits = phone.replace(/\D/g, "").replace(/^62/, "0").slice(-11).padStart(11, "0");
	return `${VA_PREFIX[bank]}${digits}`;
}

export interface Instruction {
	channel: string;
	steps: string[];
}

const BANK_APP: Record<Bank, { mobile: string; internet: string; menu: string }> = {
	BCA: { mobile: "BCA mobile", internet: "KlikBCA", menu: "m-Transfer, then BCA Virtual Account" },
	Mandiri: { mobile: "Livin' by Mandiri", internet: "Mandiri Internet Banking", menu: "Bayar, then Multipayment, then search for GERAK" },
	BNI: { mobile: "BNI Mobile Banking", internet: "BNI Internet Banking", menu: "Transfer, then Virtual Account Billing" },
	BRI: { mobile: "BRImo", internet: "BRI Internet Banking", menu: "BRIVA" },
};

/** ATM, mobile banking and internet banking steps for one bank. */
export function instructionsFor(bank: Bank, va: string, amount: string): Instruction[] {
	const app = BANK_APP[bank];
	return [
		{
			channel: `${bank} ATM`,
			steps: [
				`Insert your ${bank} card and enter your PIN`,
				bank === "BCA" ? "Choose Other transactions, then Transfer, then To BCA Virtual Account" : bank === "Mandiri" ? "Choose Pay/Purchase, then Multipayment" : bank === "BNI" ? "Choose Other menu, then Transfer, then Virtual Account Billing" : "Choose Other transactions, then Payment, then BRIVA",
				`Enter the virtual account number ${va}`,
				`Check that the name reads GERAK and the amount is ${amount}`,
				"Confirm, and keep the receipt until the order shows as paid",
			],
		},
		{
			channel: app.mobile,
			steps: [
				`Open ${app.mobile} and sign in`,
				`Go to ${app.menu}`,
				`Enter or paste ${va}`,
				`Check the name GERAK and the amount ${amount}, then confirm with your PIN`,
			],
		},
		{
			channel: app.internet,
			steps: [
				`Sign in to ${app.internet} on a computer`,
				`Open the virtual account payment menu (${app.menu})`,
				`Enter ${va} and continue`,
				`Approve with your token or one-time code; the order updates within a minute`,
			],
		},
	];
}

export type Wallet = "GoPay" | "OVO" | "DANA" | "ShopeePay";
export const WALLETS: Wallet[] = ["GoPay", "OVO", "DANA", "ShopeePay"];

/** OVO sends a push request to the phone number; the others open the app through a deeplink. */
export function walletFlow(wallet: Wallet): "push" | "deeplink" {
	return wallet === "OVO" ? "push" : "deeplink";
}

export type CardNetwork = "Visa" | "Mastercard" | "JCB";

export function cardNetwork(digits: string): CardNetwork | null {
	if (/^4/.test(digits)) return "Visa";
	if (/^(5[1-5]|2(2[2-9]|[3-6]\d|7[01]|720))/.test(digits)) return "Mastercard";
	if (/^35(2[89]|[3-8]\d)/.test(digits)) return "JCB";
	return null;
}

/** The Luhn checksum every card number carries. */
export function luhnValid(digits: string): boolean {
	if (!/^\d{13,19}$/.test(digits)) return false;
	let sum = 0;
	for (let index = 0; index < digits.length; index += 1) {
		let digit = Number(digits[digits.length - 1 - index]);
		if (index % 2 === 1) {
			digit *= 2;
			if (digit > 9) digit -= 9;
		}
		sum += digit;
	}
	return sum % 10 === 0;
}

/** An MM/YY expiry that is still valid this month. */
export function expiryValid(value: string, now = new Date()): boolean {
	const match = /^(\d{2})\s*\/\s*(\d{2})$/.exec(value.trim());
	if (!match) return false;
	const month = Number(match[1]);
	const year = 2000 + Number(match[2]);
	if (month < 1 || month > 12) return false;
	const endOfMonth = new Date(year, month, 1);
	return endOfMonth > now && year <= now.getFullYear() + 15;
}

/** The one-time code shown on the demo 3-D Secure step. */
export const DEMO_OTP = "246810";

/** A GERAK order number, for example GR-261214-4821. */
export function orderNumber(now = new Date()): string {
	const stamp = `${String(now.getFullYear()).slice(2)}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
	return `GR-${stamp}-${String(Math.floor(1000 + Math.random() * 9000))}`;
}
