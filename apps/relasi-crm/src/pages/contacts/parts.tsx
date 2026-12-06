import clsx from "clsx";
import { ArrowDown, ArrowUp, ChevronDown, ChevronRight, ListFilter, Plus, Tag, X } from "lucide-react";
import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router";
import { ACTIVITY_LABELS } from "../../db/catalog";
import { useStageMap, useUserMap } from "../../db/hooks";
import type { Activity, ActivityType, Deal } from "../../db/types";
import { LogActivityForm, type LogActivityFormProps } from "../../components/LogActivityForm";
import { Timeline, type TimelineEvent } from "../../components/Timeline";
import { formatDate, formatNumber, pluralize } from "../../lib/format";
import { useSession } from "../../state/session";
import { useToast } from "../../state/toast";
import { Button, ButtonLink } from "../../ui/Button";
import { Dialog, Drawer } from "../../ui/Dialog";
import { Badge, Card, CardHeader, EmptyState, Money, PageHeader, Skeleton, StageBadge, UserAvatar, type BadgeTone } from "../../ui/display";
import { Input } from "../../ui/forms";
import { Popover } from "../../ui/Menu";

/* URL-backed list state, so filtered views survive reloads and can be shared. */

export function useQueryState() {
	const [params, setParams] = useSearchParams();
	const get = (key: string) => params.get(key) ?? "";
	const set = (patch: Record<string, string | null>) =>
		setParams(
			(prev) => {
				const next = new URLSearchParams(prev);
				for (const [key, value] of Object.entries(patch)) {
					if (value) next.set(key, value);
					else next.delete(key);
				}
				return next;
			},
			{ replace: true },
		);
	return { signature: params.toString(), get, set };
}

/** "Show more" paging that resets whenever the filters change. */
export function usePaging(signature: string, pageSize: number) {
	const [state, setState] = useState({ signature, count: pageSize });
	const count = state.signature === signature ? state.count : pageSize;
	return { count, more: () => setState({ signature, count: count + pageSize }) };
}

/* Tags */

const TAG_TONES: Record<string, BadgeTone> = {
	"Decision maker": "brand",
	Champion: "success",
	Technical: "info",
	Finance: "warning",
	Procurement: "neutral",
	"Event 2026": "info",
	Enterprise: "brand",
	"Mid-market": "info",
	SMB: "neutral",
	"Existing customer": "success",
	Strategic: "warning",
	"Multi-site": "neutral",
};

export function tagTone(tag: string): BadgeTone {
	return TAG_TONES[tag] ?? "neutral";
}

/** Preset tags first, then every custom tag already used in the data. */
export function tagVocabulary(presets: readonly string[], records: { tags: string[] }[] | undefined): string[] {
	const custom = new Set<string>();
	for (const record of records ?? []) for (const tag of record.tags) if (!presets.includes(tag)) custom.add(tag);
	return [...presets, ...[...custom].sort((a, b) => a.localeCompare(b))];
}

export function TagList({ tags, max = 2, className }: { tags: string[]; max?: number; className?: string }) {
	if (tags.length === 0) return <span className={clsx("text-xs text-subtle", className)}>No tags</span>;
	const rest = tags.slice(max);
	return (
		<span className={clsx("flex min-w-0 flex-wrap items-center gap-1", className)}>
			{tags.slice(0, max).map((tag) => (
				<Badge key={tag} tone={tagTone(tag)}>
					{tag}
				</Badge>
			))}
			{rest.length > 0 ? (
				<span title={rest.join(", ")}>
					<Badge>
						+{rest.length}
						<span className="sr-only"> more: {rest.join(", ")}</span>
					</Badge>
				</span>
			) : null}
		</span>
	);
}

/** Chips with remove buttons plus an Add tag popover offering presets and free text. */
export function TagEditor({ tags, vocabulary, onChange, recordLabel }: { tags: string[]; vocabulary: string[]; onChange: (tags: string[]) => Promise<void>; recordLabel: string }) {
	const [open, setOpen] = useState(false);
	const [alignEnd, setAlignEnd] = useState(false);
	const [draft, setDraft] = useState("");
	const toast = useToast();
	const suggestions = vocabulary.filter((tag) => !tags.includes(tag) && tag.toLowerCase().includes(draft.trim().toLowerCase()));

	const add = async (raw: string) => {
		const tag = raw.trim().replace(/\s+/g, " ");
		if (!tag) return;
		const existing = tags.find((t) => t.toLowerCase() === tag.toLowerCase());
		if (existing) {
			toast({ title: `Already tagged "${existing}"`, tone: "info" });
			return;
		}
		await onChange([...tags, tag]);
		setDraft("");
		setOpen(false);
		toast({ title: "Tag added", description: `${recordLabel} is now tagged "${tag}".` });
	};

	const remove = async (tag: string) => {
		const previous = tags;
		await onChange(tags.filter((t) => t !== tag));
		toast({ title: "Tag removed", description: `"${tag}" was removed from ${recordLabel}.`, action: { label: "Undo", onClick: () => void onChange(previous) } });
	};

	const submit = (event: FormEvent) => {
		event.preventDefault();
		void add(draft);
	};

	return (
		<div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Tags">
			{tags.map((tag) => (
				<Badge key={tag} tone={tagTone(tag)} className="h-7 gap-0.5 pr-0.5 pl-2.5">
					{tag}
					<button
						type="button"
						onClick={() => void remove(tag)}
						aria-label={`Remove tag ${tag}`}
						className="grid size-6 place-items-center rounded-full opacity-70 transition-[opacity,background-color] hover:bg-black/5 hover:opacity-100 focus-visible:opacity-100 dark:hover:bg-white/10 pointer-coarse:size-8"
					>
						<X aria-hidden />
					</button>
				</Badge>
			))}
			<Popover
				open={open}
				onOpenChange={(next) => {
					setOpen(next);
					if (!next) setDraft("");
				}}
				label="Add a tag"
				align={alignEnd ? "end" : "start"}
				width="w-[min(86vw,288px)]"
				trigger={(props) => (
					<button
						{...props}
						onClick={() => {
							const rect = props.ref.current?.getBoundingClientRect();
							setAlignEnd(Boolean(rect && rect.left + 296 > window.innerWidth));
							props.onClick();
						}}
						type="button"
						className="inline-flex h-7 items-center gap-1 rounded-full border border-dashed border-line-strong px-2.5 text-xs font-medium text-muted transition-colors hover:border-brand-500 hover:text-accent pointer-coarse:h-9"
					>
						<Plus className="size-3.5" aria-hidden />
						Add tag
					</button>
				)}
			>
				<form onSubmit={submit} className="border-b border-line p-2">
					<Input value={draft} onChange={(event) => setDraft(event.target.value)} aria-label="Tag name" placeholder="Type a tag, press Enter" maxLength={32} autoFocus />
				</form>
				<ul className="max-h-60 overflow-y-auto p-1 scrollbar-thin">
					{suggestions.map((tag) => (
						<li key={tag}>
							<button type="button" onClick={() => void add(tag)} className="flex min-h-9 w-full items-center gap-2 rounded-md px-2.5 text-left text-sm text-fg transition-colors hover:bg-hover focus-visible:bg-hover pointer-coarse:min-h-11">
								<Tag className="size-3.5 text-subtle" aria-hidden />
								{tag}
							</button>
						</li>
					))}
					{draft.trim() && !vocabulary.some((tag) => tag.toLowerCase() === draft.trim().toLowerCase()) ? (
						<li>
							<button type="button" onClick={() => void add(draft)} className="flex min-h-9 w-full items-center gap-2 rounded-md px-2.5 text-left text-sm font-medium text-accent transition-colors hover:bg-accent-soft pointer-coarse:min-h-11">
								<Plus className="size-3.5" aria-hidden />
								Create "{draft.trim()}"
							</button>
						</li>
					) : null}
					{suggestions.length === 0 && !draft.trim() ? <li className="px-2.5 py-2 text-sm text-muted">Every tag is already applied. Type to create a new one.</li> : null}
				</ul>
			</Popover>
		</div>
	);
}

/* Toolbar pieces */

export interface ChipOption {
	value: string;
	label: string;
	count: number;
}

/** Single-select chip row, e.g. tag filters. Scrolls sideways on narrow screens. */
export function ChipFilter({ label, options, value, onChange, allLabel = "All", allCount }: { label: string; options: ChipOption[]; value: string; onChange: (value: string) => void; allLabel?: string; allCount: number }) {
	const chip =
		"inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-line bg-surface px-3 text-xs font-medium text-muted transition-colors duration-150 hover:border-line-strong hover:text-fg active:bg-sunken aria-pressed:border-brand-600 aria-pressed:bg-brand-50 aria-pressed:text-brand-700 dark:aria-pressed:border-brand-400 dark:aria-pressed:bg-brand-500/15 dark:aria-pressed:text-brand-200 pointer-coarse:h-10";
	return (
		<div role="group" aria-label={label} className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 py-0.5 md:-mx-1 md:px-1">
			<button type="button" aria-pressed={value === ""} onClick={() => onChange("")} className={chip}>
				{allLabel}
				<span className="tabular-nums text-subtle">{formatNumber(allCount)}</span>
			</button>
			{options.map((option) => (
				<button key={option.value} type="button" aria-pressed={value === option.value} onClick={() => onChange(value === option.value ? "" : option.value)} className={chip}>
					{option.label}
					<span className="tabular-nums text-subtle">{formatNumber(option.count)}</span>
				</button>
			))}
		</div>
	);
}

export function FiltersButton({ count, onClick, className }: { count: number; onClick: () => void; className?: string }) {
	return (
		<Button onClick={onClick} icon={<ListFilter aria-hidden />} className={className} aria-haspopup="dialog">
			Filters
			{count > 0 ? (
				<span className="grid min-w-5 place-items-center rounded-full bg-brand-600 px-1.5 text-2xs font-semibold leading-5 text-white tabular-nums">
					{count}
					<span className="sr-only"> active</span>
				</span>
			) : null}
		</Button>
	);
}

export function FilterDrawer({ open, onClose, onClear, resultCount, noun, children }: { open: boolean; onClose: () => void; onClear: () => void; resultCount: number; noun: string; children: ReactNode }) {
	return (
		<Drawer
			open={open}
			onClose={onClose}
			title="Filters"
			description={`${pluralize(resultCount, noun)} match`}
			footer={
				<>
					<Button variant="ghost" onClick={onClear}>
						Clear all
					</Button>
					<Button variant="primary" onClick={onClose} className="flex-1">
						Show {pluralize(resultCount, noun)}
					</Button>
				</>
			}
		>
			<div className="space-y-4 px-5 py-5">{children}</div>
		</Drawer>
	);
}

export interface ActiveFilter {
	key: string;
	label: string;
}

/** Removable pills for filters that live in the drawer, plus Clear all. */
export function ActiveFilters({ filters, onRemove, onClear, pillsClassName }: { filters: ActiveFilter[]; onRemove: (key: string) => void; onClear: () => void; pillsClassName?: string }) {
	if (filters.length === 0) return null;
	return (
		<div className="flex flex-wrap items-center gap-1.5">
			{filters.map((filter) => (
				<span key={filter.key} className={clsx("inline-flex h-7 items-center gap-0.5 rounded-full bg-accent-soft pl-2.5 pr-0.5 text-xs font-medium text-accent", pillsClassName)}>
					{filter.label}
					<button type="button" onClick={() => onRemove(filter.key)} aria-label={`Remove filter ${filter.label}`} className="grid size-6 place-items-center rounded-full transition-colors hover:bg-brand-100 dark:hover:bg-brand-500/20 pointer-coarse:size-8">
						<X className="size-3.5" aria-hidden />
					</button>
				</span>
			))}
			<button type="button" onClick={onClear} className="h-7 rounded-md px-2 text-xs font-medium text-muted transition-colors hover:bg-hover hover:text-fg pointer-coarse:h-9">
				Clear filters
			</button>
		</div>
	);
}

/** Column header that sorts; direction is fixed per column (names A to Z, dates newest first). */
export function SortHeader({ label, active, direction, onClick, align = "left", className }: { label: string; active: boolean; direction: "ascending" | "descending"; onClick: () => void; align?: "left" | "right"; className?: string }) {
	return (
		<th scope="col" aria-sort={active ? direction : undefined} className={clsx("px-3 py-2.5 font-medium", align === "right" && "text-right", className)}>
			<button type="button" onClick={onClick} className={clsx("group -mx-1 inline-flex items-center gap-1 rounded px-1 transition-colors hover:text-fg", active && "text-fg")}>
				{label}
				{direction === "ascending" ? (
					<ArrowUp aria-hidden className={clsx("size-3.5 transition-opacity", active ? "opacity-100" : "opacity-0 group-hover:opacity-50")} />
				) : (
					<ArrowDown aria-hidden className={clsx("size-3.5 transition-opacity", active ? "opacity-100" : "opacity-0 group-hover:opacity-50")} />
				)}
			</button>
		</th>
	);
}

export function ShowMore({ shown, total, noun, onMore, pageSize }: { shown: number; total: number; noun: string; onMore: () => void; pageSize: number }) {
	return (
		<div className="flex flex-col items-center justify-between gap-2 px-4 py-3 text-xs text-muted sm:flex-row md:px-5">
			<p aria-live="polite">
				Showing <span className="font-medium tabular-nums text-fg">{formatNumber(Math.min(shown, total))}</span> of <span className="font-medium tabular-nums text-fg">{pluralize(total, noun)}</span>
			</p>
			{shown < total ? (
				<Button size="sm" variant="secondary" onClick={onMore} icon={<ChevronDown aria-hidden />}>
					Show {formatNumber(Math.min(pageSize, total - shown))} more
				</Button>
			) : null}
		</div>
	);
}

/* Loading and missing states */

export function ListSkeleton() {
	return (
		<div className="space-y-5" role="status" aria-label="Loading">
			<div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
				<div className="space-y-2">
					<Skeleton className="h-8 w-44" />
					<Skeleton className="h-4 w-72 max-w-full" />
				</div>
				<div className="flex gap-2">
					<Skeleton className="h-9 w-28" />
					<Skeleton className="h-9 w-32" />
				</div>
			</div>
			<div className="flex gap-2">
				<Skeleton className="h-9 flex-1 md:max-w-72" />
				<Skeleton className="h-9 w-28" />
			</div>
			<div className="flex gap-1.5 overflow-hidden">
				{Array.from({ length: 6 }, (_, i) => (
					<Skeleton key={i} className="h-8 w-24 shrink-0 rounded-full" />
				))}
			</div>
			<div className="overflow-hidden rounded-xl border border-line bg-surface">
				{Array.from({ length: 9 }, (_, i) => (
					<div key={i} className="flex items-center gap-3 border-t border-line px-4 py-3 first:border-t-0">
						<Skeleton className="size-9 rounded-full" />
						<div className="flex-1 space-y-1.5">
							<Skeleton className="h-3.5 w-40" />
							<Skeleton className="h-3 w-28" />
						</div>
						<Skeleton className="hidden h-3.5 w-32 md:block" />
						<Skeleton className="hidden h-3.5 w-24 lg:block" />
					</div>
				))}
			</div>
		</div>
	);
}

export function DetailSkeleton() {
	return (
		<div className="space-y-6" role="status" aria-label="Loading">
			<div className="flex items-start gap-4">
				<Skeleton className="size-16 shrink-0 rounded-2xl" />
				<div className="min-w-0 flex-1 space-y-2.5">
					<Skeleton className="h-3 w-32" />
					<Skeleton className="h-8 w-64 max-w-full" />
					<Skeleton className="h-4 w-80 max-w-full" />
				</div>
			</div>
			<div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
				<Skeleton className="h-96 rounded-xl" />
				<div className="space-y-5">
					<Skeleton className="h-56 rounded-xl" />
					<Skeleton className="h-40 rounded-xl" />
				</div>
			</div>
		</div>
	);
}

export function NotFoundState({ title, description, backTo, backLabel, icon, crumb }: { title: string; description: string; backTo: string; backLabel: string; icon: ReactNode; crumb: ReactNode }) {
	return (
		<div className="space-y-6">
			<PageHeader eyebrow={crumb} title={title} />
			<Card>
				<EmptyState
					icon={icon}
					title="This record is not in your workspace"
					description={description}
					action={
						<ButtonLink to={backTo} variant="primary">
							{backLabel}
						</ButtonLink>
					}
				/>
			</Card>
		</div>
	);
}

/** Breadcrumb for the eyebrow slot of a detail page header. */
export function Crumbs({ items }: { items: { label: string; to?: string }[] }) {
	return (
		<nav aria-label="Breadcrumb">
			<ol className="flex min-w-0 flex-wrap items-center gap-1 text-xs">
				{items.map((item, index) => (
					<li key={item.label} className="flex min-w-0 items-center gap-1">
						{index > 0 ? <ChevronRight className="size-3.5 shrink-0 text-subtle" aria-hidden /> : null}
						{item.to ? (
							<Link to={item.to} className="truncate rounded font-medium text-muted transition-colors hover:text-accent">
								{item.label}
							</Link>
						) : (
							<span aria-current="page" className="truncate text-subtle">
								{item.label}
							</span>
						)}
					</li>
				))}
			</ol>
		</nav>
	);
}

/** Phone-only action bar that stays above the bottom navigation while the page scrolls. */
export function MobileActionBar({ children, label }: { children: ReactNode; label: string }) {
	return (
		<div role="group" aria-label={label} className="sticky bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-20 md:hidden">
			<div className="flex gap-2 rounded-xl border border-line bg-surface/95 p-2 shadow-pop backdrop-blur-md [&>*]:min-w-0 [&>*]:flex-1">{children}</div>
		</div>
	);
}

/* Detail page building blocks */

/** Inline dt/dd pair for the meta line under a detail page title; render inside a <dl>. */
export function MetaItem({ label, icon, children }: { label: string; icon: ReactNode; children: ReactNode }) {
	return (
		<div>
			<dt className="sr-only">{label}</dt>
			<dd className="flex items-center gap-1.5 [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-subtle">
				{icon}
				{children}
			</dd>
		</div>
	);
}

/** One dt/dd pair; render inside a <dl>. */
export function InfoRow({ icon, label, children, action }: { icon: ReactNode; label: string; children: ReactNode; action?: ReactNode }) {
	return (
		<div className="relative py-2.5 pl-7">
			<dt className="text-xs text-subtle">
				<span className="absolute left-0 top-3 text-subtle [&_svg]:size-4" aria-hidden>
					{icon}
				</span>
				{label}
			</dt>
			<dd className="mt-0.5 flex items-start justify-between gap-2 text-sm text-fg">
				<span className="min-w-0 [overflow-wrap:anywhere]">{children}</span>
				{action ? <span className="-my-1.5 shrink-0">{action}</span> : null}
			</dd>
		</div>
	);
}

/** Deals as a linked list: name, stage, close date and value. */
export function DealList({ deals, showOwner = true }: { deals: Deal[]; showOwner?: boolean }) {
	const stages = useStageMap();
	const users = useUserMap();
	const now = Date.now();
	return (
		<ul className="divide-y divide-line">
			{deals.map((deal) => {
				const stage = stages?.get(deal.stageId);
				const closed = stage?.kind !== "open";
				const overdue = !closed && deal.closeDate < now;
				return (
					<li key={deal.id}>
						<Link to={`/deals/${deal.id}`} className="group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-hover focus-visible:bg-hover md:px-5">
							<div className="min-w-0 flex-1">
								<p className="truncate text-sm font-medium text-fg group-hover:text-accent">{deal.name}</p>
								<div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-subtle">
									{stage ? <StageBadge stage={stage} /> : null}
									<span className={clsx(overdue && "font-medium text-danger")}>
										{closed && deal.closedAt ? `Closed ${formatDate(deal.closedAt)}` : overdue ? `Close date passed, ${formatDate(deal.closeDate)}` : `Closes ${formatDate(deal.closeDate)}`}
									</span>
								</div>
							</div>
							<div className="flex shrink-0 flex-col items-end gap-1.5">
								<Money value={deal.value} compact className="text-sm font-semibold text-fg" />
								{showOwner ? <UserAvatar user={users?.get(deal.ownerId)} size="xs" /> : null}
							</div>
							<ChevronRight className="size-4 shrink-0 text-subtle transition-transform group-hover:translate-x-0.5" aria-hidden />
						</Link>
					</li>
				);
			})}
		</ul>
	);
}

/** Activity card: an inline composer that expands into LogActivityForm, then the full timeline. */
export function ActivityPanel({ activities, events, context, form, emptyText }: { activities: Activity[] | undefined; events?: TimelineEvent[]; context: "contact" | "company"; form: Omit<LogActivityFormProps, "onLogged" | "onCancel" | "defaultType">; emptyText: string }) {
	const [composer, setComposer] = useState(false);
	const { user } = useSession();
	const open = activities?.filter((a) => !a.done).length ?? 0;
	const done = (activities?.length ?? 0) - open;
	return (
		<Card aria-labelledby="activity-heading">
			<CardHeader id="activity-heading" title="Activity" description={activities ? `${pluralize(done, "logged item")}, ${formatNumber(open)} open` : "Loading timeline"} />
			<div className="px-4 pb-5 pt-4 md:px-5">
				{composer ? (
					<div className="mb-6 animate-fade-in rounded-lg border border-line bg-sunken/50 p-3 md:p-4">
						<LogActivityForm {...form} onLogged={() => setComposer(false)} onCancel={() => setComposer(false)} />
					</div>
				) : (
					<button
						type="button"
						onClick={() => setComposer(true)}
						className="group mb-6 flex w-full items-center gap-3 rounded-lg border border-dashed border-line-strong bg-surface px-3 py-2.5 text-left text-sm text-muted transition-colors duration-150 hover:border-brand-500 hover:bg-accent-soft/40 hover:text-fg pointer-coarse:py-3"
					>
						<UserAvatar user={user} size="sm" />
						<span className="min-w-0 flex-1 truncate">Log a call, meeting, email or note</span>
						<span className="hidden shrink-0 items-center gap-1 rounded-md bg-brand-600 px-2.5 py-1 text-xs font-medium text-white sm:inline-flex">
							<Plus className="size-3.5" aria-hidden /> Log
						</span>
					</button>
				)}
				{activities ? (
					<Timeline activities={activities} events={events} context={context} emptyText={emptyText} />
				) : (
					<div className="space-y-4" role="status" aria-label="Loading timeline">
						{Array.from({ length: 4 }, (_, i) => (
							<div key={i} className="flex gap-3">
								<Skeleton className="size-8 rounded-full" />
								<div className="flex-1 space-y-1.5">
									<Skeleton className="h-3.5 w-1/2" />
									<Skeleton className="h-3 w-3/4" />
								</div>
							</div>
						))}
					</div>
				)}
			</div>
		</Card>
	);
}

/** Quick-log dialog opened from header actions (Log call, Log email). */
export function QuickLogDialog({ type, onClose, form, subjectFor, title }: { type: ActivityType | null; onClose: () => void; form: Omit<LogActivityFormProps, "onLogged" | "onCancel" | "defaultType">; subjectFor: string; title?: string }) {
	const label = type ? ACTIVITY_LABELS[type].toLowerCase() : "activity";
	return (
		<Dialog open={type !== null} onClose={onClose} title={title ?? `Log ${label}`} description={`Saved to the timeline of ${subjectFor}.`}>
			{type ? <LogActivityForm key={type} {...form} defaultType={type} onLogged={onClose} onCancel={onClose} /> : null}
		</Dialog>
	);
}

/** Splits deals into open and closed, newest first, for the related deals cards. */
export function useDealGroups(deals: Deal[] | undefined) {
	const stages = useStageMap();
	return useMemo(() => {
		if (!deals || !stages) return undefined;
		const open = deals.filter((d) => stages.get(d.stageId)?.kind === "open").sort((a, b) => a.closeDate - b.closeDate);
		const closed = deals.filter((d) => stages.get(d.stageId)?.kind !== "open").sort((a, b) => (b.closedAt ?? b.updatedAt) - (a.closedAt ?? a.updatedAt));
		return { open, closed };
	}, [deals, stages]);
}
