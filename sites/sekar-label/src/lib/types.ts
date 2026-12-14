/** Shapes shared by the server-built catalogue JSON and the browser modules. */

export interface CatalogColour {
	name: string;
	hex: string;
	/** Thumbnail for this colourway (falls back to the product thumbnail). */
	thumb: string;
	stock: number;
}

export interface CatalogItem {
	sku: string;
	slug: string;
	name: string;
	url: string;
	price: number;
	compareAt: number | null;
	category: string;
	categoryId: string;
	collection: string | null;
	finish: "Printed" | "Plain";
	sizing: "one" | "fit";
	sizes: string[];
	soldOutSizes: string[];
	colours: CatalogColour[];
	thumb: string;
	rating: number;
	reviewCount: number;
	weight: number;
	/** Words for instant search: motif, material, colour names. */
	keywords: string;
}

export interface BagLine {
	sku: string;
	colour: string;
	size: string;
	qty: number;
}

export interface BagState {
	lines: BagLine[];
	giftBox: boolean;
	giftNote: string;
	promo: string | null;
}

export type PaymentMethod = "qris" | "va" | "ewallet" | "card" | "cod";
export type PaymentStatus = "awaiting" | "paid" | "expired" | "cod";

export interface OrderLine extends BagLine {
	name: string;
	price: number;
	thumb: string;
	url: string;
}

export interface OrderRecord {
	number: string;
	placedAt: string;
	email: string;
	phone: string;
	name: string;
	address: string;
	city: string;
	postcode: string;
	courier: string;
	courierId: string;
	arrival: string;
	method: PaymentMethod;
	/** Bank for a virtual account, provider for an e-wallet, masked number for a card. */
	provider: string;
	/** Display label, for example "BCA virtual account". */
	paymentLabel: string;
	/** The virtual account number when the method is "va". */
	vaNumber: string;
	status: PaymentStatus;
	/** ISO time when the payment window closes. */
	expiresAt: string;
	paidAt: string | null;
	lines: OrderLine[];
	subtotal: number;
	discount: number;
	giftBox: number;
	shipping: number;
	codFee: number;
	total: number;
	promo: string | null;
	note: string;
}
