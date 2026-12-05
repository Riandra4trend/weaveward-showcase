import Dexie, { type EntityTable } from "dexie";

export type OutletId = "kemang" | "riau";
export type Role = "owner" | "manager" | "cashier";
export type OrderType = "dine-in" | "takeaway" | "delivery";
export type PaymentMethod = "cash" | "qris" | "card" | "ewallet";
export type ItemType = "ingredient" | "product";
export type Unit = "g" | "ml" | "pcs";

export type Permission =
	| "dashboard.view"
	| "register.use"
	| "orders.view"
	| "orders.refund"
	| "discount.large"
	| "shifts.manage"
	| "products.edit"
	| "inventory.manage"
	| "purchasing.manage"
	| "customers.view"
	| "promotions.manage"
	| "reports.view"
	| "settings.manage";

export interface Outlet {
	id: OutletId;
	code: string;
	name: string;
	shortName: string;
	address: string;
	city: string;
	phone: string;
	hours: string;
	tables: number;
}

export interface Config {
	key: "config";
	ppnRate: number;
	serviceRate: number;
	serviceOnDineIn: boolean;
	taxEnabled: boolean;
	receiptHeader: string;
	receiptFooter: string;
	/** Rupiah spent per loyalty point earned. */
	pointsEarnPer: number;
	/** Rupiah value of one point when redeemed. */
	pointValue: number;
	minRedeem: number;
	/** Discounts above this percentage need a manager PIN. */
	largeDiscountPct: number;
	permissions: Record<Role, Permission[]>;
}

export interface Staff {
	id: string;
	name: string;
	role: Role;
	pin: string;
	outlets: OutletId[];
	email: string;
	active: boolean;
}

export interface Category {
	id: string;
	name: string;
	kind: "menu" | "retail";
	sort: number;
	/** Tailwind-friendly hex used for placeholder tiles and chart series. */
	color: string;
}

export interface RecipeLine {
	ingredientId: string;
	qty: number;
}

export interface ModifierOption {
	id: string;
	name: string;
	price: number;
	/** Ingredient changes when chosen; negative quantities replace part of the base recipe. */
	recipe?: RecipeLine[];
}

export interface ModifierGroup {
	id: string;
	name: string;
	/** single: pick exactly one (first option is the default); multi: pick any. */
	mode: "single" | "multi";
	options: ModifierOption[];
}

export interface Product {
	id: string;
	name: string;
	sku: string;
	barcode: string;
	categoryId: string;
	kind: "menu" | "retail";
	price: number;
	/** Retail: moving-average unit cost. Menu: packaging and labour on top of the recipe. */
	cost: number;
	taxable: boolean;
	modifierGroupIds: string[];
	outlets: OutletId[];
	photo?: string;
	recipe: RecipeLine[];
	active: boolean;
	description?: string;
}

export interface Ingredient {
	id: string;
	name: string;
	unit: Unit;
	/** Moving-average cost per unit in rupiah. */
	cost: number;
	supplierId: string;
	/** Purchase pack, for example 1000 (g) for a 1 kg bag. */
	packSize: number;
	packLabel: string;
}

export interface StockLevel {
	/** `${outletId}:${itemId}` */
	id: string;
	outletId: OutletId;
	itemId: string;
	itemType: ItemType;
	qty: number;
	threshold: number;
}

export type MovementReason =
	| "sale"
	| "refund"
	| "adjustment"
	| "waste"
	| "transfer-out"
	| "transfer-in"
	| "receive"
	| "count";

export interface Movement {
	id?: number;
	at: number;
	outletId: OutletId;
	itemId: string;
	itemType: ItemType;
	qty: number;
	balance: number;
	reason: MovementReason;
	ref: string;
	note?: string;
	staffId: string;
}

export interface TransferLine {
	itemId: string;
	itemType: ItemType;
	qty: number;
}

export interface Transfer {
	id: string;
	no: string;
	from: OutletId;
	to: OutletId;
	status: "requested" | "sent" | "received" | "cancelled";
	lines: TransferLine[];
	createdAt: number;
	sentAt?: number;
	receivedAt?: number;
	requestedBy: string;
	note?: string;
}

export interface StockCountLine {
	itemId: string;
	itemType: ItemType;
	expected: number;
	counted: number;
}

export interface StockCount {
	id: string;
	no: string;
	outletId: OutletId;
	at: number;
	staffId: string;
	lines: StockCountLine[];
	status: "draft" | "posted";
	note?: string;
}

export interface Supplier {
	id: string;
	name: string;
	contact: string;
	phone: string;
	email: string;
	city: string;
	terms: string;
	leadDays: number;
	supplies: string;
}

export interface PurchaseLine {
	itemId: string;
	itemType: ItemType;
	qty: number;
	received: number;
	unitCost: number;
}

export type PurchaseStatus = "draft" | "sent" | "partial" | "received" | "cancelled";

export interface PurchaseOrder {
	id: string;
	no: string;
	supplierId: string;
	outletId: OutletId;
	status: PurchaseStatus;
	createdAt: number;
	sentAt?: number;
	expectedAt: number;
	receivedAt?: number;
	lines: PurchaseLine[];
	note?: string;
	createdBy: string;
}

export interface Customer {
	id: string;
	name: string;
	phone: string;
	email: string;
	points: number;
	totalSpent: number;
	visits: number;
	joinedAt: number;
	lastVisit?: number;
	favouriteOutlet: OutletId;
	birthday?: string;
	note?: string;
}

export interface LineModifier {
	groupId: string;
	groupName: string;
	optionId: string;
	name: string;
	price: number;
}

export interface Discount {
	kind: "pct" | "amt";
	value: number;
	approvedBy?: string;
}

export interface OrderLine {
	id: string;
	productId: string;
	name: string;
	categoryId: string;
	qty: number;
	/** Base price plus modifiers, per unit. */
	unitPrice: number;
	modifiers: LineModifier[];
	note?: string;
	discount?: Discount;
	gross: number;
	promoDiscount: number;
	lineDiscount: number;
	orderDiscount: number;
	redeemDiscount: number;
	/** Revenue after every discount, before service and tax. */
	net: number;
	service: number;
	tax: number;
	/** What the customer paid for this line. */
	paid: number;
	/** Cost of goods for the whole line. */
	cost: number;
	refundedQty: number;
}

export interface Payment {
	method: PaymentMethod;
	amount: number;
	tendered?: number;
	change?: number;
	/** Card approval code, QRIS reference or e-wallet reference. */
	ref?: string;
	/** E-wallet or card network as a text label. */
	provider?: string;
}

export interface AppliedPromo {
	id: string;
	name: string;
	amount: number;
}

export interface RefundLine {
	lineId: string;
	qty: number;
	amount: number;
	net: number;
	tax: number;
	service: number;
	cost: number;
}

export interface Refund {
	id: string;
	at: number;
	lines: RefundLine[];
	amount: number;
	restock: boolean;
	reason: string;
	staffId: string;
	approvedBy?: string;
	method: PaymentMethod;
	shiftId?: string;
	pointsReversed: number;
}

export interface Order {
	id: string;
	no: string;
	outletId: OutletId;
	at: number;
	staffId: string;
	shiftId?: string;
	customerId?: string;
	type: OrderType;
	table?: string;
	deliveryPartner?: string;
	lines: OrderLine[];
	orderDiscount?: Discount;
	promos: AppliedPromo[];
	gross: number;
	discountTotal: number;
	net: number;
	service: number;
	tax: number;
	total: number;
	payments: Payment[];
	pointsEarned: number;
	pointsRedeemed: number;
	status: "paid" | "partially-refunded" | "refunded";
	refunds: Refund[];
	note?: string;
}

export interface CartLine {
	id: string;
	productId: string;
	qty: number;
	modifiers: LineModifier[];
	note?: string;
	discount?: Discount;
}

export interface Cart {
	lines: CartLine[];
	customerId?: string;
	type: OrderType;
	table?: string;
	deliveryPartner?: string;
	orderDiscount?: Discount;
	redeemPoints: number;
	note?: string;
}

export interface HeldOrder {
	id: string;
	outletId: OutletId;
	at: number;
	label: string;
	staffId: string;
	cart: Cart;
}

export interface CashEntry {
	id: string;
	at: number;
	kind: "in" | "out";
	amount: number;
	reason: string;
	staffId: string;
}

export interface Shift {
	id: string;
	no: string;
	outletId: OutletId;
	staffId: string;
	openedAt: number;
	closedAt?: number;
	float: number;
	cash: CashEntry[];
	status: "open" | "closed";
	/** Filled at close. */
	expectedCash?: number;
	countedCash?: number;
	closedBy?: string;
	closeNote?: string;
	denominations?: Record<string, number>;
}

export type PromotionType = "happy-hour" | "bxgy" | "bundle";

export interface BundleSlot {
	label: string;
	categoryId?: string;
	productIds?: string[];
}

export interface Promotion {
	id: string;
	name: string;
	type: PromotionType;
	active: boolean;
	outlets: OutletId[];
	/** 0 = Sunday ... 6 = Saturday */
	days: number[];
	/** Minutes after midnight; full day is 0 to 1440. */
	startMinute: number;
	endMinute: number;
	/** happy-hour */
	categoryId?: string;
	percent?: number;
	/** bxgy */
	productIds?: string[];
	buyQty?: number;
	getQty?: number;
	/** bundle */
	slots?: BundleSlot[];
	bundlePrice?: number;
	description: string;
}

export interface Meta {
	key: string;
	value: string | number;
}

// Relaxed durability: the demo data can always be regenerated, so commits need not wait for a disk flush
export const db = new Dexie("kasira-pos", { chromeTransactionDurability: "relaxed", cache: "disabled" }) as Dexie & {
	outlets: EntityTable<Outlet, "id">;
	settings: EntityTable<Config, "key">;
	staff: EntityTable<Staff, "id">;
	categories: EntityTable<Category, "id">;
	modifierGroups: EntityTable<ModifierGroup, "id">;
	products: EntityTable<Product, "id">;
	ingredients: EntityTable<Ingredient, "id">;
	stock: EntityTable<StockLevel, "id">;
	movements: EntityTable<Movement, "id">;
	transfers: EntityTable<Transfer, "id">;
	counts: EntityTable<StockCount, "id">;
	suppliers: EntityTable<Supplier, "id">;
	purchaseOrders: EntityTable<PurchaseOrder, "id">;
	customers: EntityTable<Customer, "id">;
	orders: EntityTable<Order, "id">;
	held: EntityTable<HeldOrder, "id">;
	shifts: EntityTable<Shift, "id">;
	promotions: EntityTable<Promotion, "id">;
	meta: EntityTable<Meta, "key">;
};

db.version(2).stores({
	outlets: "id",
	settings: "key",
	staff: "id, role",
	categories: "id, kind, sort",
	modifierGroups: "id",
	products: "id, sku, barcode, categoryId, kind",
	ingredients: "id, supplierId",
	stock: "id, outletId, itemId",
	movements: "++id, at, outletId, itemId, reason, [outletId+at]",
	transfers: "id, status, createdAt",
	counts: "id, outletId, at",
	suppliers: "id",
	purchaseOrders: "id, status, supplierId, createdAt",
	customers: "id, name, phone, lastVisit",
	orders: "id, at, customerId, [outletId+at]",
	held: "id, outletId",
	shifts: "id, outletId, status, openedAt",
	promotions: "id",
	meta: "key",
});

export const stockId = (outletId: OutletId, itemId: string) => `${outletId}:${itemId}`;

export const ALL_PERMISSIONS: { key: Permission; label: string; group: string }[] = [
	{ key: "dashboard.view", label: "View dashboard and sales figures", group: "Insights" },
	{ key: "reports.view", label: "Open reports and export CSV", group: "Insights" },
	{ key: "register.use", label: "Use the register and take payments", group: "Selling" },
	{ key: "discount.large", label: "Approve discounts above the limit", group: "Selling" },
	{ key: "orders.view", label: "View order history and reprint receipts", group: "Selling" },
	{ key: "orders.refund", label: "Approve refunds", group: "Selling" },
	{ key: "shifts.manage", label: "Open and close shifts, cash in and out", group: "Selling" },
	{ key: "customers.view", label: "View and add customers", group: "Selling" },
	{ key: "products.edit", label: "Edit products, categories and modifiers", group: "Back office" },
	{ key: "inventory.manage", label: "Adjust stock, transfers and counts", group: "Back office" },
	{ key: "purchasing.manage", label: "Suppliers and purchase orders", group: "Back office" },
	{ key: "promotions.manage", label: "Create and edit promotions", group: "Back office" },
	{ key: "settings.manage", label: "Outlets, tax, receipt and staff settings", group: "Admin" },
];

export const ROLE_LABEL: Record<Role, string> = { owner: "Owner", manager: "Manager", cashier: "Cashier" };

export const PAYMENT_LABEL: Record<PaymentMethod, string> = {
	cash: "Cash",
	qris: "QRIS",
	card: "Card",
	ewallet: "E-wallet",
};

export const ORDER_TYPE_LABEL: Record<OrderType, string> = {
	"dine-in": "Dine-in",
	takeaway: "Takeaway",
	delivery: "Delivery",
};

export const MOVEMENT_LABEL: Record<MovementReason, string> = {
	sale: "Sale",
	refund: "Refund restock",
	adjustment: "Adjustment",
	waste: "Waste",
	"transfer-out": "Transfer out",
	"transfer-in": "Transfer in",
	receive: "Goods received",
	count: "Stock count",
};
