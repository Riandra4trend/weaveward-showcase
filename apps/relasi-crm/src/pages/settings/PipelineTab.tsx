import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors, type Announcements, type DragEndEvent, type UniqueIdentifier } from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import clsx from "clsx";
import { ArrowDown, ArrowUp, GripVertical, Lock, TriangleExclamationPoint } from "lucide-react";
import { useMemo, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { updateStage, reorderStages } from "../../db/actions";
import { useAllDeals, useStages } from "../../db/hooks";
import type { Stage, StageKind, StageTone } from "../../db/types";
import { STAGE_TONES, STAGE_TONE_KEYS } from "../../lib/tones";
import { useSession } from "../../state/session";
import { useToast } from "../../state/toast";
import { IconButton } from "../../ui/Button";
import { Card, CardHeader, Money, Skeleton } from "../../ui/display";
import { Input } from "../../ui/forms";
import { ReadOnlyNote, SaveBar } from "./parts";

interface DraftStage {
	id: string;
	name: string;
	/** Kept as typed so the field can show a validation message. */
	probability: string;
	tone: StageTone;
	kind: StageKind;
}

interface RowErrors {
	name?: string;
	probability?: string;
}

const NAME_MAX = 24;
const TONE_NAMES: Record<StageTone, string> = { slate: "Slate", sky: "Sky", violet: "Violet", amber: "Amber", orange: "Orange", emerald: "Emerald", rose: "Rose" };

function toDraft(stage: Stage): DraftStage {
	return { id: stage.id, name: stage.name, probability: String(stage.probability), tone: stage.tone, kind: stage.kind };
}

function validate(rows: DraftStage[]): Map<string, RowErrors> {
	const errors = new Map<string, RowErrors>();
	for (const row of rows) {
		const e: RowErrors = {};
		const name = row.name.trim();
		if (!name) e.name = "Enter a stage name.";
		else if (name.length > NAME_MAX) e.name = `Keep it to ${NAME_MAX} characters or fewer.`;
		else if (rows.some((other) => other.id !== row.id && other.name.trim().toLowerCase() === name.toLowerCase())) e.name = "Another stage already uses this name.";
		if (row.kind === "open") {
			const value = Number(row.probability);
			if (row.probability.trim() === "" || !Number.isInteger(value) || value < 0 || value > 100) e.probability = "Use a whole number from 0 to 100.";
		}
		if (e.name || e.probability) errors.set(row.id, e);
	}
	return errors;
}

function TonePicker({ value, onChange, label, disabled }: { value: StageTone; onChange: (tone: StageTone) => void; label: string; disabled: boolean }) {
	const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
		const delta = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 0;
		if (!delta) return;
		event.preventDefault();
		const index = (STAGE_TONE_KEYS.indexOf(value) + delta + STAGE_TONE_KEYS.length) % STAGE_TONE_KEYS.length;
		const next = STAGE_TONE_KEYS[index];
		if (!next) return;
		onChange(next);
		event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="radio"]')[index]?.focus();
	};
	return (
		<div role="radiogroup" aria-label={label} onKeyDown={onKeyDown} className="flex items-center">
			{STAGE_TONE_KEYS.map((tone) => {
				const checked = tone === value;
				return (
					<button
						key={tone}
						type="button"
						role="radio"
						aria-checked={checked}
						aria-label={TONE_NAMES[tone]}
						title={TONE_NAMES[tone]}
						tabIndex={checked ? 0 : -1}
						disabled={disabled}
						onClick={() => onChange(tone)}
						className="grid size-7 place-items-center rounded-full transition-transform duration-150 hover:scale-110 active:scale-95 disabled:hover:scale-100 pointer-coarse:size-8"
					>
						<span className={clsx("size-4 rounded-full ring-offset-2 ring-offset-surface transition-shadow", STAGE_TONES[tone].dot, checked && "ring-2 ring-fg/70")} />
					</button>
				);
			})}
		</div>
	);
}

interface RowProps {
	row: DraftStage;
	index: number;
	openCount: number;
	errors: RowErrors | undefined;
	editable: boolean;
	onChange: (patch: Partial<DraftStage>) => void;
	onMove: (delta: 1 | -1) => void;
	handle: ReactNode;
	dealInfo: { count: number; value: number } | undefined;
}

function StageRowBody({ row, index, openCount, errors, editable, onChange, onMove, handle, dealInfo }: RowProps) {
	const closed = row.kind !== "open";
	const label = row.name.trim() || `Stage ${index + 1}`;
	const nameError = `${row.id}-name-error`;
	const probError = `${row.id}-prob-error`;
	return (
		<div className="flex flex-wrap items-start gap-x-3 gap-y-2 px-3 py-3 md:flex-nowrap md:items-center md:px-4">
			<div className="flex items-center gap-1 md:contents">
				{handle}
				<span className="w-5 shrink-0 text-center text-xs font-semibold tabular-nums text-subtle" aria-hidden>
					{index + 1}
				</span>
			</div>
			<div className="min-w-0 flex-1 basis-36 md:basis-0">
				<div className="relative">
					<span className={clsx("pointer-events-none absolute left-3 top-1/2 size-2.5 -translate-y-1/2 rounded-full", STAGE_TONES[row.tone].dot)} aria-hidden />
					<Input
						value={row.name}
						onChange={(event) => onChange({ name: event.target.value })}
						disabled={!editable}
						maxLength={NAME_MAX + 8}
						aria-label={`Name of stage ${index + 1}`}
						aria-invalid={errors?.name ? true : undefined}
						aria-describedby={errors?.name ? nameError : undefined}
						className="pl-8 font-medium"
					/>
				</div>
				{errors?.name ? (
					<p id={nameError} className="mt-1 text-xs font-medium text-danger">
						{errors.name}
					</p>
				) : (
					<p className="mt-1 text-xs text-subtle md:hidden">{dealInfo ? `${dealInfo.count} deals in this stage` : closed ? "Closes the deal" : "No deals yet"}</p>
				)}
			</div>
			<div className="order-last w-24 shrink-0 md:order-none md:w-28">
				<div className="relative">
					<Input
						type="number"
						inputMode="numeric"
						min={0}
						max={100}
						step={5}
						value={row.probability}
						onChange={(event) => onChange({ probability: event.target.value })}
						disabled={!editable || closed}
						aria-label={`Win probability for ${label}, percent`}
						aria-invalid={errors?.probability ? true : undefined}
						aria-describedby={errors?.probability ? probError : undefined}
						className="pr-12 tabular-nums"
					/>
					<span className="pointer-events-none absolute right-3 top-1/2 flex -translate-y-1/2 items-center gap-1 text-xs text-subtle">
						{closed ? <Lock className="size-3" aria-hidden /> : null}%
					</span>
				</div>
				{errors?.probability ? (
					<p id={probError} className="mt-1 text-xs font-medium text-danger">
						{errors.probability}
					</p>
				) : null}
			</div>
			<div className="order-last md:order-none">
				<TonePicker value={row.tone} onChange={(tone) => onChange({ tone })} label={`Colour for ${label}`} disabled={!editable} />
			</div>
			<div className="hidden w-24 shrink-0 text-right text-xs text-muted lg:block">
				{dealInfo ? (
					<>
						<span className="font-medium text-fg tabular-nums">{dealInfo.count}</span> deals
						<br />
						<Money value={dealInfo.value} compact className="text-subtle" />
					</>
				) : (
					<span className="text-subtle">No deals</span>
				)}
			</div>
			<div className="ml-auto flex shrink-0 items-center md:ml-0">
				{closed ? (
					<span className="inline-flex h-9 w-[4.5rem] items-center justify-center gap-1 text-xs text-subtle pointer-coarse:w-[5.5rem]">
						<Lock className="size-3.5" aria-hidden /> Fixed
					</span>
				) : (
					<>
						<IconButton label={`Move ${label} up`} size="sm" onClick={() => onMove(-1)} disabled={!editable || index === 0}>
							<ArrowUp aria-hidden />
						</IconButton>
						<IconButton label={`Move ${label} down`} size="sm" onClick={() => onMove(1)} disabled={!editable || index === openCount - 1}>
							<ArrowDown aria-hidden />
						</IconButton>
					</>
				)}
			</div>
		</div>
	);
}

function SortableStageRow(props: Omit<RowProps, "handle">) {
	const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: props.row.id, disabled: !props.editable });
	const style: CSSProperties = { transform: transform ? `translate3d(${Math.round(transform.x)}px, ${Math.round(transform.y)}px, 0)` : undefined, transition };
	const label = props.row.name.trim() || `stage ${props.index + 1}`;
	return (
		<li ref={setNodeRef} style={style} className={clsx("relative bg-surface", isDragging && "z-10 rounded-lg shadow-pop ring-1 ring-brand-500/40")}>
			<StageRowBody
				{...props}
				handle={
					<button
						ref={setActivatorNodeRef}
						type="button"
						{...attributes}
						{...listeners}
						aria-label={`Drag to reorder ${label}`}
						disabled={!props.editable}
						className={clsx(
							"grid size-8 shrink-0 touch-none place-items-center rounded-md text-subtle transition-colors hover:bg-hover hover:text-fg disabled:cursor-not-allowed disabled:opacity-40 pointer-coarse:size-11",
							isDragging ? "cursor-grabbing" : "cursor-grab",
						)}
					>
						<GripVertical className="size-4" aria-hidden />
					</button>
				}
			/>
		</li>
	);
}

export function PipelineTab() {
	const stages = useStages();
	const deals = useAllDeals();
	const { canEditPipeline } = useSession();
	const toast = useToast();
	const [draft, setDraft] = useState<DraftStage[] | null>(null);
	const [saving, setSaving] = useState(false);
	const [announcement, setAnnouncement] = useState("");
	const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));

	const base = useMemo(() => stages?.map(toDraft), [stages]);
	const dealInfo = useMemo(() => {
		const map = new Map<string, { count: number; value: number }>();
		for (const deal of deals ?? []) {
			const entry = map.get(deal.stageId) ?? { count: 0, value: 0 };
			entry.count += 1;
			entry.value += deal.value;
			map.set(deal.stageId, entry);
		}
		return map;
	}, [deals]);

	if (!base) {
		return (
			<div className="space-y-3" role="status" aria-label="Loading stages">
				<Skeleton className="h-20 rounded-xl" />
				<Skeleton className="h-96 rounded-xl" />
			</div>
		);
	}

	const rows = draft ?? base;
	const openRows = rows.filter((r) => r.kind === "open");
	const closedRows = rows.filter((r) => r.kind !== "open");
	const errors = validate(rows);
	const dirty = draft !== null && JSON.stringify(draft) !== JSON.stringify(base);
	const editable = canEditPipeline && !saving;

	const update = (id: string, patch: Partial<DraftStage>) => setDraft(rows.map((r) => (r.id === id ? { ...r, ...patch } : r)));
	const reorderOpen = (next: DraftStage[]) => setDraft([...next, ...closedRows]);
	const move = (index: number, delta: 1 | -1) => {
		const target = index + delta;
		if (target < 0 || target >= openRows.length) return;
		reorderOpen(arrayMove(openRows, index, target));
		const name = openRows[index]?.name.trim() || "Stage";
		setAnnouncement(`${name} moved ${delta < 0 ? "up" : "down"}, now stage ${target + 1} of ${openRows.length}. Save to apply.`);
	};
	const onDragEnd = ({ active, over }: DragEndEvent) => {
		if (!over || active.id === over.id) return;
		const from = openRows.findIndex((r) => r.id === active.id);
		const to = openRows.findIndex((r) => r.id === over.id);
		if (from < 0 || to < 0) return;
		reorderOpen(arrayMove(openRows, from, to));
	};

	const nameOf = (id: UniqueIdentifier) => rows.find((r) => r.id === id)?.name.trim() || "stage";
	const announcements: Announcements = {
		onDragStart: ({ active }) => `Picked up ${nameOf(active.id)}.`,
		onDragOver: ({ active, over }) => (over ? `${nameOf(active.id)} is over ${nameOf(over.id)}.` : `${nameOf(active.id)} is no longer over a stage.`),
		onDragEnd: ({ active, over }) => (over ? `${nameOf(active.id)} was dropped at the position of ${nameOf(over.id)}.` : `${nameOf(active.id)} was dropped.`),
		onDragCancel: ({ active }) => `Moving ${nameOf(active.id)} was cancelled.`,
	};

	const save = async () => {
		if (errors.size) return;
		setSaving(true);
		try {
			const original = new Map(base.map((b) => [b.id, b]));
			await Promise.all(
				rows.map((row) => {
					const before = original.get(row.id);
					const name = row.name.trim();
					const probability = row.kind === "open" ? Number(row.probability) : Number(before?.probability ?? row.probability);
					if (before && before.name === name && Number(before.probability) === probability && before.tone === row.tone) return Promise.resolve();
					return updateStage(row.id, { name, probability, tone: row.tone });
				}),
			);
			const orderChanged = openRows.map((r) => r.id).join() !== base.filter((b) => b.kind === "open").map((b) => b.id).join();
			if (orderChanged) await reorderStages(openRows.map((r) => r.id));
			setDraft(null);
			toast({ title: "Pipeline saved", description: "The deals board, forecasts and reports now use these stages.", tone: "success" });
		} catch {
			toast({ title: "Could not save the pipeline", description: "Nothing was lost. Please try again.", tone: "error" });
		} finally {
			setSaving(false);
		}
	};

	const probabilities = openRows.map((r) => Number(r.probability));
	const dip = openRows.findIndex((r, i) => i > 0 && !errors.get(r.id)?.probability && (probabilities[i] ?? 0) < (probabilities[i - 1] ?? 0));
	const dipRow = dip > 0 ? openRows[dip] : undefined;
	const dipPrev = dip > 0 ? openRows[dip - 1] : undefined;
	const rowProps = (row: DraftStage, index: number) => ({
		row,
		index,
		openCount: openRows.length,
		errors: errors.get(row.id),
		editable,
		onChange: (patch: Partial<DraftStage>) => update(row.id, patch),
		onMove: (delta: 1 | -1) => move(index, delta),
		dealInfo: dealInfo.get(row.id),
	});

	return (
		<div className="space-y-5">
			<p className="sr-only" aria-live="polite">
				{announcement}
			</p>
			{canEditPipeline ? null : (
				<ReadOnlyNote switchTo="manager">Sales reps can view the pipeline but not change it. Managers and admins edit stages, probabilities and colours.</ReadOnlyNote>
			)}

			<Card aria-labelledby="pipeline-preview-title">
				<CardHeader id="pipeline-preview-title" title="Live preview" description="How the deals board columns will look, with the deals sitting in each stage today." />
				<div className="overflow-x-auto px-4 pb-4 pt-3 scrollbar-thin md:px-5">
					<ol className="flex min-w-max gap-1.5 md:min-w-0">
						{rows.map((row) => {
							const info = dealInfo.get(row.id);
							const closed = row.kind !== "open";
							return (
								<li key={row.id} className={clsx("min-w-28 flex-1 rounded-lg border border-line border-t-[3px] bg-sunken/40 px-2.5 py-2", STAGE_TONES[row.tone].border, closed && "md:max-w-32")}>
									<p className={clsx("truncate text-xs font-semibold", STAGE_TONES[row.tone].text)}>{row.name.trim() || "Untitled"}</p>
									<p className="mt-0.5 flex items-baseline justify-between gap-2 text-2xs text-muted">
										<span className="tabular-nums">{errors.get(row.id)?.probability ? "?" : `${row.kind === "open" ? row.probability : row.kind === "won" ? 100 : 0}%`}</span>
										<span className="tabular-nums">{info?.count ?? 0} deals</span>
									</p>
								</li>
							);
						})}
					</ol>
				</div>
			</Card>

			<Card aria-labelledby="pipeline-stages-title">
				<CardHeader
					id="pipeline-stages-title"
					title="Pipeline stages"
					description="Drag the handle or use the arrows to reorder open stages. Won and Lost always close the pipeline."
				/>
				<div className="mt-3 hidden border-y border-line bg-sunken/40 px-4 py-2 text-2xs font-semibold uppercase tracking-wider text-subtle md:flex md:gap-3">
					<span className="w-16 shrink-0" />
					<span className="flex-1">Stage name</span>
					<span className="w-28 shrink-0">Win probability</span>
					<span className="w-[12.25rem] shrink-0">Colour</span>
					<span className="hidden w-24 shrink-0 text-right lg:block">Deals</span>
					<span className="w-[4.5rem] shrink-0 text-right">Order</span>
				</div>
				<DndContext
					sensors={sensors}
					collisionDetection={closestCenter}
					onDragEnd={onDragEnd}
					accessibility={{
						announcements,
						screenReaderInstructions: { draggable: "To reorder a stage, press Space or Enter to pick it up, use the up and down arrow keys to move it, then press Space or Enter to drop it, or Escape to cancel." },
					}}
				>
					<SortableContext items={openRows.map((r) => r.id)} strategy={verticalListSortingStrategy}>
						<ol aria-label="Open stages" className="mt-3 divide-y divide-line border-t border-line md:mt-0 md:border-t-0">
							{openRows.map((row, index) => (
								<SortableStageRow key={row.id} {...rowProps(row, index)} />
							))}
						</ol>
					</SortableContext>
				</DndContext>
				<div className="flex items-center gap-2 border-y border-line bg-sunken/40 px-4 py-1.5 text-2xs font-semibold uppercase tracking-wider text-subtle md:px-5">
					<Lock className="size-3" aria-hidden /> Closed stages
				</div>
				<ol aria-label="Closed stages" className="divide-y divide-line">
					{closedRows.map((row, i) => (
						<li key={row.id}>
							<StageRowBody
								{...rowProps(row, openRows.length + i)}
								handle={
									<span className="grid size-8 shrink-0 place-items-center text-subtle pointer-coarse:size-11" aria-hidden>
										<Lock className="size-3.5" />
									</span>
								}
							/>
						</li>
					))}
				</ol>
				{dipRow && dipPrev ? (
					<p className="flex items-start gap-2 border-t border-line px-4 py-3 text-xs text-warning md:px-5">
						<TriangleExclamationPoint className="mt-px size-4 shrink-0" aria-hidden />
						<span>
							Probabilities usually rise along the pipeline: {dipRow.name.trim() || "this stage"} ({dipRow.probability}%) is lower than {dipPrev.name.trim() || "the stage before"} ({dipPrev.probability}%). You can still save.
						</span>
					</p>
				) : null}
				<SaveBar
					dirty={dirty}
					saving={saving}
					errorCount={[...errors.values()].reduce((n, e) => n + (e.name ? 1 : 0) + (e.probability ? 1 : 0), 0)}
					hidden={!canEditPipeline}
					onDiscard={() => setDraft(null)}
					onSave={() => void save()}
				/>
			</Card>
		</div>
	);
}
