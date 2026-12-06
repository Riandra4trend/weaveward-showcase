import clsx from "clsx";
import { Plus, Split, Store, Wallet } from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { allocatePayment } from "../../db/actions";
import type { Payment } from "../../db/types";
import { outstanding } from "../../lib/calc";
import { fmtDate } from "../../lib/dates";
import { aging } from "../../lib/metrics";
import { rp } from "../../lib/format";
import { INVOICE_STATUS, invoiceState } from "../../lib/status";
import { useGuard } from "../../state/guard";
import { useSession } from "../../state/session";
import { useStore } from "../../state/store";
import { Button, ButtonLink } from "../../ui/Button";
import { Chip, StatusChip } from "../../ui/Chip";
import { Dialog } from "../../ui/Dialog";
import { MoneyInput } from "../../ui/Field";
import { Card, Empty, KeyValues, td, th } from "../../ui/kit";
import { useToast } from "../../ui/Toast";
import { AgingStrip } from "../../components/AgingStrip";
import { type DetailAction, DetailHeader, Section } from "../../components/Detail";
import { ListScreen, type StatusFilter } from "../../components/ListScreen";

const FILTERS: StatusFilter<Payment>[] = [
	{ key: "all", label: "All", test: () => true },
	{ key: "unallocated", label: "Unallocated", test: (p) => p.unallocated > 0 },
	{ key: "transfer", label: "Bank transfer", test: (p) => p.method === "Bank transfer" },
	{ key: "va", label: "Virtual account", test: (p) => p.method === "Virtual account" },
];

export function PaymentsPage() {
	const { id } = useParams();
	const store = useStore();
	const { visible } = useSession();
	const { guard } = useGuard();
	const navigate = useNavigate();
	const items = useMemo(() => visible(store.payments), [store.payments, visible]);
	const ar = useMemo(() => aging(visible(store.invoices)), [store.invoices, visible]);
	const payment = id ? store.paymentById.get(id) : undefined;
	const name = (customerId: string) => store.customerById.get(customerId)?.name ?? customerId;
	return (
		<ListScreen
			title="Payments"
			description="Bank transfers and virtual account receipts, allocated to invoices. Aging updates the moment a payment is recorded."
			actions={
				<Button variant="primary" icon={<Plus className="size-4" aria-hidden />} onClick={() => guard("payment", () => navigate("/payments/new"))}>
					Record payment
				</Button>
			}
			summary={<AgingStrip row={ar} />}
			items={items}
			getId={(p) => p.id}
			hrefFor={(p) => `/payments/${p.id}`}
			basePath="/payments"
			filters={FILTERS}
			searchText={(p) => `${p.number} ${p.reference} ${name(p.customerId)} ${p.bank}`}
			searchLabel="Search receipt, reference or customer"
			emptyIcon={<Wallet className="size-5" aria-hidden />}
			selectedId={id}
			detail={id ? payment ? <PaymentDetail payment={payment} /> : <Card><Empty icon={<Wallet className="size-5" aria-hidden />} title={`Payment ${id} is not available`} action={<ButtonLink to="/payments">Back to payments</ButtonLink>} /></Card> : undefined}
			columns={[
				{ key: "number", header: "Receipt", cell: (p) => p.number },
				{ key: "customer", header: "Customer", cell: (p) => <span className="block max-w-[240px] truncate">{name(p.customerId)}</span> },
				{ key: "date", header: "Date", cell: (p) => fmtDate(p.date) },
				{ key: "method", header: "Method", hideBelow: "lg", cell: (p) => `${p.method}, ${p.bank}` },
				{ key: "ref", header: "Reference", hideBelow: "xl", cell: (p) => p.reference },
				{ key: "inv", header: "Invoices", hideBelow: "xl", align: "right", cell: (p) => p.allocations.length },
				{ key: "amount", header: "Amount", align: "right", cell: (p) => <span className="font-medium">{rp(p.amount)}</span> },
			]}
			card={(p) => (
				<div>
					<div className="flex items-center justify-between gap-2">
						<span className="num font-semibold text-ink-900">{p.number}</span>
						<span className="num font-semibold text-ok-700">{rp(p.amount)}</span>
					</div>
					<p className="mt-1 truncate text-ink-800">{name(p.customerId)}</p>
					<p className="mt-0.5 flex justify-between text-sm text-ink-600">
						<span>{fmtDate(p.date)}</span>
						<span>
							{p.method === "Virtual account" ? "VA" : "Transfer"} {p.bank}
						</span>
					</p>
				</div>
			)}
		/>
	);
}

function PaymentDetail({ payment }: { payment: Payment }) {
	const store = useStore();
	const { guard } = useGuard();
	const navigate = useNavigate();
	const [allocating, setAllocating] = useState(false);
	const customer = store.customerById.get(payment.customerId);
	const customerAging = aging(store.invoicesByCustomer.get(payment.customerId) ?? []);
	const actions: DetailAction[] = [];
	if (payment.unallocated > 0) actions.push({ key: "alloc", label: "Allocate remainder", primary: true, icon: <Split className="size-4" aria-hidden />, onClick: () => guard("payment", () => setAllocating(true)) });
	actions.push({ key: "customer", label: "Open customer", icon: <Store className="size-4" aria-hidden />, onClick: () => navigate(`/customers/${payment.customerId}`) });
	actions.push({ key: "new", label: "Record another", icon: <Plus className="size-4" aria-hidden />, onClick: () => guard("payment", () => navigate(`/payments/new?customer=${payment.customerId}`)) });
	return (
		<div className="space-y-5">
			<DetailHeader
				backTo="/payments"
				backLabel="All payments"
				kind="Payment receipt"
				number={payment.number}
				status={payment.unallocated > 0 ? <Chip tone="hold">{rp(payment.unallocated)} unallocated</Chip> : <Chip tone="done">Fully allocated</Chip>}
				meta={
					<span>
						{customer && (
							<Link to={`/customers/${customer.id}`} className="font-medium text-ink-900 hover:text-primary-800 hover:underline">
								{customer.name}
							</Link>
						)}
						<span className="num"> · {fmtDate(payment.date)} · {rp(payment.amount)}</span>
					</span>
				}
				actions={actions}
			/>
			<Section title="Receipt">
				<KeyValues
					columns={3}
					items={[
						{ label: "Amount received", value: <span className="num">{rp(payment.amount)}</span> },
						{ label: "Method", value: payment.method },
						{ label: "Bank", value: payment.bank },
						{ label: "Reference", value: <span className="num">{payment.reference}</span> },
						{ label: "Recorded by", value: payment.recordedBy },
						{ label: "Value date", value: fmtDate(payment.date) },
					]}
				/>
				{payment.note && <p className="mt-4 rounded-lg bg-ink-50 p-3 text-ink-700">{payment.note}</p>}
			</Section>
			<Section title="Allocated to invoices" padded={false}>
				<div className="overflow-x-auto">
					<table className="num w-full min-w-[560px] border-separate border-spacing-0 text-left">
						<thead>
							<tr>
								<th scope="col" className={th}>Invoice</th>
								<th scope="col" className={th}>Due</th>
								<th scope="col" className={clsx(th, "text-right")}>Invoice total</th>
								<th scope="col" className={clsx(th, "text-right")}>Allocated</th>
								<th scope="col" className={clsx(th, "text-right")}>Open now</th>
							</tr>
						</thead>
						<tbody>
							{payment.allocations.map((allocation) => {
								const invoice = store.invoiceById.get(allocation.invoiceId);
								if (!invoice) return null;
								return (
									<tr key={allocation.invoiceId}>
										<td className={td}>
											<Link to={`/invoices/${invoice.id}`} className="font-medium text-primary-800 hover:underline">
												{invoice.number}
											</Link>
											<span className="ml-2">
												<StatusChip status={INVOICE_STATUS[invoiceState(invoice)]} />
											</span>
										</td>
										<td className={td}>{fmtDate(invoice.dueDate)}</td>
										<td className={clsx(td, "text-right")}>{rp(invoice.total)}</td>
										<td className={clsx(td, "text-right font-medium text-ok-700")}>{rp(allocation.amount)}</td>
										<td className={clsx(td, "text-right")}>{rp(outstanding(invoice))}</td>
									</tr>
								);
							})}
							{payment.unallocated > 0 && (
								<tr>
									<td className={td} colSpan={3}>
										Held on account
									</td>
									<td className={clsx(td, "text-right font-medium text-hold-700")}>{rp(payment.unallocated)}</td>
									<td className={td} />
								</tr>
							)}
						</tbody>
					</table>
				</div>
			</Section>
			<AgingStrip row={customerAging} title={`${customer?.name ?? "Customer"} aging today`} linkTo={`/customers/${payment.customerId}`} />
			{allocating && <AllocateDialog payment={payment} onClose={() => setAllocating(false)} />}
		</div>
	);
}

function AllocateDialog({ payment, onClose }: { payment: Payment; onClose: () => void }) {
	const store = useStore();
	const toast = useToast();
	const open = (store.invoicesByCustomer.get(payment.customerId) ?? []).filter((i) => outstanding(i) > 0).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
	const [amounts, setAmounts] = useState<Record<string, number>>(() => {
		let left = payment.unallocated;
		const initial: Record<string, number> = {};
		for (const invoice of open) {
			const take = Math.min(left, outstanding(invoice));
			initial[invoice.id] = take;
			left -= take;
		}
		return initial;
	});
	const total = Object.values(amounts).reduce((s, v) => s + v, 0);
	return (
		<Dialog
			open
			onClose={onClose}
			title={`Allocate ${rp(payment.unallocated)} from ${payment.number}`}
			description="Oldest due first is suggested. Adjust the amounts if the customer's remittance says otherwise."
			footer={
				<>
					<span className={clsx("num mr-auto text-sm", total > payment.unallocated ? "text-bad-700" : "text-ink-600")}>
						{rp(total)} of {rp(payment.unallocated)}
					</span>
					<Button variant="ghost" onClick={onClose}>
						Cancel
					</Button>
					<Button
						variant="primary"
						disabled={total <= 0 || total > payment.unallocated}
						onClick={async () => {
							await toast.run(() => allocatePayment(payment.id, Object.entries(amounts).map(([invoiceId, amount]) => ({ invoiceId, amount }))), "Payment allocated", "Invoices and aging are updated.");
							onClose();
						}}
					>
						Allocate
					</Button>
				</>
			}
		>
			{open.length ? (
				<ul className="divide-y divide-ink-100">
					{open.map((invoice) => (
						<li key={invoice.id} className="flex items-center gap-3 py-2.5">
							<div className="min-w-0 flex-1">
								<p className="num font-medium">{invoice.number}</p>
								<p className="num text-sm text-ink-600">
									Due {fmtDate(invoice.dueDate)} · {rp(outstanding(invoice))} open
								</p>
							</div>
							<MoneyInput className="w-44" aria-label={`Amount for ${invoice.number}`} value={amounts[invoice.id] ?? 0} onChange={(v) => setAmounts((a) => ({ ...a, [invoice.id]: Math.min(v, outstanding(invoice)) }))} />
						</li>
					))}
				</ul>
			) : (
				<p className="text-ink-600">This customer has no open invoices. The amount stays on account for the next invoice.</p>
			)}
		</Dialog>
	);
}
