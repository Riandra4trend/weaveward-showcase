/** Adds a ready-made drop to the bag from the shop quick view or the product page. */
import type { SizeId } from "../data/catalog";
import { addLine } from "./cart";
import { toast } from "./ui";

export interface ProductSummary {
	slug: string;
	name: string;
	garment: string;
	color: string;
	price: number;
	thumb: string;
}

export function addProductToBag(product: ProductSummary, size: SizeId, quantity = 1): boolean {
	const saved = addLine({
		id: `p-${product.slug}-${size}`,
		kind: "product",
		name: product.name,
		detail: `${product.garment}, ${product.color}, size ${size}`,
		thumb: product.thumb,
		slug: product.slug,
		size,
		quantity,
		unit: product.price,
		total: product.price * quantity,
	});
	if (saved) toast(`${product.name} in ${size} added to your bag`, { action: { label: "View bag", path: "/cart/" } });
	else toast("Your browser storage is full. Remove something from the bag and try again.", { tone: "error" });
	return saved;
}
