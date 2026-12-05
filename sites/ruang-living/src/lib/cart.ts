/** The bag lives in localStorage so it survives reloads; every change fires `cart:change`. */

export interface CartLine {
	slug: string;
	variant?: string;
	qty: number;
}

export interface CatalogItem {
	slug: string;
	name: string;
	price: number;
	image: string;
	/** True when the image is a photograph (cover crop) rather than a transparent model render. */
	photo: boolean;
	url: string;
	category: string;
	delivery: "white-glove" | "courier";
	assembly: boolean;
	leadTime: string;
	variants: { name: string; label: string }[];
}

export interface Order {
	number: string;
	placedAt: string;
	name: string;
	email: string;
	phone: string;
	address: string;
	city: string;
	postalCode: string;
	deliveryLabel: string;
	deliveryDate: string;
	payment: string;
	lines: { name: string; variant?: string; qty: number; price: number; image: string; photo: boolean; url: string; assembly: boolean }[];
	subtotal: number;
	delivery: number;
	assembly: number;
	total: number;
}

const KEY = "ruang-cart-v1";
const ORDER_KEY = "ruang-last-order";
export const MAX_QTY = 10;

export function readCart(): CartLine[] {
	try {
		const raw = JSON.parse(localStorage.getItem(KEY) ?? "[]");
		return Array.isArray(raw) ? raw.filter((line) => typeof line?.slug === "string" && Number.isFinite(line.qty)) : [];
	} catch {
		return [];
	}
}

function writeCart(lines: CartLine[]): void {
	localStorage.setItem(KEY, JSON.stringify(lines));
	window.dispatchEvent(new CustomEvent("cart:change", { detail: lines }));
}

const same = (line: CartLine, slug: string, variant?: string) => line.slug === slug && (line.variant ?? "") === (variant ?? "");

export function addToCart(slug: string, qty = 1, variant?: string): void {
	const lines = readCart();
	const existing = lines.find((line) => same(line, slug, variant));
	if (existing) existing.qty = Math.min(MAX_QTY, existing.qty + qty);
	else lines.push({ slug, variant, qty: Math.min(MAX_QTY, qty) });
	writeCart(lines);
}

export function setQty(slug: string, variant: string | undefined, qty: number): void {
	const lines = readCart()
		.map((line) => (same(line, slug, variant) ? { ...line, qty: Math.max(0, Math.min(MAX_QTY, qty)) } : line))
		.filter((line) => line.qty > 0);
	writeCart(lines);
}

export function removeLine(slug: string, variant?: string): void {
	writeCart(readCart().filter((line) => !same(line, slug, variant)));
}

export function clearCart(): void {
	writeCart([]);
}

export function cartCount(lines = readCart()): number {
	return lines.reduce((sum, line) => sum + line.qty, 0);
}

export function readCatalog(): CatalogItem[] {
	const node = document.getElementById("catalog-data");
	return node?.textContent ? (JSON.parse(node.textContent) as CatalogItem[]) : [];
}

export interface ResolvedLine {
	line: CartLine;
	item: CatalogItem;
	variantLabel?: string;
	total: number;
}

/** Joins bag lines with the catalogue; lines for products that no longer exist are dropped. */
export function resolveLines(lines: CartLine[], catalog: CatalogItem[]): ResolvedLine[] {
	return lines.flatMap((line) => {
		const item = catalog.find((candidate) => candidate.slug === line.slug);
		if (!item) return [];
		const variantLabel = item.variants.find((variant) => variant.name === line.variant)?.label;
		return [{ line, item, variantLabel, total: item.price * line.qty }];
	});
}

export function saveOrder(order: Order): void {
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

export const rupiah = (value: number) =>
	new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);

export function escapeHtml(value: string): string {
	return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char);
}
