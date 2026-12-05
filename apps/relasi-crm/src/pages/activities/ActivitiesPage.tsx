import clsx from "clsx";
import { CalendarDays, CalendarRange, ChevronLeft, ChevronRight, ListChecks, Plus } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { useSearchParams } from "react-router";
import { ACTIVITY_HEX } from "../../components/activity";
import { useCreate } from "../../components/create/CreateProvider";
import { ACTIVITY_LABELS, ACTIVITY_TYPES } from "../../db/catalog";
import { useActivities, useAllDeals, useCompanyMap, useContactMap, useUserMap } from "../../db/hooks";
import type { User } from "../../db/types";
import { addDays, addMonths, fromDateInput, isSameDay, startOfDay, startOfMonth, startOfWeek, toDateInput } from "../../lib/dates";
import { formatDateShort, formatMonthYear } from "../../lib/format";
import { useSession } from "../../state/session";
import { Button, IconButton } from "../../ui/Button";
import { PageHeader, ScreenSkeleton } from "../../ui/display";
import { Segmented } from "../../ui/forms";
import { MonthCompact, MonthGrid } from "./MonthView";
import { ActivityDetailDialog, ActivityFilters, applyFilters, DayDialog, NO_FILTERS, useNow, type Filters, type Lookups } from "./parts";
import { TasksView } from "./TasksView";
import { WeekAgenda, WeekGrid } from "./WeekView";

type View = "week" | "month" | "tasks";

const VIEWS: { value: View; label: string; icon: ReactNode }[] = [
	{ value: "week", label: "Week", icon: <CalendarRange aria-hidden /> },
	{ value: "month", label: "Month", icon: <CalendarDays aria-hidden /> },
	{ value: "tasks", label: "Tasks", icon: <ListChecks aria-hidden /> },
];

const ROLE_ORDER: Record<User["role"], number> = { manager: 0, admin: 1, rep: 2 };

export function ActivitiesPage() {
	const [params, setParams] = useSearchParams();
	const rawView = params.get("view");
	const view: View = rawView === "month" || rawView === "tasks" ? rawView : "week";
	const rawDate = params.get("date");
	const now = useNow();
	const anchor = rawDate && /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? fromDateInput(rawDate) : now;

	const activities = useActivities();
	const users = useUserMap();
	const deals = useAllDeals();
	const companies = useCompanyMap();
	const contacts = useContactMap();
	const { userId, isRep } = useSession();
	const create = useCreate();

	const [filters, setFilters] = useState<Filters>(NO_FILTERS);
	const [detailId, setDetailId] = useState<string | null>(null);
	const [openDay, setOpenDay] = useState<number | null>(null);

	const lookups = useMemo<Lookups | undefined>(
		() => (users && deals && companies && contacts ? { users, deals: new Map(deals.map((d) => [d.id, d])), companies, contacts } : undefined),
		[users, deals, companies, contacts],
	);
	const filtered = useMemo(() => (activities ? applyFilters(activities, filters, userId) : []), [activities, filters, userId]);
	const ownerOptions = useMemo(() => [...(users?.values() ?? [])].sort((a, b) => ROLE_ORDER[a.role] - ROLE_ORDER[b.role] || a.name.localeCompare(b.name)), [users]);

	if (!activities || !lookups) return <ScreenSkeleton rows={8} />;

	const setParam = (patch: Record<string, string | null>) => {
		const next = new URLSearchParams(params);
		for (const [key, value] of Object.entries(patch)) {
			if (value === null) next.delete(key);
			else next.set(key, value);
		}
		setParams(next, { replace: true });
	};
	const goTo = (ts: number | null) => setParam({ date: ts === null || isSameDay(ts, now) ? null : toDateInput(ts) });

	const today = startOfDay(now);
	const dueToday = activities.filter((a) => !a.done && startOfDay(a.at) === today).length;
	const overdue = activities.filter((a) => !a.done && a.at < today).length;

	const weekStart = startOfWeek(anchor);
	const weekEnd = addDays(weekStart, 6);
	const rangeLabel =
		view === "week"
			? `${formatDateShort(weekStart)} to ${formatDateShort(weekEnd)} ${new Date(weekEnd).getFullYear()}`
			: formatMonthYear(anchor);
	const atToday = view === "week" ? startOfWeek(now) === weekStart && isSameDay(anchor, now) : isSameDay(anchor, now);
	const step = (direction: 1 | -1) => goTo(view === "week" ? addDays(weekStart, direction * 7) : addMonths(startOfMonth(anchor), direction));
	const detail = detailId ? (activities.find((a) => a.id === detailId) ?? null) : null;
	const newTask = () => create("activity", { activityType: "task" });
	const openFromDay = (id: string) => {
		setOpenDay(null);
		setDetailId(id);
	};

	return (
		<div>
			<PageHeader
				title="Activities"
				description={
					<>
						{isRep ? "Your calls, meetings and tasks." : "Calls, meetings and tasks across both teams."}{" "}
						<span className="font-medium text-fg">{dueToday} due today</span>
						{", "}
						<span className={clsx("font-medium", overdue ? "text-danger" : "text-fg")}>{overdue} overdue</span>.
					</>
				}
				actions={
					<>
						<Button icon={<Plus aria-hidden />} onClick={() => create("activity")}>
							Log activity
						</Button>
						<Button variant="primary" icon={<ListChecks aria-hidden />} onClick={newTask}>
							New task
						</Button>
					</>
				}
			/>

			<div className="mt-5 flex flex-wrap items-center gap-2 md:gap-3">
				<Segmented label="Calendar view" value={view} onChange={(value) => setParam({ view: value === "week" ? null : value })} options={VIEWS} className="order-1" />
				{view === "tasks" ? (
					<h2 className="sr-only">Task list</h2>
				) : (
					<div className="order-3 flex w-full min-w-0 items-center gap-1 md:order-2 md:w-auto">
						<IconButton label={view === "week" ? "Previous week" : "Previous month"} variant="secondary" onClick={() => step(-1)}>
							<ChevronLeft aria-hidden />
						</IconButton>
						<Button onClick={() => goTo(null)} disabled={atToday}>
							Today
						</Button>
						<IconButton label={view === "week" ? "Next week" : "Next month"} variant="secondary" onClick={() => step(1)}>
							<ChevronRight aria-hidden />
						</IconButton>
						<h2 className="ml-2 truncate text-sm font-semibold text-fg md:text-base" aria-live="polite">
							{rangeLabel}
						</h2>
					</div>
				)}
				<div className="order-2 ml-auto md:order-3">
					<ActivityFilters filters={filters} onChange={setFilters} users={ownerOptions} />
				</div>
			</div>

			<div className="mt-4">
				{view === "week" ? (
					<>
						<div className="hidden md:block">
							<WeekGrid weekStart={weekStart} activities={filtered} lookups={lookups} now={now} onOpen={setDetailId} onOpenDay={setOpenDay} />
							<Legend />
						</div>
						<div className="md:hidden">
							<WeekAgenda weekStart={weekStart} activities={filtered} lookups={lookups} now={now} onOpen={setDetailId} />
						</div>
					</>
				) : view === "month" ? (
					<>
						<div className="hidden md:block">
							<MonthGrid anchor={anchor} activities={filtered} now={now} onOpen={setDetailId} onOpenDay={setOpenDay} />
							<Legend />
						</div>
						<div className="md:hidden">
							<MonthCompact anchor={anchor} activities={filtered} lookups={lookups} now={now} onSelectDay={goTo} onOpen={setDetailId} onCreate={newTask} />
						</div>
					</>
				) : (
					<TasksView activities={filtered} lookups={lookups} now={now} onOpen={setDetailId} onCreate={newTask} />
				)}
			</div>

			<DayDialog day={openDay} activities={filtered} lookups={lookups} now={now} onClose={() => setOpenDay(null)} onOpen={openFromDay} />
			<ActivityDetailDialog activity={detail} lookups={lookups} now={now} onClose={() => setDetailId(null)} />
		</div>
	);
}

function Legend() {
	return (
		<div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 px-1 text-xs text-muted">
			{ACTIVITY_TYPES.map((type) => (
				<span key={type} className="inline-flex items-center gap-1.5">
					<span className="size-2.5 rounded-sm" style={{ backgroundColor: ACTIVITY_HEX[type] }} aria-hidden />
					{ACTIVITY_LABELS[type]}
				</span>
			))}
			<span className="inline-flex items-center gap-1.5">
				<span className="size-2.5 rounded-sm ring-1 ring-inset ring-rose-500" aria-hidden />
				Overdue
			</span>
			<span className="text-subtle">Faded items are done. Select any item for details.</span>
		</div>
	);
}
