import clsx from "clsx";
import { ArrowUpRight, Check, CircleX, Trophy, Undo2 } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { LOST_REASONS, WIN_REASONS } from "../../db/catalog";
import { moveDealStage, updateDeal, type StageMoveOptions } from "../../db/actions";
import type { Deal } from "../../db/types";
import { quarterLabel } from "../../lib/dates";
import type { StageMap } from "../../lib/metrics";
import { useToast } from "../../state/toast";
import { Button, ButtonLink } from "../../ui/Button";
import { Dialog } from "../../ui/Dialog";
import { Badge, Money, UserAvatar } from "../../ui/display";
import { Field, Textarea } from "../../ui/forms";
import { usePipeline } from "./pipeline-context";

interface MoveTarget {
	deal: Deal;
	stageId: string;
}

interface WonTarget extends MoveTarget {
	done: boolean;
	reason: string | null;
}

export interface StageMover {
	/** Deal id to the stage it is moving to, shown before IndexedDB confirms. */
	pending: Record<string, string>;
	recentId: string | null;
	requestMove: (deal: Deal, stageId: string) => void;
	dialogs: ReactNode;
}

/**
 * Every stage change on the pipeline goes through here: drag and drop, the card menu and
 * the phone list. Open stages move at once with an Undo toast; Lost asks for a reason and
 * Won asks for an optional reason, then celebrates.
 */
export function useStageMover(deals: Deal[] | undefined, stageMap: StageMap | undefined): StageMover {
	const toast = useToast();
	const [pending, setPending] = useState<Record<string, string>>({});
	const [recentId, setRecentId] = useState<string | null>(null);
	const [lostTarget, setLostTarget] = useState<MoveTarget | null>(null);
	const [wonTarget, setWonTarget] = useState<WonTarget | null>(null);
	const flashTimer = useRef(0);
	const pendingRef = useRef(pending);

	// Drop optimistic overrides once IndexedDB reports the new stage (or the deal is gone).
	useEffect(() => {
		pendingRef.current = pending;
		if (!deals) return;
		const ids = Object.keys(pending);
		if (!ids.length) return;
		const actual = new Map(deals.map((d) => [d.id, d.stageId]));
		const settled = ids.filter((id) => !actual.has(id) || actual.get(id) === pending[id]);
		if (!settled.length) return;
		setPending((prev) => {
			const next = { ...prev };
			for (const id of settled) delete next[id];
			return next;
		});
	}, [deals, pending]);

	useEffect(() => () => window.clearTimeout(flashTimer.current), []);

	const flash = useCallback((id: string) => {
		setRecentId(id);
		window.clearTimeout(flashTimer.current);
		flashTimer.current = window.setTimeout(() => setRecentId(null), 1600);
	}, []);

	const commit = useCallback(
		async (deal: Deal, stageId: string, options: StageMoveOptions = {}): Promise<boolean> => {
			setPending((prev) => ({ ...prev, [deal.id]: stageId }));
			flash(deal.id);
			try {
				await moveDealStage(deal.id, stageId, options);
				return true;
			} catch {
				setPending((prev) => {
					const next = { ...prev };
					delete next[deal.id];
					return next;
				});
				toast({ tone: "error", title: "Could not move the deal", description: "The change was not saved. Please try again." });
				return false;
			}
		},
		[flash, toast],
	);

	/**
	 * Moves the deal back with moveDealStage, then restores the snapshot's close date, reasons
	 * and stage history so an undone move leaves no trace in reports or the deal timeline.
	 */
	const undo = useCallback(
		async (snapshot: Deal) => {
			const ok = await commit(snapshot, snapshot.stageId);
			if (!ok) return;
			await updateDeal(snapshot.id, {
				closeDate: snapshot.closeDate,
				closedAt: snapshot.closedAt,
				lostReason: snapshot.lostReason,
				lostNote: snapshot.lostNote,
				winReason: snapshot.winReason,
				stageHistory: snapshot.stageHistory,
				stageChangedAt: snapshot.stageChangedAt,
			});
			toast({ tone: "info", title: `Back in ${stageMap?.get(snapshot.stageId)?.name ?? "the previous stage"}`, description: snapshot.name });
		},
		[commit, stageMap, toast],
	);

	const requestMove = useCallback(
		(deal: Deal, stageId: string) => {
			const stage = stageMap?.get(stageId);
			// Ignore a second move while the first is still being written.
			if (!stage || deal.stageId === stageId || pendingRef.current[deal.id]) return;
			if (stage.kind === "lost") {
				setLostTarget({ deal, stageId });
				return;
			}
			if (stage.kind === "won") {
				setWonTarget({ deal, stageId, done: false, reason: null });
				return;
			}
			void commit(deal, stageId).then((ok) => {
				if (ok) toast({ title: `Moved to ${stage.name}`, description: deal.name, action: { label: "Undo", onClick: () => void undo(deal) } });
			});
		},
		[stageMap, commit, toast, undo],
	);

	const confirmLost = async (reason: string, note: string) => {
		if (!lostTarget) return;
		const { deal, stageId } = lostTarget;
		setLostTarget(null);
		const ok = await commit(deal, stageId, { lostReason: reason, lostNote: note.trim() || undefined });
		if (ok) toast({ title: "Marked as lost", description: `${deal.name}: ${reason}`, action: { label: "Undo", onClick: () => void undo(deal) } });
	};

	const confirmWon = async () => {
		if (!wonTarget || wonTarget.done) return;
		const target = wonTarget;
		const ok = await commit(target.deal, target.stageId, { winReason: target.reason ?? undefined });
		setWonTarget(ok ? { ...target, done: true } : null);
	};

	const dialogs = (
		<>
			<LostDialog target={lostTarget} onCancel={() => setLostTarget(null)} onConfirm={(reason, note) => void confirmLost(reason, note)} />
			<WonDialog
				target={wonTarget}
				onReason={(reason) => setWonTarget((t) => (t ? { ...t, reason } : t))}
				onClose={() => setWonTarget(null)}
				onConfirm={() => void confirmWon()}
				onUndo={() => {
					if (wonTarget) void undo(wonTarget.deal);
					setWonTarget(null);
				}}
			/>
		</>
	);

	return { pending, recentId, requestMove, dialogs };
}

/* Lost */

function DealSummary({ deal }: { deal: Deal }) {
	const { companies, users } = usePipeline();
	return (
		<div className="flex items-center gap-3 rounded-lg border border-line bg-sunken/60 px-3 py-2.5">
			<UserAvatar user={users.get(deal.ownerId)} size="sm" />
			<div className="min-w-0 flex-1">
				<p className="truncate text-sm font-medium text-fg">{deal.name}</p>
				<p className="truncate text-xs text-muted">{companies.get(deal.companyId)?.name ?? "Unknown company"}</p>
			</div>
			<Money value={deal.value} className="shrink-0 text-sm font-semibold text-fg" />
		</div>
	);
}

function LostDialog({ target, onCancel, onConfirm }: { target: MoveTarget | null; onCancel: () => void; onConfirm: (reason: string, note: string) => void }) {
	const formId = useId();
	return (
		<Dialog
			open={target !== null}
			onClose={onCancel}
			title="Mark deal as lost"
			description="The reason feeds the lost reasons report, so pick the one that fits best."
			footer={
				<>
					<Button onClick={onCancel}>Cancel</Button>
					<Button variant="danger" type="submit" form={formId} icon={<CircleX aria-hidden />}>
						Mark as lost
					</Button>
				</>
			}
		>
			{target ? <LostForm key={target.deal.id} formId={formId} deal={target.deal} onConfirm={onConfirm} /> : null}
		</Dialog>
	);
}

function LostForm({ formId, deal, onConfirm }: { formId: string; deal: Deal; onConfirm: (reason: string, note: string) => void }) {
	const [reason, setReason] = useState("");
	const [note, setNote] = useState("");
	const [error, setError] = useState<string | null>(null);
	const groupRef = useRef<HTMLFieldSetElement>(null);
	const name = useId();
	const errorId = useId();

	const submit = (event: FormEvent) => {
		event.preventDefault();
		if (!reason) {
			setError("Choose a reason to mark this deal as lost.");
			groupRef.current?.querySelector<HTMLInputElement>("input")?.focus();
			return;
		}
		onConfirm(reason, note);
	};

	return (
		<form id={formId} onSubmit={submit} noValidate className="space-y-5">
			<DealSummary deal={deal} />
			<fieldset ref={groupRef}>
				<legend className="text-xs font-medium text-muted">
					Why was it lost? <span className="font-normal text-danger">(required)</span>
				</legend>
				<div className="mt-2 grid gap-2 md:grid-cols-2">
					{LOST_REASONS.map((option) => {
						const checked = reason === option;
						return (
							<label
								key={option}
								className={clsx(
									"flex min-h-10 cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-sm transition-colors duration-150 pointer-coarse:min-h-11",
									checked ? "border-rose-300 bg-danger-soft font-medium text-fg dark:border-rose-500/50" : "border-line text-fg hover:border-line-strong hover:bg-hover",
								)}
							>
								<input
									type="radio"
									name={name}
									value={option}
									checked={checked}
									required
									aria-invalid={error ? true : undefined}
									aria-describedby={error ? errorId : undefined}
									onChange={() => {
										setReason(option);
										setError(null);
									}}
									className="size-4 shrink-0 accent-rose-600"
								/>
								{option}
							</label>
						);
					})}
				</div>
				{error ? (
					<p id={errorId} role="alert" className="mt-2 text-xs font-medium text-danger">
						{error}
					</p>
				) : null}
			</fieldset>
			<Field label="Note" optional hint="Saved with the deal so the team can review it later.">
				{(props) => <Textarea {...props} rows={3} value={note} onChange={(event) => setNote(event.target.value)} placeholder="What tipped the decision?" className="min-h-20" />}
			</Field>
		</form>
	);
}

/* Won */

const CONFETTI: { left: string; top: string; className: string; delay: number }[] = [
	{ left: "14%", top: "18%", className: "size-1.5 rounded-full bg-emerald-400", delay: 60 },
	{ left: "24%", top: "52%", className: "size-2 rotate-45 rounded-[2px] bg-brand-400", delay: 140 },
	{ left: "31%", top: "8%", className: "size-1.5 rounded-full bg-amber-400", delay: 220 },
	{ left: "70%", top: "10%", className: "size-2 rotate-12 rounded-[2px] bg-sky-400", delay: 100 },
	{ left: "79%", top: "44%", className: "size-1.5 rounded-full bg-rose-400", delay: 180 },
	{ left: "86%", top: "20%", className: "size-1.5 rounded-full bg-emerald-500", delay: 260 },
	{ left: "64%", top: "58%", className: "size-1 rounded-full bg-amber-500", delay: 300 },
	{ left: "38%", top: "62%", className: "size-1 rounded-full bg-sky-500", delay: 320 },
];

function WonDialog({
	target,
	onReason,
	onClose,
	onConfirm,
	onUndo,
}: {
	target: WonTarget | null;
	onReason: (reason: string | null) => void;
	onClose: () => void;
	onConfirm: () => void;
	onUndo: () => void;
}) {
	const { companies, users, now } = usePipeline();
	const formId = useId();
	const deal = target?.deal;
	const done = target?.done ?? false;
	const owner = deal ? users.get(deal.ownerId) : undefined;

	return (
		<Dialog
			open={target !== null}
			onClose={onClose}
			size="sm"
			title={done ? "Deal won" : "Mark deal as won"}
			description={done ? undefined : "Closes the deal today and adds it to won revenue."}
			footer={
				done && deal ? (
					<>
						<Button variant="ghost" icon={<Undo2 aria-hidden />} onClick={onUndo}>
							Undo
						</Button>
						<ButtonLink to={`/deals/${deal.id}`} icon={<ArrowUpRight aria-hidden />} onClick={onClose}>
							Open deal
						</ButtonLink>
						<Button variant="primary" onClick={onClose} autoFocus>
							Done
						</Button>
					</>
				) : (
					<>
						<Button onClick={onClose}>Cancel</Button>
						<Button variant="success" type="submit" form={formId} icon={<Trophy aria-hidden />}>
							Mark as won
						</Button>
					</>
				)
			}
		>
			{deal && done ? (
				<div className="relative flex flex-col items-center overflow-hidden px-2 pb-2 pt-4 text-center" role="status">
					{CONFETTI.map((piece, i) => (
						<span key={i} aria-hidden className={clsx("absolute animate-pop-in", piece.className)} style={{ left: piece.left, top: piece.top, animationDelay: `${piece.delay}ms` }} />
					))}
					<div className="relative grid size-16 place-items-center">
						<span className="absolute inset-0 animate-ping rounded-full bg-emerald-400/30" style={{ animationIterationCount: 2 }} aria-hidden />
						<span className="relative grid size-16 animate-pop-in place-items-center rounded-full bg-linear-to-b from-emerald-400 to-emerald-600 text-white shadow-[0_10px_30px_-8px_rgb(16_185_129/0.6)]">
							<Trophy className="size-7" aria-hidden />
						</span>
					</div>
					<p className="mt-4 text-metric font-semibold text-fg">
						<Money value={deal.value} />
					</p>
					<p className="mt-1.5 max-w-xs text-sm text-muted">
						{deal.name} for {companies.get(deal.companyId)?.name ?? "the customer"} is closed won
						{owner ? `, nice work ${owner.name.split(" ")[0]}` : ""}. It now counts toward {quarterLabel(now)} won revenue.
					</p>
					{target?.reason ? (
						<Badge tone="success" className="mt-3" icon={<Check aria-hidden />}>
							{target.reason}
						</Badge>
					) : null}
				</div>
			) : deal ? (
				<form
					id={formId}
					noValidate
					onSubmit={(event) => {
						event.preventDefault();
						onConfirm();
					}}
					className="space-y-5"
				>
					<DealSummary deal={deal} />
					<div role="group" aria-labelledby={`${formId}-reasons`}>
						<p id={`${formId}-reasons`} className="text-xs font-medium text-muted">
							What won it? <span className="font-normal text-subtle">(optional)</span>
						</p>
						<div className="mt-2 flex flex-wrap gap-2">
							{WIN_REASONS.map((option) => {
								const selected = target?.reason === option;
								return (
									<button
										key={option}
										type="button"
										aria-pressed={selected}
										onClick={() => onReason(selected ? null : option)}
										className={clsx(
											"inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors duration-150 active:translate-y-px pointer-coarse:h-10 pointer-coarse:text-sm",
											selected
												? "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/50 dark:bg-emerald-500/15 dark:text-emerald-200"
												: "border-line bg-surface text-muted hover:border-line-strong hover:text-fg",
										)}
									>
										{selected ? <Check className="size-3.5" aria-hidden /> : null}
										{option}
									</button>
								);
							})}
						</div>
					</div>
				</form>
			) : null}
		</Dialog>
	);
}
