import clsx from "clsx";
import { Check } from "lucide-react";
import { useMemo } from "react";
import { ACTIVITY_HEX, ACTIVITY_ICONS } from "../../components/activity";
import type { Activity } from "../../db/types";
import { addDays, isSameDay, startOfDay } from "../../lib/dates";
import { formatDateShort, formatTime, formatWeekday } from "../../lib/format";
import { AgendaItem, chipLabel, chipStyle, contextLabel, statusOf, type Lookups } from "./parts";

const START_HOUR = 7;
const END_HOUR = 19;
const HOUR_PX = 44;
const SPAN_MIN = (END_HOUR - START_HOUR) * 60;
/** Short items (emails, notes, 10 minute calls) still get a readable chip. */
const MIN_CHIP_MIN = 30;
/** More overlapping items than this collapse into a "+n" stack. */
const MAX_LANES = 2;

interface Placed {
	activity: Activity;
	start: number;
	end: number;
	lane: number;
	lanes: number;
}

interface Overflow {
	items: Activity[];
	start: number;
	end: number;
}

/** Minutes after 07:00, clamped into the visible window so early and late items stay visible. */
function minutesInView(ts: number): number {
	const d = new Date(ts);
	const minutes = d.getHours() * 60 + d.getMinutes() - START_HOUR * 60;
	return Math.max(0, Math.min(SPAN_MIN - MIN_CHIP_MIN, minutes));
}

/** Greedy lane assignment per cluster of overlapping items, like a desktop calendar. */
function layoutDay(items: Activity[]): { placed: Placed[]; overflow: Overflow[] } {
	const sorted = [...items].sort((a, b) => a.at - b.at || b.durationMin - a.durationMin);
	const placed: Placed[] = [];
	const overflow: Overflow[] = [];
	let cluster: Placed[] = [];
	let laneEnds: number[] = [];
	let clusterEnd = -1;

	const flush = () => {
		const lanes = laneEnds.length;
		if (lanes <= MAX_LANES) {
			for (const p of cluster) placed.push({ ...p, lanes });
		} else {
			const hidden = cluster.filter((p) => p.lane >= MAX_LANES - 1);
			for (const p of cluster) if (p.lane < MAX_LANES - 1) placed.push({ ...p, lanes: MAX_LANES });
			overflow.push({
				items: hidden.map((p) => p.activity),
				start: Math.min(...hidden.map((p) => p.start)),
				end: Math.max(...hidden.map((p) => p.end)),
			});
		}
		cluster = [];
		laneEnds = [];
	};

	for (const activity of sorted) {
		const start = minutesInView(activity.at);
		const end = Math.min(SPAN_MIN, start + Math.max(activity.durationMin, MIN_CHIP_MIN));
		if (start >= clusterEnd && cluster.length) flush();
		let lane = laneEnds.findIndex((laneEnd) => laneEnd <= start);
		if (lane === -1) {
			lane = laneEnds.length;
			laneEnds.push(end);
		} else {
			laneEnds[lane] = end;
		}
		cluster.push({ activity, start, end, lane, lanes: 1 });
		clusterEnd = cluster.length === 1 ? end : Math.max(clusterEnd, end);
	}
	if (cluster.length) flush();
	return { placed, overflow };
}

const HOURS = Array.from({ length: END_HOUR - START_HOUR }, (_, i) => START_HOUR + i);
const GRID_COLS = "grid-cols-[3.25rem_repeat(7,minmax(0,1fr))]";

function ChipIcon({ type }: { type: Activity["type"] }) {
	const Icon = ACTIVITY_ICONS[type];
	return <Icon className="size-3 shrink-0" style={{ color: ACTIVITY_HEX[type] }} aria-hidden />;
}

export function WeekGrid({ weekStart, activities, lookups, now, onOpen, onOpenDay }: { weekStart: number; activities: Activity[]; lookups: Lookups; now: number; onOpen: (id: string) => void; onOpenDay: (day: number) => void }) {
	const days = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)), [weekStart]);
	const byDay = useMemo(() => {
		const map = new Map<number, Activity[]>();
		for (const a of activities) {
			const key = startOfDay(a.at);
			const list = map.get(key);
			if (list) list.push(a);
			else map.set(key, [a]);
		}
		return map;
	}, [activities]);
	const nowDate = new Date(now);
	const nowMinutes = nowDate.getHours() * 60 + nowDate.getMinutes() - START_HOUR * 60;
	const showNowLine = nowMinutes >= 0 && nowMinutes <= SPAN_MIN;

	return (
		<div className="overflow-x-auto rounded-xl border border-line bg-surface shadow-card scrollbar-thin">
			<div className="min-w-[40rem]">
				<div className={clsx("grid border-b border-line", GRID_COLS)}>
					<div aria-hidden />
					{days.map((day) => {
						const today = isSameDay(day, now);
						const count = byDay.get(day)?.length ?? 0;
						const weekend = new Date(day).getDay() % 6 === 0;
						return (
							<button
								key={day}
								type="button"
								onClick={() => onOpenDay(day)}
								aria-label={`${formatWeekday(day)} ${formatDateShort(day)}${today ? ", today" : ""}: ${count} ${count === 1 ? "activity" : "activities"}, show list`}
								className={clsx(
									"group flex flex-col items-center gap-0.5 border-l border-line px-1 py-2 transition-colors hover:bg-hover",
									weekend && "bg-sunken/50",
									today && "bg-brand-50/70 dark:bg-brand-500/10",
								)}
							>
								<span className={clsx("text-2xs font-semibold uppercase tracking-wider", today ? "text-accent" : "text-subtle")}>{formatWeekday(day)}</span>
								<span
									className={clsx(
										"grid size-8 place-items-center rounded-full text-base font-semibold tabular-nums transition-colors",
										today ? "bg-brand-600 text-white" : "text-fg group-hover:bg-sunken",
									)}
								>
									{new Date(day).getDate()}
								</span>
								<span className="text-2xs tabular-nums text-subtle">{count ? `${count} ${count === 1 ? "item" : "items"}` : "Free"}</span>
							</button>
						);
					})}
				</div>

				<div className={clsx("relative grid", GRID_COLS)} style={{ height: HOURS.length * HOUR_PX }}>
					{HOURS.map((hour, i) => (
						<div key={hour} className="pointer-events-none absolute inset-x-0 border-t border-line/70 first:border-t-0" style={{ top: i * HOUR_PX }} aria-hidden>
							<span className="absolute left-0 w-[3.25rem] pr-2 pt-1 text-right text-2xs tabular-nums text-subtle">{String(hour).padStart(2, "0")}:00</span>
						</div>
					))}
					<div aria-hidden />
					{days.map((day) => {
						const today = isSameDay(day, now);
						const weekend = new Date(day).getDay() % 6 === 0;
						const { placed, overflow } = layoutDay(byDay.get(day) ?? []);
						return (
							<div
								key={day}
								role="group"
								aria-label={`${formatWeekday(day)} ${formatDateShort(day)}`}
								className={clsx("relative border-l border-line", weekend && "bg-sunken/50", today && "bg-brand-50/40 dark:bg-brand-500/[0.06]")}
							>
								{placed.map(({ activity, start, end, lane, lanes }) => {
									const status = statusOf(activity, now);
									const height = ((end - start) / 60) * HOUR_PX - 2;
									const roomy = height >= 34;
									return (
										<button
											key={activity.id}
											type="button"
											onClick={() => onOpen(activity.id)}
											aria-label={chipLabel(activity, status)}
											title={[`${formatTime(activity.at)} ${activity.subject}`, contextLabel(activity, lookups)].filter(Boolean).join(", ")}
											style={{
												...chipStyle(activity.type),
												top: (start / 60) * HOUR_PX + 1,
												height,
												left: `calc(${(lane / lanes) * 100}% + 2px)`,
												width: `calc(${100 / lanes}% - 4px)`,
											}}
											className={clsx(
												"absolute z-10 flex flex-col overflow-hidden rounded-md border-l-[3px] px-1.5 py-1 text-left shadow-card transition-[transform,box-shadow,filter] duration-150 hover:z-20 hover:shadow-pop hover:brightness-[0.97] active:translate-y-px",
												status === "overdue" && "ring-1 ring-inset ring-rose-500",
												status === "done" && "opacity-60",
											)}
										>
											<span className="flex min-w-0 items-center gap-1 text-2xs font-semibold tabular-nums text-muted">
												{status === "done" ? (
													<Check className="size-3 shrink-0 text-success" strokeWidth={3} aria-hidden />
												) : (
													<ChipIcon type={activity.type} />
												)}
												<span className="truncate">{formatTime(activity.at)}</span>
											</span>
											<span className={clsx("min-w-0 text-2xs font-medium leading-tight text-fg", roomy ? "line-clamp-2" : "truncate", status === "done" && "line-through decoration-line-strong")}>
												{activity.subject}
											</span>
										</button>
									);
								})}
								{overflow.map((group) => (
									<button
										key={`o-${group.start}`}
										type="button"
										onClick={() => onOpenDay(day)}
										aria-label={`${group.items.length} more activities around ${formatTime(group.items[0]?.at ?? day)}, show the full day`}
										style={{
											top: (group.start / 60) * HOUR_PX + 1,
											height: Math.max(((group.end - group.start) / 60) * HOUR_PX - 2, 22),
											left: `calc(${((MAX_LANES - 1) / MAX_LANES) * 100}% + 2px)`,
											width: `calc(${100 / MAX_LANES}% - 4px)`,
										}}
										className="absolute z-10 flex items-start justify-center rounded-md border border-dashed border-line-strong bg-surface/90 pt-1 text-2xs font-semibold text-muted transition-colors hover:border-brand-400 hover:text-accent"
									>
										+{group.items.length}
									</button>
								))}
								{today && showNowLine ? (
									<div className="pointer-events-none absolute inset-x-0 z-30" style={{ top: (nowMinutes / 60) * HOUR_PX }} aria-hidden>
										<div className="relative h-0.5 bg-rose-500">
											<span className="absolute -left-1 -top-[3px] size-2 rounded-full bg-rose-500" />
										</div>
									</div>
								) : null}
							</div>
						);
					})}
				</div>
			</div>
		</div>
	);
}

/** Phones: the same week as a vertical list per day, with a tappable day strip on top. */
export function WeekAgenda({ weekStart, activities, lookups, now, onOpen }: { weekStart: number; activities: Activity[]; lookups: Lookups; now: number; onOpen: (id: string) => void }) {
	const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
	const byDay = new Map<number, Activity[]>();
	for (const a of activities) {
		const key = startOfDay(a.at);
		byDay.set(key, [...(byDay.get(key) ?? []), a]);
	}
	const jump = (day: number) => document.getElementById(`agenda-${day}`)?.scrollIntoView({ behavior: "smooth", block: "start" });

	return (
		<div>
			<nav aria-label="Days of this week" className="grid grid-cols-7 gap-1 rounded-xl border border-line bg-surface p-1.5 shadow-card">
				{days.map((day) => {
					const items = byDay.get(day) ?? [];
					const today = isSameDay(day, now);
					return (
						<button
							key={day}
							type="button"
							onClick={() => jump(day)}
							aria-label={`${formatWeekday(day)} ${formatDateShort(day)}, ${items.length} ${items.length === 1 ? "activity" : "activities"}`}
							className={clsx("flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-lg transition-colors active:bg-sunken", today ? "bg-brand-600 text-white" : "text-fg hover:bg-hover")}
						>
							<span className={clsx("text-2xs font-medium", today ? "text-white/85" : "text-subtle")}>{formatWeekday(day).slice(0, 2)}</span>
							<span className="text-sm font-semibold tabular-nums">{new Date(day).getDate()}</span>
							<span className="flex h-1.5 gap-0.5" aria-hidden>
								{[...new Set(items.map((a) => a.type))].slice(0, 3).map((type) => (
									<span key={type} className={clsx("size-1.5 rounded-full", today && "ring-1 ring-white/70")} style={{ backgroundColor: ACTIVITY_HEX[type] }} />
								))}
							</span>
						</button>
					);
				})}
			</nav>

			<div className="mt-4 space-y-5">
				{days.map((day) => {
					const items = (byDay.get(day) ?? []).sort((a, b) => a.at - b.at);
					const today = isSameDay(day, now);
					const open = items.filter((a) => !a.done).length;
					return (
						<section key={day} id={`agenda-${day}`} aria-labelledby={`agenda-${day}-h`} className="scroll-mt-20">
							<div className="mb-2 flex items-baseline justify-between gap-3">
								<h3 id={`agenda-${day}-h`} className="flex items-center gap-2 text-sm font-semibold text-fg">
									{formatWeekday(day)} {formatDateShort(day)}
									{today ? <span className="rounded-full bg-brand-600 px-2 py-0.5 text-2xs font-semibold text-white">Today</span> : null}
								</h3>
								<span className="text-xs tabular-nums text-subtle">{items.length ? `${open} open of ${items.length}` : ""}</span>
							</div>
							{items.length ? (
								<ul className="space-y-2">
									{items.map((a) => (
										<li key={a.id}>
											<AgendaItem activity={a} lookups={lookups} now={now} onOpen={onOpen} />
										</li>
									))}
								</ul>
							) : (
								<p className="rounded-lg border border-dashed border-line px-3 py-3 text-sm text-muted">Nothing scheduled</p>
							)}
						</section>
					);
				})}
			</div>
		</div>
	);
}
