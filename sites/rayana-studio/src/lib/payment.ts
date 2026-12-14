/**
 * Simulated payment methods: labels, time limits, virtual account numbers,
 * bank instructions and card checks. Nothing here talks to a payment provider.
 */

export type MethodId = "qris" | "va" | "ewallet" | "card" | "cod";
export type BankId = "bca" | "mandiri" | "bni" | "bri";
export type WalletId = "gopay" | "ovo" | "dana" | "shopeepay";

export interface Method {
	id: MethodId;
	label: string;
	note: string;
	/** Minutes the customer has to pay; COD has no limit. */
	minutes: number;
}

export const METHODS: Method[] = [
	{ id: "qris", label: "QRIS", note: "Scan with any banking or e-wallet app", minutes: 15 },
	{ id: "va", label: "Bank virtual account", note: "BCA, Mandiri, BNI or BRI", minutes: 24 * 60 },
	{ id: "ewallet", label: "E-wallet", note: "GoPay, OVO, DANA or ShopeePay", minutes: 10 },
	{ id: "card", label: "Credit or debit card", note: "Visa and Mastercard with 3-D Secure", minutes: 5 },
	{ id: "cod", label: "Cash on delivery (COD)", note: "J&T Express or SiCepat, orders up to Rp 1.000.000", minutes: 0 },
];

export const methodById = (id: MethodId) => METHODS.find((m) => m.id === id) ?? METHODS[0];

export interface Bank {
	id: BankId;
	name: string;
	/** The fictional company code the VA number starts with. */
	prefix: string;
	app: string;
	internet: string;
}

export const BANKS: Bank[] = [
	{ id: "bca", name: "BCA", prefix: "39108", app: "BCA mobile", internet: "KlikBCA" },
	{ id: "mandiri", name: "Mandiri", prefix: "88908", app: "Livin' by Mandiri", internet: "Mandiri Internet Banking" },
	{ id: "bni", name: "BNI", prefix: "8808", app: "BNI Mobile Banking", internet: "BNI Internet Banking" },
	{ id: "bri", name: "BRI", prefix: "26108", app: "BRImo", internet: "BRI Internet Banking" },
];

export const bankById = (id: string) => BANKS.find((b) => b.id === id) ?? BANKS[0];

export interface Wallet {
	id: WalletId;
	name: string;
	/** How the request reaches the customer. */
	flow: "push" | "deeplink";
}

export const WALLETS: Wallet[] = [
	{ id: "gopay", name: "GoPay", flow: "deeplink" },
	{ id: "ovo", name: "OVO", flow: "push" },
	{ id: "dana", name: "DANA", flow: "deeplink" },
	{ id: "shopeepay", name: "ShopeePay", flow: "deeplink" },
];

export const walletById = (id: string) => WALLETS.find((w) => w.id === id) ?? WALLETS[0];

/** A VA number: the bank prefix followed by the customer's phone digits, padded to 16 digits. */
export function vaNumber(bank: Bank, phone: string): string {
	const digits = phone.replace(/\D/g, "").replace(/^62/, "0").slice(-11);
	return `${bank.prefix}${digits}`.padEnd(16, "0").slice(0, 16);
}

/** Groups digits in fours for reading aloud: 3910 8081 2345 6789. */
export const groupDigits = (value: string) => value.replace(/(\d{4})(?=\d)/g, "$1 ");

export interface InstructionGroup {
	title: string;
	steps: string[];
}

/** ATM, mobile banking and internet banking steps for a bank's virtual account. */
export function vaInstructions(bank: Bank, va: string, amount: string): InstructionGroup[] {
	const menu = bank.id === "bca" ? "BCA Virtual Account" : bank.id === "mandiri" ? "Multipayment" : "Virtual Account";
	return [
		{
			title: `${bank.name} ATM`,
			steps: [
				`Insert your ${bank.name} card and enter your PIN`,
				`Choose Other transactions, then Transfer, then ${menu}`,
				`Enter the virtual account number ${va}`,
				`Check that the name reads Rayana Studio and the amount is ${amount}`,
				"Confirm and keep the receipt",
			],
		},
		{
			title: bank.app,
			steps: [
				`Open ${bank.app} and log in`,
				`Choose Transfer, then ${menu}`,
				`Enter or paste ${va}`,
				`Check the name Rayana Studio and the amount ${amount}`,
				"Confirm with your PIN; payment is detected within a minute",
			],
		},
		{
			title: bank.internet,
			steps: [
				`Log in to ${bank.internet}`,
				`Choose Funds transfer, then ${menu}`,
				`Enter ${va} and continue`,
				`Check the amount ${amount} and confirm with your token or OTP`,
			],
		},
	];
}

/** The Luhn checksum every real card number passes. */
export function luhnValid(number: string): boolean {
	const digits = number.replace(/\D/g, "");
	if (digits.length < 13 || digits.length > 19) return false;
	let sum = 0;
	for (let i = 0; i < digits.length; i += 1) {
		let digit = Number(digits[digits.length - 1 - i]);
		if (i % 2 === 1) {
			digit *= 2;
			if (digit > 9) digit -= 9;
		}
		sum += digit;
	}
	return sum % 10 === 0;
}

/** Validates MM/YY and checks the card has not expired by the end of that month. */
export function expiryValid(value: string, now = new Date()): boolean {
	const match = value.match(/^(\d{2})\s*\/\s*(\d{2})$/);
	if (!match) return false;
	const month = Number(match[1]);
	const year = 2000 + Number(match[2]);
	if (month < 1 || month > 12) return false;
	return new Date(year, month, 1) > now;
}

export function cardBrand(number: string): string {
	const digits = number.replace(/\D/g, "");
	if (/^4/.test(digits)) return "Visa";
	if (/^(5[1-5]|2[2-7])/.test(digits)) return "Mastercard";
	return "Card";
}

/** The one-time code accepted by the simulated 3-D Secure step. */
export const DEMO_OTP = "123456";
