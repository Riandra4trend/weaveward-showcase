import { useLiveQuery } from "dexie-react-hooks";
import { ArrowRight, Gauge, Minus, PackageSearch, Plus, SlidersHorizontal } from "lucide-react";
import { useId, useMemo, useState } from "react";
import { adjustStock, setThreshold } from "../../db/actions";
import { useCatalog } from "../../db/hooks";
import { db, type OutletId, type StockLevel } from "../../db/schema";
import { rp } from "../../lib/format";
import { useSession } from "../../state/session";
import { Dialog, useToast } from "../../ui/overlay";
import { Button, Card, clsx, EmptyState, Field, IconButton, MQ, SearchInput, Segmented, Select, Textarea, useMediaQuery } from "../../ui/primitives";
import { Chip, ChipRow, fmtQty, ListSkeleton, OUTLET_NAME, QtyInput, rpUnit, StockBadge, StockGauge, type StockItem, type StockStatus, stockStatus, TableFrame, TD, TH, THead, TR } from "./common";

type StatusFilter = "all" | "reorder" | "out";
type TypeFilter = "all" | "ingredient" | "product";

const SEVERITY = { out: 0, low: 1, ok: 2 } as const;

type AdjustReason = "waste" | "breakage" | "correction" | "sampling" | "found";
const REASONS: { value: AdjustReason; label: string; hint: string; ledger: "waste" | "adjustment"; directions: ("add" | "remove")[] }[] = [
	{ value: "waste", label: "Waste", hint: "Spoiled, expired or spilled", ledger: "waste", directions: ["remove"] },
	{ value: "breakage", label: "Breakage", hint: "Damaged packaging or dropped goods", ledger: "waste", directions: ["remove"] },
	{ value: "correction", label: "Correction", hint: "Fixing a miscount or a wrong entry", ledger: "adjustment", directions: ["add", "remove"] },
	{ value: "sampling", label: "Sampling", hint: "Tastings, staff training or dial-in", ledger: "waste", directions: ["remove"] },
	{ value: "found", label: "Found", hint: "Stock that turned up in the back room", ledger: "adjustment", directions: ["add"] },
];

interface Row {
	item: StockItem;
	qty: number;
	threshold: number;
	status: StockStatus;
	value: number;
}

function AdjustDialog({ row, outletId, onClose }: { row: Row; outletId: OutletId; onClose: () => void }) {
	const session = useSession();
	const toast = useToast();
	const ids = { qty: useId(), reason: useId(), note: useId() };
	const [direction, setDirection] = useState<"add" | "remove">("remove");
	const [qty, setQty] = useState(0);
	const [reason, setReason] = useState<AdjustReason>("waste");
	const [note, setNote] = useState("");
	const [error, setError] = useState("");
	const [saving, setSaving] = useState(false);
	const { item } = row;
	const options = REASONS.filter((option) => option.directions.includes(direction));
	const picked = REASONS.find((option) => option.value === reason) ?? REASONS[0];
	const delta = direction === "add" ? qty : -qty;
	const after = Math.round((row.qty + delta) * 100) / 100;

	const changeDirection = (next: "add" | "remove") => {
		setDirection(next);
		setError("");
		if (!REASONS.find((option) => option.value === reason)?.directions.includes(next)) setReason(next === "add" ? "found" : "waste");
	};

	const save = async () => {
		if (qty <= 0) return setError("Enter a quantity above 0");
		if (direction === "remove" && qty > row.qty) return setError(`Only ${fmtQty(Math.max(0, row.qty), item.unit)} on hand at ${OUTLET_NAME[outletId]}`);
		setSaving(true);
		try {
			const text = `${picked?.label ?? "Adjustment"}${note.trim() ? `: ${note.trim()}` : ""}`;
			await adjustStock(outletId, item.id, item.type, delta, picked?.ledger ?? "adjustment", text, session.staffId);
			toast({ title: `${item.name} adjusted`, description: `${fmtQty(row.qty, item.unit)} to ${fmtQty(after, item.unit)} at ${OUTLET_NAME[outletId]}, logged as ${picked?.label.toLowerCase()}` });
			onClose();
		} catch (failure) {
			toast({ title: "Could not adjust stock", description: (failure as Error).message, tone: "error" });
		} finally {
			setSaving(false);
		}
	};

	return (
		<Dialog
			open
			onClose={onClose}
			variant="responsive"
			width="32rem"
			title={`Adjust ${item.name}`}
			description={`${OUTLET_NAME[outletId]}, ${fmtQty(row.qty, item.unit)} on hand`}
			footer={
				<div className="flex justify-end gap-2">
					<Button onClick={onClose} className="flex-1 md:flex-none">
						Cancel
					</Button>
					<Button variant="primary" onClick={save} disabled={saving} className="flex-1 md:flex-none">
						{direction === "add" ? "Add stock" : "Remove stock"}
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
				<Segmented
					label="Adjustment direction"
					value={direction}
					onChange={changeDirection}
					size="lg"
					className="w-full"
					options={[
						{ value: "remove", label: "Remove stock", icon: Minus },
						{ value: "add", label: "Add stock", icon: Plus },
					]}
				/>
				<div className="grid gap-4 md:grid-cols-2">
					<Field label="Quantity" htmlFor={ids.qty} error={error} hint={item.type === "ingredient" ? `Pack: ${item.packLabel}` : "Units"}>
						<QtyInput
							id={ids.qty}
							value={qty}
							unit={item.unit}
							invalid={Boolean(error)}
							onChange={(value) => {
								setQty(value);
								setError("");
							}}
						/>
					</Field>
					<Field label="Reason" htmlFor={ids.reason} hint={picked?.hint}>
						<Select id={ids.reason} value={reason} onChange={(event) => setReason(event.target.value as AdjustReason)}>
							{options.map((option) => (
								<option key={option.value} value={option.value}>
									{option.label}
								</option>
							))}
						</Select>
					</Field>
				</div>
				<Field label="Note" htmlFor={ids.note} hint="Optional, saved on the ledger row">
					<Textarea id={ids.note} rows={2} value={note} onChange={(event) => setNote(event.target.value)} placeholder="Two cartons past their date after the weekend" />
				</Field>
				<div className="flex items-center justify-between gap-3 rounded-card bg-slate-50 px-4 py-3">
					<div>
						<p className="text-[13px] text-ink-3">On hand</p>
						<p className="money font-semibold text-ink">{fmtQty(row.qty, item.unit)}</p>
					</div>
					<ArrowRight aria-hidden className="size-5 text-ink-4" />
					<div className="text-right">
						<p className="text-[13px] text-ink-3">After adjustment</p>
						<p className={clsx("money font-semibold", after < 0 ? "text-danger" : "text-ink")}>{fmtQty(after, item.unit)}</p>
					</div>
					<div className="hidden text-right md:block">
						<p className="text-[13px] text-ink-3">Value</p>
						<p className={clsx("money font-semibold", delta < 0 ? "text-danger" : "text-brand-strong")}>
							{delta < 0 ? "-" : "+"}
							{rp(Math.abs(delta) * item.cost)}
						</p>
					</div>
				</div>
			</form>
		</Dialog>
	);
}

function ThresholdDialog({ row, outletId, onClose }: { row: Row; outletId: OutletId; onClose: () => void }) {
	const catalog = useCatalog();
	const toast = useToast();
	const inputId = useId();
	const [value, setValue] = useState(row.threshold);
	const { item } = row;
	const usage = useLiveQuery(async () => {
		const since = Date.now() - 14 * 86_400_000;
		const rows = await db.movements
			.where("[outletId+at]")
			.between([outletId, since], [outletId, Date.now() + 60_000])
			.filter((movement) => movement.itemId === item.id && movement.reason === "sale")
			.toArray();
		return rows.reduce((sum, movement) => sum - movement.qty, 0) / 14;
	}, [outletId, item.id]);
	const lead = (item.supplierId ? catalog.supplierMap.get(item.supplierId)?.leadDays : undefined) ?? 3;
	const suggestion = usage ? Math.ceil(usage * (lead + 2)) : 0;

	const save = async () => {
		await setThreshold(outletId, item.id, item.type, Math.max(0, value));
		toast({ title: "Reorder point saved", description: `${item.name} at ${OUTLET_NAME[outletId]} flags low at ${fmtQty(value, item.unit)}` });
		onClose();
	};

	return (
		<Dialog
			open
			onClose={onClose}
			variant="responsive"
			width="28rem"
			title="Set reorder point"
			description={`${item.name} at ${OUTLET_NAME[outletId]}`}
			footer={
				<div className="flex justify-end gap-2">
					<Button onClick={onClose} className="flex-1 md:flex-none">
						Cancel
					</Button>
					<Button variant="primary" onClick={save} className="flex-1 md:flex-none">
						Save threshold
					</Button>
				</div>
			}
		>
			<form
				noValidate
				className="flex flex-col gap-4"
				onSubmit={(event) => {
					event.preventDefault();
					void save();
				}}
			>
				<Field label="Flag as low at" htmlFor={inputId} hint="The item shows as Low and appears in purchase suggestions at or under this level">
					<QtyInput id={inputId} value={value} unit={item.unit} onChange={setValue} />
				</Field>
				<div className="rounded-card border border-line bg-slate-50 p-4 text-sm">
					{usage === undefined ? (
						<p className="text-ink-3">Reading the last 14 days of sales...</p>
					) : usage > 0 ? (
						<>
							<p className="text-ink-2">
								Uses about <span className="money font-semibold text-ink">{fmtQty(Math.round(usage * 10) / 10, item.unit)}</span> a day. With a {lead}-day lead time plus two days of buffer, reorder at{" "}
								<span className="money font-semibold text-ink">{fmtQty(suggestion, item.unit)}</span>.
							</p>
							<Button size="sm" variant="soft" className="mt-3" onClick={() => setValue(suggestion)}>
								Use suggestion
							</Button>
						</>
					) : (
						<p className="text-ink-3">No sales of this item in the last 14 days, so there is no usage-based suggestion.</p>
					)}
				</div>
			</form>
		</Dialog>
	);
}

export function StockTab({ outletId, items, levels }: { outletId: OutletId; items: StockItem[]; levels: Map<string, StockLevel> | undefined }) {
	const catalog = useCatalog();
	const md = useMediaQuery(MQ.md);
	const [query, setQuery] = useState("");
	const [status, setStatus] = useState<StatusFilter>("all");
	const [type, setType] = useState<TypeFilter>("all");
	const [adjusting, setAdjusting] = useState<Row | null>(null);
	const [thresholding, setThresholding] = useState<Row | null>(null);

	const rows = useMemo<Row[]>(() => {
		if (!levels) return [];
		return items
			.map((item) => {
				const level = levels.get(item.id);
				const qty = level?.qty ?? 0;
				const threshold = level?.threshold ?? 0;
				return { item, qty, threshold, status: stockStatus(qty, threshold), value: Math.max(0, qty) * item.cost };
			})
			.sort((a, b) => SEVERITY[a.status] - SEVERITY[b.status] || a.item.name.localeCompare(b.item.name));
	}, [items, levels]);

	const needle = query.trim().toLowerCase();
	const byType = rows.filter((row) => (type === "all" || row.item.type === type) && (!needle || row.item.name.toLowerCase().includes(needle)));
	const visible = byType.filter((row) => status === "all" || (status === "out" ? row.status === "out" : row.status !== "ok"));
	const visibleValue = visible.reduce((sum, row) => sum + row.value, 0);

	if (!levels || !catalog.ready) {
		return (
			<Card>
				<ListSkeleton rows={8} />
			</Card>
		);
	}

	const supplierName = (row: Row) => (row.item.supplierId ? catalog.supplierMap.get(row.item.supplierId)?.name : undefined);

	return (
		<Card>
			<div className="flex flex-col gap-3 border-b border-line p-4 md:p-5">
				<div className="flex flex-col gap-3 md:flex-row md:items-center">
					<SearchInput value={query} onChange={setQuery} label="Search stock items" placeholder="Search ingredients and retail items" className="md:max-w-sm md:flex-1" />
					<Segmented
						label="Item type"
						value={type}
						onChange={setType}
						className="md:ml-auto"
						options={[
							{ value: "all", label: "All" },
							{ value: "ingredient", label: "Ingredients" },
							{ value: "product", label: "Retail" },
						]}
					/>
				</div>
				<ChipRow label="Filter by stock status">
					<Chip active={status === "all"} onClick={() => setStatus("all")} count={byType.length}>
						All items
					</Chip>
					<Chip active={status === "reorder"} onClick={() => setStatus("reorder")} count={byType.filter((row) => row.status !== "ok").length}>
						Low stock
					</Chip>
					<Chip active={status === "out"} onClick={() => setStatus("out")} count={byType.filter((row) => row.status === "out").length}>
						Out of stock
					</Chip>
				</ChipRow>
			</div>

			{visible.length === 0 ? (
				<EmptyState icon={PackageSearch} title={status === "all" ? "No items match" : "Nothing needs reordering"}>
					{status === "all" ? "Try a different search or item type." : `Every item in this view is above its reorder point at ${OUTLET_NAME[outletId]}.`}
				</EmptyState>
			) : md ? (
				<TableFrame label={`Stock at ${OUTLET_NAME[outletId]}`}>
					<THead>
						<th className={TH}>Item</th>
						<th className={clsx(TH, "text-right")}>On hand</th>
						<th className={clsx(TH, "hidden text-right lg:table-cell")}>Reorder at</th>
						<th className={TH}>Status</th>
						<th className={clsx(TH, "hidden text-right xl:table-cell")}>Avg cost</th>
						<th className={clsx(TH, "text-right")}>Value</th>
						<th className={clsx(TH, "text-right")}>
							<span className="sr-only">Actions</span>
						</th>
					</THead>
					<tbody>
						{visible.map((row) => (
							<tr key={row.item.id} className={TR}>
								<td className={TD}>
									<p className="font-semibold text-ink">{row.item.name}</p>
									<p className="text-[13px] text-ink-4">
										{row.item.group}
										{supplierName(row) && <span className="hidden lg:inline"> · {supplierName(row)}</span>}
									</p>
								</td>
								<td className={clsx(TD, "text-right")}>
									<p className="money font-semibold whitespace-nowrap text-ink">{fmtQty(row.qty, row.item.unit)}</p>
									<div className="mt-1.5 ml-auto w-24">
										<StockGauge qty={row.qty} threshold={row.threshold} />
									</div>
								</td>
								<td className={clsx(TD, "money hidden text-right whitespace-nowrap lg:table-cell")}>{fmtQty(row.threshold, row.item.unit)}</td>
								<td className={TD}>
									<StockBadge status={row.status} />
								</td>
								<td className={clsx(TD, "money hidden text-right whitespace-nowrap xl:table-cell")}>{rpUnit(row.item.cost, row.item.unit)}</td>
								<td className={clsx(TD, "money text-right font-semibold whitespace-nowrap text-ink")}>{rp(row.value)}</td>
								<td className={clsx(TD, "text-right")}>
									<div className="flex justify-end gap-1">
										<Button size="sm" variant="secondary" icon={SlidersHorizontal} onClick={() => setAdjusting(row)}>
											Adjust
										</Button>
										<IconButton icon={Gauge} size="sm" label={`Set reorder point for ${row.item.name}`} onClick={() => setThresholding(row)} />
									</div>
								</td>
							</tr>
						))}
					</tbody>
				</TableFrame>
			) : (
				<ul className="divide-y divide-line">
					{visible.map((row) => (
						<li key={row.item.id} className="px-4 py-3.5">
							<div className="flex items-start justify-between gap-3">
								<div className="min-w-0">
									<p className="font-semibold text-ink">{row.item.name}</p>
									<p className="text-sm text-ink-3">{row.item.group}</p>
								</div>
								<StockBadge status={row.status} />
							</div>
							<div className="mt-2.5 flex items-end justify-between gap-3">
								<div>
									<p className="money text-lg font-bold text-ink">{fmtQty(row.qty, row.item.unit)}</p>
									<p className="text-[13px] text-ink-3">Reorder at {fmtQty(row.threshold, row.item.unit)}</p>
								</div>
								<p className="money text-right text-sm font-semibold text-ink-2">{rp(row.value)}</p>
							</div>
							<div className="mt-2">
								<StockGauge qty={row.qty} threshold={row.threshold} />
							</div>
							<div className="mt-3 flex gap-2">
								<Button size="sm" icon={SlidersHorizontal} className="flex-1" onClick={() => setAdjusting(row)}>
									Adjust
								</Button>
								<Button size="sm" icon={Gauge} className="flex-1" onClick={() => setThresholding(row)}>
									Reorder point
								</Button>
							</div>
						</li>
					))}
				</ul>
			)}
			{visible.length > 0 && (
				<div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-3 text-[13px] text-ink-3 md:px-5">
					<span>
						{visible.length} items at {OUTLET_NAME[outletId]}
					</span>
					<span>
						Value in view <span className="money font-semibold text-ink">{rp(visibleValue)}</span>
					</span>
				</div>
			)}

			{adjusting && <AdjustDialog key={adjusting.item.id} row={adjusting} outletId={outletId} onClose={() => setAdjusting(null)} />}
			{thresholding && <ThresholdDialog key={thresholding.item.id} row={thresholding} outletId={outletId} onClose={() => setThresholding(null)} />}
		</Card>
	);
}
