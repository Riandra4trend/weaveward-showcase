/**
 * Client state in localStorage: the bag, the wishlist and the last order.
 * Bag lines keep only the SKU, colour, size, quantity and print; names, prices
 * and thumbnails come from the catalogue JSON every page embeds, so a stale
 * bag can never show a wrong price.
 */
import { POLICY } from "../data/site";

export interface CatalogVariant {
	id: string;
	color: string;
	hex: string;
	thumb: string;
	stock: Record<string, number>;
}

export interface CatalogItem {
	sku: string;
	slug: string;
	name: string;
	url: string;
	price: number;
	compareAt: number | null;
	category: string;
	categoryId: string;
	sizes: string[];
	isNew: boolean;
	lowStock: boolean;
	soldOut: boolean;
	featured: number;
	rating: number;
	reviewCount: number;
	customPrint: boolean;
	pack: string | null;
	short: string;
	keywords: string;
	thumb: string;
	variants: CatalogVariant[];
}

export interface PrintSpec {
	name: string;
	number: string;
}

export interface BagLine {
	sku: string;
	variant: string;
	size: string;
	qty: number;
	print: PrintSpec | null;
}

export interface BagState {
	lines: BagLine[];
	promo: string | null;
}

export type PaymentMethod = "qris" | "va" | "ewallet" | "card" | "cod";
export type OrderStatus = "awaiting-payment" | "paid" | "expired" | "cod";

export interface OrderLine extends BagLine {
	name: string;
	color: string;
	unitPrice: number;
	thumb: string;
	url: string;
}

export interface OrderRecord {
	number: string;
	placedAt: string;
	status: OrderStatus;
	contact: { name: string; email: string; phone: string };
	address: { street: string; district: string; city: string; postcode: string; notes: string };
	courier: { id: string; name: string; price: number; arrival: string };
	payment: {
		method: PaymentMethod;
		/** Bank for a virtual account, wallet for an e-wallet, card network for a card. */
		provider: string;
		/** Last four digits of a card; the full number is never stored. */
		last4: string;
		vaNumber: string;
		expiresAt: string;
		paidAt: string | null;
	};
	lines: OrderLine[];
	subtotal: number;
	discount: number;
	shipping: number;
	codFee: number;
	total: number;
	promo: string | null;
}

export const BAG_KEY = "gerak:bag:v1";
export const WISH_KEY = "gerak:wish:v1";
export const ORDER_KEY = "gerak:order:last";
const BAG_EVENT = "gerak:bag-change";
const WISH_EVENT = "gerak:wish-change";
const ORDER_EVENT = "gerak:order-change";

let catalogCache: CatalogItem[] | null = null;

export function catalog(): CatalogItem[] {
	if (catalogCache) return catalogCache;
	const node = document.getElementById("gerak-catalog");
	catalogCache = node?.textContent ? (JSON.parse(node.textContent) as CatalogItem[]) : [];
	return catalogCache;
}

export function itemBySku(sku: string): CatalogItem | undefined {
	return catalog().find((item) => item.sku === sku);
}

export function variantOf(item: CatalogItem, id: string): CatalogVariant {
	return item.variants.find((variant) => variant.id === id) ?? item.variants[0];
}

export function lineKey(line: Pick<BagLine, "sku" | "variant" | "size" | "print">): string {
	return [line.sku, line.variant, line.size, line.print ? `${line.print.name}#${line.print.number}` : ""].join("|");
}

/** Price of one piece including the name and number print. */
export function unitPrice(item: CatalogItem, line: Pick<BagLine, "print">): number {
	return item.price + (line.print ? POLICY.printPrice : 0);
}

function read<T>(key: string, fallback: T): T {
	try {
		const raw = localStorage.getItem(key);
		return raw ? (JSON.parse(raw) as T) : fallback;
	} catch {
		return fallback;
	}
}

function write(key: string, value: unknown, event: string): void {
	try {
		localStorage.setItem(key, JSON.stringify(value));
	} catch {
		/* Private mode or a full quota: the state still works for this page view. */
	}
	window.dispatchEvent(new CustomEvent(event));
}

function listen(key: string, event: string, listener: () => void): void {
	window.addEventListener(event, listener);
	window.addEventListener("storage", (storageEvent) => {
		if (storageEvent.key === null || storageEvent.key === key) listener();
	});
}

/* ---------- Bag ---------- */

export function readBag(): BagState {
	const parsed = read<Partial<BagState>>(BAG_KEY, {});
	const lines = Array.isArray(parsed.lines)
		? parsed.lines.filter((line) => line && typeof line.sku === "string" && itemBySku(line.sku) && line.qty > 0)
		: [];
	return {
		lines: lines.map((line) => ({ ...line, print: line.print ?? null, qty: Math.min(POLICY.maxPerLine, line.qty) })),
		promo: parsed.promo === POLICY.promo.code ? parsed.promo : null,
	};
}

export function writeBag(state: BagState): void {
	write(BAG_KEY, state, BAG_EVENT);
}

export function onBagChange(listener: (state: BagState) => void): void {
	listen(BAG_KEY, BAG_EVENT, () => listener(readBag()));
}

export function addToBag(line: Omit<BagLine, "qty">, qty = 1): BagState {
	const state = readBag();
	const existing = state.lines.find((entry) => lineKey(entry) === lineKey(line));
	if (existing) existing.qty = Math.min(POLICY.maxPerLine, existing.qty + qty);
	else state.lines.unshift({ ...line, qty: Math.min(POLICY.maxPerLine, qty) });
	writeBag(state);
	window.dispatchEvent(new CustomEvent("gerak:bag-added", { detail: line }));
	return state;
}

export function setQty(key: string, qty: number): void {
	const state = readBag();
	const line = state.lines.find((entry) => lineKey(entry) === key);
	if (!line) return;
	if (qty <= 0) state.lines = state.lines.filter((entry) => entry !== line);
	else line.qty = Math.min(POLICY.maxPerLine, qty);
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

export function applyPromo(code: string): boolean {
	if (code.trim().toUpperCase() !== POLICY.promo.code) return false;
	const state = readBag();
	state.promo = POLICY.promo.code;
	writeBag(state);
	return true;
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
	count: number;
	subtotal: number;
	discount: number;
	/** Subtotal after discount, used for the free-shipping threshold. */
	merchandise: number;
	toFreeShipping: number;
}

export function totals(state: BagState): Totals {
	let count = 0;
	let subtotal = 0;
	for (const line of state.lines) {
		const item = itemBySku(line.sku);
		if (!item) continue;
		count += line.qty;
		subtotal += unitPrice(item, line) * line.qty;
	}
	const discount = state.promo ? Math.round((subtotal * POLICY.promo.percent) / 100) : 0;
	const merchandise = subtotal - discount;
	return { count, subtotal, discount, merchandise, toFreeShipping: Math.max(0, POLICY.freeShippingThreshold - merchandise) };
}

/* ---------- Wishlist ---------- */

export function readWish(): string[] {
	const list = read<unknown>(WISH_KEY, []);
	return Array.isArray(list) ? list.filter((sku): sku is string => typeof sku === "string" && Boolean(itemBySku(sku))) : [];
}

export function toggleWish(sku: string): boolean {
	const list = readWish();
	const has = list.includes(sku);
	write(WISH_KEY, has ? list.filter((entry) => entry !== sku) : [sku, ...list], WISH_EVENT);
	return !has;
}

export function onWishChange(listener: (list: string[]) => void): void {
	listen(WISH_KEY, WISH_EVENT, () => listener(readWish()));
}

/* ---------- Orders ---------- */

export function saveOrder(order: OrderRecord): void {
	write(ORDER_KEY, order, ORDER_EVENT);
}

export function readOrder(): OrderRecord | null {
	const order = read<OrderRecord | null>(ORDER_KEY, null);
	return order && typeof order.number === "string" && Array.isArray(order.lines) ? order : null;
}

export function onOrderChange(listener: (order: OrderRecord | null) => void): void {
	listen(ORDER_KEY, ORDER_EVENT, () => listener(readOrder()));
}

/* ---------- Formatting ---------- */

const RUPIAH = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });

export function rupiah(value: number): string {
	return RUPIAH.format(value);
}

export function escapeHtml(value: string): string {
	return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char);
}
