import { endOfDay } from "../../lib/format";
import { RETAIL_CATEGORY_SUPPLIER } from "../../db/purchasing";
import type { PurchaseOrder, PurchaseStatus } from "../../db/schema";
import type { StockItem } from "../inventory/common";

export const PO_STATUS_LABEL: Record<PurchaseStatus, string> = {
	draft: "Draft",
	sent: "Sent",
	partial: "Partially received",
	received: "Received",
	cancelled: "Cancelled",
};

export const PO_STATUS_TONE: Record<PurchaseStatus, "neutral" | "info" | "warn" | "brand"> = {
	draft: "neutral",
	sent: "info",
	partial: "warn",
	received: "brand",
	cancelled: "neutral",
};

export function poTotal(po: PurchaseOrder): number {
	return Math.round(po.lines.reduce((sum, line) => sum + line.qty * line.unitCost, 0));
}

export function poOutstanding(po: PurchaseOrder): number {
	return Math.round(po.lines.reduce((sum, line) => sum + Math.max(0, line.qty - line.received) * line.unitCost, 0));
}

export function isOpen(po: PurchaseOrder): boolean {
	return po.status === "sent" || po.status === "partial";
}

export function isOverdue(po: PurchaseOrder, now = Date.now()): boolean {
	return isOpen(po) && endOfDay(po.expectedAt) < now;
}

/** Ingredients the supplier carries, plus retail goods from the categories it supplies. */
export function supplierItems(items: StockItem[], supplierId: string): StockItem[] {
	return items.filter((item) => (item.type === "ingredient" ? item.supplierId === supplierId : RETAIL_CATEGORY_SUPPLIER[item.categoryId ?? ""] === supplierId));
}
