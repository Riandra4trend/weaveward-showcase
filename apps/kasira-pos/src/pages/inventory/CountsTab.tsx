import { useLiveQuery } from "dexie-react-hooks";
import { ChevronRight, ClipboardList, Equal } from "lucide-react";
import { useId, useMemo, useState } from "react";
import { postStockCount } from "../../db/actions";
import { useCatalog } from "../../db/hooks";
import { db, type OutletId, type StockCount, type StockCountLine } from "../../db/schema";
import { fmtDateTime, rpSigned } from "../../lib/format";
import { useSession } from "../../state/session";
import { Dialog, useToast } from "../../ui/overlay";
import { Badge, Button, Card, clsx, EmptyState, Field, IconButton, MQ, SearchInput, Segmented, Textarea, useMediaQuery } from "../../ui/primitives";
import { fmtNum, fmtQty, fmtQtySigned, ListSkeleton, OUTLET_NAME, OutletSwitch, type StockItem, stockStatus, TableFrame, TD, TH, THead, TR, useStockLevels } from "./common";

type Scope = "all" | "ingredient" | "product" | "reorder";

function varianceTone(value: number): string {
	if (value > 0) return "text-brand-strong";
	if (value < 0) return "text-danger";
	return "text-ink-3";
}

function countTotals(count: StockCount, itemMap: Map<string, StockItem>) {
	let value = 0;
	let variances = 0;
	for (const line of count.lines) {
		const variance = line.counted - line.expected;
		if (variance) variances += 1;
		value += variance * (itemMap.get(line.itemId)?.cost ?? 0);
	}
	return { value: Math.round(value), variances };
}

function parseCount(text: string): number | undefined {
	if (!text.trim()) return undefined;
	const value = Number(text.replace(",", "."));
	return Number.isFinite(value) && value >= 0 ? value : undefined;
}

function CountSheet({ initialOutlet, items, onClose }: { initialOutlet: OutletId; items: StockItem[]; onClose: () => void }) {
	const session = useSession();
	const toast = useToast();
	const md = useMediaQuery(MQ.md);
	const noteId = useId();
	const [outletId, setOutletId] = useState(initialOutlet);
	const [scope, setScope] = useState<Scope>("all");
	const [query, setQuery] = useState("");
	const [counted, setCounted] = useState<Record<string, string>>({});
	const [note, setNote] = useState("");
	const [saving, setSaving] = useState(false);
	const levels = useStockLevels(outletId);

	const scoped = useMemo(
		() =>
			items.filter((item) => {
				if (scope === "ingredient" || scope === "product") return item.type === scope;
				if (scope === "reorder") {
					const level = levels?.get(item.id);
					return stockStatus(level?.qty ?? 0, level?.threshold ?? 0) !== "ok";
				}
				return true;
			}),
		[items, scope, levels],
	);
	const needle = query.trim().toLowerCase();
	const shown = scoped.filter((item) => !needle || item.name.toLowerCase().includes(needle));

	const lines: (StockCountLine & { item: StockItem })[] = [];
	for (const item of scoped) {
		const value = parseCount(counted[item.id] ?? "");
		if (value === undefined) continue;
		lines.push({ item, itemId: item.id, itemType: item.type, expected: levels?.get(item.id)?.qty ?? 0, counted: value });
	}
	const impact = lines.reduce((sum, line) => sum + (line.counted - line.expected) * line.item.cost, 0);
	const varianceCount = lines.filter((line) => Math.abs(line.counted - line.expected) > 0.001).length;

	const fillExpected = () => {
		setCounted((current) => {
			const next = { ...current };
			for (const item of shown) if (!next[item.id]?.trim()) next[item.id] = String(Math.max(0, levels?.get(item.id)?.qty ?? 0)).replace(".", ",");
			return next;
		});
	};

	const post = async () => {
		if (lines.length === 0) {
			toast({ title: "Nothing counted yet", description: "Enter at least one counted quantity before posting.", tone: "error" });
			return;
		}
		setSaving(true);
		try {
			const no = await postStockCount(
				outletId,
				lines.map(({ itemId, itemType, expected, counted: value }) => ({ itemId, itemType, expected, counted: value })),
				session.staffId,
				note.trim() || undefined,
			);
			toast({ title: `${no} posted`, description: `${lines.length} items counted at ${OUTLET_NAME[outletId]}, ${varianceCount} variances worth ${rpSigned(Math.round(impact))}.` });
			onClose();
		} catch (failure) {
			toast({ title: "Could not post the count", description: (failure as Error).message, tone: "error" });
		} finally {
			setSaving(false);
		}
	};

	const input = (item: StockItem, label: string) => (
		<div className="relative w-full md:w-36">
			<input
				inputMode="decimal"
				autoComplete="off"
				aria-label={label}
				placeholder="Not counted"
				value={counted[item.id] ?? ""}
				onChange={(event) => {
					const value = event.target.value.replace(/[^\d.,]/g, "");
					setCounted((current) => ({ ...current, [item.id]: value }));
				}}
				className="money h-11 w-full rounded-control border border-line-strong bg-white pr-12 pl-3 text-right text-base font-semibold text-ink shadow-xs placeholder:text-sm placeholder:font-normal placeholder:text-ink-4 hover:border-slate-400 focus:border-brand focus:ring-3 focus:ring-brand/20 focus:outline-none xl:h-10 xl:text-[15px]"
			/>
			<span aria-hidden className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-ink-4">
				{item.unit}
			</span>
		</div>
	);

	return (
		<Dialog
			open
			onClose={onClose}
			variant="responsive-right"
			width="56rem"
			title="Stock count"
			description="Count what is on the shelf. Expected quantities are live; only the items you fill in are posted."
			bodyClassName="px-0 py-0"
			footer={
				<div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
					<p className="text-sm text-ink-3">
						<span className="money font-semibold text-ink">{lines.length}</span> of {scoped.length} counted, {varianceCount} variances,{" "}
						<span className={clsx("money font-semibold", varianceTone(impact))}>{rpSigned(Math.round(impact))}</span>
					</p>
					<div className="flex gap-2">
						<Button onClick={onClose} className="flex-1 md:flex-none">
							Cancel
						</Button>
						<Button variant="primary" onClick={post} disabled={saving || lines.length === 0} className="flex-1 md:flex-none">
							Post count
						</Button>
					</div>
				</div>
			}
		>
			<div className="flex flex-col gap-3 border-b border-line bg-slate-50/70 px-4 py-4 md:px-5">
				<div className="flex flex-wrap items-center gap-2">
					<OutletSwitch
						value={outletId}
						onChange={(next) => {
							setOutletId(next);
							setCounted({});
						}}
					/>
					<Segmented
						label="Items to count"
						value={scope}
						onChange={setScope}
						className="no-scrollbar max-w-full overflow-x-auto"
						options={[
							{ value: "all", label: "All items" },
							{ value: "ingredient", label: "Ingredients" },
							{ value: "product", label: "Retail" },
							{ value: "reorder", label: "Low stock" },
						]}
					/>
				</div>
				<div className="flex flex-col gap-2 md:flex-row md:items-center">
					<SearchInput value={query} onChange={setQuery} label="Find an item in the count" placeholder="Find an item" className="md:max-w-xs md:flex-1" />
					<Button size="sm" variant="soft" icon={Equal} onClick={fillExpected} className="md:ml-auto">
						Fill blanks with expected
					</Button>
				</div>
			</div>

			{!levels ? (
				<ListSkeleton rows={8} />
			) : shown.length === 0 ? (
				<EmptyState icon={ClipboardList} title="No items in this selection">
					{scope === "reorder" ? `Nothing is low at ${OUTLET_NAME[outletId]} right now.` : "Try another search."}
				</EmptyState>
			) : md ? (
				<TableFrame label="Count sheet">
					<THead>
						<th className={TH}>Item</th>
						<th className={clsx(TH, "text-right")}>Expected</th>
						<th className={clsx(TH, "text-right")}>Counted</th>
						<th className={clsx(TH, "text-right")}>Variance</th>
						<th className={clsx(TH, "text-right")}>Value</th>
					</THead>
					<tbody>
						{shown.map((item) => {
							const expected = levels.get(item.id)?.qty ?? 0;
							const value = parseCount(counted[item.id] ?? "");
							const variance = value === undefined ? undefined : Math.round((value - expected) * 100) / 100;
							return (
								<tr key={item.id} className={clsx(TR, value !== undefined && "bg-brand-soft/40")}>
									<td className={TD}>
										<p className="font-semibold text-ink">{item.name}</p>
										<p className="text-[13px] text-ink-4">{item.group}</p>
									</td>
									<td className={clsx(TD, "money text-right whitespace-nowrap")}>
										{fmtNum(expected)} {item.unit}
									</td>
									<td className={clsx(TD, "text-right")}>
										<div className="flex justify-end">{input(item, `Counted ${item.name}`)}</div>
									</td>
									<td className={clsx(TD, "money text-right font-semibold whitespace-nowrap", variance === undefined ? "text-ink-4" : varianceTone(variance))}>
										{variance === undefined ? "Not counted" : variance === 0 ? "Matches" : fmtQtySigned(variance, item.unit)}
									</td>
									<td className={clsx(TD, "money text-right whitespace-nowrap", variance ? varianceTone(variance) : "text-ink-4")}>{variance ? rpSigned(Math.round(variance * item.cost)) : ""}</td>
								</tr>
							);
						})}
					</tbody>
				</TableFrame>
			) : (
				<ul className="divide-y divide-line">
					{shown.map((item) => {
						const expected = levels.get(item.id)?.qty ?? 0;
						const value = parseCount(counted[item.id] ?? "");
						const variance = value === undefined ? undefined : Math.round((value - expected) * 100) / 100;
						return (
							<li key={item.id} className={clsx("px-4 py-3", value !== undefined && "bg-brand-soft/40")}>
								<div className="flex items-start justify-between gap-3">
									<p className="font-semibold text-ink">{item.name}</p>
									<p className="money text-sm whitespace-nowrap text-ink-3">Expected {fmtQty(expected, item.unit)}</p>
								</div>
								<div className="mt-2 grid grid-cols-[1fr_auto] items-center gap-3">
									{input(item, `Counted ${item.name}`)}
									<p className={clsx("money text-right text-sm font-semibold", variance === undefined ? "text-ink-4" : varianceTone(variance))}>
										{variance === undefined ? "" : variance === 0 ? "Matches" : fmtQtySigned(variance, item.unit)}
										{variance ? <span className="block text-[13px] font-normal">{rpSigned(Math.round(variance * item.cost))}</span> : null}
									</p>
								</div>
							</li>
						);
					})}
				</ul>
			)}

			<div className="border-t border-line px-4 py-4 md:px-5">
				<Field label="Note" htmlFor={noteId} hint="Optional, saved with the count">
					<Textarea id={noteId} rows={2} value={note} onChange={(event) => setNote(event.target.value)} placeholder="Sunday close count, chiller and dry store" />
				</Field>
			</div>
		</Dialog>
	);
}

function CountDetail({ count, itemMap, onClose }: { count: StockCount; itemMap: Map<string, StockItem>; onClose: () => void }) {
	const catalog = useCatalog();
	const totals = countTotals(count, itemMap);
	return (
		<Dialog
			open
			onClose={onClose}
			variant="responsive-right"
			width="40rem"
			title={count.no}
			description={`${OUTLET_NAME[count.outletId]}, ${fmtDateTime(count.at)} by ${catalog.staffMap.get(count.staffId)?.name ?? "staff"}`}
		>
			<dl className="grid grid-cols-3 gap-px overflow-hidden rounded-card border border-line bg-line">
				{[
					{ label: "Items", value: String(count.lines.length) },
					{ label: "Variances", value: String(totals.variances) },
					{ label: "Value impact", value: rpSigned(totals.value) },
				].map((entry) => (
					<div key={entry.label} className="bg-white px-3 py-2.5">
						<dt className="text-[13px] text-ink-3">{entry.label}</dt>
						<dd className="money font-semibold text-ink">{entry.value}</dd>
					</div>
				))}
			</dl>
			{count.note && <p className="mt-3 rounded-control bg-slate-50 px-3 py-2 text-sm text-ink-2">{count.note}</p>}
			<ul className="mt-4 divide-y divide-line rounded-card border border-line">
				{count.lines.map((line) => {
					const item = itemMap.get(line.itemId);
					const variance = Math.round((line.counted - line.expected) * 100) / 100;
					return (
						<li key={line.itemId} className="flex items-center justify-between gap-3 px-3 py-2.5 text-sm">
							<div className="min-w-0">
								<p className="font-medium text-ink">{item?.name ?? line.itemId}</p>
								<p className="money text-[13px] text-ink-3">
									Expected {fmtQty(line.expected, item?.unit ?? "")}, counted {fmtQty(line.counted, item?.unit ?? "")}
								</p>
							</div>
							<div className={clsx("money text-right font-semibold whitespace-nowrap", varianceTone(variance))}>
								{variance === 0 ? "Matches" : fmtQtySigned(variance, item?.unit ?? "")}
								{variance !== 0 && <span className="block text-[13px] font-normal">{rpSigned(Math.round(variance * (item?.cost ?? 0)))}</span>}
							</div>
						</li>
					);
				})}
			</ul>
		</Dialog>
	);
}

export function CountsTab({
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
	const md = useMediaQuery(MQ.md);
	const [viewing, setViewing] = useState<StockCount | null>(null);
	const counts = useLiveQuery(() => db.counts.where("outletId").equals(outletId).reverse().sortBy("at"), [outletId]);

	return (
		<Card>
			{!counts ? (
				<ListSkeleton rows={4} />
			) : counts.length === 0 ? (
				<EmptyState icon={ClipboardList} title={`No counts at ${OUTLET_NAME[outletId]} yet`}>
					A weekly count keeps the ledger honest. Use Start count to walk the shelves and post the differences.
				</EmptyState>
			) : md ? (
				<TableFrame label={`Stock counts at ${OUTLET_NAME[outletId]}`}>
					<THead>
						<th className={TH}>Count</th>
						<th className={TH}>Counted by</th>
						<th className={clsx(TH, "text-right")}>Items</th>
						<th className={clsx(TH, "text-right")}>Variances</th>
						<th className={clsx(TH, "text-right")}>Value impact</th>
						<th className={TH}>
							<span className="sr-only">Open</span>
						</th>
					</THead>
					<tbody>
						{counts.map((count) => {
							const totals = countTotals(count, itemMap);
							return (
								<tr key={count.id} className={TR}>
									<td className={TD}>
										<button type="button" onClick={() => setViewing(count)} className="money font-semibold text-ink hover:text-brand-strong hover:underline">
											{count.no}
										</button>
										<p className="text-[13px] text-ink-4">{fmtDateTime(count.at)}</p>
									</td>
									<td className={TD}>{catalog.staffMap.get(count.staffId)?.name ?? "Staff"}</td>
									<td className={clsx(TD, "money text-right")}>{count.lines.length}</td>
									<td className={clsx(TD, "text-right")}>
										<Badge tone={totals.variances ? "warn" : "brand"}>{totals.variances ? `${totals.variances} items` : "None"}</Badge>
									</td>
									<td className={clsx(TD, "money text-right font-semibold", varianceTone(totals.value))}>{rpSigned(totals.value)}</td>
									<td className={clsx(TD, "text-right")}>
										<IconButton icon={ChevronRight} size="sm" label={`Open ${count.no}`} onClick={() => setViewing(count)} />
									</td>
								</tr>
							);
						})}
					</tbody>
				</TableFrame>
			) : (
				<ul className="divide-y divide-line">
					{counts.map((count) => {
						const totals = countTotals(count, itemMap);
						return (
							<li key={count.id}>
								<button type="button" onClick={() => setViewing(count)} className="flex w-full items-center gap-3 px-4 py-3.5 text-left active:bg-slate-100">
									<div className="min-w-0 flex-1">
										<p className="money font-semibold text-ink">{count.no}</p>
										<p className="text-sm text-ink-3">
											{fmtDateTime(count.at)}, {count.lines.length} items
										</p>
									</div>
									<div className="text-right">
										<p className={clsx("money font-semibold", varianceTone(totals.value))}>{rpSigned(totals.value)}</p>
										<p className="text-[13px] text-ink-3">{totals.variances} variances</p>
									</div>
									<ChevronRight aria-hidden className="size-5 text-ink-4" />
								</button>
							</li>
						);
					})}
				</ul>
			)}
			{viewing && <CountDetail count={viewing} itemMap={itemMap} onClose={() => setViewing(null)} />}
			{createOpen && <CountSheet initialOutlet={outletId} items={items} onClose={onCreateClose} />}
		</Card>
	);
}
