import {
	defaultDropAnimation,
	DndContext,
	DragOverlay,
	KeyboardSensor,
	PointerSensor,
	pointerWithin,
	rectIntersection,
	TouchSensor,
	useDraggable,
	useDroppable,
	useSensor,
	useSensors,
	type Announcements,
	type CollisionDetection,
	type DragEndEvent,
	type DragOverEvent,
	type DragStartEvent,
	type KeyboardCoordinateGetter,
	type UniqueIdentifier,
} from "@dnd-kit/core";
import clsx from "clsx";
import { GripVertical, Inbox, Keyboard } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import type { Deal } from "../../db/types";
import { STAGE_TONES } from "../../lib/tones";
import { Money, Skeleton, StageDot } from "../../ui/display";
import { DealCard } from "./pipeline-card";
import { usePipeline } from "./pipeline-context";
import { CLOSED_WINDOW_DAYS, type StageColumn } from "./pipeline-model";

/** Mouse and pen start a drag after 6 px; touch is left to the TouchSensor and its long press. */
class MousePointerSensor extends PointerSensor {
	static activators = [
		{
			eventName: "onPointerDown" as const,
			handler: ({ nativeEvent: event }: ReactPointerEvent) => event.isPrimary && event.button === 0 && event.pointerType !== "touch",
		},
	];
}

function stageIdOf(data: Record<string, unknown> | undefined): string | null {
	const value = data?.stageId;
	return typeof value === "string" ? value : null;
}

/**
 * Left and Right jump the dragged card to the centre of the previous or next column,
 * read from the measured droppable rects, so keyboard users move stage by stage.
 */
const columnCoordinates: KeyboardCoordinateGetter = (event, { context, currentCoordinates }) => {
	if (event.code !== "ArrowLeft" && event.code !== "ArrowRight") return undefined;
	event.preventDefault();
	const { active, over, droppableContainers, droppableRects, collisionRect } = context;
	if (!active) return undefined;
	const columns = droppableContainers
		.getEnabled()
		.flatMap((container) => {
			const rect = droppableRects.get(container.id);
			return rect ? [{ id: container.id, rect }] : [];
		})
		.sort((a, b) => a.rect.left - b.rect.left);
	const currentId = over?.id ?? stageIdOf(active.data.current);
	const index = columns.findIndex((column) => column.id === currentId);
	const target = columns[index + (event.code === "ArrowRight" ? 1 : -1)];
	if (index < 0 || !target) return undefined;
	const width = collisionRect?.width ?? target.rect.width;
	const height = collisionRect?.height ?? 0;
	return {
		x: target.rect.left + (target.rect.width - width) / 2,
		y: Math.max(target.rect.top + 8, Math.min(currentCoordinates.y, target.rect.bottom - height - 8)),
	};
};

/** Pointer position first (precise for mouse and touch), overlap for the keyboard. */
const collisionDetection: CollisionDetection = (args) => {
	const byPointer = pointerWithin(args);
	return byPointer.length ? byPointer : rectIntersection(args);
};

export interface BoardProps {
	columns: StageColumn[];
	deals: Deal[];
	height: number | undefined;
	/** Column to scroll to and highlight, from ?stage=. */
	focusStageId: string | null;
}

export function PipelineBoard({ columns, deals, height, focusStageId }: BoardProps) {
	const { stageMap, requestMove } = usePipeline();
	const [activeId, setActiveId] = useState<string | null>(null);
	const [overId, setOverId] = useState<string | null>(null);
	const [highlight, setHighlight] = useState<string | null>(focusStageId);
	const scrollRef = useRef<HTMLDivElement>(null);

	const sensors = useSensors(
		useSensor(MousePointerSensor, { activationConstraint: { distance: 6 } }),
		useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 6 } }),
		useSensor(KeyboardSensor, { coordinateGetter: columnCoordinates }),
	);

	const byId = useMemo(() => new Map(deals.map((d) => [d.id, d])), [deals]);
	const activeDeal = activeId ? byId.get(activeId) : undefined;

	// Bring the ?stage= column into view and pulse it once.
	useEffect(() => {
		if (!focusStageId) return;
		setHighlight(focusStageId);
		const container = scrollRef.current;
		const column = container?.querySelector<HTMLElement>(`[data-stage-column="${focusStageId}"]`);
		if (container && column) {
			const offset = column.getBoundingClientRect().left - container.getBoundingClientRect().left;
			const left = container.scrollLeft + offset - (container.clientWidth - column.offsetWidth) / 2;
			container.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
		}
		const timer = window.setTimeout(() => setHighlight(null), 2400);
		return () => window.clearTimeout(timer);
	}, [focusStageId]);

	const nameOf = (id: UniqueIdentifier | undefined) => (id === undefined ? "the deal" : (byId.get(String(id))?.name ?? "the deal"));
	const stageName = (id: UniqueIdentifier | null | undefined) => (id == null ? "" : (stageMap.get(String(id))?.name ?? ""));

	const announcements: Announcements = {
		onDragStart: ({ active }) =>
			`Picked up ${nameOf(active.id)} in ${stageName(stageIdOf(active.data.current))}. Use the left and right arrow keys to choose a stage, Space or Enter to drop, Escape to cancel.`,
		onDragOver: ({ active, over }) => (over ? `${nameOf(active.id)} is over ${stageName(over.id)}.` : `${nameOf(active.id)} is not over a stage.`),
		onDragEnd: ({ active, over }) => {
			const from = stageIdOf(active.data.current);
			if (!over || over.id === from) return `${nameOf(active.id)} was dropped back in ${stageName(from)}.`;
			const kind = stageMap.get(String(over.id))?.kind;
			if (kind === "lost") return `${nameOf(active.id)} was dropped on Lost. Choose a lost reason to confirm.`;
			if (kind === "won") return `${nameOf(active.id)} was dropped on Won. Confirm to close it as won.`;
			return `${nameOf(active.id)} was moved to ${stageName(over.id)}.`;
		},
		onDragCancel: ({ active }) => `Moving ${nameOf(active.id)} was cancelled. It stays in ${stageName(stageIdOf(active.data.current))}.`,
	};

	const onDragStart = ({ active }: DragStartEvent) => {
		setActiveId(String(active.id));
		setOverId(null);
	};
	const onDragOver = ({ over }: DragOverEvent) => setOverId(over ? String(over.id) : null);
	const onDragEnd = ({ active, over }: DragEndEvent) => {
		const deal = byId.get(String(active.id));
		setActiveId(null);
		setOverId(null);
		if (deal && over && String(over.id) !== deal.stageId) requestMove(deal, String(over.id));
	};
	const onDragCancel = () => {
		setActiveId(null);
		setOverId(null);
	};

	// Open-stage drops land instantly, so skip the fly-back; Won, Lost and cancelled drops animate home.
	const overStage = overId ? stageMap.get(overId) : undefined;
	const landsInstantly = activeDeal && overStage && overStage.id !== activeDeal.stageId && overStage.kind === "open";

	return (
		<DndContext
			sensors={sensors}
			collisionDetection={collisionDetection}
			onDragStart={onDragStart}
			onDragOver={onDragOver}
			onDragEnd={onDragEnd}
			onDragCancel={onDragCancel}
			accessibility={{
				announcements,
				screenReaderInstructions: {
					draggable:
						"To move a deal, press Space or Enter on its drag handle. Use the left and right arrow keys to choose a stage, then press Space or Enter to drop it, or Escape to cancel.",
				},
			}}
		>
			<div className="flex min-w-0 flex-col gap-2">
				<div
					ref={scrollRef}
					role="region"
					aria-label="Pipeline board"
					tabIndex={0}
					style={{ height }}
					className="relative -mx-4 min-h-[26rem] min-w-0 overflow-x-auto overflow-y-hidden px-4 pb-2 outline-none scrollbar-thin focus-visible:ring-2 focus-visible:ring-ring md:-mx-6 md:px-6 xl:-mx-8 xl:px-8"
				>
					<ol className="flex h-full w-max gap-3">
						{columns.map((column) => (
							<BoardColumn key={column.stage.id} column={column} isDragging={activeId !== null} highlighted={highlight === column.stage.id} activeStageId={activeDeal?.stageId ?? null} />
						))}
					</ol>
				</div>
				<p className="hidden items-center gap-1.5 text-xs text-subtle pointer-fine:flex">
					<Keyboard className="size-3.5 shrink-0" aria-hidden />
					Drag cards between stages. With a keyboard, focus a card's grip handle, press Space, then use the arrow keys.
				</p>
			</div>
			<DragOverlay dropAnimation={landsInstantly ? null : defaultDropAnimation} zIndex={60}>
				{activeDeal ? <DealCard deal={activeDeal} overlay /> : null}
			</DragOverlay>
		</DndContext>
	);
}

function BoardColumn({ column, isDragging, highlighted, activeStageId }: { column: StageColumn; isDragging: boolean; highlighted: boolean; activeStageId: string | null }) {
	const { stage, deals, total, weighted } = column;
	const { setNodeRef, isOver } = useDroppable({ id: stage.id, data: { kind: stage.kind } });
	const tone = STAGE_TONES[stage.tone];
	const target = isOver && activeStageId !== stage.id;
	const closed = stage.kind !== "open";
	const headingId = `pipeline-col-${stage.id}`;

	return (
		<li
			ref={setNodeRef}
			data-stage-column={stage.id}
			aria-labelledby={headingId}
			className={clsx(
				"flex h-full w-[17rem] shrink-0 flex-col rounded-xl border border-t-[3px] bg-sunken/70 transition-[background-color,box-shadow,border-color] duration-200 xl:w-[18rem] dark:bg-sunken/60",
				tone.border,
				target ? "border-x-brand-300 border-b-brand-300 bg-accent-soft shadow-[0_0_0_3px_rgb(99_102_241/0.18)] dark:border-x-brand-500/50 dark:border-b-brand-500/50" : "border-x-line border-b-line",
				highlighted && !target && "shadow-[0_0_0_3px_rgb(99_102_241/0.28)]",
			)}
		>
			<header className="shrink-0 px-3 pb-2.5 pt-3">
				<div className="flex items-center gap-2">
					<StageDot stage={stage} className="size-2.5" />
					<h2 id={headingId} className="min-w-0 flex-1 truncate text-sm font-semibold text-fg">
						{stage.name}
					</h2>
					<span className="rounded-full bg-surface px-2 py-0.5 text-2xs font-semibold tabular-nums text-muted ring-1 ring-inset ring-line">
						{deals.length}
						<span className="sr-only">{deals.length === 1 ? " deal" : " deals"}</span>
					</span>
				</div>
				<div className="mt-1.5 flex items-baseline justify-between gap-2 text-xs">
					<Money value={total} compact className="font-semibold text-fg" />
					{closed ? (
						<span className="text-subtle">Last {CLOSED_WINDOW_DAYS} days</span>
					) : (
						<span className="truncate text-subtle">
							<Money value={weighted} compact /> weighted
						</span>
					)}
				</div>
			</header>
			<div className="min-h-0 flex-1 overflow-y-auto px-2 pb-2 scrollbar-thin">
				{deals.length ? (
					<ul className="flex flex-col gap-2 p-1">
						{deals.map((deal) => (
							<li key={deal.id}>
								<DraggableCard deal={deal} />
							</li>
						))}
					</ul>
				) : (
					<div
						className={clsx(
							"m-1 flex h-28 flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed text-xs transition-colors duration-200",
							target ? "border-brand-400 text-accent" : isDragging ? "border-line-strong text-muted" : "border-line text-subtle",
						)}
					>
						<Inbox className="size-4" aria-hidden />
						Drop deals here
					</div>
				)}
			</div>
		</li>
	);
}

function DraggableCard({ deal }: { deal: Deal }) {
	const { setNodeRef, setActivatorNodeRef, listeners, attributes, isDragging } = useDraggable({ id: deal.id, data: { stageId: deal.stageId } });
	return (
		<DealCard
			deal={deal}
			nodeRef={setNodeRef}
			placeholder={isDragging}
			dragListeners={listeners}
			handle={
				<button
					ref={setActivatorNodeRef}
					{...attributes}
					type="button"
					aria-label={`Move ${deal.name} to another stage`}
					title="Drag to move, or press Space and use the arrow keys"
					className="grid size-8 place-items-center rounded-md text-subtle opacity-0 transition-[opacity,background-color,color] duration-150 hover:bg-hover hover:text-fg focus-visible:opacity-100 group-hover/card:opacity-100 pointer-coarse:hidden"
				>
					<GripVertical className="size-4" aria-hidden />
				</button>
			}
		/>
	);
}

export function BoardSkeleton({ height }: { height: number | undefined }) {
	return (
		<div role="status" aria-label="Loading pipeline" style={{ height }} className="-mx-4 flex min-h-[26rem] gap-3 overflow-hidden px-4 md:-mx-6 md:px-6 xl:-mx-8 xl:px-8">
			{[4, 3, 3, 2, 2, 2].map((cards, i) => (
				<div key={i} className="flex w-[17rem] shrink-0 flex-col gap-2 rounded-xl border border-line bg-sunken/70 p-3 xl:w-[18rem]">
					<Skeleton className="h-4 w-24" />
					<Skeleton className="mb-2 h-3 w-32" />
					{Array.from({ length: cards }, (_, j) => (
						<Skeleton key={j} className="h-28 rounded-lg" />
					))}
				</div>
			))}
		</div>
	);
}
