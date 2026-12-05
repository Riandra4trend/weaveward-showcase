import { ChartColumn, Gauge, Plus, Target, Timer, Wallet } from "lucide-react";
import { useMemo, useState } from "react";
import { useCreate } from "../../components/create/CreateProvider";
import { useActivities, useAllDeals, useCompanyMap, useDeals, useStages, useTeams, useUserMap, useUsers } from "../../db/hooks";
import { addMonths, endOfDay, quarterLabel, startOfDay, startOfQuarter } from "../../lib/dates";
import { formatDateLong, formatNumber, formatPercent, formatRupiahCompact } from "../../lib/format";
import { closedSummary, leaderboard, pipelineByStage, quarterForecast, stageMapOf } from "../../lib/metrics";
import { useSession } from "../../state/session";
import { Button, ButtonLink } from "../../ui/Button";
import { Money, PageHeader, Progress, Skeleton, StatCard } from "../../ui/display";
import { CardSkeleton, Delta, pointsText, relativeText } from "./parts";
import { DueTodayCard, ForecastCard, LeaderboardCard, PipelineChartCard, RecentFeedCard } from "./widgets";

function greeting(now: number): string {
	const hour = new Date(now).getHours();
	if (hour < 11) return "Good morning";
	if (hour < 15) return "Good afternoon";
	return "Good evening";
}

export function DashboardPage() {
	const { user, userId, isRep } = useSession();
	const create = useCreate();
	const [now] = useState(() => Date.now());
	const stages = useStages();
	const deals = useDeals();
	const allDeals = useAllDeals();
	const users = useUsers();
	const userMap = useUserMap();
	const teams = useTeams();
	const companyMap = useCompanyMap();
	const activities = useActivities();

	const data = useMemo(() => {
		if (!stages || !deals || !allDeals || !users || !activities || !teams) return null;
		const stageMap = stageMapOf(stages);
		const qStart = startOfQuarter(now);
		const prevStart = addMonths(qStart, -3);
		const prevEnd = qStart - 1;
		const target = isRep ? (users.find((u) => u.id === userId)?.quota ?? 0) : users.filter((u) => u.role === "rep" && u.active).reduce((s, u) => s + u.quota, 0);
		const forecast = quarterForecast(deals, stageMap, target, now);
		const current = closedSummary(deals, stageMap, qStart, now);
		const previous = closedSummary(deals, stageMap, prevStart, prevEnd);
		const openTotals = pipelineByStage(deals, stages).filter((t) => t.stage.kind === "open");
		const todayStart = startOfDay(now);
		const todayEnd = endOfDay(now);
		const open = activities.filter((a) => !a.done);
		const dueToday = open.filter((a) => a.at >= todayStart && a.at <= todayEnd).sort((a, b) => a.at - b.at);
		const overdue = open.filter((a) => a.at < todayStart).length;
		const recent = activities
			.filter((a) => a.done)
			.sort((a, b) => (b.completedAt ?? b.at) - (a.completedAt ?? a.at))
			.slice(0, 8);
		return {
			forecast,
			current,
			previous,
			openTotals,
			dueToday,
			overdue,
			recent,
			leaders: leaderboard(allDeals, users, stageMap, now),
			dealMap: new Map(allDeals.map((d) => [d.id, d])),
			teamMap: new Map(teams.map((t) => [t.id, t])),
			prevLabel: quarterLabel(prevStart),
		};
	}, [stages, deals, allDeals, users, activities, teams, isRep, userId, now]);

	const firstName = user?.name.split(" ")[0] ?? "there";
	const quarter = quarterLabel(now);

	return (
		<div className="space-y-5 md:space-y-6">
			<PageHeader
				eyebrow={formatDateLong(now)}
				title={`${greeting(now)}, ${firstName}`}
				description={
					isRep
						? `Here is ${quarter} for your pipeline: forecast, deals and what needs you today.`
						: `Here is ${quarter} for the whole team across Jakarta and Surabaya.`
				}
				actions={
					<>
						<ButtonLink to="/reports" variant="secondary" icon={<ChartColumn aria-hidden />}>
							Reports
						</ButtonLink>
						<Button variant="primary" icon={<Plus aria-hidden />} onClick={() => create("deal")}>
							New deal
						</Button>
					</>
				}
			/>

			{!data || !userMap || !companyMap ? (
				<DashboardSkeleton />
			) : (
				<div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-12">
					<h2 className="sr-only">Key figures for {quarter}</h2>
					<div className="grid grid-cols-2 gap-3 md:col-span-2 md:gap-4 lg:grid-cols-4 xl:col-span-12">
						<StatCard
							label="Weighted forecast"
							icon={<Target />}
							value={<Money value={data.forecast.weighted} compact />}
							detail={
								<div className="space-y-1.5">
									<span>
										<span className="font-semibold tabular-nums text-muted">{formatPercent(data.forecast.target ? data.forecast.weighted / data.forecast.target : 0)}</span> of{" "}
										{formatRupiahCompact(data.forecast.target)} target
									</span>
									<Progress
										value={data.forecast.target ? data.forecast.weighted / data.forecast.target : 0}
										label="Weighted forecast as a share of target"
									/>
								</div>
							}
						/>
						<StatCard
							label="Win rate"
							icon={<Gauge />}
							value={formatPercent(data.current.winRate)}
							detail={
								data.previous.won.length + data.previous.lost.length ? (
									<Delta value={data.current.winRate - data.previous.winRate} text={pointsText(data.current.winRate - data.previous.winRate)} suffix={`vs ${data.prevLabel}`} />
								) : (
									`${formatNumber(data.current.won.length)} won, ${formatNumber(data.current.lost.length)} lost`
								)
							}
						/>
						<StatCard
							label="Average deal size"
							icon={<Wallet />}
							value={<Money value={data.current.avgDealSize} compact />}
							detail={(() => {
								const change = relativeText(data.current.avgDealSize, data.previous.avgDealSize);
								return data.previous.won.length ? <Delta value={change.value} text={change.text} suffix={`vs ${data.prevLabel}`} /> : `${formatNumber(data.current.won.length)} deals won`;
							})()}
						/>
						<StatCard
							label="Sales cycle"
							icon={<Timer />}
							value={
								<>
									{formatNumber(Math.round(data.current.avgCycleDays))}
									<span className="ml-1 text-sm font-medium text-muted">days</span>
								</>
							}
							detail={(() => {
								const diff = Math.round(data.current.avgCycleDays) - Math.round(data.previous.avgCycleDays);
								return data.previous.won.length ? (
									<Delta value={diff} goodWhen="down" text={`${diff > 0 ? "+" : ""}${diff} days`} suffix={`vs ${data.prevLabel}`} />
								) : (
									"Creation to close, won deals"
								);
							})()}
						/>
					</div>

					<ForecastCard forecast={data.forecast} className="md:col-span-2 xl:col-span-5" />
					<PipelineChartCard totals={data.openTotals} className="md:col-span-2 xl:col-span-7" />

					<DueTodayCard today={data.dueToday} overdue={data.overdue} dealMap={data.dealMap} companyMap={companyMap} className="xl:col-span-4" />
					<LeaderboardCard rows={data.leaders} teams={data.teamMap} userId={userId} className="xl:col-span-4" />
					<RecentFeedCard items={data.recent} userMap={userMap} dealMap={data.dealMap} companyMap={companyMap} className="md:col-span-2 xl:col-span-4" />
				</div>
			)}
		</div>
	);
}

function DashboardSkeleton() {
	return (
		<div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-12" role="status" aria-label="Loading dashboard">
			<div className="grid grid-cols-2 gap-3 md:col-span-2 md:gap-4 lg:grid-cols-4 xl:col-span-12">
				{Array.from({ length: 4 }, (_, i) => (
					<div key={i} className="rounded-xl border border-line bg-surface p-4 shadow-card md:p-5" aria-hidden>
						<Skeleton className="h-3 w-24" />
						<Skeleton className="mt-3 h-7 w-28" />
						<Skeleton className="mt-2 h-3 w-32 max-w-full" />
					</div>
				))}
			</div>
			<CardSkeleton className="md:col-span-2 xl:col-span-5" lines={5} />
			<CardSkeleton className="md:col-span-2 xl:col-span-7" lines={5} />
			<CardSkeleton className="xl:col-span-4" />
			<CardSkeleton className="xl:col-span-4" />
			<CardSkeleton className="md:col-span-2 xl:col-span-4" />
		</div>
	);
}
