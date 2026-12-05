import Dexie from "dexie";
import { useLiveQuery } from "dexie-react-hooks";
import { Download, ScrollText } from "lucide-react";
import { useId, useState } from "react";
import { useCatalog } from "../../db/hooks";
import { db, MOVEMENT_LABEL, type Movement, type MovementReason, type OutletId } from "../../db/schema";
import { downloadCsv, fmtDate, fmtTime, isoDay, num } from "../../lib/format";
import { Badge, Button, Card, clsx, EmptyState, Field, MQ, Select, useMediaQuery } from "../../ui/primitives";
import { fmtQty, fmtQtySigned, ListSkeleton, OUTLET_NAME, type StockItem, TableFrame, TD, TH, THead, TR } from "./common";

const PAGE = 50;

const REASON_TONE: Record<MovementReason, "neutral" | "brand" | "warn" | "danger" | "info" | "dark"> = {
	sale: "neutral",
	refund: "info",
	adjustment: "info",
	waste: "danger",
	"transfer-out": "warn",
	"transfer-in": "brand",
	receive: "brand",
	count: "dark",
};

/** Newest-first ledger rows for one outlet, optionally narrowed to an item or a reason. */
async function loadLedger(outletId: OutletId, itemId: string, reason: string, limit: number): Promise<{ rows: Movement[]; total: number }> {
	if (itemId) {
		const all = await db.movements
			.where("itemId")
			.equals(itemId)
			.filter((movement) => movement.outletId === outletId && (!reason || movement.reason === reason))
			.toArray();
		all.sort((a, b) => b.at - a.at || (b.id ?? 0) - (a.id ?? 0));
		return { rows: all.slice(0, limit), total: all.length };
	}
	const query = () =>
		db.movements
			.where("[outletId+at]")
			.between([outletId, Dexie.minKey], [outletId, Dexie.maxKey])
			.reverse()
			.filter((movement) => !reason || movement.reason === reason);
	const [rows, total] = await Promise.all([query().limit(limit).toArray(), query().count()]);
	return { rows, total };
}

export function LedgerTab({ outletId, items, itemMap }: { outletId: OutletId; items: StockItem[]; itemMap: Map<string, StockItem> }) {
	const catalog = useCatalog();
	const md = useMediaQuery(MQ.md);
	const ids = { item: useId(), reason: useId() };
	const [itemId, setItemId] = useState("");
	const [reason, setReason] = useState("");
	const [limit, setLimit] = useState(PAGE);
	const data = useLiveQuery(() => loadLedger(outletId, itemId, reason, limit), [outletId, itemId, reason, limit]);

	const staffName = (id: string) => catalog.staffMap.get(id)?.name ?? "System";
	const exportRows = () => {
		if (!data) return;
		downloadCsv(`kasira-ledger-${outletId}-${isoDay(Date.now())}.csv`, [
			["Date", "Time", "Item", "Reason", "Reference", "Quantity", "Unit", "Balance", "Staff", "Note"],
			...data.rows.map((row) => {
				const item = itemMap.get(row.itemId);
				return [isoDay(row.at), fmtTime(row.at), item?.name ?? row.itemId, MOVEMENT_LABEL[row.reason], row.ref, row.qty, item?.unit ?? "", row.balance, staffName(row.staffId), row.note ?? ""];
			}),
		]);
	};

	return (
		<Card>
			<div className="grid gap-3 border-b border-line p-4 md:grid-cols-[minmax(0,18rem)_minmax(0,14rem)_1fr] md:items-end md:p-5">
				<Field label="Item" htmlFor={ids.item}>
					<Select
						id={ids.item}
						value={itemId}
						onChange={(event) => {
							setItemId(event.target.value);
							setLimit(PAGE);
						}}
					>
						<option value="">All items</option>
						{items.map((item) => (
							<option key={item.id} value={item.id}>
								{item.name}
							</option>
						))}
					</Select>
				</Field>
				<Field label="Reason" htmlFor={ids.reason}>
					<Select
						id={ids.reason}
						value={reason}
						onChange={(event) => {
							setReason(event.target.value);
							setLimit(PAGE);
						}}
					>
						<option value="">All reasons</option>
						{(Object.keys(MOVEMENT_LABEL) as MovementReason[]).map((key) => (
							<option key={key} value={key}>
								{MOVEMENT_LABEL[key]}
							</option>
						))}
					</Select>
				</Field>
				<div className="flex items-center justify-between gap-3 md:justify-end">
					<p className="text-sm text-ink-3">{data ? `${num(data.total)} movements at ${OUTLET_NAME[outletId]}` : "Loading movements"}</p>
					<Button size="sm" icon={Download} onClick={exportRows} disabled={!data?.rows.length}>
						Export CSV
					</Button>
				</div>
			</div>

			{!data || !catalog.ready ? (
				<ListSkeleton rows={8} />
			) : data.rows.length === 0 ? (
				<EmptyState icon={ScrollText} title="No movements match">
					Every sale, delivery, transfer, count and adjustment lands here. Try another item or reason.
				</EmptyState>
			) : md ? (
				<TableFrame label={`Stock ledger at ${OUTLET_NAME[outletId]}`}>
					<THead>
						<th className={TH}>Date</th>
						<th className={TH}>Item</th>
						<th className={TH}>Reason</th>
						<th className={clsx(TH, "hidden lg:table-cell")}>Reference</th>
						<th className={clsx(TH, "text-right")}>Qty</th>
						<th className={clsx(TH, "text-right")}>Balance</th>
						<th className={clsx(TH, "hidden xl:table-cell")}>Staff</th>
					</THead>
					<tbody>
						{data.rows.map((row) => {
							const item = itemMap.get(row.itemId);
							const unit = item?.unit ?? "";
							return (
								<tr key={row.id} className={TR}>
									<td className={clsx(TD, "whitespace-nowrap")}>
										<p className="text-ink">{fmtDate(row.at)}</p>
										<p className="money text-[13px] text-ink-4">{fmtTime(row.at)}</p>
									</td>
									<td className={TD}>
										<p className="font-semibold text-ink">{item?.name ?? row.itemId}</p>
										{row.note && <p className="max-w-64 truncate text-[13px] text-ink-4">{row.note}</p>}
										<p className="text-[13px] text-ink-4 lg:hidden">{row.ref}</p>
									</td>
									<td className={TD}>
										<Badge tone={REASON_TONE[row.reason]}>{MOVEMENT_LABEL[row.reason]}</Badge>
									</td>
									<td className={clsx(TD, "money hidden max-w-48 truncate lg:table-cell")}>{row.ref}</td>
									<td className={clsx(TD, "money text-right font-semibold whitespace-nowrap", row.qty > 0 ? "text-brand-strong" : row.qty < 0 ? "text-danger" : "")}>{fmtQtySigned(row.qty, unit)}</td>
									<td className={clsx(TD, "money text-right whitespace-nowrap text-ink")}>{fmtQty(row.balance, unit)}</td>
									<td className={clsx(TD, "hidden whitespace-nowrap xl:table-cell")}>{staffName(row.staffId)}</td>
								</tr>
							);
						})}
					</tbody>
				</TableFrame>
			) : (
				<ul className="divide-y divide-line">
					{data.rows.map((row) => {
						const item = itemMap.get(row.itemId);
						const unit = item?.unit ?? "";
						return (
							<li key={row.id} className="flex items-start justify-between gap-3 px-4 py-3">
								<div className="min-w-0">
									<p className="font-semibold text-ink">{item?.name ?? row.itemId}</p>
									<p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-ink-3">
										<Badge tone={REASON_TONE[row.reason]}>{MOVEMENT_LABEL[row.reason]}</Badge>
										<span>
											{fmtDate(row.at)}, {fmtTime(row.at)}
										</span>
									</p>
									<p className="mt-1 truncate text-[13px] text-ink-4">
										{row.ref}, {staffName(row.staffId)}
									</p>
								</div>
								<div className="text-right">
									<p className={clsx("money font-semibold whitespace-nowrap", row.qty > 0 ? "text-brand-strong" : "text-danger")}>{fmtQtySigned(row.qty, unit)}</p>
									<p className="money text-[13px] whitespace-nowrap text-ink-3">Bal. {fmtQty(row.balance, unit)}</p>
								</div>
							</li>
						);
					})}
				</ul>
			)}

			{data && data.rows.length > 0 && (
				<div className="flex flex-col items-center gap-2 border-t border-line px-4 py-4 md:flex-row md:justify-between md:px-5">
					<p className="text-[13px] text-ink-3">
						Showing {num(data.rows.length)} of {num(data.total)}, newest first
					</p>
					{data.rows.length < data.total && (
						<Button onClick={() => setLimit((current) => current + PAGE)} className="w-full md:w-auto">
							Load {Math.min(PAGE, data.total - data.rows.length)} more
						</Button>
					)}
				</div>
			)}
		</Card>
	);
}
