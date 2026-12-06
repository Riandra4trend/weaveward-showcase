/**
 * Browser state in localStorage: the cart, cart settings (bags and promo code),
 * the chosen delivery area and the order history. Every write dispatches an event
 * so the header, cards and pages stay in sync, also across tabs.
 */
import type { Art } from "../data/products";
import { areaByKey, DEFAULT_AREA, districtOf, type Area, type District } from "../lib/delivery";

export type SubPref = "similar" | "contact" | "none";

export const SUB_LABELS: Record<SubPref, string> = {
	similar: "Allow a similar item",
	contact: "Contact me first",
	none: "Do not substitute",
};

export interface CartLine {
	id: string;
	slug: string;
	name: string;
	/** "500 g", "250 g bunch", "Pack of 10". */
	size: string;
	grams?: number;
	weighed: boolean;
	price: number;
	qty: number;
	href: string;
	thumb?: string;
	art?: Art;
	sub: SubPref;
}

export interface CartSettings {
	bags: boolean;
	promo: string | null;
}

export interface AreaChoice {
	area: string;
	district: string;
	/** False until the shopper confirms an area themselves. */
	confirmed: boolean;
}

export interface Order {
	number: string;
	placedAt: string;
	slot: { id: string; date: string; start: number; end: number; label: string; dateLabel: string };
	area: string;
	district: string;
	name: string;
	phone: string;
	address: string;
	notes: string;
	payment: string;
	paymentDetail: string;
	lines: CartLine[];
	subtotal: number;
	discount: number;
	delivery: number;
	bagFee: number;
	total: number;
	promo: string | null;
}

const CART_KEY = "petik-cart-v1";
const SETTINGS_KEY = "petik-cart-settings-v1";
const AREA_KEY = "petik-area-v1";
const ORDERS_KEY = "petik-orders-v1";
export const MAX_QTY = 30;

function readJson<T>(key: string, fallback: T): T {
	try {
		const raw = localStorage.getItem(key);
		return raw ? (JSON.parse(raw) as T) : fallback;
	} catch {
		return fallback;
	}
}

function writeJson(key: string, value: unknown, event: string) {
	localStorage.setItem(key, JSON.stringify(value));
	document.dispatchEvent(new CustomEvent(event, { detail: value }));
}

/* ---------- Cart ---------- */

export function readCart(): CartLine[] {
	const lines = readJson<unknown>(CART_KEY, []);
	return Array.isArray(lines) ? (lines as CartLine[]).filter((line) => line && typeof line.id === "string" && line.qty > 0) : [];
}

function writeCart(lines: CartLine[]) {
	writeJson(CART_KEY, lines, "cart:change");
}

export function lineQty(id: string): number {
	return readCart().find((line) => line.id === id)?.qty ?? 0;
}

export function addLine(line: Omit<CartLine, "qty" | "sub"> & { qty?: number; sub?: SubPref }): CartLine[] {
	const lines = readCart();
	const existing = lines.find((candidate) => candidate.id === line.id);
	const qty = line.qty ?? 1;
	if (existing) {
		existing.qty = Math.min(MAX_QTY, existing.qty + qty);
		if (line.sub) existing.sub = line.sub;
	} else {
		lines.push({ ...line, qty: Math.min(MAX_QTY, qty), sub: line.sub ?? "similar" });
	}
	writeCart(lines);
	return lines;
}

export function setQty(id: string, qty: number): CartLine[] {
	const lines = readCart()
		.map((line) => (line.id === id ? { ...line, qty: Math.max(0, Math.min(MAX_QTY, qty)) } : line))
		.filter((line) => line.qty > 0);
	writeCart(lines);
	return lines;
}

export function setSub(id: string, sub: SubPref): CartLine[] {
	const lines = readCart().map((line) => (line.id === id ? { ...line, sub } : line));
	writeCart(lines);
	return lines;
}

export function removeLine(id: string): { lines: CartLine[]; removed?: CartLine; index: number } {
	const current = readCart();
	const index = current.findIndex((line) => line.id === id);
	const removed = current[index];
	const lines = current.filter((line) => line.id !== id);
	writeCart(lines);
	return { lines, removed, index };
}

export function restoreLine(line: CartLine, index: number) {
	const lines = readCart().filter((candidate) => candidate.id !== line.id);
	lines.splice(Math.min(index, lines.length), 0, line);
	writeCart(lines);
}

export function clearCart() {
	writeCart([]);
}

export const cartCount = (lines: CartLine[]) => lines.reduce((sum, line) => sum + line.qty, 0);
export const cartSubtotal = (lines: CartLine[]) => lines.reduce((sum, line) => sum + line.price * line.qty, 0);

export function readSettings(): CartSettings {
	return { bags: false, promo: null, ...readJson<Partial<CartSettings>>(SETTINGS_KEY, {}) };
}

export function writeSettings(settings: CartSettings) {
	writeJson(SETTINGS_KEY, settings, "cart:settings");
}

/* ---------- Delivery area ---------- */

export function readArea(): { choice: AreaChoice; area: Area; district: District } {
	const saved = readJson<Partial<AreaChoice>>(AREA_KEY, {});
	const area = areaByKey(saved.area) ?? areaByKey(DEFAULT_AREA.area)!;
	const district = districtOf(area, saved.district) ?? districtOf(area, DEFAULT_AREA.district) ?? area.districts[0]!;
	return { choice: { area: area.key, district: district.name, confirmed: Boolean(saved.confirmed) }, area, district };
}

export function writeArea(choice: AreaChoice) {
	writeJson(AREA_KEY, choice, "area:change");
}

/* ---------- Orders ---------- */

export function readOrders(): Order[] {
	const orders = readJson<unknown>(ORDERS_KEY, []);
	return Array.isArray(orders) ? (orders as Order[]).filter((order) => order && typeof order.number === "string") : [];
}

export function saveOrder(order: Order) {
	writeJson(ORDERS_KEY, [order, ...readOrders().filter((candidate) => candidate.number !== order.number)].slice(0, 20), "orders:change");
}

/** Re-broadcast changes made in other tabs. */
addEventListener("storage", (event) => {
	if (event.key === CART_KEY) document.dispatchEvent(new CustomEvent("cart:change", { detail: readCart() }));
	if (event.key === AREA_KEY) document.dispatchEvent(new CustomEvent("area:change"));
	if (event.key === ORDERS_KEY) document.dispatchEvent(new CustomEvent("orders:change"));
});
