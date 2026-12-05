import { useLiveQuery } from "dexie-react-hooks";
import { CalendarClock, Check, ChevronRight, CircleDashed, FilePlus2, PackageCheck, Pencil, Send, Trash2, Truck } from "lucide-react";
import { useMemo, useState } from "react";
import { receivePurchase } from "../../db/actions";
import { useCatalog } from "../../db/hooks";
import { deletePurchase, sendPurchase } from "../../db/purchasing";
import { db, type PurchaseOrder, type PurchaseStatus } from "../../db/schema";
import { fmtDate, fmtDateTime, rp } from "../../lib/format";
import { useSession } from "../../state/session";
import { ConfirmDialog, Dialog, useToast } from "../../ui/overlay";
import { Badge, Button, Card, clsx, EmptyState, IconButton, MQ, SearchInput, useMediaQuery } from "../../ui/primitives";
import { Chip, ChipRow, fmtQty, ListSkeleton, OUTLET_NAME, QtyInput, rpUnit, type StockItem, TableFrame, TD, TH, THead, TR, useStockItems } from "../inventory/common";
import { isOpen, isOverdue, PO_STATUS_LABEL, PO_STATUS_TONE, poOutstanding, poTotal } from "./po";
import { PurchaseEditor } from "./PurchaseEditor";

type Filter = "all" | Exclude<PurchaseStatus, "cancelled">;
const FILTERS: Filter[] = ["all", "draft", "sent", "partial", "received"];

function StatusBadge({ po }: { po: PurchaseOrder }) {
	return (
		<span className="inline-flex flex-wrap gap-1">
			<Badge tone={PO_STATUS_TONE[po.status]} dot>
				{PO_STATUS_LABEL[po.status]}
			</Badge>
			{isOverdue(po) && <Badge tone="danger">Overdue</Badge>}
		</span>
	);
}

function ReceiveDialog({ po, itemMap, onClose }: { po: PurchaseOrder; itemMap: Map<string, StockItem>; onClose: () => void }) {
	const session = useSession();
	const toast = useToast();
	const open = po.lines.filter((line) => line.qty - line.received > 0);
	const [qty, setQty] = useState<Record<string, number>>(() => Object.fromEntries(open.map((line) => [line.itemId, Math.round((line.qty - line.received) * 100) / 100])));
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [saving, setSaving] = useState(false);
	const value = open.reduce((sum, line) => sum + (qty[line.itemId] ?? 0) * line.unitCost, 0);

	const save = async () => {
		const found: Record<string, string> = {};
		for (const line of open) {
			const outstanding = line.qty - line.received;
			if ((qty[line.itemId] ?? 0) > outstanding + 0.001) found[line.itemId] = `Only ${fmtQty(outstanding, itemMap.get(line.itemId)?.unit ?? "")} outstanding`;
		}
		setErrors(found);
		if (Object.keys(found).length) return;
		const receiving = open.filter((line) => (qty[line.itemId] ?? 0) > 0);
		if (receiving.length === 0) {
			toast({ title: "Nothing to receive", description: "Enter the quantity that arrived for at least one line.", tone: "error" });
			return;
		}
		setSaving(true);
		try {
			const updated = await receivePurchase(po.id, qty, session.staffId);
			const first = receiving[0];
			let costNote = "";
			if (first) {
				const item = itemMap.get(first.itemId);
				const fresh = first.itemType === "ingredient" ? (await db.ingredients.get(first.itemId))?.cost : (await db.products.get(first.itemId))?.cost;
				if (item && fresh !== undefined) costNote = `${item.name} average cost ${rpUnit(item.cost, item.unit)} to ${rpUnit(fresh, item.unit)}`;
			}
			const more = receiving.length > 1 ? `, plus ${receiving.length - 1} more items re-costed` : "";
			toast({
				title: updated.status === "received" ? `${po.no} fully received` : `${po.no} partially received`,
				description: `Stock up at ${OUTLET_NAME[po.outletId]}. ${costNote}${more}.`,
			});
			onClose();
		} catch (failure) {
			toast({ title: "Could not receive goods", description: (failure as Error).message, tone: "error" });
		} finally {
			setSaving(false);
		}
	};

	return (
		<Dialog
			open
			onClose={onClose}
			variant="responsive"
			width="40rem"
			title={`Receive goods for ${po.no}`}
			description={`Check the delivery against the order. Stock is added at ${OUTLET_NAME[po.outletId]} and average costs are re-weighted.`}
			footer={
				<div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
					<p className="text-sm text-ink-3">
						This delivery <span className="money text-base font-bold text-ink">{rp(value)}</span>
					</p>
					<div className="flex gap-2">
						<Button onClick={onClose} className="flex-1 md:flex-none">
							Cancel
						</Button>
						<Button variant="primary" icon={PackageCheck} onClick={save} disabled={saving} className="flex-1 md:flex-none">
							Receive into stock
						</Button>
					</div>
				</div>
			}
		>
			<div className="mb-3 flex flex-wrap gap-2">
				<Button size="sm" variant="soft" onClick={() => setQty(Object.fromEntries(open.map((line) => [line.itemId, Math.round((line.qty - line.received) * 100) / 100])))}>
					Everything arrived
				</Button>
				<Button size="sm" variant="ghost" onClick={() => setQty({})}>
					Clear all
				</Button>
			</div>
			<ul className="flex flex-col gap-2">
				{open.map((line) => {
					const item = itemMap.get(line.itemId);
					const unit = item?.unit ?? "";
					const outstanding = line.qty - line.received;
					return (
						<li key={line.itemId} className="grid gap-2 rounded-card border border-line p-3 md:grid-cols-[minmax(0,1fr)_10rem] md:items-center">
							<div className="min-w-0">
								<p className="font-semibold text-ink">{item?.name ?? line.itemId}</p>
								<p className="money text-[13px] text-ink-3">
									Ordered {fmtQty(line.qty, unit)}
									{line.received > 0 && `, ${fmtQty(line.received, unit)} already in`}, {fmtQty(outstanding, unit)} outstanding
								</p>
								{errors[line.itemId] && (
									<p role="alert" className="mt-1 text-[13px] font-medium text-danger">
										{errors[line.itemId]}
									</p>
								)}
							</div>
							<QtyInput
								aria-label={`Received now of ${item?.name ?? "item"}`}
								value={qty[line.itemId] ?? 0}
								unit={unit}
								invalid={Boolean(errors[line.itemId])}
								onChange={(next) => {
									setQty((current) => ({ ...current, [line.itemId]: next }));
									setErrors((current) => ({ ...current, [line.itemId]: "" }));
								}}
							/>
						</li>
					);
				})}
			</ul>
		</Dialog>
	);
}

function PurchaseDetail({
	po,
	itemMap,
	onClose,
	onEdit,
	onReceive,
	onDelete,
}: {
	po: PurchaseOrder;
	itemMap: Map<string, StockItem>;
	onClose: () => void;
	onEdit: () => void;
	onReceive: () => void;
	onDelete: () => void;
}) {
	const catalog = useCatalog();
	const toast = useToast();
	const md = useMediaQuery(MQ.md);
	const [sending, setSending] = useState(false);
	const supplier = catalog.supplierMap.get(po.supplierId);
	const deliveries = useLiveQuery(async () => {
		const rows = await db.movements.where("reason").equals("receive").filter((movement) => movement.ref === po.no).toArray();
		const byTime = new Map<number, number>();
		for (const row of rows) byTime.set(row.at, (byTime.get(row.at) ?? 0) + 1);
		return [...byTime.entries()].sort((a, b) => a[0] - b[0]);
	}, [po.no, po.receivedAt]);

	const send = async () => {
		setSending(true);
		try {
			await sendPurchase(po.id);
			toast({ title: `${po.no} sent to ${supplier?.name ?? "supplier"}`, description: `Emailed to ${supplier?.email ?? "the supplier"}. Expected ${fmtDate(po.expectedAt)}.` });
		} catch (failure) {
			toast({ title: "Could not send", description: (failure as Error).message, tone: "error" });
		} finally {
			setSending(false);
		}
	};

	const timeline: { label: string; detail?: string; at?: number; done: boolean }[] = [
		{ label: "Created", detail: `by ${catalog.staffMap.get(po.createdBy)?.name ?? "staff"}`, at: po.createdAt, done: true },
		{ label: "Sent to supplier", detail: supplier?.email, at: po.sentAt, done: Boolean(po.sentAt) },
		...(deliveries ?? []).map(([at, lines]) => ({ label: "Goods received", detail: `${lines} lines into ${OUTLET_NAME[po.outletId]} stock`, at, done: true })),
	];
	if (po.status !== "received") timeline.push({ label: "Expected delivery", detail: isOverdue(po) ? "Overdue, follow up with the supplier" : `${supplier?.leadDays ?? 2}-day lead time`, at: po.expectedAt, done: false });

	const ordered = poTotal(po);
	const outstanding = poOutstanding(po);

	return (
		<Dialog
			open
			onClose={onClose}
			variant="responsive-right"
			width="46rem"
			title={po.no}
			description={`${supplier?.name ?? "Supplier"} to ${OUTLET_NAME[po.outletId]}`}
			headerExtra={<StatusBadge po={po} />}
			footer={
				po.status === "draft" ? (
					<div className="flex flex-wrap justify-between gap-2">
						<Button variant="ghost" icon={Trash2} onClick={onDelete} className="text-danger hover:bg-danger-soft">
							Delete
						</Button>
						<div className="flex flex-1 justify-end gap-2 md:flex-none">
							<Button icon={Pencil} onClick={onEdit} className="flex-1 md:flex-none">
								Edit
							</Button>
							<Button variant="primary" icon={Send} onClick={send} disabled={sending} className="flex-1 md:flex-none">
								Send to supplier
							</Button>
						</div>
					</div>
				) : isOpen(po) ? (
					<div className="flex justify-end">
						<Button variant="primary" icon={PackageCheck} onClick={onReceive} className="w-full md:w-auto">
							Receive goods
						</Button>
					</div>
				) : undefined
			}
		>
			<dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm md:grid-cols-4">
				{[
					{ label: "Supplier", value: supplier?.name ?? "Unknown", sub: supplier?.contact },
					{ label: "Deliver to", value: OUTLET_NAME[po.outletId], sub: catalog.outletMap.get(po.outletId)?.city },
					{ label: "Expected", value: fmtDate(po.expectedAt), sub: supplier?.terms },
					{ label: "Order value", value: rp(ordered), sub: outstanding && po.status !== "draft" ? `${rp(outstanding)} outstanding` : undefined },
				].map((entry) => (
					<div key={entry.label} className="min-w-0">
						<dt className="text-[13px] text-ink-3">{entry.label}</dt>
						<dd className="money truncate font-semibold text-ink">{entry.value}</dd>
						{entry.sub && <dd className="truncate text-[13px] text-ink-3">{entry.sub}</dd>}
					</div>
				))}
			</dl>

			<h3 className="mt-6 text-[15px] font-semibold text-ink">Lines</h3>
			<div className="mt-2 overflow-hidden rounded-card border border-line">
				{md ? (
					<TableFrame label={`Lines on ${po.no}`}>
						<THead>
							<th className={TH}>Item</th>
							<th className={clsx(TH, "text-right")}>Ordered</th>
							<th className={clsx(TH, "text-right")}>Received</th>
							<th className={clsx(TH, "text-right")}>Unit cost</th>
							<th className={clsx(TH, "text-right")}>Total</th>
						</THead>
						<tbody>
							{po.lines.map((line) => {
								const item = itemMap.get(line.itemId);
								const unit = item?.unit ?? "";
								const done = line.received >= line.qty;
								return (
									<tr key={line.itemId} className={TR}>
										<td className={TD}>
											<p className="font-semibold text-ink">{item?.name ?? line.itemId}</p>
											<p className="text-[13px] text-ink-4">{item?.packLabel}</p>
										</td>
										<td className={clsx(TD, "money text-right whitespace-nowrap")}>{fmtQty(line.qty, unit)}</td>
										<td className={clsx(TD, "money text-right whitespace-nowrap", done ? "text-brand-strong" : line.received > 0 ? "text-warn" : "text-ink-3")}>
											{fmtQty(line.received, unit)}
										</td>
										<td className={clsx(TD, "money text-right whitespace-nowrap")}>{rpUnit(line.unitCost, unit)}</td>
										<td className={clsx(TD, "money text-right font-semibold whitespace-nowrap text-ink")}>{rp(line.qty * line.unitCost)}</td>
									</tr>
								);
							})}
						</tbody>
						<tfoot>
							<tr className="bg-slate-50/80">
								<td colSpan={4} className={clsx(TD, "text-right font-semibold text-ink")}>
									Total
								</td>
								<td className={clsx(TD, "money text-right font-bold text-ink")}>{rp(ordered)}</td>
							</tr>
						</tfoot>
					</TableFrame>
				) : (
					<ul className="divide-y divide-line">
						{po.lines.map((line) => {
							const item = itemMap.get(line.itemId);
							const unit = item?.unit ?? "";
							return (
								<li key={line.itemId} className="flex items-start justify-between gap-3 px-3 py-2.5">
									<div className="min-w-0">
										<p className="font-semibold text-ink">{item?.name ?? line.itemId}</p>
										<p className="money text-[13px] text-ink-3">
											{fmtQty(line.received, unit)} of {fmtQty(line.qty, unit)} received, {rpUnit(line.unitCost, unit)}
										</p>
									</div>
									<p className="money font-semibold whitespace-nowrap text-ink">{rp(line.qty * line.unitCost)}</p>
								</li>
							);
						})}
						<li className="flex justify-between bg-slate-50 px-3 py-2.5 font-semibold text-ink">
							<span>Total</span>
							<span className="money">{rp(ordered)}</span>
						</li>
					</ul>
				)}
			</div>

			{po.note && <p className="mt-4 rounded-control bg-info-soft px-3 py-2 text-sm text-info">{po.note}</p>}

			<h3 className="mt-6 text-[15px] font-semibold text-ink">Timeline</h3>
			<ol className="mt-3">
				{timeline.map((event, index) => (
					<li key={`${event.label}-${event.at ?? index}`} className="relative flex gap-3 pb-5 last:pb-0">
						{index < timeline.length - 1 && <span aria-hidden className="absolute top-7 bottom-0 left-[13px] w-0.5 bg-line" />}
						<span
							className={clsx(
								"relative grid size-7 shrink-0 place-items-center rounded-full",
								event.done ? "bg-brand-strong text-white" : "border-2 border-dashed border-line-strong bg-white text-ink-4",
							)}
						>
							{event.done ? <Check aria-hidden className="size-4" strokeWidth={3} /> : <CircleDashed aria-hidden className="size-3.5" />}
						</span>
						<div className="min-w-0 pt-0.5">
							<p className={clsx("text-sm font-semibold", event.done ? "text-ink" : "text-ink-3")}>{event.label}</p>
							<p className="text-[13px] text-ink-3">
								{event.at ? (event.done ? fmtDateTime(event.at) : fmtDate(event.at)) : "Not yet"}
								{event.detail ? `, ${event.detail}` : ""}
							</p>
						</div>
					</li>
				))}
			</ol>
		</Dialog>
	);
}

export function OrdersTab({ createOpen, onCreateClose }: { createOpen: boolean; onCreateClose: () => void }) {
	const catalog = useCatalog();
	const toast = useToast();
	const md = useMediaQuery(MQ.md);
	const { itemMap } = useStockItems(catalog);
	const [filter, setFilter] = useState<Filter>("all");
	const [query, setQuery] = useState("");
	const [viewingId, setViewingId] = useState<string | null>(null);
	const [editing, setEditing] = useState<PurchaseOrder | null>(null);
	const [receiving, setReceiving] = useState<PurchaseOrder | null>(null);
	const [deleting, setDeleting] = useState<PurchaseOrder | null>(null);
	const orders = useLiveQuery(() => db.purchaseOrders.orderBy("createdAt").reverse().toArray(), []);

	const needle = query.trim().toLowerCase();
	const searched = useMemo(
		() => (orders ?? []).filter((po) => !needle || po.no.toLowerCase().includes(needle) || (catalog.supplierMap.get(po.supplierId)?.name.toLowerCase().includes(needle) ?? false)),
		[orders, needle, catalog.supplierMap],
	);
	const visible = searched.filter((po) => filter === "all" || po.status === filter);
	const viewing = orders?.find((po) => po.id === viewingId) ?? null;

	if (!orders || !catalog.ready) {
		return (
			<Card>
				<ListSkeleton rows={6} />
			</Card>
		);
	}

	return (
		<div className="flex flex-col gap-4">
			<div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
				<ChipRow label="Filter purchase orders by status">
					{FILTERS.map((key) => (
						<Chip key={key} active={filter === key} onClick={() => setFilter(key)} count={key === "all" ? searched.length : searched.filter((po) => po.status === key).length}>
							{key === "all" ? "All" : PO_STATUS_LABEL[key]}
						</Chip>
					))}
				</ChipRow>
				<SearchInput value={query} onChange={setQuery} label="Search purchase orders" placeholder="Search PO number or supplier" className="lg:w-72" />
			</div>

			<Card>
				{visible.length === 0 ? (
					<EmptyState icon={FilePlus2} title={filter === "all" ? "No purchase orders found" : `No ${PO_STATUS_LABEL[filter].toLowerCase()} orders`}>
						{needle ? "Try another PO number or supplier." : "Create a purchase order to restock ingredients and retail goods from your suppliers."}
					</EmptyState>
				) : md ? (
					<TableFrame label="Purchase orders">
						<THead>
							<th className={TH}>Order</th>
							<th className={TH}>Supplier</th>
							<th className={clsx(TH, "hidden lg:table-cell")}>Outlet</th>
							<th className={clsx(TH, "hidden xl:table-cell")}>Created</th>
							<th className={TH}>Expected</th>
							<th className={clsx(TH, "hidden text-right xl:table-cell")}>Items</th>
							<th className={clsx(TH, "text-right")}>Total</th>
							<th className={TH}>Status</th>
							<th className={TH}>
								<span className="sr-only">Open</span>
							</th>
						</THead>
						<tbody>
							{visible.map((po) => (
								<tr key={po.id} className={TR}>
									<td className={TD}>
										<button type="button" onClick={() => setViewingId(po.id)} className="money -my-3 py-3 font-semibold whitespace-nowrap text-ink hover:text-brand-strong hover:underline">
											{po.no}
										</button>
										<p className="text-[13px] text-ink-4 xl:hidden">{fmtDate(po.createdAt)}</p>
									</td>
									<td className={TD}>
										<p className="min-w-44 font-medium text-ink">{catalog.supplierMap.get(po.supplierId)?.name ?? "Supplier"}</p>
										<p className="text-[13px] text-ink-4 lg:hidden">{OUTLET_NAME[po.outletId]}</p>
									</td>
									<td className={clsx(TD, "hidden lg:table-cell")}>{OUTLET_NAME[po.outletId]}</td>
									<td className={clsx(TD, "hidden whitespace-nowrap xl:table-cell")}>{fmtDate(po.createdAt)}</td>
									<td className={clsx(TD, "whitespace-nowrap", isOverdue(po) && "font-semibold text-danger")}>{fmtDate(po.expectedAt)}</td>
									<td className={clsx(TD, "money hidden text-right xl:table-cell")}>{po.lines.length}</td>
									<td className={clsx(TD, "money text-right font-semibold whitespace-nowrap text-ink")}>{rp(poTotal(po))}</td>
									<td className={TD}>
										<StatusBadge po={po} />
									</td>
									<td className={clsx(TD, "text-right")}>
										<IconButton icon={ChevronRight} size="sm" label={`Open ${po.no}`} onClick={() => setViewingId(po.id)} />
									</td>
								</tr>
							))}
						</tbody>
					</TableFrame>
				) : (
					<ul className="divide-y divide-line">
						{visible.map((po) => (
							<li key={po.id}>
								<button type="button" onClick={() => setViewingId(po.id)} className="flex w-full items-start gap-3 px-4 py-3.5 text-left active:bg-slate-100">
									<span className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand-strong">
										{isOpen(po) ? <Truck aria-hidden className="size-5" /> : po.status === "draft" ? <Pencil aria-hidden className="size-5" /> : <PackageCheck aria-hidden className="size-5" />}
									</span>
									<div className="min-w-0 flex-1">
										<p className="flex items-center justify-between gap-2">
											<span className="money font-semibold text-ink">{po.no}</span>
											<span className="money font-semibold text-ink">{rp(poTotal(po))}</span>
										</p>
										<p className="truncate text-sm text-ink-3">
											{catalog.supplierMap.get(po.supplierId)?.name}, {OUTLET_NAME[po.outletId]}
										</p>
										<div className="mt-1.5 flex flex-wrap items-center gap-2">
											<StatusBadge po={po} />
											<span className="inline-flex items-center gap-1 text-[13px] text-ink-3">
												<CalendarClock aria-hidden className="size-3.5" />
												{fmtDate(po.expectedAt)}
											</span>
										</div>
									</div>
								</button>
							</li>
						))}
					</ul>
				)}
			</Card>

			{viewing && !editing && !receiving && (
				<PurchaseDetail
					key={viewing.id}
					po={viewing}
					itemMap={itemMap}
					onClose={() => setViewingId(null)}
					onEdit={() => setEditing(viewing)}
					onReceive={() => setReceiving(viewing)}
					onDelete={() => setDeleting(viewing)}
				/>
			)}
			{editing && <PurchaseEditor key={editing.id} po={editing} onClose={() => setEditing(null)} />}
			{createOpen && <PurchaseEditor key="new" po={null} onClose={onCreateClose} />}
			{receiving && <ReceiveDialog key={receiving.id} po={receiving} itemMap={itemMap} onClose={() => setReceiving(null)} />}
			<ConfirmDialog
				open={Boolean(deleting)}
				onClose={() => setDeleting(null)}
				title={`Delete ${deleting?.no ?? "draft"}?`}
				confirmLabel="Delete draft"
				tone="danger"
				onConfirm={async () => {
					if (!deleting) return;
					try {
						await deletePurchase(deleting.id);
						toast({ title: `${deleting.no} deleted`, tone: "info" });
						setViewingId(null);
					} catch (failure) {
						toast({ title: "Could not delete", description: (failure as Error).message, tone: "error" });
					}
					setDeleting(null);
				}}
			>
				The draft was never sent, so the supplier has nothing to cancel. This cannot be undone.
			</ConfirmDialog>
		</div>
	);
}
