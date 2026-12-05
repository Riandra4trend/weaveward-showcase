import clsx from "clsx";
import { ArrowRight, CalendarCheck, Inbox } from "lucide-react";
import { Link, useNavigate } from "react-router";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ActivityIcon } from "../../components/activity";
import { setActivityDone } from "../../db/actions";
import { ACTIVITY_LABELS } from "../../db/catalog";
import type { Activity, Company, Deal, Team, User } from "../../db/types";
import { axisRupiah, tooltipRupiah, useChartTheme } from "../../lib/chartTheme";
import { quarterLabel } from "../../lib/dates";
import { formatAgo, formatPercent, formatRupiah, formatRupiahCompact, formatTime, pluralize } from "../../lib/format";
import type { LeaderRow, QuarterForecast, StageTotal } from "../../lib/metrics";
import { useToast } from "../../state/toast";
import { Badge, Card, CardHeader, EmptyState, Money, Progress, StageDot, UserAvatar } from "../../ui/display";
import { Checkbox } from "../../ui/forms";
import { ChartFigure, useMediaQuery } from "./parts";

const linkClass = "rounded-sm font-medium text-fg underline-offset-2 transition-colors hover:text-accent hover:underline";

/* Quarter forecast */

const SEGMENTS = [
	{ key: "won", label: "Won", hint: "Closed this quarter", bar: "bg-emerald-500 dark:bg-emerald-400" },
	{ key: "commit", label: "Commit", hint: "70% and above", bar: "bg-brand-600 dark:bg-brand-400" },
	{ key: "bestCase", label: "Best case", hint: "50 to 69%", bar: "bg-brand-300 dark:bg-brand-600" },
	{ key: "pipeline", label: "Pipeline", hint: "Below 50%", bar: "bg-slate-300 dark:bg-slate-600" },
] as const;

export function ForecastCard({ forecast, className }: { forecast: QuarterForecast; className?: string }) {
	const total = forecast.won + forecast.commit + forecast.bestCase + forecast.pipeline;
	const scale = Math.max(forecast.target, total, 1) * 1.04;
	const pctOf = (v: number) => `${Math.min(100, (v / scale) * 100)}%`;
	const attainment = forecast.target ? forecast.weighted / forecast.target : 0;
	const wonShare = forecast.target ? forecast.won / forecast.target : 0;
	const gap = Math.max(0, forecast.target - forecast.weighted);
	const daysLeft = Math.max(0, Math.ceil((forecast.end - Date.now()) / 86_400_000));
	const targetPct = (forecast.target / scale) * 100;
	const forecastPct = Math.min(100, (forecast.weighted / scale) * 100);
	const summary = `${quarterLabel(forecast.start)} forecast. Won ${formatRupiahCompact(forecast.won)}, commit ${formatRupiahCompact(forecast.commit)}, best case ${formatRupiahCompact(forecast.bestCase)}, other pipeline ${formatRupiahCompact(forecast.pipeline)}, against a target of ${formatRupiahCompact(forecast.target)}. Weighted forecast ${formatRupiahCompact(forecast.weighted)}, ${formatPercent(attainment)} of target.`;

	return (
		<Card className={clsx("flex flex-col", className)} aria-labelledby="dash-forecast">
			<CardHeader
				id="dash-forecast"
				title="Quarter forecast"
				description={`${quarterLabel(forecast.start)}, ${pluralize(daysLeft, "day")} left`}
				action={
					<Badge tone={attainment >= 1 ? "success" : attainment >= 0.8 ? "brand" : "warning"}>
						{attainment >= 1 ? "On track" : attainment >= 0.8 ? "Within reach" : "Behind target"}
					</Badge>
				}
			/>
			<div className="flex flex-1 flex-col px-4 pb-4 pt-4 md:px-5 md:pb-5">
				<div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
					<div>
						<p className="text-xs font-medium text-muted">Weighted forecast</p>
						<p className="mt-0.5 text-[1.75rem] font-semibold leading-tight tracking-tight text-fg tabular-nums md:text-[2rem]">
							<Money value={forecast.weighted} compact />
						</p>
					</div>
					<p className="pb-1 text-sm text-muted">
						<span className="font-semibold tabular-nums text-fg">{formatPercent(attainment)}</span> of <Money value={forecast.target} compact /> target
					</p>
				</div>

				<div role="img" aria-label={summary} className="relative mt-9">
					<div className="absolute -top-7 flex -translate-x-1/2 flex-col items-center" style={{ left: `${targetPct}%` }} aria-hidden>
						<span className={clsx("whitespace-nowrap rounded bg-fg px-1.5 py-0.5 text-2xs font-semibold text-canvas", targetPct > 85 && "-translate-x-1/3", targetPct < 15 && "translate-x-1/3")}>
							Target
						</span>
					</div>
					<div className="flex h-4 overflow-hidden rounded-full bg-sunken ring-1 ring-inset ring-line" aria-hidden>
						{SEGMENTS.map((s) => (
							<div
								key={s.key}
								className={clsx("h-full border-r-2 border-surface transition-[width] duration-500 ease-[var(--ease-soft)] last:border-r-0", s.bar)}
								style={{ width: pctOf(forecast[s.key]) }}
							/>
						))}
					</div>
					<div className="absolute -top-2 bottom-[-0.5rem] w-0.5 -translate-x-1/2 rounded-full bg-fg" style={{ left: `${targetPct}%` }} aria-hidden />
					<div className="absolute top-full mt-1 -translate-x-1/2 text-brand-600 dark:text-brand-300" style={{ left: `${forecastPct}%` }} aria-hidden>
						<svg viewBox="0 0 10 6" className="size-2.5 fill-current">
							<path d="M5 0 10 6H0z" />
						</svg>
					</div>
				</div>
				<p className="mt-4 text-2xs text-subtle">
					<span className="text-brand-600 dark:text-brand-300" aria-hidden>
						&#9650;
					</span>{" "}
					marks the weighted forecast. Won covers {formatPercent(wonShare)} of target.
				</p>

				<dl className="mt-auto grid grid-cols-2 gap-x-4 gap-y-3 border-t border-line pt-4 sm:grid-cols-4">
					{SEGMENTS.map((s) => (
						<div key={s.key} className="min-w-0">
							<dt className="flex items-center gap-1.5 text-xs text-muted">
								<span className={clsx("size-2.5 shrink-0 rounded-sm", s.bar)} aria-hidden />
								{s.label}
							</dt>
							<dd className="mt-0.5 text-sm font-semibold text-fg">
								<Money value={forecast[s.key]} compact />
							</dd>
							<dd className="text-2xs text-subtle">{s.hint}</dd>
						</div>
					))}
				</dl>
				{gap > 0 ? (
					<p className="mt-3 rounded-lg bg-sunken px-3 py-2 text-xs text-muted">
						<span className="font-semibold text-fg">
							<Money value={gap} compact />
						</span>{" "}
						weighted gap to close before quarter end.
					</p>
				) : (
					<p className="mt-3 rounded-lg bg-success-soft px-3 py-2 text-xs text-success">Weighted forecast is above target. Protect the commit deals.</p>
				)}
			</div>
		</Card>
	);
}

/* Pipeline by stage */

export function PipelineChartCard({ totals, className }: { totals: StageTotal[]; className?: string }) {
	const theme = useChartTheme();
	const navigate = useNavigate();
	const wide = useMediaQuery("(min-width: 640px)");
	const data = totals.map((t) => ({ id: t.stage.id, name: t.stage.name, value: t.value, count: t.count, fill: theme.stage(t.stage.tone) }));
	const openValue = totals.reduce((s, t) => s + t.value, 0);
	const openCount = totals.reduce((s, t) => s + t.count, 0);
	const summary = `Open pipeline by stage: ${totals.map((t) => `${t.stage.name} ${pluralize(t.count, "deal")}, ${formatRupiahCompact(t.value)}`).join("; ")}.`;

	return (
		<Card className={clsx("flex min-w-0 flex-col", className)} aria-labelledby="dash-pipeline">
			<CardHeader
				id="dash-pipeline"
				title="Pipeline by stage"
				description={
					<>
						<Money value={openValue} compact /> across {pluralize(openCount, "open deal")}
					</>
				}
				action={
					<Link to="/deals" className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-accent transition-colors hover:bg-accent-soft pointer-coarse:py-3">
						Open board <ArrowRight className="size-3.5" aria-hidden />
					</Link>
				}
			/>
			{openCount === 0 ? (
				<EmptyState icon={<Inbox />} title="No open deals" description="Create a deal or convert a qualified lead to fill the pipeline." className="flex-1" />
			) : (
				<>
					<ChartFigure label={summary} height={208} className="mt-3 px-2 md:px-3 [&_.recharts-bar-rectangle]:cursor-pointer">
						<ResponsiveContainer width="100%" height="100%">
							<BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
								<CartesianGrid vertical={false} stroke={theme.grid} strokeDasharray="3 3" />
								<XAxis
									dataKey="name"
									tick={theme.tick}
									tickLine={false}
									axisLine={{ stroke: theme.axis }}
									interval={0}
									tickFormatter={(name: string) => (wide || name.length <= 6 ? name : `${name.slice(0, 4)}.`)}
								/>
								<YAxis tickFormatter={axisRupiah} tick={theme.tick} tickLine={false} axisLine={false} width={48} tickCount={4} />
								<Tooltip {...theme.tooltip} formatter={(v) => tooltipRupiah(v)} />
								<Bar dataKey="value" name="Value" radius={[6, 6, 0, 0]} maxBarSize={56} onClick={(_, index) => {
									const row = data[index];
									if (row) navigate(`/deals?stage=${row.id}`);
								}} />
							</BarChart>
						</ResponsiveContainer>
					</ChartFigure>
					<ul className="mt-auto grid grid-cols-1 divide-y divide-line border-t border-line md:grid-cols-5 md:divide-x md:divide-y-0">
						{totals.map((t) => (
							<li key={t.stage.id} className="min-w-0">
								<Link
									to={`/deals?stage=${t.stage.id}`}
									className="group flex items-center justify-between gap-3 px-4 py-2.5 transition-colors hover:bg-hover focus-visible:relative md:block md:px-3 md:py-3 pointer-coarse:min-h-11"
								>
									<span className="flex min-w-0 items-center gap-1.5 text-xs font-medium text-muted group-hover:text-fg">
										<StageDot stage={t.stage} />
										<span className="truncate">{t.stage.name}</span>
										<span className="text-subtle">{t.stage.probability}%</span>
									</span>
									<span className="flex items-baseline gap-2 md:mt-1 md:justify-between">
										<span className="text-sm font-semibold text-fg">
											<Money value={t.value} compact />
										</span>
										<span className="text-2xs tabular-nums text-subtle">{pluralize(t.count, "deal")}</span>
									</span>
								</Link>
							</li>
						))}
					</ul>
				</>
			)}
		</Card>
	);
}

/* Activities due today */

export function DueTodayCard({
	today,
	overdue,
	dealMap,
	companyMap,
	className,
}: {
	today: Activity[];
	overdue: number;
	dealMap: Map<string, Deal>;
	companyMap: Map<string, Company>;
	className?: string;
}) {
	const toast = useToast();
	const complete = async (activity: Activity) => {
		try {
			await setActivityDone(activity.id, true);
			toast({
				title: "Marked as done",
				description: activity.subject,
				tone: "success",
				action: { label: "Undo", onClick: () => void setActivityDone(activity.id, false) },
			});
		} catch {
			toast({ title: "Could not update the activity", description: "Please try again.", tone: "error" });
		}
	};
	const shown = today.slice(0, 6);

	return (
		<Card className={clsx("flex min-w-0 flex-col", className)} aria-labelledby="dash-due">
			<CardHeader
				id="dash-due"
				title="Due today"
				description={today.length ? `${pluralize(today.length, "open item")} on your list` : "Calls, meetings and tasks scheduled for today"}
				action={
					overdue > 0 ? (
						<Link to="/activities" className="rounded-full" aria-label={`${overdue} overdue activities, open activities`}>
							<Badge tone="danger">{overdue} overdue</Badge>
						</Link>
					) : null
				}
			/>
			{shown.length === 0 ? (
				<EmptyState
					icon={<CalendarCheck />}
					title="All clear for today"
					description={overdue ? `Nothing due today. ${pluralize(overdue, "overdue item")} still need attention.` : "Nothing due today. Plan tomorrow from the activities calendar."}
					action={
						<Link to="/activities" className="text-sm font-medium text-accent hover:underline">
							Open activities
						</Link>
					}
					className="flex-1 py-8"
				/>
			) : (
				<ul className="mt-2 flex-1 divide-y divide-line px-4 md:px-5">
					{shown.map((a) => {
						const deal = a.dealId ? dealMap.get(a.dealId) : undefined;
						const company = a.companyId ? companyMap.get(a.companyId) : deal ? companyMap.get(deal.companyId) : undefined;
						return (
							<li key={a.id} className="flex items-center gap-3 py-2.5 animate-fade-in">
								<Checkbox
									className="-m-2 p-2"
									label={`Mark "${a.subject}" as done`}
									srLabel
									checked={false}
									onChange={() => void complete(a)}
								/>
								<div className="min-w-0 flex-1">
									<p className="truncate text-sm font-medium text-fg">{a.subject}</p>
									<p className="mt-0.5 flex min-w-0 items-center gap-1.5 text-xs text-subtle">
										<span className="font-medium tabular-nums text-muted">{formatTime(a.at)}</span>
										<span aria-hidden>·</span>
										<span>{ACTIVITY_LABELS[a.type]}</span>
										{deal ? (
											<>
												<span aria-hidden>·</span>
												<Link to={`/deals/${deal.id}`} className={clsx(linkClass, "truncate text-xs text-muted")}>
													{deal.name}
												</Link>
											</>
										) : company ? (
											<>
												<span aria-hidden>·</span>
												<Link to={`/companies/${company.id}`} className={clsx(linkClass, "truncate text-xs text-muted")}>
													{company.name}
												</Link>
											</>
										) : null}
									</p>
								</div>
								<ActivityIcon type={a.type} size="sm" />
							</li>
						);
					})}
				</ul>
			)}
			{today.length > shown.length ? (
				<Link to="/activities" className="border-t border-line px-4 py-2.5 text-xs font-medium text-accent transition-colors hover:bg-hover md:px-5">
					View {today.length - shown.length} more due today
				</Link>
			) : null}
		</Card>
	);
}

/* Leaderboard */

export function LeaderboardCard({ rows, teams, userId, className }: { rows: LeaderRow[]; teams: Map<string, Team>; userId: string; className?: string }) {
	return (
		<Card className={clsx("flex min-w-0 flex-col", className)} aria-labelledby="dash-leaders">
			<CardHeader id="dash-leaders" title="Team leaderboard" description="Won this quarter against quota" />
			{rows.length === 0 ? (
				<EmptyState icon={<Inbox />} title="No active reps" description="Add sales reps in Settings to rank the team." className="flex-1 py-8" />
			) : (
				<ol className="mt-2 flex-1 px-2 pb-2 md:px-3">
					{rows.map((row, i) => {
						const me = row.user.id === userId;
						return (
							<li
								key={row.user.id}
								className={clsx("flex items-center gap-3 rounded-lg px-2 py-2", me ? "bg-accent-soft ring-1 ring-inset ring-brand-200 dark:ring-brand-500/30" : "")}
								aria-current={me ? "true" : undefined}
							>
								<span className={clsx("w-4 shrink-0 text-center text-xs font-semibold tabular-nums", i < 3 ? "text-fg" : "text-subtle")}>{i + 1}</span>
								<UserAvatar user={row.user} size="sm" />
								<div className="min-w-0 flex-1">
									<div className="flex items-baseline justify-between gap-2">
										<p className="min-w-0 truncate text-sm font-medium text-fg">
											{row.user.name}
											<span className="ml-1.5 text-2xs font-normal text-subtle">{teams.get(row.user.teamId)?.name ?? "No team"}</span>
											{me ? <span className="ml-1.5 text-2xs font-semibold text-accent">You</span> : null}
										</p>
										<span className="shrink-0 text-sm font-semibold text-fg">
											<Money value={row.won} compact />
										</span>
									</div>
									<div className="mt-1 flex items-center gap-2">
										<Progress
											value={row.attainment}
											tone={row.attainment >= 1 ? "success" : "brand"}
											label={`${row.user.name}: ${formatPercent(row.attainment)} of ${formatRupiah(row.quota)} quota`}
											className="flex-1"
										/>
										<span className="w-10 shrink-0 text-right text-2xs tabular-nums text-muted">{formatPercent(row.attainment)}</span>
									</div>
								</div>
							</li>
						);
					})}
				</ol>
			)}
		</Card>
	);
}

/* Recent activity */

export function RecentFeedCard({
	items,
	userMap,
	dealMap,
	companyMap,
	className,
}: {
	items: Activity[];
	userMap: Map<string, User>;
	dealMap: Map<string, Deal>;
	companyMap: Map<string, Company>;
	className?: string;
}) {
	return (
		<Card className={clsx("flex min-w-0 flex-col", className)} aria-labelledby="dash-feed">
			<CardHeader
				id="dash-feed"
				title="Recent activity"
				description="Latest logged calls, meetings and notes"
				action={
					<Link to="/activities" className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-accent transition-colors hover:bg-accent-soft pointer-coarse:py-3">
						All <ArrowRight className="size-3.5" aria-hidden />
					</Link>
				}
			/>
			{items.length === 0 ? (
				<EmptyState icon={<Inbox />} title="No activity yet" description="Logged calls, meetings and notes appear here." className="flex-1 py-8" />
			) : (
				<ol className="relative mt-3 flex-1 px-4 pb-4 md:px-5">
					{items.map((a, i) => {
						const owner = userMap.get(a.ownerId);
						const deal = a.dealId ? dealMap.get(a.dealId) : undefined;
						const company = a.companyId ? companyMap.get(a.companyId) : deal ? companyMap.get(deal.companyId) : undefined;
						return (
							<li key={a.id} className="relative flex gap-3 pb-3 last:pb-0">
								{i < items.length - 1 ? <span className="absolute left-3 top-7 bottom-0 w-px bg-line" aria-hidden /> : null}
								<ActivityIcon type={a.type} size="sm" />
								<div className="min-w-0 flex-1">
									<p className="truncate text-sm text-fg">
										<span className="font-medium">{owner?.name.split(" ")[0] ?? "Someone"}</span> <span className="text-muted">{a.subject}</span>
									</p>
									<p className="mt-0.5 flex min-w-0 items-center gap-1.5 text-xs text-subtle">
										{deal ? (
											<Link to={`/deals/${deal.id}`} className={clsx(linkClass, "truncate text-xs text-muted")}>
												{deal.name}
											</Link>
										) : company ? (
											<Link to={`/companies/${company.id}`} className={clsx(linkClass, "truncate text-xs text-muted")}>
												{company.name}
											</Link>
										) : null}
										{deal || company ? <span aria-hidden>·</span> : null}
										<time className="shrink-0" dateTime={new Date(a.completedAt ?? a.at).toISOString()}>
											{formatAgo(a.completedAt ?? a.at)}
										</time>
									</p>
								</div>
							</li>
						);
					})}
				</ol>
			)}
		</Card>
	);
}
