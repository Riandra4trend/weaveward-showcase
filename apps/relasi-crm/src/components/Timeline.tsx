import clsx from "clsx";
import { ArrowRight, CalendarClock, Flag, History } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router";
import { setActivityDone } from "../db/actions";
import { ACTIVITY_LABELS } from "../db/catalog";
import { useAllDeals, useContactMap, useUserMap } from "../db/hooks";
import type { Activity, ActivityType } from "../db/types";
import { formatDate, formatDateShort, formatRelativeDay, formatTime } from "../lib/format";
import { useToast } from "../state/toast";
import { Badge, EmptyState, UserAvatar } from "../ui/display";
import { Checkbox } from "../ui/forms";
import { ActivityIcon } from "./activity";

export interface TimelineEvent {
	at: number;
	label: string;
	detail?: string;
}

export interface TimelineProps {
	activities: Activity[];
	/** Non-activity milestones such as stage changes, drawn as small flags. */
	events?: TimelineEvent[];
	/** Hides links back to the record the timeline already belongs to. */
	context: "deal" | "contact" | "company" | "lead";
	emptyText?: string;
	pageSize?: number;
}

type Filter = "all" | ActivityType;
type Row = { kind: "activity"; at: number; activity: Activity } | { kind: "event"; at: number; event: TimelineEvent };

const FILTERS: Filter[] = ["all", "call", "meeting", "email", "note", "task"];

/** Upcoming items with completion checkboxes, then history grouped by day, newest first. */
export function Timeline({ activities, events = [], context, emptyText = "Nothing logged yet. Calls, meetings, emails and notes appear here.", pageSize = 12 }: TimelineProps) {
	const [filter, setFilter] = useState<Filter>("all");
	const [limit, setLimit] = useState(pageSize);
	const users = useUserMap();
	const deals = useAllDeals();
	const contacts = useContactMap();
	const toast = useToast();
	const dealMap = useMemo(() => new Map((deals ?? []).map((d) => [d.id, d])), [deals]);

	const filtered = activities.filter((a) => filter === "all" || a.type === filter);
	const upcoming = filtered.filter((a) => !a.done).sort((a, b) => a.at - b.at);
	const history: Row[] = [
		...filtered.filter((a) => a.done).map((activity) => ({ kind: "activity" as const, at: activity.at, activity })),
		...(filter === "all" ? events.map((event) => ({ kind: "event" as const, at: event.at, event })) : []),
	].sort((a, b) => b.at - a.at);
	const visible = history.slice(0, limit);
	const now = Date.now();

	const toggle = async (activity: Activity, done: boolean) => {
		await setActivityDone(activity.id, done);
		toast({
			title: done ? "Marked as done" : "Moved back to open",
			description: activity.subject,
			action: done ? { label: "Undo", onClick: () => void setActivityDone(activity.id, false) } : undefined,
		});
	};

	const counts = FILTERS.map((f) => (f === "all" ? activities.length : activities.filter((a) => a.type === f).length));

	const renderLinks = (a: Activity) => {
		const deal = a.dealId ? dealMap.get(a.dealId) : undefined;
		const contact = a.contactId ? contacts?.get(a.contactId) : undefined;
		return (
			<>
				{deal && context !== "deal" ? (
					<Link to={`/deals/${deal.id}`} className="font-medium text-accent hover:underline">
						{deal.name}
					</Link>
				) : null}
				{contact && context !== "contact" ? (
					<Link to={`/contacts/${contact.id}`} className="text-muted hover:text-fg hover:underline">
						{contact.firstName} {contact.lastName}
					</Link>
				) : null}
			</>
		);
	};

	return (
		<div>
			<div role="group" aria-label="Filter timeline by type" className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-3">
				{FILTERS.map((f, i) => (
					<button
						key={f}
						type="button"
						aria-pressed={filter === f}
						onClick={() => {
							setFilter(f);
							setLimit(pageSize);
						}}
						className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-line bg-surface px-3 text-xs font-medium text-muted transition-colors hover:border-line-strong hover:text-fg aria-pressed:border-brand-600 aria-pressed:bg-brand-50 aria-pressed:text-brand-700 dark:aria-pressed:border-brand-400 dark:aria-pressed:bg-brand-500/15 dark:aria-pressed:text-brand-200 pointer-coarse:h-10"
					>
						{f === "all" ? "All" : `${ACTIVITY_LABELS[f]}s`}
						<span className="tabular-nums text-subtle">{counts[i]}</span>
					</button>
				))}
			</div>

			{upcoming.length > 0 ? (
				<div className="mb-5">
					<h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-subtle">
						<CalendarClock className="size-3.5" aria-hidden /> Upcoming and open
					</h3>
					<ul className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
						{upcoming.map((a) => {
							const overdue = a.at < now && formatRelativeDay(a.at) !== "today";
							return (
								<li key={a.id} className="flex items-start gap-3 px-3 py-2.5">
									<Checkbox checked={false} onChange={(e) => void toggle(a, e.target.checked)} label={`Mark "${a.subject}" as done`} srLabel className="mt-1.5" />
									<ActivityIcon type={a.type} size="sm" className="mt-1" />
									<div className="min-w-0 flex-1">
										<p className="font-medium text-fg">{a.subject}</p>
										<p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-subtle">
											<span className={clsx("font-medium", overdue ? "text-danger" : "text-muted")}>
												{overdue ? "Overdue, " : ""}
												{formatDateShort(a.at)} at {formatTime(a.at)}
											</span>
											<span>{users?.get(a.ownerId)?.name ?? "Unassigned"}</span>
											{renderLinks(a)}
										</p>
									</div>
								</li>
							);
						})}
					</ul>
				</div>
			) : null}

			{history.length === 0 && upcoming.length === 0 ? (
				<EmptyState icon={<History />} title={filter === "all" ? "No activity yet" : `No ${ACTIVITY_LABELS[filter as ActivityType].toLowerCase()}s yet`} description={emptyText} className="rounded-lg border border-dashed border-line" />
			) : history.length > 0 ? (
				<>
					<h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-subtle">
						<History className="size-3.5" aria-hidden /> History
					</h3>
					<ol className="relative">
						{visible.map((row, index) => {
							const prev = visible[index - 1];
							const showDay = !prev || formatDate(prev.at) !== formatDate(row.at);
							return (
								<li key={row.kind === "activity" ? row.activity.id : `e-${row.at}-${index}`}>
									{showDay ? <p className="pb-2 pt-1 text-xs font-medium text-subtle">{formatDate(row.at)}</p> : null}
									{row.kind === "event" ? (
										<div className="relative flex items-center gap-3 pb-4 pl-1">
											<span className="absolute bottom-0 left-[15px] top-6 w-px bg-line" aria-hidden />
											<span className="grid size-6 shrink-0 place-items-center rounded-full bg-sunken text-subtle ring-1 ring-line">
												<Flag className="size-3" aria-hidden />
											</span>
											<p className="text-xs text-muted">
												<span className="font-medium text-fg">{row.event.label}</span>
												{row.event.detail ? <span> {row.event.detail}</span> : null}
												<span className="text-subtle">, {formatTime(row.at)}</span>
											</p>
										</div>
									) : (
										<article className="relative flex gap-3 pb-5">
											<span className="absolute bottom-0 left-4 top-9 w-px bg-line" aria-hidden />
											<ActivityIcon type={row.activity.type} />
											<div className="min-w-0 flex-1 pt-0.5">
												<div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
													<h4 className="font-medium text-fg">{row.activity.subject}</h4>
													<span className="text-xs tabular-nums text-subtle">{formatTime(row.activity.at)}</span>
												</div>
												{row.activity.body ? <p className="mt-1 text-sm leading-relaxed text-muted">{row.activity.body}</p> : null}
												<div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-subtle">
													<span className="inline-flex items-center gap-1.5">
														<UserAvatar user={users?.get(row.activity.ownerId)} size="xs" />
														{users?.get(row.activity.ownerId)?.name ?? "Unassigned"}
													</span>
													{row.activity.durationMin ? <span>{row.activity.durationMin} min</span> : null}
													{row.activity.outcome ? (
														<Badge tone={row.activity.outcome === "No answer" || row.activity.outcome === "Left voicemail" ? "warning" : row.activity.outcome === "Positive" || row.activity.outcome === "Replied" ? "success" : "neutral"}>
															{row.activity.outcome}
														</Badge>
													) : null}
													{renderLinks(row.activity)}
												</div>
											</div>
										</article>
									)}
								</li>
							);
						})}
					</ol>
					{history.length > limit ? (
						<button type="button" onClick={() => setLimit((l) => l + pageSize * 2)} className="ml-11 inline-flex h-9 items-center gap-1.5 rounded-md px-2 text-sm font-medium text-accent hover:bg-accent-soft">
							Show {Math.min(pageSize * 2, history.length - limit)} more <ArrowRight className="size-4" aria-hidden />
						</button>
					) : null}
				</>
			) : null}
		</div>
	);
}
