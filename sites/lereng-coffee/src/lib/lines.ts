/** Builds bag lines from catalogue items, on the server for quick add buttons and in the browser for selectors. */
import { href } from "@showcase/seo";
import { type BeanSize, BEAN_SIZES, coffeePrice, DRIP_SIZES, type Grind, GRINDS, type Size } from "./pricing";

export interface CoffeeLineInput {
	slug: string;
	name: string;
	kind: "beans" | "dripbag";
	price: number;
	color: string;
}

export function sizeLabel(size: Size) {
	return [...BEAN_SIZES, ...DRIP_SIZES].find((option) => option.key === size)?.label ?? size;
}

export function grindLabel(grind: Grind) {
	return GRINDS.find((option) => option.key === grind)?.label ?? grind;
}

export function coffeeLine(coffee: CoffeeLineInput, size: Size, grind: Grind, qty = 1) {
	const isDrip = coffee.kind === "dripbag";
	const grindKey: Grind = isDrip ? "whole" : grind;
	return {
		id: `coffee:${coffee.slug}:${size}:${grindKey}`,
		kind: "coffee" as const,
		slug: coffee.slug,
		name: coffee.name,
		variant: isDrip ? sizeLabel(size) : `${sizeLabel(size)}, ${grindKey === "whole" ? "whole bean" : `${grindLabel(grindKey)} grind`}`,
		unitPrice: coffeePrice(coffee.price, size, grindKey),
		qty,
		href: href(`/coffee/${coffee.slug}/`),
		color: coffee.color,
	};
}

export function defaultSize(kind: "beans" | "dripbag"): Size {
	return kind === "dripbag" ? "box10" : ("200g" satisfies BeanSize);
}

export function gearLine(gear: { slug: string; name: string; price: number; category: string }, image: string, qty = 1) {
	return {
		id: `gear:${gear.slug}`,
		kind: "gear" as const,
		slug: gear.slug,
		name: gear.name,
		variant: gear.category,
		unitPrice: gear.price,
		qty,
		href: href(`/gear/${gear.slug}/`),
		image,
	};
}
