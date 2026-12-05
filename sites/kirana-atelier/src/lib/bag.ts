/**
 * The shopping bag, persisted in localStorage. Lines keep only the SKU, size,
 * variant and quantity; names, prices and thumbnails come from the catalogue
 * JSON that every page embeds, so a stale bag can never show a wrong price.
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
	url: string;
	price: number;
	category: string;
	motifs: string[];
	dyes: string[];
	colors: string[];
	sizes: string[];
	soldOut: string[];
	thumb: string;
	variants: CatalogVariant[];
}

export interface BagLine {
	sku: string;
	size: string;
	variant: string;
	qty: number;
}

export interface BagState {
	lines: BagLine[];
	giftWrap: boolean;
	giftNote: string;
	promo: string | null;
}

export interface OrderRecord {
	number: string;
	placedAt: string;
	email: string;
	phone: string;
	name: string;
	address: string;
	city: string;
	postcode: string;
	courier: string;
	arrival: string;
	payment: string;
	paymentDetail: string;
	lines: (BagLine & { name: string; price: number; thumb: string; url: string })[];
	subtotal: number;
	discount: number;
	giftWrap: number;
	shipping: number;
	total: number;
	promo: string | null;
}

export const BAG_KEY = "kirana:bag:v1";
export const ORDER_KEY = "kirana:order:last";
const EVENT = "kirana:bag-change";
const MAX_QTY = 5;

const EMPTY: BagState = { lines: [], giftWrap: false, giftNote: "", promo: null };

let catalogCache: CatalogItem[] | null = null;

export function catalog(): CatalogItem[] {
	if (catalogCache) return catalogCache;
	const node = document.getElementById("kirana-catalog");
	catalogCache = node?.textContent ? (JSON.parse(node.textContent) as CatalogItem[]) : [];
	return catalogCache;
}

export function itemBySku(sku: string): CatalogItem | undefined {
	return catalog().find((item) => item.sku === sku);
}

export function lineKey(line: Pick<BagLine, "sku" | "size" | "variant">): string {
	return `${line.sku}|${line.size}|${line.variant}`;
}

export function readBag(): BagState {
	try {
		const raw = localStorage.getItem(BAG_KEY);
		if (!raw) return { ...EMPTY, lines: [] };
		const parsed = JSON.parse(raw) as Partial<BagState>;
		const lines = Array.isArray(parsed.lines)
			? parsed.lines.filter((line) => line && typeof line.sku === "string" && itemBySku(line.sku) && line.qty > 0)
			: [];
		return {
			lines,
			giftWrap: Boolean(parsed.giftWrap),
			giftNote: typeof parsed.giftNote === "string" ? parsed.giftNote : "",
			promo: parsed.promo === POLICY.promo.code ? parsed.promo : null,
		};
	} catch {
		return { ...EMPTY, lines: [] };
	}
}

function writeBag(state: BagState): void {
	try {
		localStorage.setItem(BAG_KEY, JSON.stringify(state));
	} catch {
		/* Private mode or a full quota: the bag still works for this page view. */
	}
	window.dispatchEvent(new CustomEvent(EVENT, { detail: state }));
}

export function subscribe(listener: (state: BagState) => void): void {
	window.addEventListener(EVENT, () => listener(readBag()));
	window.addEventListener("storage", (event) => {
		if (event.key === null || event.key === BAG_KEY) listener(readBag());
	});
}

export function addToBag(line: Omit<BagLine, "qty">, qty = 1): BagState {
	const state = readBag();
	const existing = state.lines.find((entry) => lineKey(entry) === lineKey(line));
	if (existing) existing.qty = Math.min(MAX_QTY, existing.qty + qty);
	else state.lines.unshift({ ...line, qty: Math.min(MAX_QTY, qty) });
	writeBag(state);
	return state;
}

export function setQty(key: string, qty: number): void {
	const state = readBag();
	const line = state.lines.find((entry) => lineKey(entry) === key);
	if (!line) return;
	if (qty <= 0) state.lines = state.lines.filter((entry) => entry !== line);
	else line.qty = Math.min(MAX_QTY, qty);
	writeBag(state);
}

export function setSize(key: string, size: string): void {
	const state = readBag();
	const line = state.lines.find((entry) => lineKey(entry) === key);
	if (!line || line.size === size) return;
	const target = state.lines.find((entry) => entry !== line && lineKey(entry) === lineKey({ ...line, size }));
	if (target) {
		target.qty = Math.min(MAX_QTY, target.qty + line.qty);
		state.lines = state.lines.filter((entry) => entry !== line);
	} else {
		line.size = size;
	}
	writeBag(state);
}

export function removeLine(key: string): BagLine | undefined {
	const state = readBag();
	const line = state.lines.find((entry) => lineKey(entry) === key);
	state.lines = state.lines.filter((entry) => lineKey(entry) !== key);
	writeBag(state);
	return line;
}

export function restoreLine(line: BagLine, index = 0): void {
	const state = readBag();
	state.lines.splice(index, 0, line);
	writeBag(state);
}

export function setGift(giftWrap: boolean, giftNote?: string): void {
	const state = readBag();
	state.giftWrap = giftWrap;
	if (giftNote !== undefined) state.giftNote = giftNote.slice(0, 200);
	writeBag(state);
}

export function applyPromo(code: string): boolean {
	const normalised = code.trim().toUpperCase();
	if (normalised !== POLICY.promo.code) return false;
	const state = readBag();
	state.promo = normalised;
	writeBag(state);
	return true;
}

export function clearPromo(): void {
	const state = readBag();
	state.promo = null;
	writeBag(state);
}

export function clearBag(): void {
	writeBag({ ...EMPTY, lines: [] });
}

export interface Totals {
	count: number;
	subtotal: number;
	discount: number;
	giftWrap: number;
	/** Subtotal after discount, used for the free-shipping threshold. */
	merchandise: number;
	total: number;
	toFreeShipping: number;
}

export function totals(state: BagState): Totals {
	let count = 0;
	let subtotal = 0;
	for (const line of state.lines) {
		const item = itemBySku(line.sku);
		if (!item) continue;
		count += line.qty;
		subtotal += item.price * line.qty;
	}
	const discount = state.promo ? Math.round((subtotal * POLICY.promo.percent) / 100) : 0;
	const giftWrap = state.giftWrap && count > 0 ? POLICY.giftWrapPrice : 0;
	const merchandise = subtotal - discount;
	return {
		count,
		subtotal,
		discount,
		giftWrap,
		merchandise,
		total: merchandise + giftWrap,
		toFreeShipping: Math.max(0, POLICY.freeShippingThreshold - merchandise),
	};
}

export function variantThumb(item: CatalogItem, variant: string): string {
	return item.variants.find((entry) => entry.label === variant)?.thumb ?? item.thumb;
}

export function rupiah(value: number): string {
	return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);
}

export function escapeHtml(value: string): string {
	return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char);
}

export function saveOrder(order: OrderRecord): void {
	try {
		localStorage.setItem(ORDER_KEY, JSON.stringify(order));
	} catch {
		sessionStorage.setItem(ORDER_KEY, JSON.stringify(order));
	}
}

export function readOrder(): OrderRecord | null {
	try {
		const raw = localStorage.getItem(ORDER_KEY) ?? sessionStorage.getItem(ORDER_KEY);
		return raw ? (JSON.parse(raw) as OrderRecord) : null;
	} catch {
		return null;
	}
}

/** Announces an addition so the mini bag can open and show the new line. */
export function announceAdded(line: Omit<BagLine, "qty">): void {
	window.dispatchEvent(new CustomEvent("kirana:bag-added", { detail: line }));
}
