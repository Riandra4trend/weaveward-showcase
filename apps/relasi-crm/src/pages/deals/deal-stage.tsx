import clsx from "clsx";
import { ArrowRight, Check, ChevronLeft, ChevronRight, Trophy } from "lucide-react";
import { useState, type FormEvent } from "react";
import { LOST_REASONS } from "../../db/catalog";
import type { Deal, Stage } from "../../db/types";
import { daysBetween } from "../../lib/dates";
import { formatDateShort, pluralize } from "../../lib/format";
import { STAGE_TONES } from "../../lib/tones";
import { Button } from "../../ui/Button";
import { Dialog } from "../../ui/Dialog";
import { StageBadge } from "../../ui/display";
import { Field, Textarea } from "../../ui/forms";

export interface StageProgressProps {
	deal: Deal;
	/** Every stage, sorted by order. */
	stages: Stage[];
	onMove: (stageId: string) => void;
	onWon: () => void;
	compact?: boolean;
}

type StepState = "done" | "current" | "todo";

/** The open stages plus Won, and where the deal sits on that path. */
function progressOf(deal: Deal, stages: Stage[]) {
	const steps = [...stages.filter((s) => s.kind === "open"), ...stages.filter((s) => s.kind === "won").slice(0, 1)];
	const current = stages.find((s) => s.id === deal.stageId);
	const currentIndex = steps.findIndex((s) => s.id === deal.stageId);
	let reached = currentIndex;
	if (current?.kind === "lost") {
		const lastOpen = [...deal.stageHistory].reverse().find((e) => steps.some((s) => s.id === e.stageId && s.kind === "open"));
		reached = lastOpen ? steps.findIndex((s) => s.id === lastOpen.stageId) : -1;
	}
	const stateOf = (index: number): StepState => {
		if (current?.kind === "lost") return index <= reached ? "done" : "todo";
		return index < currentIndex ? "done" : index === currentIndex ? "current" : "todo";
	};
	const fillTone = current && current.kind !== "lost" ? current.tone : "slate";
	const days = Math.max(0, daysBetween(deal.stageChangedAt, Date.now()));
	const next = current?.kind === "open" ? steps[currentIndex + 1] : undefined;
	const prev = current?.kind === "open" && currentIndex > 0 ? steps[currentIndex - 1] : undefined;
	return { steps, current, currentIndex, stateOf, fillTone, days, next, prev };
}

/** Segmented stepper; every step is a button that moves the deal there. */
export function StageProgress({ deal, stages, onMove, onWon, compact }: StageProgressProps) {
	const { steps, current, currentIndex, stateOf, fillTone, days, next, prev } = progressOf(deal, stages);
	const select = (step: Stage) => (step.kind === "won" ? onWon() : onMove(step.id));
	const fill = STAGE_TONES[fillTone].dot;
	const closed = current?.kind !== "open";

	const summary = current ? (
		<p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
			<StageBadge stage={current} />
			<span>
				<span className="font-semibold tabular-nums text-fg">{current.probability}%</span> probability
			</span>
			<span aria-hidden className="hidden text-line-strong sm:inline">
				|
			</span>
			<span className={clsx(!closed && days > 21 && "font-medium text-warning")}>
				{closed ? `Closed ${formatDateShort(deal.closedAt ?? deal.stageChangedAt)}` : `${pluralize(days, "day")} in stage`}
			</span>
		</p>
	) : null;

	if (compact) {
		return (
			<section aria-labelledby="deal-stage-title" className="rounded-xl border border-line bg-surface p-4 shadow-card">
				<div className="flex items-start justify-between gap-3">
					<div className="min-w-0">
						<h2 id="deal-stage-title" className="text-xs font-medium text-subtle">
							{currentIndex >= 0 ? `Stage ${currentIndex + 1} of ${steps.length}` : "Closed as lost"}
						</h2>
						<div className="mt-1.5">{summary}</div>
					</div>
				</div>
				<div className="mt-3 flex gap-1" aria-hidden>
					{steps.map((step, i) => (
						<span key={step.id} className={clsx("h-1.5 flex-1 rounded-full transition-colors duration-300", stateOf(i) === "todo" ? "bg-sunken ring-1 ring-inset ring-line" : fill)} />
					))}
				</div>
				{!closed ? (
					<div className="mt-3 flex gap-2">
						<Button size="sm" variant="secondary" icon={<ChevronLeft aria-hidden />} disabled={!prev} onClick={() => prev && onMove(prev.id)} className="min-w-0 flex-1">
							<span className="truncate">{prev ? prev.name : "First stage"}</span>
						</Button>
						{next ? (
							<Button size="sm" variant={next.kind === "won" ? "success" : "primary"} onClick={() => select(next)} className="min-w-0 flex-1">
								<span className="truncate">{next.kind === "won" ? "Mark won" : next.name}</span>
								{next.kind === "won" ? <Trophy aria-hidden /> : <ChevronRight aria-hidden />}
							</Button>
						) : null}
					</div>
				) : null}
			</section>
		);
	}

	return (
		<section aria-labelledby="deal-stage-title" className="rounded-xl border border-line bg-surface p-4 shadow-card md:p-5">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<div className="min-w-0">
					<h2 id="deal-stage-title" className="sr-only">
						Stage progress
					</h2>
					{summary}
				</div>
				{next ? (
					<Button size="sm" variant={next.kind === "won" ? "success" : "secondary"} onClick={() => select(next)} icon={next.kind === "won" ? <Trophy aria-hidden /> : undefined}>
						{next.kind === "won" ? "Mark won" : `Move to ${next.name}`}
						{next.kind === "won" ? null : <ArrowRight aria-hidden />}
					</Button>
				) : null}
			</div>
			<ol className="mt-4 grid gap-1.5" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
				{steps.map((step, i) => {
					const state = stateOf(i);
					const stateText = state === "done" ? "completed" : state === "current" ? "current stage" : "not reached";
					return (
						<li key={step.id} className="min-w-0">
							<button
								type="button"
								aria-current={state === "current" ? "step" : undefined}
								aria-label={`${step.name}, ${step.probability}%, ${stateText}${state === "current" ? "" : step.kind === "won" ? ". Mark the deal won" : `. Move the deal to ${step.name}`}`}
								disabled={state === "current"}
								onClick={() => select(step)}
								className="group block w-full rounded-lg p-1 text-left transition-colors duration-150 hover:bg-hover disabled:cursor-default disabled:hover:bg-transparent active:bg-sunken"
							>
								<span
									className={clsx(
										"block h-2 rounded-full transition-colors duration-300",
										state === "todo" ? "bg-sunken ring-1 ring-inset ring-line group-hover:bg-line" : fill,
										state === "current" && "ring-2 ring-offset-2 ring-offset-surface ring-current",
										state === "current" && STAGE_TONES[fillTone].text,
									)}
								/>
								<span className={clsx("mt-2.5 flex min-w-0 items-center gap-1.5 text-xs", state === "current" ? "font-semibold text-fg" : state === "done" ? "font-medium text-muted" : "font-medium text-subtle group-hover:text-fg")}>
									{state === "done" ? (
										<Check className="size-3.5 shrink-0 text-success" strokeWidth={2.5} aria-hidden />
									) : step.kind === "won" ? (
										<Trophy className="size-3.5 shrink-0" aria-hidden />
									) : (
										<span className={clsx("size-2 shrink-0 rounded-full", state === "current" ? fill : "border border-line-strong")} aria-hidden />
									)}
									<span className="truncate">{step.name}</span>
								</span>
								<span className="mt-0.5 block pl-5 text-2xs tabular-nums text-subtle">{step.probability}%</span>
							</button>
						</li>
					);
				})}
			</ol>
		</section>
	);
}

/** Lost needs a reason so the win/loss report stays useful. */
export function LostDialog({ open, onClose, onConfirm, dealName }: { open: boolean; onClose: () => void; onConfirm: (reason: string, note: string) => Promise<void>; dealName: string }) {
	const [reason, setReason] = useState("");
	const [note, setNote] = useState("");
	const [error, setError] = useState<string | null>(null);
	const [saving, setSaving] = useState(false);

	const close = () => {
		setReason("");
		setNote("");
		setError(null);
		onClose();
	};

	const submit = async (event: FormEvent) => {
		event.preventDefault();
		if (!reason) {
			setError("Pick the main reason the deal was lost.");
			return;
		}
		setSaving(true);
		await onConfirm(reason, note.trim());
		setSaving(false);
		close();
	};

	return (
		<Dialog
			open={open}
			onClose={close}
			title="Mark deal as lost"
			description={`${dealName} moves out of the open pipeline. The reason feeds the win and loss report.`}
			footer={
				<>
					<Button variant="ghost" onClick={close}>
						Cancel
					</Button>
					<Button type="submit" form="deal-lost-form" variant="danger" disabled={saving}>
						Mark as lost
					</Button>
				</>
			}
		>
			<form id="deal-lost-form" onSubmit={submit} noValidate className="space-y-4">
				<fieldset aria-describedby={error ? "deal-lost-error" : undefined}>
					<legend className="mb-2 text-xs font-medium text-muted">Reason (required)</legend>
					<div className="grid gap-2 sm:grid-cols-2">
						{LOST_REASONS.map((r) => (
							<label
								key={r}
								className={clsx(
									"flex min-h-10 cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-sm transition-colors duration-150 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring pointer-coarse:min-h-11",
									reason === r ? "border-rose-400 bg-danger-soft text-fg dark:border-rose-500/60" : "border-line bg-surface text-muted hover:border-line-strong hover:text-fg",
								)}
							>
								<input
									type="radio"
									name="lost-reason"
									value={r}
									checked={reason === r}
									onChange={() => {
										setReason(r);
										setError(null);
									}}
									className="size-4 shrink-0 accent-rose-600 focus:outline-none"
								/>
								{r}
							</label>
						))}
					</div>
					{error ? (
						<p id="deal-lost-error" className="mt-2 text-xs font-medium text-danger">
							{error}
						</p>
					) : null}
				</fieldset>
				<Field label="Note" optional hint="What would have changed the outcome? Visible on the deal and in reports.">
					{(props) => <Textarea {...props} value={note} onChange={(e) => setNote(e.target.value)} rows={3} maxLength={400} placeholder="Went with a competitor offering on-premise hosting" />}
				</Field>
			</form>
		</Dialog>
	);
}
