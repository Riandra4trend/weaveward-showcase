import { Banknote, Clock3, Coins, Info, PieChart as PieIcon, ReceiptText, ShoppingBag, TrendingUp, Trophy, UsersRound } from "lucide-react";
import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, ComposedChart, Line, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { PAYMENT_LABEL, type PaymentMethod, ROLE_LABEL } from "../../db/schema";
import { downloadCsv, num, num1, pct, rp, rpCompact } from "../../lib/format";
import { change } from "../../lib/metrics";
import { Avatar, Badge, clsx, EmptyState, MQ, SearchInput, Segmented, Stat, useMediaQuery } from "../../ui/primitives";
import { hourRange, type Report, type Totals } from "./metrics";
import { AXIS_TICK, CHART, ChartTooltip, type Column, ExportButton, MarginBadge, ReportCard, ReportTable } from "./parts";

export interface SectionProps {
	report: Report;
	/** CSV filename for a section: kasira-<section>-<from>-<to>.csv */
	file: (section: string) => string;
}

const PAYMENT_COLOR: Record<PaymentMethod, string> = {
	qris: CHART.brand,
	cash: CHART.slateDark,
	card: CHART.sky,
	ewallet: CHART.amber,
};

/** Stat trend against the previous period; hidden when there is nothing to compare with. */
function trend(current: number, previous: number | undefined) {
	return previous && previous > 0 ? { value: change(current, previous) } : undefined;
}

/* Overview */

export function OverviewSection({ report, file, previous, periodLabel }: SectionProps & { previous: Totals | null; periodLabel: string }) {
	const md = useMediaQuery(MQ.md);
	const { totals } = report;
	const avg = totals.transactions ? Math.round(totals.net / totals.transactions) : 0;
	const prevAvg = previous?.transactions ? Math.round(previous.net / previous.transactions) : 0;
	const margin = totals.net > 0 ? totals.profit / totals.net : 0;
	const titles = useMemo(() => new Map(report.series.map((row) => [row.key, row.title])), [report.series]);
	const labels = useMemo(() => new Map(report.series.map((row) => [row.key, row.label])), [report.series]);
	const hint = previous ? `vs previous ${periodLabel}` : undefined;
	const best = report.products.slice(0, 5);
	const topNet = best[0]?.net ?? 0;
	const busiest = useMemo(() => {
		const slots: { weekday: string; hour: number; orders: number; net: number }[] = [];
		report.heat.orders.forEach((row, day) =>
			row.forEach((orders, column) => {
				const hour = report.heat.hours[column];
				const weekday = report.heat.weekdays[day];
				if (orders > 0 && hour !== undefined && weekday) slots.push({ weekday, hour, orders, net: report.heat.net[day]?.[column] ?? 0 });
			}),
		);
		return slots.sort((a, b) => b.orders - a.orders).slice(0, 5);
	}, [report.heat]);
	const peakOrders = busiest[0]?.orders ?? 0;

	const exportSeries = () =>
		downloadCsv(file(report.hourly ? "sales-by-hour" : "sales-by-day"), [
			[report.hourly ? "Hour" : "Date", "Transactions", "Gross sales", "Discounts", "Net sales", "COGS", "Gross profit", "Refunded"],
			...report.series.map((row) => [report.hourly ? row.title : row.key, row.orders, row.gross, row.discounts, row.net, row.cost, row.profit, row.refunded]),
		]);

	const summary: { label: string; value: number; tone?: "minus" | "plus" | "total"; hint?: string }[] = [
		{ label: "Gross sales", value: totals.gross, hint: "List price of everything rung up" },
		{ label: "Discounts", value: -totals.discounts, tone: "minus", hint: "Promotions, manual discounts and points" },
		{ label: "Refunds", value: -totals.refundedNet, tone: "minus", hint: `${num(totals.refundCount)} refunds, net of tax and service` },
		{ label: "Net sales", value: totals.net, tone: "total" },
		{ label: "Service charge", value: totals.service, tone: "plus" },
		{ label: "PPN", value: totals.tax, tone: "plus" },
		{ label: "Collected", value: totals.net + totals.service + totals.tax, tone: "total", hint: "What customers paid, after refunds" },
	];

	return (
		<div className="flex flex-col gap-4 md:gap-6">
			<div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
				<Stat label="Net sales" value={rp(totals.net)} icon={Banknote} trend={trend(totals.net, previous?.net)} hint={hint ?? `${num(totals.items)} items sold`} />
				<Stat label="Transactions" value={num(totals.transactions)} icon={ReceiptText} trend={trend(totals.transactions, previous?.transactions)} hint={hint ?? "Excludes fully refunded"} />
				<Stat label="Average basket" value={rp(avg)} icon={ShoppingBag} trend={trend(avg, prevAvg)} hint={hint ?? "Net sales per transaction"} />
				<Stat label="Gross profit" value={rp(totals.profit)} icon={TrendingUp} trend={trend(totals.profit, previous?.profit)} hint={`${pct(margin)} margin`} />
			</div>

			<div className="grid gap-4 md:gap-6 xl:grid-cols-3">
				<ReportCard
					className="xl:col-span-2"
					title={report.hourly ? "Sales by hour" : "Sales by day"}
					description="Net sales after discounts and refunds, with the number of transactions"
					action={<ExportButton onClick={exportSeries} />}
				>
					<div className="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-ink-3">
						<span className="inline-flex items-center gap-1.5">
							<span aria-hidden className="size-2.5 rounded-sm bg-brand" />
							Net sales
						</span>
						<span className="inline-flex items-center gap-1.5">
							<span aria-hidden className="h-0.5 w-3 rounded-full" style={{ background: CHART.amber }} />
							Transactions{md ? " (right axis)" : ""}
						</span>
					</div>
					<div role="img" aria-label={`${report.hourly ? "Hourly" : "Daily"} net sales chart. Total ${rp(totals.net)} over ${num(totals.transactions)} transactions.`}>
						<ResponsiveContainer width="100%" height={md ? 300 : 240}>
							<ComposedChart data={report.series} margin={{ top: 8, right: md ? 0 : 4, bottom: 0, left: 0 }}>
								<CartesianGrid vertical={false} stroke={CHART.grid} />
								<XAxis
									dataKey="key"
									tickFormatter={(value: string) => labels.get(value) ?? value}
									tick={AXIS_TICK}
									tickLine={false}
									axisLine={{ stroke: CHART.grid }}
									interval="preserveStartEnd"
									minTickGap={18}
								/>
								<YAxis yAxisId="net" tick={AXIS_TICK} tickFormatter={(value: number) => rpCompact(value)} tickLine={false} axisLine={false} width={md ? 76 : 64} />
								<YAxis yAxisId="orders" orientation="right" hide={!md} tick={AXIS_TICK} tickLine={false} axisLine={false} width={36} allowDecimals={false} />
								<Tooltip
									cursor={{ fill: "rgb(5 150 105 / 0.07)" }}
									content={(props) => (
										<ChartTooltip
											active={props.active}
											label={props.label}
											payload={props.payload}
											title={(label) => titles.get(String(label)) ?? label}
											format={(value, key) => (key === "orders" ? `${num(value)} orders` : rp(value))}
										/>
									)}
								/>
								<Bar yAxisId="net" dataKey="net" name="Net sales" fill={CHART.brand} radius={[4, 4, 0, 0]} maxBarSize={32} isAnimationActive={false} />
								<Line yAxisId="orders" dataKey="orders" name="Transactions" type="monotone" stroke={CHART.amber} strokeWidth={2} dot={false} activeDot={{ r: 4 }} isAnimationActive={false} />
							</ComposedChart>
						</ResponsiveContainer>
					</div>
				</ReportCard>

				<ReportCard title="Sales summary" description="How gross sales become what was collected">
					<dl className="flex flex-col">
						{summary.map((row) => (
							<div
								key={row.label}
								className={clsx("flex items-start justify-between gap-3 py-2.5", row.tone === "total" ? "border-t border-line-strong" : "border-t border-line first:border-t-0")}
							>
								<dt className="min-w-0">
									<span className={clsx("text-[15px]", row.tone === "total" ? "font-semibold text-ink" : "text-ink-2")}>{row.label}</span>
									{row.hint && <span className="block text-[13px] text-ink-4">{row.hint}</span>}
								</dt>
								<dd className={clsx("money shrink-0 text-[15px]", row.tone === "total" ? "font-bold text-ink" : row.tone === "minus" ? "text-danger" : "font-medium text-ink")}>
									{row.tone === "minus" ? `-${rp(Math.abs(row.value))}` : row.tone === "plus" ? `+${rp(row.value)}` : rp(row.value)}
								</dd>
							</div>
						))}
						<div className="mt-1 flex items-center justify-between gap-3 rounded-lg bg-brand-soft px-3 py-2.5">
							<dt className="text-sm font-medium text-brand-deep">COGS {rp(totals.cost)}</dt>
							<dd className="money text-sm font-semibold text-brand-deep">Profit {rp(totals.profit)}</dd>
						</div>
					</dl>
				</ReportCard>
			</div>

			<div className="grid gap-4 md:grid-cols-2 md:gap-6">
				<ReportCard title="Best sellers" description="Top five products by net sales" icon={Trophy}>
					<ol className="flex flex-col gap-3">
						{best.map((row, index) => (
							<li key={row.id} className="flex items-center gap-3">
								<span className="grid size-8 shrink-0 place-items-center rounded-full bg-slate-100 text-sm font-semibold text-ink-2">{index + 1}</span>
								<div className="min-w-0 flex-1">
									<div className="flex items-baseline justify-between gap-3">
										<p className="truncate text-[15px] font-medium text-ink">{row.name}</p>
										<p className="money shrink-0 text-[15px] font-semibold text-ink">{rp(row.net)}</p>
									</div>
									<div className="mt-1.5 flex items-center gap-2">
										<div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
											<div className="h-full rounded-full bg-brand" style={{ width: `${topNet ? Math.max(4, (row.net / topNet) * 100) : 0}%` }} />
										</div>
										<span className="money w-16 shrink-0 text-right text-[13px] text-ink-3">{num(row.qty)} sold</span>
									</div>
								</div>
							</li>
						))}
					</ol>
				</ReportCard>
				<ReportCard title="Busiest hours" description="Weekday and hour slots with the most transactions" icon={Clock3}>
					<ol className="flex flex-col gap-3">
						{busiest.map((slot) => (
							<li key={`${slot.weekday}-${slot.hour}`} className="flex items-center gap-3">
								<span className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand-strong">
									<Clock3 aria-hidden className="size-4" />
								</span>
								<div className="min-w-0 flex-1">
									<div className="flex items-baseline justify-between gap-3">
										<p className="truncate text-[15px] font-medium text-ink">
											{slot.weekday}, {hourRange(slot.hour)}
										</p>
										<p className="money shrink-0 text-[15px] font-semibold text-ink">{num(slot.orders)} orders</p>
									</div>
									<div className="mt-1.5 flex items-center gap-2">
										<div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
											<div className="h-full rounded-full" style={{ width: `${peakOrders ? (slot.orders / peakOrders) * 100 : 0}%`, background: CHART.amber }} />
										</div>
										<span className="money w-20 shrink-0 text-right text-[13px] text-ink-3">{rpCompact(slot.net)}</span>
									</div>
								</div>
							</li>
						))}
					</ol>
				</ReportCard>
			</div>
		</div>
	);
}

/* Products */

export function ProductsSection({ report, file }: SectionProps) {
	const [query, setQuery] = useState("");
	const rows = useMemo(() => {
		const needle = query.trim().toLowerCase();
		return needle ? report.products.filter((row) => row.name.toLowerCase().includes(needle) || row.categoryName.toLowerCase().includes(needle)) : report.products;
	}, [query, report.products]);
	const sum = (pick: (row: (typeof rows)[number]) => number) => rows.reduce((total, row) => total + pick(row), 0);
	const net = sum((row) => row.net);
	const cost = sum((row) => row.cost);

	const columns: Column<(typeof rows)[number]>[] = [
		{
			key: "name",
			label: "Product",
			phoneHidden: true,
			sort: (row) => row.name,
			render: (row) => (
				<span className="flex min-w-0 items-center gap-2.5">
					<span aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ background: row.color }} />
					<span className="min-w-0">
						<span className="block truncate font-medium text-ink">{row.name}</span>
						<span className="block text-[13px] text-ink-3">{row.categoryName}</span>
					</span>
				</span>
			),
		},
		{ key: "qty", label: "Qty sold", align: "right", sort: (row) => row.qty, render: (row) => num(row.qty), total: num(sum((row) => row.qty)) },
		{ key: "net", label: "Net sales", align: "right", sort: (row) => row.net, render: (row) => rp(row.net), total: rp(net) },
		{ key: "cost", label: "COGS", align: "right", sort: (row) => row.cost, render: (row) => rp(row.cost), total: rp(cost) },
		{ key: "profit", label: "Gross profit", align: "right", sort: (row) => row.profit, render: (row) => rp(row.profit), total: rp(net - cost) },
		{ key: "margin", label: "Margin", align: "right", sort: (row) => row.margin, render: (row) => <MarginBadge value={row.margin} />, total: pct(net > 0 ? (net - cost) / net : 0) },
	];

	const exportCsv = () =>
		downloadCsv(file("products"), [
			["Product", "Category", "Qty sold", "Gross sales", "Net sales", "COGS", "Gross profit", "Margin %"],
			...rows.map((row) => [row.name, row.categoryName, row.qty, row.gross, row.net, row.cost, row.profit, (row.margin * 100).toFixed(1)]),
		]);

	return (
		<ReportCard
			title="Sales by product"
			description={`${num(rows.length)} products sold. Net sales and COGS are after refunds.`}
			action={<ExportButton onClick={exportCsv} />}
			bodyClassName="px-4 pt-4 pb-4 md:px-5 md:pb-0"
		>
			<SearchInput value={query} onChange={setQuery} placeholder="Search products or categories" label="Search products" className="mb-4 md:max-w-sm" />
			{rows.length ? (
				<ReportTable
					rows={rows}
					columns={columns}
					rowKey={(row) => row.id}
					caption="Sales by product"
					defaultSort={{ key: "net", dir: "desc" }}
					phoneTitle={(row) => row.name}
					phoneMeta={(row) => <MarginBadge value={row.margin} />}
					totalLabel={query ? "Total, filtered" : "Total"}
					minWidth="46rem"
				/>
			) : (
				<EmptyState icon={ShoppingBag} title="No products match">
					Try another name, or clear the search to see every product sold in this period.
				</EmptyState>
			)}
		</ReportCard>
	);
}

/* Categories */

export function CategoriesSection({ report, file }: SectionProps) {
	const md = useMediaQuery(MQ.md);
	const rows = report.categories;
	const height = Math.max(180, rows.length * (md ? 44 : 40) + 32);
	const exportCsv = () =>
		downloadCsv(file("categories"), [
			["Category", "Qty sold", "Gross sales", "Net sales", "Share of net sales %"],
			...rows.map((row) => [row.name, row.qty, row.gross, row.net, (row.share * 100).toFixed(1)]),
		]);
	const columns: Column<(typeof rows)[number]>[] = [
		{
			key: "name",
			label: "Category",
			phoneHidden: true,
			sort: (row) => row.name,
			render: (row) => (
				<span className="flex items-center gap-2.5 font-medium">
					<span aria-hidden className="size-2.5 rounded-full" style={{ background: row.color }} />
					{row.name}
				</span>
			),
		},
		{ key: "qty", label: "Qty sold", align: "right", sort: (row) => row.qty, render: (row) => num(row.qty), total: num(rows.reduce((sum, row) => sum + row.qty, 0)) },
		{ key: "gross", label: "Gross sales", align: "right", sort: (row) => row.gross, render: (row) => rp(row.gross), total: rp(report.totals.gross) },
		{ key: "net", label: "Net sales", align: "right", sort: (row) => row.net, render: (row) => rp(row.net), total: rp(report.totals.net) },
		{
			key: "share",
			label: "Share",
			align: "right",
			sort: (row) => row.share,
			render: (row) => (
				<span className="inline-flex items-center justify-end gap-2">
					<span aria-hidden className="hidden h-1.5 w-16 overflow-hidden rounded-full bg-slate-100 lg:block">
						<span className="block h-full rounded-full bg-brand" style={{ width: `${row.share * 100}%` }} />
					</span>
					{pct(row.share)}
				</span>
			),
			total: pct(rows.length ? 1 : 0, 0),
		},
	];

	return (
		<div className="grid gap-4 md:gap-6 xl:grid-cols-5">
			<ReportCard className="xl:col-span-2" title="Net sales by category" description="After discounts and refunds">
				<div role="img" aria-label={`Bar chart of net sales by category. Largest: ${rows[0]?.name ?? "none"}, ${rp(rows[0]?.net ?? 0)}.`}>
					<ResponsiveContainer width="100%" height={height}>
						<BarChart data={rows} layout="vertical" margin={{ top: 0, right: 8, bottom: 0, left: 0 }}>
							<CartesianGrid horizontal={false} stroke={CHART.grid} />
							<XAxis type="number" tick={AXIS_TICK} tickFormatter={(value: number) => rpCompact(value)} tickLine={false} axisLine={false} />
							<YAxis type="category" dataKey="name" tick={AXIS_TICK} tickLine={false} axisLine={false} width={md ? 112 : 96} />
							<Tooltip
								cursor={{ fill: "rgb(5 150 105 / 0.07)" }}
								content={(props) => <ChartTooltip active={props.active} label={props.label} payload={props.payload} format={(value) => rp(value)} />}
							/>
							<Bar dataKey="net" name="Net sales" fill={CHART.brand} radius={[0, 4, 4, 0]} maxBarSize={26} isAnimationActive={false} />
						</BarChart>
					</ResponsiveContainer>
				</div>
			</ReportCard>
			<ReportCard className="xl:col-span-3" title="Category table" description="Quantity, gross and net sales per category" action={<ExportButton onClick={exportCsv} />} bodyClassName="px-4 pt-4 pb-4 md:px-5 md:pb-0">
				<ReportTable rows={rows} columns={columns} rowKey={(row) => row.id} caption="Sales by category" defaultSort={{ key: "net", dir: "desc" }} phoneTitle={(row) => row.name} minWidth="34rem" />
			</ReportCard>
		</div>
	);
}

/* Payments */

export function PaymentsSection({ report, file }: SectionProps) {
	const md = useMediaQuery(MQ.md);
	const rows = report.payments;
	const chartRows = rows.filter((row) => row.net > 0).map((row) => ({ ...row, label: PAYMENT_LABEL[row.method], fill: PAYMENT_COLOR[row.method] }));
	const total = rows.reduce((sum, row) => sum + row.net, 0);
	const count = rows.reduce((sum, row) => sum + row.count, 0);
	const exportCsv = () =>
		downloadCsv(file("payments"), [
			["Method", "Payments", "Collected", "Refunded", "Net collected", "Share %"],
			...rows.map((row) => [PAYMENT_LABEL[row.method], row.count, row.collected, row.refunded, row.net, (row.share * 100).toFixed(1)]),
		]);
	const columns: Column<(typeof rows)[number]>[] = [
		{
			key: "method",
			label: "Method",
			phoneHidden: true,
			sort: (row) => PAYMENT_LABEL[row.method],
			render: (row) => (
				<span className="flex items-center gap-2.5 font-medium">
					<span aria-hidden className="size-2.5 rounded-full" style={{ background: PAYMENT_COLOR[row.method] }} />
					{PAYMENT_LABEL[row.method]}
				</span>
			),
		},
		{ key: "count", label: "Payments", align: "right", sort: (row) => row.count, render: (row) => num(row.count), total: num(count) },
		{ key: "collected", label: "Collected", align: "right", sort: (row) => row.collected, render: (row) => rp(row.collected), total: rp(rows.reduce((sum, row) => sum + row.collected, 0)) },
		{
			key: "refunded",
			label: "Refunded",
			align: "right",
			sort: (row) => row.refunded,
			render: (row) => (row.refunded ? <span className="text-danger">-{rp(row.refunded)}</span> : rp(0)),
			total: `-${rp(rows.reduce((sum, row) => sum + row.refunded, 0))}`,
		},
		{ key: "net", label: "Net collected", align: "right", sort: (row) => row.net, render: (row) => rp(row.net), total: rp(total) },
		{ key: "share", label: "Share", align: "right", sort: (row) => row.share, render: (row) => pct(row.share), total: pct(total ? 1 : 0, 0) },
	];

	return (
		<div className="grid gap-4 md:gap-6 xl:grid-cols-5">
			<ReportCard className="xl:col-span-2" title="Payment mix" description="Share of money collected, after refunds" icon={PieIcon}>
				<div className="flex flex-col items-center gap-5 md:flex-row xl:flex-col 2xl:flex-row">
					<div className="relative w-full max-w-64" role="img" aria-label={`Donut chart of payment methods. ${chartRows.map((row) => `${row.label} ${pct(row.share)}`).join(", ")}.`}>
						<ResponsiveContainer width="100%" height={md ? 240 : 220}>
							<PieChart>
								<Pie data={chartRows} dataKey="net" nameKey="label" innerRadius="64%" outerRadius="92%" paddingAngle={2} stroke="none" startAngle={90} endAngle={-270} isAnimationActive={false}>
									{chartRows.map((row) => (
										<Cell key={row.method} fill={row.fill} />
									))}
								</Pie>
								<Tooltip content={(props) => <ChartTooltip active={props.active} label={props.label} payload={props.payload} title={() => "Net collected"} format={(value) => rp(value)} />} />
							</PieChart>
						</ResponsiveContainer>
						<div aria-hidden className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
							<span className="text-[13px] text-ink-3">Collected</span>
							<span className="money text-lg font-bold text-ink">{rpCompact(total)}</span>
						</div>
					</div>
					<ul className="grid w-full flex-1 grid-cols-2 gap-3 md:grid-cols-1 xl:grid-cols-2 2xl:grid-cols-1">
						{rows.map((row) => (
							<li key={row.method} className="rounded-lg border border-line px-3 py-2.5">
								<p className="flex items-center gap-2 text-sm font-medium text-ink-2">
									<span aria-hidden className="size-2.5 rounded-full" style={{ background: PAYMENT_COLOR[row.method] }} />
									{PAYMENT_LABEL[row.method]}
								</p>
								<p className="money mt-0.5 text-[15px] font-semibold text-ink">
									{pct(row.share)} <span className="font-normal text-ink-3">· {rpCompact(row.net)}</span>
								</p>
							</li>
						))}
					</ul>
				</div>
			</ReportCard>
			<ReportCard
				className="xl:col-span-3"
				title="Payment methods"
				description="Split payments count once for each method used. Refunds go back to the method shown."
				action={<ExportButton onClick={exportCsv} />}
				bodyClassName="px-4 pt-4 pb-4 md:px-5 md:pb-0"
			>
				<ReportTable rows={rows} columns={columns} rowKey={(row) => row.method} caption="Payment methods" defaultSort={{ key: "net", dir: "desc" }} phoneTitle={(row) => PAYMENT_LABEL[row.method]} minWidth="38rem" />
			</ReportCard>
		</div>
	);
}

/* Staff */

export function StaffSection({ report, file }: SectionProps) {
	const rows = report.staff;
	const exportCsv = () =>
		downloadCsv(file("staff"), [
			["Staff", "Role", "Transactions", "Net sales", "Average basket", "Refunds", "Refunded"],
			...rows.map((row) => [row.name, row.role ? ROLE_LABEL[row.role] : "", row.orders, row.net, row.avg, row.refundCount, row.refunded]),
		]);
	const orders = rows.reduce((sum, row) => sum + row.orders, 0);
	const net = rows.reduce((sum, row) => sum + row.net, 0);
	const columns: Column<(typeof rows)[number]>[] = [
		{
			key: "name",
			label: "Staff",
			phoneHidden: true,
			sort: (row) => row.name,
			render: (row) => (
				<span className="flex items-center gap-2.5">
					<Avatar name={row.name} className="size-8 text-xs" />
					<span className="font-medium text-ink">{row.name}</span>
				</span>
			),
		},
		{ key: "role", label: "Role", sort: (row) => (row.role ? ROLE_LABEL[row.role] : ""), render: (row) => (row.role ? <Badge tone={row.role === "cashier" ? "neutral" : "brand"}>{ROLE_LABEL[row.role]}</Badge> : "") },
		{ key: "orders", label: "Transactions", align: "right", sort: (row) => row.orders, render: (row) => num(row.orders), total: num(orders) },
		{ key: "net", label: "Net sales", align: "right", sort: (row) => row.net, render: (row) => rp(row.net), total: rp(net) },
		{ key: "avg", label: "Avg basket", align: "right", sort: (row) => row.avg, render: (row) => rp(row.avg), total: rp(orders ? Math.round(net / orders) : 0) },
		{ key: "refundCount", label: "Refunds", align: "right", sort: (row) => row.refundCount, render: (row) => num(row.refundCount), total: num(rows.reduce((sum, row) => sum + row.refundCount, 0)) },
		{
			key: "refunded",
			label: "Refunded",
			align: "right",
			sort: (row) => row.refunded,
			render: (row) => (row.refunded ? <span className="text-danger">-{rp(row.refunded)}</span> : rp(0)),
			total: `-${rp(rows.reduce((sum, row) => sum + row.refunded, 0))}`,
		},
	];
	return (
		<ReportCard
			title="Sales by staff"
			description="Orders rung up by each team member. Refunds are counted on the order they belong to."
			icon={UsersRound}
			action={<ExportButton onClick={exportCsv} />}
			bodyClassName="px-4 pt-4 pb-4 md:px-5 md:pb-0"
		>
			<ReportTable rows={rows} columns={columns} rowKey={(row) => row.id} caption="Sales by staff" defaultSort={{ key: "net", dir: "desc" }} phoneTitle={(row) => row.name} minWidth="48rem" />
		</ReportCard>
	);
}

/* Hour heatmap */

const HEAT_STEPS = [
	{ bg: "#f1f5f9", fg: "#475569" },
	{ bg: "#ecfdf5", fg: "#065f46" },
	{ bg: "#d1fae5", fg: "#065f46" },
	{ bg: "#a7f3d0", fg: "#064e3b" },
	{ bg: "#34d399", fg: "#022c22" },
	{ bg: "#047857", fg: "#ffffff" },
	{ bg: "#064e3b", fg: "#ffffff" },
];

function heatStep(value: number, max: number) {
	if (value <= 0 || max <= 0) return HEAT_STEPS[0] ?? { bg: "#f1f5f9", fg: "#475569" };
	const level = Math.min(6, Math.max(1, Math.ceil((value / max) * 6)));
	return HEAT_STEPS[level] ?? { bg: "#064e3b", fg: "#ffffff" };
}

export function HoursSection({ report, file }: SectionProps) {
	const md = useMediaQuery(MQ.md);
	const [metric, setMetric] = useState<"orders" | "net">("orders");
	const grid = metric === "orders" ? report.heat.orders : report.heat.net;
	const max = Math.max(0, ...grid.flat());
	const { weekdays, hours } = report.heat;
	const describe = (value: number) => (metric === "orders" ? `${num(value)} ${value === 1 ? "order" : "orders"}` : rp(value));
	const short = (value: number) =>
		metric === "orders" || value <= 0 ? num(value) : value >= 1_000_000 ? `${num1(value / 1_000_000)}jt` : `${num(Math.round(value / 1_000))}rb`;
	const exportCsv = () =>
		downloadCsv(file("hours"), [
			["Weekday", "Hour", "Transactions", "Net sales"],
			...weekdays.flatMap((weekday, day) => hours.map((hour, column) => [weekday, hourRange(hour), report.heat.orders[day]?.[column] ?? 0, report.heat.net[day]?.[column] ?? 0])),
		]);

	const cell = (day: number, column: number) => {
		const value = grid[day]?.[column] ?? 0;
		const hour = hours[column] ?? 7;
		const step = heatStep(value, max);
		const text = `${weekdays[day]}, ${hourRange(hour)}: ${describe(value)}`;
		return (
			<td key={`${day}-${column}`} className="p-0.5">
				<div
					title={text}
					aria-label={text}
					role="img"
					className="grid h-9 min-w-0 place-items-center rounded-md text-[11px] font-semibold tabular-nums transition-transform hover:scale-105 md:h-10 lg:text-xs"
					style={{ background: step.bg, color: step.fg }}
				>
					<span aria-hidden>{short(value)}</span>
				</div>
			</td>
		);
	};

	return (
		<ReportCard
			title="Hour heatmap"
			description="Totals for each weekday and opening hour across the selected period"
			icon={Clock3}
			action={<ExportButton onClick={exportCsv} />}
		>
			<div className="mb-4 flex flex-wrap items-center justify-between gap-3">
				<Segmented
					label="Heatmap metric"
					value={metric}
					onChange={setMetric}
					options={[
						{ value: "orders", label: "Transactions" },
						{ value: "net", label: "Net sales" },
					]}
				/>
				<div className="flex items-center gap-2 text-[13px] text-ink-3">
					<span>Fewer</span>
					<span aria-hidden className="flex gap-0.5">
						{HEAT_STEPS.map((step) => (
							<span key={step.bg} className="size-4 rounded-sm ring-1 ring-black/5 ring-inset" style={{ background: step.bg }} />
						))}
					</span>
					<span>More</span>
					<span className="money ml-1 text-ink-4">(0 to {metric === "orders" ? num(max) : rpCompact(max)})</span>
				</div>
			</div>
			{md ? (
				<table className="w-full table-fixed border-separate border-spacing-0">
					<caption className="sr-only">{`${metric === "orders" ? "Transactions" : "Net sales"} by weekday and hour`}</caption>
					<thead>
						<tr>
							<th scope="col" className="w-20 lg:w-24">
								<span className="sr-only">Weekday</span>
							</th>
							{hours.map((hour) => (
								<th key={hour} scope="col" className="pb-1.5 text-center text-xs font-medium text-ink-3">
									{String(hour).padStart(2, "0")}
									<span className="hidden lg:inline">.00</span>
								</th>
							))}
						</tr>
					</thead>
					<tbody>
						{weekdays.map((weekday, day) => (
							<tr key={weekday}>
								<th scope="row" className="pr-2 text-left text-sm font-medium text-ink-2">
									<span className="lg:hidden">{weekday.slice(0, 3)}</span>
									<span className="hidden lg:inline">{weekday}</span>
								</th>
								{hours.map((_, column) => cell(day, column))}
							</tr>
						))}
					</tbody>
				</table>
			) : (
				<table className="w-full table-fixed border-separate border-spacing-0">
					<caption className="sr-only">{`${metric === "orders" ? "Transactions" : "Net sales"} by hour and weekday`}</caption>
					<thead>
						<tr>
							<th scope="col" className="w-12">
								<span className="sr-only">Hour</span>
							</th>
							{weekdays.map((weekday) => (
								<th key={weekday} scope="col" className="pb-1.5 text-center text-xs font-semibold text-ink-3">
									<abbr title={weekday} className="no-underline">
										{weekday.slice(0, 3)}
									</abbr>
								</th>
							))}
						</tr>
					</thead>
					<tbody>
						{hours.map((hour, column) => (
							<tr key={hour}>
								<th scope="row" className="pr-1.5 text-left text-xs font-medium text-ink-3">
									{String(hour).padStart(2, "0")}.00
								</th>
								{weekdays.map((_, day) => cell(day, column))}
							</tr>
						))}
					</tbody>
				</table>
			)}
		</ReportCard>
	);
}

/* Gross profit */

export function ProfitSection({ report, file }: SectionProps) {
	const md = useMediaQuery(MQ.md);
	const rows = report.categories;
	const { totals } = report;
	const margin = totals.net > 0 ? totals.profit / totals.net : 0;
	const bestMargin = [...rows].filter((row) => row.net > 0).sort((a, b) => b.margin - a.margin)[0];
	const height = Math.max(180, rows.length * (md ? 44 : 40) + 32);
	const exportCsv = () =>
		downloadCsv(file("gross-profit"), [
			["Category", "Net sales", "COGS", "Gross profit", "Margin %", "Share of gross profit %"],
			...rows.map((row) => [row.name, row.net, row.cost, row.profit, (row.margin * 100).toFixed(1), (row.profitShare * 100).toFixed(1)]),
			["Total", totals.net, totals.cost, totals.profit, (margin * 100).toFixed(1), "100.0"],
		]);
	const columns: Column<(typeof rows)[number]>[] = [
		{
			key: "name",
			label: "Category",
			phoneHidden: true,
			sort: (row) => row.name,
			render: (row) => (
				<span className="flex items-center gap-2.5 font-medium">
					<span aria-hidden className="size-2.5 rounded-full" style={{ background: row.color }} />
					{row.name}
				</span>
			),
		},
		{ key: "net", label: "Net sales", align: "right", sort: (row) => row.net, render: (row) => rp(row.net), total: rp(totals.net) },
		{ key: "cost", label: "COGS", align: "right", sort: (row) => row.cost, render: (row) => rp(row.cost), total: rp(totals.cost) },
		{ key: "profit", label: "Gross profit", align: "right", sort: (row) => row.profit, render: (row) => rp(row.profit), total: rp(totals.profit) },
		{ key: "margin", label: "Margin", align: "right", sort: (row) => row.margin, render: (row) => <MarginBadge value={row.margin} />, total: pct(margin) },
		{ key: "profitShare", label: "Share of profit", align: "right", sort: (row) => row.profitShare, render: (row) => pct(row.profitShare), total: pct(totals.profit > 0 ? 1 : 0, 0) },
	];
	return (
		<div className="flex flex-col gap-4 md:gap-6">
			<div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
				<Stat label="Gross profit" value={rp(totals.profit)} icon={TrendingUp} hint="Net sales minus COGS" />
				<Stat label="Gross margin" value={pct(margin)} icon={Coins} hint="Gross profit over net sales" />
				<Stat label="COGS" value={rp(totals.cost)} icon={ShoppingBag} hint="Recipe and packaging cost" />
				<Stat label="Best margin" value={bestMargin ? pct(bestMargin.margin) : "0%"} icon={Trophy} hint={bestMargin?.name ?? "No sales"} />
			</div>
			<div className="grid gap-4 md:gap-6 xl:grid-cols-5">
				<ReportCard className="xl:col-span-2" title="Gross profit by category" description="Each bar is net sales, split into COGS and gross profit">
					<div className="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-ink-3">
						<span className="inline-flex items-center gap-1.5">
							<span aria-hidden className="size-2.5 rounded-sm bg-brand" />
							Gross profit
						</span>
						<span className="inline-flex items-center gap-1.5">
							<span aria-hidden className="size-2.5 rounded-sm" style={{ background: CHART.slate }} />
							COGS
						</span>
					</div>
					<div role="img" aria-label={`Stacked bar chart of COGS and gross profit by category. Overall margin ${pct(margin)}.`}>
						<ResponsiveContainer width="100%" height={height}>
							<BarChart data={rows} layout="vertical" margin={{ top: 0, right: 8, bottom: 0, left: 0 }}>
								<CartesianGrid horizontal={false} stroke={CHART.grid} />
								<XAxis type="number" tick={AXIS_TICK} tickFormatter={(value: number) => rpCompact(value)} tickLine={false} axisLine={false} />
								<YAxis type="category" dataKey="name" tick={AXIS_TICK} tickLine={false} axisLine={false} width={md ? 112 : 96} />
								<Tooltip
									cursor={{ fill: "rgb(5 150 105 / 0.07)" }}
									content={(props) => <ChartTooltip active={props.active} label={props.label} payload={props.payload} format={(value) => rp(value)} />}
								/>
								<Bar dataKey="profit" name="Gross profit" stackId="net" fill={CHART.brand} maxBarSize={26} isAnimationActive={false} />
								<Bar dataKey="cost" name="COGS" stackId="net" fill={CHART.slate} radius={[0, 4, 4, 0]} maxBarSize={26} isAnimationActive={false} />
							</BarChart>
						</ResponsiveContainer>
					</div>
				</ReportCard>
				<ReportCard className="xl:col-span-3" title="Margin by category" description="After refunds" action={<ExportButton onClick={exportCsv} />} bodyClassName="px-4 pt-4 pb-4 md:px-5 md:pb-0">
					<ReportTable
						rows={rows}
						columns={columns}
						rowKey={(row) => row.id}
						caption="Gross profit by category"
						defaultSort={{ key: "profit", dir: "desc" }}
						phoneTitle={(row) => row.name}
						phoneMeta={(row) => <MarginBadge value={row.margin} />}
						minWidth="40rem"
					/>
				</ReportCard>
			</div>
		</div>
	);
}

/* PPN */

export function PpnSection({ report, file, ppnRate }: SectionProps & { ppnRate: number }) {
	const rows = report.ppn.filter((row) => row.base || row.exempt || row.ppn || row.service);
	const total = report.ppnTotal;
	const effective = total.base > 0 ? total.ppnNet / total.base : 0;
	const exportCsv = () =>
		downloadCsv(file("ppn"), [
			["Date", "Taxable base", "Non-taxable sales", "PPN collected", "PPN refunded", "Net PPN", "Service charge", "Service refunded", "Net service charge"],
			...rows.map((row) => [row.key, row.base, row.exempt, row.ppn, row.ppnRefunded, row.ppnNet, row.service, row.serviceRefunded, row.serviceNet]),
			["Total", total.base, total.exempt, total.ppn, total.ppnRefunded, total.ppnNet, total.service, total.serviceRefunded, total.serviceNet],
		]);
	const columns: Column<(typeof rows)[number]>[] = [
		{ key: "key", label: "Date", phoneHidden: true, sort: (row) => row.key, render: (row) => <span className="font-medium">{row.label}</span> },
		{ key: "base", label: "Taxable base", align: "right", sort: (row) => row.base, render: (row) => rp(row.base), total: rp(total.base) },
		{ key: "exempt", label: "Non-taxable", align: "right", sort: (row) => row.exempt, render: (row) => rp(row.exempt), total: rp(total.exempt) },
		{ key: "ppn", label: "PPN collected", align: "right", sort: (row) => row.ppn, render: (row) => rp(row.ppn), total: rp(total.ppn) },
		{
			key: "ppnRefunded",
			label: "Refunds deducted",
			align: "right",
			sort: (row) => row.ppnRefunded,
			render: (row) => (row.ppnRefunded ? <span className="text-danger">-{rp(row.ppnRefunded)}</span> : rp(0)),
			total: `-${rp(total.ppnRefunded)}`,
		},
		{ key: "ppnNet", label: "Net PPN", align: "right", sort: (row) => row.ppnNet, render: (row) => <span className="font-semibold">{rp(row.ppnNet)}</span>, total: rp(total.ppnNet) },
		{ key: "serviceNet", label: "Service charge", align: "right", sort: (row) => row.serviceNet, render: (row) => rp(row.serviceNet), total: rp(total.serviceNet) },
	];
	return (
		<div className="flex flex-col gap-4 md:gap-6">
			<div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
				<Stat label="Taxable sales base" value={rp(total.base)} icon={Banknote} hint="Net sales plus service, taxable items" />
				<Stat label="PPN collected" value={rp(total.ppn)} icon={ReceiptText} hint={`-${rp(total.ppnRefunded)} refunded`} />
				<Stat label="Net PPN" value={rp(total.ppnNet)} icon={Coins} hint={`Effective rate ${pct(effective)}`} />
				<Stat label="Service charge" value={rp(total.serviceNet)} icon={UsersRound} hint={`-${rp(total.serviceRefunded)} refunded`} />
			</div>
			<div className="flex gap-3 rounded-card border border-blue-200 bg-info-soft px-4 py-3.5 text-sm text-ink-2">
				<Info aria-hidden className="mt-0.5 size-5 shrink-0 text-info" />
				<p>
					<span className="font-semibold text-ink">Demo summary, not a tax filing.</span> PPN at {num(ppnRate)}% is charged on net sales plus service charge for taxable items, and refunded PPN is deducted
					on the day of the original sale. Use it to sanity check your numbers before preparing the monthly return with your tax adviser.
				</p>
			</div>
			<ReportCard
				title="PPN by day"
				description={`${num(rows.length)} trading days with sales in this period`}
				action={<ExportButton onClick={exportCsv} />}
				bodyClassName="px-4 pt-4 pb-4 md:px-5 md:pb-0"
			>
				{rows.length ? (
					<ReportTable rows={rows} columns={columns} rowKey={(row) => row.key} caption="PPN and service charge by day" defaultSort={{ key: "key", dir: "desc" }} phoneTitle={(row) => row.label} minWidth="52rem" />
				) : (
					<EmptyState icon={ReceiptText} title="No taxable sales">
						There were no sales in this period, so no PPN was collected.
					</EmptyState>
				)}
			</ReportCard>
		</div>
	);
}
