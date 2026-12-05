/** The bag lives in localStorage so it survives reloads; every change fires a `kala:cart` event. */
import { productById, type Product } from "../data/products";

export interface CartLine {
	id: string;
	qty: number;
}

export interface CartItem extends CartLine {
	product: Product;
	total: number;
}

const KEY = "kala-bag-v1";
export const MAX_QTY = 24;

export function readCart(): CartLine[] {
	try {
		const raw = JSON.parse(localStorage.getItem(KEY) ?? "[]") as unknown;
		if (!Array.isArray(raw)) return [];
		return raw
			.filter((line): line is CartLine => typeof line?.id === "string" && Number.isInteger(line?.qty) && !!productById(line.id))
			.map((line) => ({ id: line.id, qty: Math.min(MAX_QTY, Math.max(1, line.qty)) }));
	} catch {
		return [];
	}
}

function writeCart(lines: CartLine[]): void {
	localStorage.setItem(KEY, JSON.stringify(lines));
	window.dispatchEvent(new CustomEvent("kala:cart"));
}

export function addToCart(id: string, qty = 1): void {
	const lines = readCart();
	const line = lines.find((candidate) => candidate.id === id);
	if (line) line.qty = Math.min(MAX_QTY, line.qty + qty);
	else lines.push({ id, qty: Math.min(MAX_QTY, qty) });
	writeCart(lines);
}

export function setQty(id: string, qty: number): void {
	const lines = readCart()
		.map((line) => (line.id === id ? { ...line, qty: Math.min(MAX_QTY, qty) } : line))
		.filter((line) => line.qty > 0);
	writeCart(lines);
}

export function removeFromCart(id: string): void {
	writeCart(readCart().filter((line) => line.id !== id));
}

export function clearCart(): void {
	writeCart([]);
}

export function cartItems(): CartItem[] {
	return readCart().flatMap((line) => {
		const product = productById(line.id);
		return product ? [{ ...line, product, total: product.price * line.qty }] : [];
	});
}

export const cartCount = (): number => readCart().reduce((sum, line) => sum + line.qty, 0);

export const cartSubtotal = (): number => cartItems().reduce((sum, item) => sum + item.total, 0);

/** Number of cans in the bag, counting packs and bundles by their size. */
export const cartCans = (): number => cartItems().reduce((sum, item) => sum + item.product.cans * item.qty, 0);
