import { clsx } from "clsx";
import { useLiveQuery } from "dexie-react-hooks";
import { ArrowDownLeft, ArrowUpRight, ChevronRight, Clock, History, LockKeyhole, ReceiptText, Wallet } from "lucide-react";
import { useMemo, useState } from "react";
import type { ShiftSummary } from "../db/actions";
import { useCatalog, useOpenShift } from "../db/hooks";
import { db, PAYMENT_LABEL, type PaymentMethod, type Shift } from "../db/schema";
import { Page } from "../layout/AppShell";
import { addDays, fmtDate, fmtDateTime, fmtDay, fmtTime, num, pct, relativeTime, rp, rpSigned, startOfDay } from "../lib/format";
import { useSession } from "../state/session";
import { Avatar, Badge, Button, Card, CardHeader, EmptyState, PageHeader, Segmented, Skeleton } from "../ui/primitives";
import { CashEntryDialog, CloseShiftDialog, OpenShiftDialog } from "./shifts/dialogs";
import { duration, useShiftSummary, VarianceBadge } from "./shifts/shared";
import { ShiftReportDialog } from "./shifts/ShiftReport";

const METHODS: { method: PaymentMethod; color: string }[] = [
	{ method: "cash", color: "#059669" },
	{ method: "qris", color: "#0f172a" },
	{ method: "card", color: "#2563eb" },
	{ method: "ewallet", color: "#d97706" },
];

type Range = "7" | "30" | "60";

export default function Shifts() {
	const session = useSession();
	const catalog = useCatalog();
	const outlet = catalog.outletMap.get(session.outletId);
	const shift = useOpenShift(session.outletId);
	const summary = useShiftSummary(shift);
	const [dialog, setDialog] = useState<"open" | "close" | "in" | "out" | null>(null);
	const [report, setReport] = useState<{ shift: Shift; title?: string } | null>(null);

	const busyActions = shift ? (
		<>
			<Button icon={ArrowDownLeft} onClick={() => setDialog("in")}>
				Cash in
			</Button>
			<Button icon={ArrowUpRight} onClick={() => setDialog("out")}>
				Cash out
			</Button>
			<Button variant="dark" icon={LockKeyhole} disabled={!summary} onClick={() => setDialog("close")}>
				Close shift
			</Button>
		</>
	) : null;

	return (
		<Page>
			<PageHeader
				title="Shifts"
				eyebrow={outlet?.name}
				description="Open the cash drawer with a float, record cash in and out, and close with a counted total. Every figure comes from the orders rung up in the shift."
				actions={
					shift === null ? (
						<Button variant="primary" icon={Wallet} onClick={() => setDialog("open")}>
							Open shift
						</Button>
					) : (
						<div className="hidden flex-wrap gap-2 md:flex">{busyActions}</div>
					)
				}
			/>

			<div className="mt-6 grid gap-4 lg:grid-cols-5 lg:gap-6">
				<div className="min-w-0 lg:col-span-3">
					{shift === undefined || (shift && !summary) ? (
						<CurrentSkeleton />
					) : shift && summary ? (
						<CurrentShiftCard shift={shift} summary={summary} actions={busyActions} onReport={() => setReport({ shift })} />
					) : (
						<Card className="h-full">
							<EmptyState
								icon={Wallet}
								title={`No shift is open at ${outlet?.shortName ?? "this outlet"}`}
								action={
									<Button variant="primary" size="lg" icon={Wallet} onClick={() => setDialog("open")}>
										Open shift
									</Button>
								}
							>
								Open a shift with a starting float before taking cash in the register. Card, QRIS and e-wallet sales are tallied per shift too.
							</EmptyState>
						</Card>
					)}
				</div>
				<div className="min-w-0 lg:col-span-2">
					{shift && summary ? <DrawerCard shift={shift} summary={summary} /> : shift === null ? <LastShiftCard outletId={session.outletId} onOpen={(item) => setReport({ shift: item })} /> : <Card className="h-full p-5"><Skeleton className="h-48 w-full" /></Card>}
				</div>
			</div>

			<HistoryCard outletId={session.outletId} onOpen={(item) => setReport({ shift: item })} />

			{dialog === "open" && <OpenShiftDialog open onClose={() => setDialog(null)} outletId={session.outletId} />}
			{shift && summary && (
				<CashEntryDialog kind={dialog === "in" || dialog === "out" ? dialog : null} onClose={() => setDialog(null)} shift={shift} expected={summary.expected} />
			)}
			{dialog === "close" && shift && summary && (
				<CloseShiftDialog
					open
					onClose={() => setDialog(null)}
					shift={shift}
					summary={summary}
					onClosed={(closed) => {
						setDialog(null);
						setReport({ shift: closed, title: `Shift ${closed.no} closed` });
					}}
				/>
			)}
			<ShiftReportDialog shift={report?.shift ?? null} title={report?.title} onClose={() => setReport(null)} />
		</Page>
	);
}

function CurrentSkeleton() {
	return (
		<Card className="space-y-5 p-5">
			<Skeleton className="h-6 w-56" />
			<Skeleton className="h-4 w-72 max-w-full" />
			<div className="grid grid-cols-3 gap-3">
				<Skeleton className="h-20" />
				<Skeleton className="h-20" />
				<Skeleton className="h-20" />
			</div>
			<Skeleton className="h-24 w-full" />
		</Card>
	);
}

function CurrentShiftCard({ shift, summary, actions, onReport }: { shift: Shift; summary: ShiftSummary; actions: React.ReactNode; onReport: () => void }) {
	const catalog = useCatalog();
	const opener = catalog.staffMap.get(shift.staffId)?.name ?? "Unknown";
	const paid = METHODS.reduce((sum, item) => sum + summary.byMethod[item.method], 0);

	return (
		<Card className="overflow-hidden" aria-labelledby="current-shift">
			<div className="border-b border-line bg-gradient-to-br from-brand-soft via-white to-white px-4 py-4 md:px-5 md:py-5">
				<div className="flex flex-wrap items-start justify-between gap-3">
					<div className="min-w-0">
						<div className="flex flex-wrap items-center gap-2">
							<h2 id="current-shift" className="text-lg font-semibold text-ink">
								Current shift
							</h2>
							<Badge tone="brand" dot>
								Open
							</Badge>
						</div>
						<p className="money mt-0.5 text-sm text-ink-3">{shift.no}</p>
					</div>
					<Button size="sm" variant="ghost" icon={ReceiptText} onClick={onReport}>
						Live report
					</Button>
				</div>
				<div className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
					<div className="flex items-center gap-2.5">
						<Avatar name={opener} />
						<dl className="min-w-0">
							<dt className="text-ink-3">Opened by</dt>
							<dd className="truncate font-semibold text-ink">{opener}</dd>
						</dl>
					</div>
					<div className="flex items-center gap-2.5">
						<span className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-brand-strong ring-1 ring-line">
							<Clock aria-hidden className="size-4" />
						</span>
						<dl className="min-w-0">
							<dt className="text-ink-3">Opened at</dt>
							<dd className="font-semibold text-ink">
								{fmtTime(shift.openedAt)} <span className="font-normal text-ink-3">({duration(shift.openedAt, Date.now())} ago)</span>
							</dd>
						</dl>
					</div>
					<div className="flex items-center gap-2.5">
						<span className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-brand-strong ring-1 ring-line">
							<Wallet aria-hidden className="size-4" />
						</span>
						<dl className="min-w-0">
							<dt className="text-ink-3">Float</dt>
							<dd className="money font-semibold text-ink">{rp(shift.float)}</dd>
						</dl>
					</div>
				</div>
			</div>

			<div className="grid grid-cols-2 gap-px bg-line sm:grid-cols-3">
				<div className="bg-white px-4 py-4 md:px-5">
					<p className="text-sm text-ink-3">Orders</p>
					<p className="money mt-1 text-kpi font-bold text-ink">{num(summary.orderCount)}</p>
				</div>
				<div className="bg-white px-4 py-4 md:px-5">
					<p className="text-sm text-ink-3">Sales</p>
					<p className="money mt-1 text-kpi font-bold text-ink">{rp(summary.sales)}</p>
				</div>
				<div className="col-span-2 bg-white px-4 py-4 sm:col-span-1 md:px-5">
					<p className="text-sm text-ink-3">Expected in drawer</p>
					<p className="money mt-1 text-kpi font-bold text-brand-strong">{rp(summary.expected)}</p>
				</div>
			</div>

			<div className="border-t border-line px-4 py-4 md:px-5">
				<h3 className="text-sm font-semibold text-ink">By payment method</h3>
				<div className="mt-3 flex h-3 overflow-hidden rounded-full bg-slate-100" aria-hidden>
					{paid > 0 && METHODS.map((item) => <span key={item.method} style={{ width: `${(summary.byMethod[item.method] / paid) * 100}%`, background: item.color }} />)}
				</div>
				<ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 md:grid-cols-4">
					{METHODS.map((item) => (
						<li key={item.method} className="min-w-0">
							<p className="flex items-center gap-1.5 text-sm text-ink-3">
								<span aria-hidden className="size-2.5 rounded-full" style={{ background: item.color }} />
								{PAYMENT_LABEL[item.method]}
								<span className="text-ink-4">{paid ? pct(summary.byMethod[item.method] / paid, 0) : "0%"}</span>
							</p>
							<p className="money mt-0.5 font-semibold text-ink">{rp(summary.byMethod[item.method])}</p>
						</li>
					))}
				</ul>
			</div>

			<div className="grid grid-cols-1 gap-2 border-t border-line bg-slate-50/60 px-4 py-3 sm:grid-cols-3 md:hidden">{actions}</div>
		</Card>
	);
}

function DrawerCard({ shift, summary }: { shift: Shift; summary: ShiftSummary }) {
	const catalog = useCatalog();
	const lines = [
		{ label: "Opening float", value: rp(shift.float) },
		{ label: "Cash sales", value: `+${rp(summary.cashSales)}` },
		{ label: "Cash refunds", value: rpSigned(-summary.cashRefunds) },
		{ label: "Cash in", value: `+${rp(summary.cashIn)}` },
		{ label: "Cash out", value: rpSigned(-summary.cashOut) },
	];
	const entries = [...shift.cash].sort((a, b) => b.at - a.at);
	return (
		<Card className="h-full" aria-labelledby="drawer-card">
			<CardHeader id="drawer-card" title="Cash drawer" description="What should be in the till right now" icon={Wallet} />
			<dl className="mx-4 mt-4 space-y-2 text-[15px] md:mx-5">
				{lines.map((line) => (
					<div key={line.label} className="flex justify-between gap-3">
						<dt className="text-ink-3">{line.label}</dt>
						<dd className="money font-medium text-ink">{line.value}</dd>
					</div>
				))}
				<div className="flex justify-between gap-3 border-t border-line pt-2">
					<dt className="font-semibold text-ink">Expected drawer</dt>
					<dd className="money font-bold text-brand-strong">{rp(summary.expected)}</dd>
				</div>
			</dl>
			<div className="mt-5 border-t border-line px-4 pt-4 pb-4 md:px-5">
				<h3 className="text-sm font-semibold text-ink">Cash in and out</h3>
				{entries.length ? (
					<ul className="mt-2 divide-y divide-line">
						{entries.map((entry) => (
							<li key={entry.id} className="flex items-center gap-3 py-2.5">
								<span className={clsx("grid size-9 shrink-0 place-items-center rounded-full", entry.kind === "in" ? "bg-brand-soft text-brand-strong" : "bg-warn-soft text-warn")}>
									{entry.kind === "in" ? <ArrowDownLeft aria-hidden className="size-4" /> : <ArrowUpRight aria-hidden className="size-4" />}
								</span>
								<div className="min-w-0 flex-1">
									<p className="truncate text-[15px] font-medium text-ink">{entry.reason}</p>
									<p className="text-[13px] text-ink-3">
										{fmtTime(entry.at)}, {catalog.staffMap.get(entry.staffId)?.name ?? "Staff"}
									</p>
								</div>
								<p className={clsx("money shrink-0 font-semibold", entry.kind === "in" ? "text-brand-strong" : "text-ink")}>
									{entry.kind === "in" ? `+${rp(entry.amount)}` : rpSigned(-entry.amount)}
								</p>
							</li>
						))}
					</ul>
				) : (
					<p className="mt-2 rounded-control bg-slate-50 px-3 py-3 text-sm text-ink-3">No cash has gone in or out of the drawer this shift besides sales.</p>
				)}
			</div>
		</Card>
	);
}

function LastShiftCard({ outletId, onOpen }: { outletId: Shift["outletId"]; onOpen: (shift: Shift) => void }) {
	const catalog = useCatalog();
	const last = useLiveQuery(
		async () =>
			(await db.shifts
				.where("outletId")
				.equals(outletId)
				.filter((item) => item.status === "closed")
				.sortBy("closedAt"))
				.at(-1) ?? null,
		[outletId],
	);
	if (last === undefined) {
		return (
			<Card className="h-full space-y-3 p-5">
				<Skeleton className="h-5 w-40" />
				<Skeleton className="h-24 w-full" />
			</Card>
		);
	}
	return (
		<Card className="h-full" aria-labelledby="last-shift">
			<CardHeader id="last-shift" title="Last closed shift" icon={History} />
			{last ? (
				<div className="px-4 pt-3 pb-4 md:px-5">
					<p className="money text-sm text-ink-3">{last.no}</p>
					<dl className="mt-3 space-y-2 text-[15px]">
						<div className="flex justify-between gap-3">
							<dt className="text-ink-3">Closed</dt>
							<dd className="font-medium text-ink">{last.closedAt ? relativeTime(last.closedAt) : "Unknown"}</dd>
						</div>
						<div className="flex justify-between gap-3">
							<dt className="text-ink-3">Cashier</dt>
							<dd className="font-medium text-ink">{catalog.staffMap.get(last.staffId)?.name ?? "Unknown"}</dd>
						</div>
						<div className="flex justify-between gap-3">
							<dt className="text-ink-3">Counted</dt>
							<dd className="money font-medium text-ink">{rp(last.countedCash ?? 0)}</dd>
						</div>
						<div className="flex items-center justify-between gap-3">
							<dt className="text-ink-3">Variance</dt>
							<dd>
								<VarianceBadge shift={last} />
							</dd>
						</div>
					</dl>
					<Button className="mt-4" block icon={ReceiptText} onClick={() => onOpen(last)}>
						View report
					</Button>
				</div>
			) : (
				<p className="px-4 pt-3 pb-5 text-sm text-ink-3 md:px-5">This outlet has not closed a shift yet.</p>
			)}
		</Card>
	);
}

function HistoryCard({ outletId, onOpen }: { outletId: Shift["outletId"]; onOpen: (shift: Shift) => void }) {
	const catalog = useCatalog();
	const [range, setRange] = useState<Range>("30");
	const [onlyVariance, setOnlyVariance] = useState(false);
	const [limit, setLimit] = useState(20);

	const data = useLiveQuery(async () => {
		const from = startOfDay(addDays(Date.now(), -59));
		const [shifts, orders] = await Promise.all([
			db.shifts.where("openedAt").aboveOrEqual(from).filter((item) => item.outletId === outletId).toArray(),
			db.orders.where("at").aboveOrEqual(from).filter((order) => order.outletId === outletId).toArray(),
		]);
		const stats: Record<string, { orders: number; sales: number }> = {};
		for (const order of orders) {
			if (!order.shiftId) continue;
			const entry = (stats[order.shiftId] ??= { orders: 0, sales: 0 });
			entry.orders += 1;
			entry.sales += order.total;
		}
		return { shifts: shifts.sort((a, b) => b.openedAt - a.openedAt), stats };
	}, [outletId]);

	const rows = useMemo(() => {
		if (!data) return [];
		const from = startOfDay(addDays(Date.now(), -(Number(range) - 1)));
		return data.shifts.filter((item) => item.openedAt >= from && (!onlyVariance || (item.status === "closed" && item.countedCash !== item.expectedCash)));
	}, [data, range, onlyVariance]);

	const closed = rows.filter((item) => item.status === "closed");
	const net = closed.reduce((sum, item) => sum + (item.countedCash ?? 0) - (item.expectedCash ?? 0), 0);
	const balanced = closed.filter((item) => item.countedCash === item.expectedCash).length;
	const visible = rows.slice(0, limit);

	return (
		<Card className="mt-6" aria-labelledby="shift-history">
			<div className="flex flex-col gap-3 px-4 pt-4 md:px-5 md:pt-5 lg:flex-row lg:items-end lg:justify-between">
				<div>
					<h2 id="shift-history" className="flex items-center gap-2 text-base font-semibold text-ink">
						<History aria-hidden className="size-[18px] text-brand" />
						Shift history
					</h2>
					{data ? (
						<p className="mt-0.5 text-sm text-ink-3">
							{num(rows.length)} shifts, {balanced} balanced, net variance <span className={clsx("money font-semibold", net < 0 ? "text-danger" : net > 0 ? "text-[#92400e]" : "text-brand-strong")}>{net === 0 ? rp(0) : rpSigned(net)}</span>
						</p>
					) : (
						<Skeleton className="mt-1.5 h-4 w-64" />
					)}
				</div>
				<div className="flex flex-wrap items-center gap-2">
					<Segmented
						label="Date range"
						value={range}
						onChange={(value) => {
							setRange(value);
							setLimit(20);
						}}
						options={[
							{ value: "7", label: "7 days" },
							{ value: "30", label: "30 days" },
							{ value: "60", label: "60 days" },
						]}
					/>
					<Segmented
						label="Shifts to show"
						value={onlyVariance ? "variance" : "all"}
						onChange={(value) => {
							setOnlyVariance(value === "variance");
							setLimit(20);
						}}
						options={[
							{ value: "all", label: "All" },
							{ value: "variance", label: "With variance" },
						]}
					/>
				</div>
			</div>

			{!data ? (
				<div className="space-y-2 p-4 md:p-5">
					{Array.from({ length: 6 }, (_, index) => (
						<Skeleton key={index} className="h-12 w-full" />
					))}
				</div>
			) : rows.length === 0 ? (
				<EmptyState icon={History} title={onlyVariance ? "Every shift balanced" : "No shifts in this range"}>
					{onlyVariance ? "No drawer came up short or over in this period. Nicely counted." : "Shifts appear here once they are opened at this outlet."}
				</EmptyState>
			) : (
				<>
					<div className="mt-4 hidden overflow-x-auto md:block">
						<table className="w-full min-w-[60rem] text-left text-sm">
							<thead className="border-y border-line bg-slate-50 text-[13px] text-ink-3">
								<tr>
									<th scope="col" className="px-5 py-2.5 font-semibold">Shift</th>
									<th scope="col" className="px-3 py-2.5 font-semibold">Cashier</th>
									<th scope="col" className="px-3 py-2.5 font-semibold">Opened</th>
									<th scope="col" className="px-3 py-2.5 font-semibold">Closed</th>
									<th scope="col" className="px-3 py-2.5 text-right font-semibold">Orders</th>
									<th scope="col" className="px-3 py-2.5 text-right font-semibold">Sales</th>
									<th scope="col" className="px-3 py-2.5 text-right font-semibold">Expected</th>
									<th scope="col" className="px-3 py-2.5 text-right font-semibold">Counted</th>
									<th scope="col" className="px-5 py-2.5 font-semibold">Variance</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-line">
								{visible.map((item) => {
									const stat = data.stats[item.id] ?? { orders: 0, sales: 0 };
									return (
										<tr key={item.id} className="group cursor-pointer transition-colors hover:bg-slate-50" onClick={() => onOpen(item)}>
											<td className="px-5 py-3">
												<button
													type="button"
													onClick={(event) => {
														event.stopPropagation();
														onOpen(item);
													}}
													className="money rounded font-semibold text-brand-strong group-hover:underline"
													aria-label={`Open report for ${item.no}`}
												>
													{item.no}
												</button>
											</td>
											<td className="px-3 py-3 text-ink-2">{catalog.staffMap.get(item.staffId)?.name ?? "Unknown"}</td>
											<td className="px-3 py-3 whitespace-nowrap text-ink-2">{fmtDateTime(item.openedAt)}</td>
											<td className="px-3 py-3 whitespace-nowrap text-ink-2">{item.closedAt ? fmtTime(item.closedAt) : "Open"}</td>
											<td className="money px-3 py-3 text-right text-ink-2">{num(stat.orders)}</td>
											<td className="money px-3 py-3 text-right font-medium text-ink">{rp(stat.sales)}</td>
											<td className="money px-3 py-3 text-right text-ink-2">{item.expectedCash === undefined ? "Not closed" : rp(item.expectedCash)}</td>
											<td className="money px-3 py-3 text-right text-ink-2">{item.countedCash === undefined ? "Not closed" : rp(item.countedCash)}</td>
											<td className="px-5 py-3">
												<VarianceBadge shift={item} />
											</td>
										</tr>
									);
								})}
							</tbody>
						</table>
					</div>

					<ul className="mt-3 divide-y divide-line border-t border-line md:hidden">
						{visible.map((item) => {
							const stat = data.stats[item.id] ?? { orders: 0, sales: 0 };
							return (
								<li key={item.id}>
									<button type="button" onClick={() => onOpen(item)} className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-slate-50 active:bg-slate-100">
										<div className="min-w-0 flex-1">
											<div className="flex flex-wrap items-center gap-2">
												<span className="money text-[15px] font-semibold text-ink">{item.no}</span>
												<VarianceBadge shift={item} />
											</div>
											<p className="mt-0.5 text-sm text-ink-3">
												{catalog.staffMap.get(item.staffId)?.name ?? "Unknown"}, {fmtDay(item.openedAt)} {fmtTime(item.openedAt)}
												{item.closedAt ? ` to ${fmtTime(item.closedAt)}` : ""}
											</p>
											<p className="money mt-1 text-sm text-ink-2">
												{num(stat.orders)} orders, <span className="font-semibold text-ink">{rp(stat.sales)}</span>
											</p>
										</div>
										<ChevronRight aria-hidden className="size-5 shrink-0 text-ink-4" />
									</button>
								</li>
							);
						})}
					</ul>

					<div className="flex flex-col items-center gap-2 border-t border-line px-4 py-3 text-sm text-ink-3 sm:flex-row sm:justify-between md:px-5">
						<span>
							Showing {num(visible.length)} of {num(rows.length)} shifts since {fmtDate(startOfDay(addDays(Date.now(), -(Number(range) - 1))))}
						</span>
						{visible.length < rows.length && (
							<Button size="sm" onClick={() => setLimit((current) => current + 20)}>
								Show 20 more
							</Button>
						)}
					</div>
				</>
			)}
		</Card>
	);
}
