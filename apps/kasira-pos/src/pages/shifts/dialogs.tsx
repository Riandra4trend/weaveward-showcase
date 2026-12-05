import { clsx } from "clsx";
import { ArrowDownLeft, ArrowUpRight, Banknote, Coins, LockKeyhole, Minus, Plus, Wallet } from "lucide-react";
import { type FormEvent, useState } from "react";
import { addCashEntry, closeShift, openShift, type ShiftSummary } from "../../db/actions";
import { useCatalog } from "../../db/hooks";
import type { OutletId, Shift } from "../../db/schema";
import { rp, rpSigned } from "../../lib/format";
import { useSession } from "../../state/session";
import { Dialog, useToast } from "../../ui/overlay";
import { Button, Field, IconButton, Input, MoneyInput, Segmented, Textarea } from "../../ui/primitives";
import { countedTotal, DENOMINATIONS, varianceInfo } from "./shared";

const FLOAT_PRESETS = [300_000, 500_000, 750_000, 1_000_000];

function Chip({ active, onClick, children }: { active?: boolean; onClick: () => void; children: React.ReactNode }) {
	return (
		<button
			type="button"
			aria-pressed={active}
			onClick={onClick}
			className={clsx(
				"inline-flex h-10 items-center rounded-full border px-3.5 text-sm font-medium whitespace-nowrap transition-colors active:scale-[0.98] xl:h-9",
				active ? "border-brand bg-brand-soft text-brand-deep" : "border-line-strong bg-white text-ink-2 hover:border-slate-400 hover:bg-slate-50",
			)}
		>
			{children}
		</button>
	);
}

/* Open shift */

export function OpenShiftDialog({ open, onClose, outletId }: { open: boolean; onClose: () => void; outletId: OutletId }) {
	const catalog = useCatalog();
	const session = useSession();
	const toast = useToast();
	const [float, setFloat] = useState(500_000);
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState<string>();
	const outlet = catalog.outletMap.get(outletId);

	async function submit(event: FormEvent) {
		event.preventDefault();
		if (float > 5_000_000) {
			setError("A float above Rp 5.000.000 should stay in the safe");
			return;
		}
		setBusy(true);
		try {
			const shift = await openShift(outletId, session.staffId, float);
			toast({ title: "Shift opened", description: `${shift.no} at ${outlet?.shortName ?? "the outlet"} with a ${rp(float)} float`, tone: "success" });
			onClose();
		} catch (failure) {
			toast({ title: "Could not open the shift", description: failure instanceof Error ? failure.message : undefined, tone: "error" });
		} finally {
			setBusy(false);
		}
	}

	return (
		<Dialog
			open={open}
			onClose={onClose}
			title="Open shift"
			description={`${outlet?.name ?? "Outlet"}, opened by ${session.staff?.name ?? "you"}`}
			variant="responsive"
			width="28rem"
			footer={
				<div className="flex justify-end gap-2">
					<Button onClick={onClose}>Cancel</Button>
					<Button variant="primary" type="submit" form="open-shift-form" icon={Wallet} disabled={busy}>
						Open shift
					</Button>
				</div>
			}
		>
			<form id="open-shift-form" onSubmit={submit} className="space-y-4">
				<Field label="Starting float" htmlFor="shift-float" hint="Notes and coins placed in the drawer before the first sale" error={error}>
					<MoneyInput
						id="shift-float"
						value={float}
						invalid={Boolean(error)}
						autoFocus
						onChange={(value) => {
							setFloat(value);
							setError(undefined);
						}}
					/>
				</Field>
				<div className="flex flex-wrap gap-2" role="group" aria-label="Common float amounts">
					{FLOAT_PRESETS.map((preset) => (
						<Chip key={preset} active={float === preset} onClick={() => setFloat(preset)}>
							{rp(preset)}
						</Chip>
					))}
				</div>
				<p className="rounded-control bg-slate-50 px-3 py-2.5 text-sm text-ink-3">
					Cash sales, refunds and cash movements are tallied against this float. You count the drawer when you close the shift.
				</p>
			</form>
		</Dialog>
	);
}

/* Cash in and cash out */

const REASONS: Record<"in" | "out", string[]> = {
	in: ["Change top-up", "Float from the safe", "Owner deposit", "Supplier refund"],
	out: ["Ice cube delivery", "LPG refill", "Parking and courier", "Fresh lemons from the market", "Gallon water"],
};

export function CashEntryDialog({ kind, onClose, shift, expected }: { kind: "in" | "out" | null; onClose: () => void; shift: Shift; expected: number }) {
	const session = useSession();
	const toast = useToast();
	const [amount, setAmount] = useState(0);
	const [reason, setReason] = useState("");
	const [errors, setErrors] = useState<{ amount?: string; reason?: string }>({});
	const [busy, setBusy] = useState(false);
	const isIn = kind === "in";

	function close() {
		setAmount(0);
		setReason("");
		setErrors({});
		onClose();
	}

	async function submit(event: FormEvent) {
		event.preventDefault();
		if (!kind) return;
		const next: typeof errors = {};
		if (amount <= 0) next.amount = "Enter an amount";
		else if (kind === "out" && amount > expected) next.amount = `Only ${rp(expected)} should be in the drawer`;
		if (reason.trim().length < 3) next.reason = "Say what the cash is for";
		setErrors(next);
		if (next.amount || next.reason) return;
		setBusy(true);
		try {
			await addCashEntry(shift.id, kind, amount, reason.trim(), session.staffId);
			toast({ title: kind === "in" ? "Cash in recorded" : "Cash out recorded", description: `${rp(amount)} for ${reason.trim()}`, tone: "success" });
			close();
		} catch (failure) {
			toast({ title: "Could not record the cash", description: failure instanceof Error ? failure.message : undefined, tone: "error" });
		} finally {
			setBusy(false);
		}
	}

	return (
		<Dialog
			open={kind !== null}
			onClose={close}
			title={isIn ? "Cash in" : "Cash out"}
			description={isIn ? "Money added to the drawer that is not a sale" : "Money taken from the drawer for a small expense"}
			variant="responsive"
			width="30rem"
			footer={
				<div className="flex justify-end gap-2">
					<Button onClick={close}>Cancel</Button>
					<Button variant="primary" type="submit" form="cash-entry-form" icon={isIn ? ArrowDownLeft : ArrowUpRight} disabled={busy}>
						{isIn ? "Add to drawer" : "Take from drawer"}
					</Button>
				</div>
			}
		>
			<form id="cash-entry-form" onSubmit={submit} className="space-y-4">
				<Field label="Amount" htmlFor="cash-amount" error={errors.amount} hint={`Expected in drawer now: ${rp(expected)}`}>
					<MoneyInput
						id="cash-amount"
						value={amount}
						invalid={Boolean(errors.amount)}
						autoFocus
						onChange={(value) => {
							setAmount(value);
							setErrors((current) => ({ ...current, amount: undefined }));
						}}
					/>
				</Field>
				<Field label="Reason" htmlFor="cash-reason" error={errors.reason}>
					<Input
						id="cash-reason"
						value={reason}
						invalid={Boolean(errors.reason)}
						placeholder={isIn ? "For example Change top-up" : "For example Ice cube delivery"}
						onChange={(event) => {
							setReason(event.target.value);
							setErrors((current) => ({ ...current, reason: undefined }));
						}}
					/>
				</Field>
				<div className="flex flex-wrap gap-2" role="group" aria-label="Quick reasons">
					{REASONS[kind ?? "out"].map((option) => (
						<Chip
							key={option}
							active={reason === option}
							onClick={() => {
								setReason(option);
								setErrors((current) => ({ ...current, reason: undefined }));
							}}
						>
							{option}
						</Chip>
					))}
				</div>
			</form>
		</Dialog>
	);
}

/* Close shift */

function Counter({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
	return (
		<div className="flex items-center gap-1">
			<IconButton icon={Minus} label={`One less ${label}`} variant="secondary" size="sm" disabled={value <= 0} onClick={() => onChange(Math.max(0, value - 1))} />
			<input
				type="number"
				inputMode="numeric"
				min={0}
				aria-label={`Number of ${label}`}
				value={value || ""}
				placeholder="0"
				onChange={(event) => onChange(Math.max(0, Math.floor(Number(event.target.value) || 0)))}
				className="money h-10 w-14 rounded-control border border-line-strong bg-white text-center text-base font-semibold text-ink placeholder:text-ink-4 focus:border-brand focus:ring-3 focus:ring-brand/20 focus:outline-none xl:h-9"
			/>
			<IconButton icon={Plus} label={`One more ${label}`} variant="secondary" size="sm" onClick={() => onChange(value + 1)} />
		</div>
	);
}

const VARIANCE_TEXT = { brand: "text-brand-strong", danger: "text-danger", warn: "text-[#92400e]" } as const;
const VARIANCE_BG = { brand: "bg-brand-soft ring-brand-tint", danger: "bg-danger-soft ring-red-200", warn: "bg-warn-soft ring-amber-200" } as const;

export function CloseShiftDialog({
	open,
	onClose,
	shift,
	summary,
	onClosed,
}: {
	open: boolean;
	onClose: () => void;
	shift: Shift;
	summary: ShiftSummary;
	onClosed: (shift: Shift) => void;
}) {
	const session = useSession();
	const toast = useToast();
	const [mode, setMode] = useState<"count" | "total">("count");
	const [counts, setCounts] = useState<Record<string, number>>({});
	const [typed, setTyped] = useState(0);
	const [note, setNote] = useState("");
	const [error, setError] = useState<string>();
	const [busy, setBusy] = useState(false);

	const counted = mode === "count" ? countedTotal(counts) : typed;
	const variance = counted - summary.expected;
	const info = varianceInfo(variance);
	const hasCount = mode === "count" ? Object.values(counts).some((value) => value > 0) : typed > 0;

	async function submit(event: FormEvent) {
		event.preventDefault();
		if (!hasCount && summary.expected > 0) {
			setError(mode === "count" ? "Count the notes and coins in the drawer first" : "Type the counted total first");
			return;
		}
		setBusy(true);
		try {
			const denominations = mode === "count" ? Object.fromEntries(Object.entries(counts).filter(([, value]) => value > 0)) : undefined;
			const closed = await closeShift(shift.id, counted, session.staffId, denominations, note.trim() || undefined);
			toast({
				title: "Shift closed",
				description: variance === 0 ? `${shift.no} balanced at ${rp(counted)}` : `${shift.no} closed ${variance < 0 ? "short" : "over"} by ${rp(Math.abs(variance))}`,
				tone: variance === 0 ? "success" : "info",
			});
			onClosed(closed);
		} catch (failure) {
			toast({ title: "Could not close the shift", description: failure instanceof Error ? failure.message : undefined, tone: "error" });
		} finally {
			setBusy(false);
		}
	}

	const groups: { kind: "note" | "coin"; title: string; icon: typeof Banknote }[] = [
		{ kind: "note", title: "Notes", icon: Banknote },
		{ kind: "coin", title: "Coins", icon: Coins },
	];

	return (
		<Dialog
			open={open}
			onClose={onClose}
			title="Close shift"
			description={`${shift.no}. Count the drawer and compare it with the expected cash.`}
			variant="responsive"
			width="44rem"
			footer={
				<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
					<dl className="grid grid-cols-3 gap-2 text-sm sm:flex sm:gap-5">
						<div>
							<dt className="text-ink-3">Expected</dt>
							<dd className="money font-semibold text-ink">{rp(summary.expected)}</dd>
						</div>
						<div>
							<dt className="text-ink-3">Counted</dt>
							<dd className="money font-semibold text-ink">{rp(counted)}</dd>
						</div>
						<div>
							<dt className="text-ink-3">Variance</dt>
							<dd className={clsx("money font-bold", VARIANCE_TEXT[info.tone])}>{variance === 0 ? rp(0) : rpSigned(variance)}</dd>
						</div>
					</dl>
					<div className="flex justify-end gap-2">
						<Button onClick={onClose}>Cancel</Button>
						<Button variant="dark" type="submit" form="close-shift-form" icon={LockKeyhole} disabled={busy}>
							Close shift
						</Button>
					</div>
				</div>
			}
		>
			<form id="close-shift-form" onSubmit={submit} className="space-y-5">
				<div className="grid grid-cols-2 gap-2 rounded-card bg-slate-50 p-3 text-sm sm:grid-cols-4">
					<div>
						<p className="text-ink-3">Float</p>
						<p className="money font-semibold">{rp(shift.float)}</p>
					</div>
					<div>
						<p className="text-ink-3">Cash sales</p>
						<p className="money font-semibold">{rp(summary.cashSales)}</p>
					</div>
					<div>
						<p className="text-ink-3">In minus out</p>
						<p className="money font-semibold">{rpSigned(summary.cashIn - summary.cashOut - summary.cashRefunds)}</p>
					</div>
					<div>
						<p className="text-ink-3">Expected</p>
						<p className="money font-bold text-ink">{rp(summary.expected)}</p>
					</div>
				</div>

				<Segmented
					label="How to count"
					value={mode}
					onChange={(value) => {
						setMode(value);
						setError(undefined);
					}}
					options={[
						{ value: "count", label: "Count notes" },
						{ value: "total", label: "Type a total" },
					]}
					className="w-full sm:w-auto"
				/>

				{mode === "count" ? (
					<div className="grid gap-4 md:grid-cols-2">
						{groups.map((group) => (
							<fieldset key={group.kind} className="min-w-0">
								<legend className="mb-2 flex items-center gap-2 text-sm font-semibold text-ink">
									<group.icon aria-hidden className="size-4 text-brand" />
									{group.title}
								</legend>
								<ul className="divide-y divide-line rounded-card border border-line">
									{DENOMINATIONS.filter((item) => item.kind === group.kind).map((item) => {
										const label = `${rp(item.value)} ${item.kind === "note" ? "notes" : "coins"}`;
										const value = counts[item.key] ?? 0;
										return (
											<li key={item.key} className="flex items-center justify-between gap-2 px-3 py-2">
												<div className="min-w-0">
													<p className="money text-[15px] font-semibold text-ink">{rp(item.value)}</p>
													<p className="money text-[13px] text-ink-3">{value ? rp(value * item.value) : "None"}</p>
												</div>
												<Counter
													label={label}
													value={value}
													onChange={(next) => {
														setCounts((current) => ({ ...current, [item.key]: next }));
														setError(undefined);
													}}
												/>
											</li>
										);
									})}
								</ul>
							</fieldset>
						))}
					</div>
				) : (
					<Field label="Counted cash in the drawer" htmlFor="close-total" hint="Include the opening float">
						<MoneyInput
							id="close-total"
							value={typed}
							autoFocus
							onChange={(value) => {
								setTyped(value);
								setError(undefined);
							}}
						/>
					</Field>
				)}

				{error ? (
					<p role="alert" className="rounded-control bg-danger-soft px-3 py-2.5 text-sm font-medium text-danger">
						{error}
					</p>
				) : (
					hasCount && (
						<div className={clsx("flex items-center justify-between gap-3 rounded-card px-4 py-3 ring-1 ring-inset", VARIANCE_BG[info.tone])} aria-live="polite">
							<div>
								<p className={clsx("text-sm font-semibold", VARIANCE_TEXT[info.tone])}>{info.label}</p>
								<p className="text-[13px] text-ink-3">{info.text}</p>
							</div>
							<p className={clsx("money text-xl font-bold", VARIANCE_TEXT[info.tone])}>{variance === 0 ? rp(0) : rpSigned(variance)}</p>
						</div>
					)
				)}

				<Field label="Note (optional)" htmlFor="close-note" hint="Explain any variance for the manager">
					<Textarea id="close-note" value={note} onChange={(event) => setNote(event.target.value)} placeholder="For example Recounted twice, Rp 2.000 coin missing" />
				</Field>
			</form>
		</Dialog>
	);
}
