/**
 * Client state in localStorage: the bag (single pieces and gift boxes), the
 * wishlist and the last order. Lines keep only SKU, size, variant and
 * quantity; names, prices and thumbnails come from the catalogue JSON every
 * page embeds, so a stale bag can never show a wrong price.
 */
import { POLICY } from "../data/site";

export interface CatalogVariant {
	label: string;
	thumb: string;
}

export interface CatalogItem {
	sku: string;
	slug: string;
	name: string;
	kind: string;
	url: string;
	price: number;
	category: string;
	categoryId: string;
	fabric: string;
	colors: string[];
	sizes: string[];
	soldOut: string[];
	lowStock: string[];
	thumb: string;
	variants: CatalogVariant[];
	weight: number;
	rating: number;
	reviewCount: number;
	isNew: boolean;
	newborn: boolean;
	giftable: boolean;
	featured: number;
	added: string;
	collab: string;
	short: string;
}

export interface BagLine {
	sku: string;
	size: string;
	variant: string;
	qty: number;
}

export interface BoxItem {
	sku: string;
	size: string;
	variant: string;
}

export type WrapId = "kertas" | "kain" | "keranjang";

export interface GiftBox {
	id: string;
	items: BoxItem[];
	wrap: WrapId;
	to: string;
	from: string;
	message: string;
}

export interface BagState {
	lines: BagLine[];
	boxes: GiftBox[];
	giftWrap: boolean;
	giftNote: string;
	promo: string | null;
}

export const WRAPS: { id: WrapId; label: string; price: number; detail: string }[] = [
	{ id: "kertas", label: "Rose paper wrap", price: 20000, detail: "Recycled rose paper with a printed inner layer, satin ribbon and tissue" },
	{ id: "kain", label: "Dusty blue cloth wrap", price: 35000, detail: "Box wrapped in a cotton furoshiki cloth you can keep as a play mat cover" },
	{ id: "keranjang", label: "Woven pandan basket", price: 45000, detail: "Hand-woven pandan basket from Tasikmalaya, lined with muslin" },
];

/** The three pieces in a gift box are 10% off. */
export const BOX_DISCOUNT = 0.1;
export const BOX_SIZE = 3;
export const MESSAGE_MAX = 160;

export type PaymentMethod = "qris" | "va" | "ewallet" | "card" | "cod";
export type OrderStatus = "awaiting" | "paid" | "cod" | "expired";

export interface OrderLine extends BagLine {
	name: string;
	price: number;
	thumb: string;
	url: string;
}

export interface OrderBox {
	wrap: string;
	to: string;
	from: string;
	message: string;
	items: { name: string; size: string; variant: string; thumb: string }[];
	price: number;
}

export interface OrderRecord {
	number: string;
	placedAt: string;
	status: OrderStatus;
	email: string;
	name: string;
	phone: string;
	address: string;
	city: string;
	postcode: string;
	notes: string;
	courier: string;
	courierId: string;
	arrival: string;
	payment: {
		method: PaymentMethod;
		label: string;
		bank?: string;
		wallet?: string;
		cardLast4?: string;
		cardBrand?: string;
		vaNumber?: string;
	};
	expiresAt: string;
	paidAt?: string;
	lines: OrderLine[];
	boxes: OrderBox[];
	subtotal: number;
	discount: number;
	giftWrap: number;
	shipping: number;
	codFee: number;
	/** Extra tracking steps advanced with the demo button on the tracking page. */
	progress?: number;
	total: number;
	promo: string | null;
	weight: number;
	awb: string;
}

export const BAG_KEY = "mungil:bag:v1";
export const WISHLIST_KEY = "mungil:wishlist:v1";
export const ORDER_KEY = "mungil:order:last";
const EVENT = "mungil:change";

const EMPTY: BagState = { lines: [], boxes: [], giftWrap: false, giftNote: "", promo: null };

let catalogCache: CatalogItem[] | null = null;

export function catalog(): CatalogItem[] {
	if (catalogCache) return catalogCache;
	const node = document.getElementById("mungil-catalog");
	catalogCache = node?.textContent ? (JSON.parse(node.textContent) as CatalogItem[]) : [];
	return catalogCache;
}

export function itemBySku(sku: string): CatalogItem | undefined {
	return catalog().find((item) => item.sku === sku);
}

export function lineKey(line: Pick<BagLine, "sku" | "size" | "variant">): string {
	return `${line.sku}|${line.size}|${line.variant}`;
}

function readJson<T>(key: string, fallback: T): T {
	try {
		const raw = localStorage.getItem(key);
		return raw ? (JSON.parse(raw) as T) : fallback;
	} catch {
		return fallback;
	}
}

function emit(key: string): void {
	window.dispatchEvent(new CustomEvent(EVENT, { detail: key }));
}

/** Calls the listener now and whenever the bag, wishlist or order changes, in this tab or another. */
export function subscribe(listener: () => void): void {
	window.addEventListener(EVENT, () => listener());
	window.addEventListener("storage", (event) => {
		if (!event.key || event.key.startsWith("mungil:")) listener();
	});
	listener();
}

/* ---------- bag ---------- */

export function readBag(): BagState {
	const state = readJson<Partial<BagState>>(BAG_KEY, EMPTY);
	const known = new Set(catalog().map((item) => item.sku));
	return {
		lines: (state.lines ?? []).filter((line) => known.has(line.sku) && line.qty > 0),
		boxes: (state.boxes ?? []).filter((box) => box.items?.length === BOX_SIZE && box.items.every((item) => known.has(item.sku))),
		giftWrap: Boolean(state.giftWrap),
		giftNote: state.giftNote ?? "",
		promo: state.promo ?? null,
	};
}

function writeBag(state: BagState): void {
	localStorage.setItem(BAG_KEY, JSON.stringify(state));
	emit(BAG_KEY);
}

export function addToBag(line: Omit<BagLine, "qty">, qty = 1): void {
	const state = readBag();
	const existing = state.lines.find((entry) => lineKey(entry) === lineKey(line));
	if (existing) existing.qty = Math.min(POLICY.maxQty, existing.qty + qty);
	else state.lines.unshift({ ...line, qty: Math.min(POLICY.maxQty, qty) });
	writeBag(state);
	window.dispatchEvent(new CustomEvent("mungil:added", { detail: line }));
}

export function setQty(key: string, qty: number): void {
	const state = readBag();
	const line = state.lines.find((entry) => lineKey(entry) === key);
	if (!line) return;
	line.qty = Math.max(1, Math.min(POLICY.maxQty, qty));
	writeBag(state);
}

export function setSize(key: string, size: string): void {
	const state = readBag();
	const index = state.lines.findIndex((entry) => lineKey(entry) === key);
	const line = state.lines[index];
	if (!line) return;
	const target = state.lines.find((entry) => lineKey(entry) === lineKey({ ...line, size }));
	if (target && target !== line) {
		target.qty = Math.min(POLICY.maxQty, target.qty + line.qty);
		state.lines.splice(index, 1);
	} else line.size = size;
	writeBag(state);
}

export function removeLine(key: string): { line: BagLine; index: number } | null {
	const state = readBag();
	const index = state.lines.findIndex((entry) => lineKey(entry) === key);
	const line = state.lines[index];
	if (!line) return null;
	state.lines.splice(index, 1);
	writeBag(state);
	return { line, index };
}

export function restoreLine(line: BagLine, index: number): void {
	const state = readBag();
	state.lines.splice(Math.min(index, state.lines.length), 0, line);
	writeBag(state);
}

export function addBox(box: Omit<GiftBox, "id">): void {
	const state = readBag();
	state.boxes.push({ ...box, id: `box-${Date.now().toString(36)}` });
	writeBag(state);
	window.dispatchEvent(new CustomEvent("mungil:added", { detail: { box: true } }));
}

export function removeBox(id: string): GiftBox | null {
	const state = readBag();
	const box = state.boxes.find((entry) => entry.id === id) ?? null;
	state.boxes = state.boxes.filter((entry) => entry.id !== id);
	writeBag(state);
	return box;
}

export function restoreBox(box: GiftBox): void {
	const state = readBag();
	state.boxes.push(box);
	writeBag(state);
}

export function setGiftWrap(giftWrap: boolean, giftNote?: string): void {
	const state = readBag();
	state.giftWrap = giftWrap;
	if (giftNote !== undefined) state.giftNote = giftNote.slice(0, MESSAGE_MAX);
	writeBag(state);
}

export function applyPromo(code: string): boolean {
	const normalized = code.trim().toUpperCase();
	if (normalized !== POLICY.promoCode) return false;
	const state = readBag();
	state.promo = normalized;
	writeBag(state);
	return true;
}

export function clearPromo(): void {
	const state = readBag();
	state.promo = null;
	writeBag(state);
}

export function clearBag(): void {
	writeBag({ ...EMPTY, lines: [], boxes: [] });
}

export function wrapFor(id: WrapId) {
	return WRAPS.find((wrap) => wrap.id === id) ?? WRAPS[0]!;
}

/** The price of one gift box: three pieces at 10% off plus the wrap. */
export function boxPrice(box: Pick<GiftBox, "items" | "wrap">): { items: number; saving: number; wrap: number; total: number } {
	const items = box.items.reduce((sum, item) => sum + (itemBySku(item.sku)?.price ?? 0), 0);
	const saving = Math.round(items * BOX_DISCOUNT);
	const wrap = wrapFor(box.wrap).price;
	return { items, saving, wrap, total: items - saving + wrap };
}

export interface Totals {
	count: number;
	/** Merchandise value: single pieces plus gift boxes, after the box saving. */
	subtotal: number;
	discount: number;
	giftWrap: number;
	total: number;
	weight: number;
	freeShippingLeft: number;
}

export function totals(state: BagState): Totals {
	let count = 0;
	let lines = 0;
	let weight = 0;
	for (const line of state.lines) {
		const item = itemBySku(line.sku);
		if (!item) continue;
		count += line.qty;
		lines += item.price * line.qty;
		weight += item.weight * line.qty;
	}
	let boxes = 0;
	for (const box of state.boxes) {
		const price = boxPrice(box);
		count += 1;
		boxes += price.total;
		weight += box.items.reduce((sum, item) => sum + (itemBySku(item.sku)?.weight ?? 0), 0) + 250;
	}
	const subtotal = lines + boxes;
	const discount = state.promo ? Math.round((lines * POLICY.promoPercent) / 100) : 0;
	const giftWrap = state.giftWrap && state.lines.length ? POLICY.giftWrapPrice : 0;
	const total = subtotal - discount + giftWrap;
	return { count, subtotal, discount, giftWrap, total, weight, freeShippingLeft: Math.max(0, POLICY.freeShippingThreshold - (subtotal - discount)) };
}

export function variantThumb(item: CatalogItem, variant: string): string {
	return item.variants.find((entry) => entry.label === variant)?.thumb ?? item.thumb;
}

/* ---------- wishlist ---------- */

export function readWishlist(): string[] {
	const known = new Set(catalog().map((item) => item.sku));
	return readJson<string[]>(WISHLIST_KEY, []).filter((sku) => known.has(sku));
}

export function isWished(sku: string): boolean {
	return readWishlist().includes(sku);
}

/** Toggles a SKU and returns whether it is now on the wishlist. */
export function toggleWish(sku: string): boolean {
	const list = readWishlist();
	const on = !list.includes(sku);
	const next = on ? [sku, ...list] : list.filter((entry) => entry !== sku);
	localStorage.setItem(WISHLIST_KEY, JSON.stringify(next));
	emit(WISHLIST_KEY);
	return on;
}

/* ---------- orders ---------- */

export function saveOrder(order: OrderRecord): void {
	localStorage.setItem(ORDER_KEY, JSON.stringify(order));
	emit(ORDER_KEY);
}

export function readOrder(): OrderRecord | null {
	return readJson<OrderRecord | null>(ORDER_KEY, null);
}

/* ---------- formatting ---------- */

export function rupiah(value: number): string {
	return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);
}

export function escapeHtml(value: string): string {
	return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char);
}

export function sizeLabel(size: string): string {
	return size === "One size" ? "One size" : size.replace(/(\d+)-(\d+)M$/, "$1 to $2 m").replace(/^(\d+)Y$/, "$1 years");
}
