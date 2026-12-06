import clsx from "clsx";
import { ClipboardList, Printer, Receipt, Undo2, Wallet } from "lucide-react";
import { useMemo } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { postInvoice } from "../../db/actions";
import type { Invoice } from "../../db/types";
import { outstanding } from "../../lib/calc";
import { diffDays, fmtDate, TODAY } from "../../lib/dates";
import { AGING_BUCKETS, agingBucket, TERMS_LABEL } from "../../lib/domain";
import { num, rp, rpShort } from "../../lib/format";
import { INVOICE_STATUS, invoiceState } from "../../lib/status";
import { useAttention } from "../../state/attention";
import { useGuard } from "../../state/guard";
import { useSession } from "../../state/session";
import { useStore } from "../../state/store";
import { Button, ButtonLink } from "../../ui/Button";
import { Chip, StatusChip } from "../../ui/Chip";
import { Card, Empty, KeyValues, Meter, td, th } from "../../ui/kit";
import { useToast } from "../../ui/Toast";
import { type DetailAction, DetailHeader, Section } from "../../components/Detail";
import { DocFlow } from "../../components/DocFlow";
import { ListScreen, type StatusFilter } from "../../components/ListScreen";

const FILTERS: StatusFilter<Invoice>[] = [
	{ key: "all", label: "All", test: () => true },
	{ key: "unpaid", label: "Unpaid", test: (i) => outstanding(i) > 0 },
	{ key: "overdue", label: "Overdue", test: (i) => invoiceState(i) === "overdue" },
	{ key: "partial", label: "Part paid", test: (i) => outstanding(i) > 0 && (i.paid > 0 || i.credited > 0) },
	{ key: "paid", label: "Paid", test: (i) => outstanding(i) <= 0 },
];

export function InvoicesPage() {
	const { id } = useParams();
	const store = useStore();
	const { visible, actor } = useSession();
	const attention = useAttention();
	const { guard } = useGuard();
	const toast = useToast();
	const navigate = useNavigate();
	const items = useMemo(() => visible(store.invoices), [store.invoices, visible]);
	const invoice = id ? store.invoiceById.get(id) : undefined;
	const name = (customerId: string) => store.customerById.get(customerId)?.name ?? customerId;

	const ready = attention.toInvoice.length > 0 && (
		<Card className="overflow-hidden">
			<div className="flex items-center justify-between gap-3 border-b border-ink-100 bg-ok-50/60 px-4 py-3 md:px-5">
				<div>
					<h2 className="font-semibold text-ink-900">Ready to invoice</h2>
					<p className="text-sm text-ink-600">Delivered and signed for, waiting for Finance to post.</p>
				</div>
				<Chip tone="ok">{attention.toInvoice.length} orders</Chip>
			</div>
			<ul className="divide-y divide-ink-100">
				{attention.toInvoice.slice(0, 6).map((order) => {
					const ds = (store.deliveriesByOrder.get(order.id) ?? []).filter((d) => d.status === "delivered" && !d.invoiceId);
					return (
						<li key={order.id} className="flex flex-col gap-2 px-4 py-3 md:flex-row md:items-center md:px-5">
							<div className="min-w-0 flex-1">
								<Link to={`/orders/${order.id}`} className="num font-medium text-primary-800 hover:underline">
									{order.number}
								</Link>
								<span className="text-ink-800"> · {name(order.customerId)}</span>
								<p className="num text-sm text-ink-600">{ds.map((d) => `${d.number} delivered ${fmtDate(d.deliveredAt)}`).join(", ")}</p>
							</div>
							<Button
								variant="primary"
								size="sm"
								icon={<Receipt className="size-4" aria-hidden />}
								onClick={() =>
									guard("invoice", async () => {
										const invoiceId = await toast.run(() => postInvoice(order.id, actor()), (n) => `${n} posted`, "Receivables, credit usage and targets are updated.");
										if (invoiceId) navigate(`/invoices/${invoiceId}`);
									})
								}
							>
								Post invoice
							</Button>
						</li>
					);
				})}
			</ul>
		</Card>
	);

	return (
		<ListScreen
			title="Invoices"
			description="Posted from delivered quantities, with PPN 11%, a sample tax invoice number and due dates from payment terms."
			summary={ready || undefined}
			items={items}
			getId={(i) => i.id}
			hrefFor={(i) => `/invoices/${i.id}`}
			basePath="/invoices"
			filters={FILTERS}
			searchText={(i) => `${i.number} ${i.taxNumber} ${i.orderId} ${name(i.customerId)}`}
			searchLabel="Search invoice, tax no. or customer"
			emptyIcon={<Receipt className="size-5" aria-hidden />}
			selectedId={id}
			detail={id ? invoice ? <InvoiceDetail invoice={invoice} /> : <Card><Empty icon={<Receipt className="size-5" aria-hidden />} title={`Invoice ${id} is not available`} action={<ButtonLink to="/invoices">Back to invoices</ButtonLink>} /></Card> : undefined}
			columns={[
				{ key: "number", header: "Invoice", cell: (i) => i.number },
				{ key: "customer", header: "Customer", cell: (i) => <span className="block max-w-[240px] truncate">{name(i.customerId)}</span> },
				{ key: "date", header: "Date", hideBelow: "lg", cell: (i) => fmtDate(i.date) },
				{ key: "due", header: "Due", cell: (i) => fmtDate(i.dueDate) },
				{ key: "status", header: "Status", cell: (i) => <StatusChip status={INVOICE_STATUS[invoiceState(i)]} /> },
				{ key: "total", header: "Total", align: "right", hideBelow: "xl", cell: (i) => rp(i.total) },
				{ key: "open", header: "Outstanding", align: "right", cell: (i) => <span className={clsx(invoiceState(i) === "overdue" && "font-semibold text-bad-700")}>{rp(outstanding(i))}</span> },
			]}
			card={(i) => (
				<div>
					<div className="flex items-center justify-between gap-2">
						<span className="num font-semibold text-ink-900">{i.number}</span>
						<StatusChip status={INVOICE_STATUS[invoiceState(i)]} />
					</div>
					<p className="mt-1 truncate text-ink-800">{name(i.customerId)}</p>
					<p className="num mt-0.5 flex justify-between text-sm text-ink-600">
						<span>Due {fmtDate(i.dueDate)}</span>
						<span className="font-medium text-ink-900">{outstanding(i) > 0 ? `${rp(outstanding(i))} open` : rp(i.total)}</span>
					</p>
				</div>
			)}
		/>
	);
}

function InvoiceDetail({ invoice }: { invoice: Invoice }) {
	const store = useStore();
	const { guard } = useGuard();
	const navigate = useNavigate();
	const customer = store.customerById.get(invoice.customerId);
	const open = outstanding(invoice);
	const state = invoiceState(invoice);
	const days = diffDays(TODAY, invoice.dueDate);
	const bucket = AGING_BUCKETS.find((b) => b.key === agingBucket(invoice.dueDate));
	const payments = store.paymentsByInvoice.get(invoice.id) ?? [];
	const credits = (store.returnsByInvoice.get(invoice.id) ?? []).filter((r) => r.creditNote);
	const actions: DetailAction[] = [];
	if (open > 0) actions.push({ key: "pay", label: "Record payment", primary: true, icon: <Wallet className="size-4" aria-hidden />, onClick: () => guard("payment", () => navigate(`/payments/new?customer=${invoice.customerId}&invoice=${invoice.id}`)) });
	actions.push({ key: "print", label: "Print", icon: <Printer className="size-4" aria-hidden />, onClick: () => navigate(`/invoices/${invoice.id}/print`) });
	actions.push({ key: "return", label: "Create return", icon: <Undo2 className="size-4" aria-hidden />, onClick: () => guard("returnRequest", () => navigate(`/returns/new?invoice=${invoice.id}`)) });
	actions.push({ key: "order", label: "Open order", icon: <ClipboardList className="size-4" aria-hidden />, onClick: () => navigate(`/orders/${invoice.orderId}`) });

	return (
		<div className="space-y-5">
			<DetailHeader
				backTo="/invoices"
				backLabel="All invoices"
				kind="Invoice"
				number={invoice.number}
				status={<StatusChip status={INVOICE_STATUS[state]} />}
				meta={
					<span>
						{customer && (
							<Link to={`/customers/${customer.id}`} className="font-medium text-ink-900 hover:text-primary-800 hover:underline">
								{customer.name}
							</Link>
						)}
						<span className="num"> · {fmtDate(invoice.date)} · Tax invoice <span className="whitespace-nowrap">{invoice.taxNumber}</span></span>
					</span>
				}
				actions={actions}
			/>

			<Card className="grid grid-cols-2 gap-px overflow-hidden bg-ink-100 lg:grid-cols-4">
				{[
					{ label: "Invoice total", value: rp(invoice.total), sub: `DPP ${rpShort(invoice.dpp)} + PPN ${rpShort(invoice.ppn)}` },
					{ label: "Paid", value: rp(invoice.paid), sub: `${payments.length} payment${payments.length === 1 ? "" : "s"}` },
					{ label: "Credit notes", value: rp(invoice.credited), sub: `${credits.length} return${credits.length === 1 ? "" : "s"}` },
					{ label: "Outstanding", value: rp(open), sub: open > 0 ? (days > 0 ? `${days} days overdue` : days === 0 ? "Due today" : `Due in ${-days} days`) : "Settled", tone: state === "overdue" ? "text-bad-700" : open > 0 ? "text-ink-900" : "text-ok-700" },
				].map((cell) => (
					<div key={cell.label} className="bg-white p-4 md:p-5">
						<p className="text-sm text-ink-600">{cell.label}</p>
						<p className={clsx("num mt-1 text-lg font-semibold", cell.tone ?? "text-ink-900")}>{cell.value}</p>
						<p className="num text-sm text-ink-600">{cell.sub}</p>
					</div>
				))}
				<div className="col-span-2 bg-white p-4 md:px-5 lg:col-span-4">
					<div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-sm">
						<span className="text-ink-700">
							Due {fmtDate(invoice.dueDate)} on {TERMS_LABEL[invoice.terms]}
						</span>
						{open > 0 && bucket && (
							<span className="inline-flex items-center gap-1.5 font-medium text-ink-800">
								<span className="size-2.5 rounded-sm" style={{ background: bucket.color }} aria-hidden />
								Aging: {bucket.label}
							</span>
						)}
					</div>
					<Meter value={(invoice.paid + invoice.credited) / invoice.total} tone="ok" label="Share of the invoice settled" />
				</div>
			</Card>

			<DocFlow orderId={invoice.orderId} activeId={invoice.id} />

			<Section title="Billed lines" padded={false}>
				<div className="overflow-x-auto">
					<table className="num w-full min-w-[620px] border-separate border-spacing-0 text-left">
						<thead>
							<tr>
								<th scope="col" className={th}>Item</th>
								<th scope="col" className={clsx(th, "text-right")}>Qty</th>
								<th scope="col" className={clsx(th, "text-right")}>Unit price</th>
								<th scope="col" className={clsx(th, "text-right")}>Disc.</th>
								<th scope="col" className={clsx(th, "text-right")}>Net</th>
							</tr>
						</thead>
						<tbody>
							{invoice.lines.map((line) => (
								<tr key={line.lineId}>
									<td className={clsx(td, "whitespace-normal!")}>
										<span className="font-medium text-ink-900">{store.productById.get(line.productId)?.name}</span>
										<span className="block text-xs text-ink-600">{line.productId}</span>
									</td>
									<td className={clsx(td, "text-right")}>
										{num(line.qty)} {line.uom}
									</td>
									<td className={clsx(td, "text-right")}>{rp(line.unitPrice)}</td>
									<td className={clsx(td, "text-right")}>{line.discountPct ? `${line.discountPct}%` : "0%"}</td>
									<td className={clsx(td, "text-right font-medium")}>{rp(line.net)}</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
				<dl className="num ml-auto max-w-sm space-y-1 border-t border-ink-100 p-4 md:p-5">
					<div className="flex justify-between">
						<dt className="text-ink-600">Subtotal after line discounts</dt>
						<dd>{rp(invoice.subtotal)}</dd>
					</div>
					{invoice.headerDiscount > 0 && (
						<div className="flex justify-between">
							<dt className="text-ink-600">Order discount {invoice.headerDiscountPct}%</dt>
							<dd>-{rp(invoice.headerDiscount)}</dd>
						</div>
					)}
					<div className="flex justify-between">
						<dt className="text-ink-600">Tax base (DPP)</dt>
						<dd>{rp(invoice.dpp)}</dd>
					</div>
					<div className="flex justify-between">
						<dt className="text-ink-600">PPN 11%</dt>
						<dd>{rp(invoice.ppn)}</dd>
					</div>
					<div className="flex justify-between border-t border-ink-200 pt-2 text-base font-semibold">
						<dt>Total</dt>
						<dd>{rp(invoice.total)}</dd>
					</div>
				</dl>
			</Section>

			<div className="grid gap-5 lg:grid-cols-2">
				<Section title="Payments and credits">
					{payments.length || credits.length ? (
						<ul className="divide-y divide-ink-100">
							{payments.map(({ payment, amount }) => (
								<li key={payment.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0">
									<div className="min-w-0">
										<Link to={`/payments/${payment.id}`} className="num font-medium text-primary-800 hover:underline">
											{payment.number}
										</Link>
										<p className="text-sm text-ink-600">
											{fmtDate(payment.date)} · {payment.method} · {payment.bank}
										</p>
									</div>
									<span className="num font-medium text-ok-700">{rp(amount)}</span>
								</li>
							))}
							{credits.map((doc) => (
								<li key={doc.id} className="flex items-center justify-between gap-3 py-2.5">
									<div className="min-w-0">
										<Link to={`/returns/${doc.id}`} className="num font-medium text-primary-800 hover:underline">
											{doc.creditNote?.number}
										</Link>
										<p className="text-sm text-ink-600">
											Credit note · {fmtDate(doc.creditNote?.date)} · {doc.reason}
										</p>
									</div>
									<span className="num font-medium text-ok-700">{rp(doc.creditNote?.amount ?? 0)}</span>
								</li>
							))}
						</ul>
					) : (
						<p className="text-ink-600">No payment received yet. {open > 0 && days < 0 ? `Due in ${-days} days.` : ""}</p>
					)}
				</Section>
				<Section title="Tax and billing">
					<KeyValues
						items={[
							{ label: "Tax invoice no.", value: <span className="num">{invoice.taxNumber}</span> },
							{ label: "Series", value: "Sample series, not issued by DJP" },
							{ label: "Bill to", value: customer?.name ?? "" },
							{ label: "NPWP", value: customer?.npwp || "Not registered" },
							{ label: "Deliveries", value: invoice.deliveryIds.join(", ") },
							{ label: "Posted by", value: invoice.postedBy },
						]}
					/>
				</Section>
			</div>
		</div>
	);
}
