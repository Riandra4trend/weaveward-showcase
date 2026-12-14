/**
 * Client state persisted in localStorage: the bag, the wishlist, the demo
 * member account and the last order. Bag lines keep only the SKU, colour,
 * size and quantity; names, prices and thumbnails come from the catalogue JSON
 * every page embeds, so a stale bag can never show a wrong price.
 */
import { POLICY, TIERS, type Tier } from "../data/site";

export interface CatalogItem {
	sku: string;
	slug: string;
	name: string;
	brand: string;
	brandName: string;
	url: string;
	price: number;
	compareAt: number | null;
	category: string;
	type: string;
	colours: { name: string; thumb: string }[];
	sizes: { label: string; stock: number }[];
	thumb: string;
	/** Estimated ship window text for pre-order pieces. */
	preorder: string | null;
	/** ISO date when a members-first drop opens to everyone. */
	earlyAccess: string | null;
}

export interface BagLine {
	sku: string;
	colour: string;
	size: string;
	qty: number;
}

export interface BagState {
	lines: BagLine[];
	promo: string | null;
}

export interface Member {
	name: string;
	email: string;
	tier: Tier["id"];
	points: number;
	/** Spend in the last 12 months, which sets the tier. */
	spend: number;
	joined: string;
}

export type PaymentMethod = "qris" | "va" | "ewallet" | "card" | "cod";
export type OrderStatus = "awaiting_payment" | "paid" | "expired" | "cod";

export interface OrderLine extends BagLine {
	name: string;
	brandName: string;
	price: number;
	thumb: string;
	url: string;
	preorder: string | null;
}

export interface Order {
	number: string;
	placedAt: string;
	status: OrderStatus;
	contact: { name: string; email: string; phone: string };
	address: { street: string; city: string; postcode: string; notes: string };
	courier: { id: string; name: string; price: number; arrival: string };
	payment: {
		method: PaymentMethod;
		/** Bank for virtual accounts, wallet for e-wallets, network for cards. */
		provider: string;
		label: string;
		vaNumber?: string;
		cardLast4?: string;
		walletPhone?: string;
		expiresAt?: string;
		paidAt?: string;
	};
	lines: OrderLine[];
	subtotal: number;
	discount: number;
	shipping: number;
	codFee: number;
	/** Kurasi Points redeemed on this order, worth Rp 1 each. */
	pointsUsed: number;
	total: number;
	points: number;
	tier: Tier["id"];
	promo: string | null;
}

export const BAG_KEY = "kurasi:bag:v1";
export const WISH_KEY = "kurasi:wishlist:v1";
export const MEMBER_KEY = "kurasi:member:v1";
export const ORDER_KEY = "kurasi:order:last";
const BAG_EVENT = "kurasi:bag-change";
const WISH_EVENT = "kurasi:wishlist-change";
const MEMBER_EVENT = "kurasi:member-change";
const MAX_QTY = 5;

let catalogCache: CatalogItem[] | null = null;

export function catalog(): CatalogItem[] {
	if (catalogCache) return catalogCache;
	const node = document.getElementById("kurasi-catalog");
	catalogCache = node?.textContent ? (JSON.parse(node.textContent) as CatalogItem[]) : [];
	return catalogCache;
}

export function itemBySku(sku: string): CatalogItem | undefined {
	return catalog().find((item) => item.sku === sku);
}

export function lineKey(line: Pick<BagLine, "sku" | "colour" | "size">): string {
	return `${line.sku}|${line.colour}|${line.size}`;
}

function readJson<T>(key: string): T | null {
	try {
		const raw = localStorage.getItem(key) ?? sessionStorage.getItem(key);
		return raw ? (JSON.parse(raw) as T) : null;
	} catch {
		return null;
	}
}

function writeJson(key: string, value: unknown, event: string): void {
	const text = JSON.stringify(value);
	try {
		localStorage.setItem(key, text);
	} catch {
		try {
			sessionStorage.setItem(key, text);
		} catch {
			/* Storage is unavailable: state still works for this page view. */
		}
	}
	window.dispatchEvent(new CustomEvent(event));
}

/** Calls the listener when a key changes in this tab (custom event) or another tab (storage event). */
function listen(key: string, event: string, listener: () => void): void {
	window.addEventListener(event, listener);
	window.addEventListener("storage", (e) => {
		if (e.key === null || e.key === key) listener();
	});
}

/* ---------- bag ---------- */

export function readBag(): BagState {
	const parsed = readJson<Partial<BagState>>(BAG_KEY);
	const lines = Array.isArray(parsed?.lines)
		? parsed.lines.filter((line) => line && typeof line.sku === "string" && itemBySku(line.sku) && line.qty > 0)
		: [];
	return { lines, promo: parsed?.promo === POLICY.promo.code ? parsed.promo : null };
}

const writeBag = (state: BagState) => writeJson(BAG_KEY, state, BAG_EVENT);

export function onBagChange(listener: (state: BagState) => void): void {
	listen(BAG_KEY, BAG_EVENT, () => listener(readBag()));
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

export function applyPromo(code: string): "ok" | "invalid" | "minimum" {
	const normalised = code.trim().toUpperCase();
	if (normalised !== POLICY.promo.code) return "invalid";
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

export const MAX_LINE_QTY = MAX_QTY;

/* ---------- member and points ---------- */

export function readMember(): Member | null {
	const member = readJson<Member>(MEMBER_KEY);
	return member && typeof member.email === "string" ? member : null;
}

export function saveMember(member: Member | null): void {
	if (member) writeJson(MEMBER_KEY, member, MEMBER_EVENT);
	else {
		try {
			localStorage.removeItem(MEMBER_KEY);
		} catch {
			/* ignore */
		}
		window.dispatchEvent(new CustomEvent(MEMBER_EVENT));
	}
}

export function onMemberChange(listener: (member: Member | null) => void): void {
	listen(MEMBER_KEY, MEMBER_EVENT, () => listener(readMember()));
}

export function tierFor(spend: number): Tier {
	return [...TIERS].reverse().find((tier) => spend >= tier.threshold) ?? TIERS[0];
}

export function tierById(id: Tier["id"]): Tier {
	return TIERS.find((tier) => tier.id === id) ?? TIERS[0];
}

/** Points earned on merchandise after discounts, at the tier's cashback rate. */
export function pointsFor(merchandise: number, tier: Tier): number {
	return Math.floor((merchandise * tier.rate) / 100);
}

/* ---------- totals ---------- */

export interface Totals {
	count: number;
	subtotal: number;
	discount: number;
	/** Subtotal after the promo, used for the free-shipping threshold and points. */
	merchandise: number;
	toFreeShipping: number;
	hasPreorder: boolean;
	tier: Tier;
	points: number;
	/** Whether the shopper is signed in and will actually collect the points. */
	collects: boolean;
}

export function totals(state: BagState): Totals {
	let count = 0;
	let subtotal = 0;
	let hasPreorder = false;
	for (const line of state.lines) {
		const item = itemBySku(line.sku);
		if (!item) continue;
		count += line.qty;
		subtotal += item.price * line.qty;
		if (item.preorder) hasPreorder = true;
	}
	const discount =
		state.promo && subtotal >= POLICY.promo.minimum ? Math.min(POLICY.promo.cap, Math.round((subtotal * POLICY.promo.percent) / 100)) : 0;
	const merchandise = subtotal - discount;
	const member = readMember();
	const tier = member ? tierById(member.tier) : TIERS[0];
	return {
		count,
		subtotal,
		discount,
		merchandise,
		toFreeShipping: tier.id === "sahabat" ? Math.max(0, POLICY.freeShippingThreshold - merchandise) : 0,
		hasPreorder,
		tier,
		points: pointsFor(merchandise, tier),
		collects: Boolean(member),
	};
}

/* ---------- wishlist ---------- */

export function readWishlist(): string[] {
	const list = readJson<string[]>(WISH_KEY);
	return Array.isArray(list) ? list.filter((slug) => typeof slug === "string") : [];
}

export function toggleWish(slug: string): boolean {
	const list = readWishlist();
	const has = list.includes(slug);
	const next = has ? list.filter((entry) => entry !== slug) : [slug, ...list];
	writeJson(WISH_KEY, next, WISH_EVENT);
	return !has;
}

export function onWishlistChange(listener: (list: string[]) => void): void {
	listen(WISH_KEY, WISH_EVENT, () => listener(readWishlist()));
}

/* ---------- orders ---------- */

export function saveOrder(order: Order): void {
	writeJson(ORDER_KEY, order, "kurasi:order-change");
}

export function readOrder(): Order | null {
	const order = readJson<Order>(ORDER_KEY);
	return order && typeof order.number === "string" && Array.isArray(order.lines) ? order : null;
}

export function onOrderChange(listener: (order: Order | null) => void): void {
	listen(ORDER_KEY, "kurasi:order-change", () => listener(readOrder()));
}

/* ---------- formatting ---------- */

const IDR = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });
const NUM = new Intl.NumberFormat("id-ID");

export function rupiah(value: number): string {
	return IDR.format(value);
}

export function formatPoints(value: number): string {
	return NUM.format(value);
}

export function escapeHtml(value: string): string {
	return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char);
}

export function colourThumb(item: CatalogItem, colour: string): string {
	return item.colours.find((entry) => entry.name === colour)?.thumb ?? item.thumb;
}
