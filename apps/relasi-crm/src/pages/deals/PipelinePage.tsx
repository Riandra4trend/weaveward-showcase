import { Columns3, Inbox, List, Plus, SearchX } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useSearchParams } from "react-router";
import { useCreate } from "../../components/create/CreateProvider";
import { useActivities, useCompanyMap, useDeals, useReps, useStages, useTeams, useUserMap } from "../../db/hooks";
import { formatNumber, pluralize } from "../../lib/format";
import { stageMapOf, weightedValue } from "../../lib/metrics";
import { useSession } from "../../state/session";
import { Button } from "../../ui/Button";
import { EmptyState, Money, PageHeader, Skeleton, StageDot, Tabs } from "../../ui/display";
import { Segmented } from "../../ui/forms";
import { BoardSkeleton, PipelineBoard } from "./pipeline-board";
import { DealCard } from "./pipeline-card";
import { PipelineContext, type PipelineContextValue } from "./pipeline-context";
import { useStageMover } from "./pipeline-dialogs";
import { PipelineFilterBar } from "./pipeline-filters";
import { ListSkeleton, PipelineList } from "./pipeline-list";
import {
	activeFilterCount,
	buildColumns,
	CLOSED_WINDOW_DAYS,
	columnSummary,
	DEFAULT_FILTERS,
	filterDeals,
	nextActivityByDeal,
	readView,
	saveView,
	useIsWide,
	type PipelineFilters,
	type PipelineView,
	type StageColumn,
} from "./pipeline-model";

/** Space left under the toolbar so the board and table fill the screen and scroll inside. */
function useFillHeight(reserve: number) {
	const ref = useRef<HTMLDivElement>(null);
	const [height, setHeight] = useState<number>();
	useLayoutEffect(() => {
		const el = ref.current;
		if (!el) return;
		const update = () => {
			const top = el.getBoundingClientRect().bottom + window.scrollY;
			setHeight(Math.max(420, Math.floor(window.innerHeight - top - reserve)));
		};
		update();
		const observer = new ResizeObserver(update);
		observer.observe(el);
		window.addEventListener("resize", update);
		return () => {
			observer.disconnect();
			window.removeEventListener("resize", update);
		};
	}, [reserve]);
	return { ref, height };
}

export function PipelinePage() {
	const { isRep } = useSession();
	const create = useCreate();
	const wide = useIsWide();
	const [searchParams, setSearchParams] = useSearchParams();
	const stageParam = searchParams.get("stage");

	const deals = useDeals();
	const stages = useStages();
	const companies = useCompanyMap();
	const users = useUserMap();
	const reps = useReps();
	const teams = useTeams();
	const activities = useActivities();

	const [view, setViewState] = useState<PipelineView>(readView);
	const [filters, setFilters] = useState<PipelineFilters>(DEFAULT_FILTERS);
	const setView = (next: PipelineView) => {
		saveView(next);
		setViewState(next);
	};
	const patchFilters = useCallback((patch: Partial<PipelineFilters>) => setFilters((f) => ({ ...f, ...patch })), []);

	const stageMap = useMemo(() => (stages ? stageMapOf(stages) : undefined), [stages]);
	const mover = useStageMover(deals, stageMap);
	const now = useMemo(() => Date.now(), [deals]);

	// Deals with optimistic stage moves applied, so a dropped card never flashes back.
	const effective = useMemo(() => {
		if (!deals || !stageMap) return undefined;
		return deals.map((deal) => {
			const pendingStage = mover.pending[deal.id];
			if (!pendingStage) return deal;
			const closing = stageMap.get(pendingStage)?.kind !== "open";
			return { ...deal, stageId: pendingStage, closedAt: closing ? now : null, closeDate: closing ? now : deal.closeDate };
		});
	}, [deals, stageMap, mover.pending, now]);

	const visible = useMemo(() => {
		if (!effective || !stageMap || !companies || !users) return undefined;
		return filterDeals(effective, filters, { stages: stageMap, companies, users, now });
	}, [effective, filters, stageMap, companies, users, now]);

	const columns = useMemo(() => (stages && visible ? buildColumns(stages, visible) : undefined), [stages, visible]);

	const nextActivity = useMemo(() => nextActivityByDeal(activities ?? []), [activities]);
	const context = useMemo<PipelineContextValue | undefined>(() => {
		if (!stages || !stageMap || !companies || !users) return undefined;
		return { stages, stageMap, companies, users, nextActivity, now, requestMove: mover.requestMove, recentId: mover.recentId };
	}, [stages, stageMap, companies, users, nextActivity, now, mover.requestMove, mover.recentId]);

	const totals = useMemo(() => {
		if (!visible || !stageMap) return undefined;
		const open = visible.filter((d) => stageMap.get(d.stageId)?.kind === "open");
		return {
			count: open.length,
			value: open.reduce((sum, d) => sum + d.value, 0),
			weighted: open.reduce((sum, d) => sum + weightedValue(d, stageMap), 0),
		};
	}, [visible, stageMap]);

	const board = useFillHeight(view === "board" ? 88 : 64);
	const filtered = activeFilterCount(filters) > 0;

	const header = (
		<PageHeader
			title="Pipeline"
			description={
				totals ? (
					<span className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
						<span>
							<Money value={totals.value} compact className="font-semibold text-fg" /> open
						</span>
						<span>
							<Money value={totals.weighted} compact className="font-semibold text-fg" /> weighted
						</span>
						<span>
							<span className="font-semibold tabular-nums text-fg">{formatNumber(totals.count)}</span> {totals.count === 1 ? "open deal" : "open deals"}
							{filtered ? " matching filters" : ""}
						</span>
					</span>
				) : (
					<span className="skeleton mt-1 inline-block h-4 w-72 max-w-full rounded-md align-middle" aria-hidden />
				)
			}
			actions={
				<>
					<Segmented
						label="Pipeline view"
						value={view}
						onChange={setView}
						options={[
							{ value: "board", label: wide ? "Board" : "Stages", icon: <Columns3 aria-hidden /> },
							{ value: "list", label: "List", icon: <List aria-hidden /> },
						]}
					/>
					<Button variant="primary" icon={<Plus aria-hidden />} onClick={() => create("deal", stageParam && stageMap?.get(stageParam)?.kind === "open" ? { stageId: stageParam } : {})}>
						New deal
					</Button>
				</>
			}
		/>
	);

	const resultLabel = visible ? `${pluralize(visible.length, "deal")} shown${filters.showClosed ? ", including all closed" : ""}` : "Loading deals";

	let body: ReactNode;
	if (!context || !columns || !visible || !effective) {
		if (view === "list") body = <ListSkeleton />;
		else body = wide ? <BoardSkeleton height={board.height} /> : <PhoneSkeleton />;
	} else if (effective.length === 0) {
		body = (
			<EmptyState
				className="rounded-xl border border-dashed border-line-strong bg-surface"
				icon={<Inbox aria-hidden />}
				title={isRep ? "You have no deals yet" : "No deals in the pipeline"}
				description="Create a deal or convert a qualified lead to start tracking it through the stages."
				action={
					<Button variant="primary" icon={<Plus aria-hidden />} onClick={() => create("deal")}>
						New deal
					</Button>
				}
			/>
		);
	} else if (visible.length === 0) {
		body = (
			<EmptyState
				className="rounded-xl border border-dashed border-line-strong bg-surface"
				icon={<SearchX aria-hidden />}
				title={filtered ? "No deals match these filters" : "No recent deals to show"}
				description={
					filters.showClosed
						? "Try a wider close date or value range, or search for a different company."
						: `Won and Lost only show deals closed in the last ${CLOSED_WINDOW_DAYS} days. Show all closed deals or loosen the filters.`
				}
				action={
					<div className="flex flex-wrap justify-center gap-2">
						{filtered ? <Button onClick={() => setFilters({ ...DEFAULT_FILTERS, showClosed: filters.showClosed })}>Clear filters</Button> : null}
						{filters.showClosed ? null : (
							<Button variant={filtered ? "ghost" : "secondary"} onClick={() => patchFilters({ showClosed: true })}>
								Show all closed deals
							</Button>
						)}
					</div>
				}
			/>
		);
	} else if (view === "list") {
		body = <PipelineList deals={visible} height={board.height} />;
	} else if (wide) {
		body = <PipelineBoard columns={columns} deals={visible} height={board.height} focusStageId={stageParam} />;
	} else {
		body = (
			<PhoneStages
				columns={columns}
				stageId={stageParam && stageMap?.has(stageParam) ? stageParam : (columns.find((c) => c.stage.kind === "open" && c.deals.length)?.stage.id ?? columns[0]?.stage.id ?? "")}
				onStage={(id) =>
					setSearchParams(
						(params) => {
							const next = new URLSearchParams(params);
							next.set("stage", id);
							return next;
						},
						{ replace: true },
					)
				}
			/>
		);
	}

	return (
		<div className="flex min-w-0 flex-col gap-5">
			<div ref={board.ref} className="flex min-w-0 flex-col gap-4">
				{header}
				<PipelineFilterBar filters={filters} onChange={patchFilters} reps={reps ?? []} teams={teams ?? []} showPeople={!isRep} resultLabel={resultLabel} />
			</div>
			{context ? <PipelineContext.Provider value={context}>{body}{mover.dialogs}</PipelineContext.Provider> : body}
		</div>
	);
}

function PhoneStages({ columns, stageId, onStage }: { columns: StageColumn[]; stageId: string; onStage: (id: string) => void }) {
	const column = columns.find((c) => c.stage.id === stageId) ?? columns[0];
	const selectedId = column?.stage.id;
	// Keep the selected stage tab visible, for example Negotiation opened from the dashboard.
	useEffect(() => {
		if (!selectedId) return;
		const tab = document.getElementById(`pipeline-stage-tab-${selectedId}`);
		const list = tab?.parentElement;
		if (!tab || !list) return;
		const tabRect = tab.getBoundingClientRect();
		const listRect = list.getBoundingClientRect();
		list.scrollTo({ left: list.scrollLeft + tabRect.left - listRect.left - (list.clientWidth - tabRect.width) / 2, behavior: "smooth" });
	}, [selectedId]);
	if (!column) return null;
	return (
		<div className="-mt-1 min-w-0">
			<Tabs
				idBase="pipeline-stage"
				label="Pipeline stages"
				value={column.stage.id}
				onChange={onStage}
				items={columns.map((c) => ({
					value: c.stage.id,
					label: (
						<>
							<StageDot stage={c.stage} />
							{c.stage.name}
						</>
					),
					count: c.deals.length,
				}))}
				className="-mx-4 px-4"
			/>
			<section id={`pipeline-stage-panel-${column.stage.id}`} role="tabpanel" aria-labelledby={`pipeline-stage-tab-${column.stage.id}`} className="pt-3">
				<p className="mb-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 text-xs text-muted">
					<span>
						<span className="font-semibold text-fg">{columnSummary(column)}</span>
						{column.stage.kind === "open" ? (
							<>
								, <Money value={column.weighted} compact /> weighted at {column.stage.probability}%
							</>
						) : null}
					</span>
					{column.stage.kind !== "open" ? <span className="text-subtle">Closed in the last {CLOSED_WINDOW_DAYS} days</span> : null}
				</p>
				{column.deals.length ? (
					<ul className="flex flex-col gap-2.5">
						{column.deals.map((deal) => (
							<li key={deal.id}>
								<DealCard deal={deal} />
							</li>
						))}
					</ul>
				) : (
					<EmptyState
						className="rounded-xl border border-dashed border-line-strong"
						icon={<Inbox aria-hidden />}
						title={`No deals in ${column.stage.name}`}
						description="Use the menu on any deal card to move it into this stage."
					/>
				)}
			</section>
		</div>
	);
}

function PhoneSkeleton() {
	return (
		<div role="status" aria-label="Loading pipeline" className="space-y-3">
			<div className="flex gap-2">
				{Array.from({ length: 4 }, (_, i) => (
					<Skeleton key={i} className="h-9 w-24 rounded-md" />
				))}
			</div>
			{Array.from({ length: 4 }, (_, i) => (
				<Skeleton key={i} className="h-32 rounded-lg" />
			))}
		</div>
	);
}
