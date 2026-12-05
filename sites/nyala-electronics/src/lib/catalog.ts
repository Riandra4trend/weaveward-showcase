/** Variant pricing and stock, shared by the build and the browser. */
import { liveDeal } from "../data/deals";
import type { Product } from "../data/products";

export interface VariantRef {
	colour: number;
	option: number;
}

export function variantPrice(product: Product, ref: VariantRef): number {
	return product.price + (product.colours[ref.colour]?.delta ?? 0) + (product.option?.values[ref.option]?.delta ?? 0);
}

export function variantStock(product: Product, ref: VariantRef): number {
	return product.colours[ref.colour]?.stock[ref.option] ?? 0;
}

/** The first colour and option that are in stock, or the first variant if everything is sold out. */
export function defaultVariant(product: Product): VariantRef {
	for (let colour = 0; colour < product.colours.length; colour += 1) {
		const option = product.colours[colour]!.stock.findIndex((units) => units > 0);
		if (option >= 0) return { colour, option };
	}
	return { colour: 0, option: 0 };
}

/** The price a shopper pays right now for a variant, after any live deal. */
export function payablePrice(product: Product, ref: VariantRef, now = new Date()): number {
	return variantPrice(product, ref) - (liveDeal(product.slug, now)?.discount ?? 0);
}

/** Up to three key spec values for a compact mono line on cards. */
export function specLine(product: Product): string[] {
	return product.keySpecs.slice(0, 3).map((spec) => spec.value);
}
