/**
 * Payment methods, virtual account instructions, card checks and the order
 * timeline shared by checkout, the payment pages, confirmation and tracking.
 * Nothing here talks to a bank: every payment is simulated.
 */
import type { OrderRecord, PaymentMethod } from "./store";

export const BANKS = ["BCA", "Mandiri", "BNI", "BRI"] as const;
export const WALLETS = ["GoPay", "OVO", "DANA", "ShopeePay"] as const;
export type Bank = (typeof BANKS)[number];
export type Wallet = (typeof WALLETS)[number];

/** COD costs the courier's handling fee. */
export const COD_FEE = 5_000;

/** Minutes to pay before the code or request expires. */
export const PAY_WINDOW: Record<Exclude<PaymentMethod, "cod">, number> = {
	qris: 15,
	va: 24 * 60,
	ewallet: 10,
	card: 15,
};

export const METHOD_LABEL: Record<PaymentMethod, string> = {
	qris: "QRIS",
	va: "Bank virtual account",
	ewallet: "E-wallet",
	card: "Credit or debit card",
	cod: "Cash on delivery",
};

export function paymentLabel(order: Pick<OrderRecord, "method" | "provider" | "cardLast4">): string {
	if (order.method === "va") return `${order.provider} virtual account`;
	if (order.method === "ewallet") return order.provider;
	if (order.method === "card") return order.cardLast4 ? `Card ending ${order.cardLast4}` : "Credit or debit card";
	return METHOD_LABEL[order.method];
}

const VA_PREFIX: Record<Bank, string> = { BCA: "12608", Mandiri: "89608", BNI: "98808", BRI: "26215" };

/** A virtual account number: the bank's merchant prefix and digits from the order number. */
export function vaNumber(bank: Bank, orderNumber: string): string {
	const digits = orderNumber.replace(/\D/g, "").padEnd(11, "7").slice(-11);
	return `${VA_PREFIX[bank]}${digits}`;
}

export function groupDigits(value: string, size = 4): string {
	return value.replace(/(\d{4})(?=\d)/g, size === 4 ? "$1 " : "$1");
}

export interface Instruction {
	title: string;
	steps: string[];
}

/** Step-by-step instructions per bank and channel. */
export function vaInstructions(bank: Bank, va: string): Instruction[] {
	const app = { BCA: "BCA mobile", Mandiri: "Livin' by Mandiri", BNI: "BNI Mobile Banking", BRI: "BRImo" }[bank];
	const web = { BCA: "KlikBCA", Mandiri: "Mandiri Internet Banking", BNI: "BNI Internet Banking", BRI: "BRI Internet Banking" }[bank];
	const menu = { BCA: "m-Transfer, then BCA Virtual Account", Mandiri: "Pay, then Multi Payment", BNI: "Transfer, then Virtual Account Billing", BRI: "Payment, then BRIVA" }[bank];
	return [
		{
			title: `${bank} ATM`,
			steps: [
				`Insert your ${bank} card and enter your PIN`,
				bank === "BCA" ? "Choose Other Transactions, then Transfer, then BCA Virtual Account" : bank === "Mandiri" ? "Choose Pay/Purchase, then Others, then Multi Payment" : bank === "BNI" ? "Choose Others, then Transfer, then Virtual Account Billing" : "Choose Other Transactions, then Payment, then BRIVA",
				`Enter the virtual account number ${va}`,
				"Check that the name shows LELAP HOMEWEAR and the amount matches, then confirm",
				"Keep the receipt until your order shows as paid",
			],
		},
		{
			title: app,
			steps: [`Open ${app} and log in`, `Choose ${menu}`, `Enter ${va} or paste it from the copy button`, "Check the name LELAP HOMEWEAR and the amount", "Confirm with your PIN"],
		},
		{
			title: web,
			steps: [`Log in to ${web}`, `Choose ${menu}`, `Enter the virtual account number ${va}`, "Confirm the amount, then authorise with your token or OTP"],
		},
	];
}

export function walletSteps(wallet: Wallet, phone: string): Instruction {
	const masked = phone.replace(/\d(?=\d{4})/g, "•");
	if (wallet === "OVO") {
		return {
			title: "Approve in OVO",
			steps: [`We sent a payment request to the OVO account on ${masked}`, "Open the OVO notification within 10 minutes", "Check the amount and tap Pay", "Come back here: the order updates once OVO confirms"],
		};
	}
	return {
		title: `Pay with ${wallet}`,
		steps: [`Tap Open ${wallet} above on this phone, or scan the code from another phone`, `${wallet} opens with LELAP HOMEWEAR and the amount filled in`, "Enter your PIN to pay", "Come back here: the order updates once the payment is confirmed"],
	};
}

/** Luhn checksum for card numbers. */
export function luhn(value: string): boolean {
	const digits = value.replace(/\D/g, "");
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

export function cardBrand(value: string): string {
	const digits = value.replace(/\D/g, "");
	if (/^4/.test(digits)) return "Visa";
	if (/^(5[1-5]|2[2-7])/.test(digits)) return "Mastercard";
	if (/^35/.test(digits)) return "JCB";
	return "";
}

/** True when MM/YY is this month or later. */
export function expiryValid(value: string, now = new Date()): boolean {
	const match = value.match(/^(\d{2})\s*\/\s*(\d{2})$/);
	if (!match) return false;
	const month = Number(match[1]);
	const year = 2000 + Number(match[2]);
	if (month < 1 || month > 12) return false;
	return year > now.getFullYear() || (year === now.getFullYear() && month >= now.getMonth() + 1);
}

export function newOrderNumber(now = new Date()): string {
	const stamp = `${String(now.getFullYear()).slice(2)}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
	return `LLP-${stamp}-${String(Math.floor(1000 + Math.random() * 9000))}`;
}

export interface TimelineStep {
	label: string;
	detail: string;
	at: Date | null;
	done: boolean;
}

const HOUR = 3_600_000;

/** The delivery timeline, simulated from when the order was paid (or confirmed for COD). */
export function timeline(order: OrderRecord, now = new Date()): TimelineStep[] {
	const placed = new Date(order.placedAt);
	const start = order.paidAt ? new Date(order.paidAt) : order.method === "cod" ? placed : null;
	const transitDays = Math.max(1, order.courierDays[1]);
	const sameDay = order.courierDays[1] === 0;
	const at = (hours: number) => (start ? new Date(start.getTime() + hours * HOUR) : null);
	const steps: { label: string; detail: string; at: Date | null }[] = [
		{ label: "Order placed", detail: `Order ${order.number} received`, at: placed },
		{
			label: order.method === "cod" ? "Confirmed for cash on delivery" : "Payment confirmed",
			detail: order.method === "cod" ? "We called to confirm the order by WhatsApp" : `Paid by ${paymentLabel(order)}`,
			at: start,
		},
		{ label: "Packed", detail: order.courier.startsWith("GoSend") ? "Packed at our Jakarta Timur stock point" : "Folded, tagged and packed in Denpasar", at: at(sameDay ? 1 : 3) },
		{ label: "Handed to courier", detail: `${order.courier} picked up the parcel`, at: at(sameDay ? 1.5 : 6) },
		{ label: "On the way", detail: order.country === "Indonesia" ? `Travelling to ${order.city}` : `Cleared export, travelling to ${order.city}, ${order.country}`, at: at(sameDay ? 2 : 24) },
		{ label: "Delivered", detail: `Expected ${order.arrival}`, at: at(sameDay ? 3.5 : transitDays * 24 + 8) },
	];
	return steps.map((step) => ({ ...step, done: Boolean(step.at && step.at.getTime() <= now.getTime()) }));
}

/** An air waybill number in the courier's usual format, derived from the order number. */
export function waybill(order: OrderRecord): string {
	const digits = order.number.replace(/\D/g, "");
	if (order.courier.startsWith("J&T")) return `JP${digits.padStart(10, "4")}`;
	if (order.courier.startsWith("SiCepat")) return `0025${digits.padStart(8, "1")}`;
	if (order.courier.startsWith("AnterAja")) return `10000${digits.padStart(9, "2")}`;
	if (order.courier.startsWith("JNE")) return `DPS${digits.padStart(12, "0")}`;
	return `GK-${digits}`;
}
