import clsx from "clsx";
import { Download, Info } from "lucide-react";
import { type ReactNode, useMemo, useState } from "react";
import { Link, Navigate, useParams } from "react-router";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, LabelList, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { SALESPEOPLE, TERRITORIES, WAREHOUSES } from "../../db/catalog";
import type { Invoice } from "../../db/types";
import { outstanding } from "../../lib/calc";
import { AXIS, ChartTooltip, GRID, SERIES } from "../../lib/chart";
import { downloadCsv } from "../../lib/csv";
import { addDays, dayOfWeek, daysInMonth, fmtDate, fmtDay, monthKey, monthLabel, shiftMonth, TODAY } from "../../lib/dates";
import { AGING_BUCKETS, type AgingBucket, agingBucket, TERMS_LABEL } from "../../lib/domain";
import { axisRp, dec, num, pct, plural, rp, rpShort } from "../../lib/format";
import { aging, type AgingRow, type SaleFact, saleFacts } from "../../lib/metrics";
import type { Tone } from "../../lib/status";
import { useSession } from "../../state/session";
import { type Store, useStore } from "../../state/store";
import { Button } from "../../ui/Button";
import { Chip } from "../../ui/Chip";
import { Field, Select } from "../../ui/Field";
import { Card, CardHeader, Empty, PageHeader, Segmented, TabLinks, td, th } from "../../ui/kit";

/* Shared building blocks */

type PeriodKey = "last4" | "month" | "lastMonth" | "q4";
const CURRENT_MONTH = monthKey(TODAY);
const LAST_MONTH = shiftMonth(CURRENT_MONTH, -1);
const PERIODS: Record<PeriodKey, { label: string; from: string; to: string }> = {
	last4: { label: "Last 4 months", from: "2026-08-01", to: TODAY },
	month: { label: "This month", from: `${CURRENT_MONTH}-01`, to: TODAY },
	lastMonth: { label: "Last month", from: `${LAST_MONTH}-01`, to: `${LAST_MONTH}-${daysInMonth(`${LAST_MONTH}-01`)}` },
	q4: { label: "Q4 to date", from: "2026-10-01", to: TODAY },
};
const PERIOD_KEYS = Object.keys(PERIODS) as PeriodKey[];

const stickyTh = "left-0 z-20 md:static";
const stickyTd = "sticky left-0 z-[1] bg-white md:static";
const cellLink = "inline-flex min-h-11 items-center font-medium text-primary-800 hover:underline md:min-h-0";

function useScope() {
	const store = useStore();
	const { user, visible } = useSession();
	const own = user.salespersonId;
	const facts = useMemo(() => saleFacts(store, own ? (doc) => doc.salespersonId === own : undefined), [store, own]);
	const invoices = useMemo(() => visible(store.invoices), [visible, store.invoices]);
	return { store, own, facts, invoices };
}

function PeriodSelect({ value, onChange }: { value: PeriodKey; onChange: (value: PeriodKey) => void }) {
	return (
		<Field label="Period" className="w-full md:w-72">
			{(props) => (
				<Select {...props} value={value} onChange={(event) => onChange(event.target.value as PeriodKey)}>
					{PERIOD_KEYS.map((key) => (
						<option key={key} value={key}>
							{PERIODS[key].label}, {fmtDay(PERIODS[key].from)} to {fmtDay(PERIODS[key].to)}
						</option>
					))}
				</Select>
			)}
		</Field>
	);
}

/** Segmented control from iPad up, a labelled select on phones where seven options do not fit. */
function GroupPicker<T extends string>({ value, onChange, options, label }: { value: T; onChange: (value: T) => void; options: { value: T; label: string }[]; label: string }) {
	return (
		<>
			<Field label={label} className="w-full md:hidden">
				{(props) => (
					<Select {...props} value={value} onChange={(event) => onChange(event.target.value as T)}>
						{options.map((option) => (
							<option key={option.value} value={option.value}>
								{option.label}
							</option>
						))}
					</Select>
				)}
			</Field>
			<div className="hidden md:block">
				<p className="mb-1.5 text-sm font-medium text-ink-800">{label}</p>
				<Segmented value={value} onChange={onChange} options={options} label={label} />
			</div>
		</>
	);
}

function Definition({ children }: { children: ReactNode }) {
	return (
		<p className="flex items-start gap-2 text-sm text-ink-600">
			<Info className="mt-0.5 size-4 shrink-0 text-primary-700" aria-hidden />
			<span>{children}</span>
		</p>
	);
}

function Kpi({ label, value, note }: { label: string; value: string; note?: ReactNode }) {
	return (
		<div className="bg-white px-4 py-3.5 md:px-5">
			<p className="text-sm text-ink-600">{label}</p>
			<p className="num mt-1 text-metric font-semibold text-ink-900">{value}</p>
			{note && <p className="num mt-0.5 text-sm text-ink-600">{note}</p>}
		</div>
	);
}

function KpiStrip({ children }: { children: ReactNode }) {
	return (
		<Card className="overflow-hidden">
			<div className="grid grid-cols-2 gap-px bg-ink-100 lg:grid-cols-4">{children}</div>
		</Card>
	);
}

function ExportButton({ onClick }: { onClick: () => void }) {
	return (
		<Button size="sm" icon={<Download className="size-4" aria-hidden />} onClick={onClick}>
			Export CSV
		</Button>
	);
}

function ShowMore({ shown, total, onClick }: { shown: number; total: number; onClick: () => void }) {
	if (shown >= total) return null;
	return (
		<div className="border-t border-ink-100 p-3 text-center">
			<Button variant="quiet" size="sm" onClick={onClick}>
				Show all {num(total)} rows
			</Button>
		</div>
	);
}

/* Page */

export function ReportsPage() {
	const { tab } = useParams();
	const { user } = useSession();
	if (tab !== undefined && tab !== "margin" && tab !== "aging") return <Navigate to="/reports" replace />;
	return (
		<div className="space-y-5 md:space-y-6">
			<PageHeader
				title="Reports"
				description={user.salespersonId ? "Sales, margin and receivables for your own customers." : "Sales, margin and receivables across both warehouses and all four territories."}
			/>
			<TabLinks
				label="Report"
				tabs={[
					{ to: "/reports", label: "Sales", end: true },
					{ to: "/reports/margin", label: "Margin" },
					{ to: "/reports/aging", label: "AR aging" },
				]}
			/>
			{tab === "margin" ? <MarginReport /> : tab === "aging" ? <AgingReport /> : <SalesReport />}
		</div>
	);
}

/* Sales */

type GroupKey = "month" | "week" | "customer" | "product" | "salesperson" | "territory" | "category";
const GROUPS: { value: GroupKey; label: string }[] = [
	{ value: "month", label: "Month" },
	{ value: "week", label: "Week" },
	{ value: "customer", label: "Customer" },
	{ value: "product", label: "Product" },
	{ value: "salesperson", label: "Salesperson" },
	{ value: "territory", label: "Territory" },
	{ value: "category", label: "Category" },
];

interface Described {
	label: string;
	short: string;
	sub?: string;
	to?: string;
}

function weekStart(iso: string): string {
	return addDays(iso, -((dayOfWeek(iso) + 6) % 7));
}

function describe(group: GroupKey | MarginGroup, key: string, store: Store): Described {
	switch (group) {
		case "month":
			return { label: monthLabel(key, true), short: monthLabel(key).split(" ")[0] ?? key };
		case "week":
			return { label: `Week of ${fmtDate(key)}`, short: fmtDay(key) };
		case "customer": {
			const customer = store.customerById.get(key);
			return { label: customer?.name ?? key, short: customer?.name ?? key, sub: customer ? `${customer.code}, ${customer.city}` : undefined, to: `/customers/${key}` };
		}
		case "product": {
			const product = store.productById.get(key);
			return { label: product?.name ?? key, short: product?.name ?? key, sub: product ? `${product.sku}, ${product.category}` : undefined, to: `/products/${key}` };
		}
		case "salesperson": {
			const sp = SALESPEOPLE.find((candidate) => candidate.id === key);
			return { label: sp?.name ?? key, short: sp?.name ?? key, sub: TERRITORIES.find((territory) => territory.id === sp?.territoryId)?.name };
		}
		case "territory": {
			const territory = TERRITORIES.find((candidate) => candidate.id === key);
			return { label: territory?.name ?? key, short: territory?.name ?? key, sub: WAREHOUSES.find((warehouse) => warehouse.id === territory?.warehouseId)?.name };
		}
		default:
			return { label: key, short: key };
	}
}

function salesKey(group: GroupKey, fact: SaleFact, store: Store): string {
	switch (group) {
		case "month":
			return monthKey(fact.date);
		case "week":
			return weekStart(fact.date);
		case "customer":
			return fact.customerId;
		case "product":
			return fact.productId;
		case "salesperson":
			return fact.salespersonId;
		case "territory":
			return store.customerById.get(fact.customerId)?.territoryId ?? "Unknown";
		case "category":
			return store.productById.get(fact.productId)?.category ?? "Unknown";
	}
}

function timeKeys(group: "month" | "week", from: string, to: string): string[] {
	const keys: string[] = [];
	if (group === "month") {
		for (let key = monthKey(from); key <= monthKey(to); key = shiftMonth(key, 1)) keys.push(key);
	} else {
		for (let key = weekStart(from); key <= to; key = addDays(key, 7)) keys.push(key);
	}
	return keys;
}

interface SalesRow extends Described {
	key: string;
	revenue: number;
	pieces: number;
	invoices: number;
}

const INITIAL_ROWS = 25;

function SalesReport() {
	const { store, facts } = useScope();
	const [period, setPeriod] = useState<PeriodKey>("last4");
	const [group, setGroup] = useState<GroupKey>("month");
	const [showAll, setShowAll] = useState(false);
	const range = PERIODS[period];
	const isTime = group === "month" || group === "week";
	const perPiece = group === "product" || group === "category";

	const report = useMemo(() => {
		const inRange = facts.filter((fact) => fact.date >= range.from && fact.date <= range.to);
		const acc = new Map<string, { revenue: number; pieces: number; docs: Set<string> }>();
		const allDocs = new Set<string>();
		let revenue = 0;
		let pieces = 0;
		const customers = new Set<string>();
		for (const fact of inRange) {
			const key = salesKey(group, fact, store);
			let entry = acc.get(key);
			if (!entry) {
				entry = { revenue: 0, pieces: 0, docs: new Set() };
				acc.set(key, entry);
			}
			entry.revenue += fact.revenue;
			entry.pieces += fact.pieces;
			revenue += fact.revenue;
			pieces += fact.pieces;
			customers.add(fact.customerId);
			if (store.invoiceById.has(fact.docId)) {
				entry.docs.add(fact.docId);
				allDocs.add(fact.docId);
			}
		}
		const keys = group === "month" || group === "week" ? timeKeys(group, range.from, range.to) : [...acc.keys()];
		const rows: SalesRow[] = keys.map((key) => {
			const entry = acc.get(key);
			return { key, ...describe(group, key, store), revenue: entry?.revenue ?? 0, pieces: entry?.pieces ?? 0, invoices: entry?.docs.size ?? 0 };
		});
		if (group !== "month" && group !== "week") rows.sort((a, b) => b.revenue - a.revenue);
		return { rows, revenue, pieces, invoices: allDocs.size, customers: customers.size };
	}, [facts, range, group, store]);

	const avg = (row: { revenue: number; pieces: number; invoices: number }) => (perPiece ? (row.pieces > 0 ? row.revenue / row.pieces : 0) : row.invoices > 0 ? row.revenue / row.invoices : 0);
	const avgLabel = perPiece ? "Avg per pc" : "Avg invoice";
	const groupLabel = GROUPS.find((option) => option.value === group)?.label ?? "Group";
	const shown = showAll ? report.rows : report.rows.slice(0, INITIAL_ROWS);
	const top = report.rows.slice(0, 12).map((row) => ({ name: row.short.length > 22 ? `${row.short.slice(0, 21).trimEnd()}...` : row.short, revenue: row.revenue }));
	const timeData = report.rows.map((row) => ({ name: row.short, revenue: row.revenue }));

	const exportCsv = () =>
		downloadCsv(
			`niaga-sales-by-${group}-${range.from}-to-${range.to}.csv`,
			[groupLabel, "Detail", "Revenue (Rp)", "Share (%)", "Units (pcs)", "Invoices", `${avgLabel} (Rp)`],
			report.rows.map((row) => [
				row.label,
				row.sub ?? "",
				Math.round(row.revenue),
				report.revenue ? Number(((row.revenue / report.revenue) * 100).toFixed(2)) : 0,
				row.pieces,
				row.invoices,
				Math.round(avg(row)),
			]),
		);

	return (
		<div className="space-y-5">
			<div className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-end">
				<PeriodSelect value={period} onChange={setPeriod} />
				<GroupPicker
					label="Group by"
					value={group}
					onChange={(next) => {
						setGroup(next);
						setShowAll(false);
					}}
					options={GROUPS}
				/>
			</div>
			<Definition>Revenue is the tax base (DPP, before PPN) of posted invoices on the invoice date, less credit notes on the credit note date. Units are pieces, net of returns.</Definition>

			<KpiStrip>
				<Kpi label="Revenue" value={rpShort(report.revenue)} note={`${fmtDay(range.from)} to ${fmtDay(range.to)}`} />
				<Kpi label="Invoices" value={num(report.invoices)} note={`For ${plural(report.customers, "customer")}`} />
				<Kpi label="Units sold" value={num(report.pieces)} note="Pieces, net of returns" />
				<Kpi label="Avg invoice value" value={rpShort(report.invoices ? report.revenue / report.invoices : 0)} note="Before PPN" />
			</KpiStrip>

			<Card>
				<CardHeader title={isTime ? `Revenue by ${groupLabel.toLowerCase()}` : `Top ${Math.min(12, report.rows.length)} by revenue`} subtitle={`${range.label}, ${fmtDate(range.from)} to ${fmtDate(range.to)}`} />
				{report.rows.length === 0 ? (
					<Empty icon={<Info className="size-5" aria-hidden />} title="No revenue in this period" body="Pick a longer period to see invoiced sales." />
				) : isTime && group === "month" ? (
					<div className="h-60 px-2 pb-3 pt-3 md:h-76 md:px-4">
						<ResponsiveContainer width="100%" height="90%">
							<BarChart data={timeData} margin={{ top: 20, right: 12, bottom: 0, left: 0 }}>
								<CartesianGrid {...GRID} />
								<XAxis dataKey="name" {...AXIS} />
								<YAxis {...AXIS} tickFormatter={axisRp} width={56} />
								<Tooltip content={<ChartTooltip />} cursor={{ fill: "#F5F7FA" }} />
								<Bar dataKey="revenue" name="Revenue" radius={[6, 6, 0, 0]} maxBarSize={72}>
									{timeData.map((entry, index) => (
										<Cell key={entry.name} fill={index === timeData.length - 1 && range.to === TODAY ? SERIES.primarySoft : SERIES.primary} />
									))}
									<LabelList dataKey="revenue" position="top" formatter={(value: unknown) => (typeof value === "number" ? axisRp(value) : "")} style={{ fill: "#3B4658", fontSize: 12 }} />
								</Bar>
							</BarChart>
						</ResponsiveContainer>
						{range.to === TODAY && <p className="-mt-1 px-2 text-right text-xs text-ink-600">Lighter bar: month to date</p>}
					</div>
				) : isTime ? (
					<div className="h-56 px-2 pb-3 pt-3 md:h-72 md:px-4">
						<ResponsiveContainer width="100%" height="100%">
							<AreaChart data={timeData} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
								<defs>
									<linearGradient id="sales-fill" x1="0" x2="0" y1="0" y2="1">
										<stop offset="0%" stopColor={SERIES.primary} stopOpacity={0.22} />
										<stop offset="100%" stopColor={SERIES.primary} stopOpacity={0.02} />
									</linearGradient>
								</defs>
								<CartesianGrid {...GRID} />
								<XAxis dataKey="name" {...AXIS} minTickGap={12} />
								<YAxis {...AXIS} tickFormatter={axisRp} width={56} />
								<Tooltip content={<ChartTooltip />} />
								<Area type="monotone" dataKey="revenue" name="Revenue" stroke={SERIES.primary} strokeWidth={2} fill="url(#sales-fill)" activeDot={{ r: 4 }} />
							</AreaChart>
						</ResponsiveContainer>
					</div>
				) : (
					<div className="px-2 pb-3 pt-2 md:px-4" style={{ height: top.length * 30 + 40 }}>
						<ResponsiveContainer width="100%" height="100%">
							<BarChart data={top} layout="vertical" margin={{ top: 4, right: 16, bottom: 0, left: 0 }}>
								<CartesianGrid {...GRID} vertical horizontal={false} />
								<XAxis type="number" {...AXIS} tickFormatter={axisRp} />
								<YAxis type="category" dataKey="name" {...AXIS} width={150} interval={0} />
								<Tooltip content={<ChartTooltip />} cursor={{ fill: "#F5F7FA" }} />
								<Bar dataKey="revenue" name="Revenue" fill={SERIES.primary} barSize={16} radius={[0, 4, 4, 0]} />
							</BarChart>
						</ResponsiveContainer>
					</div>
				)}
			</Card>

			<Card className="overflow-hidden">
				<CardHeader title={`Sales by ${groupLabel.toLowerCase()}`} subtitle={plural(report.rows.length, "row")} action={<ExportButton onClick={exportCsv} />} />
				<div className="scroll-thin mt-3 overflow-x-auto">
					<table className="num w-full text-left">
						<thead>
							<tr>
								<th scope="col" className={clsx(th, stickyTh)}>
									{groupLabel}
								</th>
								<th scope="col" className={clsx(th, "text-right")}>
									Revenue
								</th>
								<th scope="col" className={clsx(th, "text-right")}>
									Share
								</th>
								<th scope="col" className={clsx(th, "text-right")}>
									Units (pcs)
								</th>
								<th scope="col" className={clsx(th, "text-right")}>
									Invoices
								</th>
								<th scope="col" className={clsx(th, "text-right")}>
									{avgLabel}
								</th>
							</tr>
						</thead>
						<tbody>
							{shown.map((row) => {
								const share = report.revenue ? row.revenue / report.revenue : 0;
								return (
									<tr key={row.key} className="hover:bg-ink-50/70">
										<th scope="row" className={clsx(td, stickyTd, "max-w-64 font-normal md:max-w-96")}>
											{row.to ? (
												<Link to={row.to} className={cellLink}>
													<span className="truncate">{row.label}</span>
												</Link>
											) : (
												<span className="font-medium text-ink-900">{row.label}</span>
											)}
											{row.sub && <p className="truncate text-xs text-ink-600">{row.sub}</p>}
										</th>
										<td className={clsx(td, "text-right font-medium text-ink-900")}>{rp(row.revenue)}</td>
										<td className={clsx(td, "text-right")}>
											<div className="flex items-center justify-end gap-2">
												<span className="hidden h-1.5 w-16 overflow-hidden rounded-full bg-ink-100 lg:block" aria-hidden>
													<span className="block h-full rounded-full bg-primary-600" style={{ width: `${Math.max(0, Math.min(1, share)) * 100}%` }} />
												</span>
												<span className="w-14">{pct(share)}</span>
											</div>
										</td>
										<td className={clsx(td, "text-right")}>{num(row.pieces)}</td>
										<td className={clsx(td, "text-right")}>{num(row.invoices)}</td>
										<td className={clsx(td, "text-right")}>{rp(avg(row))}</td>
									</tr>
								);
							})}
						</tbody>
						<tfoot className="font-semibold text-ink-900">
							<tr className="bg-ink-50">
								<th scope="row" className={clsx(td, "sticky left-0 z-[1] bg-ink-50 text-left md:static")}>
									Total
								</th>
								<td className={clsx(td, "text-right")}>{rp(report.revenue)}</td>
								<td className={clsx(td, "text-right")}>{pct(report.revenue ? 1 : 0)}</td>
								<td className={clsx(td, "text-right")}>{num(report.pieces)}</td>
								<td className={clsx(td, "text-right")}>{num(report.invoices)}</td>
								<td className={clsx(td, "text-right")}>{rp(avg(report))}</td>
							</tr>
						</tfoot>
					</table>
				</div>
				<ShowMore shown={shown.length} total={report.rows.length} onClick={() => setShowAll(true)} />
			</Card>
		</div>
	);
}

/* Margin */

type MarginGroup = "category" | "product" | "customer" | "segment";
const MARGIN_GROUPS: { value: MarginGroup; label: string }[] = [
	{ value: "category", label: "Category" },
	{ value: "product", label: "Product" },
	{ value: "customer", label: "Customer" },
	{ value: "segment", label: "Segment" },
];
const LOW_GM = 0.07;
const HIGH_GM = 0.11;

function gmTone(ratio: number): Tone {
	return ratio < LOW_GM ? "hold" : ratio > HIGH_GM ? "ok" : "neutral";
}

function marginKey(group: MarginGroup, fact: SaleFact, store: Store): string {
	switch (group) {
		case "category":
			return store.productById.get(fact.productId)?.category ?? "Unknown";
		case "product":
			return fact.productId;
		case "customer":
			return fact.customerId;
		case "segment":
			return store.customerById.get(fact.customerId)?.segment ?? "Unknown";
	}
}

interface MarginRow extends Described {
	key: string;
	revenue: number;
	cost: number;
	gm: number;
	ratio: number;
}

function summarise(key: string, described: Described, revenue: number, cost: number): MarginRow {
	const gm = revenue - cost;
	return { key, ...described, revenue, cost, gm, ratio: revenue ? gm / revenue : 0 };
}

function MarginReport() {
	const { store, facts } = useScope();
	const [period, setPeriod] = useState<PeriodKey>("last4");
	const [group, setGroup] = useState<MarginGroup>("category");
	const [showAll, setShowAll] = useState(false);
	const range = PERIODS[period];

	const report = useMemo(() => {
		const inRange = facts.filter((fact) => fact.date >= range.from && fact.date <= range.to);
		const build = (by: MarginGroup) => {
			const acc = new Map<string, { revenue: number; cost: number }>();
			for (const fact of inRange) {
				const key = marginKey(by, fact, store);
				const entry = acc.get(key) ?? { revenue: 0, cost: 0 };
				entry.revenue += fact.revenue;
				entry.cost += fact.cost;
				acc.set(key, entry);
			}
			return [...acc].map(([key, entry]) => summarise(key, describe(by, key, store), entry.revenue, entry.cost)).sort((a, b) => b.revenue - a.revenue);
		};
		const revenue = inRange.reduce((sum, fact) => sum + fact.revenue, 0);
		const cost = inRange.reduce((sum, fact) => sum + fact.cost, 0);
		return { rows: build(group), categories: build("category"), total: summarise("total", { label: "Total", short: "Total" }, revenue, cost) };
	}, [facts, range, group, store]);

	const groupLabel = MARGIN_GROUPS.find((option) => option.value === group)?.label ?? "Group";
	const shown = showAll ? report.rows : report.rows.slice(0, INITIAL_ROWS);
	const chartData = report.categories.map((row) => ({ name: row.label, gm: Number((row.ratio * 100).toFixed(2)), color: row.ratio < LOW_GM ? SERIES.amber : row.ratio > HIGH_GM ? SERIES.teal : SERIES.primary }));

	const exportCsv = () =>
		downloadCsv(
			`niaga-margin-by-${group}-${range.from}-to-${range.to}.csv`,
			[groupLabel, "Detail", "Revenue (Rp)", "COGS (Rp)", "Gross margin (Rp)", "GM (%)"],
			report.rows.map((row) => [row.label, row.sub ?? "", Math.round(row.revenue), Math.round(row.cost), Math.round(row.gm), Number((row.ratio * 100).toFixed(2))]),
		);

	return (
		<div className="space-y-5">
			<div className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-end">
				<PeriodSelect value={period} onChange={setPeriod} />
				<GroupPicker
					label="Group by"
					value={group}
					onChange={(next) => {
						setGroup(next);
						setShowAll(false);
					}}
					options={MARGIN_GROUPS}
				/>
			</div>
			<Definition>
				Gross margin is revenue (DPP, after credit notes) less cost of goods sold at standard piece cost. Resellable returns reverse their cost; damaged returns stay in cost. Under {pct(LOW_GM, 0)} is flagged amber, over {pct(HIGH_GM, 0)} teal.
			</Definition>

			<KpiStrip>
				<Kpi label="Revenue" value={rpShort(report.total.revenue)} note={range.label} />
				<Kpi label="Cost of goods" value={rpShort(report.total.cost)} note={`${pct(report.total.revenue ? report.total.cost / report.total.revenue : 0)} of revenue`} />
				<Kpi label="Gross margin" value={rpShort(report.total.gm)} note="Revenue less COGS" />
				<Kpi label="GM %" value={pct(report.total.ratio)} note={<Chip tone={gmTone(report.total.ratio)}>{report.total.ratio < LOW_GM ? "Below floor" : report.total.ratio > HIGH_GM ? "Healthy" : "Within band"}</Chip>} />
			</KpiStrip>

			<div className="grid gap-5 xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] xl:items-start">
				<Card>
					<CardHeader title="GM % by category" subtitle="Dashed lines mark the 7% and 11% bands" />
					<div className="h-56 px-2 pb-3 pt-3 md:h-72 md:px-4">
						<ResponsiveContainer width="100%" height="100%">
							<BarChart data={chartData} margin={{ top: 20, right: 12, bottom: 0, left: 0 }}>
								<CartesianGrid {...GRID} />
								<XAxis dataKey="name" {...AXIS} interval={0} />
								<YAxis {...AXIS} tickFormatter={(value: number) => `${value}%`} width={40} />
								<Tooltip content={<ChartTooltip format={(value) => pct(value / 100)} />} cursor={{ fill: "#F5F7FA" }} />
								<ReferenceLine y={LOW_GM * 100} stroke={SERIES.amber} strokeDasharray="4 4" />
								<ReferenceLine y={HIGH_GM * 100} stroke={SERIES.teal} strokeDasharray="4 4" />
								<Bar dataKey="gm" name="GM %" radius={[4, 4, 0, 0]} maxBarSize={56}>
									{chartData.map((entry) => (
										<Cell key={entry.name} fill={entry.color} />
									))}
									<LabelList dataKey="gm" position="top" formatter={(value: unknown) => (typeof value === "number" ? `${dec(value)}%` : "")} style={{ fill: "#3B4658", fontSize: 12 }} />
								</Bar>
							</BarChart>
						</ResponsiveContainer>
					</div>
				</Card>

				<Card className="overflow-hidden">
					<CardHeader title={`Margin by ${groupLabel.toLowerCase()}`} subtitle={plural(report.rows.length, "row")} action={<ExportButton onClick={exportCsv} />} />
					<div className="scroll-thin mt-3 overflow-x-auto">
						<table className="num w-full text-left">
							<thead>
								<tr>
									<th scope="col" className={clsx(th, stickyTh)}>
										{groupLabel}
									</th>
									<th scope="col" className={clsx(th, "text-right")}>
										Revenue
									</th>
									<th scope="col" className={clsx(th, "text-right")}>
										COGS
									</th>
									<th scope="col" className={clsx(th, "text-right")}>
										Gross margin
									</th>
									<th scope="col" className={clsx(th, "text-right")}>
										GM %
									</th>
								</tr>
							</thead>
							<tbody>
								{shown.map((row) => (
									<tr key={row.key} className="hover:bg-ink-50/70">
										<th scope="row" className={clsx(td, stickyTd, "max-w-64 font-normal md:max-w-80")}>
											{row.to ? (
												<Link to={row.to} className={cellLink}>
													<span className="truncate">{row.label}</span>
												</Link>
											) : (
												<span className="font-medium text-ink-900">{row.label}</span>
											)}
											{row.sub && <p className="truncate text-xs text-ink-600">{row.sub}</p>}
										</th>
										<td className={clsx(td, "text-right")}>{rp(row.revenue)}</td>
										<td className={clsx(td, "text-right")}>{rp(row.cost)}</td>
										<td className={clsx(td, "text-right font-medium text-ink-900")}>{rp(row.gm)}</td>
										<td className={clsx(td, "text-right")}>
											<Chip tone={gmTone(row.ratio)} dot={false}>
												{pct(row.ratio)}
											</Chip>
										</td>
									</tr>
								))}
							</tbody>
							<tfoot className="font-semibold text-ink-900">
								<tr className="bg-ink-50">
									<th scope="row" className={clsx(td, "sticky left-0 z-[1] bg-ink-50 text-left md:static")}>
										Total
									</th>
									<td className={clsx(td, "text-right")}>{rp(report.total.revenue)}</td>
									<td className={clsx(td, "text-right")}>{rp(report.total.cost)}</td>
									<td className={clsx(td, "text-right")}>{rp(report.total.gm)}</td>
									<td className={clsx(td, "text-right")}>{pct(report.total.ratio)}</td>
								</tr>
							</tfoot>
						</table>
					</div>
					<ShowMore shown={shown.length} total={report.rows.length} onClick={() => setShowAll(true)} />
				</Card>
			</div>
		</div>
	);
}

/* AR aging */

interface AgingCustomerRow extends AgingRow {
	customerId: string;
	name: string;
	code: string;
	territory: string;
	terms: string;
	limit: number;
}

function AgingReport() {
	const { store, invoices } = useScope();
	const [territory, setTerritory] = useState("all");
	const [showAll, setShowAll] = useState(false);

	const report = useMemo(() => {
		const scoped: Invoice[] = territory === "all" ? invoices : invoices.filter((invoice) => store.customerById.get(invoice.customerId)?.territoryId === territory);
		const counts: Record<AgingBucket, number> = { current: 0, d30: 0, d60: 0, d90: 0, d90p: 0 };
		const byCustomer = new Map<string, Invoice[]>();
		for (const invoice of scoped) {
			if (outstanding(invoice) <= 0) continue;
			counts[agingBucket(invoice.dueDate)] += 1;
			const list = byCustomer.get(invoice.customerId);
			if (list) list.push(invoice);
			else byCustomer.set(invoice.customerId, [invoice]);
		}
		const rows: AgingCustomerRow[] = [...byCustomer].map(([customerId, list]) => {
			const customer = store.customerById.get(customerId);
			return {
				...aging(list),
				customerId,
				name: customer?.name ?? customerId,
				code: customer?.code ?? "",
				territory: TERRITORIES.find((candidate) => candidate.id === customer?.territoryId)?.name ?? "",
				terms: customer ? TERMS_LABEL[customer.terms] : "",
				limit: customer?.creditLimit ?? 0,
			};
		});
		rows.sort((a, b) => b.total - a.total);
		return { total: aging(scoped), counts, rows };
	}, [invoices, territory, store]);

	const chartData = AGING_BUCKETS.map((bucket) => ({ name: bucket.short, amount: report.total[bucket.key], color: bucket.color }));
	const overdue = report.total.total - report.total.current;
	const shown = showAll ? report.rows : report.rows.slice(0, INITIAL_ROWS);
	const territoryName = territory === "all" ? "all-territories" : territory.toLowerCase();

	const exportCsv = () =>
		downloadCsv(
			`niaga-ar-aging-${territoryName}-${TODAY}.csv`,
			["Customer code", "Customer", "Territory", "Terms", "Current (Rp)", "1 to 30 (Rp)", "31 to 60 (Rp)", "61 to 90 (Rp)", "Over 90 (Rp)", "Total (Rp)", "Credit limit (Rp)", "Open invoices"],
			report.rows.map((row) => [row.code, row.name, row.territory, row.terms, row.current, row.d30, row.d60, row.d90, row.d90p, row.total, row.limit, row.count]),
		);

	return (
		<div className="space-y-5">
			<div className="flex flex-col gap-3 md:flex-row md:items-end">
				<Field label="Territory" className="w-full md:w-60">
					{(props) => (
						<Select
							{...props}
							value={territory}
							onChange={(event) => {
								setTerritory(event.target.value);
								setShowAll(false);
							}}
						>
							<option value="all">All territories</option>
							{TERRITORIES.map((option) => (
								<option key={option.id} value={option.id}>
									{option.name}
								</option>
							))}
						</Select>
					)}
				</Field>
			</div>
			<Definition>Open invoice balances including PPN, after payments and credit notes, aged by days past the due date as of {fmtDate(TODAY)}.</Definition>

			<div className="grid gap-5 xl:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
				<Card>
					<CardHeader title="Receivables by age" subtitle={`${rp(report.total.total)} open on ${plural(report.total.count, "invoice")}`} />
					<div className="h-56 px-2 pb-3 pt-3 md:h-72 md:px-4">
						<ResponsiveContainer width="100%" height="100%">
							<BarChart data={chartData} margin={{ top: 20, right: 12, bottom: 0, left: 0 }}>
								<CartesianGrid {...GRID} />
								<XAxis dataKey="name" {...AXIS} interval={0} />
								<YAxis {...AXIS} tickFormatter={axisRp} width={56} />
								<Tooltip content={<ChartTooltip />} cursor={{ fill: "#F5F7FA" }} />
								<Bar dataKey="amount" name="Outstanding" radius={[4, 4, 0, 0]} maxBarSize={64}>
									{chartData.map((entry) => (
										<Cell key={entry.name} fill={entry.color} />
									))}
									<LabelList dataKey="amount" position="top" formatter={(value: unknown) => (typeof value === "number" ? axisRp(value) : "")} style={{ fill: "#3B4658", fontSize: 12 }} />
								</Bar>
							</BarChart>
						</ResponsiveContainer>
					</div>
				</Card>
				<Card>
					<CardHeader title="Buckets" subtitle={`${rp(overdue)} overdue, ${pct(report.total.total ? overdue / report.total.total : 0)} of the open balance`} />
					<ul className="mt-2 divide-y divide-ink-100 px-4 pb-2 md:px-5">
						{AGING_BUCKETS.map((bucket) => {
							const amount = report.total[bucket.key];
							const share = report.total.total ? amount / report.total.total : 0;
							return (
								<li key={bucket.key} className="num flex items-center gap-3 py-2.5">
									<span className="size-2.5 shrink-0 rounded-full" style={{ background: bucket.color }} aria-hidden />
									<div className="min-w-0 flex-1">
										<p className="font-medium text-ink-900">{bucket.label}</p>
										<p className="text-sm text-ink-600">
											{plural(report.counts[bucket.key], "invoice")}, {pct(share)}
										</p>
									</div>
									<span className="font-semibold text-ink-900">{rpShort(amount)}</span>
								</li>
							);
						})}
					</ul>
				</Card>
			</div>

			<Card className="overflow-hidden">
				<CardHeader title="Aging by customer" subtitle={`${plural(report.rows.length, "customer")} with an open balance, largest first`} action={<ExportButton onClick={exportCsv} />} />
				{report.rows.length === 0 ? (
					<Empty icon={<Info className="size-5" aria-hidden />} title="Nothing outstanding" body="Every invoice in this selection is paid or credited." />
				) : (
					<div className="scroll-thin mt-3 overflow-x-auto">
						<table className="num w-full text-left">
							<thead>
								<tr>
									<th scope="col" className={clsx(th, stickyTh)}>
										Customer
									</th>
									{AGING_BUCKETS.map((bucket) => (
										<th key={bucket.key} scope="col" className={clsx(th, "text-right")}>
											{bucket.short}
										</th>
									))}
									<th scope="col" className={clsx(th, "text-right")}>
										Total
									</th>
									<th scope="col" className={clsx(th, "text-right")}>
										Credit limit
									</th>
								</tr>
							</thead>
							<tbody>
								{shown.map((row) => (
									<tr key={row.customerId} className="hover:bg-ink-50/70">
										<th scope="row" className={clsx(td, stickyTd, "max-w-56 font-normal md:max-w-80")}>
											<Link to={`/customers/${row.customerId}`} className={cellLink}>
												<span className="truncate">{row.name}</span>
											</Link>
											<p className="truncate text-xs text-ink-600">
												{row.code}, {row.territory}, {row.terms}
											</p>
										</th>
										{AGING_BUCKETS.map((bucket) => (
											<td key={bucket.key} className={clsx(td, "text-right", row[bucket.key] <= 0 ? "text-ink-400" : bucket.key === "current" || bucket.key === "d30" ? "text-ink-900" : "font-medium text-bad-700")}>
												{row[bucket.key] > 0 ? rp(row[bucket.key]) : "0"}
											</td>
										))}
										<td className={clsx(td, "text-right font-semibold text-ink-900")}>{rp(row.total)}</td>
										<td className={clsx(td, "text-right text-ink-700")}>{row.limit > 0 ? rp(row.limit) : "Cash on delivery"}</td>
									</tr>
								))}
							</tbody>
							<tfoot className="font-semibold text-ink-900">
								<tr className="bg-ink-50">
									<th scope="row" className={clsx(td, "sticky left-0 z-[1] bg-ink-50 text-left md:static")}>
										Total
									</th>
									{AGING_BUCKETS.map((bucket) => (
										<td key={bucket.key} className={clsx(td, "text-right")}>
											{rp(report.total[bucket.key])}
										</td>
									))}
									<td className={clsx(td, "text-right")}>{rp(report.total.total)}</td>
									<td className={td} />
								</tr>
							</tfoot>
						</table>
					</div>
				)}
				<ShowMore shown={shown.length} total={report.rows.length} onClick={() => setShowAll(true)} />
			</Card>
		</div>
	);
}
