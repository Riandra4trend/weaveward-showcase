import clsx from "clsx";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router";
import type { Deal } from "../../db/types";
import { formatAgo, formatDate } from "../../lib/format";
import { isStale, weightedValue } from "../../lib/metrics";
import { Money, Skeleton, StageBadge, UserAvatar } from "../../ui/display";
import { Select } from "../../ui/forms";
import { DealCard, StaleBadge } from "./pipeline-card";
import { usePipeline, type PipelineContextValue } from "./pipeline-context";
import { DealActionsMenu } from "./pipeline-menu";
import { daysSinceActivity, isOverdue } from "./pipeline-model";

type SortKey = "name" | "company" | "stage" | "value" | "weighted" | "closeDate" | "owner" | "lastActivity" | "stale";
type SortDir = "asc" | "desc";

interface ColumnDef {
	key: SortKey;
	label: string;
	align?: "right";
	className?: string;
	/** First click sorts this way: big numbers and recent dates read best descending. */
	firstDir: SortDir;
}

const COLUMNS: ColumnDef[] = [
	{ key: "name", label: "Deal", firstDir: "asc", className: "min-w-[15rem]" },
	{ key: "company", label: "Company", firstDir: "asc", className: "min-w-[11rem]" },
	{ key: "stage", label: "Stage", firstDir: "asc" },
	{ key: "value", label: "Value", align: "right", firstDir: "desc" },
	{ key: "weighted", label: "Weighted", align: "right", firstDir: "desc" },
	{ key: "closeDate", label: "Close date", firstDir: "asc" },
	{ key: "owner", label: "Owner", firstDir: "asc" },
	{ key: "lastActivity", label: "Last activity", firstDir: "desc" },
	{ key: "stale", label: "Stale", firstDir: "desc" },
];

const SORT_OPTIONS: { value: `${SortKey}:${SortDir}`; label: string }[] = [
	{ value: "closeDate:asc", label: "Close date, soonest" },
	{ value: "value:desc", label: "Value, highest" },
	{ value: "weighted:desc", label: "Weighted, highest" },
	{ value: "stage:asc", label: "Stage" },
	{ value: "lastActivity:asc", label: "Last activity, oldest" },
	{ value: "name:asc", label: "Deal name, A to Z" },
];

function sortValue(deal: Deal, key: SortKey, ctx: PipelineContextValue): string | number {
	switch (key) {
		case "name":
			return deal.name.toLowerCase();
		case "company":
			return (ctx.companies.get(deal.companyId)?.name ?? "").toLowerCase();
		case "stage":
			return ctx.stageMap.get(deal.stageId)?.order ?? 99;
		case "value":
			return deal.value;
		case "weighted":
			return weightedValue(deal, ctx.stageMap);
		case "closeDate":
			return deal.closeDate;
		case "owner":
			return (ctx.users.get(deal.ownerId)?.name ?? "").toLowerCase();
		case "lastActivity":
			return deal.lastActivityAt ?? 0;
		case "stale":
			return isStale(deal, ctx.stageMap, ctx.now) ? daysSinceActivity(deal, ctx.now) : -1;
	}
}

export function PipelineList({ deals, height }: { deals: Deal[]; height: number | undefined }) {
	const ctx = usePipeline();
	const [sort, setSort] = useState<{ key: SortKey; dir: SortDir }>({ key: "closeDate", dir: "asc" });

	const sorted = useMemo(() => {
		const factor = sort.dir === "asc" ? 1 : -1;
		const keyed = deals.map((deal) => ({ deal, value: sortValue(deal, sort.key, ctx) }));
		keyed.sort((a, b) => (a.value < b.value ? -factor : a.value > b.value ? factor : a.deal.closeDate - b.deal.closeDate));
		return keyed.map((k) => k.deal);
	}, [deals, sort, ctx]);

	const toggle = (column: ColumnDef) =>
		setSort((current) => (current.key === column.key ? { key: column.key, dir: current.dir === "asc" ? "desc" : "asc" } : { key: column.key, dir: column.firstDir }));

	return (
		<>
			{/* Phones: cards with a sort picker. */}
			<div className="md:hidden">
				<div className="mb-3 flex items-center justify-between gap-3">
					<label htmlFor="pipeline-sort" className="text-xs font-medium text-muted">
						Sort by
					</label>
					<Select
						id="pipeline-sort"
						value={`${sort.key}:${sort.dir}`}
						onChange={(event) => {
							const [key, dir] = event.target.value.split(":") as [SortKey, SortDir];
							setSort({ key, dir });
						}}
						className="w-56"
					>
						{SORT_OPTIONS.some((o) => o.value === `${sort.key}:${sort.dir}`) ? null : <option value={`${sort.key}:${sort.dir}`}>Custom order</option>}
						{SORT_OPTIONS.map((o) => (
							<option key={o.value} value={o.value}>
								{o.label}
							</option>
						))}
					</Select>
				</div>
				<ul className="flex flex-col gap-2.5">
					{sorted.map((deal) => (
						<li key={deal.id}>
							<DealCard deal={deal} showStage />
						</li>
					))}
				</ul>
			</div>

			{/* Tablet and laptop: sortable table, header sticks inside its own scroll area. */}
			<div className="hidden min-w-0 overflow-hidden rounded-xl border border-line bg-surface shadow-card md:block">
				<div role="region" aria-label="Deals table" tabIndex={0} style={{ maxHeight: height }} className="min-h-[20rem] overflow-auto outline-none scrollbar-thin focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
					<table className="w-full min-w-[68rem] border-separate border-spacing-0 text-sm">
						<caption className="sr-only">Deals in the pipeline, sorted by {COLUMNS.find((c) => c.key === sort.key)?.label.toLowerCase()} {sort.dir === "asc" ? "ascending" : "descending"}</caption>
						<thead>
							<tr>
								{COLUMNS.map((column) => {
									const active = sort.key === column.key;
									const Icon = active ? (sort.dir === "asc" ? ArrowUp : ArrowDown) : ArrowUpDown;
									return (
										<th
											key={column.key}
											scope="col"
											aria-sort={active ? (sort.dir === "asc" ? "ascending" : "descending") : undefined}
											className={clsx("sticky top-0 z-10 border-b border-line bg-sunken px-3 py-0 text-left first:pl-4", column.align === "right" && "text-right", column.className)}
										>
											<button
												type="button"
												onClick={() => toggle(column)}
												className={clsx(
													"-mx-1.5 inline-flex h-10 items-center gap-1 whitespace-nowrap rounded-md px-1.5 text-xs font-medium transition-colors hover:text-fg",
													column.align === "right" && "flex-row-reverse",
													active ? "text-fg" : "text-muted",
												)}
											>
												{column.label}
												<Icon className={clsx("size-3.5", active ? "text-accent" : "opacity-50")} aria-hidden />
											</button>
										</th>
									);
								})}
								<th scope="col" className="sticky top-0 z-10 w-12 border-b border-line bg-sunken pr-3">
									<span className="sr-only">Actions</span>
								</th>
							</tr>
						</thead>
						<tbody>
							{sorted.map((deal) => (
								<DealRow key={deal.id} deal={deal} />
							))}
						</tbody>
					</table>
				</div>
			</div>
		</>
	);
}

function DealRow({ deal }: { deal: Deal }) {
	const { stageMap, companies, users, now, recentId } = usePipeline();
	const stage = stageMap.get(deal.stageId);
	const company = companies.get(deal.companyId);
	const owner = users.get(deal.ownerId);
	const overdue = isOverdue(deal, stageMap, now);
	const stale = isStale(deal, stageMap, now);
	const cell = "border-b border-line px-3 py-2.5 align-middle";
	return (
		<tr className={clsx("group transition-colors hover:bg-hover/60", recentId === deal.id && "bg-accent-soft")}>
			<td className={clsx(cell, "pl-4")}>
				<Link to={`/deals/${deal.id}`} className="line-clamp-1 rounded-sm font-medium text-fg hover:text-accent hover:underline">
					{deal.name}
				</Link>
			</td>
			<td className={clsx(cell, "text-muted")}>
				{company ? (
					<Link to={`/companies/${company.id}`} className="line-clamp-1 rounded-sm hover:text-fg hover:underline">
						{company.name}
					</Link>
				) : (
					"Unknown company"
				)}
			</td>
			<td className={cell}>{stage ? <StageBadge stage={stage} /> : null}</td>
			<td className={clsx(cell, "text-right font-medium text-fg")}>
				<Money value={deal.value} />
			</td>
			<td className={clsx(cell, "text-right text-muted")}>
				<Money value={weightedValue(deal, stageMap)} compact />
			</td>
			<td className={clsx(cell, "whitespace-nowrap tabular-nums", overdue ? "font-medium text-danger" : "text-muted")}>
				{formatDate(deal.closeDate)}
				{overdue ? <span className="ml-1.5 text-xs">Overdue</span> : null}
			</td>
			<td className={cell}>
				<span className="flex items-center gap-2 whitespace-nowrap text-muted">
					<UserAvatar user={owner} size="xs" />
					<span className="hidden xl:inline">{owner?.name ?? "Unassigned"}</span>
				</span>
			</td>
			<td className={clsx(cell, "whitespace-nowrap text-muted")}>{deal.lastActivityAt ? formatAgo(deal.lastActivityAt, now) : "None logged"}</td>
			<td className={cell}>{stale ? <StaleBadge days={daysSinceActivity(deal, now)} /> : <span className="text-xs text-subtle">{stage?.kind === "open" ? "Active" : "Closed"}</span>}</td>
			<td className={clsx(cell, "pr-3 text-right")}>
				<DealActionsMenu deal={deal} />
			</td>
		</tr>
	);
}

export function ListSkeleton() {
	return (
		<div role="status" aria-label="Loading deals" className="space-y-2">
			{Array.from({ length: 8 }, (_, i) => (
				<Skeleton key={i} className="h-14 rounded-lg md:h-11" />
			))}
		</div>
	);
}
