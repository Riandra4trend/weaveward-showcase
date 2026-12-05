import { FLAVORS, type FlavorSlug } from "./flavors";
import { POLICY } from "./site";

export type PackSize = 1 | 6 | 12;

export const PACKS: { size: PackSize; label: string; price: number }[] = [
	{ size: 1, label: "Single can", price: 19000 },
	{ size: 6, label: "6-pack", price: 108000 },
	{ size: 12, label: "12-pack", price: 204000 },
];

export interface Product {
	id: string;
	kind: "single" | "bundle";
	name: string;
	/** Short line under the name on cards and in the cart. */
	detail: string;
	price: number;
	cans: number;
	/** The flavour shown in the product image; bundles use the line-up render. */
	flavor?: FlavorSlug;
	description?: string;
	contents?: string;
	/** Page that explains the product. */
	path: string;
}

const singles: Product[] = FLAVORS.flatMap((flavor) =>
	PACKS.map((pack) => ({
		id: `${flavor.slug}-${pack.size}`,
		kind: "single" as const,
		name: flavor.name,
		detail: pack.size === 1 ? "Single 330 ml can" : `${pack.label}, ${pack.size} x 330 ml`,
		price: pack.price,
		cans: pack.size,
		flavor: flavor.slug,
		path: `/flavors/${flavor.slug}/`,
	})),
);

export const BUNDLES: Product[] = [
	{
		id: "discovery-4",
		kind: "bundle",
		name: "Discovery Four",
		detail: "One of each flavour, 4 x 330 ml",
		price: 76000,
		cans: 4,
		description: "The easiest way to find your favourite: one can of every flavour in a recycled-card sleeve.",
		contents: "1 Jahe Lemon, 1 Markisa, 1 Rosella, 1 Serai Pandan",
		path: "/shop/#bundles",
	},
	{
		id: "mixed-12",
		kind: "bundle",
		name: "Mixed Dozen",
		detail: "Three of each flavour, 12 x 330 ml",
		price: 204000,
		cans: 12,
		description: "Our best seller for fridges that need variety. Three cans of each flavour, Rp 17.000 per can.",
		contents: "3 Jahe Lemon, 3 Markisa, 3 Rosella, 3 Serai Pandan",
		path: "/shop/#bundles",
	},
	{
		id: "crate-24",
		kind: "bundle",
		name: "Gathering Crate",
		detail: "Six of each flavour, 24 x 330 ml",
		price: 384000,
		cans: 24,
		description: "For arisan, office pantries and long weekends. Six of each flavour at Rp 16.000 per can, with free shipping.",
		contents: "6 Jahe Lemon, 6 Markisa, 6 Rosella, 6 Serai Pandan",
		path: "/shop/#bundles",
	},
];

export const PRODUCTS: Product[] = [...singles, ...BUNDLES];

export const productById = (id: string): Product | undefined => PRODUCTS.find((product) => product.id === id);

export function shippingFor(subtotal: number, zone: "java" | "outer" | "sameday"): number {
	if (zone === "sameday") return POLICY.sameDay;
	if (subtotal >= POLICY.freeShippingFrom) return 0;
	return zone === "java" ? POLICY.javaFlat : POLICY.outerFlat;
}
