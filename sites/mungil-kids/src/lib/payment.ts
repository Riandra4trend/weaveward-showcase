/**
 * The simulated payment flow: methods, banks, e-wallets, card checks, virtual
 * account numbers and a QRIS-style payload. Nothing here talks to a payment
 * provider; every payment is a demo.
 */
import type { PaymentMethod } from "./store";

export interface MethodInfo {
	id: PaymentMethod;
	label: string;
	detail: string;
	/** Minutes the customer has to pay before the order expires. */
	minutes: number;
}

export const METHODS: MethodInfo[] = [
	{ id: "qris", label: "QRIS", detail: "Scan with any banking or e-wallet app", minutes: 15 },
	{ id: "va", label: "Bank virtual account", detail: "BCA, Mandiri, BNI or BRI, checked automatically", minutes: 24 * 60 },
	{ id: "ewallet", label: "E-wallet", detail: "GoPay, OVO, DANA or ShopeePay", minutes: 10 },
	{ id: "card", label: "Credit or debit card", detail: "Visa, Mastercard or JCB with 3-D Secure", minutes: 5 },
	{ id: "cod", label: "Cash on delivery", detail: "Jakarta, Bogor, Depok, Tangerang, Bekasi and Bandung", minutes: 0 },
];

export function methodInfo(id: PaymentMethod): MethodInfo {
	return METHODS.find((method) => method.id === id) ?? METHODS[0]!;
}

export type BankId = "bca" | "mandiri" | "bni" | "bri";

export interface BankInfo {
	id: BankId;
	label: string;
	/** Company code put in front of the customer number. */
	prefix: string;
	steps: { channel: string; items: string[] }[];
}

export const BANKS: BankInfo[] = [
	{
		id: "bca",
		label: "BCA",
		prefix: "39108",
		steps: [
			{ channel: "ATM BCA", items: ["Insert your card and enter your PIN", "Choose Other transactions, then Transfer, then To BCA Virtual Account", "Enter the virtual account number above", "Check that the name reads MUNGIL and the amount matches", "Confirm and keep the receipt"] },
			{ channel: "BCA mobile", items: ["Open the app and log in to m-BCA", "Choose m-Transfer, then BCA Virtual Account", "Paste the virtual account number", "Check the name and amount, then tap OK", "Enter your m-BCA PIN to pay"] },
			{ channel: "KlikBCA internet banking", items: ["Log in to KlikBCA Individual", "Choose Fund transfer, then Transfer to BCA Virtual Account", "Enter the virtual account number", "Check the details and confirm with your KeyBCA token"] },
		],
	},
	{
		id: "mandiri",
		label: "Mandiri",
		prefix: "89608",
		steps: [
			{ channel: "ATM Mandiri", items: ["Insert your card and enter your PIN", "Choose Pay or Buy, then Others, then Multi Payment", "Enter company code 89608, then the virtual account number", "Check the name and amount, then press 1 and Yes", "Keep the receipt"] },
			{ channel: "Livin' by Mandiri", items: ["Log in and choose Pay, then E-commerce", "Search for MUNGIL or paste the virtual account number", "Check the amount and tap Continue", "Enter your MPIN to pay"] },
			{ channel: "Mandiri internet banking", items: ["Log in and choose Payment, then Multi Payment", "Choose the service provider MUNGIL", "Enter the virtual account number and continue", "Confirm with your token code"] },
		],
	},
	{
		id: "bni",
		label: "BNI",
		prefix: "8277",
		steps: [
			{ channel: "ATM BNI", items: ["Insert your card and enter your PIN", "Choose Other menu, then Transfer, then Virtual Account Billing", "Enter the virtual account number", "Check the name and amount, then confirm"] },
			{ channel: "BNI Mobile Banking", items: ["Log in and choose Transfer, then Virtual Account Billing", "Paste the virtual account number", "Check the details and enter your transaction password"] },
			{ channel: "BNI internet banking", items: ["Log in and choose Transfer, then Virtual Account Billing", "Enter the virtual account number", "Confirm with your BNI e-Secure code"] },
		],
	},
	{
		id: "bri",
		label: "BRI",
		prefix: "26208",
		steps: [
			{ channel: "ATM BRI", items: ["Insert your card and enter your PIN", "Choose Other transactions, then Payment, then Others, then BRIVA", "Enter the BRIVA number", "Check the name and amount, then choose Yes"] },
			{ channel: "BRImo", items: ["Log in and choose BRIVA", "Paste the BRIVA number and tap Continue", "Check the details and enter your PIN"] },
			{ channel: "BRI internet banking", items: ["Log in and choose Payment, then BRIVA", "Enter the BRIVA number", "Confirm with your password and mToken"] },
		],
	},
];

export function bankInfo(id: string): BankInfo {
	return BANKS.find((bank) => bank.id === id) ?? BANKS[0]!;
}

export type WalletId = "gopay" | "ovo" | "dana" | "shopeepay";

export interface WalletInfo {
	id: WalletId;
	label: string;
	/** How the payment request reaches the customer. */
	flow: "push" | "deeplink";
	steps: string[];
}

export const WALLETS: WalletInfo[] = [
	{ id: "gopay", label: "GoPay", flow: "deeplink", steps: ["Tap Open GoPay on this phone, or scan the code on another device", "Check that the merchant reads MUNGIL and the amount matches", "Tap Pay and enter your GoPay PIN"] },
	{ id: "ovo", label: "OVO", flow: "push", steps: ["Open the OVO app on the phone registered to your number", "Tap the payment notification from MUNGIL", "Check the amount and tap Pay"] },
	{ id: "dana", label: "DANA", flow: "deeplink", steps: ["Tap Open DANA to continue in the app", "Log in with your DANA PIN", "Check the amount and confirm the payment"] },
	{ id: "shopeepay", label: "ShopeePay", flow: "deeplink", steps: ["Tap Open ShopeePay to continue in the app", "Check the merchant and amount", "Tap Pay Now and enter your PIN"] },
];

export function walletInfo(id: string): WalletInfo {
	return WALLETS.find((wallet) => wallet.id === id) ?? WALLETS[0]!;
}

/* ---------- cards ---------- */

export function digitsOnly(value: string): string {
	return value.replace(/\D/g, "");
}

/** The Luhn checksum every card number must pass. */
export function luhnValid(number: string): boolean {
	const digits = digitsOnly(number);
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

export function cardBrand(number: string): string {
	const digits = digitsOnly(number);
	if (/^4/.test(digits)) return "Visa";
	if (/^(5[1-5]|2[2-7])/.test(digits)) return "Mastercard";
	if (/^35/.test(digits)) return "JCB";
	if (/^3[47]/.test(digits)) return "American Express";
	return "Card";
}

/** Groups card digits in fours as the customer types. */
export function formatCardNumber(value: string): string {
	return digitsOnly(value).slice(0, 19).replace(/(\d{4})(?=\d)/g, "$1 ");
}

/** Checks an MM/YY expiry that has not passed yet. */
export function expiryValid(value: string, now = new Date()): boolean {
	const match = /^(\d{2})\s*\/\s*(\d{2})$/.exec(value.trim());
	if (!match) return false;
	const month = Number(match[1]);
	const year = 2000 + Number(match[2]);
	if (month < 1 || month > 12) return false;
	const endOfMonth = new Date(year, month, 0, 23, 59, 59);
	return endOfMonth >= now && year <= now.getFullYear() + 15;
}

/* ---------- references ---------- */

/** A virtual account number: the bank prefix and the customer's phone digits. */
export function vaNumber(bank: BankId, phone: string): string {
	const info = bankInfo(bank);
	const tail = digitsOnly(phone).replace(/^62/, "0").slice(-11).padStart(11, "0");
	return `${info.prefix}${tail}`;
}

export function groupDigits(value: string): string {
	return value.replace(/(\d{4})(?=\d)/g, "$1 ");
}

export function orderNumber(now = new Date()): string {
	const stamp = `${String(now.getFullYear()).slice(2)}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
	return `MG-${stamp}-${String(Math.floor(1000 + Math.random() * 9000))}`;
}

export function trackingNumber(courierId: string, orderNo: string): string {
	const prefix = { "jne-reg": "JN", "jne-yes": "JY", jnt: "JT", sicepat: "SC", anteraja: "AA", gosend: "GK", grab: "GX" }[courierId] ?? "MG";
	return `${prefix}${digitsOnly(orderNo).padEnd(10, "7").slice(0, 10)}`;
}

function tlv(id: string, value: string): string {
	return `${id}${String(value.length).padStart(2, "0")}${value}`;
}

function crc16(payload: string): string {
	let crc = 0xffff;
	for (let index = 0; index < payload.length; index += 1) {
		crc ^= payload.charCodeAt(index) << 8;
		for (let bit = 0; bit < 8; bit += 1) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
	}
	return crc.toString(16).toUpperCase().padStart(4, "0");
}

/**
 * A QRIS-shaped EMVCo payload with the amount and order number. The merchant
 * fields are fictional, so no banking app can pay it.
 */
export function qrisPayload(amount: number, reference: string): string {
	const body = [
		tlv("00", "01"),
		tlv("01", "12"),
		tlv("26", tlv("00", "ID.EXAMPLE.DEMO") + tlv("01", "936000000000000000") + tlv("02", "MUNGILDEMO") + tlv("03", "UMI")),
		tlv("52", "5641"),
		tlv("53", "360"),
		tlv("54", String(amount)),
		tlv("58", "ID"),
		tlv("59", "MUNGIL DEMO"),
		tlv("60", "JAKARTA BARAT"),
		tlv("62", tlv("01", reference)),
	].join("");
	const withCrc = `${body}6304`;
	return `${withCrc}${crc16(withCrc)}`;
}

export function countdownText(ms: number): string {
	const total = Math.max(0, Math.floor(ms / 1000));
	const hours = Math.floor(total / 3600);
	const minutes = Math.floor((total % 3600) / 60);
	const seconds = total % 60;
	const pad = (value: number) => String(value).padStart(2, "0");
	return hours ? `${pad(hours)}:${pad(minutes)}:${pad(seconds)}` : `${pad(minutes)}:${pad(seconds)}`;
}
