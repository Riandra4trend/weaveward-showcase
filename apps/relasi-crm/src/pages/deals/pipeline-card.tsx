import type { DraggableSyntheticListeners } from "@dnd-kit/core";
import clsx from "clsx";
import { CalendarDays, CalendarX, CircleCheck, CircleX, Hourglass, TriangleExclamationPoint } from "lucide-react";
import type { ReactNode, Ref } from "react";
import { Link } from "react-router";
import { ACTIVITY_ICONS } from "../../components/activity";
import { ACTIVITY_LABELS } from "../../db/catalog";
import type { Deal } from "../../db/types";
import { formatDateShort, formatRelativeDay } from "../../lib/format";
import { isStale, STALE_DAYS } from "../../lib/metrics";
import { Money, StageBadge, UserAvatar } from "../../ui/display";
import { usePipeline } from "./pipeline-context";
import { DealActionsMenu } from "./pipeline-menu";
import { daysSinceActivity, isOverdue } from "./pipeline-model";

export interface DealCardProps {
	deal: Deal;
	/** List view on phones shows the stage, the board does not need it. */
	showStage?: boolean;
	/** The original card while its overlay is being dragged. */
	placeholder?: boolean;
	/** The floating copy that follows the pointer. */
	overlay?: boolean;
	nodeRef?: Ref<HTMLElement>;
	/** Drag handle carrying the keyboard activator and ARIA attributes. */
	handle?: ReactNode;
	/** Pointer, touch and key listeners from useDraggable; the whole card is grabbable. */
	dragListeners?: DraggableSyntheticListeners;
}

/** Stale badge with the reason spelled out for hover and screen readers. */
export function StaleBadge({ days, className }: { days: number; className?: string }) {
	const explanation = `No activity for ${days} days. Deals go stale after ${STALE_DAYS} days without a logged activity.`;
	return (
		<span
			title={explanation}
			className={clsx(
				"inline-flex h-5 items-center gap-1 whitespace-nowrap rounded-full bg-amber-50 px-1.5 text-2xs font-semibold text-amber-800 ring-1 ring-inset ring-amber-200 dark:bg-amber-500/15 dark:text-amber-200 dark:ring-amber-500/30",
				className,
			)}
		>
			<Hourglass className="size-3" aria-hidden />
			<span aria-hidden>Stale {days} d</span>
			<span className="sr-only">Stale, {explanation}</span>
		</span>
	);
}

function NextStep({ deal }: { deal: Deal }) {
	const { nextActivity, stageMap, now } = usePipeline();
	const stage = stageMap.get(deal.stageId);
	if (stage?.kind === "won") {
		return (
			<span className="inline-flex min-w-0 items-center gap-1.5 font-medium text-success">
				<CircleCheck className="size-3.5 shrink-0" aria-hidden />
				<span className="truncate">Won {formatDateShort(deal.closedAt ?? deal.closeDate)}</span>
			</span>
		);
	}
	if (stage?.kind === "lost") {
		return (
			<span className="inline-flex min-w-0 items-center gap-1.5 text-muted" title={deal.lostNote ?? undefined}>
				<CircleX className="size-3.5 shrink-0 text-danger" aria-hidden />
				<span className="truncate">
					<span className="sr-only">Lost: </span>
					{deal.lostReason ?? "Lost"}
				</span>
			</span>
		);
	}
	const next = nextActivity.get(deal.id);
	if (!next) {
		return (
			<span className="inline-flex items-center gap-1 font-medium text-warning">
				<TriangleExclamationPoint className="size-3.5 shrink-0" aria-hidden />
				No next step
			</span>
		);
	}
	const Icon = ACTIVITY_ICONS[next.type];
	const late = next.at < now && formatRelativeDay(next.at, now) !== "today";
	return (
		<span className={clsx("inline-flex min-w-0 items-center gap-1.5", late ? "font-medium text-danger" : "text-muted")} title={next.subject}>
			<Icon className="size-3.5 shrink-0" aria-hidden />
			<span className="truncate">
				<span className="sr-only">Next step: </span>
				{ACTIVITY_LABELS[next.type]} {late ? "overdue" : formatRelativeDay(next.at, now)}
			</span>
		</span>
	);
}

export function DealCard({ deal, showStage, placeholder, overlay, nodeRef, handle, dragListeners }: DealCardProps) {
	const { stageMap, companies, users, now, recentId } = usePipeline();
	const stage = stageMap.get(deal.stageId);
	const company = companies.get(deal.companyId);
	const owner = users.get(deal.ownerId);
	const overdue = isOverdue(deal, stageMap, now);
	const stale = isStale(deal, stageMap, now);
	const open = stage?.kind === "open";

	return (
		<article
			ref={nodeRef}
			{...dragListeners}
			inert={overlay || undefined}
			aria-hidden={overlay || undefined}
			className={clsx(
				"group/card relative rounded-lg border bg-surface p-3 shadow-card",
				"transition-[transform,box-shadow,border-color,opacity] duration-200 ease-[var(--ease-soft)]",
				overlay
					? "rotate-[2.5deg] cursor-grabbing border-brand-300 shadow-overlay dark:border-brand-500/50"
					: placeholder
						? "border-dashed border-line-strong opacity-45 shadow-none"
						: "border-line hover:-translate-y-0.5 hover:border-line-strong hover:shadow-pop active:translate-y-0 active:shadow-card",
				dragListeners && !placeholder && "cursor-grab touch-manipulation select-none [-webkit-touch-callout:none]",
				recentId === deal.id && !overlay && "animate-pop-in ring-2 ring-brand-500/40",
			)}
		>
			<div className="flex items-start gap-1.5">
				<div className="min-w-0 flex-1">
					<p className="truncate text-xs text-muted">{company?.name ?? "Unknown company"}</p>
					<h3 className="mt-0.5 line-clamp-2 text-sm font-medium leading-snug text-fg">
						<Link
							to={`/deals/${deal.id}`}
							draggable={false}
							className="rounded-sm outline-none after:absolute after:inset-0 after:rounded-lg after:content-[''] hover:text-accent focus-visible:after:ring-2 focus-visible:after:ring-ring"
						>
							{deal.name}
						</Link>
					</h3>
				</div>
				<div className="relative z-10 -mr-1.5 -mt-1 flex shrink-0 items-center">
					{handle}
					<DealActionsMenu deal={deal} />
				</div>
			</div>

			<div className="mt-2.5 flex items-center justify-between gap-2">
				<Money value={deal.value} className="truncate text-sm font-semibold text-fg" />
				<UserAvatar user={owner} size="xs" />
			</div>

			{showStage && stage ? (
				<div className="mt-2">
					<StageBadge stage={stage} />
				</div>
			) : null}

			<div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-line pt-2.5 text-xs">
				<NextStep deal={deal} />
				{open ? (
					<span
						className={clsx("ml-auto inline-flex items-center gap-1 whitespace-nowrap tabular-nums", overdue ? "font-medium text-danger" : "text-muted")}
						title={overdue ? "Expected close date has passed" : "Expected close date"}
					>
						{overdue ? <CalendarX className="size-3.5" aria-hidden /> : <CalendarDays className="size-3.5" aria-hidden />}
						<span className="sr-only">Close date </span>
						{formatDateShort(deal.closeDate)}
						{overdue ? <span className="sr-only">, overdue</span> : null}
					</span>
				) : null}
				{stale ? <StaleBadge days={daysSinceActivity(deal, now)} /> : null}
			</div>
		</article>
	);
}
