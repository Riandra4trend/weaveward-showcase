import clsx from "clsx";
import { Building, Check, Clock, Contact as ContactIcon, Handshake, ListFilter, Trash, Undo2, UserRound } from "lucide-react";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { Link } from "react-router";
import { ActivityIcon, ACTIVITY_HEX } from "../../components/activity";
import { deleteActivity, setActivityDone } from "../../db/actions";
import { ACTIVITY_LABELS, ACTIVITY_TYPES } from "../../db/catalog";
import { useLead } from "../../db/hooks";
import type { Activity, ActivityType, Company, Contact, Deal, User } from "../../db/types";
import { startOfDay } from "../../lib/dates";
import { formatDateLong, formatDateShort, formatRelativeDay, formatTime } from "../../lib/format";
import { useSession } from "../../state/session";
import { useToast } from "../../state/toast";
import { Button } from "../../ui/Button";
import { Dialog, Drawer } from "../../ui/Dialog";
import { Badge, UserAvatar } from "../../ui/display";
import { Checkbox, Field, Select } from "../../ui/forms";

/* Lookups shared by every view */

export interface Lookups {
	users: Map<string, User>;
	deals: Map<string, Deal>;
	companies: Map<string, Company>;
	contacts: Map<string, Contact>;
}

/** Re-renders every minute so the current time line and overdue flags stay true. */
export function useNow(intervalMs = 60_000): number {
	const [now, setNow] = useState(() => Date.now());
	useEffect(() => {
		const timer = window.setInterval(() => setNow(Date.now()), intervalMs);
		return () => window.clearInterval(timer);
	}, [intervalMs]);
	return now;
}

export type ActivityStatus = "done" | "overdue" | "open";

/** Overdue means still open and due before today, the same rule the Tasks groups use. */
export function statusOf(activity: Activity, now: number): ActivityStatus {
	if (activity.done) return "done";
	return activity.at < startOfDay(now) ? "overdue" : "open";
}

/** Company first, then deal: the one line of context a calendar chip has room for. */
export function contextLabel(activity: Activity, lookups: Lookups): string | null {
	const company = activity.companyId ? lookups.companies.get(activity.companyId) : undefined;
	if (company) return company.name;
	const deal = activity.dealId ? lookups.deals.get(activity.dealId) : undefined;
	return deal?.name ?? null;
}

export function timeRange(activity: Activity): string {
	if (!activity.durationMin) return formatTime(activity.at);
	return `${formatTime(activity.at)} to ${formatTime(activity.at + activity.durationMin * 60_000)}`;
}

/** Soft tint and a solid left edge in the activity type colour; done items drop the tint instead of fading text. */
export function chipStyle(type: ActivityType, done = false): CSSProperties {
	const hex = ACTIVITY_HEX[type];
	return done ? { backgroundColor: "var(--c-sunken)", borderLeftColor: `${hex}80` } : { backgroundColor: `${hex}1f`, borderLeftColor: hex };
}

export function chipLabel(activity: Activity, status: ActivityStatus): string {
	const state = status === "done" ? "done" : status === "overdue" ? "overdue" : "open";
	return `${ACTIVITY_LABELS[activity.type]}, ${formatDateShort(activity.at)} ${timeRange(activity)}, ${activity.subject}, ${state}`;
}

/* Completing with an undo toast */

export function useToggleDone() {
	const toast = useToast();
	return async (activity: Activity, done: boolean) => {
		try {
			await setActivityDone(activity.id, done);
			toast({
				title: done ? "Marked as done" : "Moved back to open",
				description: activity.subject,
				tone: "success",
				action: { label: "Undo", onClick: () => void setActivityDone(activity.id, !done) },
			});
		} catch {
			toast({ title: "Could not update the activity", description: "Please try again.", tone: "error" });
		}
	};
}

/* Filters */

export interface Filters {
	owner: string;
	/** "agenda" keeps the calendar readable: calls, meetings and tasks, without logged emails and notes. */
	type: "all" | "agenda" | ActivityType;
	mine: boolean;
}

export const NO_FILTERS: Filters = { owner: "all", type: "agenda", mine: false };

const AGENDA_TYPES: ActivityType[] = ["call", "meeting", "task"];

export function applyFilters(activities: Activity[], filters: Filters, userId: string): Activity[] {
	return activities.filter(
		(a) =>
			(filters.type === "all" || (filters.type === "agenda" ? AGENDA_TYPES.includes(a.type) : a.type === filters.type)) &&
			(filters.mine ? a.ownerId === userId : filters.owner === "all" || a.ownerId === filters.owner),
	);
}

export function activeFilterCount(filters: Filters): number {
	return (filters.type !== NO_FILTERS.type ? 1 : 0) + (filters.mine || filters.owner !== "all" ? 1 : 0);
}

type ControlProps = { id?: string; "aria-describedby"?: string; "aria-label"?: string; className?: string };

function FilterControls({ filters, onChange, users, stacked }: { filters: Filters; onChange: (next: Filters) => void; users: User[]; stacked?: boolean }) {
	const { isRep } = useSession();
	const typeSelect = (props: ControlProps) => (
		<Select {...props} value={filters.type} onChange={(event) => onChange({ ...filters, type: event.target.value as Filters["type"] })}>
			<option value="agenda">Calls, meetings and tasks</option>
			<option value="all">All types</option>
			{ACTIVITY_TYPES.map((type) => (
				<option key={type} value={type}>
					{ACTIVITY_LABELS[type]}s
				</option>
			))}
		</Select>
	);
	const ownerSelect = (props: ControlProps) => (
		<Select {...props} value={filters.mine ? "" : filters.owner} disabled={filters.mine} onChange={(event) => onChange({ ...filters, owner: event.target.value })}>
			{filters.mine ? <option value="">Only mine</option> : null}
			<option value="all">Everyone</option>
			{users.map((user) => (
				<option key={user.id} value={user.id}>
					{user.name}
				</option>
			))}
		</Select>
	);
	const mine = <Checkbox label="Only mine" checked={filters.mine} onChange={(event) => onChange({ ...filters, mine: event.target.checked })} />;
	if (stacked) {
		return (
			<div className="space-y-5 px-5 py-5">
				<Field label="Type">{(p) => typeSelect(p)}</Field>
				{isRep ? null : (
					<>
						<Field label="Owner" hint={filters.mine ? "Untick Only mine to pick another owner." : undefined}>
							{(p) => ownerSelect(p)}
						</Field>
						{mine}
					</>
				)}
			</div>
		);
	}
	return (
		<div className="flex flex-wrap items-center gap-2">
			{typeSelect({ "aria-label": "Activity type", className: "w-36" })}
			{isRep ? null : (
				<>
					{ownerSelect({ "aria-label": "Owner", className: "w-44" })}
					<span className="px-1">{mine}</span>
				</>
			)}
		</div>
	);
}

/** Inline selects from iPad up; a Filters button with a side sheet on phones. */
export function ActivityFilters({ filters, onChange, users }: { filters: Filters; onChange: (next: Filters) => void; users: User[] }) {
	const [open, setOpen] = useState(false);
	const count = activeFilterCount(filters);
	return (
		<>
			<div className="hidden md:block">
				<FilterControls filters={filters} onChange={onChange} users={users} />
			</div>
			<Button className="md:hidden" icon={<ListFilter aria-hidden />} onClick={() => setOpen(true)} aria-label={count ? `Filters, ${count} active` : "Filters"}>
				Filters
				{count ? <span className="grid size-5 place-items-center rounded-full bg-brand-600 text-2xs font-semibold text-white">{count}</span> : null}
			</Button>
			<Drawer
				open={open}
				onClose={() => setOpen(false)}
				title="Filter activities"
				description="Applies to the week, month and task views."
				footer={
					<>
						<Button className="flex-1" onClick={() => onChange(NO_FILTERS)} disabled={!count}>
							Clear filters
						</Button>
						<Button variant="primary" className="flex-1" onClick={() => setOpen(false)}>
							Show results
						</Button>
					</>
				}
			>
				<FilterControls filters={filters} onChange={onChange} users={users} stacked />
			</Drawer>
		</>
	);
}

/* Rows used by the phone agenda, day lists and the month day panel */

export function AgendaItem({ activity, lookups, now, onOpen, showDate }: { activity: Activity; lookups: Lookups; now: number; onOpen: (id: string) => void; showDate?: boolean }) {
	const status = statusOf(activity, now);
	const owner = lookups.users.get(activity.ownerId);
	const context = contextLabel(activity, lookups);
	return (
		<button
			type="button"
			onClick={() => onOpen(activity.id)}
			aria-label={chipLabel(activity, status)}
			className={clsx(
				"group flex w-full items-center gap-3 rounded-lg border border-line bg-surface px-3 py-2.5 text-left shadow-card transition-[background-color,border-color,transform] duration-150 hover:border-line-strong hover:bg-hover active:translate-y-px",
				status === "overdue" && "border-rose-300 dark:border-rose-500/50",
			)}
		>
			<div className="w-12 shrink-0 text-xs tabular-nums">
				<p className={clsx("font-semibold", status === "overdue" ? "text-danger" : "text-fg")}>{formatTime(activity.at)}</p>
				<p className="text-subtle">{showDate ? formatDateShort(activity.at) : activity.durationMin ? `${activity.durationMin} min` : ACTIVITY_LABELS[activity.type]}</p>
			</div>
			<span className="h-9 w-1 shrink-0 rounded-full" style={{ backgroundColor: ACTIVITY_HEX[activity.type] }} aria-hidden />
			<ActivityIcon type={activity.type} size="sm" />
			<div className="min-w-0 flex-1">
				<p className={clsx("truncate text-sm font-medium", status === "done" ? "text-muted line-through decoration-line-strong" : "text-fg")}>{activity.subject}</p>
				<p className="truncate text-xs text-subtle">
					{status === "overdue" ? <span className="font-medium text-danger">Overdue, </span> : null}
					{context ?? ACTIVITY_LABELS[activity.type]}
				</p>
			</div>
			{status === "done" ? (
				<span className="grid size-6 shrink-0 place-items-center rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300" aria-hidden>
					<Check className="size-3.5" />
				</span>
			) : null}
			<UserAvatar user={owner} size="xs" />
		</button>
	);
}

/** Every activity on one day, opened from "+n more" and day headers. */
export function DayDialog({ day, activities, lookups, now, onClose, onOpen }: { day: number | null; activities: Activity[]; lookups: Lookups; now: number; onClose: () => void; onOpen: (id: string) => void }) {
	const items = day === null ? [] : activities.filter((a) => startOfDay(a.at) === day).sort((a, b) => a.at - b.at);
	const open = items.filter((a) => !a.done).length;
	return (
		<Dialog
			open={day !== null}
			onClose={onClose}
			title={day === null ? "" : formatDateLong(day)}
			description={day === null ? undefined : `${items.length} ${items.length === 1 ? "activity" : "activities"}, ${open} still open`}
			size="md"
		>
			{items.length ? (
				<ul className="space-y-2">
					{items.map((a) => (
						<li key={a.id}>
							<AgendaItem activity={a} lookups={lookups} now={now} onOpen={onOpen} />
						</li>
					))}
				</ul>
			) : (
				<p className="py-6 text-center text-sm text-muted">Nothing on the calendar for this day.</p>
			)}
		</Dialog>
	);
}

/* Detail dialog */

function DetailRow({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
	return (
		<div className="flex items-start gap-3 py-2.5">
			<span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-md bg-sunken text-subtle [&_svg]:size-4" aria-hidden>
				{icon}
			</span>
			<div className="min-w-0 flex-1">
				<dt className="text-xs text-subtle">{label}</dt>
				<dd className="mt-0.5 text-sm text-fg">{children}</dd>
			</div>
		</div>
	);
}

export function ActivityDetailDialog({ activity, lookups, now, onClose }: { activity: Activity | null; lookups: Lookups; now: number; onClose: () => void }) {
	const toggle = useToggleDone();
	const toast = useToast();
	const [confirming, setConfirming] = useState(false);
	const [busy, setBusy] = useState(false);
	const lead = useLead(activity?.leadId ?? undefined);
	const [shownId, setShownId] = useState<string | null>(null);
	if ((activity?.id ?? null) !== shownId) {
		setShownId(activity?.id ?? null);
		setConfirming(false);
	}

	const close = () => {
		setConfirming(false);
		onClose();
	};

	const remove = async () => {
		if (!activity) return;
		setBusy(true);
		try {
			await deleteActivity(activity.id);
			toast({ title: "Activity deleted", description: activity.subject, tone: "success" });
			close();
		} catch {
			toast({ title: "Could not delete the activity", description: "Please try again.", tone: "error" });
		} finally {
			setBusy(false);
		}
	};

	const status = activity ? statusOf(activity, now) : "open";
	const deal = activity?.dealId ? lookups.deals.get(activity.dealId) : undefined;
	const company = activity?.companyId ? lookups.companies.get(activity.companyId) : undefined;
	const contact = activity?.contactId ? lookups.contacts.get(activity.contactId) : undefined;
	const owner = activity ? lookups.users.get(activity.ownerId) : undefined;
	const relative = activity ? formatRelativeDay(activity.at, now) : "";

	return (
		<Dialog
			open={activity !== null}
			onClose={close}
			title={activity?.subject ?? ""}
			description={activity ? `${ACTIVITY_LABELS[activity.type]}, ${formatDateLong(activity.at)}` : undefined}
			size="md"
			footer={
				activity ? (
					confirming ? (
						<>
							<p className="mr-auto self-center text-sm font-medium text-fg">Delete this {ACTIVITY_LABELS[activity.type].toLowerCase()}? This cannot be undone.</p>
							<Button onClick={() => setConfirming(false)} disabled={busy}>
								Keep it
							</Button>
							<Button variant="danger" icon={<Trash aria-hidden />} onClick={() => void remove()} disabled={busy} autoFocus>
								{busy ? "Deleting" : "Delete"}
							</Button>
						</>
					) : (
						<>
							<Button variant="ghost" className="text-danger hover:bg-danger-soft hover:text-danger md:mr-auto" icon={<Trash aria-hidden />} onClick={() => setConfirming(true)}>
								Delete
							</Button>
							<Button onClick={close}>Close</Button>
							{activity.done ? (
								<Button icon={<Undo2 aria-hidden />} onClick={() => void toggle(activity, false)}>
									Reopen
								</Button>
							) : (
								<Button variant="primary" icon={<Check aria-hidden />} onClick={() => void toggle(activity, true)}>
									Mark done
								</Button>
							)}
						</>
					)
				) : null
			}
		>
			{activity ? (
				<div>
					<div className="flex flex-wrap items-center gap-2">
						<ActivityIcon type={activity.type} size="sm" />
						<span className="text-sm font-medium text-fg">{ACTIVITY_LABELS[activity.type]}</span>
						{status === "done" ? (
							<Badge tone="success" icon={<Check aria-hidden />}>
								Done{activity.completedAt ? `, ${formatDateShort(activity.completedAt)}` : ""}
							</Badge>
						) : status === "overdue" ? (
							<Badge tone="danger">Overdue, due {relative}</Badge>
						) : (
							<Badge tone="brand">Open, due {relative}</Badge>
						)}
						{activity.outcome ? <Badge>{activity.outcome}</Badge> : null}
					</div>
					{activity.body ? <p className="mt-4 rounded-lg border border-line bg-sunken/60 px-3.5 py-3 text-sm leading-relaxed text-muted">{activity.body}</p> : null}
					<dl className="mt-3 divide-y divide-line">
						<DetailRow icon={<Clock />} label="When">
							<span className="tabular-nums">{timeRange(activity)}</span>
							{activity.durationMin ? <span className="text-muted">, {activity.durationMin} min</span> : null}
						</DetailRow>
						<DetailRow icon={<UserRound />} label="Owner">
							<span className="inline-flex items-center gap-2">
								<UserAvatar user={owner} size="xs" />
								{owner?.name ?? "Unassigned"}
							</span>
						</DetailRow>
						{deal ? (
							<DetailRow icon={<Handshake />} label="Deal">
								<Link to={`/deals/${deal.id}`} className="font-medium text-accent hover:underline">
									{deal.name}
								</Link>
							</DetailRow>
						) : null}
						{company ? (
							<DetailRow icon={<Building />} label="Company">
								<Link to={`/companies/${company.id}`} className="font-medium text-accent hover:underline">
									{company.name}
								</Link>
							</DetailRow>
						) : null}
						{contact ? (
							<DetailRow icon={<ContactIcon />} label="Contact">
								<Link to={`/contacts/${contact.id}`} className="font-medium text-accent hover:underline">
									{contact.firstName} {contact.lastName}
								</Link>
								{contact.title ? <span className="text-muted">, {contact.title}</span> : null}
							</DetailRow>
						) : null}
						{lead ? (
							<DetailRow icon={<UserRound />} label="Lead">
								<Link to={`/leads/${lead.id}`} className="font-medium text-accent hover:underline">
									{lead.firstName} {lead.lastName}
								</Link>
								<span className="text-muted">, {lead.companyName}</span>
							</DetailRow>
						) : null}
						{!deal && !company && !contact && !lead ? (
							<DetailRow icon={<Handshake />} label="Related to">
								<span className="text-muted">Not linked to a deal, company or contact</span>
							</DetailRow>
						) : null}
					</dl>
				</div>
			) : null}
		</Dialog>
	);
}
