/**
 * Every price rule in one place, shared by the pages, the browser scripts and
 * llms.txt: option prices for weighed produce, unit prices, and cart totals
 * with the minimum order, free delivery threshold, bag fee and promo code.
 */
import { formatRupiah } from "@showcase/seo";
import { POLICIES } from "../data/site";

/** The minimal product shape the browser needs; the full catalogue type extends it. */
export interface PriceInfo {
	sellBy: "weight" | "pack";
	price: number;
	was?: number;
	pack?: { label: string; grams?: number; ml?: number; count?: number };
	defaultGrams?: number;
}

export const rupiah = formatRupiah;

export const weightLabel = (grams: number) => (grams >= 1000 ? `${grams / 1000} kg` : `${grams} g`);

/** Weighed produce is priced per kg and rounded to the nearest Rp 100 per option. */
export function optionPrice(product: PriceInfo, grams?: number): number {
	if (product.sellBy === "pack") return product.price;
	const weight = grams ?? product.defaultGrams ?? 500;
	return Math.round((product.price * weight) / 1000 / 100) * 100;
}

export function optionWas(product: PriceInfo, grams?: number): number | undefined {
	if (!product.was) return undefined;
	return optionPrice({ ...product, price: product.was }, grams);
}

/** "per 500 g" for weighed items, the pack label otherwise. */
export function sizeLabel(product: PriceInfo, grams?: number): string {
	if (product.sellBy === "weight") return weightLabel(grams ?? product.defaultGrams ?? 500);
	return product.pack?.label ?? "per pack";
}

/** The comparison price shoppers use: per kg for weighed items and big packs, per 100 g or 100 ml for small ones, per piece otherwise. */
export function unitPrice(product: PriceInfo): string {
	if (product.sellBy === "weight") return `${rupiah(product.price)}/kg`;
	const pack = product.pack;
	if (pack?.grams) {
		return pack.grams >= 1000
			? `${rupiah(Math.round(product.price / (pack.grams / 1000)))}/kg`
			: `${rupiah(Math.round((product.price / pack.grams) * 100))}/100 g`;
	}
	if (pack?.ml) {
		return pack.ml >= 1000
			? `${rupiah(Math.round(product.price / (pack.ml / 1000)))}/L`
			: `${rupiah(Math.round((product.price / pack.ml) * 100))}/100 ml`;
	}
	if (pack?.count) return `${rupiah(Math.round(product.price / pack.count))}/piece`;
	return "";
}

/** Price per kg (or per litre) used to sort by unit price. */
export function unitValue(product: PriceInfo): number {
	if (product.sellBy === "weight") return product.price;
	const pack = product.pack;
	if (pack?.grams) return (product.price / pack.grams) * 1000;
	if (pack?.ml) return (product.price / pack.ml) * 1000;
	if (pack?.count) return product.price / pack.count;
	return product.price;
}

export interface TotalsInput {
	subtotal: number;
	deliveryFee: number;
	bags: boolean;
	promo?: string | null;
}

export interface Totals {
	subtotal: number;
	discount: number;
	delivery: number;
	bagFee: number;
	total: number;
	belowMinimum: boolean;
	toMinimum: number;
	toFreeDelivery: number;
	promoApplied: boolean;
}

export function promoValid(code: string | null | undefined): boolean {
	return (code ?? "").trim().toUpperCase() === POLICIES.promo.code;
}

export function computeTotals({ subtotal, deliveryFee, bags, promo }: TotalsInput): Totals {
	const promoApplied = promoValid(promo) && subtotal > 0;
	const discount = promoApplied ? Math.min(POLICIES.promo.cap, Math.round((subtotal * POLICIES.promo.percent) / 100)) : 0;
	const freeDelivery = subtotal >= POLICIES.freeDeliveryFrom;
	const delivery = subtotal === 0 || freeDelivery ? 0 : deliveryFee;
	const bagFee = bags && subtotal > 0 ? POLICIES.bagFee : 0;
	return {
		subtotal,
		discount,
		delivery,
		bagFee,
		total: subtotal - discount + delivery + bagFee,
		belowMinimum: subtotal < POLICIES.minimumOrder,
		toMinimum: Math.max(0, POLICIES.minimumOrder - subtotal),
		toFreeDelivery: Math.max(0, POLICIES.freeDeliveryFrom - subtotal),
		promoApplied,
	};
}
