/**
 * Money and tier maths shared by the server-rendered pages and the browser scripts.
 * One rate table converts every displayed rupiah price to ringgit or Singapore dollars.
 */
import { type ResellerTier, TIERS } from "../data/site";

export type CurrencyCode = "IDR" | "MYR" | "SGD";

export interface Currency {
	code: CurrencyCode;
	name: string;
	symbol: string;
	/** Rupiah for one unit of this currency. */
	rupiahPerUnit: number;
	decimals: number;
}

export const CURRENCIES: Record<CurrencyCode, Currency> = {
	IDR: { code: "IDR", name: "Indonesian rupiah", symbol: "Rp", rupiahPerUnit: 1, decimals: 0 },
	MYR: { code: "MYR", name: "Malaysian ringgit", symbol: "RM", rupiahPerUnit: 3_560, decimals: 2 },
	SGD: { code: "SGD", name: "Singapore dollar", symbol: "S$", rupiahPerUnit: 12_150, decimals: 2 },
};

export const CURRENCY_CODES = Object.keys(CURRENCIES) as CurrencyCode[];
export const RATES_UPDATED = "14 December 2026";

const IDR_FORMAT = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });
const DECIMAL_FORMAT = new Intl.NumberFormat("en-MY", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Formats a rupiah amount in the chosen currency, for example `Rp 159.000`, `RM 44.66` or `S$ 13.09`. */
export function formatMoney(rupiah: number, code: CurrencyCode = "IDR"): string {
	const currency = CURRENCIES[code] ?? CURRENCIES.IDR;
	if (currency.code === "IDR") return `Rp ${IDR_FORMAT.format(Math.round(rupiah))}`;
	return `${currency.symbol} ${DECIMAL_FORMAT.format(rupiah / currency.rupiahPerUnit)}`;
}

export const rupiah = (value: number): string => formatMoney(value, "IDR");

/** The tier for a number of pieces; agen pricing is never automatic. */
export function tierFor(pieces: number): ResellerTier {
	const automatic = TIERS.filter((tier) => tier.automatic);
	return automatic.reduce((best, tier) => (pieces >= tier.min ? tier : best), automatic[0]);
}

/** A unit price after a tier discount, rounded to the nearest Rp 100 like a till would. */
export function tierPrice(price: number, discount: number): number {
	return Math.round((price * (100 - discount)) / 100 / 100) * 100;
}

/** The next tier above the current piece count, and how many pieces it needs. */
export function nextTier(pieces: number): { tier: ResellerTier; needed: number } | null {
	const next = TIERS.find((tier) => tier.automatic && tier.min > pieces);
	return next ? { tier: next, needed: next.min - pieces } : null;
}
