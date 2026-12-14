import type { Order, PaymentMethod } from "../db/schema";

export interface PaymentOption {
	id: PaymentMethod;
	group: "ewallet" | "qris" | "va" | "card";
	label: string;
	/** Text mark in the method tile (text only, no third-party logos). */
	mark: string;
	hint: string;
	/** Minutes the shopper has to pay before the order expires. */
	windowMin: number;
}

export const PAYMENT_OPTIONS: PaymentOption[] = [
	{ id: "gopay", group: "ewallet", label: "GoPay", mark: "GOPAY", hint: "Langsung buka aplikasi Gojek", windowMin: 15 },
	{ id: "shopeepay", group: "ewallet", label: "ShopeePay", mark: "SPAY", hint: "Langsung buka aplikasi Shopee", windowMin: 15 },
	{ id: "dana", group: "ewallet", label: "DANA", mark: "DANA", hint: "Buka aplikasi DANA", windowMin: 15 },
	{ id: "ovo", group: "ewallet", label: "OVO", mark: "OVO", hint: "Konfirmasi lewat notifikasi OVO", windowMin: 15 },
	{ id: "qris", group: "qris", label: "QRIS", mark: "QRIS", hint: "Scan dari aplikasi bank / e-wallet apa pun", windowMin: 15 },
	{ id: "va-bca", group: "va", label: "BCA VA", mark: "BCA", hint: "Transfer lewat m-BCA, KlikBCA atau ATM", windowMin: 24 * 60 },
	{ id: "va-mandiri", group: "va", label: "Mandiri VA", mark: "MANDIRI", hint: "Transfer lewat Livin', internet banking atau ATM", windowMin: 24 * 60 },
	{ id: "va-bni", group: "va", label: "BNI VA", mark: "BNI", hint: "Transfer lewat BNI Mobile, internet banking atau ATM", windowMin: 24 * 60 },
	{ id: "va-bri", group: "va", label: "BRI VA", mark: "BRI", hint: "Transfer lewat BRImo, internet banking atau ATM", windowMin: 24 * 60 },
	{ id: "card", group: "card", label: "Kartu kredit / debit", mark: "KARTU", hint: "Visa, Mastercard, JCB dengan verifikasi OTP", windowMin: 15 },
];

export const PAYMENT_MAP = new Map(PAYMENT_OPTIONS.map((option) => [option.id, option]));

export function paymentLabel(id: PaymentMethod): string {
	return PAYMENT_MAP.get(id)?.label ?? id;
}

export const BANK_NAME: Record<string, string> = { "va-bca": "BCA", "va-mandiri": "Mandiri", "va-bni": "BNI", "va-bri": "BRI" };
const VA_PREFIX: Record<string, string> = { "va-bca": "8277", "va-mandiri": "8908", "va-bni": "8808", "va-bri": "2621" };

/** A sixteen-digit virtual account number: bank prefix plus digits derived from the order number. */
export function vaNumber(order: Order): string {
	const prefix = VA_PREFIX[order.payment] ?? "8277";
	const digits = order.id.replace(/\D/g, "");
	const body = `0${digits}`.padEnd(12, "7").slice(0, 12);
	return `${prefix}${body}`;
}

export function groupDigits(value: string): string {
	return value.replace(/(\d{4})(?=\d)/g, "$1 ");
}

export interface Channel {
	name: string;
	steps: string[];
}

/** Step-by-step instructions per bank: mobile banking, internet banking and ATM. */
export function vaChannels(method: PaymentMethod): Channel[] {
	switch (method) {
		case "va-bca":
			return [
				{ name: "m-BCA (BCA mobile)", steps: ["Login ke m-BCA, pilih m-Transfer", "Pilih BCA Virtual Account", "Masukkan nomor VA di atas", "Periksa detail lalu masukkan PIN m-BCA"] },
				{ name: "KlikBCA", steps: ["Login ke KlikBCA Individual", "Pilih Transfer Dana, lalu Transfer ke BCA Virtual Account", "Masukkan nomor VA di atas dan klik Lanjutkan", "Masukkan respon KeyBCA Appli 1 lalu klik Kirim"] },
				{ name: "ATM BCA", steps: ["Masukkan kartu ATM dan PIN", "Pilih Transaksi Lainnya, Transfer, lalu ke Rek BCA Virtual Account", "Masukkan nomor VA di atas lalu tekan Benar", "Periksa nama HOLLM dan nominal, lalu tekan Ya"] },
			];
		case "va-mandiri":
			return [
				{ name: "Livin' by Mandiri", steps: ["Login ke Livin', pilih Bayar", "Cari penyedia jasa HOLLM atau masukkan kode perusahaan 88908", "Masukkan nomor VA di atas", "Periksa detail lalu masukkan PIN Livin'"] },
				{ name: "Mandiri Internet Banking", steps: ["Login ke internet banking Mandiri", "Pilih Bayar, lalu Multi Payment", "Pilih penyedia jasa HOLLM dan masukkan nomor VA", "Konfirmasi dengan token Mandiri"] },
				{ name: "ATM Mandiri", steps: ["Masukkan kartu ATM dan PIN", "Pilih Bayar/Beli, Lainnya, lalu Multi Payment", "Masukkan kode perusahaan 88908 lalu nomor VA", "Periksa detail lalu tekan Ya"] },
			];
		case "va-bni":
			return [
				{ name: "BNI Mobile Banking", steps: ["Login ke BNI Mobile Banking", "Pilih Transfer, lalu Virtual Account Billing", "Masukkan nomor VA di atas", "Periksa detail lalu masukkan password transaksi"] },
				{ name: "BNI Internet Banking", steps: ["Login ke BNI Internet Banking", "Pilih Transfer, lalu Virtual Account Billing", "Masukkan nomor VA dan klik Lanjut", "Masukkan kode otentikasi token"] },
				{ name: "ATM BNI", steps: ["Masukkan kartu ATM dan PIN", "Pilih Menu Lain, Transfer, lalu Virtual Account Billing", "Masukkan nomor VA di atas", "Periksa detail lalu tekan Ya"] },
			];
		case "va-bri":
			return [
				{ name: "BRImo", steps: ["Login ke BRImo, pilih BRIVA", "Masukkan nomor VA di atas", "Periksa nama HOLLM dan nominal", "Masukkan PIN BRImo"] },
				{ name: "BRI Internet Banking", steps: ["Login ke internet banking BRI", "Pilih Pembayaran, lalu BRIVA", "Masukkan nomor VA dan klik Kirim", "Masukkan password dan mToken"] },
				{ name: "ATM BRI", steps: ["Masukkan kartu ATM dan PIN", "Pilih Transaksi Lain, Pembayaran, Lainnya, lalu BRIVA", "Masukkan nomor VA di atas", "Periksa detail lalu tekan Ya"] },
			];
		default:
			return [];
	}
}

/** Luhn checksum for card numbers. */
export function luhnValid(value: string): boolean {
	const digits = value.replace(/\D/g, "");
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

/** MM/YY that is a real month and not in the past. */
export function expiryValid(value: string, now = Date.now()): boolean {
	const match = /^(\d{2})\s*\/\s*(\d{2})$/.exec(value.trim());
	if (!match) return false;
	const month = Number(match[1]);
	const year = 2000 + Number(match[2]);
	if (month < 1 || month > 12) return false;
	const endOfMonth = new Date(year, month, 0, 23, 59, 59).getTime();
	return endOfMonth >= now;
}

export function cardNetwork(value: string): string {
	const digits = value.replace(/\D/g, "");
	if (/^4/.test(digits)) return "Visa";
	if (/^(5[1-5]|2[2-7])/.test(digits)) return "Mastercard";
	if (/^35/.test(digits)) return "JCB";
	return "Kartu";
}

/** The OTP the simulated 3-D Secure step accepts. Shown on screen because this is a demo. */
export const DEMO_OTP = "123456";
