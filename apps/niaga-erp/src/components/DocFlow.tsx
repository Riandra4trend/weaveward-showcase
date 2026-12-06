import clsx from "clsx";
import { Check, ClipboardList, FileText, Receipt, Truck, Wallet } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router";
import type { Quotation, SalesOrder } from "../db/types";
import { outstanding } from "../lib/calc";
import { fmtDay } from "../lib/dates";
import { DELIVERY_STATUS, INVOICE_STATUS, invoiceState, ORDER_STATUS, QUOTATION_STATUS, type Tone } from "../lib/status";
import { useStore } from "../state/store";
import { toneDot } from "../ui/Chip";

type StepState = "done" | "current" | "pending" | "skipped" | "blocked";

interface Step {
	key: string;
	label: string;
	icon: ReactNode;
	state: StepState;
	summary: string;
	docs: { id: string; to: string; label: string; sub: string; tone: Tone; active?: boolean }[];
}

const ICON_CLASS = "size-4";

/** Quotation, order, deliveries, invoices and payments for one deal, linked in order-to-cash order. */
export function DocFlow({ orderId, quotationId, activeId, className }: { orderId?: string; quotationId?: string; activeId?: string; className?: string }) {
	const store = useStore();
	const order: SalesOrder | undefined = orderId ? store.orderById.get(orderId) : undefined;
	const quotation: Quotation | undefined = order?.quotationId ? store.quotationById.get(order.quotationId) : quotationId ? store.quotationById.get(quotationId) : undefined;
	const deliveries = order ? (store.deliveriesByOrder.get(order.id) ?? []).slice().sort((a, b) => a.id.localeCompare(b.id)) : [];
	const invoices = order ? (store.invoicesByOrder.get(order.id) ?? []).slice().sort((a, b) => a.id.localeCompare(b.id)) : [];
	const payments = invoices.flatMap((invoice) => (store.paymentsByInvoice.get(invoice.id) ?? []).map((entry) => ({ ...entry, invoice })));
	const uniquePayments = [...new Map(payments.map((p) => [p.payment.id, p])).values()];

	const held = order?.status === "credit_hold" || order?.status === "pending_approval";
	const cancelled = order?.status === "cancelled";
	const fullyShipped = order ? order.lines.every((l) => l.shipped >= l.qty) : false;
	const allDelivered = fullyShipped && deliveries.every((d) => d.status === "delivered");
	const fullyInvoiced = order ? order.lines.every((l) => l.invoiced >= l.qty) : false;
	const openAr = invoices.reduce((sum, inv) => sum + outstanding(inv), 0);
	const paidAll = fullyInvoiced && invoices.length > 0 && openAr === 0;

	const steps: Step[] = [
		{
			key: "quotation",
			label: "Quotation",
			icon: <FileText className={ICON_CLASS} aria-hidden />,
			state: quotation ? (quotation.status === "converted" || order ? "done" : quotation.status === "lost" || quotation.status === "expired" ? "blocked" : "current") : "skipped",
			summary: quotation ? QUOTATION_STATUS[quotation.status].label : "Direct order",
			docs: quotation ? [{ id: quotation.id, to: `/quotations/${quotation.id}`, label: quotation.number, sub: fmtDay(quotation.date), tone: QUOTATION_STATUS[quotation.status].tone }] : [],
		},
		{
			key: "order",
			label: "Sales order",
			icon: <ClipboardList className={ICON_CLASS} aria-hidden />,
			state: !order ? "pending" : cancelled ? "blocked" : held ? "blocked" : deliveries.length ? "done" : "current",
			summary: order ? ORDER_STATUS[order.status].label : "Not yet ordered",
			docs: order ? [{ id: order.id, to: `/orders/${order.id}`, label: order.number, sub: fmtDay(order.date), tone: ORDER_STATUS[order.status].tone }] : [],
		},
		{
			key: "delivery",
			label: "Delivery",
			icon: <Truck className={ICON_CLASS} aria-hidden />,
			state: !deliveries.length ? "pending" : allDelivered ? "done" : "current",
			summary: !deliveries.length ? (order && !held && !cancelled ? "Ready to pick" : "Waiting") : allDelivered ? `${deliveries.length} delivered` : fullyShipped ? "On the road" : `${deliveries.filter((d) => d.status === "delivered").length} of ${deliveries.length} delivered, backorder open`,
			docs: deliveries.map((d) => ({ id: d.id, to: `/deliveries/${d.id}`, label: d.number, sub: DELIVERY_STATUS[d.status].label, tone: DELIVERY_STATUS[d.status].tone })),
		},
		{
			key: "invoice",
			label: "Invoice",
			icon: <Receipt className={ICON_CLASS} aria-hidden />,
			state: !invoices.length ? "pending" : fullyInvoiced ? "done" : "current",
			summary: !invoices.length ? (deliveries.some((d) => d.status === "delivered") ? "Ready to invoice" : "After delivery") : fullyInvoiced ? `${invoices.length} posted` : `${invoices.length} posted, more to come`,
			docs: invoices.map((inv) => {
				const state = INVOICE_STATUS[invoiceState(inv)];
				return { id: inv.id, to: `/invoices/${inv.id}`, label: inv.number, sub: state.label, tone: state.tone };
			}),
		},
		{
			key: "payment",
			label: "Payment",
			icon: <Wallet className={ICON_CLASS} aria-hidden />,
			state: paidAll ? "done" : uniquePayments.length ? "current" : "pending",
			summary: paidAll ? "Paid in full" : uniquePayments.length ? "Part paid" : invoices.length ? "Awaiting payment" : "After invoice",
			docs: uniquePayments.map((p) => ({ id: p.payment.id, to: `/payments/${p.payment.id}`, label: p.payment.number, sub: fmtDay(p.payment.date), tone: "done" as Tone })),
		},
	];
	for (const step of steps) for (const doc of step.docs) doc.active = doc.id === activeId;

	return (
		<nav aria-label="Document flow" className={clsx("rounded-xl bg-white shadow-card ring-1 ring-ink-200/70", className)}>
			<ol className="grid grid-cols-1 md:grid-cols-5">
				{steps.map((step, index) => (
					<li key={step.key} className={clsx("relative flex gap-3 px-4 py-3 md:flex-col md:gap-2 md:px-4 md:py-4", index > 0 && "border-t border-ink-100 md:border-l md:border-t-0")}>
						<div className="flex items-center gap-2 md:w-full">
							<span
								className={clsx(
									"grid size-8 shrink-0 place-items-center rounded-full ring-1",
									step.state === "done" && "bg-ok-700 text-white ring-ok-700",
									step.state === "current" && "bg-primary-50 text-primary-800 ring-primary-300",
									step.state === "pending" && "bg-ink-50 text-ink-500 ring-ink-200",
									step.state === "skipped" && "bg-white text-ink-400 ring-ink-200 [border-style:dashed]",
									step.state === "blocked" && "bg-hold-50 text-hold-700 ring-hold-200",
								)}
							>
								{step.state === "done" ? <Check className="size-4" aria-hidden /> : step.icon}
							</span>
							<span className="hidden h-px flex-1 md:block" aria-hidden>
								<span className={clsx("block h-px w-full", step.state === "done" ? "bg-ok-600" : "bg-ink-200")} />
							</span>
						</div>
						<div className="min-w-0 flex-1">
							<p className="text-xs font-semibold uppercase tracking-wide text-ink-600">{step.label}</p>
							<p className={clsx("text-sm font-medium", step.state === "blocked" ? "text-hold-800" : "text-ink-900")}>{step.summary}</p>
							{step.docs.length > 0 && (
								<ul className="mt-2 flex flex-wrap gap-1.5 md:flex-col">
									{step.docs.map((doc) => (
										<li key={doc.id}>
											<Link
												to={doc.to}
												aria-current={doc.active ? "page" : undefined}
												className={clsx(
													"grid min-h-10 grid-cols-[6px_auto] items-center gap-x-2 rounded-md px-2.5 py-1 text-xs font-medium ring-1 ring-inset transition-colors duration-150 md:min-h-9 md:w-full",
													doc.active ? "bg-primary-800 text-white ring-primary-800" : "bg-white text-ink-800 ring-ink-200 hover:bg-primary-50 hover:ring-primary-200",
												)}
											>
												<span className={clsx("size-1.5 rounded-full", doc.active ? "bg-white" : toneDot(doc.tone))} aria-hidden />
												<span className="num whitespace-nowrap">{doc.label}</span>
												<span className={clsx("col-start-2 whitespace-nowrap font-normal", doc.active ? "text-primary-100" : "text-ink-600")}>{doc.sub}</span>
											</Link>
										</li>
									))}
								</ul>
							)}
						</div>
					</li>
				))}
			</ol>
		</nav>
	);
}
