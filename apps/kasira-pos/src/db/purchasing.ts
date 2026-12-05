import { uid } from "../lib/format";
import { db, type OutletId, type PurchaseLine, type PurchaseOrder, type Supplier } from "./schema";

/** Retail categories bought in from a supplier rather than made in house. */
export const RETAIL_CATEGORY_SUPPLIER: Record<string, string> = {
	beans: "sp-gayo",
	pantry: "sp-tepung",
};

export interface PurchaseDraft {
	supplierId: string;
	outletId: OutletId;
	expectedAt: number;
	lines: Pick<PurchaseLine, "itemId" | "itemType" | "qty" | "unitCost">[];
	note?: string;
}

/** Next PO number from the highest one on file, so deleted drafts never cause a clash. */
async function nextNo(): Promise<string> {
	const all = await db.purchaseOrders.toArray();
	const top = all.reduce((max, po) => Math.max(max, Number(po.no.split("-").pop()) || 0), 310);
	return `PO-2026-${String(top + 1).padStart(4, "0")}`;
}

function cleanLines(lines: PurchaseDraft["lines"]): PurchaseLine[] {
	return lines.filter((line) => line.qty > 0).map((line) => ({ ...line, received: 0 }));
}

export async function createPurchase(draft: PurchaseDraft, staffId: string, send = false): Promise<PurchaseOrder> {
	return db.transaction("rw", db.purchaseOrders, async () => {
		const now = Date.now();
		const po: PurchaseOrder = {
			id: uid("po"),
			no: await nextNo(),
			supplierId: draft.supplierId,
			outletId: draft.outletId,
			status: send ? "sent" : "draft",
			createdAt: now,
			sentAt: send ? now : undefined,
			expectedAt: draft.expectedAt,
			lines: cleanLines(draft.lines),
			note: draft.note?.trim() || undefined,
			createdBy: staffId,
		};
		await db.purchaseOrders.add(po);
		return po;
	});
}

export async function updatePurchase(id: string, draft: PurchaseDraft, send = false): Promise<PurchaseOrder> {
	return db.transaction("rw", db.purchaseOrders, async () => {
		const po = await db.purchaseOrders.get(id);
		if (!po || po.status !== "draft") throw new Error("Only draft purchase orders can be edited");
		const next: PurchaseOrder = {
			...po,
			supplierId: draft.supplierId,
			outletId: draft.outletId,
			expectedAt: draft.expectedAt,
			lines: cleanLines(draft.lines),
			note: draft.note?.trim() || undefined,
			status: send ? "sent" : "draft",
			sentAt: send ? Date.now() : undefined,
		};
		await db.purchaseOrders.put(next);
		return next;
	});
}

export async function sendPurchase(id: string): Promise<void> {
	const po = await db.purchaseOrders.get(id);
	if (!po || po.status !== "draft") throw new Error("Only draft purchase orders can be sent");
	await db.purchaseOrders.put({ ...po, status: "sent", sentAt: Date.now() });
}

export async function deletePurchase(id: string): Promise<void> {
	const po = await db.purchaseOrders.get(id);
	if (!po || po.status !== "draft") throw new Error("Only draft purchase orders can be deleted");
	await db.purchaseOrders.delete(id);
}

export async function saveSupplier(input: Omit<Supplier, "id"> & { id?: string }): Promise<Supplier> {
	const supplier: Supplier = { ...input, id: input.id ?? uid("sp") };
	await db.suppliers.put(supplier);
	return supplier;
}
