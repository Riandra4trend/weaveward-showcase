/** The bag in localStorage: custom designs with their size breakdown and thumbnail, and ready-made drops by size. */
import type { SizeId } from "../data/catalog";
import type { Assets, Design } from "./design";

export const CART_KEY = "threadform-bag-v1";
export const ORDER_KEY = "threadform-last-order";
export const CART_EVENT = "threadform:cart";

export interface CartLine {
	id: string;
	kind: "custom" | "product";
	name: string;
	detail: string;
	/** A data URL rendered from the 3D view, or a built image URL for drops. */
	thumb: string;
	slug?: string;
	size?: SizeId;
	sizes?: Partial<Record<SizeId, number>>;
	quantity: number;
	unit: number;
	total: number;
	design?: Design;
	assets?: Assets;
}

export function readCart(): CartLine[] {
	try {
		const raw = JSON.parse(localStorage.getItem(CART_KEY) ?? "[]");
		return Array.isArray(raw) ? raw.filter((line) => line && typeof line.id === "string" && typeof line.total === "number") : [];
	} catch {
		return [];
	}
}

/** Saves the bag; returns false when the browser's storage is full. */
export function writeCart(lines: CartLine[]): boolean {
	try {
		localStorage.setItem(CART_KEY, JSON.stringify(lines));
		window.dispatchEvent(new CustomEvent(CART_EVENT));
		return true;
	} catch {
		return false;
	}
}

export function addLine(line: CartLine): boolean {
	const lines = readCart();
	const existing = line.kind === "product" ? lines.find((item) => item.kind === "product" && item.slug === line.slug && item.size === line.size) : undefined;
	if (existing) {
		existing.quantity += line.quantity;
		existing.total = existing.unit * existing.quantity;
		return writeCart(lines);
	}
	lines.push(line);
	if (writeCart(lines)) return true;
	// Storage full: keep the line but drop uploaded artwork from it, which is the heavy part.
	line.assets = undefined;
	return writeCart(lines);
}

/** The image for a line: drops use the current render from the page's thumb map, designs their own 3D snapshot. */
export function lineThumb(line: Pick<CartLine, "kind" | "slug" | "thumb">): string {
	if (line.kind === "product" && line.slug) {
		try {
			const map = JSON.parse(document.getElementById("product-thumbs")?.textContent ?? "{}") as Record<string, string>;
			if (map[line.slug]) return map[line.slug] as string;
		} catch {
			/* Fall back to the stored thumbnail. */
		}
	}
	return line.thumb;
}

export const cartCount = (lines = readCart()): number => lines.reduce((sum, line) => sum + line.quantity, 0);
export const cartSubtotal = (lines = readCart()): number => lines.reduce((sum, line) => sum + line.total, 0);
