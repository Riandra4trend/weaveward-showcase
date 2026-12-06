import { useMemo } from "react";
import type { Delivery, Invoice, ReturnDoc, SalesOrder } from "../db/types";
import { backorder, outstanding } from "../lib/calc";
import { TODAY } from "../lib/dates";
import { useSession } from "./session";
import { useStore } from "./store";

export interface Attention {
	approvals: SalesOrder[];
	backorders: SalesOrder[];
	toDispatch: Delivery[];
	inTransit: Delivery[];
	toInvoice: SalesOrder[];
	overdue: Invoice[];
	overdueAmount: number;
	returnsOpen: ReturnDoc[];
	openQuotes: number;
}

/** Work queues for the signed-in role: drives sidebar badges, notifications and the dashboard pipeline. */
export function useAttention(): Attention {
	const store = useStore();
	const { visible } = useSession();
	return useMemo(() => {
		const orders = visible(store.orders);
		const approvals = orders.filter((o) => o.approvals.some((a) => a.status === "pending") && (o.status === "credit_hold" || o.status === "pending_approval"));
		const backorders = orders.filter((o) => (o.status === "confirmed" || o.status === "in_fulfilment") && o.lines.some((l) => backorder(l) > 0));
		const deliveries = visible(store.deliveries);
		const toInvoice = orders.filter((o) => (store.deliveriesByOrder.get(o.id) ?? []).some((d) => d.status === "delivered" && !d.invoiceId));
		const overdue = visible(store.invoices).filter((i) => outstanding(i) > 0 && i.dueDate < TODAY);
		return {
			approvals,
			backorders,
			toDispatch: deliveries.filter((d) => d.status === "picking" || d.status === "packed"),
			inTransit: deliveries.filter((d) => d.status === "shipped"),
			toInvoice,
			overdue,
			overdueAmount: overdue.reduce((sum, i) => sum + outstanding(i), 0),
			returnsOpen: visible(store.returns).filter((r) => r.status === "requested" || r.status === "approved" || r.status === "received"),
			openQuotes: visible(store.quotations).filter((q) => q.status === "sent" || q.status === "draft").length,
		};
	}, [store, visible]);
}
