import { useLiveQuery } from "dexie-react-hooks";
import { CheckCircle2, Clock3, Mail, PauseCircle, Percent, Play, Printer, Trash2, UserPlus, Users } from "lucide-react";
import { useMemo, useState } from "react";
import { PrintReceipt, Receipt } from "../../components/Receipt";
import { createCustomer } from "../../db/actions";
import { useCatalog } from "../../db/hooks";
import { type Customer, db, type Discount, type HeldOrder, type Order, PAYMENT_LABEL } from "../../db/schema";
import { fmtTime, num, relativeTime, rp } from "../../lib/format";
import { discountAmount } from "../../lib/pricing";
import { useSession } from "../../state/session";
import { Dialog, useToast } from "../../ui/overlay";
import { Avatar, Badge, Button, clsx, EmptyState, Field, Input, MoneyInput, SearchInput, Segmented } from "../../ui/primitives";

export function tierFor(totalSpent: number): { name: string; tone: "neutral" | "brand" | "dark" } {
	if (totalSpent >= 3_000_000) return { name: "Lumbung", tone: "dark" };
	if (totalSpent >= 1_000_000) return { name: "Roti", tone: "brand" };
	return { name: "Biji", tone: "neutral" };
}

/** Find a member by name or phone, or create one on the spot. */
export function CustomerDialog({ onClose, onSelect }: { onClose: () => void; onSelect: (customer: Customer) => void }) {
	const [query, setQuery] = useState("");
	const [mode, setMode] = useState<"find" | "new">("find");
	const [name, setName] = useState("");
	const [phone, setPhone] = useState("+62 21 0");
	const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
	const toast = useToast();
	const results = useLiveQuery(async () => {
		const term = query.trim().toLowerCase();
		const digits = term.replace(/\D/g, "");
		if (!term) return db.customers.orderBy("lastVisit").reverse().limit(8).toArray();
		return db.customers
			.filter((customer) => customer.name.toLowerCase().includes(term) || (digits.length >= 3 && customer.phone.replace(/\D/g, "").includes(digits)))
			.limit(8)
			.toArray();
	}, [query]);

	const save = async () => {
		const next: typeof errors = {};
		if (name.trim().length < 2) next.name = "Enter the customer's name.";
		if (phone.replace(/\D/g, "").length < 10) next.phone = "Enter a phone number with at least 10 digits.";
		setErrors(next);
		if (next.name || next.phone) return;
		const customer = await createCustomer({ name, phone });
		toast({ title: "Member created", description: `${customer.name} starts with 0 points and earns from this order.` });
		onSelect(customer);
	};

	return (
		<Dialog open onClose={onClose} title="Customer" description="Attach a member to earn and redeem points" variant="responsive" width="32rem">
			<Segmented
				label="Find or create"
				value={mode}
				onChange={setMode}
				size="lg"
				className="w-full"
				options={[
					{ value: "find", label: "Find member", icon: Users },
					{ value: "new", label: "New member", icon: UserPlus },
				]}
			/>
			{mode === "find" ? (
				<div className="mt-4">
					<SearchInput value={query} onChange={setQuery} label="Search customers" placeholder="Name or phone number" />
					<p className="mt-3 text-[13px] font-medium text-ink-3">{query ? "Matches" : "Recent visitors"}</p>
					<ul className="mt-2 divide-y divide-line">
						{results?.map((customer) => {
							const tier = tierFor(customer.totalSpent);
							return (
								<li key={customer.id}>
									<button type="button" onClick={() => onSelect(customer)} className="flex min-h-14 w-full items-center gap-3 rounded-lg px-2 py-2 text-left hover:bg-slate-50">
										<Avatar name={customer.name} />
										<span className="min-w-0 flex-1">
											<span className="block truncate font-semibold text-ink">{customer.name}</span>
											<span className="block text-[13px] text-ink-3">{customer.phone}</span>
										</span>
										<span className="text-right">
											<Badge tone={tier.tone}>{tier.name}</Badge>
											<span className="money mt-1 block text-[13px] font-semibold text-ink-2">{num(customer.points)} pts</span>
										</span>
									</button>
								</li>
							);
						})}
					</ul>
					{results && results.length === 0 && (
						<EmptyState icon={Users} title="No member found" action={<Button icon={UserPlus} onClick={() => setMode("new")}>Create a new member</Button>}>
							Check the spelling, or search by the last four digits of their phone.
						</EmptyState>
					)}
				</div>
			) : (
				<form
					className="mt-4 space-y-4"
					onSubmit={(event) => {
						event.preventDefault();
						void save();
					}}
				>
					<Field label="Full name" htmlFor="new-name" error={errors.name}>
						<Input id="new-name" value={name} onChange={(event) => setName(event.target.value)} invalid={Boolean(errors.name)} autoComplete="off" autoFocus />
					</Field>
					<Field label="Phone" htmlFor="new-phone" error={errors.phone} hint="Used to find them next time and for the e-receipt">
						<Input id="new-phone" inputMode="tel" value={phone} onChange={(event) => setPhone(event.target.value)} invalid={Boolean(errors.phone)} />
					</Field>
					<Button type="submit" variant="primary" size="lg" block icon={UserPlus}>
						Create and attach
					</Button>
				</form>
			)}
		</Dialog>
	);
}

/** Line or order discount. Above the configured limit the session asks for a manager PIN. */
export function DiscountDialog({
	title,
	base,
	current,
	onClose,
	onApply,
}: {
	title: string;
	base: number;
	current?: Discount;
	onClose: () => void;
	onApply: (discount: Discount | undefined) => void;
}) {
	const catalog = useCatalog();
	const session = useSession();
	const [kind, setKind] = useState<Discount["kind"]>(current?.kind ?? "pct");
	const [value, setValue] = useState(current?.value ?? 0);
	const limit = catalog.config.largeDiscountPct;
	const amount = discountAmount(base, { kind, value });
	const percent = base ? (amount / base) * 100 : 0;
	const needsPin = percent > limit;
	const [error, setError] = useState("");

	const apply = async () => {
		if (value <= 0) {
			onApply(undefined);
			return;
		}
		if (kind === "pct" && value > 100) {
			setError("A percentage discount cannot exceed 100%.");
			return;
		}
		let approvedBy: string | undefined;
		if (needsPin) {
			const approval = await session.requestApproval({
				permission: "discount.large",
				title: "Manager approval",
				reason: `${percent.toFixed(0)}% off is above the ${limit}% limit for cashiers.`,
			});
			if (!approval) return;
			approvedBy = approval.staffId;
		}
		onApply({ kind, value, approvedBy });
	};

	return (
		<Dialog
			open
			onClose={onClose}
			title={title}
			description={`Applies to ${rp(base)}`}
			variant="responsive"
			width="26rem"
			footer={
				<div className="flex gap-2">
					{current && (
						<Button variant="ghost" onClick={() => onApply(undefined)} icon={Trash2}>
							Remove
						</Button>
					)}
					<Button variant="primary" className="flex-1" onClick={() => void apply()}>
						{needsPin && !session.can("discount.large") ? "Apply with manager PIN" : "Apply discount"}
					</Button>
				</div>
			}
		>
			<Segmented
				label="Discount type"
				value={kind}
				onChange={(next) => {
					setKind(next);
					setValue(0);
					setError("");
				}}
				size="lg"
				className="w-full"
				options={[
					{ value: "pct", label: "Percent", icon: Percent },
					{ value: "amt", label: "Rupiah" },
				]}
			/>
			<div className="mt-4">
				{kind === "pct" ? (
					<>
						<div className="grid grid-cols-4 gap-2">
							{[5, 10, 15, 20, 25, 30, 50, 100].map((option) => (
								<button
									key={option}
									type="button"
									onClick={() => {
										setValue(option);
										setError("");
									}}
									className={clsx(
										"money h-12 rounded-xl border text-[15px] font-semibold transition-colors",
										value === option ? "border-brand bg-brand-soft text-brand-deep" : "border-line-strong bg-white text-ink-2 hover:bg-slate-50",
										option > limit && value !== option && "border-dashed",
									)}
								>
									{option}%
								</button>
							))}
						</div>
						<Field label="Custom percent" htmlFor="disc-pct" className="mt-4" error={error}>
							<Input id="disc-pct" inputMode="numeric" value={value || ""} onChange={(event) => setValue(Math.min(100, Number(event.target.value.replace(/\D/g, "")) || 0))} placeholder="0" />
						</Field>
					</>
				) : (
					<Field label="Amount off" htmlFor="disc-amt">
						<MoneyInput id="disc-amt" value={value} onChange={(next) => setValue(Math.min(base, next))} autoFocus />
					</Field>
				)}
			</div>
			<div className={clsx("mt-4 flex items-center justify-between rounded-xl px-4 py-3 text-sm", needsPin ? "bg-warn-soft text-[#92400e]" : "bg-slate-100 text-ink-2")}>
				<span>{needsPin ? `Above ${limit}%: needs a manager PIN` : "Customer saves"}</span>
				<span className="money text-base font-bold">
					{rp(amount)} ({percent.toFixed(0)}%)
				</span>
			</div>
		</Dialog>
	);
}

/** Parked tickets for this outlet. */
export function HeldDialog({ held, onClose, onResume, onDelete }: { held: HeldOrder[]; onClose: () => void; onResume: (order: HeldOrder) => void; onDelete: (order: HeldOrder) => void }) {
	const catalog = useCatalog();
	return (
		<Dialog open onClose={onClose} title="Held orders" description="Tickets parked at this outlet, newest first" variant="responsive-right" width="28rem">
			{held.length === 0 ? (
				<EmptyState icon={PauseCircle} title="No held orders">
					Use Hold to park a ticket while a guest decides or waits for a friend. It stays here until you resume it.
				</EmptyState>
			) : (
				<ul className="space-y-3">
					{held.map((order) => {
						const items = order.cart.lines.reduce((sum, line) => sum + line.qty, 0);
						const value = order.cart.lines.reduce((sum, line) => {
							const product = catalog.productMap.get(line.productId);
							return sum + ((product?.price ?? 0) + line.modifiers.reduce((acc, modifier) => acc + modifier.price, 0)) * line.qty;
						}, 0);
						return (
							<li key={order.id} className="rounded-xl border border-line bg-white p-4 shadow-card">
								<div className="flex items-start justify-between gap-3">
									<div className="min-w-0">
										<p className="font-semibold text-ink">{order.label}</p>
										<p className="mt-0.5 flex items-center gap-1.5 text-[13px] text-ink-3">
											<Clock3 aria-hidden className="size-3.5" />
											Held {relativeTime(order.at)} by {catalog.staffMap.get(order.staffId)?.name.split(" ")[0]}
										</p>
									</div>
									<span className="money text-[15px] font-bold text-ink">{rp(value)}</span>
								</div>
								<p className="mt-2 line-clamp-2 text-sm text-ink-2">
									{num(items)} items: {order.cart.lines.map((line) => `${line.qty}x ${catalog.productMap.get(line.productId)?.name ?? ""}`).join(", ")}
								</p>
								<div className="mt-3 flex gap-2">
									<Button variant="primary" size="sm" icon={Play} onClick={() => onResume(order)}>
										Resume
									</Button>
									<Button variant="ghost" size="sm" icon={Trash2} onClick={() => onDelete(order)}>
										Discard
									</Button>
								</div>
							</li>
						);
					})}
				</ul>
			)}
		</Dialog>
	);
}

/** Shown after payment: change due, the receipt and the next action. */
export function SaleCompleteDialog({ order, onClose }: { order: Order; onClose: () => void }) {
	const toast = useToast();
	const customer = useLiveQuery(() => (order.customerId ? db.customers.get(order.customerId) : undefined), [order.customerId]);
	const change = order.payments.reduce((sum, payment) => sum + (payment.change ?? 0), 0);
	const methods = useMemo(() => order.payments.map((payment) => `${PAYMENT_LABEL[payment.method]}${payment.provider ? ` ${payment.provider}` : ""}`).join(" + "), [order.payments]);
	return (
		<Dialog
			open
			onClose={onClose}
			title="Payment complete"
			description={`${order.no} at ${fmtTime(order.at)}, paid by ${methods}`}
			variant="responsive"
			width="52rem"
			bodyClassName="p-0"
			footer={
				<div className="grid grid-cols-2 gap-2 sm:flex sm:justify-end">
					<Button icon={Printer} onClick={() => window.print()}>
						Print receipt
					</Button>
					<Button
						icon={Mail}
						disabled={!customer}
						onClick={() => toast({ title: "E-receipt queued", description: `Demo only: nothing is sent to ${customer?.email ?? "the customer"}.`, tone: "info" })}
					>
						Email receipt
					</Button>
					<Button variant="primary" onClick={onClose} autoFocus className="col-span-2 sm:col-span-1">
						New sale
					</Button>
				</div>
			}
		>
			<PrintReceipt order={order} />
			<div className="grid md:grid-cols-[minmax(0,1fr)_auto]">
				<div className="p-5 md:p-6">
					<div className="flex items-center gap-3">
						<span className="grid size-14 animate-pop place-items-center rounded-full bg-brand-soft text-brand-strong">
							<CheckCircle2 aria-hidden className="size-8" />
						</span>
						<div>
							<p className="text-sm font-medium text-ink-3">Total paid</p>
							<p className="money text-money-xl font-bold text-ink">{rp(order.total)}</p>
						</div>
					</div>
					{change > 0 && (
						<div className="mt-5 rounded-2xl bg-ink px-5 py-4 text-white">
							<p className="text-sm text-slate-300">Give change</p>
							<p className="money text-4xl font-bold tracking-tight">{rp(change)}</p>
						</div>
					)}
					<dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
						<div className="rounded-xl bg-slate-50 p-3">
							<dt className="text-ink-3">Items</dt>
							<dd className="money mt-0.5 font-semibold text-ink">{num(order.lines.reduce((sum, line) => sum + line.qty, 0))}</dd>
						</div>
						<div className="rounded-xl bg-slate-50 p-3">
							<dt className="text-ink-3">Saved</dt>
							<dd className="money mt-0.5 font-semibold text-ink">{rp(order.discountTotal)}</dd>
						</div>
						{customer && (
							<div className="col-span-2 rounded-xl bg-brand-soft p-3">
								<dt className="text-brand-deep">Points for {customer.name}</dt>
								<dd className="money mt-0.5 font-semibold text-brand-deep">
									+{num(order.pointsEarned)} earned{order.pointsRedeemed ? `, ${num(order.pointsRedeemed)} redeemed` : ""}, balance {num(customer.points)}
								</dd>
							</div>
						)}
					</dl>
					<p className="mt-5 text-[13px] text-ink-3">Demo sale: stock, loyalty, the shift drawer and reports were updated in this browser. No money moved.</p>
				</div>
				<div className="border-t border-line bg-slate-100 p-5 md:border-t-0 md:border-l md:p-6">
					<p className="mb-3 text-center text-[13px] font-medium text-ink-3">Receipt preview, 80 mm</p>
					<div className="mx-auto w-fit shadow-raised">
						<Receipt order={order} />
					</div>
				</div>
			</div>
		</Dialog>
	);
}
