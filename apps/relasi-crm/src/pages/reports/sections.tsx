import clsx from "clsx";
import { Download } from "lucide-react";
import type { ReactNode } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ACTIVITY_HEX } from "../../components/activity";
import { ACTIVITY_LABELS } from "../../db/catalog";
import type { ActivityType } from "../../db/types";
import { axisRupiah, tooltipRupiah, useChartTheme } from "../../lib/chartTheme";
import { formatMonthShort, formatNumber, formatPercent, formatRupiahCompact, pluralize } from "../../lib/format";
import type { FunnelStep, MonthForecast } from "../../lib/metrics";
import { STAGE_TONES } from "../../lib/tones";
import { Button } from "../../ui/Button";
import { Card, CardHeader, EmptyState } from "../../ui/display";
import { ChartFigure, SrTable } from "../dashboard/parts";

export interface CsvExport {
	key: string;
	label: string;
	filename: string;
	header: string[];
	rows: (string | number)[][];
}

/** Card frame shared by every report: title, description, per-card CSV export. */
export function ReportCard({
	id,
	title,
	description,
	csv,
	onExport,
	children,
	className,
}: {
	id: string;
	title: string;
	description: ReactNode;
	csv: CsvExport;
	onExport: (csv: CsvExport) => void;
	children: ReactNode;
	className?: string;
}) {
	return (
		<Card className={clsx("flex min-w-0 flex-col", className)} aria-labelledby={`${id}-title`}>
			<CardHeader
				id={`${id}-title`}
				title={title}
				description={description}
				action={
					<Button size="sm" variant="ghost" icon={<Download aria-hidden />} onClick={() => onExport(csv)} disabled={csv.rows.length === 0} aria-label={`Export ${title} as CSV`}>
						CSV
					</Button>
				}
			/>
			<div className="flex min-w-0 flex-1 flex-col px-4 pb-4 pt-4 md:px-5 md:pb-5">{children}</div>
		</Card>
	);
}

export function ReportEmpty({ icon, title, description }: { icon: ReactNode; title: string; description: string }) {
	return <EmptyState icon={icon} title={title} description={description} className="flex-1 py-8" />;
}

/* Bar list: label, value and a proportional bar, readable at any width. */

export interface BarListRow {
	key: string;
	label: ReactNode;
	value: number;
	display: ReactNode;
	meta?: ReactNode;
}

export function BarList({ rows, barClass, label }: { rows: BarListRow[]; barClass: string; label: string }) {
	const max = Math.max(1, ...rows.map((r) => r.value));
	return (
		<ul className="space-y-3" aria-label={label}>
			{rows.map((row) => (
				<li key={row.key} className="min-w-0">
					<div className="flex items-baseline justify-between gap-3 text-sm">
						<span className="min-w-0 truncate text-fg">{row.label}</span>
						<span className="shrink-0 font-semibold tabular-nums text-fg">
							{row.display}
							{row.meta ? <span className="ml-1.5 text-xs font-normal text-subtle">{row.meta}</span> : null}
						</span>
					</div>
					<div className="mt-1.5 h-2 overflow-hidden rounded-full bg-sunken" aria-hidden>
						<div className={clsx("h-full rounded-full transition-[width] duration-500 ease-[var(--ease-soft)]", barClass)} style={{ width: `${(row.value / max) * 100}%` }} />
					</div>
				</li>
			))}
		</ul>
	);
}

/* Funnel */

export function FunnelChart({ steps }: { steps: FunnelStep[] }) {
	const top = Math.max(1, steps[0]?.reached ?? 1);
	const last = steps[steps.length - 1];
	return (
		<>
			<ol className="space-y-2.5">
				{steps.map((step, i) => (
					<li key={step.stage.id} className="grid grid-cols-[6.5rem_minmax(0,1fr)_auto] items-center gap-3 md:grid-cols-[7.5rem_minmax(0,1fr)_7rem]">
						<span className="flex min-w-0 items-center gap-1.5 text-sm text-fg">
							<span className={clsx("size-2 shrink-0 rounded-full", STAGE_TONES[step.stage.tone].dot)} aria-hidden />
							<span className="truncate">{step.stage.name}</span>
						</span>
						<div className="flex h-7 items-center justify-center rounded-md bg-sunken/60" aria-hidden>
							<div
								className={clsx("h-full rounded-md transition-[width] duration-500 ease-[var(--ease-soft)]", STAGE_TONES[step.stage.tone].dot)}
								style={{ width: `${Math.max(2, (step.reached / top) * 100)}%` }}
							/>
						</div>
						<span className="text-right text-xs tabular-nums text-muted">
							<span className="text-sm font-semibold text-fg">{formatNumber(step.reached)}</span>
							<span className="ml-1.5">{i === 0 ? "entered" : `${formatPercent(step.conversion)} step`}</span>
						</span>
					</li>
				))}
			</ol>
			{last && steps[0] ? (
				<p className="mt-4 rounded-lg bg-sunken px-3 py-2 text-xs text-muted">
					<span className="font-semibold text-fg">{formatPercent(steps[0].reached ? last.reached / steps[0].reached : 0, 1)}</span> of deals created in this period reached{" "}
					{last.stage.name}.
				</p>
			) : null}
		</>
	);
}

/* Horizontal bars: average sales cycle */

export function CycleChart({ rows }: { rows: { label: string; days: number; count: number }[] }) {
	const theme = useChartTheme();
	const height = rows.length * 34 + 36;
	const summary = `Average days from creation to close: ${rows.map((r) => `${r.label} ${Math.round(r.days)} days over ${pluralize(r.count, "won deal")}`).join("; ")}.`;
	return (
		<ChartFigure label={summary} height={height}>
			<ResponsiveContainer width="100%" height="100%">
				<BarChart data={rows} layout="vertical" margin={{ top: 0, right: 16, bottom: 0, left: 0 }}>
					<CartesianGrid horizontal={false} stroke={theme.grid} strokeDasharray="3 3" />
					<XAxis type="number" tick={theme.tick} tickLine={false} axisLine={{ stroke: theme.axis }} tickCount={5} allowDecimals={false} unit=" d" />
					<YAxis type="category" dataKey="label" tick={theme.tick} tickLine={false} axisLine={false} width={92} />
					<Tooltip {...theme.tooltip} formatter={(v) => `${Math.round(Number(v))} days`} />
					<Bar dataKey="days" name="Average cycle" fill={theme.brand} radius={[0, 4, 4, 0]} maxBarSize={18} />
				</BarChart>
			</ResponsiveContainer>
		</ChartFigure>
	);
}

/* Stacked horizontal bars: activities per rep by type */

export const ACTIVITY_TYPES: ActivityType[] = ["call", "meeting", "email", "note", "task"];

export function ActivityChart({ rows }: { rows: ({ label: string; total: number } & Record<ActivityType, number>)[] }) {
	const theme = useChartTheme();
	const height = rows.length * 34 + 36;
	const summary = `Completed activities per rep: ${rows.map((r) => `${r.label} ${r.total}`).join(", ")}.`;
	return (
		<>
			<ChartLegend items={ACTIVITY_TYPES.map((t) => ({ label: ACTIVITY_LABELS[t], color: ACTIVITY_HEX[t] }))} />
			<ChartFigure label={summary} height={height} className="mt-3">
				<ResponsiveContainer width="100%" height="100%">
					<BarChart data={rows} layout="vertical" margin={{ top: 0, right: 16, bottom: 0, left: 0 }}>
						<CartesianGrid horizontal={false} stroke={theme.grid} strokeDasharray="3 3" />
						<XAxis type="number" tick={theme.tick} tickLine={false} axisLine={{ stroke: theme.axis }} allowDecimals={false} tickCount={5} />
						<YAxis type="category" dataKey="label" tick={theme.tick} tickLine={false} axisLine={false} width={92} />
						<Tooltip {...theme.tooltip} />
						{ACTIVITY_TYPES.map((t, i) => (
							<Bar key={t} dataKey={t} name={ACTIVITY_LABELS[t]} stackId="a" fill={ACTIVITY_HEX[t]} maxBarSize={18} radius={i === ACTIVITY_TYPES.length - 1 ? [0, 4, 4, 0] : 0} />
						))}
					</BarChart>
				</ResponsiveContainer>
			</ChartFigure>
			<SrTable
				caption="Completed activities per rep by type"
				header={["Rep", ...ACTIVITY_TYPES.map((t) => ACTIVITY_LABELS[t]), "Total"]}
				rows={rows.map((r) => [r.label, ...ACTIVITY_TYPES.map((t) => r[t]), r.total])}
			/>
		</>
	);
}

/* Stacked columns: forecast by month */

const MONTH_SERIES = [
	{ key: "won", label: "Won" },
	{ key: "commit", label: "Commit" },
	{ key: "bestCase", label: "Best case" },
	{ key: "pipeline", label: "Pipeline" },
] as const;

export function MonthForecastChart({ rows }: { rows: MonthForecast[] }) {
	const theme = useChartTheme();
	const colors: Record<(typeof MONTH_SERIES)[number]["key"], string> = {
		won: theme.dark ? "#34d399" : "#10b981",
		commit: theme.brand,
		bestCase: theme.dark ? "#4f46e5" : "#a5b4fc",
		pipeline: theme.dark ? "#475569" : "#cbd5e1",
	};
	const data = rows.map((r) => ({ ...r, label: formatMonthShort(r.month) }));
	const summary = `Revenue by month: ${data.map((r) => `${r.label} won ${formatRupiahCompact(r.won)}, open ${formatRupiahCompact(r.commit + r.bestCase + r.pipeline)}`).join("; ")}.`;
	return (
		<>
			<ChartLegend items={MONTH_SERIES.map((s) => ({ label: s.label, color: colors[s.key] }))} />
			<ChartFigure label={summary} height={260} className="mt-3">
				<ResponsiveContainer width="100%" height="100%">
					<BarChart data={data} margin={{ top: 8, right: 4, bottom: 0, left: 0 }}>
						<CartesianGrid vertical={false} stroke={theme.grid} strokeDasharray="3 3" />
						<XAxis dataKey="label" tick={theme.tick} tickLine={false} axisLine={{ stroke: theme.axis }} interval="preserveStartEnd" minTickGap={8} />
						<YAxis tickFormatter={axisRupiah} tick={theme.tick} tickLine={false} axisLine={false} width={48} tickCount={4} />
						<Tooltip {...theme.tooltip} formatter={(v) => tooltipRupiah(v)} />
						{MONTH_SERIES.map((s, i) => (
							<Bar key={s.key} dataKey={s.key} name={s.label} stackId="m" fill={colors[s.key]} maxBarSize={36} radius={i === MONTH_SERIES.length - 1 ? [4, 4, 0, 0] : 0} />
						))}
					</BarChart>
				</ResponsiveContainer>
			</ChartFigure>
			<p className="mt-2 text-2xs text-subtle">Past months show won revenue. This month onward shows open deals by expected close month; overdue close dates count in this month.</p>
		</>
	);
}

export function ChartLegend({ items }: { items: { label: string; color: string }[] }) {
	return (
		<ul className="flex flex-wrap gap-x-4 gap-y-1.5" aria-label="Legend">
			{items.map((item) => (
				<li key={item.label} className="flex items-center gap-1.5 text-xs text-muted">
					<span className="size-2.5 rounded-sm" style={{ background: item.color }} aria-hidden />
					{item.label}
				</li>
			))}
		</ul>
	);
}
