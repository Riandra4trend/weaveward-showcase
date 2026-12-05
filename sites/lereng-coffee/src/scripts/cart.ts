/** The bag lives in localStorage so it survives reloads and is shared across tabs. */
import { formatRupiah } from "@showcase/seo";
import { ICONS, type IconName } from "../lib/icons";

export interface CartLine {
	id: string;
	kind: "coffee" | "gear" | "subscription";
	slug: string;
	name: string;
	variant: string;
	unitPrice: number;
	qty: number;
	href: string;
	/** Bag colour for coffee thumbnails. */
	color?: string;
	/** Small image URL for gear thumbnails. */
	image?: string;
	/** Full price before the subscription discount, to show the saving. */
	fullPrice?: number;
}

export interface Order {
	number: string;
	placedAt: string;
	lines: CartLine[];
	subtotal: number;
	shipping: number;
	total: number;
	courier: string;
	courierEta: string;
	payment: string;
	paymentNote: string;
	customer: { name: string; email: string; phone: string; address: string; city: string; province: string; postal: string; notes: string };
}

const CART_KEY = "lereng-cart-v1";
const ORDER_KEY = "lereng-last-order-v1";
export const MAX_QTY = 20;

export function readCart(): CartLine[] {
	try {
		const raw = localStorage.getItem(CART_KEY);
		const parsed: unknown = raw ? JSON.parse(raw) : [];
		return Array.isArray(parsed) ? (parsed as CartLine[]).filter((line) => line && typeof line.id === "string" && line.qty > 0) : [];
	} catch {
		return [];
	}
}

function writeCart(lines: CartLine[]) {
	localStorage.setItem(CART_KEY, JSON.stringify(lines));
	document.dispatchEvent(new CustomEvent("cart:change", { detail: lines }));
}

export function addLine(line: CartLine): CartLine[] {
	const lines = readCart();
	const existing = lines.find((candidate) => candidate.id === line.id);
	if (existing && line.kind !== "subscription") existing.qty = Math.min(MAX_QTY, existing.qty + line.qty);
	else if (existing) Object.assign(existing, line);
	else lines.push(line);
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

export function removeLine(id: string): CartLine[] {
	const lines = readCart().filter((line) => line.id !== id);
	writeCart(lines);
	return lines;
}

export function clearCart() {
	writeCart([]);
}

export const cartCount = (lines: CartLine[]) => lines.reduce((sum, line) => sum + line.qty, 0);
export const cartSubtotal = (lines: CartLine[]) => lines.reduce((sum, line) => sum + line.unitPrice * line.qty, 0);

export function saveOrder(order: Order) {
	sessionStorage.setItem(ORDER_KEY, JSON.stringify(order));
	localStorage.setItem(ORDER_KEY, JSON.stringify(order));
}

export function readOrder(): Order | null {
	try {
		const raw = sessionStorage.getItem(ORDER_KEY) ?? localStorage.getItem(ORDER_KEY);
		return raw ? (JSON.parse(raw) as Order) : null;
	} catch {
		return null;
	}
}

export const escapeHtml = (value: string) =>
	value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);

export function icon(name: IconName, size = 20) {
	return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name]}</svg>`;
}

/** A small product thumbnail: a mini pouch for coffee, the photo for gear, a badge for subscriptions. */
export function thumbHtml(line: CartLine) {
	if (line.image) return `<img src="${escapeHtml(line.image)}" alt="" width="72" height="72" loading="lazy" />`;
	if (line.kind === "subscription") return `<span class="thumb-sub">${icon("repeat", 26)}</span>`;
	const color = line.color ?? "#5c3d2c";
	return `<svg viewBox="0 0 72 72" aria-hidden="true"><path d="M20 14h32l3 46a3 3 0 0 1-3 3H20a3 3 0 0 1-3-3l3-46Z" fill="${escapeHtml(color)}"/><rect x="18" y="14" width="36" height="6" fill="#000" opacity=".16"/><rect x="24" y="32" width="24" height="20" rx="4" fill="#f4ecdf"/><path d="M28 40h16M30 45h12" stroke="${escapeHtml(color)}" stroke-width="2" stroke-linecap="round"/></svg>`;
}

export const rupiah = formatRupiah;

/* ---------- toasts ---------- */

interface ToastOptions {
	title: string;
	text?: string;
	actionHref?: string;
	actionLabel?: string;
	tone?: "success" | "info" | "error";
}

export function showToast({ title, text, actionHref, actionLabel, tone = "success" }: ToastOptions) {
	const region = document.getElementById("toast-region");
	if (!region) return;
	const toast = document.createElement("div");
	toast.className = `toast toast-${tone}`;
	const iconName: IconName = tone === "error" ? "alert" : tone === "info" ? "info" : "check";
	toast.innerHTML = `
		<span class="toast-icon">${icon(iconName, 18)}</span>
		<div class="toast-body"><strong>${escapeHtml(title)}</strong>${text ? `<span>${escapeHtml(text)}</span>` : ""}</div>
		${actionHref ? `<a class="toast-action" href="${escapeHtml(actionHref)}">${escapeHtml(actionLabel ?? "View")}</a>` : ""}
		<button type="button" class="toast-close" aria-label="Dismiss notification">${icon("close", 16)}</button>`;
	region.append(toast);
	requestAnimationFrame(() => toast.classList.add("is-in"));
	const dismiss = () => {
		toast.classList.remove("is-in");
		toast.addEventListener("transitionend", () => toast.remove(), { once: true });
		setTimeout(() => toast.remove(), 500);
	};
	toast.querySelector(".toast-close")?.addEventListener("click", dismiss);
	setTimeout(dismiss, 4800);
}

/** Pulses the bag button in the header so adding something feels physical. */
export function bumpBag() {
	document.querySelectorAll<HTMLElement>("[data-bag-button]").forEach((button) => {
		button.classList.remove("is-bumped");
		void button.offsetWidth;
		button.classList.add("is-bumped");
	});
}
