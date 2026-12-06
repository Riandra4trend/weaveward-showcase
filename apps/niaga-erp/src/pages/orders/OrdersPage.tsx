import clsx from "clsx";
import { Ban, CircleCheck, ClipboardList, PackageCheck, PackageX, Plus, Receipt, RefreshCw, ShieldAlert, ShieldCheck, Truck, Wallet, XCircle } from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { cancelBackorder, cancelOrder, createDelivery, decideApproval, pickableQty, postInvoice, recheckAvailability } from "../../db/actions";
import { TERRITORIES, WAREHOUSES } from "../../db/catalog";
import type { Approval, OrderLine, SalesOrder } from "../../db/types";
import { backorder, casesAndPieces, outstanding, totals, uomFactor } from "../../lib/calc";
import { fmtDate, fmtStamp } from "../../lib/dates";
import { invoiceAmounts, TERMS_LABEL } from "../../lib/domain";
import { num, rp } from "../../lib/format";
import { ORDER_STATUS } from "../../lib/status";
import { useGuard } from "../../state/guard";
import { useSession } from "../../state/session";
import { useStore } from "../../state/store";
import { Button, ButtonLink } from "../../ui/Button";
import { Chip, StatusChip } from "../../ui/Chip";
import { Dialog } from "../../ui/Dialog";
import { Field, Input, Textarea } from "../../ui/Field";
import { Card, Empty, KeyValues, Meter } from "../../ui/kit";
import { useToast } from "../../ui/Toast";
import { CreditBar } from "../../components/CreditBar";
import { type DetailAction, DetailHeader, LinesTable, Section, TotalsBox } from "../../components/Detail";
import { DocFlow } from "../../components/DocFlow";
import { ListScreen, type StatusFilter } from "../../components/ListScreen";
import { SALESPEOPLE } from "../../db/catalog";

const FILTERS: StatusFilter<SalesOrder>[] = [
	{ key: "all", label: "All", test: () => true },
	{ key: "approval", label: "Needs approval", test: (o) => o.status === "pending_approval" || o.status === "credit_hold" },
	{ key: "fulfil", label: "To fulfil", test: (o) => o.status === "confirmed" || o.status === "in_fulfilment" },
	{ key: "backorder", label: "Backorders", test: (o) => (o.status === "confirmed" || o.status === "in_fulfilment") && o.lines.some((l) => backorder(l) > 0) },
	{ key: "delivered", label: "To invoice", test: (o) => o.status === "delivered" },
	{ key: "invoiced", label: "Invoiced", test: (o) => o.status === "invoiced" },
	{ key: "cancelled", label: "Cancelled", test: (o) => o.status === "cancelled" },
];

export function OrdersPage() {
	const { id } = useParams();
	const store = useStore();
	const { visible } = useSession();
	const { guard } = useGuard();
	const navigate = useNavigate();
	const orders = useMemo(() => visible(store.orders), [store.orders, visible]);
	const order = id ? store.orderById.get(id) : undefined;
	const name = (customerId: string) => store.customerById.get(customerId)?.name ?? customerId;
	const total = (o: SalesOrder) => totals(o.lines, o.headerDiscountPct).total;

	return (
		<ListScreen
			title="Sales orders"
			description="Every order from confirmation to invoice, with credit checks, approvals and stock reservations."
			actions={
				<Button variant="primary" icon={<Plus className="size-4" aria-hidden />} onClick={() => guard("order", () => navigate("/orders/new"))}>
					New order
				</Button>
			}
			items={orders}
			getId={(o) => o.id}
			hrefFor={(o) => `/orders/${o.id}`}
			basePath="/orders"
			filters={FILTERS}
			searchText={(o) => `${o.number} ${name(o.customerId)} ${o.poNumber}`}
			searchLabel="Search order, customer or PO"
			emptyIcon={<ClipboardList className="size-5" aria-hidden />}
			selectedId={id}
			detail={id ? order ? <OrderDetail order={order} /> : <Missing id={id} /> : undefined}
			columns={[
				{ key: "number", header: "Order", cell: (o) => o.number },
				{ key: "customer", header: "Customer", cell: (o) => <span className="block max-w-[260px] truncate">{name(o.customerId)}</span> },
				{ key: "date", header: "Date", cell: (o) => fmtDate(o.date) },
				{ key: "sales", header: "Salesperson", hideBelow: "xl", cell: (o) => SALESPEOPLE.find((s) => s.id === o.salespersonId)?.name ?? "" },
				{ key: "wh", header: "DC", hideBelow: "lg", cell: (o) => (o.warehouseId === "CKR" ? "Cikarang" : "Sidoarjo") },
				{ key: "status", header: "Status", cell: (o) => <OrderChips order={o} /> },
				{ key: "total", header: "Total", align: "right", cell: (o) => rp(total(o)) },
			]}
			card={(o) => (
				<div>
					<div className="flex items-center justify-between gap-2">
						<span className="num font-semibold text-ink-900">{o.number}</span>
						<OrderChips order={o} />
					</div>
					<p className="mt-1 truncate text-ink-800">{name(o.customerId)}</p>
					<p className="num mt-0.5 flex justify-between text-sm text-ink-600">
						<span>{fmtDate(o.date)}</span>
						<span className="font-medium text-ink-900">{rp(total(o))}</span>
					</p>
				</div>
			)}
		/>
	);
}

function OrderChips({ order }: { order: SalesOrder }) {
	const short = (order.status === "confirmed" || order.status === "in_fulfilment") && order.lines.some((l) => backorder(l) > 0);
	return (
		<span className="inline-flex items-center gap-1.5">
			<StatusChip status={ORDER_STATUS[order.status]} />
			{short && <Chip tone="hold">Backorder</Chip>}
		</span>
	);
}

function Missing({ id }: { id: string }) {
	return (
		<Card>
			<Empty icon={<ClipboardList className="size-5" aria-hidden />} title={`Order ${id} is not available`} body="It may belong to another salesperson, or the demo data was reset." action={<ButtonLink to="/orders">Back to orders</ButtonLink>} />
		</Card>
	);
}

function OrderDetail({ order }: { order: SalesOrder }) {
	const store = useStore();
	const { guard, allowed } = useGuard();
	const { user, actor } = useSession();
	const toast = useToast();
	const navigate = useNavigate();
	const [dialog, setDialog] = useState<null | "deliver" | "invoice" | "cancel" | { approval: Approval }>(null);
	const customer = store.customerById.get(order.customerId);
	const credit = store.credit.get(order.customerId);
	const deliveries = store.deliveriesByOrder.get(order.id) ?? [];
	const invoices = store.invoicesByOrder.get(order.id) ?? [];
	const t = totals(order.lines, order.headerDiscountPct);
	const pickable = pickableQty(order, deliveries);
	const canPick = (order.status === "confirmed" || order.status === "in_fulfilment") && [...pickable.values()].some((q) => q > 0);
	const shortLines = order.lines.filter((l) => backorder(l) > 0);
	const open = order.status === "confirmed" || order.status === "in_fulfilment";
	const toInvoice = deliveries.filter((d) => d.status === "delivered" && !d.invoiceId);
	const openInvoice = invoices.find((i) => outstanding(i) > 0);
	const pending = order.approvals.filter((a) => a.status === "pending");
	const salesperson = SALESPEOPLE.find((s) => s.id === order.salespersonId);
	const warehouse = WAREHOUSES.find((w) => w.id === order.warehouseId);

	const actions: DetailAction[] = [];
	for (const approval of pending) {
		actions.push({
			key: `approve-${approval.id}`,
			label: approval.kind === "credit" ? "Review credit hold" : "Review discount",
			icon: <ShieldCheck className="size-4" aria-hidden />,
			primary: true,
			variant: "hold",
			onClick: () => guard(approval.kind === "credit" ? "approveCredit" : "approveDiscount", () => setDialog({ approval })),
		});
	}
	if (toInvoice.length) actions.push({ key: "invoice", label: "Post invoice", icon: <Receipt className="size-4" aria-hidden />, primary: !actions.length, onClick: () => guard("invoice", () => setDialog("invoice")) });
	if (canPick) actions.push({ key: "deliver", label: "Create delivery", icon: <Truck className="size-4" aria-hidden />, primary: !actions.length, onClick: () => guard("fulfil", () => setDialog("deliver")) });
	if (openInvoice) actions.push({ key: "pay", label: "Record payment", icon: <Wallet className="size-4" aria-hidden />, primary: !actions.length, onClick: () => guard("payment", () => navigate(`/payments/new?customer=${order.customerId}&invoice=${openInvoice.id}`)) });
	if (open && shortLines.length)
		actions.push({
			key: "recheck",
			label: "Re-check stock",
			icon: <RefreshCw className="size-4" aria-hidden />,
			onClick: () =>
				guard("fulfil", () => {
					void toast.run(() => recheckAvailability(order.id), (short) => (short ? `${short} line${short === 1 ? "" : "s"} still short` : "All lines are now reserved"));
				}),
		});
	if (open && shortLines.length && deliveries.length)
		actions.push({
			key: "close",
			label: "Cancel backorder",
			icon: <PackageX className="size-4" aria-hidden />,
			variant: "danger",
			onClick: () => guard("order", () => void toast.run(() => cancelBackorder(order.id), "Backorder cancelled", "The order now closes on what was supplied.")),
		});
	if (!deliveries.length && order.status !== "cancelled") actions.push({ key: "cancel", label: "Cancel order", icon: <Ban className="size-4" aria-hidden />, variant: "danger", onClick: () => guard("order", () => setDialog("cancel")) });
	if (!actions.some((a) => a.primary) && actions[0]) actions[0].primary = true;

	const events = useMemo(() => {
		const list: { at: string; text: string; tone: "ok" | "hold" | "info" | "bad" }[] = [];
		if (order.quotationId) list.push({ at: `${order.date}T08:00`, text: `Converted from ${order.quotationId}`, tone: "info" });
		list.push({ at: order.creditCheck.at, text: order.creditCheck.result === "hold" ? "Credit check failed: order held" : order.creditCheck.result === "skipped" ? "Cash on delivery: credit check not required" : "Credit check passed", tone: order.creditCheck.result === "hold" ? "hold" : "ok" });
		for (const a of order.approvals) {
			list.push({ at: a.requestedAt, text: `${a.kind === "credit" ? "Credit release" : "Discount approval"} requested: ${a.reason}`, tone: "hold" });
			if (a.decidedAt) list.push({ at: a.decidedAt, text: `${a.status === "approved" ? "Approved" : "Rejected"} by ${a.decidedBy}${a.note ? `: ${a.note}` : ""}`, tone: a.status === "approved" ? "ok" : "bad" });
		}
		for (const d of deliveries) {
			if (d.pickedAt) list.push({ at: d.pickedAt, text: `${d.number} pick list released at ${d.warehouseId === "CKR" ? "Cikarang" : "Sidoarjo"} DC`, tone: "info" });
			if (d.shippedAt) list.push({ at: d.shippedAt, text: `${d.number} dispatched with ${d.driver}, ${d.vehicle}`, tone: "info" });
			if (d.deliveredAt) list.push({ at: d.deliveredAt, text: `${d.number} delivered, received by ${d.pod?.receivedBy ?? "the customer"}`, tone: "ok" });
		}
		for (const i of invoices) {
			list.push({ at: `${i.date}T16:00`, text: `${i.number} posted for ${rp(i.total)}, due ${fmtDate(i.dueDate)}`, tone: "info" });
			for (const p of store.paymentsByInvoice.get(i.id) ?? []) list.push({ at: `${p.payment.date}T12:00`, text: `${p.payment.number}: ${rp(p.amount)} received by ${p.payment.method.toLowerCase()} (${p.payment.bank})`, tone: "ok" });
		}
		if (order.status === "cancelled") list.push({ at: order.updatedAt, text: order.cancelReason ?? "Cancelled", tone: "bad" });
		return list.sort((a, b) => b.at.localeCompare(a.at));
	}, [order, deliveries, invoices, store.paymentsByInvoice]);

	const held = order.status === "credit_hold" || order.status === "pending_approval";

	return (
		<div className="space-y-5">
			<DetailHeader
				backTo="/orders"
				backLabel="All orders"
				kind="Sales order"
				number={order.number}
				status={<OrderChips order={order} />}
				meta={
					<span>
						{customer ? (
							<Link to={`/customers/${customer.id}`} className="font-medium text-ink-900 hover:text-primary-800 hover:underline">
								{customer.name}
							</Link>
						) : null}
						<span className="num"> · {fmtDate(order.date)} · {rp(t.total)}</span>
					</span>
				}
				actions={actions}
			/>

			{held && (
				<Card className="overflow-hidden ring-hold-200">
					<div className="flex items-start gap-3 border-b border-hold-100 bg-hold-50 px-4 py-3 md:px-5">
						<ShieldAlert className="mt-0.5 size-5 shrink-0 text-hold-700" aria-hidden />
						<div className="min-w-0 flex-1">
							<h2 className="font-semibold text-hold-800">{order.status === "credit_hold" ? "On credit hold: release needed before picking" : "Discount above the limit: manager approval needed"}</h2>
							<p className="text-sm text-hold-800">Stock is not reserved and nothing ships until every approval below is decided.</p>
						</div>
					</div>
					<div className="space-y-5 p-4 md:p-5">
						{order.creditCheck.result !== "skipped" && (
							<div>
								<p className="mb-1 text-sm font-medium text-ink-800">
									Credit check at {fmtStamp(order.creditCheck.at)}
								</p>
								<CreditBar receivables={order.creditCheck.receivables} openOrders={order.creditCheck.openOrders} orderTotal={order.creditCheck.orderTotal} limit={order.creditCheck.limit} />
							</div>
						)}
						<ul className="space-y-2">
							{order.approvals.map((approval) => (
								<li key={approval.id} className="flex flex-col gap-3 rounded-lg bg-white p-3 ring-1 ring-ink-200 md:flex-row md:items-center">
									<div className="min-w-0 flex-1">
										<p className="font-medium text-ink-900">
											{approval.kind === "credit" ? "Credit release" : "Discount approval"}
											<span className="ml-2 align-middle">
												<Chip tone={approval.status === "pending" ? "hold" : approval.status === "approved" ? "done" : "bad"}>{approval.status === "pending" ? "Waiting" : approval.status === "approved" ? "Approved" : "Rejected"}</Chip>
											</span>
										</p>
										<p className="text-sm text-ink-600">
											{approval.reason}. Requested {fmtStamp(approval.requestedAt)}. Approvers: {approval.kind === "credit" ? "Sales Director or Finance" : "Sales Director"}.
										</p>
									</div>
									{approval.status === "pending" && (
										<Button variant="hold" icon={<ShieldCheck className="size-4" aria-hidden />} onClick={() => guard(approval.kind === "credit" ? "approveCredit" : "approveDiscount", () => setDialog({ approval }))}>
											Review
										</Button>
									)}
								</li>
							))}
						</ul>
					</div>
				</Card>
			)}

			<DocFlow orderId={order.id} activeId={order.id} />

			<Section
				title="Lines and fulfilment"
				padded={false}
				action={
					shortLines.length > 0 && open ? (
						<Chip tone="hold">
							{shortLines.length} line{shortLines.length === 1 ? "" : "s"} on backorder
						</Chip>
					) : undefined
				}
			>
				<LinesTable
					lines={order.lines}
					extras={[
						{
							header: "Fulfilment",
							cell: (line) => {
								const full = order.lines.find((l) => l.id === line.id);
								return full ? <FulfilmentCell line={full} open={open} /> : null;
							},
						},
					]}
				/>
				<div className="flex justify-end border-t border-ink-100 p-4 md:p-5">
					<TotalsBox totals={t} headerDiscountPct={order.headerDiscountPct} className="w-full max-w-sm" />
				</div>
			</Section>

			{(open || held) && <AvailabilityCard order={order} />}

			<div className="grid gap-5 lg:grid-cols-2">
				<Section title="Order details">
					<KeyValues
						items={[
							{ label: "Customer PO", value: order.poNumber || "Not given" },
							{ label: "Requested delivery", value: fmtDate(order.requestedDate) },
							{ label: "Ships from", value: warehouse?.name ?? order.warehouseId },
							{ label: "Payment terms", value: customer ? TERMS_LABEL[customer.terms] : "" },
							{ label: "Salesperson", value: salesperson?.name ?? "" },
							{ label: "Territory", value: TERRITORIES.find((t2) => t2.id === salesperson?.territoryId)?.name ?? "" },
						]}
					/>
					{order.notes && <p className="mt-4 rounded-lg bg-ink-50 p-3 text-ink-700">{order.notes}</p>}
				</Section>
				<Section title="Customer credit">
					{customer && credit ? (
						customer.terms === "COD" ? (
							<p className="text-ink-700">Cash on delivery: payment is collected on delivery, so there is no credit line to check.</p>
						) : (
							<div className="num space-y-3">
								<div className="flex items-baseline justify-between">
									<span className="text-ink-600">Exposure now</span>
									<span className="text-lg font-semibold">{rp(credit.exposure)}</span>
								</div>
								<Meter value={credit.usage} tone="auto" label="Credit used" />
								<div className="grid grid-cols-2 gap-3 text-sm">
									<p>
										<span className="block text-ink-600">Limit</span>
										<span className="font-medium">{rp(credit.limit)}</span>
									</p>
									<p>
										<span className="block text-ink-600">{credit.available >= 0 ? "Available" : "Over limit"}</span>
										<span className={clsx("font-medium", credit.available < 0 && "text-bad-700")}>{rp(Math.abs(credit.available))}</span>
									</p>
									<p>
										<span className="block text-ink-600">Receivables</span>
										<span className="font-medium">{rp(credit.receivables)}</span>
									</p>
									<p>
										<span className="block text-ink-600">Overdue</span>
										<span className={clsx("font-medium", credit.overdue > 0 && "text-bad-700")}>{rp(credit.overdue)}</span>
									</p>
								</div>
							</div>
						)
					) : null}
				</Section>
			</div>

			<Section title="Activity">
				<ol className="relative space-y-4 border-l border-ink-200 pl-5">
					{events.map((event, index) => (
						<li key={`${event.at}-${index}`} className="relative">
							<span className={clsx("absolute -left-[26px] top-1.5 size-2.5 rounded-full ring-4 ring-white", { ok: "bg-ok-600", hold: "bg-hold-500", info: "bg-primary-600", bad: "bg-bad-600" }[event.tone])} aria-hidden />
							<p className="text-ink-900">{event.text}</p>
							<p className="num text-sm text-ink-600">{fmtStamp(event.at)}</p>
						</li>
					))}
				</ol>
			</Section>

			{dialog && typeof dialog === "object" && <ApprovalDialog order={order} approval={dialog.approval} onClose={() => setDialog(null)} actorName={user.name} />}
			{dialog === "deliver" && <DeliveryDialog order={order} pickable={pickable} onClose={() => setDialog(null)} />}
			{dialog === "invoice" && (
				<Dialog
					open
					onClose={() => setDialog(null)}
					title="Post invoice"
					description={`From ${toInvoice.map((d) => d.number).join(", ")}, delivered and signed for.`}
					size="sm"
					footer={
						<>
							<Button variant="ghost" onClick={() => setDialog(null)}>
								Not now
							</Button>
							<Button
								variant="primary"
								icon={<Receipt className="size-4" aria-hidden />}
								onClick={async () => {
									const id = await toast.run(() => postInvoice(order.id, actor()), (n) => `${n} posted`, "Receivables, credit usage and targets are updated.");
									setDialog(null);
									if (id) navigate(`/invoices/${id}`);
								}}
								disabled={!allowed("invoice")}
							>
								Post invoice
							</Button>
						</>
					}
				>
					<InvoicePreview order={order} deliveryIds={toInvoice.map((d) => d.id)} />
				</Dialog>
			)}
			{dialog === "cancel" && <CancelDialog order={order} onClose={() => setDialog(null)} />}
		</div>
	);
}

function InvoicePreview({ order, deliveryIds }: { order: SalesOrder; deliveryIds: string[] }) {
	const store = useStore();
	const customer = store.customerById.get(order.customerId);
	const deliveries = deliveryIds.map((id) => store.deliveryById.get(id)).filter((d) => d !== undefined);
	const amounts = invoiceAmounts(order, deliveries, store.productById);
	return (
		<dl className="num space-y-1.5">
			<div className="flex justify-between">
				<dt className="text-ink-600">Lines</dt>
				<dd>{amounts.lines.length}</dd>
			</div>
			<div className="flex justify-between">
				<dt className="text-ink-600">Tax base (DPP)</dt>
				<dd>{rp(amounts.dpp)}</dd>
			</div>
			<div className="flex justify-between">
				<dt className="text-ink-600">PPN 11%</dt>
				<dd>{rp(amounts.ppn)}</dd>
			</div>
			<div className="flex justify-between border-t border-ink-200 pt-2 font-semibold">
				<dt>Invoice total</dt>
				<dd>{rp(amounts.total)}</dd>
			</div>
			<p className="pt-2 text-sm text-ink-600">Terms {customer ? TERMS_LABEL[customer.terms] : ""}. A tax invoice number from the sample TX-DEMO series is assigned on posting.</p>
		</dl>
	);
}

function ApprovalDialog({ order, approval, onClose, actorName }: { order: SalesOrder; approval: Approval; onClose: () => void; actorName: string }) {
	const toast = useToast();
	const { actor } = useSession();
	const [note, setNote] = useState("");
	const [busy, setBusy] = useState(false);
	const decide = async (approve: boolean) => {
		setBusy(true);
		await toast.run(
			() => decideApproval(order.id, approval.id, approve, note, actor()),
			(o) => (approve ? (o.status === "confirmed" ? `${o.number} released and confirmed` : `${approval.kind === "credit" ? "Credit" : "Discount"} approved`) : `${o.number} rejected and cancelled`),
			(o) => (o.status === "confirmed" ? "Stock is reserved and the warehouse can pick." : approve ? "Another approval is still open." : "The salesperson sees the reason on the order."),
		);
		setBusy(false);
		onClose();
	};
	return (
		<Dialog
			open
			onClose={onClose}
			title={approval.kind === "credit" ? `Release credit hold on ${order.number}` : `Approve discount on ${order.number}`}
			description={approval.reason}
			footer={
				<>
					<Button variant="danger" icon={<XCircle className="size-4" aria-hidden />} onClick={() => decide(false)} loading={busy}>
						Reject order
					</Button>
					<Button variant="success" icon={<CircleCheck className="size-4" aria-hidden />} onClick={() => decide(true)} loading={busy}>
						Approve as {actorName.split(" ")[0]}
					</Button>
				</>
			}
		>
			<div className="space-y-4">
				{approval.kind === "credit" ? (
					<CreditBar receivables={order.creditCheck.receivables} openOrders={order.creditCheck.openOrders} orderTotal={order.creditCheck.orderTotal} limit={order.creditCheck.limit} />
				) : (
					<ul className="space-y-1.5 text-ink-700">
						{order.lines
							.filter((l) => l.discountPct > 0 || order.headerDiscountPct > 0)
							.map((l) => (
								<DiscountRow key={l.id} productId={l.productId} pct={l.discountPct} header={order.headerDiscountPct} />
							))}
					</ul>
				)}
				<Field label="Decision note" hint="Shown on the order and in its activity log">
					{(props) => <Textarea {...props} value={note} onChange={(e) => setNote(e.target.value)} placeholder={approval.kind === "credit" ? "For example: customer transferred Rp 150 jt this morning, proof received" : "For example: year-end program agreed with the principal"} />}
				</Field>
			</div>
		</Dialog>
	);
}

function DiscountRow({ productId, pct, header }: { productId: string; pct: number; header: number }) {
	const { productById } = useStore();
	return (
		<li className="flex justify-between gap-3">
			<span className="min-w-0 truncate">{productById.get(productId)?.name}</span>
			<span className={clsx("num shrink-0 font-medium", pct > 10 && "text-hold-700")}>
				{pct}%{header ? ` + ${header}% order` : ""}
			</span>
		</li>
	);
}

function DeliveryDialog({ order, pickable, onClose }: { order: SalesOrder; pickable: Map<string, number>; onClose: () => void }) {
	const store = useStore();
	const toast = useToast();
	const navigate = useNavigate();
	const lines = order.lines.filter((l) => (pickable.get(l.id) ?? 0) > 0);
	const [qty, setQty] = useState<Record<string, number>>(() => Object.fromEntries(lines.map((l) => [l.id, pickable.get(l.id) ?? 0])));
	const [busy, setBusy] = useState(false);
	const cartons = lines.reduce((sum, l) => sum + (l.uom === "ctn" ? (qty[l.id] ?? 0) : 0), 0);
	const partial = order.lines.some((l) => l.qty - l.shipped > (qty[l.id] ?? 0));
	return (
		<Dialog
			open
			onClose={onClose}
			size="lg"
			title={`Create delivery for ${order.number}`}
			description={`Picks from ${order.warehouseId === "CKR" ? "Cikarang DC" : "Sidoarjo DC"} using first-expiry-first-out lots. Only reserved quantities can be picked.`}
			footer={
				<>
					<span className="num mr-auto text-sm text-ink-600">
						{num(cartons)} cartons{partial ? ", partial delivery: the rest stays on the order" : ""}
					</span>
					<Button variant="ghost" onClick={onClose}>
						Cancel
					</Button>
					<Button
						variant="primary"
						loading={busy}
						icon={<PackageCheck className="size-4" aria-hidden />}
						onClick={async () => {
							setBusy(true);
							const id = await toast.run(() => createDelivery(order.id, Object.entries(qty).map(([lineId, q]) => ({ lineId, qty: q }))), (n) => `${n} released to the warehouse`, "Pick list is ready to print.");
							setBusy(false);
							if (id) {
								onClose();
								navigate(`/deliveries/${id}`);
							}
						}}
					>
						Release pick list
					</Button>
				</>
			}
		>
			<ul className="divide-y divide-ink-100">
				{lines.map((line) => {
					const product = store.productById.get(line.productId);
					const max = pickable.get(line.id) ?? 0;
					return (
						<li key={line.id} className="flex flex-col gap-2 py-3 md:flex-row md:items-center">
							<div className="min-w-0 flex-1">
								<p className="font-medium text-ink-900">{product?.name}</p>
								<p className="num text-sm text-ink-600">
									Ordered {num(line.qty)} {line.uom}, shipped {num(line.shipped)}, reserved and free {num(max)}
									{backorder(line) > 0 && <span className="font-medium text-hold-700"> · {num(backorder(line))} on backorder</span>}
								</p>
							</div>
							<Field label={<span className="sr-only">Quantity to pick for {product?.name}</span>} className="md:w-36">
								{(props) => (
									<div className="flex items-center gap-2">
										<Input {...props} type="number" min={0} max={max} value={qty[line.id] ?? 0} onChange={(e) => setQty((q) => ({ ...q, [line.id]: Math.max(0, Math.min(max, Number(e.target.value) || 0)) }))} className="num text-right" />
										<span className="w-8 text-sm text-ink-600">{line.uom}</span>
									</div>
								)}
							</Field>
						</li>
					);
				})}
			</ul>
		</Dialog>
	);
}

function CancelDialog({ order, onClose }: { order: SalesOrder; onClose: () => void }) {
	const toast = useToast();
	const [reason, setReason] = useState("");
	const [error, setError] = useState<string>();
	return (
		<Dialog
			open
			onClose={onClose}
			size="sm"
			title={`Cancel ${order.number}?`}
			description="Reserved stock goes back to available and the order leaves the customer's credit exposure."
			footer={
				<>
					<Button variant="ghost" onClick={onClose}>
						Keep order
					</Button>
					<Button
						variant="danger"
						icon={<Ban className="size-4" aria-hidden />}
						onClick={async () => {
							if (reason.trim().length < 4) {
								setError("Give a short reason so the salesperson knows why");
								return;
							}
							await toast.run(() => cancelOrder(order.id, reason), `${order.number} cancelled`);
							onClose();
						}}
					>
						Cancel order
					</Button>
				</>
			}
		>
			<Field label="Reason" error={error}>
				{(props) => <Input {...props} value={reason} onChange={(e) => { setReason(e.target.value); setError(undefined); }} placeholder="Customer asked to cancel" />}
			</Field>
		</Dialog>
	);
}

function AvailabilityCard({ order }: { order: SalesOrder }) {
	const store = useStore();
	const other = order.warehouseId === "CKR" ? "SDA" : "CKR";
	const rows = order.lines
		.map((line) => {
			const product = store.productById.get(line.productId);
			const factor = uomFactor(product, line.uom);
			const here = store.stockById.get(`${line.productId}@${order.warehouseId}`);
			const there = store.stockById.get(`${line.productId}@${other}`);
			return {
				line,
				product,
				needPcs: Math.max(0, line.qty - line.shipped) * factor,
				herePcs: here ? here.onHand - here.reserved : 0,
				therePcs: there ? there.onHand - there.reserved : 0,
				short: backorder(line) > 0,
			};
		})
		.filter((r) => r.needPcs > 0);
	if (!rows.length) return null;
	const caseQty = (r: (typeof rows)[number]) => r.product?.caseQty ?? 1;
	return (
		<Section title="Stock availability by warehouse" padded={false} action={<Link to="/inventory/reorder" className="text-sm font-medium text-primary-700 hover:underline">Reorder suggestions</Link>}>
			<div className="overflow-x-auto">
				<table className="num w-full min-w-[560px] border-separate border-spacing-0 text-left">
					<thead>
						<tr>
							<th scope="col" className="border-b border-ink-200 bg-ink-50 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-ink-600 md:px-5">Item</th>
							<th scope="col" className="border-b border-ink-200 bg-ink-50 px-3 py-2 text-right text-xs font-semibold uppercase tracking-wide text-ink-600">Still to ship</th>
							<th scope="col" className="border-b border-ink-200 bg-ink-50 px-3 py-2 text-right text-xs font-semibold uppercase tracking-wide text-ink-600">{order.warehouseId === "CKR" ? "Cikarang" : "Sidoarjo"} free</th>
							<th scope="col" className="border-b border-ink-200 bg-ink-50 px-4 py-2 text-right text-xs font-semibold uppercase tracking-wide text-ink-600 md:px-5">{other === "CKR" ? "Cikarang" : "Sidoarjo"} free</th>
						</tr>
					</thead>
					<tbody>
						{rows.map((r) => (
							<tr key={r.line.id} className={clsx(r.short && "bg-hold-50/60")}>
								<td className="border-b border-ink-100 px-4 py-2 md:px-5">
									<span className="font-medium text-ink-900">{r.product?.name}</span>
									{r.short && <span className="ml-2 text-sm font-medium text-hold-700">short</span>}
								</td>
								<td className="border-b border-ink-100 px-3 py-2 text-right">{casesAndPieces(r.needPcs, caseQty(r))}</td>
								<td className={clsx("border-b border-ink-100 px-3 py-2 text-right", r.short && "font-semibold text-hold-700")}>{casesAndPieces(Math.max(0, r.herePcs), caseQty(r))}</td>
								<td className="border-b border-ink-100 px-4 py-2 text-right md:px-5">
									{casesAndPieces(Math.max(0, r.therePcs), caseQty(r))}
									{r.short && r.therePcs >= r.needPcs && (
										<Link to="/inventory/transfers" className="ml-2 text-sm font-medium text-primary-700 hover:underline">
											Transfer
										</Link>
									)}
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</Section>
	);
}

/** Shipped, reserved and short quantities of one line as a stacked bar, with invoiced below. */
function FulfilmentCell({ line, open }: { line: OrderLine; open: boolean }) {
	const short = open ? backorder(line) : 0;
	const width = (value: number) => `${line.qty ? (value / line.qty) * 100 : 0}%`;
	return (
		<span className="ml-auto block w-36 text-left">
			<span className="flex h-1.5 overflow-hidden rounded-full bg-ink-100" aria-hidden>
				<span className="h-full bg-ok-600" style={{ width: width(Math.min(line.shipped, line.qty)) }} />
				<span className="h-full bg-primary-500" style={{ width: width(open ? line.reserved : 0) }} />
				<span className="h-full bg-hold-400" style={{ width: width(short) }} />
			</span>
			<span className="mt-1 flex justify-between gap-2 text-xs">
				<span className="text-ink-700">
					{num(line.shipped)} shipped{open && line.reserved ? `, ${num(line.reserved)} res.` : ""}
				</span>
				{short > 0 ? <span className="font-semibold text-hold-700">{num(short)} short</span> : <span className="text-ink-600">{num(line.invoiced)} inv.</span>}
			</span>
		</span>
	);
}
