import clsx from "clsx";
import { ArrowRight, ChevronRight, ClipboardList, FilePlus2, FileText, Receipt, ShieldAlert, Truck, Wallet } from "lucide-react";
import { useMemo } from "react";
import { Link, useNavigate } from "react-router";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { SALESPEOPLE, TERRITORIES } from "../db/catalog";
import type { OrderStatus } from "../db/types";
import { outstanding, totals } from "../lib/calc";
import { AXIS, ChartTooltip, GRID } from "../lib/chart";
import { daysInMonth, diffDays, fmtDate, monthKey, shiftMonth, TODAY } from "../lib/dates";
import { AGING_BUCKETS } from "../lib/domain";
import { axisRp, num, pct, rp, rpShort } from "../lib/format";
import { aging, saleFacts, sumBy } from "../lib/metrics";
import { ORDER_STATUS } from "../lib/status";
import { useAttention } from "../state/attention";
import { useGuard } from "../state/guard";
import { useSession } from "../state/session";
import { useStore } from "../state/store";
import { Button } from "../ui/Button";
import { toneDot } from "../ui/Chip";
import { Card, CardHeader, Meter } from "../ui/kit";

const MONTH = monthKey(TODAY);
const DAY = Number(TODAY.slice(8, 10));
const DAYS = daysInMonth(TODAY);
const PACE = DAY / DAYS;

export function Dashboard() {
	const store = useStore();
	const { visible, user, role } = useSession();
	const attention = useAttention();
	const { guard } = useGuard();
	const navigate = useNavigate();
	const own = user.salespersonId;

	const data = useMemo(() => {
		const facts = saleFacts(store, (doc) => !own || doc.salespersonId === own);
		const month = facts.filter((f) => monthKey(f.date) === MONTH);
		const prev = facts.filter((f) => monthKey(f.date) === shiftMonth(MONTH, -1) && Number(f.date.slice(8, 10)) <= DAY);
		const revenue = month.reduce((s, f) => s + f.revenue, 0);
		const cost = month.reduce((s, f) => s + f.cost, 0);
		const prevRevenue = prev.reduce((s, f) => s + f.revenue, 0);
		const prevCost = prev.reduce((s, f) => s + f.cost, 0);
		const targets = store.targets.filter((t) => t.month === MONTH && (!own || t.salespersonId === own));
		const target = targets.reduce((s, t) => s + t.amount, 0);
		const byDay = sumBy(month, (f) => f.date, (f) => f.revenue);
		const series = Array.from({ length: DAYS }, (_, i) => {
			const day = `${MONTH}-${String(i + 1).padStart(2, "0")}`;
			return { day: i + 1, date: day, value: byDay.get(day) ?? 0 };
		});
		let running = 0;
		const cumulative = series.map((point) => {
			running += point.value;
			return { day: point.day, actual: point.day <= DAY ? running : null, target: Math.round((target * point.day) / DAYS) };
		});
		const spTerritory = new Map(SALESPEOPLE.map((s) => [s.id, s.territoryId]));
		const territoryRevenue = sumBy(month, (f) => spTerritory.get(f.salespersonId) ?? "", (f) => f.revenue);
		const territoryTarget = sumBy(targets, (t) => spTerritory.get(t.salespersonId) ?? "", (t) => t.amount);
		const territories = TERRITORIES.filter((t) => territoryTarget.has(t.id)).map((t) => ({ name: t.name, id: t.id, color: t.color, actual: territoryRevenue.get(t.id) ?? 0, target: territoryTarget.get(t.id) ?? 0 }));
		const customerRevenue = [...sumBy(month, (f) => f.customerId, (f) => f.revenue)].sort((a, b) => b[1] - a[1]).slice(0, 6);
		const skuRevenue = [...sumBy(month, (f) => f.productId, (f) => f.revenue)].sort((a, b) => b[1] - a[1]).slice(0, 6);
		const skuPieces = sumBy(month, (f) => f.productId, (f) => f.pieces);
		const invoices = visible(store.invoices);
		const ar = aging(invoices);
		const overdue = invoices
			.filter((i) => outstanding(i) > 0 && i.dueDate < TODAY)
			.sort((a, b) => a.dueDate.localeCompare(b.dueDate))
			.slice(0, 6);
		const orders = visible(store.orders).filter((o) => monthKey(o.date) === MONTH);
		const statusCounts = new Map<OrderStatus, number>();
		for (const o of orders) statusCounts.set(o.status, (statusCounts.get(o.status) ?? 0) + 1);
		return { revenue, cost, prevRevenue, prevCost, target, cumulative, territories, customerRevenue, skuRevenue, skuPieces, ar, overdue, orders, statusCounts };
	}, [store, own, visible]);

	const margin = data.revenue ? (data.revenue - data.cost) / data.revenue : 0;
	const prevMargin = data.prevRevenue ? (data.prevRevenue - data.prevCost) / data.prevRevenue : 0;
	const achieved = data.target ? data.revenue / data.target : 0;
	const projected = DAY ? (data.revenue / DAY) * DAYS : 0;
	const onPace = achieved >= PACE * 0.97;
	const openQuotes = visible(store.quotations).filter((q) => q.status === "sent" || q.status === "draft");
	const toFulfil = visible(store.orders).filter((o) => o.status === "confirmed" || o.status === "in_fulfilment");
	const unpaid = visible(store.invoices).filter((i) => outstanding(i) > 0);

	const pipeline = [
		{ key: "quotes", label: "Open quotes", count: openQuotes.length, value: openQuotes.reduce((s, q) => s + totals(q.lines, q.headerDiscountPct).total, 0), to: "/quotations?status=open", icon: FileText, tone: "text-primary-700 bg-primary-50" },
		{ key: "approval", label: "Need approval", count: attention.approvals.length, value: attention.approvals.reduce((s, o) => s + o.creditCheck.orderTotal, 0), to: "/orders?status=approval", icon: ShieldAlert, tone: "text-hold-700 bg-hold-50", alert: attention.approvals.length > 0 },
		{ key: "fulfil", label: "To fulfil", count: toFulfil.length, value: toFulfil.reduce((s, o) => s + totals(o.lines, o.headerDiscountPct).total, 0), to: "/orders?status=fulfil", icon: ClipboardList, tone: "text-primary-700 bg-primary-50", note: attention.backorders.length ? `${attention.backorders.length} with backorder` : undefined },
		{ key: "transit", label: "On the road", count: attention.inTransit.length, value: undefined, to: "/deliveries?status=transit", icon: Truck, tone: "text-primary-700 bg-primary-50", note: `${attention.toDispatch.length} to pick or dispatch` },
		{ key: "invoice", label: "To invoice", count: attention.toInvoice.length, value: undefined, to: "/invoices", icon: Receipt, tone: "text-ok-700 bg-ok-50" },
		{ key: "cash", label: "Unpaid invoices", count: unpaid.length, value: data.ar.total, to: "/invoices?status=unpaid", icon: Wallet, tone: "text-ok-700 bg-ok-50", note: `${rpShort(attention.overdueAmount)} overdue` },
	];

	const statusRows = (["pending_approval", "credit_hold", "confirmed", "in_fulfilment", "delivered", "invoiced", "cancelled"] as OrderStatus[]).map((status) => ({ status, count: data.statusCounts.get(status) ?? 0 }));
	const statusTotal = statusRows.reduce((s, r) => s + r.count, 0) || 1;

	return (
		<div className="space-y-5">
			<div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
				<div>
					<p className="text-sm font-medium text-primary-700">Tuesday 15 December 2026 · Month to date</p>
					<h1 className="text-title font-semibold text-ink-900">
						Good morning, {user.name.split(" ")[0]}
					</h1>
					<p className="mt-1 text-ink-600">{own ? "Your customers, orders and target." : role === "finance" ? "Cash, receivables and what needs posting today." : "PT Sinar Niaga Distribusi across both DCs and four territories."}</p>
				</div>
				<div className="flex gap-2">
					<Button icon={<FilePlus2 className="size-4" aria-hidden />} onClick={() => guard("quote", () => navigate("/quotations/new"))}>
						New quotation
					</Button>
					<Button variant="primary" icon={<ClipboardList className="size-4" aria-hidden />} onClick={() => guard("order", () => navigate("/orders/new"))}>
						New order
					</Button>
				</div>
			</div>

			<div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
				<section className="relative overflow-hidden rounded-2xl bg-nav p-5 text-white shadow-pop md:p-6" aria-labelledby="revenue-title">
					<div className="pointer-events-none absolute inset-0 opacity-60" aria-hidden style={{ background: "radial-gradient(120% 80% at 100% 0%, rgba(58,95,208,0.55) 0%, rgba(14,29,74,0) 60%)" }} />
					<div className="relative grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] md:items-end">
						<div>
							<h2 id="revenue-title" className="text-sm font-medium text-primary-200">
								Revenue month to date
							</h2>
							<p className="num mt-1 text-hero font-semibold">{rpShort(data.revenue)}</p>
							<p className="num mt-1 text-primary-100">
								of {rpShort(data.target)} target · <span className="font-semibold text-white">{pct(achieved, 0)}</span>
							</p>
							<div className="mt-4">
								<div className="relative h-2.5 rounded-full bg-white/15" role="meter" aria-label="Revenue against monthly target" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(achieved * 100)}>
									<div className="h-full rounded-full bg-[#5EEAD4] transition-[width] duration-700 ease-out" style={{ width: `${Math.min(1, achieved) * 100}%` }} />
									<div className="absolute -top-1 h-[18px] w-0.5 rounded bg-white" style={{ left: `${PACE * 100}%` }} aria-hidden />
								</div>
								<p className="mt-2 flex justify-between text-sm text-primary-100">
									<span>Day {DAY} of {DAYS}: pace line at {pct(PACE, 0)}</span>
									<span className={clsx("font-medium", onPace ? "text-[#5EEAD4]" : "text-hold-200")}>{onPace ? "On pace" : "Behind pace"}</span>
								</p>
							</div>
							<dl className="num mt-5 grid grid-cols-2 gap-4 border-t border-white/10 pt-4 text-sm">
								<div>
									<dt className="text-primary-200">Projected month end</dt>
									<dd className="text-base font-semibold">{rpShort(projected)}</dd>
								</div>
								<div>
									<dt className="text-primary-200">Same days last month</dt>
									<dd className="text-base font-semibold">{rpShort(data.prevRevenue)}</dd>
								</div>
							</dl>
						</div>
						<div className="h-44 md:h-52" aria-hidden>
							<ResponsiveContainer width="100%" height="100%">
								<AreaChart data={data.cumulative} margin={{ top: 8, right: 4, bottom: 0, left: 4 }} accessibilityLayer={false}>
									<defs>
										<linearGradient id="revFill" x1="0" x2="0" y1="0" y2="1">
											<stop offset="0%" stopColor="#5EEAD4" stopOpacity={0.45} />
											<stop offset="100%" stopColor="#5EEAD4" stopOpacity={0} />
										</linearGradient>
									</defs>
									<XAxis dataKey="day" tick={{ fill: "#BCCDF6", fontSize: 11 }} tickLine={false} axisLine={false} interval={6} />
									<YAxis hide domain={[0, "dataMax"]} />
									<Tooltip content={<ChartTooltip labelFormat={(label) => `${label} Dec`} />} cursor={{ stroke: "rgba(255,255,255,0.3)" }} />
									<Area type="monotone" dataKey="target" name="Target pace" stroke="#8EABEE" strokeDasharray="4 4" strokeWidth={1.5} fill="none" isAnimationActive={false} />
									<Area type="monotone" dataKey="actual" name="Revenue" stroke="#5EEAD4" strokeWidth={2.5} fill="url(#revFill)" connectNulls={false} isAnimationActive={false} />
								</AreaChart>
							</ResponsiveContainer>
						</div>
					</div>
				</section>

				<div className="grid grid-cols-2 gap-4">
					<Card className="p-4 md:p-5">
						<p className="text-sm text-ink-600">Gross margin MTD</p>
						<p className="num mt-1 text-metric font-semibold">{pct(margin)}</p>
						<p className={clsx("num mt-1 text-sm", margin >= prevMargin ? "text-ok-700" : "text-bad-700")}>
							{margin >= prevMargin ? "Up" : "Down"} {(Math.abs(margin - prevMargin) * 100).toFixed(1).replace(".", ",")} pts vs Nov
						</p>
						<p className="num mt-2 text-sm text-ink-600">{rpShort(data.revenue - data.cost)} gross profit</p>
					</Card>
					<Card className="p-4 md:p-5">
						<p className="text-sm text-ink-600">Receivables</p>
						<p className="num mt-1 text-metric font-semibold">{rpShort(data.ar.total)}</p>
						<p className="num mt-1 text-sm text-bad-700">{pct(data.ar.total ? (data.ar.total - data.ar.current) / data.ar.total : 0, 0)} overdue</p>
						<Meter className="mt-3" size="sm" value={data.ar.total ? data.ar.current / data.ar.total : 0} tone="ok" label="Share of receivables not yet due" />
					</Card>
					<Link to="/orders?status=approval" className="group rounded-xl bg-white p-4 shadow-card ring-1 ring-ink-200/70 transition-shadow hover:shadow-pop md:p-5">
						<p className="text-sm text-ink-600">Awaiting approval</p>
						<p className="num mt-1 text-metric font-semibold text-hold-700">{attention.approvals.length}</p>
						<p className="mt-1 flex items-center gap-1 text-sm font-medium text-primary-700">
							Review <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
						</p>
					</Link>
					<Card className="p-4 md:p-5">
						<p className="text-sm text-ink-600">Orders this month</p>
						<p className="num mt-1 text-metric font-semibold">{num(data.orders.length)}</p>
						<p className="num mt-1 text-sm text-ink-600">{rpShort(data.orders.reduce((s, o) => s + (o.status === "cancelled" ? 0 : totals(o.lines, o.headerDiscountPct).total), 0))} booked</p>
					</Card>
				</div>
			</div>

			<section aria-labelledby="pipeline-title">
				<h2 id="pipeline-title" className="sr-only">
					Order to cash pipeline
				</h2>
				<ol className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
					{pipeline.map((stage, index) => {
						const Icon = stage.icon;
						return (
							<li key={stage.key} className="relative">
								<Link to={stage.to} className={clsx("group flex h-full flex-col rounded-xl bg-white p-4 shadow-card ring-1 transition-[box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:shadow-pop", stage.alert ? "ring-hold-200" : "ring-ink-200/70")}>
									<span className="flex items-center justify-between">
										<span className={clsx("grid size-9 place-items-center rounded-lg", stage.tone)}>
											<Icon className="size-[18px]" aria-hidden />
										</span>
										<span className="num text-xs font-medium text-ink-500">{String(index + 1).padStart(2, "0")}</span>
									</span>
									<span className="mt-3 text-sm text-ink-600">{stage.label}</span>
									<span className="num text-xl font-semibold text-ink-900">{num(stage.count)}</span>
									<span className="num mt-auto pt-1 text-sm text-ink-600">{stage.value !== undefined ? rpShort(stage.value) : stage.note}</span>
									{stage.value !== undefined && stage.note && <span className="num text-sm text-ink-600">{stage.note}</span>}
								</Link>
								{index < pipeline.length - 1 && <ChevronRight className="absolute -right-3 top-1/2 z-10 hidden size-5 -translate-y-1/2 rounded-full bg-canvas text-ink-400 xl:block" aria-hidden />}
							</li>
						);
					})}
				</ol>
			</section>

			<div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3">
				<Card>
					<CardHeader title="Sales by territory" subtitle="Month to date against target" action={<Link to="/targets" className="inline-flex min-h-10 items-center text-sm font-medium text-primary-700 hover:underline md:min-h-0">Targets</Link>} />
					<div className="space-y-4 p-4 md:p-5">
						{data.territories.map((t) => {
							const ratio = t.target ? t.actual / t.target : 0;
							return (
								<div key={t.id}>
									<div className="flex items-baseline justify-between gap-2">
										<span className="flex items-center gap-2 font-medium text-ink-900">
											<span className="size-2.5 rounded-sm" style={{ background: t.color }} aria-hidden />
											{t.name}
										</span>
										<span className="num text-sm text-ink-600">
											<span className="font-semibold text-ink-900">{rpShort(t.actual)}</span> / {rpShort(t.target)}
										</span>
									</div>
									<Meter className="mt-2" value={ratio} marker={PACE} tone={ratio >= PACE * 0.97 ? "ok" : "hold"} label={`${t.name} against target`} />
								</div>
							);
						})}
						<p className="text-sm text-ink-600">The thin line marks where the month should be today.</p>
					</div>
				</Card>

				<Card>
					<CardHeader title="Receivables aging" subtitle={`${rpShort(data.ar.total)} open as of ${fmtDate(TODAY)}`} action={<Link to="/reports/aging" className="inline-flex min-h-10 items-center text-sm font-medium text-primary-700 hover:underline md:min-h-0">Report</Link>} />
					<div className="h-60 px-2 pb-3 pt-2">
						<ResponsiveContainer width="100%" height="100%">
							<BarChart data={AGING_BUCKETS.map((b) => ({ name: b.short, value: data.ar[b.key], color: b.color }))} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
								<CartesianGrid {...GRID} />
								<XAxis dataKey="name" {...AXIS} />
								<YAxis {...AXIS} tickFormatter={axisRp} width={56} />
								<Tooltip content={<ChartTooltip />} cursor={{ fill: "#F5F7FA" }} />
								<Bar dataKey="value" name="Outstanding" radius={[6, 6, 0, 0]} isAnimationActive={false}>
									{AGING_BUCKETS.map((b) => (
										<Cell key={b.key} fill={b.color} />
									))}
								</Bar>
							</BarChart>
						</ResponsiveContainer>
					</div>
				</Card>

				<Card className="lg:col-span-2 xl:col-span-1">
					<CardHeader title="Orders by status" subtitle={`${num(data.orders.length)} orders placed in December`} action={<Link to="/orders" className="inline-flex min-h-10 items-center text-sm font-medium text-primary-700 hover:underline md:min-h-0">Orders</Link>} />
					<div className="p-4 md:p-5">
						<div className="flex h-3 overflow-hidden rounded-full bg-ink-100" aria-hidden>
							{statusRows.map((row) => (
								<div key={row.status} className={toneDot(ORDER_STATUS[row.status].tone)} style={{ width: `${(row.count / statusTotal) * 100}%` }} />
							))}
						</div>
						<ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2">
							{statusRows.map((row) => (
								<li key={row.status} className="flex items-center justify-between gap-2">
									<span className="flex min-w-0 items-center gap-2 text-ink-700">
										<span className={clsx("size-2.5 shrink-0 rounded-sm", toneDot(ORDER_STATUS[row.status].tone))} aria-hidden />
										<span className="truncate">{ORDER_STATUS[row.status].label}</span>
									</span>
									<span className="num font-semibold text-ink-900">{row.count}</span>
								</li>
							))}
						</ul>
					</div>
				</Card>
			</div>

			<div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3">
				<RankCard
					title="Top customers"
					subtitle="Revenue month to date"
					rows={data.customerRevenue.map(([id, value]) => ({ id, label: store.customerById.get(id)?.name ?? id, sub: store.customerById.get(id)?.segment ?? "", value, to: `/customers/${id}` }))}
				/>
				<RankCard
					title="Top SKUs"
					subtitle="Revenue month to date"
					rows={data.skuRevenue.map(([id, value]) => {
						const product = store.productById.get(id);
						return { id, label: product?.name ?? id, sub: `${num(Math.round((data.skuPieces.get(id) ?? 0) / (product?.caseQty ?? 1)))} ctn`, value, to: `/products/${id}` };
					})}
				/>
				<Card className="overflow-hidden lg:col-span-2 xl:col-span-1">
					<CardHeader title="Overdue invoices" subtitle={`${num(attention.overdue.length)} invoices, ${rpShort(attention.overdueAmount)}`} action={<Link to="/invoices?status=overdue" className="inline-flex min-h-10 items-center text-sm font-medium text-primary-700 hover:underline md:min-h-0">All overdue</Link>} />
					<ul className="mt-3 divide-y divide-ink-100 border-t border-ink-100">
						{data.overdue.map((invoice) => {
							const days = diffDays(TODAY, invoice.dueDate);
							return (
								<li key={invoice.id}>
									<Link to={`/invoices/${invoice.id}`} className="flex items-center gap-3 px-4 py-2.5 hover:bg-ink-50 md:px-5">
										<span className="min-w-0 flex-1">
											<span className="num block text-sm font-medium text-ink-900">{invoice.number}</span>
											<span className="block truncate text-sm text-ink-600">{store.customerById.get(invoice.customerId)?.name}</span>
										</span>
										<span className="text-right">
											<span className="num block text-sm font-semibold text-ink-900">{rp(outstanding(invoice))}</span>
											<span className={clsx("num block text-xs font-medium", days > 60 ? "text-bad-700" : "text-hold-700")}>{days} days late</span>
										</span>
									</Link>
								</li>
							);
						})}
					</ul>
				</Card>
			</div>
		</div>
	);
}

function RankCard({ title, subtitle, rows }: { title: string; subtitle: string; rows: { id: string; label: string; sub: string; value: number; to: string }[] }) {
	const max = rows[0]?.value ?? 1;
	return (
		<Card>
			<CardHeader title={title} subtitle={subtitle} />
			<ol className="space-y-3 p-4 md:p-5">
				{rows.map((row, index) => (
					<li key={row.id}>
						<Link to={row.to} className="group block rounded-md">
							<span className="flex items-baseline justify-between gap-3">
								<span className="flex min-w-0 items-baseline gap-2">
									<span className="num w-4 shrink-0 text-sm text-ink-500">{index + 1}</span>
									<span className="truncate font-medium text-ink-900 group-hover:text-primary-800 group-hover:underline">{row.label}</span>
								</span>
								<span className="num shrink-0 text-sm font-semibold text-ink-900">{rpShort(row.value)}</span>
							</span>
							<span className="ml-6 mt-1.5 flex items-center gap-2">
								<span className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink-100">
									<span className="block h-full rounded-full bg-primary-700" style={{ width: `${(row.value / max) * 100}%` }} />
								</span>
								<span className="num w-24 shrink-0 truncate text-right text-xs text-ink-600">{row.sub}</span>
							</span>
						</Link>
					</li>
				))}
			</ol>
		</Card>
	);
}


