export type Role = "director" | "admin" | "finance" | "sales";
export type WarehouseId = "CKR" | "SDA";
export type Uom = "ctn" | "pcs";
export type CustomerGroup = "retail" | "wholesale" | "horeca";
export type Segment = "Minimarket" | "Grocery store" | "Horeca" | "Wholesaler" | "Sub-distributor";
export type Terms = "COD" | "NET14" | "NET30";
export type Category = "Beverages" | "Snacks" | "Household" | "Personal care";

export interface Warehouse {
	id: WarehouseId;
	name: string;
	city: string;
	address: string;
	manager: string;
}

export interface Territory {
	id: string;
	name: string;
	warehouseId: WarehouseId;
	color: string;
}

export interface Salesperson {
	id: string;
	name: string;
	territoryId: string;
	email: string;
	phone: string;
	joined: string;
}

export interface Product {
	id: string;
	sku: string;
	name: string;
	brand: string;
	category: Category;
	family: string;
	size: string;
	/** Pieces per carton. */
	caseQty: number;
	/** Cost of one piece. */
	cost: number;
	/** Price of one piece per customer group, before PPN. */
	prices: Record<CustomerGroup, number>;
	/** Reorder point per warehouse, in pieces. */
	reorderPoint: number;
	/** Shelf life in days, used for lot expiry. */
	shelfLifeDays: number;
	barcode: string;
	weightKg: number;
	popularity: number;
}

export interface StockRow {
	/** `${productId}@${warehouseId}` */
	id: string;
	productId: string;
	warehouseId: WarehouseId;
	/** Pieces on hand. */
	onHand: number;
	/** Pieces reserved for confirmed orders that have not shipped yet. */
	reserved: number;
}

export interface Lot {
	id: string;
	productId: string;
	warehouseId: WarehouseId;
	lot: string;
	expiry: string;
	qty: number;
	receivedAt: string;
}

export interface Contact {
	name: string;
	role: string;
	phone: string;
	email: string;
	primary?: boolean;
}

export interface Customer {
	id: string;
	code: string;
	name: string;
	segment: Segment;
	group: CustomerGroup;
	territoryId: string;
	salespersonId: string;
	warehouseId: WarehouseId;
	city: string;
	address: string;
	phone: string;
	email: string;
	npwp: string;
	terms: Terms;
	creditLimit: number;
	since: string;
	contacts: Contact[];
	notes?: string;
}

export interface Line {
	id: string;
	productId: string;
	uom: Uom;
	qty: number;
	/** Price per unit of `uom`, before discount and PPN. */
	unitPrice: number;
	discountPct: number;
}

export type QuotationStatus = "draft" | "sent" | "converted" | "expired" | "lost";

export interface Quotation {
	id: string;
	number: string;
	customerId: string;
	salespersonId: string;
	date: string;
	validUntil: string;
	status: QuotationStatus;
	lines: Line[];
	headerDiscountPct: number;
	notes: string;
	orderId?: string;
	lostReason?: string;
	updatedAt: string;
}

export interface OrderLine extends Line {
	/** Units of `uom` reserved in the warehouse and not yet shipped. */
	reserved: number;
	/** Units shipped on deliveries. */
	shipped: number;
	/** Units invoiced. */
	invoiced: number;
	/** Units returned and credited. */
	returned: number;
}

export type OrderStatus = "pending_approval" | "credit_hold" | "confirmed" | "in_fulfilment" | "delivered" | "invoiced" | "cancelled";

export type ApprovalKind = "discount" | "credit";

export interface Approval {
	id: string;
	kind: ApprovalKind;
	status: "pending" | "approved" | "rejected";
	reason: string;
	requestedAt: string;
	decidedAt?: string;
	decidedBy?: string;
	note?: string;
}

export interface CreditCheck {
	at: string;
	result: "pass" | "hold" | "skipped";
	limit: number;
	receivables: number;
	openOrders: number;
	orderTotal: number;
}

export interface SalesOrder {
	id: string;
	number: string;
	customerId: string;
	salespersonId: string;
	quotationId?: string;
	date: string;
	requestedDate: string;
	warehouseId: WarehouseId;
	status: OrderStatus;
	lines: OrderLine[];
	headerDiscountPct: number;
	poNumber: string;
	notes: string;
	approvals: Approval[];
	creditCheck: CreditCheck;
	cancelReason?: string;
	updatedAt: string;
}

export interface LotPick {
	lot: string;
	expiry: string;
	qty: number;
}

export interface DeliveryLine {
	lineId: string;
	productId: string;
	uom: Uom;
	qty: number;
	lots: LotPick[];
}

export type DeliveryStatus = "picking" | "packed" | "shipped" | "delivered";

export interface Delivery {
	id: string;
	number: string;
	orderId: string;
	customerId: string;
	salespersonId: string;
	warehouseId: WarehouseId;
	date: string;
	status: DeliveryStatus;
	lines: DeliveryLine[];
	packages: number;
	weightKg: number;
	driver?: string;
	vehicle?: string;
	pickedAt?: string;
	packedAt?: string;
	shippedAt?: string;
	deliveredAt?: string;
	pod?: { receivedBy: string; at: string; condition: "good" | "exception"; note: string };
	invoiceId?: string;
}

export interface InvoiceLine {
	lineId: string;
	productId: string;
	uom: Uom;
	qty: number;
	unitPrice: number;
	discountPct: number;
	/** Net amount after line and header discount, before PPN. */
	net: number;
	cost: number;
}

export interface Invoice {
	id: string;
	number: string;
	taxNumber: string;
	orderId: string;
	deliveryIds: string[];
	customerId: string;
	salespersonId: string;
	date: string;
	dueDate: string;
	terms: Terms;
	lines: InvoiceLine[];
	headerDiscountPct: number;
	/** Sum of line nets after line discounts, before the header discount. */
	subtotal: number;
	headerDiscount: number;
	/** Tax base (DPP). */
	dpp: number;
	ppn: number;
	total: number;
	cogs: number;
	paid: number;
	credited: number;
	postedBy: string;
}

export type PaymentMethod = "Bank transfer" | "Virtual account";

export interface Allocation {
	invoiceId: string;
	amount: number;
}

export interface Payment {
	id: string;
	number: string;
	customerId: string;
	salespersonId: string;
	date: string;
	method: PaymentMethod;
	bank: string;
	reference: string;
	amount: number;
	allocations: Allocation[];
	unallocated: number;
	recordedBy: string;
	note: string;
}

export type ReturnStatus = "requested" | "approved" | "received" | "credited" | "rejected";

export interface ReturnLine {
	lineId: string;
	productId: string;
	uom: Uom;
	qty: number;
	/** Net price per unit after discounts, before PPN. */
	unitNet: number;
	condition: "resell" | "damaged";
}

export interface ReturnDoc {
	id: string;
	number: string;
	invoiceId: string;
	orderId: string;
	customerId: string;
	salespersonId: string;
	warehouseId: WarehouseId;
	date: string;
	reason: string;
	status: ReturnStatus;
	lines: ReturnLine[];
	dpp: number;
	ppn: number;
	total: number;
	receivedAt?: string;
	creditNote?: { number: string; date: string; amount: number; invoiceId: string };
	notes: string;
}

export interface Transfer {
	id: string;
	number: string;
	from: WarehouseId;
	to: WarehouseId;
	date: string;
	status: "in_transit" | "received";
	lines: { productId: string; qty: number; lots: LotPick[] }[];
	receivedAt?: string;
	note: string;
}

export interface Target {
	/** `${salespersonId}:${month}` */
	id: string;
	salespersonId: string;
	month: string;
	amount: number;
}

export type Series = "QT" | "SO" | "DO" | "INV" | "TAX" | "PAY" | "RT" | "CN" | "TR";

export interface Settings {
	id: "app";
	company: {
		name: string;
		npwp: string;
		address: string;
		phone: string;
		email: string;
		bank: string;
	};
	ppnRate: number;
	/** Next sequence number per series and month, keyed `${series}-${yymm}`. */
	counters: Record<string, number>;
	prefixes: Record<Series, string>;
	approval: {
		discountPct: number;
		creditApprovers: Role[];
		discountApprovers: Role[];
	};
	commission: { floorPct: number; baseRate: number; acceleratedRate: number };
}

export interface User {
	role: Role;
	name: string;
	title: string;
	email: string;
	salespersonId?: string;
}
