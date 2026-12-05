/**
 * Client-side state for the demo: bag, compare list, placed demo orders and
 * toasts. Everything lives in localStorage and every change fires a window
 * event, so the header, drawer and pages stay in sync (also across tabs).
 */
import { formatRupiah } from "@showcase/seo";
import { iconSvg, type IconName } from "./icons";

export const BAG_EVENT = "nyala:bag";
export const COMPARE_EVENT = "nyala:compare";
export const ORDERS_EVENT = "nyala:orders";
export const COMPARE_MAX = 3;

export interface BagItem {
	/** slug|colour|option */
	key: string;
	slug: string;
	name: string;
	brand: string;
	path: string;
	image: string;
	colour: string;
	option?: string;
	unitPrice: number;
	regularPrice: number;
	qty: number;
	maxQty: number;
	warrantyMonths: number;
}

export interface DemoOrder {
	number: string;
	placedAt: string;
	items: BagItem[];
	subtotal: number;
	shipping: number;
	discount: number;
	total: number;
	courier: string;
	courierId: string;
	eta: string;
	payment: string;
	paymentDetail?: string;
	contact: { name: string; email: string; phone: string };
	address: { street: string; district: string; city: string; postalCode: string; notes?: string };
}

const KEYS = {
	bag: "nyala:bag",
	compare: "nyala:compare",
	orders: "nyala:orders",
	lastOrder: "nyala:last-order",
} as const;

function readJson<T>(key: string, fallback: T): T {
	try {
		const raw = localStorage.getItem(key);
		return raw ? (JSON.parse(raw) as T) : fallback;
	} catch {
		return fallback;
	}
}

function writeJson(key: string, value: unknown): void {
	try {
		localStorage.setItem(key, JSON.stringify(value));
	} catch {
		/* storage full or blocked: the demo keeps working for this page view */
	}
}

/* ---------- bag ---------- */

export function getBag(): BagItem[] {
	const items = readJson<BagItem[]>(KEYS.bag, []);
	return Array.isArray(items) ? items.filter((item) => item && typeof item.key === "string" && item.qty > 0) : [];
}

function saveBag(items: BagItem[]): void {
	writeJson(KEYS.bag, items);
	window.dispatchEvent(new CustomEvent(BAG_EVENT));
}

export function bagKey(slug: string, colour: string, option?: string): string {
	return [slug, colour, option ?? ""].join("|");
}

/** Adds an item, capping the quantity at the stock left; returns the quantity now in the bag. */
export function addToBag(item: Omit<BagItem, "key" | "qty">, qty = 1): { qty: number; capped: boolean } {
	const items = getBag();
	const key = bagKey(item.slug, item.colour, item.option);
	const existing = items.find((entry) => entry.key === key);
	const wanted = (existing?.qty ?? 0) + qty;
	const next = Math.min(wanted, item.maxQty, 10);
	if (existing) Object.assign(existing, item, { qty: next });
	else items.unshift({ ...item, key, qty: next });
	saveBag(items);
	return { qty: next, capped: next < wanted };
}

export function setQty(key: string, qty: number): void {
	const items = getBag();
	const item = items.find((entry) => entry.key === key);
	if (!item) return;
	item.qty = Math.max(1, Math.min(qty, item.maxQty, 10));
	saveBag(items);
}

export function removeFromBag(key: string): BagItem | undefined {
	const items = getBag();
	const removed = items.find((entry) => entry.key === key);
	saveBag(items.filter((entry) => entry.key !== key));
	return removed;
}

export function restoreToBag(item: BagItem): void {
	const items = getBag();
	if (!items.some((entry) => entry.key === item.key)) items.unshift(item);
	saveBag(items);
}

export function clearBag(): void {
	saveBag([]);
}

export function bagCount(items: BagItem[] = getBag()): number {
	return items.reduce((sum, item) => sum + item.qty, 0);
}

export function bagSubtotal(items: BagItem[] = getBag()): number {
	return items.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
}

export function bagSavings(items: BagItem[] = getBag()): number {
	return items.reduce((sum, item) => sum + Math.max(0, item.regularPrice - item.unitPrice) * item.qty, 0);
}

/* ---------- compare ---------- */

export function getCompare(): string[] {
	const list = readJson<string[]>(KEYS.compare, []);
	return Array.isArray(list) ? list.filter((slug) => typeof slug === "string").slice(0, COMPARE_MAX) : [];
}

export function setCompare(slugs: string[]): void {
	writeJson(KEYS.compare, Array.from(new Set(slugs)).slice(0, COMPARE_MAX));
	window.dispatchEvent(new CustomEvent(COMPARE_EVENT));
}

/** Adds or removes a product; refuses a fourth product. */
export function toggleCompare(slug: string): "added" | "removed" | "full" {
	const list = getCompare();
	if (list.includes(slug)) {
		setCompare(list.filter((entry) => entry !== slug));
		return "removed";
	}
	if (list.length >= COMPARE_MAX) return "full";
	setCompare([...list, slug]);
	return "added";
}

/* ---------- demo orders ---------- */

export function getOrders(): DemoOrder[] {
	const orders = readJson<DemoOrder[]>(KEYS.orders, []);
	return Array.isArray(orders) ? orders : [];
}

export function saveOrder(order: DemoOrder): void {
	writeJson(KEYS.orders, [order, ...getOrders().filter((entry) => entry.number !== order.number)].slice(0, 10));
	writeJson(KEYS.lastOrder, order.number);
	window.dispatchEvent(new CustomEvent(ORDERS_EVENT));
}

export function getLastOrder(): DemoOrder | undefined {
	const number = readJson<string | null>(KEYS.lastOrder, null);
	return getOrders().find((order) => order.number === number);
}

export function newOrderNumber(now = new Date()): string {
	const yy = String(now.getFullYear()).slice(2);
	const mm = String(now.getMonth() + 1).padStart(2, "0");
	const serial = String(Math.floor(10000 + Math.random() * 89999));
	return `NY-${yy}${mm}-${serial}`;
}

/* ---------- toasts ---------- */

export interface ToastOptions {
	title: string;
	body?: string;
	tone?: "success" | "info" | "error";
	action?: { label: string; href?: string; onClick?: () => void };
	icon?: IconName;
	duration?: number;
}

export function toast(options: ToastOptions): void {
	const region = document.querySelector<HTMLElement>("[data-toast-region]");
	if (!region) return;
	const { title, body, tone = "success", action, icon, duration = 4200 } = options;
	const node = document.createElement("div");
	node.className = "toast";
	node.dataset.tone = tone;
	const iconName: IconName = icon ?? (tone === "error" ? "alert" : tone === "info" ? "info" : "check");
	node.innerHTML = `<span class="toast__icon">${iconSvg(iconName, 16)}</span><p class="toast__text"><strong></strong><span></span></p>`;
	node.querySelector("strong")!.textContent = title;
	node.querySelector(".toast__text span")!.textContent = body ?? "";
	if (action) {
		const link = document.createElement(action.href ? "a" : "button");
		link.textContent = action.label;
		if (action.href && link instanceof HTMLAnchorElement) link.href = action.href;
		if (link instanceof HTMLButtonElement) {
			link.type = "button";
			link.className = "toast__action";
		}
		if (action.onClick) link.addEventListener("click", () => {
			action.onClick?.();
			dismiss();
		});
		node.append(link);
	}
	region.append(node);
	while (region.children.length > 3) region.firstElementChild?.remove();
	let timer = window.setTimeout(dismiss, duration);
	node.addEventListener("mouseenter", () => window.clearTimeout(timer));
	node.addEventListener("mouseleave", () => {
		timer = window.setTimeout(dismiss, 1800);
	});
	function dismiss() {
		node.classList.add("is-leaving");
		window.setTimeout(() => node.remove(), 260);
	}
}

export const rupiah = formatRupiah;
