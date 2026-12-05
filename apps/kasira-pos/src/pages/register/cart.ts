import { useCallback, useEffect, useState } from "react";
import type { Cart, CartLine, Discount, LineModifier, OrderType, OutletId } from "../../db/schema";
import { uid } from "../../lib/format";

export interface CartState extends Cart {
	heldId?: string;
	heldLabel?: string;
}

export const emptyCart = (): CartState => ({ lines: [], type: "dine-in", redeemPoints: 0 });

const key = (outletId: OutletId) => `kasira.cart.${outletId}`;

function load(outletId: OutletId): CartState {
	try {
		const raw = localStorage.getItem(key(outletId));
		return raw ? { ...emptyCart(), ...(JSON.parse(raw) as CartState) } : emptyCart();
	} catch {
		return emptyCart();
	}
}

const sameModifiers = (a: LineModifier[], b: LineModifier[]) =>
	a.length === b.length && a.map((m) => `${m.groupId}:${m.optionId}`).sort().join("|") === b.map((m) => `${m.groupId}:${m.optionId}`).sort().join("|");

export interface CartApi {
	cart: CartState;
	add: (productId: string, modifiers: LineModifier[], qty?: number, note?: string) => string;
	setQty: (lineId: string, qty: number) => void;
	updateLine: (lineId: string, patch: Partial<Pick<CartLine, "note" | "discount" | "modifiers" | "qty">>) => void;
	remove: (lineId: string) => void;
	patch: (patch: Partial<CartState>) => void;
	setType: (type: OrderType) => void;
	setOrderDiscount: (discount: Discount | undefined) => void;
	replace: (cart: CartState) => void;
	clear: () => void;
}

/** The register's ticket, kept per outlet in localStorage so a refresh or a trip to another screen keeps it. */
export function useCart(outletId: OutletId): CartApi {
	const [state, setState] = useState(() => ({ outletId, cart: load(outletId) }));
	if (state.outletId !== outletId) setState({ outletId, cart: load(outletId) });
	const cart = state.outletId === outletId ? state.cart : emptyCart();

	useEffect(() => {
		localStorage.setItem(key(state.outletId), JSON.stringify(state.cart));
	}, [state]);

	const setCart = useCallback((update: CartState | ((current: CartState) => CartState)) => {
		setState((current) => ({ ...current, cart: typeof update === "function" ? update(current.cart) : update }));
	}, []);

	const add = useCallback((productId: string, modifiers: LineModifier[], qty = 1, note?: string) => {
		let lineId = uid("l");
		setCart((current) => {
			const match = !note && current.lines.find((line) => line.productId === productId && !line.note && !line.discount && sameModifiers(line.modifiers, modifiers));
			if (match) {
				lineId = match.id;
				return { ...current, lines: current.lines.map((line) => (line.id === match.id ? { ...line, qty: line.qty + qty } : line)) };
			}
			return { ...current, lines: [...current.lines, { id: lineId, productId, qty, modifiers, note }] };
		});
		return lineId;
	}, []);

	const setQty = useCallback((lineId: string, qty: number) => {
		setCart((current) => ({
			...current,
			lines: qty <= 0 ? current.lines.filter((line) => line.id !== lineId) : current.lines.map((line) => (line.id === lineId ? { ...line, qty: Math.min(99, qty) } : line)),
		}));
	}, []);

	const updateLine = useCallback((lineId: string, patch: Partial<Pick<CartLine, "note" | "discount" | "modifiers" | "qty">>) => {
		setCart((current) => ({ ...current, lines: current.lines.map((line) => (line.id === lineId ? { ...line, ...patch } : line)) }));
	}, []);

	const remove = useCallback((lineId: string) => setCart((current) => ({ ...current, lines: current.lines.filter((line) => line.id !== lineId) })), []);
	const patch = useCallback((next: Partial<CartState>) => setCart((current) => ({ ...current, ...next })), []);
	const setType = useCallback((type: OrderType) => setCart((current) => ({ ...current, type })), []);
	const setOrderDiscount = useCallback((orderDiscount: Discount | undefined) => setCart((current) => ({ ...current, orderDiscount })), []);
	const replace = useCallback((next: CartState) => setCart(next), []);
	const clear = useCallback(() => setCart(emptyCart()), []);

	return { cart, add, setQty, updateLine, remove, patch, setType, setOrderDiscount, replace, clear };
}
