/**
 * Simulated payment methods and helpers for checkout, the payment page,
 * confirmation and tracking. Nothing here talks to a payment provider.
 */
import type { OrderRecord, PaymentMethod } from "./types";

export const BANKS = [
	{ id: "BCA", name: "BCA", prefix: "39358" },
	{ id: "Mandiri", name: "Mandiri", prefix: "89608" },
	{ id: "BNI", name: "BNI", prefix: "98827" },
	{ id: "BRI", name: "BRI", prefix: "26215" },
] as const;

export const WALLETS = [
	{ id: "GoPay", name: "GoPay", step: "Open the push notification in your GoPay app, check the amount and confirm with your PIN." },
	{ id: "OVO", name: "OVO", step: "A payment request is sent to the OVO app on the phone number you entered. Open it within the time limit and confirm with your PIN." },
	{ id: "DANA", name: "DANA", step: "Tap Open DANA to switch to the app, check the amount and confirm with your PIN." },
	{ id: "ShopeePay", name: "ShopeePay", step: "Tap Open ShopeePay to switch to the app, check the amount and confirm with your PIN." },
] as const;

export const METHODS: { id: PaymentMethod; label: string; note: string }[] = [
	{ id: "qris", label: "QRIS", note: "Scan with any banking or e-wallet app" },
	{ id: "va", label: "Bank virtual account", note: "BCA, Mandiri, BNI or BRI" },
	{ id: "ewallet", label: "E-wallet", note: "GoPay, OVO, DANA or ShopeePay" },
	{ id: "card", label: "Credit or debit card", note: "Visa, Mastercard or JCB, with 3-D Secure" },
	{ id: "cod", label: "Cash on delivery", note: "Pay the courier in cash, J&T or SiCepat only" },
];

/** Step-by-step virtual account instructions per bank and channel. */
export function vaInstructions(bank: string, va: string): { channel: string; steps: string[] }[] {
	const app: Record<string, string> = { BCA: "BCA mobile", Mandiri: "Livin' by Mandiri", BNI: "BNI Mobile Banking", BRI: "BRImo" };
	const web: Record<string, string> = { BCA: "KlikBCA", Mandiri: "Mandiri Internet Banking", BNI: "BNI Internet Banking", BRI: "BRI Internet Banking" };
	return [
		{
			channel: "ATM",
			steps: [
				`Insert your ${bank} card and enter your PIN`,
				bank === "BCA" ? "Choose Other Transactions, then Transfer, then To BCA Virtual Account" : "Choose Payment or Transfer, then Virtual Account",
				`Enter the virtual account number ${va}`,
				"Check that the name reads Sekar Label and the amount matches, then confirm",
				"Keep the receipt; the order updates within a few minutes",
			],
		},
		{
			channel: "Mobile banking",
			steps: [
				`Log in to ${app[bank] ?? "your mobile banking app"}`,
				bank === "BCA" ? "Tap m-Transfer, then BCA Virtual Account" : "Tap Pay or Transfer, then Virtual Account",
				`Enter or paste ${va}`,
				"Check the name Sekar Label and the amount, then confirm with your PIN",
			],
		},
		{
			channel: "Internet banking",
			steps: [
				`Log in to ${web[bank] ?? "your internet banking"}`,
				"Open Transfer Funds, then Virtual Account",
				`Enter ${va} and continue`,
				"Check the details and confirm with your token or SMS code",
			],
		},
	];
}

export function makeVaNumber(bank: string, phone: string): string {
	const prefix = BANKS.find((entry) => entry.id === bank)?.prefix ?? "88000";
	const digits = phone.replace(/\D/g, "").slice(-11).padStart(11, "0");
	return `${prefix}${digits}`;
}

export function formatVa(va: string): string {
	return va.replace(/(\d{4})(?=\d)/g, "$1 ");
}

/** Luhn check for card numbers. */
export function luhnValid(number: string): boolean {
	const digits = number.replace(/\D/g, "");
	if (digits.length < 13 || digits.length > 19) return false;
	let sum = 0;
	let double = false;
	for (let index = digits.length - 1; index >= 0; index -= 1) {
		let digit = Number(digits[index]);
		if (double) {
			digit *= 2;
			if (digit > 9) digit -= 9;
		}
		sum += digit;
		double = !double;
	}
	return sum % 10 === 0;
}

/** MM/YY in the future (the card is valid through the end of that month). */
export function expiryValid(value: string, now = new Date()): boolean {
	const match = value.replace(/\s/g, "").match(/^(\d{2})\/(\d{2})$/);
	if (!match) return false;
	const month = Number(match[1]);
	const year = 2000 + Number(match[2]);
	if (month < 1 || month > 12) return false;
	const end = new Date(year, month, 1);
	return end > now && year <= now.getFullYear() + 15;
}

export function cardBrand(number: string): string {
	const digits = number.replace(/\D/g, "");
	if (/^4/.test(digits)) return "Visa";
	if (/^(5[1-5]|2[2-7])/.test(digits)) return "Mastercard";
	if (/^35/.test(digits)) return "JCB";
	return "Card";
}

/** Seconds left in the payment window, never below zero. */
export function secondsLeft(order: OrderRecord, now = Date.now()): number {
	return Math.max(0, Math.round((new Date(order.expiresAt).getTime() - now) / 1000));
}

export function formatCountdown(seconds: number): string {
	const minutes = Math.floor(seconds / 60);
	return `${String(minutes).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

/** The QRIS payload is a plain demo string, never a real merchant code. */
export function qrisPayload(order: OrderRecord): string {
	return `DEMO-QRIS|SEKAR LABEL|${order.number}|IDR${order.total}|NOT A REAL PAYMENT`;
}
