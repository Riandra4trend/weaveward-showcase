/**
 * The shopping bag, persisted in localStorage. Lines keep only the SKU, colour,
 * size and quantity; names, prices and thumbnails come from the catalogue JSON
 * that every page embeds, so a stale bag can never show a wrong price.
 */
import { POLICY } from "../data/site";
import type { BagLine, BagState, CatalogItem, OrderRecord } from "./types";

export type { BagLine, BagState, CatalogItem, OrderRecord } from "./types";

export const BAG_KEY = "sekar:bag:v1";
export const ORDER_KEY = "sekar:order:last";
const EVENT = "sekar:bag-change";

const EMPTY: BagState = { lines: [], giftBox: false, giftNote: "", promo: null };

let catalogCache: CatalogItem[] | null = null;

export function catalog(): CatalogItem[] {
	if (catalogCache) return catalogCache;
	const node = document.getElementById("sekar-catalog");
	catalogCache = node?.textContent ? (JSON.parse(node.textContent) as CatalogItem[]) : [];
	return catalogCache;
}

export function itemBySku(sku: string): CatalogItem | undefined {
	return catalog().find((item) => item.sku === sku);
}

export function lineKey(line: Pick<BagLine, "sku" | "colour" | "size">): string {
	return `${line.sku}|${line.colour}|${line.size}`;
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
			giftBox: Boolean(parsed.giftBox),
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
	if (existing) existing.qty = Math.min(POLICY.maxQty, existing.qty + qty);
	else state.lines.unshift({ ...line, qty: Math.min(POLICY.maxQty, qty) });
	writeBag(state);
	return state;
}

export function setQty(key: string, qty: number): void {
	const state = readBag();
	const line = state.lines.find((entry) => lineKey(entry) === key);
	if (!line) return;
	if (qty <= 0) state.lines = state.lines.filter((entry) => entry !== line);
	else line.qty = Math.min(POLICY.maxQty, qty);
	writeBag(state);
}

/** Changes the colour or size of a line, merging it into an identical line if one exists. */
export function setVariant(key: string, change: Partial<Pick<BagLine, "colour" | "size">>): void {
	const state = readBag();
	const line = state.lines.find((entry) => lineKey(entry) === key);
	if (!line) return;
	const next = { ...line, ...change };
	const target = state.lines.find((entry) => entry !== line && lineKey(entry) === lineKey(next));
	if (target) {
		target.qty = Math.min(POLICY.maxQty, target.qty + line.qty);
		state.lines = state.lines.filter((entry) => entry !== line);
	} else {
		Object.assign(line, change);
	}
	writeBag(state);
}

export function removeLine(key: string): { line: BagLine; index: number } | undefined {
	const state = readBag();
	const index = state.lines.findIndex((entry) => lineKey(entry) === key);
	if (index < 0) return undefined;
	const [line] = state.lines.splice(index, 1);
	writeBag(state);
	return { line, index };
}

export function restoreLine(line: BagLine, index = 0): void {
	const state = readBag();
	state.lines.splice(index, 0, line);
	writeBag(state);
}

export function setGift(giftBox: boolean, giftNote?: string): void {
	const state = readBag();
	state.giftBox = giftBox;
	if (giftNote !== undefined) state.giftNote = giftNote.slice(0, 160);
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
	giftBox: number;
	/** Subtotal after discount, used for the free-shipping threshold. */
	merchandise: number;
	total: number;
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
	const discount = state.promo ? Math.round((subtotal * POLICY.promo.percent) / 100) : 0;
	const giftBox = state.giftBox && count > 0 ? POLICY.giftBoxPrice : 0;
	const merchandise = subtotal - discount;
	return {
		count,
		subtotal,
		discount,
		giftBox,
		merchandise,
		total: merchandise + giftBox,
		toFreeShipping: Math.max(0, POLICY.freeShippingThreshold - merchandise),
		weight,
	};
}

export function colourThumb(item: CatalogItem, colour: string): string {
	return item.colours.find((entry) => entry.name === colour)?.thumb ?? item.thumb;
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

/** Announces an addition so the bag drawer can open and show the new line. */
export function announceAdded(line: Omit<BagLine, "qty">): void {
	window.dispatchEvent(new CustomEvent("sekar:bag-added", { detail: line }));
}
