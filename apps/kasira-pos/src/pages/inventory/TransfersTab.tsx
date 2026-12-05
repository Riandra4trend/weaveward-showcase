import { useLiveQuery } from "dexie-react-hooks";
import { ArrowLeftRight, ArrowRight, Check, PackageCheck, Plus, Send, Trash2, Truck, X } from "lucide-react";
import { useId, useMemo, useState } from "react";
import { cancelTransfer, receiveTransfer, requestTransfer, sendTransfer } from "../../db/actions";
import { useCatalog } from "../../db/hooks";
import { db, type OutletId, stockId, type Transfer, type TransferLine } from "../../db/schema";
import { fmtDay, fmtTime, relativeTime } from "../../lib/format";
import { useSession } from "../../state/session";
import { ConfirmDialog, Dialog, useToast } from "../../ui/overlay";
import { Badge, Button, Card, clsx, EmptyState, Field, IconButton, Select, Skeleton, Textarea } from "../../ui/primitives";
import { Chip, ChipRow, fmtQty, OUTLET_NAME, OUTLET_OPTIONS, otherOutlet, QtyInput, type StockItem } from "./common";

type Filter = "all" | Transfer["status"];

const STATUS_LABEL: Record<Transfer["status"], string> = { requested: "Requested", sent: "In transit", received: "Received", cancelled: "Cancelled" };
const STATUS_TONE: Record<Transfer["status"], "info" | "warn" | "brand" | "neutral"> = { requested: "info", sent: "warn", received: "brand", cancelled: "neutral" };

function stamp(at: number | undefined): string | undefined {
	return at ? `${fmtDay(at)}, ${fmtTime(at)}` : undefined;
}

function Stepper({ transfer }: { transfer: Transfer }) {
	const steps = [
		{ label: "Requested", at: transfer.createdAt, done: true },
		{ label: "Sent", at: transfer.sentAt, done: Boolean(transfer.sentAt) },
		{ label: "Received", at: transfer.receivedAt, done: Boolean(transfer.receivedAt) },
	];
	const cancelled = transfer.status === "cancelled";
	const current = steps.findIndex((step) => !step.done);
	return (
		<ol className="flex items-start" aria-label="Transfer progress">
			{steps.map((step, index) => {
				const isCurrent = !cancelled && index === current;
				return (
					<li key={step.label} className="relative flex flex-1 flex-col items-center text-center" aria-current={isCurrent ? "step" : undefined}>
						{index > 0 && (
							<span aria-hidden className={clsx("absolute top-3.5 right-1/2 h-0.5 w-full", step.done && !cancelled ? "bg-brand" : "bg-line-strong")} />
						)}
						<span
							className={clsx(
								"relative z-10 grid size-7 place-items-center rounded-full text-xs font-bold",
								cancelled && !step.done && "border-2 border-dashed border-line-strong bg-white text-ink-4",
								cancelled && step.done && "bg-slate-200 text-ink-3",
								!cancelled && step.done && "bg-brand-strong text-white",
								isCurrent && "border-2 border-brand bg-brand-soft text-brand-deep",
								!cancelled && !step.done && !isCurrent && "border-2 border-line-strong bg-white text-ink-4",
							)}
						>
							{step.done ? <Check aria-hidden className="size-4" strokeWidth={3} /> : index + 1}
						</span>
						<span className={clsx("mt-1.5 text-[13px] font-semibold", step.done || isCurrent ? "text-ink" : "text-ink-3")}>{step.label}</span>
						<span className="money text-xs text-ink-3">{stamp(step.at) ?? (isCurrent ? "Waiting" : cancelled ? "Cancelled" : "Pending")}</span>
					</li>
				);
			})}
		</ol>
	);
}

interface DraftLine {
	key: string;
	itemId: string;
	qty: number;
}

function NewTransferDialog({ outletId, items, available, onClose }: { outletId: OutletId; items: StockItem[]; available: (outletId: OutletId, itemId: string) => number; onClose: () => void }) {
	const session = useSession();
	const toast = useToast();
	const ids = { from: useId(), to: useId(), note: useId() };
	const [from, setFrom] = useState<OutletId>(otherOutlet(outletId));
	const [lines, setLines] = useState<DraftLine[]>([{ key: "l0", itemId: items[0]?.id ?? "", qty: 0 }]);
	const [note, setNote] = useState("");
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [saving, setSaving] = useState(false);
	const to = otherOutlet(from);
	const itemMap = useMemo(() => new Map(items.map((item) => [item.id, item])), [items]);

	const patch = (key: string, next: Partial<DraftLine>) => {
		setLines((current) => current.map((line) => (line.key === key ? { ...line, ...next } : line)));
		setErrors((current) => ({ ...current, [key]: "", form: "" }));
	};

	const save = async () => {
		const found: Record<string, string> = {};
		for (const line of lines) {
			const item = itemMap.get(line.itemId);
			const have = available(from, line.itemId);
			if (line.qty <= 0) found[line.key] = "Enter a quantity";
			else if (line.qty > have) found[line.key] = `Only ${fmtQty(Math.max(0, have), item?.unit ?? "")} at ${OUTLET_NAME[from]}`;
		}
		if (lines.length === 0) found.form = "Add at least one item";
		setErrors(found);
		if (Object.values(found).some(Boolean)) return;
		setSaving(true);
		try {
			const transferLines: TransferLine[] = lines.map((line) => ({ itemId: line.itemId, itemType: itemMap.get(line.itemId)?.type ?? "ingredient", qty: line.qty }));
			const transfer = await requestTransfer(from, to, transferLines, session.staffId, note.trim() || undefined);
			toast({ title: `${transfer.no} requested`, description: `${transferLines.length} items from ${OUTLET_NAME[from]} to ${OUTLET_NAME[to]}. Send it once it is packed.` });
			onClose();
		} catch (failure) {
			toast({ title: "Could not request the transfer", description: (failure as Error).message, tone: "error" });
		} finally {
			setSaving(false);
		}
	};

	const used = new Set(lines.map((line) => line.itemId));

	return (
		<Dialog
			open
			onClose={onClose}
			variant="responsive-right"
			width="38rem"
			title="New stock transfer"
			description="Move ingredients or retail stock between outlets. Stock leaves when the transfer is sent and arrives when it is received."
			footer={
				<div className="flex justify-end gap-2">
					<Button onClick={onClose} className="flex-1 md:flex-none">
						Cancel
					</Button>
					<Button variant="primary" onClick={save} disabled={saving} className="flex-1 md:flex-none">
						Request transfer
					</Button>
				</div>
			}
		>
			<form
				noValidate
				className="flex flex-col gap-5"
				onSubmit={(event) => {
					event.preventDefault();
					void save();
				}}
			>
				<div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2">
					<Field label="From" htmlFor={ids.from}>
						<Select id={ids.from} value={from} onChange={(event) => setFrom(event.target.value as OutletId)}>
							{OUTLET_OPTIONS.map((option) => (
								<option key={option.value} value={option.value}>
									{option.label}
								</option>
							))}
						</Select>
					</Field>
					<IconButton icon={ArrowLeftRight} label="Swap outlets" variant="secondary" onClick={() => setFrom(to)} />
					<Field label="To" htmlFor={ids.to}>
						<Select id={ids.to} value={to} onChange={(event) => setFrom(otherOutlet(event.target.value as OutletId))}>
							{OUTLET_OPTIONS.map((option) => (
								<option key={option.value} value={option.value}>
									{option.label}
								</option>
							))}
						</Select>
					</Field>
				</div>

				<fieldset>
					<legend className="text-sm font-medium text-ink-2">Items</legend>
					<ul className="mt-2 flex flex-col gap-2">
						{lines.map((line, index) => {
							const item = itemMap.get(line.itemId);
							const have = available(from, line.itemId);
							return (
								<li key={line.key} className="rounded-card border border-line p-3">
									<div className="grid grid-cols-[1fr_auto] gap-2 md:grid-cols-[minmax(0,1fr)_9rem_auto]">
										<Select aria-label={`Item ${index + 1}`} value={line.itemId} onChange={(event) => patch(line.key, { itemId: event.target.value })} className="col-span-2 md:col-span-1">
											{items.map((option) => (
												<option key={option.id} value={option.id} disabled={option.id !== line.itemId && used.has(option.id)}>
													{option.name}
												</option>
											))}
										</Select>
										<QtyInput aria-label={`Quantity of ${item?.name ?? "item"}`} value={line.qty} unit={item?.unit ?? ""} invalid={Boolean(errors[line.key])} onChange={(value) => patch(line.key, { qty: value })} />
										<IconButton icon={Trash2} label={`Remove ${item?.name ?? "line"}`} onClick={() => setLines((current) => current.filter((other) => other.key !== line.key))} className="hover:text-danger" />
									</div>
									<p className={clsx("mt-1.5 text-[13px]", errors[line.key] ? "font-medium text-danger" : "text-ink-3")} role={errors[line.key] ? "alert" : undefined}>
										{errors[line.key] || `${fmtQty(Math.max(0, have), item?.unit ?? "")} available at ${OUTLET_NAME[from]}${item?.type === "ingredient" ? `, packed as ${item.packLabel}` : ""}`}
									</p>
								</li>
							);
						})}
					</ul>
					{errors.form && (
						<p role="alert" className="mt-2 text-[13px] font-medium text-danger">
							{errors.form}
						</p>
					)}
					<Button
						variant="soft"
						size="sm"
						icon={Plus}
						className="mt-3"
						disabled={lines.length >= items.length}
						onClick={() => {
							const next = items.find((item) => !used.has(item.id));
							if (next) setLines((current) => [...current, { key: `l${Date.now()}`, itemId: next.id, qty: 0 }]);
							setErrors((current) => ({ ...current, form: "" }));
						}}
					>
						Add item
					</Button>
				</fieldset>

				<Field label="Note" htmlFor={ids.note} hint="Optional, for the team packing the order">
					<Textarea id={ids.note} rows={2} value={note} onChange={(event) => setNote(event.target.value)} placeholder="Weekend brunch is busier than forecast" />
				</Field>
			</form>
		</Dialog>
	);
}

export function TransfersTab({
	outletId,
	items,
	itemMap,
	createOpen,
	onCreateClose,
}: {
	outletId: OutletId;
	items: StockItem[];
	itemMap: Map<string, StockItem>;
	createOpen: boolean;
	onCreateClose: () => void;
}) {
	const catalog = useCatalog();
	const session = useSession();
	const toast = useToast();
	const [filter, setFilter] = useState<Filter>("all");
	const [cancelling, setCancelling] = useState<Transfer | null>(null);
	const [busy, setBusy] = useState<string | null>(null);
	const transfers = useLiveQuery(() => db.transfers.orderBy("createdAt").reverse().toArray(), []);
	const stock = useLiveQuery(() => db.stock.toArray(), []);
	const stockMap = useMemo(() => new Map((stock ?? []).map((level) => [level.id, level.qty])), [stock]);
	const available = (from: OutletId, itemId: string) => stockMap.get(stockId(from, itemId)) ?? 0;

	const mine = (transfers ?? []).filter((transfer) => transfer.from === outletId || transfer.to === outletId);
	const visible = mine.filter((transfer) => filter === "all" || transfer.status === filter);
	const count = (status: Transfer["status"]) => mine.filter((transfer) => transfer.status === status).length;

	const send = async (transfer: Transfer) => {
		const short = transfer.lines.find((line) => line.qty > available(transfer.from, line.itemId));
		if (short) {
			const item = itemMap.get(short.itemId);
			toast({
				title: "Not enough stock to send",
				description: `${item?.name ?? short.itemId}: ${fmtQty(Math.max(0, available(transfer.from, short.itemId)), item?.unit ?? "")} at ${OUTLET_NAME[transfer.from]}, ${fmtQty(short.qty, item?.unit ?? "")} requested.`,
				tone: "error",
			});
			return;
		}
		setBusy(transfer.id);
		try {
			await sendTransfer(transfer.id, session.staffId);
			toast({ title: `${transfer.no} sent`, description: `${transfer.lines.length} items left ${OUTLET_NAME[transfer.from]} and are on the way to ${OUTLET_NAME[transfer.to]}.` });
		} catch (failure) {
			toast({ title: "Could not send", description: (failure as Error).message, tone: "error" });
		} finally {
			setBusy(null);
		}
	};

	const receive = async (transfer: Transfer) => {
		setBusy(transfer.id);
		try {
			await receiveTransfer(transfer.id, session.staffId);
			toast({ title: `${transfer.no} received`, description: `Stock added at ${OUTLET_NAME[transfer.to]} and written to the ledger.` });
		} catch (failure) {
			toast({ title: "Could not receive", description: (failure as Error).message, tone: "error" });
		} finally {
			setBusy(null);
		}
	};

	if (!transfers || !stock) {
		return (
			<div className="grid gap-4 lg:grid-cols-2">
				{[0, 1].map((index) => (
					<Skeleton key={index} className="h-64 rounded-card" />
				))}
			</div>
		);
	}

	return (
		<div className="flex flex-col gap-4">
			<ChipRow label="Filter transfers by status">
				<Chip active={filter === "all"} onClick={() => setFilter("all")} count={mine.length}>
					All
				</Chip>
				{(Object.keys(STATUS_LABEL) as Transfer["status"][]).map((status) => (
					<Chip key={status} active={filter === status} onClick={() => setFilter(status)} count={count(status)}>
						{STATUS_LABEL[status]}
					</Chip>
				))}
			</ChipRow>

			{visible.length === 0 ? (
				<Card>
					<EmptyState
						icon={Truck}
						title={filter === "all" ? `No transfers for ${OUTLET_NAME[outletId]} yet` : `No ${STATUS_LABEL[filter as Transfer["status"]].toLowerCase()} transfers`}
						action={filter === "all" ? undefined : <Button onClick={() => setFilter("all")}>Show all transfers</Button>}
					>
						Transfers move stock between Kemang and Jalan Riau without a purchase order, for example beans for a busy weekend.
					</EmptyState>
				</Card>
			) : (
				<div className="grid gap-4 lg:grid-cols-2">
					{visible.map((transfer) => {
						const incoming = transfer.to === outletId;
						const requester = catalog.staffMap.get(transfer.requestedBy)?.name ?? "Staff";
						return (
							<Card key={transfer.id} as="article" className="flex flex-col">
								<div className="flex flex-wrap items-start justify-between gap-2 px-4 pt-4 md:px-5 md:pt-5">
									<div className="min-w-0">
										<h2 className="flex flex-wrap items-center gap-2 text-base font-semibold text-ink">
											<span className="money">{transfer.no}</span>
											<Badge tone={STATUS_TONE[transfer.status]} dot>
												{STATUS_LABEL[transfer.status]}
											</Badge>
										</h2>
										<p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-ink-2">
											{OUTLET_NAME[transfer.from]}
											<ArrowRight aria-label="to" className="size-4 text-ink-4" />
											{OUTLET_NAME[transfer.to]}
										</p>
									</div>
									<Badge tone={incoming ? "brand" : "neutral"}>{incoming ? "Incoming" : "Outgoing"}</Badge>
								</div>
								<p className="px-4 pt-1 text-[13px] text-ink-3 md:px-5">
									Requested by {requester}, {relativeTime(transfer.createdAt)}
								</p>
								<div className="mx-4 mt-4 rounded-card bg-slate-50 px-2 py-3 md:mx-5">
									<Stepper transfer={transfer} />
								</div>
								<ul className="mx-4 mt-3 divide-y divide-line md:mx-5">
									{transfer.lines.map((line) => {
										const item = itemMap.get(line.itemId);
										return (
											<li key={line.itemId} className="flex items-center justify-between gap-3 py-2 text-sm">
												<span className="min-w-0 truncate text-ink-2">{item?.name ?? line.itemId}</span>
												<span className="money font-semibold whitespace-nowrap text-ink">{fmtQty(line.qty, item?.unit ?? "")}</span>
											</li>
										);
									})}
								</ul>
								{transfer.note && <p className="mx-4 mt-2 rounded-control bg-info-soft px-3 py-2 text-[13px] text-info md:mx-5">{transfer.note}</p>}
								<div className="mt-auto flex flex-wrap justify-end gap-2 px-4 pt-4 pb-4 md:px-5 md:pb-5">
									{transfer.status === "requested" && (
										<>
											<Button size="sm" variant="ghost" icon={X} onClick={() => setCancelling(transfer)} disabled={busy === transfer.id}>
												Cancel
											</Button>
											<Button size="sm" variant="primary" icon={Send} onClick={() => void send(transfer)} disabled={busy === transfer.id}>
												Send from {OUTLET_NAME[transfer.from]}
											</Button>
										</>
									)}
									{transfer.status === "sent" && (
										<Button size="sm" variant="primary" icon={PackageCheck} onClick={() => void receive(transfer)} disabled={busy === transfer.id}>
											Receive at {OUTLET_NAME[transfer.to]}
										</Button>
									)}
									{(transfer.status === "received" || transfer.status === "cancelled") && (
										<p className="text-[13px] text-ink-3">{transfer.status === "received" ? `Completed ${relativeTime(transfer.receivedAt ?? transfer.createdAt)}` : "Cancelled before sending, no stock moved"}</p>
									)}
								</div>
							</Card>
						);
					})}
				</div>
			)}

			{createOpen && <NewTransferDialog outletId={outletId} items={items} available={available} onClose={onCreateClose} />}
			<ConfirmDialog
				open={Boolean(cancelling)}
				onClose={() => setCancelling(null)}
				title={`Cancel ${cancelling?.no ?? "transfer"}?`}
				confirmLabel="Cancel transfer"
				tone="danger"
				onConfirm={async () => {
					if (!cancelling) return;
					try {
						await cancelTransfer(cancelling.id);
						toast({ title: `${cancelling.no} cancelled`, tone: "info" });
					} catch (failure) {
						toast({ title: "Could not cancel", description: (failure as Error).message, tone: "error" });
					}
					setCancelling(null);
				}}
			>
				The request is withdrawn. No stock has moved yet, so nothing else changes.
			</ConfirmDialog>
		</div>
	);
}
