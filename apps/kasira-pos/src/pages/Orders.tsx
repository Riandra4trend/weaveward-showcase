import { useLiveQuery } from "dexie-react-hooks";
import { Bike, ChevronRight, Filter, Printer, ReceiptText, RotateCcw, ShoppingBag, UtensilsCrossed } from "lucide-react";
import { useMemo, useState } from "react";
import { PrintReceipt, Receipt } from "../components/Receipt";
import { refundOrder } from "../db/actions";
import { useCatalog } from "../db/hooks";
import { type Customer, db, type Order, ORDER_TYPE_LABEL, type OrderType, type OutletId, PAYMENT_LABEL, type PaymentMethod } from "../db/schema";
import { Page } from "../layout/AppShell";
import { addDays, businessDay, fmtDate, fmtDateTime, fmtTime, num, rp } from "../lib/format";
import { orderNet, refundedAmount } from "../lib/metrics";
import { modifierSummary } from "../lib/pricing";
import { useSession } from "../state/session";
import { Dialog, useToast } from "../ui/overlay";
import { Badge, Button, Card, clsx, EmptyState, Field, PageHeader, SearchInput, Segmented, Select, Skeleton, Switch, Textarea } from "../ui/primitives";

type Range = "1" | "7" | "30" | "60";
type Status = "all" | Order["status"];
const PAGE = 40;
const TYPE_ICON: Record<OrderType, typeof Bike> = { "dine-in": UtensilsCrossed, takeaway: ShoppingBag, delivery: Bike };
const REASONS = ["Wrong order made", "Customer changed mind", "Quality complaint", "Duplicate charge", "Item unavailable after payment"];

function StatusBadge({ status }: { status: Order["status"] }) {
	if (status === "refunded") return <Badge tone="danger">Refunded</Badge>;
	if (status === "partially-refunded") return <Badge tone="warn">Part refunded</Badge>;
	return (
		<Badge tone="brand" dot>
			Paid
		</Badge>
	);
}

function paymentLabel(order: Order): string {
	return order.payments.map((payment) => `${PAYMENT_LABEL[payment.method]}${payment.provider && payment.method === "ewallet" ? ` ${payment.provider}` : ""}`).join(" + ");
}

export default function Orders() {
	const catalog = useCatalog();
	const [range, setRange] = useState<Range>("7");
	const [outlet, setOutlet] = useState<"all" | OutletId>("all");
	const [status, setStatus] = useState<Status>("all");
	const [method, setMethod] = useState<"all" | PaymentMethod>("all");
	const [type, setType] = useState<"all" | OrderType>("all");
	const [query, setQuery] = useState("");
	const [limit, setLimit] = useState(PAGE);
	const [selected, setSelected] = useState<string>();
	const [filtersOpen, setFiltersOpen] = useState(false);
	const from = addDays(businessDay(), -(Number(range) - 1));

	const orders = useLiveQuery(async () => (await db.orders.where("at").aboveOrEqual(from).reverse().sortBy("at")), [from]);
	const customers = useLiveQuery(async () => new Map((await db.customers.toArray()).map((customer) => [customer.id, customer])), []);

	const filtered = useMemo(() => {
		if (!orders) return undefined;
		const term = query.trim().toLowerCase();
		return orders.filter((order) => {
			if (outlet !== "all" && order.outletId !== outlet) return false;
			if (status !== "all" && order.status !== status) return false;
			if (method !== "all" && !order.payments.some((payment) => payment.method === method)) return false;
			if (type !== "all" && order.type !== type) return false;
			if (term) {
				const customer = order.customerId ? customers?.get(order.customerId) : undefined;
				return order.no.toLowerCase().includes(term) || (customer?.name.toLowerCase().includes(term) ?? false) || order.lines.some((line) => line.name.toLowerCase().includes(term));
			}
			return true;
		});
	}, [customers, method, orders, outlet, query, status, type]);

	const summary = useMemo(() => {
		const list = filtered ?? [];
		return {
			count: list.length,
			net: list.reduce((sum, order) => sum + orderNet(order), 0),
			total: list.reduce((sum, order) => sum + order.total - refundedAmount(order), 0),
			refunds: list.reduce((sum, order) => sum + refundedAmount(order), 0),
		};
	}, [filtered]);

	const activeFilters = [outlet !== "all", status !== "all", method !== "all", type !== "all"].filter(Boolean).length;
	const selectedOrder = selected ? orders?.find((order) => order.id === selected) : undefined;

	const filterControls = (
		<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
			<Field label="Outlet" htmlFor="f-outlet">
				<Select id="f-outlet" value={outlet} onChange={(event) => setOutlet(event.target.value as typeof outlet)}>
					<option value="all">All outlets</option>
					{catalog.outlets.map((entry) => (
						<option key={entry.id} value={entry.id}>
							{entry.shortName}
						</option>
					))}
				</Select>
			</Field>
			<Field label="Status" htmlFor="f-status">
				<Select id="f-status" value={status} onChange={(event) => setStatus(event.target.value as Status)}>
					<option value="all">Any status</option>
					<option value="paid">Paid</option>
					<option value="partially-refunded">Partly refunded</option>
					<option value="refunded">Refunded</option>
				</Select>
			</Field>
			<Field label="Payment" htmlFor="f-method">
				<Select id="f-method" value={method} onChange={(event) => setMethod(event.target.value as typeof method)}>
					<option value="all">Any method</option>
					{(Object.keys(PAYMENT_LABEL) as PaymentMethod[]).map((key) => (
						<option key={key} value={key}>
							{PAYMENT_LABEL[key]}
						</option>
					))}
				</Select>
			</Field>
			<Field label="Order type" htmlFor="f-type">
				<Select id="f-type" value={type} onChange={(event) => setType(event.target.value as typeof type)}>
					<option value="all">Any type</option>
					{(Object.keys(ORDER_TYPE_LABEL) as OrderType[]).map((key) => (
						<option key={key} value={key}>
							{ORDER_TYPE_LABEL[key]}
						</option>
					))}
				</Select>
			</Field>
		</div>
	);

	return (
		<Page>
			<PageHeader
				title="Orders"
				description="Every sale from both outlets. Open an order to reprint the receipt or refund it, fully or by item."
				actions={
					<Segmented<Range>
						label="Date range"
						value={range}
						onChange={(value) => {
							setRange(value);
							setLimit(PAGE);
						}}
						options={[
							{ value: "1", label: "Today" },
							{ value: "7", label: "7 days" },
							{ value: "30", label: "30 days" },
							{ value: "60", label: "60 days" },
						]}
					/>
				}
			/>

			<div className="mt-6 flex gap-2">
				<SearchInput value={query} onChange={setQuery} label="Search orders" placeholder="Order number, customer or item" className="min-w-0 flex-1" />
				<Button icon={Filter} onClick={() => setFiltersOpen(true)} className="lg:hidden" aria-label={`Filters${activeFilters ? `, ${activeFilters} active` : ""}`}>
					<span className="hidden sm:inline">Filters</span>
					{activeFilters > 0 && <span className="grid size-5 place-items-center rounded-full bg-brand-strong text-xs text-white">{activeFilters}</span>}
				</Button>
			</div>
			<div className="mt-4 hidden lg:block">{filterControls}</div>

			<dl className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
				{[
					["Orders", num(summary.count)],
					["Collected", rp(summary.total)],
					["Net sales", rp(summary.net)],
					["Refunded", rp(summary.refunds)],
				].map(([label, value]) => (
					<div key={label} className="rounded-card border border-line bg-white px-4 py-3 shadow-card">
						<dt className="text-[13px] font-medium text-ink-3">{label}</dt>
						<dd className="money mt-0.5 text-lg font-bold text-ink">{value}</dd>
					</div>
				))}
			</dl>

			<Card className="mt-4 overflow-hidden">
				<h2 className="sr-only">Order list</h2>
				{!filtered ? (
					<div className="space-y-3 p-5">
						{[0, 1, 2, 3, 4, 5].map((index) => (
							<Skeleton key={index} className="h-12" />
						))}
					</div>
				) : filtered.length === 0 ? (
					<EmptyState icon={ReceiptText} title="No orders match" action={<Button onClick={() => { setQuery(""); setOutlet("all"); setStatus("all"); setMethod("all"); setType("all"); }}>Reset filters</Button>}>
						Widen the date range or clear a filter.
					</EmptyState>
				) : (
					<>
						<div className="hidden overflow-x-auto md:block">
							<table className="w-full text-left text-sm">
								<thead className="border-b border-line bg-slate-50 text-[13px] text-ink-3">
									<tr>
										<th scope="col" className="px-5 py-3 font-semibold">Order</th>
										<th scope="col" className="px-3 py-3 font-semibold">Outlet</th>
										<th scope="col" className="hidden px-3 py-3 font-semibold xl:table-cell">Type</th>
										<th scope="col" className="px-3 py-3 font-semibold">Customer</th>
										<th scope="col" className="hidden px-3 py-3 font-semibold lg:table-cell">Payment</th>
										<th scope="col" className="px-3 py-3 text-right font-semibold">Total</th>
										<th scope="col" className="px-5 py-3 font-semibold">Status</th>
									</tr>
								</thead>
								<tbody className="divide-y divide-line">
									{filtered.slice(0, limit).map((order) => {
										const customer = order.customerId ? customers?.get(order.customerId) : undefined;
										const TypeIcon = TYPE_ICON[order.type];
										return (
											<tr key={order.id} className="group cursor-pointer transition-colors hover:bg-slate-50" onClick={() => setSelected(order.id)}>
												<td className="px-5 py-3">
													<button type="button" onClick={() => setSelected(order.id)} className="text-left font-semibold text-ink group-hover:text-brand-strong focus-visible:text-brand-strong">
														<span className="money block">{order.no}</span>
														<span className="money block text-[13px] font-normal text-ink-3">
															{fmtDate(order.at)}, {fmtTime(order.at)}
														</span>
													</button>
												</td>
												<td className="px-3 py-3 text-ink-2">{catalog.outletMap.get(order.outletId)?.shortName}</td>
												<td className="hidden px-3 py-3 text-ink-2 xl:table-cell">
													<span className="inline-flex items-center gap-1.5">
														<TypeIcon aria-hidden className="size-4 text-ink-4" />
														{ORDER_TYPE_LABEL[order.type]}
														{order.table ? `, T${order.table}` : order.deliveryPartner ? `, ${order.deliveryPartner}` : ""}
													</span>
												</td>
												<td className="max-w-48 truncate px-3 py-3 text-ink-2">{customer?.name ?? <span className="text-ink-4">Walk-in</span>}</td>
												<td className="hidden px-3 py-3 text-ink-2 lg:table-cell">{paymentLabel(order)}</td>
												<td className="money px-3 py-3 text-right font-semibold text-ink">{rp(order.total)}</td>
												<td className="px-5 py-3">
													<StatusBadge status={order.status} />
												</td>
											</tr>
										);
									})}
								</tbody>
							</table>
						</div>
						<ul className="divide-y divide-line md:hidden">
							{filtered.slice(0, limit).map((order) => {
								const customer = order.customerId ? customers?.get(order.customerId) : undefined;
								return (
									<li key={order.id}>
										<button type="button" onClick={() => setSelected(order.id)} className="flex w-full items-center gap-3 px-4 py-3.5 text-left active:bg-slate-50">
											<div className="min-w-0 flex-1">
												<div className="flex items-baseline justify-between gap-3">
													<span className="money font-semibold whitespace-nowrap text-ink">{order.no}</span>
													<span className="money text-base font-bold whitespace-nowrap text-ink">{rp(order.total)}</span>
												</div>
												<p className="mt-0.5 truncate text-sm text-ink-3">
													{fmtTime(order.at)}, {fmtDate(order.at)}. {customer?.name ?? "Walk-in"}
												</p>
												<div className="mt-1.5 flex items-center gap-2">
													<StatusBadge status={order.status} />
													<span className="truncate text-sm text-ink-3">{paymentLabel(order)}</span>
												</div>
											</div>
											<ChevronRight aria-hidden className="size-5 shrink-0 text-ink-4" />
										</button>
									</li>
								);
							})}
						</ul>
						{filtered.length > limit && (
							<div className="border-t border-line p-4 text-center">
								<Button onClick={() => setLimit((value) => value + PAGE * 2)}>
									Show more ({num(filtered.length - limit)} left)
								</Button>
							</div>
						)}
					</>
				)}
			</Card>

			<Dialog
				open={filtersOpen}
				onClose={() => setFiltersOpen(false)}
				title="Filter orders"
				variant="responsive"
				footer={
					<Button variant="primary" block onClick={() => setFiltersOpen(false)}>
						Show {num(filtered?.length ?? 0)} orders
					</Button>
				}
			>
				{filterControls}
			</Dialog>

			{selectedOrder && <OrderDrawer order={selectedOrder} customer={selectedOrder.customerId ? customers?.get(selectedOrder.customerId) : undefined} onClose={() => setSelected(undefined)} />}
		</Page>
	);
}

function OrderDrawer({ order, customer, onClose }: { order: Order; customer?: Customer; onClose: () => void }) {
	const catalog = useCatalog();
	const [receiptOpen, setReceiptOpen] = useState(false);
	const [refundOpen, setRefundOpen] = useState(false);
	const refundable = order.lines.some((line) => line.refundedQty < line.qty);
	const meta: [string, string][] = [
		["Date", fmtDateTime(order.at)],
		["Outlet", catalog.outletMap.get(order.outletId)?.shortName ?? ""],
		["Cashier", catalog.staffMap.get(order.staffId)?.name ?? ""],
		["Type", `${ORDER_TYPE_LABEL[order.type]}${order.table ? `, table ${order.table}` : ""}${order.deliveryPartner ? `, ${order.deliveryPartner}` : ""}`],
		["Customer", customer ? `${customer.name}, ${num(customer.points)} pts` : "Walk-in"],
		["Points", order.customerId ? `+${num(order.pointsEarned)} earned${order.pointsRedeemed ? `, ${num(order.pointsRedeemed)} redeemed` : ""}` : "None"],
	];

	return (
		<Dialog
			open
			onClose={onClose}
			title={order.no}
			description={`${fmtDateTime(order.at)}, ${catalog.outletMap.get(order.outletId)?.shortName ?? ""}`}
			variant="responsive-right"
			width="32rem"
			headerExtra={<StatusBadge status={order.status} />}
			footer={
				<div className="flex gap-2">
					<Button icon={Printer} className="flex-1" onClick={() => setReceiptOpen(true)}>
						Reprint
					</Button>
					<Button variant="danger" icon={RotateCcw} className="flex-1" disabled={!refundable} onClick={() => setRefundOpen(true)}>
						Refund
					</Button>
				</div>
			}
		>
			<dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
				{meta.map(([label, value]) => (
					<div key={label}>
						<dt className="text-[13px] text-ink-3">{label}</dt>
						<dd className="mt-0.5 font-medium text-ink">{value}</dd>
					</div>
				))}
			</dl>
			<h3 className="mt-6 text-sm font-semibold text-ink">Items</h3>
			<ul className="mt-2 divide-y divide-line rounded-xl border border-line">
				{order.lines.map((line) => (
					<li key={line.id} className="flex gap-3 px-3.5 py-3">
						<span className="money w-7 shrink-0 font-semibold text-ink-2">{line.qty}x</span>
						<div className="min-w-0 flex-1">
							<p className="font-medium text-ink">{line.name}</p>
							{modifierSummary(line.modifiers) && <p className="text-[13px] text-ink-3">{modifierSummary(line.modifiers)}</p>}
							{line.note && <p className="text-[13px] text-ink-3 italic">{line.note}</p>}
							{line.refundedQty > 0 && <Badge tone="danger" className="mt-1">{line.refundedQty} refunded</Badge>}
						</div>
						<div className="text-right">
							<p className="money font-semibold text-ink">{rp(line.net)}</p>
							{line.gross !== line.net && <p className="money text-[13px] text-ink-4 line-through">{rp(line.gross)}</p>}
						</div>
					</li>
				))}
			</ul>
			<dl className="mt-4 space-y-1.5 text-sm">
				<div className="flex justify-between text-ink-2">
					<dt>Subtotal</dt>
					<dd className="money">{rp(order.gross)}</dd>
				</div>
				{order.promos.map((promo) => (
					<div key={promo.id} className="flex justify-between text-brand-deep">
						<dt>{promo.name}</dt>
						<dd className="money">-{rp(promo.amount)}</dd>
					</div>
				))}
				{order.discountTotal - order.promos.reduce((sum, promo) => sum + promo.amount, 0) > 0 && (
					<div className="flex justify-between text-ink-2">
						<dt>Discounts and points</dt>
						<dd className="money">-{rp(order.discountTotal - order.promos.reduce((sum, promo) => sum + promo.amount, 0))}</dd>
					</div>
				)}
				{order.service > 0 && (
					<div className="flex justify-between text-ink-2">
						<dt>Service charge</dt>
						<dd className="money">{rp(order.service)}</dd>
					</div>
				)}
				<div className="flex justify-between text-ink-2">
					<dt>PPN</dt>
					<dd className="money">{rp(order.tax)}</dd>
				</div>
				<div className="flex justify-between border-t border-line pt-2 text-base font-bold text-ink">
					<dt>Total</dt>
					<dd className="money">{rp(order.total)}</dd>
				</div>
			</dl>
			<h3 className="mt-6 text-sm font-semibold text-ink">Payments</h3>
			<ul className="mt-2 space-y-2">
				{order.payments.map((payment, index) => (
					<li key={`${payment.method}-${index}`} className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm">
						<span>
							<span className="font-semibold text-ink">
								{PAYMENT_LABEL[payment.method]}
								{payment.provider ? ` ${payment.provider}` : ""}
							</span>
							{payment.ref && <span className="block text-[13px] text-ink-3">Ref {payment.ref}</span>}
							{(payment.change ?? 0) > 0 && (
								<span className="money block text-[13px] text-ink-3">
									Tendered {rp(payment.tendered ?? 0)}, change {rp(payment.change ?? 0)}
								</span>
							)}
						</span>
						<span className="money font-semibold text-ink">{rp(payment.amount)}</span>
					</li>
				))}
			</ul>
			{order.refunds.length > 0 && (
				<>
					<h3 className="mt-6 text-sm font-semibold text-ink">Refunds</h3>
					<ul className="mt-2 space-y-2">
						{order.refunds.map((refund) => (
							<li key={refund.id} className="rounded-xl border border-red-200 bg-danger-soft px-3.5 py-2.5 text-sm">
								<div className="flex justify-between font-semibold text-danger">
									<span>
										{fmtDateTime(refund.at)}, {PAYMENT_LABEL[refund.method]}
									</span>
									<span className="money">-{rp(refund.amount)}</span>
								</div>
								<p className="mt-0.5 text-ink-2">
									{refund.reason}. {refund.restock ? "Restocked." : "Not restocked."} {refund.approvedBy ? `Approved by ${catalog.staffMap.get(refund.approvedBy)?.name ?? ""}.` : ""}
								</p>
							</li>
						))}
					</ul>
				</>
			)}
			{receiptOpen && (
				<Dialog
					open
					onClose={() => setReceiptOpen(false)}
					title="Reprint receipt"
					description="80 mm thermal paper"
					variant="responsive"
					width="26rem"
					bodyClassName="bg-slate-100 p-5"
					footer={
						<Button variant="primary" block icon={Printer} onClick={() => window.print()}>
							Print
						</Button>
					}
				>
					<PrintReceipt order={order} reprint />
					<div className="mx-auto w-fit shadow-raised">
						<Receipt order={order} reprint />
					</div>
				</Dialog>
			)}
			{refundOpen && <RefundDialog order={order} onClose={() => setRefundOpen(false)} />}
		</Dialog>
	);
}

function RefundDialog({ order, onClose }: { order: Order; onClose: () => void }) {
	const session = useSession();
	const toast = useToast();
	const [qty, setQty] = useState<Record<string, number>>(() => Object.fromEntries(order.lines.map((line) => [line.id, line.qty - line.refundedQty])));
	const [restock, setRestock] = useState(false);
	const [reason, setReason] = useState(REASONS[0] ?? "");
	const [note, setNote] = useState("");
	const [busy, setBusy] = useState(false);
	const openShift = useLiveQuery(() => db.shifts.where("outletId").equals(order.outletId).filter((shift) => shift.status === "open").first(), [order.outletId]);
	const amount = order.lines.reduce((sum, line) => sum + Math.round((line.paid * (qty[line.id] ?? 0)) / line.qty), 0);
	const method: PaymentMethod = order.payments.some((payment) => payment.method === "cash") ? "cash" : (order.payments[0]?.method ?? "cash");
	const full = order.lines.every((line) => (qty[line.id] ?? 0) === line.qty - line.refundedQty);

	const submit = async () => {
		const approval = await session.requestApproval({ permission: "orders.refund", title: "Approve refund", reason: `Refund ${rp(amount)} on ${order.no}. Cashiers need a manager PIN.` });
		if (!approval) return;
		setBusy(true);
		try {
			await refundOrder({
				orderId: order.id,
				lines: Object.entries(qty).map(([lineId, value]) => ({ lineId, qty: value })),
				restock,
				reason: note.trim() ? `${reason}: ${note.trim()}` : reason,
				staffId: session.staffId,
				approvedBy: approval.self ? undefined : approval.staffId,
				shiftId: openShift?.id,
			});
			toast({ title: `Refunded ${rp(amount)}`, description: `${PAYMENT_LABEL[method]} back to the customer${restock ? ", items restocked" : ""}.` });
			onClose();
		} catch (error) {
			toast({ title: "Refund failed", description: error instanceof Error ? error.message : undefined, tone: "error" });
		} finally {
			setBusy(false);
		}
	};

	return (
		<Dialog
			open
			onClose={onClose}
			title={full ? "Full refund" : "Partial refund"}
			description={`${order.no}, paid ${rp(order.total)}`}
			variant="responsive"
			width="34rem"
			footer={
				<Button variant="danger" size="lg" block disabled={amount <= 0 || busy} onClick={() => void submit()} icon={RotateCcw}>
					Refund {rp(amount)} by {PAYMENT_LABEL[method]}
				</Button>
			}
		>
			<div className="flex items-center justify-between">
				<h3 className="text-sm font-semibold text-ink">Items to refund</h3>
				<button
					type="button"
					onClick={() => setQty(Object.fromEntries(order.lines.map((line) => [line.id, full ? 0 : line.qty - line.refundedQty])))}
					className="h-10 rounded-lg px-2 text-sm font-semibold text-brand-strong hover:bg-brand-soft"
				>
					{full ? "Clear all" : "Select all"}
				</button>
			</div>
			<ul className="mt-2 divide-y divide-line rounded-xl border border-line">
				{order.lines.map((line) => {
					const left = line.qty - line.refundedQty;
					const value = qty[line.id] ?? 0;
					return (
						<li key={line.id} className={clsx("flex items-center gap-3 px-3.5 py-3", left === 0 && "opacity-50")}>
							<div className="min-w-0 flex-1">
								<p className="font-medium text-ink">{line.name}</p>
								<p className="money text-[13px] text-ink-3">
									{left} of {line.qty} refundable, {rp(Math.round(line.paid / line.qty))} each
								</p>
							</div>
							<div className="flex items-center rounded-control border border-line-strong">
								<button type="button" aria-label={`Refund one fewer ${line.name}`} disabled={value <= 0} onClick={() => setQty((current) => ({ ...current, [line.id]: value - 1 }))} className="grid size-11 place-items-center text-lg font-semibold text-ink-2 hover:bg-slate-50 disabled:text-slate-300">
									-
								</button>
								<output aria-label={`Refund quantity for ${line.name}`} className="money w-7 text-center font-semibold">
									{value}
								</output>
								<button type="button" aria-label={`Refund one more ${line.name}`} disabled={value >= left} onClick={() => setQty((current) => ({ ...current, [line.id]: value + 1 }))} className="grid size-11 place-items-center text-lg font-semibold text-ink-2 hover:bg-slate-50 disabled:text-slate-300">
									+
								</button>
							</div>
						</li>
					);
				})}
			</ul>
			<div className="mt-4 grid gap-4">
				<Field label="Reason" htmlFor="refund-reason">
					<Select id="refund-reason" value={reason} onChange={(event) => setReason(event.target.value)}>
						{REASONS.map((entry) => (
							<option key={entry}>{entry}</option>
						))}
					</Select>
				</Field>
				<Field label="Note (optional)" htmlFor="refund-note">
					<Textarea id="refund-note" rows={2} value={note} onChange={(event) => setNote(event.target.value)} placeholder="What happened" className="min-h-0" />
				</Field>
				<div className="rounded-xl bg-slate-50 p-3.5">
					<Switch checked={restock} onChange={setRestock} label="Return items to stock" description="Adds ingredients or retail items back to the outlet's stock. Leave off for food that was made or served." />
				</div>
			</div>
			<p className="mt-4 text-[13px] text-ink-3">
				{session.can("orders.refund") ? "You can approve this refund yourself." : "A manager PIN is required to confirm."} Loyalty points earned on refunded items are reversed. Cash refunds come out of the open shift's drawer.
			</p>
		</Dialog>
	);
}
