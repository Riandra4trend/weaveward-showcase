import { ChartColumn, Download, Factory, Funnel, Gauge, Package, Timer, Trophy, Users, Wallet } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { ACTIVITY_LABELS } from "../../db/catalog";
import { useActivities, useCompanies, useDeals, useProducts, useStages, useUsers } from "../../db/hooks";
import { addMonths, DAY, quarterLabel, startOfMonth, startOfQuarter, toDateInput } from "../../lib/dates";
import { downloadCsv } from "../../lib/csv";
import { formatMonthShort, formatMonthYear, formatNumber, formatPercent, formatRupiahCompact, pluralize } from "../../lib/format";
import { activitiesPerRep, closedSummary, forecastByMonth, funnel, reasons, revenueByIndustry, revenueByProduct, stageMapOf } from "../../lib/metrics";
import { useSession } from "../../state/session";
import { useToast } from "../../state/toast";
import { Button } from "../../ui/Button";
import { Money, PageHeader, Skeleton, StatCard } from "../../ui/display";
import { Segmented } from "../../ui/forms";
import { Menu } from "../../ui/Menu";
import { CardSkeleton } from "../dashboard/parts";
import { ACTIVITY_TYPES, ActivityChart, BarList, CycleChart, FunnelChart, MonthForecastChart, ReportCard, ReportEmpty, type CsvExport } from "./sections";

type Period = "quarter" | "6m" | "ytd";

const PERIOD_OPTIONS: { value: Period; label: ReactNode }[] = [
	{
		value: "quarter",
		label: (
			<>
				<span className="min-[400px]:hidden">Quarter</span>
				<span className="hidden min-[400px]:inline">This quarter</span>
			</>
		),
	},
	{
		value: "6m",
		label: (
			<>
				<span className="min-[400px]:hidden">6 months</span>
				<span className="hidden min-[400px]:inline">Last 6 months</span>
			</>
		),
	},
	{
		value: "ytd",
		label: (
			<>
				<span className="min-[400px]:hidden">YTD</span>
				<span className="hidden min-[400px]:inline">Year to date</span>
			</>
		),
	},
];

function periodRange(period: Period, now: number): { from: number; label: string; slug: string; monthsBack: number } {
	const d = new Date(now);
	if (period === "quarter") {
		const from = startOfQuarter(now);
		return { from, label: quarterLabel(now), slug: quarterLabel(now).replace(" ", "-").toLowerCase(), monthsBack: d.getMonth() % 3 };
	}
	if (period === "6m") {
		const from = addMonths(startOfMonth(now), -5);
		return { from, label: `${formatMonthShort(from)} to ${formatMonthYear(now)}`, slug: "last-6-months", monthsBack: 5 };
	}
	const from = new Date(d.getFullYear(), 0, 1).getTime();
	return { from, label: `${d.getFullYear()} to date`, slug: `ytd-${d.getFullYear()}`, monthsBack: d.getMonth() };
}

function shortName(name: string): string {
	const parts = name.split(" ");
	return parts.length > 1 ? `${parts[0]} ${parts[parts.length - 1]?.[0] ?? ""}.` : name;
}

export function ReportsPage() {
	const { isRep, userId } = useSession();
	const toast = useToast();
	const [period, setPeriod] = useState<Period>("quarter");
	const [now] = useState(() => Date.now());
	const stages = useStages();
	const deals = useDeals();
	const activities = useActivities();
	const users = useUsers();
	const products = useProducts();
	const companies = useCompanies();

	const range = periodRange(period, now);

	const report = useMemo(() => {
		if (!stages || !deals || !activities || !users || !products || !companies) return null;
		const { from, slug, monthsBack } = periodRange(period, now);
		const stageMap = stageMapOf(stages);
		const userMap = new Map(users.map((u) => [u.id, u]));
		const closed = closedSummary(deals, stageMap, from, now);
		const cohort = deals.filter((d) => d.createdAt >= from && d.createdAt <= now);
		const funnelSteps = funnel(cohort, stages);
		const winReasons = reasons(closed.won, "winReason");
		const lossReasons = reasons(closed.lost, "lostReason");

		const cycleGroups = new Map<string, { label: string; total: number; count: number; order: number }>();
		for (const deal of closed.won) {
			const key = isRep ? String(startOfMonth(deal.closedAt ?? now)) : deal.ownerId;
			const label = isRep ? formatMonthShort(deal.closedAt ?? now) : shortName(userMap.get(deal.ownerId)?.name ?? "Former rep");
			const group = cycleGroups.get(key) ?? { label, total: 0, count: 0, order: isRep ? startOfMonth(deal.closedAt ?? now) : 0 };
			group.total += ((deal.closedAt ?? deal.createdAt) - deal.createdAt) / DAY;
			group.count += 1;
			cycleGroups.set(key, group);
		}
		const cycle = [...cycleGroups.values()]
			.map((g) => ({ label: g.label, days: g.total / g.count, count: g.count, order: g.order }))
			.sort((a, b) => (isRep ? a.order - b.order : a.days - b.days))
			.map(({ label, days, count }) => ({ label, days: Math.round(days * 10) / 10, count }));

		const activityRows = activitiesPerRep(activities, users, from, now)
			.filter((r) => (isRep ? r.user.id === userId : r.user.active || r.total > 0))
			.map((r) => ({ ...r, label: shortName(r.user.name), name: r.user.name }));
		const activityTotal = activityRows.reduce((s, r) => s + r.total, 0);

		const months = forecastByMonth(deals, stageMap, monthsBack, 4, now);
		const byProduct = revenueByProduct(closed.won, products);
		const byIndustry = revenueByIndustry(closed.won, companies);

		const exports = {
			funnel: {
				key: "funnel",
				label: "Funnel conversion",
				filename: `relasi-funnel-${slug}.csv`,
				header: ["Stage", "Deals reached", "Step conversion %"],
				rows: funnelSteps.map((s) => [s.stage.name, s.reached, Math.round(s.conversion * 1000) / 10]),
			},
			reasons: {
				key: "reasons",
				label: "Win and loss reasons",
				filename: `relasi-win-loss-reasons-${slug}.csv`,
				header: ["Outcome", "Reason", "Deals", "Value (IDR)"],
				rows: [...winReasons.map((r) => ["Won", r.reason, r.count, r.value]), ...lossReasons.map((r) => ["Lost", r.reason, r.count, r.value])],
			},
			cycle: {
				key: "cycle",
				label: "Sales cycle length",
				filename: `relasi-sales-cycle-${slug}.csv`,
				header: [isRep ? "Month" : "Rep", "Average days to close", "Won deals"],
				rows: cycle.map((r) => [r.label, r.days, r.count]),
			},
			activities: {
				key: "activities",
				label: "Activities per rep",
				filename: `relasi-activities-per-rep-${slug}.csv`,
				header: ["Rep", ...ACTIVITY_TYPES.map((t) => ACTIVITY_LABELS[t]), "Total"],
				rows: activityRows.map((r) => [r.name, ...ACTIVITY_TYPES.map((t) => r[t]), r.total]),
			},
			forecast: {
				key: "forecast",
				label: "Forecast by month",
				filename: `relasi-forecast-by-month-${slug}.csv`,
				header: ["Month", "Won (IDR)", "Commit (IDR)", "Best case (IDR)", "Pipeline (IDR)"],
				rows: months.map((m) => [toDateInput(m.month).slice(0, 7), m.won, m.commit, m.bestCase, m.pipeline]),
			},
			products: {
				key: "products",
				label: "Revenue by product",
				filename: `relasi-revenue-by-product-${slug}.csv`,
				header: ["Product", "Line items", "Net revenue (IDR)"],
				rows: byProduct.map((r) => [r.label, r.count, r.value]),
			},
			industries: {
				key: "industries",
				label: "Revenue by industry",
				filename: `relasi-revenue-by-industry-${slug}.csv`,
				header: ["Industry", "Won deals", "Revenue (IDR)"],
				rows: byIndustry.map((r) => [r.label, r.count, r.value]),
			},
		} satisfies Record<string, CsvExport>;

		return { closed, funnelSteps, winReasons, lossReasons, cycle, activityRows, activityTotal, months, byProduct, byIndustry, exports };
	}, [stages, deals, activities, users, products, companies, period, now, isRep, userId]);

	const exportOne = (csv: CsvExport) => {
		if (csv.rows.length === 0) {
			toast({ title: `Nothing to export for ${csv.label.toLowerCase()}`, description: "Pick a longer period and try again.", tone: "info" });
			return;
		}
		downloadCsv(csv.filename, csv.header, csv.rows);
		toast({ title: "CSV downloaded", description: `${csv.label}, ${pluralize(csv.rows.length, "row")}.`, tone: "success" });
	};

	const exportAll = () => {
		if (!report) return;
		const all = Object.values(report.exports).filter((e) => e.rows.length > 0);
		all.forEach((csv, i) => window.setTimeout(() => downloadCsv(csv.filename, csv.header, csv.rows), i * 250));
		toast({ title: `${pluralize(all.length, "CSV file")} downloading`, description: `Every report for ${range.label}.`, tone: "success" });
	};

	return (
		<div className="space-y-5 md:space-y-6">
			<PageHeader
				title="Reports"
				description={`${isRep ? "Your deals and activities" : "Team performance"}, ${range.label}. Every card exports its rows as CSV.`}
				actions={
					<>
						<Segmented label="Reporting period" value={period} onChange={setPeriod} options={PERIOD_OPTIONS} />
						<Menu
							align="end"
							width="w-64"
							trigger={(props) => (
								<Button {...props} icon={<Download aria-hidden />} disabled={!report}>
									Export CSV
								</Button>
							)}
							sections={
								report
									? [
											{ items: [{ label: "All reports", icon: <Download />, onSelect: exportAll, hint: `${Object.keys(report.exports).length} files` }] },
											{
												label: "Single report",
												items: Object.values(report.exports).map((csv) => ({
													label: csv.label,
													onSelect: () => exportOne(csv),
													hint: pluralize(csv.rows.length, "row"),
													disabled: csv.rows.length === 0,
												})),
											},
										]
									: []
							}
						/>
					</>
				}
			/>

			{!report ? (
				<ReportsSkeleton />
			) : (
				<>
					<section aria-labelledby="reports-summary" className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
						<h2 id="reports-summary" className="sr-only">
							Summary for {range.label}
						</h2>
						<StatCard label="Won revenue" icon={<Wallet />} value={<Money value={report.closed.wonValue} compact />} detail={`${pluralize(report.closed.won.length, "deal")} closed won`} />
						<StatCard
							label="Win rate"
							icon={<Gauge />}
							value={formatPercent(report.closed.winRate)}
							detail={`${formatNumber(report.closed.won.length)} won, ${formatNumber(report.closed.lost.length)} lost`}
						/>
						<StatCard
							label="Average sales cycle"
							icon={<Timer />}
							value={
								<>
									{formatNumber(Math.round(report.closed.avgCycleDays))}
									<span className="ml-1 text-sm font-medium text-muted">days</span>
								</>
							}
							detail={<>Average won deal <Money value={report.closed.avgDealSize} compact /></>}
						/>
						<StatCard label="Activities completed" icon={<ChartColumn />} value={formatNumber(report.activityTotal)} detail={isRep ? "Calls, meetings, emails, notes, tasks" : `Across ${pluralize(report.activityRows.length, "rep")}`} />
					</section>

					<div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
						<ReportCard id="rep-funnel" title="Funnel conversion" description="Deals created in the period and the furthest stage each reached" csv={report.exports.funnel} onExport={exportOne}>
							{report.funnelSteps.length === 0 || (report.funnelSteps[0]?.reached ?? 0) === 0 ? (
								<ReportEmpty icon={<Funnel />} title="No new deals in this period" description="Pick a longer period to see how deals move through the stages." />
							) : (
								<FunnelChart steps={report.funnelSteps} />
							)}
						</ReportCard>

						<ReportCard id="rep-reasons" title="Win and loss reasons" description={`${pluralize(report.closed.won.length, "won deal")} and ${pluralize(report.closed.lost.length, "lost deal")} closed in the period`} csv={report.exports.reasons} onExport={exportOne}>
							{report.winReasons.length + report.lossReasons.length === 0 ? (
								<ReportEmpty icon={<Trophy />} title="No closed deals yet" description="Reasons appear when deals are marked won or lost." />
							) : (
								<div className="grid gap-6 sm:grid-cols-2">
									<ReasonList title="Why we win" rows={report.winReasons} total={report.closed.won.length} barClass="bg-emerald-500 dark:bg-emerald-400" />
									<ReasonList title="Why we lose" rows={report.lossReasons} total={report.closed.lost.length} barClass="bg-rose-500 dark:bg-rose-400" />
								</div>
							)}
						</ReportCard>

						<ReportCard
							id="rep-forecast"
							title="Forecast by month"
							description="Won revenue behind us, open pipeline ahead by expected close month"
							csv={report.exports.forecast}
							onExport={exportOne}
							className="lg:col-span-2"
						>
							<MonthForecastChart rows={report.months} />
						</ReportCard>

						<ReportCard id="rep-activities" title="Activities per rep" description="Completed calls, meetings, emails, notes and tasks by type" csv={report.exports.activities} onExport={exportOne}>
							{report.activityTotal === 0 ? (
								<ReportEmpty icon={<Users />} title="No completed activities" description="Logged calls, meetings and tasks in the period show up here." />
							) : (
								<ActivityChart rows={report.activityRows} />
							)}
						</ReportCard>

						<ReportCard
							id="rep-cycle"
							title="Sales cycle length"
							description={isRep ? "Average days from creation to close for won deals, by close month" : "Average days from creation to close for won deals, fastest first"}
							csv={report.exports.cycle}
							onExport={exportOne}
						>
							{report.cycle.length === 0 ? (
								<ReportEmpty icon={<Timer />} title="No won deals in this period" description="The cycle is measured on deals closed as won." />
							) : (
								<CycleChart rows={report.cycle} />
							)}
						</ReportCard>

						<ReportCard id="rep-products" title="Revenue by product" description="Net line value of won deals, before PPN" csv={report.exports.products} onExport={exportOne}>
							{report.byProduct.length === 0 ? (
								<ReportEmpty icon={<Package />} title="No product revenue yet" description="Won deals with line items count toward each product." />
							) : (
								<TopList rows={report.byProduct} noun="line" barClass="bg-brand-600 dark:bg-brand-400" label="Revenue by product" />
							)}
						</ReportCard>

						<ReportCard id="rep-industries" title="Revenue by industry" description="Won deal value grouped by the customer's industry" csv={report.exports.industries} onExport={exportOne}>
							{report.byIndustry.length === 0 ? (
								<ReportEmpty icon={<Factory />} title="No won deals yet" description="Industries rank once deals are closed as won." />
							) : (
								<TopList rows={report.byIndustry} noun="deal" barClass="bg-sky-500 dark:bg-sky-400" label="Revenue by industry" />
							)}
						</ReportCard>
					</div>
				</>
			)}
		</div>
	);
}

function ReasonList({ title, rows, total, barClass }: { title: string; rows: { reason: string; count: number; value: number }[]; total: number; barClass: string }) {
	return (
		<div className="min-w-0">
			<h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">{title}</h3>
			{rows.length === 0 ? (
				<p className="text-sm text-muted">No reasons recorded.</p>
			) : (
				<BarList
					label={title}
					barClass={barClass}
					rows={rows.map((r) => ({
						key: r.reason,
						label: r.reason,
						value: r.count,
						display: formatNumber(r.count),
						meta: formatPercent(total ? r.count / total : 0),
					}))}
				/>
			)}
		</div>
	);
}

const TOP = 7;

function TopList({ rows, noun, barClass, label }: { rows: { key: string; label: string; value: number; count: number }[]; noun: string; barClass: string; label: string }) {
	const total = rows.reduce((s, r) => s + r.value, 0);
	const rest = rows.slice(TOP);
	return (
		<>
			<BarList
				label={label}
				barClass={barClass}
				rows={rows.slice(0, TOP).map((r) => ({
					key: r.key,
					label: r.label,
					value: r.value,
					display: <Money value={r.value} compact />,
					meta: formatPercent(total ? r.value / total : 0),
				}))}
			/>
			<p className="mt-4 border-t border-line pt-3 text-xs text-muted">
				Total <span className="font-semibold tabular-nums text-fg">{formatRupiahCompact(total)}</span> from {pluralize(rows.reduce((s, r) => s + r.count, 0), noun)}
				{rest.length ? `; ${pluralize(rest.length, "smaller entry", "smaller entries")} in the CSV` : ""}.
			</p>
		</>
	);
}

function ReportsSkeleton() {
	return (
		<div className="space-y-5" role="status" aria-label="Loading reports">
			<div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
				{Array.from({ length: 4 }, (_, i) => (
					<div key={i} className="rounded-xl border border-line bg-surface p-4 shadow-card md:p-5" aria-hidden>
						<Skeleton className="h-3 w-24" />
						<Skeleton className="mt-3 h-7 w-28" />
						<Skeleton className="mt-2 h-3 w-32 max-w-full" />
					</div>
				))}
			</div>
			<div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
				<CardSkeleton lines={6} />
				<CardSkeleton lines={6} />
				<CardSkeleton className="lg:col-span-2" lines={5} />
			</div>
		</div>
	);
}
