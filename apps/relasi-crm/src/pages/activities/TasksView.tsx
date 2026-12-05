import clsx from "clsx";
import { CalendarCheck, ChevronDown, CircleCheck, ListChecks, Plus } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { ActivityIcon } from "../../components/activity";
import type { Activity } from "../../db/types";
import { addDays, DAY, startOfDay, startOfWeek } from "../../lib/dates";
import { formatDateShort, formatRelativeDay, formatTime, formatWeekday } from "../../lib/format";
import { Button } from "../../ui/Button";
import { EmptyState, UserAvatar } from "../../ui/display";
import { Checkbox } from "../../ui/forms";
import { statusOf, useToggleDone, type Lookups } from "./parts";

type GroupKey = "overdue" | "today" | "tomorrow" | "week" | "next" | "later";

const GROUP_LABELS: Record<GroupKey, string> = {
	overdue: "Overdue",
	today: "Today",
	tomorrow: "Tomorrow",
	week: "This week",
	next: "Next week",
	later: "Later",
};

const GROUP_DOTS: Record<GroupKey, string> = {
	overdue: "bg-rose-500",
	today: "bg-brand-600 dark:bg-brand-400",
	tomorrow: "bg-sky-500",
	week: "bg-violet-500",
	next: "bg-slate-400",
	later: "bg-slate-300 dark:bg-slate-600",
};

const COMPLETED_DAYS = 14;
const COMPLETED_PAGE = 15;
/** Logged emails and notes are history, not work to do; the completed list shows planned work only. */
const PLANNED: Record<Activity["type"], boolean> = { task: true, call: true, meeting: true, email: false, note: false };

function groupOf(at: number, now: number): GroupKey {
	const today = startOfDay(now);
	const tomorrow = addDays(today, 1);
	const afterTomorrow = addDays(today, 2);
	const weekEnd = addDays(startOfWeek(now), 7);
	const nextWeekEnd = addDays(weekEnd, 7);
	if (at < today) return "overdue";
	if (at < tomorrow) return "today";
	if (at < afterTomorrow) return "tomorrow";
	if (at < weekEnd) return "week";
	if (at < nextWeekEnd) return "next";
	return "later";
}

function dueLabel(activity: Activity, group: GroupKey, now: number): string {
	if (group === "overdue") return `${formatRelativeDay(activity.at, now)}, ${formatDateShort(activity.at)}`;
	if (group === "today") return `Today, ${formatTime(activity.at)}`;
	if (group === "tomorrow") return `Tomorrow, ${formatTime(activity.at)}`;
	return `${formatWeekday(activity.at)} ${formatDateShort(activity.at)}, ${formatTime(activity.at)}`;
}

function TaskRow({ activity, group, lookups, now, onOpen }: { activity: Activity; group: GroupKey | "done"; lookups: Lookups; now: number; onOpen: (id: string) => void }) {
	const toggle = useToggleDone();
	const deal = activity.dealId ? lookups.deals.get(activity.dealId) : undefined;
	const company = activity.companyId ? lookups.companies.get(activity.companyId) : undefined;
	const owner = lookups.users.get(activity.ownerId);
	const done = activity.done;
	const overdue = statusOf(activity, now) === "overdue";
	const due = group === "done" ? `Done ${formatRelativeDay(activity.completedAt ?? activity.at, now)}` : dueLabel(activity, group, now);

	return (
		<li className={clsx("group flex items-start gap-3 px-3 py-3 transition-colors hover:bg-hover/60 md:items-center md:px-4", done && "bg-sunken/30")}>
			<Checkbox
				checked={done}
				onChange={(event) => void toggle(activity, event.target.checked)}
				label={done ? `Reopen "${activity.subject}"` : `Mark "${activity.subject}" as done`}
				srLabel
				className="mt-1 md:mt-0"
			/>
			<ActivityIcon type={activity.type} size="sm" className="mt-0.5 md:mt-0" />
			<div className="min-w-0 flex-1">
				<button
					type="button"
					onClick={() => onOpen(activity.id)}
					className={clsx("max-w-full truncate rounded text-left text-sm font-medium hover:text-accent hover:underline", done ? "text-muted line-through decoration-line-strong" : "text-fg")}
				>
					{activity.subject}
				</button>
				<p className="mt-0.5 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-subtle">
					<span className={clsx("tabular-nums md:hidden", overdue ? "font-medium text-danger" : "text-muted")}>
						{overdue ? "Overdue, " : ""}
						{due}
					</span>
					{deal ? (
						<Link to={`/deals/${deal.id}`} className="max-w-[16rem] truncate font-medium text-accent hover:underline">
							{deal.name}
						</Link>
					) : null}
					{company ? (
						<Link to={`/companies/${company.id}`} className="max-w-[14rem] truncate text-muted hover:text-fg hover:underline">
							{company.name}
						</Link>
					) : null}
					{!deal && !company ? <span>Internal</span> : null}
				</p>
			</div>
			<span className="hidden w-40 shrink-0 items-center gap-2 text-xs text-muted lg:flex">
				<UserAvatar user={owner} size="xs" />
				<span className="truncate">{owner?.name ?? "Unassigned"}</span>
			</span>
			<UserAvatar user={owner} size="xs" className="mt-0.5 lg:hidden" />
			<span className={clsx("hidden w-44 shrink-0 text-right text-xs tabular-nums md:block", overdue ? "font-medium text-danger" : "text-muted")}>
				{overdue ? <span className="sr-only">Overdue, </span> : null}
				{due}
			</span>
		</li>
	);
}

export function TasksView({ activities, lookups, now, onOpen, onCreate }: { activities: Activity[]; lookups: Lookups; now: number; onOpen: (id: string) => void; onCreate: () => void }) {
	const [showCompleted, setShowCompleted] = useState(false);
	const [completedLimit, setCompletedLimit] = useState(COMPLETED_PAGE);

	const open = activities.filter((a) => !a.done).sort((a, b) => a.at - b.at);
	const groups = new Map<GroupKey, Activity[]>();
	for (const a of open) {
		const key = groupOf(a.at, now);
		groups.set(key, [...(groups.get(key) ?? []), a]);
	}
	const since = now - COMPLETED_DAYS * DAY;
	const completed = activities
		.filter((a) => a.done && PLANNED[a.type] && (a.completedAt ?? a.at) >= since)
		.sort((a, b) => (b.completedAt ?? b.at) - (a.completedAt ?? a.at));

	const todayItems = activities.filter((a) => startOfDay(a.at) === startOfDay(now) && PLANNED[a.type]);
	const todayDone = todayItems.filter((a) => a.done).length;
	const nextSeven = open.filter((a) => a.at >= addDays(startOfDay(now), 1) && a.at < addDays(startOfDay(now), 8)).length;
	const stats = [
		{ label: "Overdue", value: groups.get("overdue")?.length ?? 0, tone: "text-danger" },
		{ label: "Due today", value: groups.get("today")?.length ?? 0, tone: "text-fg" },
		{ label: "Next 7 days", value: nextSeven, tone: "text-fg" },
		{ label: `Completed, ${COMPLETED_DAYS} days`, value: completed.length, tone: "text-success" },
	];

	return (
		<div className="space-y-5">
			<div className="hidden gap-3 md:grid md:grid-cols-4">
				{stats.map((stat) => (
					<div key={stat.label} className="rounded-xl border border-line bg-surface px-4 py-3 shadow-card">
						<p className="text-xs font-medium text-muted">{stat.label}</p>
						<p className={clsx("mt-1 text-xl font-semibold tabular-nums", stat.tone)}>{stat.value}</p>
					</div>
				))}
			</div>

			{todayItems.length ? (
				<div className="flex items-center gap-3 rounded-xl border border-line bg-surface px-4 py-3 shadow-card">
					<CalendarCheck className="size-5 shrink-0 text-accent" aria-hidden />
					<div className="min-w-0 flex-1">
						<div className="flex items-baseline justify-between gap-2">
							<p className="text-sm font-medium text-fg">Today's plan</p>
							<p className="text-xs tabular-nums text-muted">
								{todayDone} of {todayItems.length} done
							</p>
						</div>
						<div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-sunken" role="progressbar" aria-label="Today's plan completed" aria-valuemin={0} aria-valuemax={todayItems.length} aria-valuenow={todayDone}>
							<div className="h-full rounded-full bg-emerald-500 transition-[width] duration-500" style={{ width: `${(todayDone / todayItems.length) * 100}%` }} />
						</div>
					</div>
				</div>
			) : null}

			{open.length === 0 ? (
				<div className="rounded-xl border border-line bg-surface shadow-card">
					<EmptyState
						icon={<CircleCheck />}
						title="You are all caught up"
						description="No open tasks, calls or meetings match these filters. Plan the next step so no deal goes quiet."
						action={
							<Button variant="primary" icon={<Plus aria-hidden />} onClick={onCreate}>
								New task
							</Button>
						}
					/>
				</div>
			) : (
				(Object.keys(GROUP_LABELS) as GroupKey[]).map((key) => {
					const items = groups.get(key);
					if (!items?.length) return null;
					return (
						<section key={key} aria-labelledby={`tasks-${key}`}>
							<h3 id={`tasks-${key}`} className="mb-2 flex items-center gap-2 px-1 text-xs font-semibold uppercase tracking-wider text-muted">
								<span className={clsx("size-2 rounded-full", GROUP_DOTS[key])} aria-hidden />
								<span className={key === "overdue" ? "text-danger" : undefined}>{GROUP_LABELS[key]}</span>
								<span className="rounded-full bg-sunken px-1.5 py-0.5 text-2xs tabular-nums text-muted">{items.length}</span>
							</h3>
							<ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface shadow-card">
								{items.map((a) => (
									<TaskRow key={a.id} activity={a} group={key} lookups={lookups} now={now} onOpen={onOpen} />
								))}
							</ul>
						</section>
					);
				})
			)}

			<section aria-labelledby="tasks-completed">
				<h3 id="tasks-completed">
					<button
						type="button"
						aria-expanded={showCompleted}
						aria-controls="tasks-completed-list"
						onClick={() => setShowCompleted((v) => !v)}
						className="flex w-full items-center gap-2 rounded-lg px-1 py-1.5 text-xs font-semibold uppercase tracking-wider text-muted transition-colors hover:text-fg pointer-coarse:min-h-11"
					>
						<ChevronDown className={clsx("size-4 transition-transform duration-200", !showCompleted && "-rotate-90")} aria-hidden />
						<ListChecks className="size-4 text-success" aria-hidden />
						Completed, last {COMPLETED_DAYS} days
						<span className="rounded-full bg-sunken px-1.5 py-0.5 text-2xs tabular-nums">{completed.length}</span>
					</button>
				</h3>
				{showCompleted ? (
					<div id="tasks-completed-list" className="mt-2 animate-fade-in">
						{completed.length ? (
							<>
								<ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface shadow-card">
									{completed.slice(0, completedLimit).map((a) => (
										<TaskRow key={a.id} activity={a} group="done" lookups={lookups} now={now} onOpen={onOpen} />
									))}
								</ul>
								{completed.length > completedLimit ? (
									<Button variant="ghost" size="sm" className="mt-2" onClick={() => setCompletedLimit((n) => n + COMPLETED_PAGE * 2)}>
										Show {Math.min(COMPLETED_PAGE * 2, completed.length - completedLimit)} more
									</Button>
								) : null}
							</>
						) : (
							<p className="rounded-xl border border-dashed border-line px-4 py-4 text-sm text-muted">Nothing completed in the last {COMPLETED_DAYS} days yet.</p>
						)}
					</div>
				) : null}
			</section>
		</div>
	);
}
