/**
 * Display currency for export buyers. Prices are rendered in rupiah with a
 * `data-price` attribute; when a shopper picks SAR or QAR the text is rewritten
 * with an approximate conversion. Checkout always charges rupiah.
 */
import { CURRENCIES, type CurrencyCode } from "../data/site";

export const CURRENCY_KEY = "sekar:currency";
const EVENT = "sekar:currency-change";

export function currentCurrency(): CurrencyCode {
	try {
		const stored = localStorage.getItem(CURRENCY_KEY);
		return CURRENCIES.some((entry) => entry.code === stored) ? (stored as CurrencyCode) : "IDR";
	} catch {
		return "IDR";
	}
}

export function setCurrency(code: CurrencyCode): void {
	try {
		localStorage.setItem(CURRENCY_KEY, code);
	} catch {
		/* Storage unavailable: the switch still applies to this page view. */
	}
	applyCurrency(document, code);
	window.dispatchEvent(new CustomEvent(EVENT, { detail: code }));
}

export function onCurrencyChange(listener: (code: CurrencyCode) => void): void {
	window.addEventListener(EVENT, (event) => listener((event as CustomEvent<CurrencyCode>).detail));
}

const idr = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });

/** Formats a rupiah amount in the chosen display currency. */
export function formatPrice(value: number, code: CurrencyCode = currentCurrency()): string {
	if (code === "IDR") return idr.format(value);
	const entry = CURRENCIES.find((candidate) => candidate.code === code) ?? CURRENCIES[0];
	const converted = value / entry.rate;
	return `${entry.symbol} ${converted.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/** Markup for a client-rendered price that follows the currency switch. */
export function priceTag(value: number, className = ""): string {
	return `<span${className ? ` class="${className}"` : ""} data-price="${value}">${formatPrice(value)}</span>`;
}

/** Rewrites every `[data-price]` inside `root`; elements with `data-price-lock` always show rupiah. */
export function applyCurrency(root: ParentNode = document, code: CurrencyCode = currentCurrency()): void {
	root.querySelectorAll<HTMLElement>("[data-price]").forEach((node) => {
		const value = Number(node.dataset.price);
		if (!Number.isFinite(value)) return;
		node.textContent = formatPrice(value, node.hasAttribute("data-price-lock") ? "IDR" : code);
	});
	document.documentElement.dataset.currency = code;
}
