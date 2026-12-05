import { Banknote, CheckCircle2, CreditCard, Loader2, QrCode, ShieldCheck, Smartphone, Trash2 } from "lucide-react";
import { type ReactNode, useEffect, useMemo, useState } from "react";
import { CARD_NETWORKS, EWALLETS } from "../../db/catalog";
import type { Outlet, Payment, PaymentMethod } from "../../db/schema";
import { PAYMENT_LABEL } from "../../db/schema";
import { num, rp } from "../../lib/format";
import { qrisPayload, qrPath } from "../../lib/qris";
import { Dialog } from "../../ui/overlay";
import { Button, clsx, Input, MoneyInput, MQ, Switch, useMediaQuery } from "../../ui/primitives";

const METHODS: { value: PaymentMethod; label: string; icon: typeof Banknote; hint: string }[] = [
	{ value: "cash", label: "Cash", icon: Banknote, hint: "Notes and coins" },
	{ value: "qris", label: "QRIS", icon: QrCode, hint: "Any bank or e-wallet app" },
	{ value: "card", label: "Card", icon: CreditCard, hint: "Debit or credit on EDC" },
	{ value: "ewallet", label: "E-wallet", icon: Smartphone, hint: "GoPay, OVO, DANA" },
];

function quickAmounts(due: number): number[] {
	const candidates = [due, Math.ceil(due / 10_000) * 10_000, Math.ceil(due / 50_000) * 50_000, Math.ceil(due / 100_000) * 100_000, Math.ceil(due / 100_000) * 100_000 + 100_000];
	return [...new Set(candidates)].filter((value) => value >= due).slice(0, 5);
}

function randomRef(prefix: string): string {
	return `${prefix}${Math.floor(100000 + Math.random() * 900000)}${Math.floor(10 + Math.random() * 90)}`;
}

export interface PaymentDialogProps {
	total: number;
	itemCount: number;
	customerName?: string;
	outlet: Outlet | undefined;
	reference: string;
	initialMethod?: PaymentMethod;
	onClose: () => void;
	onComplete: (payments: Payment[]) => Promise<void>;
}

export function PaymentDialog({ total, itemCount, customerName, outlet, reference, initialMethod = "cash", onClose, onComplete }: PaymentDialogProps) {
	const [method, setMethod] = useState<PaymentMethod>(initialMethod);
	const md = useMediaQuery(MQ.md);
	const [split, setSplit] = useState(false);
	const [payments, setPayments] = useState<Payment[]>([]);
	const [partAmount, setPartAmount] = useState(0);
	const [busy, setBusy] = useState(false);
	const paid = payments.reduce((sum, payment) => sum + payment.amount, 0);
	const remaining = total - paid;
	const due = split ? Math.min(partAmount || remaining, remaining) : remaining;

	useEffect(() => {
		// First part defaults to half the bill; every later part to whatever is left
		if (split) setPartAmount(paid > 0 ? remaining : Math.max(1_000, Math.round(remaining / 2 / 1_000) * 1_000));
	}, [split, remaining, paid]);

	const record = async (payment: Payment) => {
		const next = [...payments, payment];
		const left = total - next.reduce((sum, entry) => sum + entry.amount, 0);
		if (left > 0) {
			setPayments(next);
			setMethod("cash");
			return;
		}
		setBusy(true);
		try {
			await onComplete(next);
		} finally {
			setBusy(false);
		}
	};

	return (
		<Dialog open onClose={onClose} title="Take payment" description={`${num(itemCount)} items${customerName ? ` for ${customerName}` : ""}, order ${reference}`} variant="responsive" width="60rem" bodyClassName="p-0">
			<div className="grid md:grid-cols-[minmax(0,19rem)_minmax(0,1fr)]">
				<div className="border-b border-line bg-slate-50 p-4 md:border-r md:border-b-0 md:p-5">
					<p className="text-sm font-medium text-ink-3">{payments.length ? "Remaining" : "Amount due"}</p>
					<p className="money mt-1 text-money-xl font-bold text-ink">{rp(remaining)}</p>
					{payments.length > 0 && <p className="money mt-1 text-sm text-ink-3">of {rp(total)} total</p>}

					<div className="mt-4 rounded-xl border border-line bg-white p-3.5 md:mt-5">
						<Switch checked={split} onChange={setSplit} label="Split payment" description={md ? "Pay part by QRIS and the rest in cash, for example" : undefined} disabled={payments.length > 0} />
						{split && (
							<div className="mt-3">
								<label htmlFor="part-amount" className="text-sm font-medium text-ink-2">
									This payment
								</label>
								<MoneyInput id="part-amount" value={partAmount} onChange={(value) => setPartAmount(Math.min(value, remaining))} className="mt-1.5" />
								<div className="mt-2 flex gap-1.5">
									{[0.5, 1 / 3].map((share) => (
										<button
											key={share}
											type="button"
											onClick={() => setPartAmount(Math.round((remaining * share) / 1_000) * 1_000)}
											className="h-9 flex-1 rounded-lg border border-line-strong text-[13px] font-semibold text-ink-2 hover:bg-slate-50"
										>
											{share === 0.5 ? "Half" : "A third"}
										</button>
									))}
									<button type="button" onClick={() => setPartAmount(remaining)} className="h-9 flex-1 rounded-lg border border-line-strong text-[13px] font-semibold text-ink-2 hover:bg-slate-50">
										All
									</button>
								</div>
							</div>
						)}
					</div>

					{payments.length > 0 && (
						<ul className="mt-4 space-y-2" aria-label="Payments recorded">
							{payments.map((payment, index) => (
								<li key={`${payment.method}-${index}`} className="flex items-center gap-3 rounded-xl bg-white p-3 ring-1 ring-line">
									<CheckCircle2 aria-hidden className="size-5 text-brand" />
									<div className="min-w-0 flex-1">
										<p className="text-sm font-semibold text-ink">
											{PAYMENT_LABEL[payment.method]}
											{payment.provider ? ` ${payment.provider}` : ""}
										</p>
										{payment.ref && <p className="truncate text-xs text-ink-3">Ref {payment.ref}</p>}
									</div>
									<span className="money text-sm font-semibold">{rp(payment.amount)}</span>
									<button
										type="button"
										aria-label={`Remove ${PAYMENT_LABEL[payment.method]} payment`}
										onClick={() => setPayments((current) => current.filter((_, position) => position !== index))}
										className="grid size-9 place-items-center rounded-lg text-ink-3 hover:bg-slate-100 hover:text-danger"
									>
										<Trash2 aria-hidden className="size-4" />
									</button>
								</li>
							))}
						</ul>
					)}
					<p className="mt-5 hidden items-start gap-2 text-[13px] text-ink-3 md:flex">
						<ShieldCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-brand" />
						Demo checkout: QRIS, card and e-wallet approvals are simulated and no money moves.
					</p>
				</div>

				<div className="p-4 md:p-5">
					<div role="radiogroup" aria-label="Payment method" className="grid grid-cols-4 gap-2">
						{METHODS.map((option) => {
							const Icon = option.icon;
							const active = method === option.value;
							return (
								<button
									key={option.value}
									type="button"
									role="radio"
									aria-checked={active}
									onClick={() => setMethod(option.value)}
									className={clsx(
										"flex min-h-[4.5rem] flex-col items-center justify-center gap-1.5 rounded-xl border px-1 text-sm font-semibold transition-[background-color,border-color,box-shadow] duration-150",
										active ? "border-brand bg-brand-soft text-brand-deep shadow-[0_0_0_1px_var(--color-brand)]" : "border-line-strong bg-white text-ink-2 hover:border-slate-400 hover:bg-slate-50",
									)}
								>
									<Icon aria-hidden className={clsx("size-6", active ? "text-brand-strong" : "text-ink-3")} />
									{option.label}
								</button>
							);
						})}
					</div>
					<div className="mt-5">
						{method === "cash" && <CashPanel key={`cash-${due}`} due={due} busy={busy} onConfirm={record} />}
						{method === "qris" && <QrisPanel key={`qris-${due}-${payments.length}`} due={due} busy={busy} outlet={outlet} reference={`${reference}-${payments.length + 1}`} onConfirm={record} />}
						{method === "card" && <CardPanel key={`card-${due}`} due={due} busy={busy} onConfirm={record} />}
						{method === "ewallet" && <EwalletPanel key={`ew-${due}`} due={due} busy={busy} onConfirm={record} />}
					</div>
				</div>
			</div>
		</Dialog>
	);
}

function ConfirmButton({ children, disabled, busy, onClick }: { children: ReactNode; disabled?: boolean; busy?: boolean; onClick: () => void }) {
	return (
		<Button variant="primary" size="xl" block disabled={disabled || busy} onClick={onClick} icon={busy ? Loader2 : undefined} className={clsx("mt-5", busy && "[&>svg]:animate-spin")}>
			{busy ? "Recording sale" : children}
		</Button>
	);
}

function CashPanel({ due, busy, onConfirm }: { due: number; busy: boolean; onConfirm: (payment: Payment) => void }) {
	const [tendered, setTendered] = useState(0);
	const change = tendered - due;
	return (
		<div>
			<label htmlFor="cash-tendered" className="text-sm font-semibold text-ink">
				Cash received
			</label>
			<MoneyInput id="cash-tendered" value={tendered} onChange={setTendered} className="mt-2 [&_input]:h-14 [&_input]:text-2xl" autoFocus />
			<div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5">
				{quickAmounts(due).map((amount, index) => (
					<button
						key={amount}
						type="button"
						onClick={() => setTendered(amount)}
						className={clsx(
							"money flex h-12 flex-col items-center justify-center rounded-xl border text-sm font-semibold transition-colors",
							tendered === amount ? "border-brand bg-brand-soft text-brand-deep" : "border-line-strong bg-white text-ink-2 hover:bg-slate-50",
						)}
					>
						{index === 0 ? <span className="text-[11px] font-medium text-ink-3">Exact</span> : null}
						{rp(amount)}
					</button>
				))}
			</div>
			<div className={clsx("mt-4 flex items-center justify-between rounded-xl px-4 py-3", change >= 0 && tendered > 0 ? "bg-brand-soft" : "bg-slate-100")}>
				<span className="text-sm font-semibold text-ink-2">{change >= 0 || !tendered ? "Change to give" : "Still short"}</span>
				<span className={clsx("money text-2xl font-bold", change < 0 && tendered > 0 ? "text-danger" : "text-brand-deep")}>{rp(tendered ? Math.abs(change) : 0)}</span>
			</div>
			<ConfirmButton disabled={tendered < due || due <= 0} busy={busy} onClick={() => onConfirm({ method: "cash", amount: due, tendered, change })}>
				Take {rp(due)} cash
			</ConfirmButton>
		</div>
	);
}

function QrisPanel({ due, busy, outlet, reference, onConfirm }: { due: number; busy: boolean; outlet: Outlet | undefined; reference: string; onConfirm: (payment: Payment) => void }) {
	const payload = useMemo(
		() => qrisPayload({ amount: due, reference, city: outlet?.id === "riau" ? "Bandung" : "Jakarta Selatan", postal: outlet?.id === "riau" ? "40115" : "12730" }),
		[due, outlet?.id, reference],
	);
	const qr = useMemo(() => qrPath(payload), [payload]);
	const [seconds, setSeconds] = useState(300);
	useEffect(() => {
		const timer = setInterval(() => setSeconds((value) => Math.max(0, value - 1)), 1000);
		return () => clearInterval(timer);
	}, []);
	return (
		<div className="flex flex-col items-center gap-4 lg:flex-row lg:items-start lg:gap-5">
			<figure className="shrink-0 rounded-2xl border border-line bg-white p-3 shadow-raised">
				<div className="flex items-center justify-between px-1 pb-2">
					<span className="text-[13px] font-black tracking-tight text-ink">QRIS</span>
					<span className="text-[11px] font-semibold text-ink-3">NMID ID20269900012</span>
				</div>
				<svg viewBox={`0 0 ${qr.size} ${qr.size}`} className="size-44 md:size-52 lg:size-56" role="img" aria-label={`QRIS code for ${rp(due)}`} shapeRendering="crispEdges">
					<rect width={qr.size} height={qr.size} fill="#fff" />
					<path d={qr.path} fill="#0f172a" />
				</svg>
				<figcaption className="pt-2 text-center text-[12px] font-semibold text-ink-2">LUMBUNG ROTI KOPI</figcaption>
			</figure>
			<div className="w-full min-w-0 flex-1">
				<p className="text-center text-sm font-medium text-ink-3 lg:text-left">Ask the customer to scan with any bank or e-wallet app</p>
				<p className="money mt-1 hidden text-3xl font-bold text-ink lg:block">{rp(due)}</p>
				<div className="mt-4 flex items-center gap-2.5 rounded-xl bg-info-soft px-3.5 py-3 text-sm text-info">
					<Loader2 aria-hidden className="size-4 animate-spin" />
					<span>
						Waiting for payment, expires in{" "}
						<span className="money font-semibold">
							{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
						</span>
					</span>
				</div>
				<p className="mt-3 text-[13px] text-ink-3">Reference {reference}. In this demo the merchant ID is fictional, so mark the payment as received yourself.</p>
				<ConfirmButton busy={busy} disabled={due <= 0 || seconds === 0} onClick={() => onConfirm({ method: "qris", amount: due, ref: randomRef("QR") })}>
					Payment received
				</ConfirmButton>
			</div>
		</div>
	);
}

function CardPanel({ due, busy, onConfirm }: { due: number; busy: boolean; onConfirm: (payment: Payment) => void }) {
	const [network, setNetwork] = useState(CARD_NETWORKS[0] ?? "Visa");
	const [code, setCode] = useState("");
	const [waiting, setWaiting] = useState(false);
	const valid = /^\d{6}$/.test(code);
	return (
		<div>
			<p className="text-sm font-semibold text-ink">Card network</p>
			<ChipGroup label="Card network" options={CARD_NETWORKS} value={network} onChange={setNetwork} />
			<div className="mt-4 rounded-xl border border-dashed border-line-strong p-4">
				<p className="text-sm text-ink-2">
					Send <span className="money font-semibold">{rp(due)}</span> to the EDC terminal, then type the 6-digit approval code from the slip.
				</p>
				<div className="mt-3 flex flex-col gap-2 sm:flex-row">
					<Input
						aria-label="Approval code"
						inputMode="numeric"
						maxLength={6}
						placeholder="Approval code"
						value={code}
						invalid={code.length > 0 && !valid}
						onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
						className="money h-12 text-lg tracking-[0.3em] sm:max-w-48"
					/>
					<Button
						size="lg"
						variant="secondary"
						icon={waiting ? Loader2 : CreditCard}
						className={clsx(waiting && "[&>svg]:animate-spin")}
						disabled={waiting}
						onClick={() => {
							setWaiting(true);
							setTimeout(() => {
								setCode(String(Math.floor(100000 + Math.random() * 900000)));
								setWaiting(false);
							}, 900);
						}}
					>
						{waiting ? "Waiting for EDC" : "Simulate EDC approval"}
					</Button>
				</div>
				{code.length > 0 && !valid && <p className="mt-2 text-[13px] font-medium text-danger">Approval codes have exactly 6 digits.</p>}
			</div>
			<ConfirmButton disabled={!valid || due <= 0} busy={busy} onClick={() => onConfirm({ method: "card", amount: due, ref: code, provider: network })}>
				Confirm card payment
			</ConfirmButton>
		</div>
	);
}

function EwalletPanel({ due, busy, onConfirm }: { due: number; busy: boolean; onConfirm: (payment: Payment) => void }) {
	const [provider, setProvider] = useState(EWALLETS[0] ?? "GoPay");
	const [state, setState] = useState<"idle" | "sent" | "approved">("idle");
	const [ref, setRef] = useState("");
	return (
		<div>
			<p className="text-sm font-semibold text-ink">Wallet</p>
			<ChipGroup label="E-wallet" options={EWALLETS} value={provider} onChange={setProvider} />
			<div className="mt-4 rounded-xl border border-dashed border-line-strong p-4">
				{state === "idle" && <p className="text-sm text-ink-2">Send a payment request to the customer's {provider} app, or scan their payment code.</p>}
				{state === "sent" && (
					<p className="flex items-center gap-2 text-sm text-info">
						<Loader2 aria-hidden className="size-4 animate-spin" /> Waiting for the customer to approve in {provider}
					</p>
				)}
				{state === "approved" && (
					<p className="flex items-center gap-2 text-sm font-semibold text-brand-deep">
						<CheckCircle2 aria-hidden className="size-4" /> Approved, reference {ref}
					</p>
				)}
				{state === "idle" && (
					<Button
						size="lg"
						variant="secondary"
						icon={Smartphone}
						className="mt-3"
						onClick={() => {
							setState("sent");
							setTimeout(() => {
								setRef(randomRef("EW"));
								setState("approved");
							}, 1100);
						}}
					>
						Send request to {provider}
					</Button>
				)}
			</div>
			<ConfirmButton disabled={state !== "approved" || due <= 0} busy={busy} onClick={() => onConfirm({ method: "ewallet", amount: due, ref, provider })}>
				Confirm {provider} payment
			</ConfirmButton>
		</div>
	);
}

function ChipGroup({ label, options, value, onChange }: { label: string; options: string[]; value: string; onChange: (value: string) => void }) {
	return (
		<div role="radiogroup" aria-label={label} className="mt-2 flex flex-wrap gap-2">
			{options.map((option) => (
				<button
					key={option}
					type="button"
					role="radio"
					aria-checked={value === option}
					onClick={() => onChange(option)}
					className={clsx(
						"h-11 rounded-full border px-4 text-sm font-semibold transition-colors",
						value === option ? "border-brand bg-brand-soft text-brand-deep" : "border-line-strong bg-white text-ink-2 hover:bg-slate-50",
					)}
				>
					{option}
				</button>
			))}
		</div>
	);
}
