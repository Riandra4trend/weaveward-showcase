import Dexie, { type EntityTable } from "dexie";

export type BrandId = "canon" | "fuji" | "konica" | "ricoh";
export type CategoryId = "drum" | "fuser" | "toner" | "roller" | "gear" | "elektrik" | "mesin";
export type Condition = "original" | "compatible" | "rekondisi";
/** Product illustration keys: the Figma SVG tiles plus the machine photo. */
export type ImageKey = "drum" | "heat" | "press" | "toner" | "dev" | "blade" | "pickup" | "gear" | "film" | "thermo" | "machine";

export interface Variant {
	name: string;
	condition: Condition;
	price: number;
	/** Struck-through price; when set and higher than price the card shows a discount badge. */
	compareAt?: number;
	stock: number;
}

export interface Product {
	id: string;
	sku: string;
	name: string;
	brand: BrandId;
	category: CategoryId;
	/** Part type inside the category, for example "Drum OPC" or "Heat Roller". */
	type: string;
	image: ImageKey;
	/** Extra illustrations after the cover, picked in admin A4. The shop gallery shows them after the cover's angles. */
	gallery?: ImageKey[];
	/** Condition, price, compareAt and stock mirror the first variant so lists can sort and filter without unpacking. */
	condition: Condition;
	price: number;
	compareAt?: number;
	stock: number;
	variants: Variant[];
	/** Machine models the part fits, for example ["iR 5000", "iR 5050", "iR 6000", "iR 6570"]. */
	compat: string[];
	/** Machine series families used by the filter, for example ["iR 5000/6000"]. */
	series: string[];
	weightKg: number;
	/** Length, width, height in cm. */
	dims: [number, number, number];
	description: string;
	/** Expected life or yield in plain words, for example "umur ±150.000 lembar". */
	life?: string;
	warrantyDays: number;
	visible: boolean;
	featured: boolean;
	sold: number;
	rating: number;
	reviews: number;
	createdAt: number;
	/** Set when the product came from the Shopee import. */
	source?: "seed" | "admin" | "shopee";
}

export interface Category {
	id: CategoryId;
	name: string;
	short: string;
	image: ImageKey;
	sort: number;
	visible: boolean;
	types: string[];
}

export interface Banner {
	id: string;
	kicker: string;
	title: string;
	cta: string;
	photo: "office" | "parts" | "machine" | "inside";
	/** Where the banner leads: a hash path such as "/kategori/fuser". */
	link: string;
	active: boolean;
	/** ISO day strings (yyyy-mm-dd). */
	start: string;
	end: string;
	sort: number;
}

export type RailRule = "terlaris" | "promo" | "baru" | "unggulan" | `kategori:${CategoryId}` | `merek:${BrandId}` | `seri:${string}` | `kondisi:${Condition}`;

export interface Rail {
	id: string;
	title: string;
	subtitle: string;
	rule: RailRule;
	visible: boolean;
	sort: number;
}

export interface Address {
	id: string;
	label: string;
	recipient: string;
	phone: string;
	district: string;
	city: string;
	province: string;
	postal: string;
	line: string;
	primary: boolean;
	/** Pin position on the illustrated map, 0 to 1 on both axes. */
	pin: { x: number; y: number };
}

export interface Customer {
	id: string;
	name: string;
	email: string;
	phone: string;
	city: string;
	address: string;
	createdAt: number;
}

export type OrderStatus = "unpaid" | "processing" | "ready" | "shipped" | "completed" | "cancelled";
export type PaymentMethod = "qris" | "gopay" | "shopeepay" | "dana" | "ovo" | "va-bca" | "va-mandiri" | "va-bni" | "va-bri" | "card";
export type CourierId = "jne-reg" | "jnt-ez" | "sicepat-reg" | "jne-yes" | "gosend" | "anteraja-reg" | "jnt-cargo";

export interface OrderItem {
	productId: string;
	name: string;
	variant: string;
	image: ImageKey;
	brand: BrandId;
	condition: Condition;
	qty: number;
	price: number;
	weightKg: number;
}

export interface OrderEvent {
	at: number;
	text: string;
	/** Who or what wrote the entry: "sistem", "aplikasi", "Dewi Santoso", a hub name. */
	by: string;
	/** Tracking events also show the place. */
	place?: string;
	kind: "status" | "payment" | "tracking" | "note";
}

export interface Order {
	id: string;
	createdAt: number;
	customerId: string;
	customerName: string;
	customerPhone: string;
	customerEmail: string;
	address: { label: string; recipient: string; phone: string; line: string; district: string; city: string; province: string; postal: string };
	items: OrderItem[];
	subtotal: number;
	shipping: number;
	insurance: number;
	total: number;
	courier: CourierId;
	payment: PaymentMethod;
	/** Payment deadline for unpaid orders. */
	expiresAt: number;
	paidAt?: number;
	transactionId?: string;
	status: OrderStatus;
	resi?: string;
	resiManual?: boolean;
	pickupRequested?: boolean;
	shippedAt?: number;
	deliveredAt?: number;
	completedAt?: number;
	cancelledAt?: number;
	cancelReason?: string;
	note?: string;
	channel: "android" | "ios" | "web";
	events: OrderEvent[];
}

export interface CartLine {
	/** productId + "::" + variant name */
	id: string;
	productId: string;
	variant: string;
	qty: number;
	selected: boolean;
	addedAt: number;
}

export interface WishItem {
	productId: string;
	addedAt: number;
}

export interface Notice {
	id: string;
	kind: "transaksi" | "promo";
	icon: "truck" | "check" | "clock" | "box" | "bag" | "tag";
	title: string;
	body: string;
	at: number;
	read: boolean;
	link?: string;
}

export type AdminRole = "admin" | "gudang";
export type AdminPermission = "dashboard" | "orders" | "products" | "shipping" | "reports" | "homepage" | "users";

export interface AdminUser {
	id: string;
	name: string;
	email: string;
	role: AdminRole;
	lastLogin: number;
	active: boolean;
}

export interface Meta {
	key: string;
	value: unknown;
}

class HollmDb extends Dexie {
	products!: EntityTable<Product, "id">;
	categories!: EntityTable<Category, "id">;
	banners!: EntityTable<Banner, "id">;
	rails!: EntityTable<Rail, "id">;
	addresses!: EntityTable<Address, "id">;
	customers!: EntityTable<Customer, "id">;
	orders!: EntityTable<Order, "id">;
	cart!: EntityTable<CartLine, "id">;
	wishlist!: EntityTable<WishItem, "productId">;
	notices!: EntityTable<Notice, "id">;
	admins!: EntityTable<AdminUser, "id">;
	meta!: EntityTable<Meta, "key">;

	constructor() {
		super("hollm");
		this.version(1).stores({
			products: "id, sku, category, brand, createdAt",
			categories: "id, sort",
			banners: "id, sort",
			rails: "id, sort",
			addresses: "id",
			customers: "id, email",
			orders: "id, createdAt, status, customerId",
			cart: "id, addedAt",
			wishlist: "productId, addedAt",
			notices: "id, at",
			admins: "id, email",
			meta: "key",
		});
	}
}

export const db = new HollmDb();

/** The signed-in demo shopper. Their orders, cart, wishlist and addresses live in the same database the admin reads. */
export const DEMO_CUSTOMER_ID = "cust-rina";

export const ROLE_PERMISSIONS: Record<AdminRole, AdminPermission[]> = {
	admin: ["dashboard", "orders", "products", "shipping", "reports", "homepage", "users"],
	gudang: ["dashboard", "orders", "shipping"],
};
