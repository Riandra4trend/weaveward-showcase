/**
 * Browser state in localStorage: the bag, the wishlist and the last order.
 * Bag lines keep only SKU, size, colour and quantity; names, prices and
 * thumbnails come from the catalogue JSON every page embeds, so a stale bag
 * can never show a wrong price.
 */
import { POLICY } from "../data/site";
import type { BankId, MethodId, WalletId } from "./payment";

export interface CatalogColor {
	name: string;
	hex: string;
	thumb: string;
	soldOut: string[];
}

export interface CatalogItem {
	sku: string;
	slug: string;
	name: string;
	url: string;
	price: number;
	compareAt: number;
	category: string;
	sizes: string[];
	colors: CatalogColor[];
	stock: number;
	thumb: string;
	weight: number;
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

export type OrderStatus = "awaiting" | "paid" | "expired" | "cod";

export interface OrderLine extends BagLine {
	name: string;
	price: number;
	thumb: string;
	url: string;
}

export interface OrderRecord {
	number: string;
	placedAt: string;
	name: string;
	email: string;
	phone: string;
	address: string;
	city: string;
	postcode: string;
	courier: string;
	courierDays: [number, number];
	arrival: string;
	method: MethodId;
	bank?: BankId;
	wallet?: WalletId;
	cardLast4?: string;
	/** ISO time the payment window closes. */
	expiresAt: string;
	status: OrderStatus;
	paidAt?: string;
	lines: OrderLine[];
	subtotal: number;
	discount: number;
	shipping: number;
	total: number;
	promo: string | null;
}

export const BAG_KEY = "rayana:bag:v1";
export const WISH_KEY = "rayana:wishlist:v1";
export const ORDER_KEY = "rayana:order:last";
const BAG_EVENT = "rayana:bag-change";
const WISH_EVENT = "rayana:wish-change";
export const MAX_QTY = 5;

let catalogCache: CatalogItem[] | null = null;

export function catalog(): CatalogItem[] {
	if (catalogCache) return catalogCache;
	const node = document.getElementById("rayana-catalog");
	catalogCache = node?.textContent ? (JSON.parse(node.textContent) as CatalogItem[]) : [];
	return catalogCache;
}

export const itemBySku = (sku: string) => catalog().find((item) => item.sku === sku);

export const lineKey = (line: Pick<BagLine, "sku" | "size" | "color">) => `${line.sku}|${line.size}|${line.color}`;

function readJson<T>(key: string): T | null {
	try {
		const raw = localStorage.getItem(key);
		return raw ? (JSON.parse(raw) as T) : null;
	} catch {
		return null;
	}
}

function writeJson(key: string, value: unknown): void {
	try {
		localStorage.setItem(key, JSON.stringify(value));
	} catch {
		/* Private mode or a full quota: state still works for this page view. */
	}
}

/* ---------- bag ---------- */

export function readBag(): BagState {
	const parsed = readJson<Partial<BagState>>(BAG_KEY);
	const lines = Array.isArray(parsed?.lines)
		? parsed.lines.filter((line) => line && typeof line.sku === "string" && itemBySku(line.sku) && line.qty > 0)
		: [];
	return { lines, promo: parsed?.promo === POLICY.promo.code ? parsed.promo : null };
}

function writeBag(state: BagState): void {
	writeJson(BAG_KEY, state);
	window.dispatchEvent(new CustomEvent(BAG_EVENT));
}

/** Calls back on every bag change, in this tab or another. */
export function onBagChange(listener: (state: BagState) => void): void {
	window.addEventListener(BAG_EVENT, () => listener(readBag()));
	window.addEventListener("storage", (event) => {
		if (event.key === null || event.key === BAG_KEY) listener(readBag());
	});
}

export function addToBag(line: Omit<BagLine, "qty">, qty = 1): void {
	const state = readBag();
	const existing = state.lines.find((entry) => lineKey(entry) === lineKey(line));
	if (existing) existing.qty = Math.min(MAX_QTY, existing.qty + qty);
	else state.lines.unshift({ ...line, qty: Math.min(MAX_QTY, qty) });
	writeBag(state);
}

export function setQty(key: string, qty: number): void {
	const state = readBag();
	const line = state.lines.find((entry) => lineKey(entry) === key);
	if (!line) return;
	if (qty <= 0) state.lines = state.lines.filter((entry) => entry !== line);
	else line.qty = Math.min(MAX_QTY, qty);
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

export function applyPromo(code: string): "ok" | "unknown" | "minimum" {
	const normalised = code.trim().toUpperCase();
	if (normalised !== POLICY.promo.code) return "unknown";
	const state = readBag();
	if (totals(state).subtotal < POLICY.promo.minimum) return "minimum";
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

/** Puts an unpaid order's pieces back in the bag, for example to choose another payment method. */
export function writeBagLines(lines: BagLine[], promo: string | null): void {
	writeBag({ lines, promo });
}

export interface Totals {
	count: number;
	subtotal: number;
	discount: number;
	/** Subtotal after discount, used for the free-shipping threshold. */
	merchandise: number;
	toFreeShipping: number;
	weight: number;
}

export function totals(state: BagState): Totals {
	let count = 0;
	let subtotal = 0;
	let weight = 0;
	for (const line of state.lines) {
		const item = itemBySku(line.sku);
		if (!item) continue;
		count += line.qty;
		subtotal += item.price * line.qty;
		weight += item.weight * line.qty;
	}
	const discount = state.promo && subtotal >= POLICY.promo.minimum ? Math.round((subtotal * POLICY.promo.percent) / 100) : 0;
	const merchandise = subtotal - discount;
	return { count, subtotal, discount, merchandise, toFreeShipping: Math.max(0, POLICY.freeShippingThreshold - merchandise), weight };
}

export function colorThumb(item: CatalogItem, color: string): string {
	return item.colors.find((entry) => entry.name === color)?.thumb ?? item.thumb;
}

/* ---------- wishlist ---------- */

export function readWishlist(): string[] {
	const list = readJson<string[]>(WISH_KEY);
	return Array.isArray(list) ? list.filter((slug) => catalog().some((item) => item.slug === slug)) : [];
}

export function toggleWish(slug: string): boolean {
	const list = readWishlist();
	const saved = !list.includes(slug);
	writeJson(WISH_KEY, saved ? [slug, ...list] : list.filter((entry) => entry !== slug));
	window.dispatchEvent(new CustomEvent(WISH_EVENT));
	return saved;
}

export function onWishChange(listener: (list: string[]) => void): void {
	window.addEventListener(WISH_EVENT, () => listener(readWishlist()));
	window.addEventListener("storage", (event) => {
		if (event.key === null || event.key === WISH_KEY) listener(readWishlist());
	});
}

/* ---------- orders ---------- */

export function saveOrder(order: OrderRecord): void {
	writeJson(ORDER_KEY, order);
}

export function readOrder(): OrderRecord | null {
	return readJson<OrderRecord>(ORDER_KEY);
}

export function onOrderChange(listener: () => void): void {
	window.addEventListener("storage", (event) => {
		if (event.key === null || event.key === ORDER_KEY) listener();
	});
}

/* ---------- formatting ---------- */

export function rupiah(value: number): string {
	return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);
}

export function escapeHtml(value: string): string {
	return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char);
}

/** Announces an addition so the header can show the added piece. */
export function announceAdded(line: Omit<BagLine, "qty">): void {
	window.dispatchEvent(new CustomEvent("rayana:bag-added", { detail: line }));
}
