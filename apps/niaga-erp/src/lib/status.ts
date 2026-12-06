import type { DeliveryStatus, Invoice, OrderStatus, QuotationStatus, ReturnStatus, Transfer } from "../db/types";
import { outstanding } from "./calc";
import { TODAY } from "./dates";

export type Tone = "neutral" | "info" | "progress" | "ok" | "done" | "hold" | "bad";

export interface StatusInfo {
	label: string;
	tone: Tone;
}

export const QUOTATION_STATUS: Record<QuotationStatus, StatusInfo> = {
	draft: { label: "Draft", tone: "neutral" },
	sent: { label: "Sent", tone: "info" },
	converted: { label: "Converted", tone: "done" },
	expired: { label: "Expired", tone: "neutral" },
	lost: { label: "Lost", tone: "bad" },
};

export const ORDER_STATUS: Record<OrderStatus, StatusInfo> = {
	pending_approval: { label: "Awaiting approval", tone: "hold" },
	credit_hold: { label: "Credit hold", tone: "hold" },
	confirmed: { label: "Confirmed", tone: "info" },
	in_fulfilment: { label: "In fulfilment", tone: "progress" },
	delivered: { label: "Delivered", tone: "ok" },
	invoiced: { label: "Invoiced", tone: "done" },
	cancelled: { label: "Cancelled", tone: "neutral" },
};

export const DELIVERY_STATUS: Record<DeliveryStatus, StatusInfo> = {
	picking: { label: "Picking", tone: "info" },
	packed: { label: "Packed", tone: "progress" },
	shipped: { label: "In transit", tone: "progress" },
	delivered: { label: "Delivered", tone: "done" },
};

export const RETURN_STATUS: Record<ReturnStatus, StatusInfo> = {
	requested: { label: "Requested", tone: "hold" },
	approved: { label: "Approved", tone: "info" },
	received: { label: "Received", tone: "progress" },
	credited: { label: "Credited", tone: "done" },
	rejected: { label: "Rejected", tone: "neutral" },
};

export const TRANSFER_STATUS: Record<Transfer["status"], StatusInfo> = {
	in_transit: { label: "In transit", tone: "progress" },
	received: { label: "Received", tone: "done" },
};

export type InvoiceState = "paid" | "partial" | "overdue" | "open" | "credited";

export function invoiceState(invoice: Pick<Invoice, "total" | "paid" | "credited" | "dueDate">): InvoiceState {
	const open = outstanding(invoice);
	if (open <= 0) return invoice.credited >= invoice.total ? "credited" : "paid";
	if (invoice.dueDate < TODAY) return "overdue";
	if (invoice.paid > 0 || invoice.credited > 0) return "partial";
	return "open";
}

export const INVOICE_STATUS: Record<InvoiceState, StatusInfo> = {
	open: { label: "Open", tone: "info" },
	partial: { label: "Part paid", tone: "progress" },
	overdue: { label: "Overdue", tone: "bad" },
	paid: { label: "Paid", tone: "done" },
	credited: { label: "Credited", tone: "neutral" },
};
