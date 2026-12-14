/**
 * Client state in localStorage: the bag, wishlist, member profile and last order.
 * Bag lines keep only SKU, colour, size and quantity; names, prices, grosir tiers
 * and thumbnails come from the catalogue JSON every page embeds.
 */
import { VOUCHERS, type Voucher } from "../data/site";

export interface CatalogTier {
	min: number;
	price: number;
	label: string;
}

export interface CatalogItem {
	sku: string;
	slug: string;
	name: string;
	url: string;
	seller: string;
	sellerName: string;
	sellerCity: string;
	sellerUrl: string;
	category: string;
	categoryId: string;
	price: number;
	compareAt: number | null;
	tiers: CatalogTier[];
	sizes: string[];
	soldOut: string[];
	colors: { name: string; hex: string; thumb: string | null }[];
	thumb: string;
	weight: number;
	stock: number;
}

export interface BagLine {
	sku: string;
	color: string;
	size: string;
	qty: number;
}

export interface BagState {
	lines: BagLine[];
	voucher: string | null;
}

export interface Member {
	name: string;
	email: string;
	phone: string;
	joinedAt: string;
}

export type PaymentMethod = "qris" | "va" | "ewallet" | "card" | "cod";

export interface OrderLine {
	sku: string;
	name: string;
	seller: string;
	color: string;
	size: string;
	qty: number;
	unit: number;
	retail: number;
	tier: string | null;
	thumb: string;
	url: string;
}

export interface OrderRecord {
	number: string;
	placedAt: string;
	contact: { name: string; email: string; phone: string };
	address: { street: string; city: string; postcode: string; note: string };
	courier: { id: string; name: string; price: number; eta: string };
	payment: { method: PaymentMethod; provider: string };
	status: "awaiting" | "paid" | "expired" | "cod";
	expiresAt: string;
	paidAt: string | null;
	lines: OrderLine[];
	subtotal: number;
	grosirSaving: number;
	discount: number;
	shipping: number;
	shippingDiscount: number;
	total: number;
	voucher: string | null;
}

export const BAG_KEY = "busana:bag:v1";
export const WISH_KEY = "busana:wishlist:v1";
export const MEMBER_KEY = "busana:member:v1";
export const ORDER_KEY = "busana:order:last";
const BAG_EVENT = "busana:bag-change";
const WISH_EVENT = "busana:wish-change";
export const MAX_QTY = 120;

let catalogCache: CatalogItem[] | null = null;

export function catalog(): CatalogItem[] {
	if (!catalogCache) {
		const node = document.getElementById("br-catalog");
		catalogCache = node?.textContent ? (JSON.parse(node.textContent) as CatalogItem[]) : [];
	}
	return catalogCache;
}

export function itemBySku(sku: string): CatalogItem | undefined {
	return catalog().find((item) => item.sku === sku);
}

export function lineKey(line: Pick<BagLine, "sku" | "color" | "size">): string {
	return `${line.sku}|${line.color}|${line.size}`;
}

function readJson<T>(key: string, fallback: T): T {
	try {
		const raw = localStorage.getItem(key);
		return raw ? (JSON.parse(raw) as T) : fallback;
	} catch {
		return fallback;
	}
}

/* ---------- bag ---------- */

export function readBag(): BagState {
	const state = readJson<Partial<BagState>>(BAG_KEY, {});
	const lines = Array.isArray(state.lines)
		? state.lines.filter((line) => itemBySku(line.sku) && line.qty > 0).map((line) => ({ ...line, qty: Math.min(MAX_QTY, Math.floor(line.qty)) }))
		: [];
	return { lines, voucher: typeof state.voucher === "string" ? state.voucher : null };
}

function writeBag(state: BagState): void {
	localStorage.setItem(BAG_KEY, JSON.stringify(state));
	window.dispatchEvent(new CustomEvent(BAG_EVENT));
}

export function onBagChange(listener: () => void): void {
	window.addEventListener(BAG_EVENT, listener);
	window.addEventListener("storage", (event) => {
		if (event.key === BAG_KEY || event.key === MEMBER_KEY || event.key === null) listener();
	});
}

export function addToBag(line: Omit<BagLine, "qty">, qty = 1): void {
	const state = readBag();
	const existing = state.lines.find((entry) => lineKey(entry) === lineKey(line));
	if (existing) existing.qty = Math.min(MAX_QTY, existing.qty + qty);
	else state.lines.unshift({ ...line, qty: Math.min(MAX_QTY, qty) });
	writeBag(state);
	window.dispatchEvent(new CustomEvent("busana:bag-added", { detail: { ...line, qty } }));
}

export function setQty(key: string, qty: number): void {
	const state = readBag();
	const line = state.lines.find((entry) => lineKey(entry) === key);
	if (!line) return;
	line.qty = Math.max(1, Math.min(MAX_QTY, Math.floor(qty) || 1));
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
	state.lines.splice(Math.min(index, state.lines.length), 0, line);
	writeBag(state);
}

export function setVoucher(code: string | null): void {
	const state = readBag();
	state.voucher = code;
	writeBag(state);
}

export function clearBag(): void {
	writeBag({ lines: [], voucher: null });
}

export function bagCount(state = readBag()): number {
	return state.lines.reduce((sum, line) => sum + line.qty, 0);
}

/* ---------- grosir pricing ---------- */

/** The unit price for a product at a total quantity, colours and sizes mixed. */
export function unitPrice(item: CatalogItem, totalQty: number): { price: number; tier: CatalogTier | null } {
	let tier: CatalogTier | null = null;
	for (const candidate of item.tiers) if (totalQty >= candidate.min) tier = candidate;
	return { price: tier ? tier.price : item.price, tier };
}

export function nextTier(item: CatalogItem, totalQty: number): CatalogTier | null {
	return item.tiers.find((tier) => tier.min > totalQty) ?? null;
}

export interface ResolvedLine extends BagLine {
	key: string;
	item: CatalogItem;
	unit: number;
	lineTotal: number;
	retailTotal: number;
	productQty: number;
	tier: CatalogTier | null;
	next: CatalogTier | null;
	thumb: string;
}

export interface VoucherResult {
	voucher: Voucher | null;
	discount: number;
	shippingCap: number;
	error: string | null;
}

export interface Totals {
	lines: ResolvedLine[];
	groups: { seller: string; sellerName: string; sellerCity: string; sellerUrl: string; lines: ResolvedLine[] }[];
	count: number;
	subtotal: number;
	retailSubtotal: number;
	grosirSaving: number;
	weight: number;
	voucher: VoucherResult;
	total: number;
}

export function voucherByCode(code: string): Voucher | undefined {
	return VOUCHERS.find((voucher) => voucher.code === code.trim().toUpperCase());
}

export function evaluateVoucher(code: string | null, subtotal: number): VoucherResult {
	if (!code) return { voucher: null, discount: 0, shippingCap: 0, error: null };
	const voucher = voucherByCode(code);
	if (!voucher) return { voucher: null, discount: 0, shippingCap: 0, error: "That code does not exist. Check the spelling or pick a voucher below." };
	if (voucher.membersOnly && !readMember()) {
		return { voucher, discount: 0, shippingCap: 0, error: "This voucher is for Raya Members. Join for free to use it." };
	}
	if (subtotal < voucher.minSpend) {
		return {
			voucher,
			discount: 0,
			shippingCap: 0,
			error: `Add ${rupiah(voucher.minSpend - subtotal)} more to use ${voucher.code} (minimum spend ${rupiah(voucher.minSpend)}).`,
		};
	}
	if (voucher.kind === "shipping") return { voucher, discount: 0, shippingCap: voucher.value, error: null };
	const raw = voucher.kind === "percent" ? Math.round((subtotal * voucher.value) / 100) : voucher.value;
	return { voucher, discount: Math.min(raw, voucher.cap ?? raw, subtotal), shippingCap: 0, error: null };
}

export function totals(state: BagState = readBag()): Totals {
	const productQty = new Map<string, number>();
	for (const line of state.lines) productQty.set(line.sku, (productQty.get(line.sku) ?? 0) + line.qty);
	const lines: ResolvedLine[] = [];
	for (const line of state.lines) {
		const item = itemBySku(line.sku);
		if (!item) continue;
		const qty = productQty.get(line.sku) ?? line.qty;
		const { price, tier } = unitPrice(item, qty);
		lines.push({
			...line,
			key: lineKey(line),
			item,
			unit: price,
			lineTotal: price * line.qty,
			retailTotal: item.price * line.qty,
			productQty: qty,
			tier,
			next: nextTier(item, qty),
			thumb: item.colors.find((color) => color.name === line.color)?.thumb ?? item.thumb,
		});
	}
	const groups: Totals["groups"] = [];
	for (const line of lines) {
		let group = groups.find((entry) => entry.seller === line.item.seller);
		if (!group) {
			group = { seller: line.item.seller, sellerName: line.item.sellerName, sellerCity: line.item.sellerCity, sellerUrl: line.item.sellerUrl, lines: [] };
			groups.push(group);
		}
		group.lines.push(line);
	}
	const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
	const retailSubtotal = lines.reduce((sum, line) => sum + line.retailTotal, 0);
	const voucher = evaluateVoucher(state.voucher, subtotal);
	return {
		lines,
		groups,
		count: lines.reduce((sum, line) => sum + line.qty, 0),
		subtotal,
		retailSubtotal,
		grosirSaving: retailSubtotal - subtotal,
		weight: lines.reduce((sum, line) => sum + line.item.weight * line.qty, 0),
		voucher,
		total: subtotal - voucher.discount,
	};
}

/* ---------- wishlist ---------- */

export function readWishlist(): string[] {
	const list = readJson<unknown>(WISH_KEY, []);
	return Array.isArray(list) ? list.filter((sku): sku is string => typeof sku === "string") : [];
}

export function toggleWish(sku: string): boolean {
	const list = readWishlist();
	const has = list.includes(sku);
	const next = has ? list.filter((entry) => entry !== sku) : [sku, ...list];
	localStorage.setItem(WISH_KEY, JSON.stringify(next));
	window.dispatchEvent(new CustomEvent(WISH_EVENT));
	return !has;
}

export function clearWishlist(): void {
	localStorage.setItem(WISH_KEY, "[]");
	window.dispatchEvent(new CustomEvent(WISH_EVENT));
}

export function onWishChange(listener: () => void): void {
	window.addEventListener(WISH_EVENT, listener);
	window.addEventListener("storage", (event) => {
		if (event.key === WISH_KEY || event.key === null) listener();
	});
}

/* ---------- member ---------- */

export function readMember(): Member | null {
	const member = readJson<Member | null>(MEMBER_KEY, null);
	return member && typeof member.name === "string" ? member : null;
}

export function saveMember(member: Member): void {
	localStorage.setItem(MEMBER_KEY, JSON.stringify(member));
	window.dispatchEvent(new CustomEvent(BAG_EVENT));
}

export function clearMember(): void {
	localStorage.removeItem(MEMBER_KEY);
	window.dispatchEvent(new CustomEvent(BAG_EVENT));
}

/* ---------- orders ---------- */

export function saveOrder(order: OrderRecord): void {
	localStorage.setItem(ORDER_KEY, JSON.stringify(order));
}

export function readOrder(): OrderRecord | null {
	const order = readJson<OrderRecord | null>(ORDER_KEY, null);
	return order && typeof order.number === "string" && Array.isArray(order.lines) ? order : null;
}

export function onOrderChange(listener: () => void): void {
	window.addEventListener("storage", (event) => {
		if (event.key === ORDER_KEY || event.key === null) listener();
	});
}

/* ---------- formatting ---------- */

export function rupiah(value: number): string {
	return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);
}

export function escapeHtml(value: string): string {
	return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char);
}

export function variantLabel(line: Pick<BagLine, "color" | "size">): string {
	return [line.color, line.size].filter(Boolean).join(", ");
}
