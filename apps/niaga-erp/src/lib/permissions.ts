import type { Role, Settings } from "../db/types";

export type Permission =
	| "quote"
	| "order"
	| "approveDiscount"
	| "approveCredit"
	| "fulfil"
	| "invoice"
	| "payment"
	| "returnRequest"
	| "returnProcess"
	| "creditNote"
	| "transfer"
	| "settings"
	| "creditLimit"
	| "targets";

const MATRIX: Record<Exclude<Permission, "approveDiscount" | "approveCredit">, Role[]> = {
	quote: ["director", "admin", "sales"],
	order: ["director", "admin", "sales"],
	fulfil: ["director", "admin"],
	invoice: ["finance"],
	payment: ["finance"],
	returnRequest: ["director", "admin", "finance", "sales"],
	returnProcess: ["director", "admin"],
	creditNote: ["finance"],
	transfer: ["director", "admin"],
	settings: ["admin"],
	creditLimit: ["director", "finance"],
	targets: ["director"],
};

export const PERMISSION_LABEL: Record<Permission, string> = {
	quote: "Create and send quotations",
	order: "Create sales orders",
	approveDiscount: "Approve discounts above the limit",
	approveCredit: "Release credit holds",
	fulfil: "Pick, pack, ship and confirm deliveries",
	invoice: "Post invoices",
	payment: "Record and allocate payments",
	returnRequest: "Request returns",
	returnProcess: "Approve and receive returns",
	creditNote: "Issue credit notes",
	transfer: "Transfer stock between warehouses",
	settings: "Edit company settings and numbering",
	creditLimit: "Change customer credit limits",
	targets: "Set sales targets",
};

/** The role that normally performs each action, offered when the current role cannot. */
export const PERMISSION_OWNER: Record<Permission, Role> = {
	quote: "sales",
	order: "sales",
	approveDiscount: "director",
	approveCredit: "finance",
	fulfil: "admin",
	invoice: "finance",
	payment: "finance",
	returnRequest: "sales",
	returnProcess: "admin",
	creditNote: "finance",
	transfer: "admin",
	settings: "admin",
	creditLimit: "finance",
	targets: "director",
};

export function rolesFor(permission: Permission, settings: Settings | undefined): Role[] {
	if (permission === "approveDiscount") return settings?.approval.discountApprovers ?? ["director"];
	if (permission === "approveCredit") return settings?.approval.creditApprovers ?? ["director", "finance"];
	return MATRIX[permission];
}

export function can(role: Role, permission: Permission, settings: Settings | undefined): boolean {
	return rolesFor(permission, settings).includes(role);
}

export const ALL_PERMISSIONS = Object.keys(PERMISSION_LABEL) as Permission[];
