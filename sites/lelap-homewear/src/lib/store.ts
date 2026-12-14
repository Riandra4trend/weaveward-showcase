/**
 * Browser state in localStorage: the bag, the wishlist, the display currency and
 * the last order. Lines keep only the SKU, size, colour and quantity; names, prices
 * and thumbnails come from the catalogue JSON every page embeds.
 */
import { POLICY, type ResellerTier } from "../data/site";
import { CURRENCIES, type CurrencyCode, formatMoney, tierFor, tierPrice } from "./pricing";

export interface CatalogColor {
	name: string;
	hex: string;
	thumb: string;
}

export interface CatalogItem {
	sku: string;
	slug: string;
	name: string;
	url: string;
	price: number;
	compareAt: number | null;
	category: string;
	sizes: string[];
	soldOut: string[];
	colors: CatalogColor[];
	thumb: string;
	weight: number;
	stock: number;
	rating: number;
	nursing: boolean;
}

export interface BagLine {
	sku: string;
	size: string;
	color: string;
	qty: number;
}

export interface BagState {
	lines: BagLine[];
	promo: string | null;
}

export type PaymentMethod = "qris" | "va" | "ewallet" | "card" | "cod";
export type OrderStatus = "awaiting-payment" | "paid" | "cod-confirmed";

export interface OrderLine extends BagLine {
	name: string;
	unit: number;
	thumb: string;
	url: string;
}

export interface OrderRecord {
	number: string;
	placedAt: string;
	status: OrderStatus;
	name: string;
	email: string;
	phone: string;
	country: string;
	city: string;
	address: string;
	postcode: string;
	courier: string;
	courierDays: [number, number];
	arrival: string;
	method: PaymentMethod;
	/** Bank for a virtual account, wallet for an e-wallet. */
	provider: string;
	vaNumber: string;
	cardLast4: string;
	expiresAt: string | null;
	paidAt: string | null;
	lines: OrderLine[];
	pieces: number;
	tier: string;
	subtotal: number;
	discount: number;
	shipping: number;
	fee: number;
	total: number;
	currency: CurrencyCode;
}

export const KEYS = {
	bag: "lelap:bag:v1",
	wishlist: "lelap:wishlist:v1",
	currency: "lelap:currency",
	order: "lelap:order:last",
} as const;

type Key = (typeof KEYS)[keyof typeof KEYS];
const EVENT = "lelap:store";
export const MAX_LINE_QTY = 99;

/* ---------- storage plumbing ---------- */

function read<T>(key: Key, fallback: T): T {
	try {
		const raw = localStorage.getItem(key);
		return raw ? (JSON.parse(raw) as T) : fallback;
	} catch {
		return fallback;
	}
}

function write(key: Key, value: unknown): void {
	try {
		localStorage.setItem(key, typeof value === "string" ? value : JSON.stringify(value));
	} catch {
		/* Private mode or a full quota: state still works for this page view. */
	}
	window.dispatchEvent(new CustomEvent(EVENT, { detail: key }));
}

/** Runs the listener whenever one of the keys changes, in this tab or another. */
export function onStore(keys: Key[], listener: () => void): void {
	window.addEventListener(EVENT, (event) => {
		if (keys.includes((event as CustomEvent<Key>).detail)) listener();
	});
	window.addEventListener("storage", (event) => {
		if (event.key === null || keys.includes(event.key as Key)) listener();
	});
}

/* ---------- catalogue ---------- */

let catalogCache: CatalogItem[] | null = null;

export function catalog(): CatalogItem[] {
	if (catalogCache) return catalogCache;
	const node = document.getElementById("lelap-catalog");
	catalogCache = node?.textContent ? (JSON.parse(node.textContent) as CatalogItem[]) : [];
	return catalogCache;
}

export const itemBySku = (sku: string): CatalogItem | undefined => catalog().find((item) => item.sku === sku);

export function colorThumb(item: CatalogItem, color: string): string {
	return item.colors.find((entry) => entry.name === color)?.thumb || item.thumb;
}

/* ---------- currency ---------- */

export function getCurrency(): CurrencyCode {
	const stored = read<string>(KEYS.currency, "IDR" as string);
	const code = (typeof stored === "string" ? stored : "IDR").replaceAll('"', "") as CurrencyCode;
	return code in CURRENCIES ? code : "IDR";
}

export function setCurrency(code: CurrencyCode): void {
	write(KEYS.currency, code);
}

/** Formats a rupiah amount in the visitor's display currency. */
export const money = (rupiah: number): string => formatMoney(rupiah, getCurrency());

/** A price element the global currency pass keeps converted. */
export const priceHtml = (rupiah: number, className = ""): string =>
	`<span data-price="${Math.round(rupiah)}"${className ? ` class="${className}"` : ""}>${money(rupiah)}</span>`;

/** Rewrites every [data-price] element in the current currency. */
export function applyCurrency(root: ParentNode = document): void {
	const code = getCurrency();
	for (const node of root.querySelectorAll<HTMLElement>("[data-price]")) {
		node.textContent = formatMoney(Number(node.dataset.price), code);
	}
	for (const node of root.querySelectorAll<HTMLElement>("[data-currency-label]")) node.textContent = code;
}

/* ---------- bag ---------- */

export const lineKey = (line: Pick<BagLine, "sku" | "size" | "color">): string => `${line.sku}|${line.size}|${line.color}`;

export function readBag(): BagState {
	const parsed = read<Partial<BagState>>(KEYS.bag, {});
	const lines = Array.isArray(parsed.lines)
		? parsed.lines.filter((line) => line && typeof line.sku === "string" && itemBySku(line.sku) && line.qty > 0)
		: [];
	return { lines, promo: parsed.promo === POLICY.promo.code ? parsed.promo : null };
}

const writeBag = (state: BagState) => write(KEYS.bag, state);

export function addToBag(line: Omit<BagLine, "qty">, qty = 1): void {
	const state = readBag();
	const existing = state.lines.find((entry) => lineKey(entry) === lineKey(line));
	if (existing) existing.qty = Math.min(MAX_LINE_QTY, existing.qty + qty);
	else state.lines.unshift({ ...line, qty: Math.min(MAX_LINE_QTY, qty) });
	writeBag(state);
	window.dispatchEvent(new CustomEvent("lelap:added", { detail: { ...line, qty } }));
}

export function setQty(key: string, qty: number): void {
	const state = readBag();
	const line = state.lines.find((entry) => lineKey(entry) === key);
	if (!line) return;
	if (qty <= 0) state.lines = state.lines.filter((entry) => entry !== line);
	else line.qty = Math.min(MAX_LINE_QTY, qty);
	writeBag(state);
}

export function removeLine(key: string): { line: BagLine; index: number } | null {
	const state = readBag();
	const index = state.lines.findIndex((entry) => lineKey(entry) === key);
	if (index < 0) return null;
	const [line] = state.lines.splice(index, 1);
	writeBag(state);
	return { line, index };
}

export function restoreLine(line: BagLine, index: number): void {
	const state = readBag();
	state.lines.splice(index, 0, line);
	writeBag(state);
}

export function applyPromo(code: string): "ok" | "invalid" | "tier" {
	const normalised = code.trim().toUpperCase();
	if (normalised !== POLICY.promo.code) return "invalid";
	const state = readBag();
	if (totals(state).tier.id !== "retail") return "tier";
	state.promo = normalised;
	writeBag(state);
	return "ok";
}

export function clearPromo(): void {
	const state = readBag();
	state.promo = null;
	writeBag(state);
}

export function clearBag(): void {
	writeBag({ lines: [], promo: null });
}

export interface Totals {
	pieces: number;
	subtotal: number;
	tier: ResellerTier;
	tierDiscount: number;
	promoDiscount: number;
	discount: number;
	merchandise: number;
	weight: number;
}

/** The tier comes from total pieces in the bag; the promo only applies at retail. */
export function totals(state: BagState): Totals {
	let pieces = 0;
	let subtotal = 0;
	let weight = 0;
	for (const line of state.lines) {
		const item = itemBySku(line.sku);
		if (!item) continue;
		pieces += line.qty;
		subtotal += item.price * line.qty;
		weight += item.weight * line.qty;
	}
	const tier = tierFor(pieces);
	let tiered = 0;
	for (const line of state.lines) {
		const item = itemBySku(line.sku);
		if (item) tiered += tierPrice(item.price, tier.discount) * line.qty;
	}
	const tierDiscount = subtotal - tiered;
	const promoDiscount = state.promo && tier.id === "retail" ? Math.round((subtotal * POLICY.promo.percent) / 100) : 0;
	const discount = tierDiscount + promoDiscount;
	return { pieces, subtotal, tier, tierDiscount, promoDiscount, discount, merchandise: subtotal - discount, weight };
}

/* ---------- wishlist ---------- */

export function readWishlist(): string[] {
	const list = read<unknown>(KEYS.wishlist, []);
	return Array.isArray(list) ? list.filter((sku): sku is string => typeof sku === "string" && Boolean(itemBySku(sku))) : [];
}

export function toggleWish(sku: string): boolean {
	const list = readWishlist();
	const has = list.includes(sku);
	write(KEYS.wishlist, has ? list.filter((entry) => entry !== sku) : [sku, ...list]);
	return !has;
}

/* ---------- orders ---------- */

export function saveOrder(order: OrderRecord): void {
	write(KEYS.order, order);
}

export function readOrder(): OrderRecord | null {
	const order = read<OrderRecord | null>(KEYS.order, null);
	return order && typeof order.number === "string" && Array.isArray(order.lines) ? order : null;
}

export function escapeHtml(value: string): string {
	return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char);
}
