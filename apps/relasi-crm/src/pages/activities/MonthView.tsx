import clsx from "clsx";
import { Check, Plus } from "lucide-react";
import { useMemo } from "react";
import { ACTIVITY_HEX } from "../../components/activity";
import type { Activity } from "../../db/types";
import { addDays, isSameDay, startOfDay, startOfMonth, startOfWeek } from "../../lib/dates";
import { formatDateLong, formatDateShort, formatTime } from "../../lib/format";
import { Button } from "../../ui/Button";
import { AgendaItem, chipLabel, chipStyle, statusOf, type Lookups } from "./parts";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const CHIPS_PER_DAY = 3;

/** 42 days: the Monday on or before the 1st, six full weeks. */
function monthDays(anchor: number): number[] {
	const first = startOfWeek(startOfMonth(anchor));
	return Array.from({ length: 42 }, (_, i) => addDays(first, i));
}

function groupByDay(activities: Activity[]): Map<number, Activity[]> {
	const map = new Map<number, Activity[]>();
	for (const a of [...activities].sort((x, y) => x.at - y.at)) {
		const key = startOfDay(a.at);
		const list = map.get(key);
		if (list) list.push(a);
		else map.set(key, [a]);
	}
	return map;
}

export function MonthGrid({ anchor, activities, now, onOpen, onOpenDay }: { anchor: number; activities: Activity[]; now: number; onOpen: (id: string) => void; onOpenDay: (day: number) => void }) {
	const days = useMemo(() => monthDays(anchor), [anchor]);
	const byDay = useMemo(() => groupByDay(activities), [activities]);
	const month = new Date(anchor).getMonth();

	return (
		<div className="overflow-x-auto rounded-xl border border-line bg-surface shadow-card scrollbar-thin">
			<div className="min-w-[40rem]">
				<div className="grid grid-cols-7 border-b border-line">
					{WEEKDAYS.map((name, i) => (
						<div key={name} className={clsx("px-2.5 py-2 text-2xs font-semibold uppercase tracking-wider text-subtle", i > 0 && "border-l border-line")}>
							{name}
						</div>
					))}
				</div>
				<div className="grid grid-cols-7 grid-rows-6">
					{days.map((day, index) => {
						const items = byDay.get(day) ?? [];
						const inMonth = new Date(day).getMonth() === month;
						const today = isSameDay(day, now);
						const weekend = index % 7 >= 5;
						const extra = items.length - CHIPS_PER_DAY;
						return (
							<div
								key={day}
								role="group"
								aria-label={`${formatDateLong(day)}, ${items.length} ${items.length === 1 ? "activity" : "activities"}`}
								className={clsx(
									"flex h-24 min-w-0 flex-col gap-0.5 p-1.5",
									index % 7 > 0 && "border-l border-line",
									index >= 7 && "border-t border-line",
									(!inMonth || weekend) && "bg-sunken/50",
									today && "bg-brand-50/60 dark:bg-brand-500/10",
								)}
							>
								<div className="flex items-center justify-between gap-1">
									<button
										type="button"
										onClick={() => onOpenDay(day)}
										aria-label={`Show all activities on ${formatDateLong(day)}`}
										className={clsx(
											"grid size-6 place-items-center rounded-full text-xs font-semibold tabular-nums transition-colors",
											today ? "bg-brand-600 text-white hover:bg-brand-700" : inMonth ? "text-fg hover:bg-hover" : "text-subtle hover:bg-hover",
										)}
									>
										{new Date(day).getDate()}
									</button>
									{extra > 0 ? (
										<button
											type="button"
											onClick={() => onOpenDay(day)}
											className="rounded px-1.5 py-0.5 text-2xs font-semibold text-muted transition-colors hover:bg-accent-soft hover:text-accent"
											aria-label={`${extra} more on ${formatDateShort(day)}, show the full day`}
										>
											+{extra} more
										</button>
									) : null}
								</div>
								{items.slice(0, CHIPS_PER_DAY).map((a) => {
									const status = statusOf(a, now);
									return (
										<button
											key={a.id}
											type="button"
											onClick={() => onOpen(a.id)}
											aria-label={chipLabel(a, status)}
											title={`${formatTime(a.at)} ${a.subject}`}
											style={chipStyle(a.type)}
											className={clsx(
												"flex h-[1.125rem] min-w-0 shrink-0 items-center gap-1 rounded border-l-2 px-1 text-left text-2xs leading-none transition-[filter,box-shadow] duration-150 hover:shadow-card hover:brightness-[0.97]",
												status === "overdue" && "ring-1 ring-inset ring-rose-500",
												status === "done" && "opacity-60",
											)}
										>
											{status === "done" ? <Check className="size-2.5 shrink-0 text-success" strokeWidth={3} aria-hidden /> : null}
											<span className="shrink-0 tabular-nums text-muted">{formatTime(a.at)}</span>
											<span className={clsx("truncate font-medium text-fg", status === "done" && "line-through decoration-line-strong")}>{a.subject}</span>
										</button>
									);
								})}
							</div>
						);
					})}
				</div>
			</div>
		</div>
	);
}

/** Phones: a compact month with type dots, and the selected day's list below. */
export function MonthCompact({ anchor, activities, lookups, now, onSelectDay, onOpen, onCreate }: { anchor: number; activities: Activity[]; lookups: Lookups; now: number; onSelectDay: (day: number) => void; onOpen: (id: string) => void; onCreate: () => void }) {
	const days = useMemo(() => monthDays(anchor), [anchor]);
	const byDay = useMemo(() => groupByDay(activities), [activities]);
	const month = new Date(anchor).getMonth();
	const selected = startOfDay(anchor);
	const items = byDay.get(selected) ?? [];

	return (
		<div>
			<div className="rounded-xl border border-line bg-surface p-2 shadow-card">
				<div className="grid grid-cols-7" aria-hidden>
					{WEEKDAYS.map((name) => (
						<div key={name} className="py-1 text-center text-2xs font-semibold uppercase tracking-wider text-subtle">
							{name.slice(0, 2)}
						</div>
					))}
				</div>
				<div className="grid grid-cols-7 gap-0.5" role="group" aria-label="Pick a day">
					{days.map((day) => {
						const dayItems = byDay.get(day) ?? [];
						const inMonth = new Date(day).getMonth() === month;
						const today = isSameDay(day, now);
						const isSelected = day === selected;
						const types = [...new Set(dayItems.map((a) => a.type))].slice(0, 3);
						return (
							<button
								key={day}
								type="button"
								onClick={() => onSelectDay(day)}
								aria-pressed={isSelected}
								aria-label={`${formatDateLong(day)}${today ? ", today" : ""}, ${dayItems.length} ${dayItems.length === 1 ? "activity" : "activities"}`}
								className={clsx(
									"flex h-12 flex-col items-center justify-center gap-1 rounded-lg text-sm tabular-nums transition-colors active:scale-95",
									isSelected ? "bg-brand-600 font-semibold text-white" : today ? "bg-brand-50 font-semibold text-accent dark:bg-brand-500/15" : inMonth ? "text-fg hover:bg-hover" : "text-subtle hover:bg-hover",
								)}
							>
								{new Date(day).getDate()}
								<span className="flex h-1.5 gap-0.5" aria-hidden>
									{types.map((type) => (
										<span key={type} className={clsx("size-1.5 rounded-full", isSelected && "ring-1 ring-white/80")} style={{ backgroundColor: ACTIVITY_HEX[type] }} />
									))}
								</span>
							</button>
						);
					})}
				</div>
			</div>

			<section aria-labelledby="month-day-heading" className="mt-5">
				<div className="mb-2 flex items-baseline justify-between gap-3">
					<h3 id="month-day-heading" className="text-sm font-semibold text-fg">
						{formatDateLong(selected)}
					</h3>
					<span className="text-xs tabular-nums text-subtle">{items.length ? `${items.length} ${items.length === 1 ? "activity" : "activities"}` : ""}</span>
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
					<div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-line px-4 py-6 text-center">
						<p className="text-sm text-muted">Nothing on the calendar for this day.</p>
						<Button size="sm" icon={<Plus aria-hidden />} onClick={onCreate}>
							Plan a task
						</Button>
					</div>
				)}
			</section>
		</div>
	);
}
