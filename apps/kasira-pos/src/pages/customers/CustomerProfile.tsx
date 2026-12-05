import { clsx } from "clsx";
import { useLiveQuery } from "dexie-react-hooks";
import { Cake, Coins, Gift, Mail, MapPin, Phone, ReceiptText, SlidersHorizontal, Sparkles, StickyNote } from "lucide-react";
import { type FormEvent, useMemo, useState } from "react";
import { useCatalog } from "../../db/hooks";
import { type Customer, db, type Order } from "../../db/schema";
import { fmtDate, fmtDateTime, num, relativeTime, rp } from "../../lib/format";
import { useSession } from "../../state/session";
import { Dialog, useToast } from "../../ui/overlay";
import { Avatar, Badge, Button, EmptyState, Field, Input, ProductThumb, Segmented, Skeleton, Tabs } from "../../ui/primitives";
import { tierFor } from "../register/dialogs";
import { adjustPoints, type PointAdjustment, tierProgress, usePointAdjustments } from "./loyalty";

const STATUS: Record<Order["status"], { label: string; tone: "brand" | "warn" | "danger" }> = {
	paid: { label: "Paid", tone: "brand" },
	"partially-refunded": { label: "Part refunded", tone: "warn" },
	refunded: { label: "Refunded", tone: "danger" },
};

const birthdayFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long" });

interface LedgerRow {
	id: string;
	at: number;
	delta: number;
	title: string;
	detail: string;
	balance: number;
}

function buildLedger(customer: Customer, orders: Order[], adjustments: PointAdjustment[], staffName: (id: string) => string): LedgerRow[] {
	const events: Omit<LedgerRow, "balance">[] = [];
	for (const order of orders) {
		if (order.pointsEarned > 0) events.push({ id: `${order.id}-earn`, at: order.at, delta: order.pointsEarned, title: "Earned", detail: `Order ${order.no}, ${rp(order.total)}` });
		if (order.pointsRedeemed > 0) events.push({ id: `${order.id}-redeem`, at: order.at, delta: -order.pointsRedeemed, title: "Redeemed", detail: `Order ${order.no}` });
		for (const refund of order.refunds) {
			if (refund.pointsReversed > 0) events.push({ id: `${refund.id}-reverse`, at: refund.at, delta: -refund.pointsReversed, title: "Reversed on refund", detail: `Order ${order.no}, ${refund.reason}` });
		}
	}
	for (const item of adjustments) {
		if (item.delta !== 0) events.push({ id: item.id, at: item.at, delta: item.delta, title: "Manual adjustment", detail: `${item.reason}, by ${staffName(item.staffId)}` });
	}
	events.sort((a, b) => a.at - b.at);
	const opening = customer.points - events.reduce((sum, event) => sum + event.delta, 0);
	if (opening !== 0) {
		events.unshift({
			id: "opening",
			at: customer.joinedAt,
			delta: opening,
			title: opening > 0 ? "Carried over" : "Balance correction",
			detail: opening > 0 ? "Points from the paper stamp card" : "Balance kept at zero after reversals",
		});
	}
	let balance = 0;
	return events.map((event) => {
		balance += event.delta;
		return { ...event, balance };
	});
}

export function CustomerProfile({ customerId, onClose }: { customerId: string | null; onClose: () => void }) {
	const customer = useLiveQuery(async () => (customerId ? ((await db.customers.get(customerId)) ?? null) : null), [customerId]);
	return (
		<Dialog
			open={Boolean(customerId)}
			onClose={onClose}
			title={customer?.name ?? "Customer"}
			description={customer ? `Member since ${fmtDate(customer.joinedAt)}` : "Loading profile"}
			variant="responsive-right"
			width="40rem"
			bodyClassName="px-0 py-0"
		>
			{customer ? (
				<ProfileBody customer={customer} />
			) : customer === null ? (
				<EmptyState icon={ReceiptText} title="Customer not found">
					This profile may have been removed on another device.
				</EmptyState>
			) : (
				<div className="space-y-4 p-5">
					<Skeleton className="h-16 w-full" />
					<Skeleton className="h-24 w-full" />
					<Skeleton className="h-40 w-full" />
				</div>
			)}
		</Dialog>
	);
}

function ProfileBody({ customer }: { customer: Customer }) {
	const catalog = useCatalog();
	const session = useSession();
	const { config } = catalog;
	const orders = useLiveQuery(async () => (await db.orders.where("customerId").equals(customer.id).toArray()).sort((a, b) => b.at - a.at), [customer.id]);
	const adjustments = usePointAdjustments(customer.id);
	const [tab, setTab] = useState<"orders" | "points">("orders");
	const [limit, setLimit] = useState(12);
	const [adjusting, setAdjusting] = useState(false);
	const tier = tierFor(customer.totalSpent);
	const progress = tierProgress(customer.totalSpent);
	const canAdjust = session.can("settings.manage") || session.role === "manager";
	const outlet = catalog.outletMap.get(customer.favouriteOutlet);

	const favourites = useMemo(() => {
		const tally = new Map<string, { productId: string; name: string; categoryId: string; qty: number }>();
		for (const order of orders ?? []) {
			for (const line of order.lines) {
				const qty = line.qty - line.refundedQty;
				if (qty <= 0) continue;
				const entry = tally.get(line.productId) ?? { productId: line.productId, name: line.name, categoryId: line.categoryId, qty: 0 };
				entry.qty += qty;
				tally.set(line.productId, entry);
			}
		}
		return [...tally.values()].sort((a, b) => b.qty - a.qty).slice(0, 4);
	}, [orders]);

	const ledger = useMemo(
		() => (orders && adjustments ? buildLedger(customer, orders, adjustments, (id) => catalog.staffMap.get(id)?.name ?? "staff").reverse() : undefined),
		[customer, orders, adjustments, catalog.staffMap],
	);

	const birthday = customer.birthday?.split("-").map(Number);
	const contact = [
		{ icon: Phone, label: "Phone", value: <a className="font-medium text-brand-strong hover:underline" href={`tel:${customer.phone.replace(/\s/g, "")}`}>{customer.phone}</a> },
		{
			icon: Mail,
			label: "Email",
			value: customer.email ? (
				<a className="break-all font-medium text-brand-strong hover:underline" href={`mailto:${customer.email}`}>
					{customer.email}
				</a>
			) : (
				<span className="text-ink-3">Not given</span>
			),
		},
		{ icon: MapPin, label: "Favourite outlet", value: outlet?.name ?? customer.favouriteOutlet },
		{ icon: Cake, label: "Birthday", value: birthday?.[0] && birthday[1] ? birthdayFmt.format(new Date(2000, birthday[1] - 1, birthday[0])) : <span className="text-ink-3">Not given</span> },
	];

	return (
		<div className="pb-6">
			<div className="flex items-center gap-4 border-b border-line bg-gradient-to-br from-brand-soft via-white to-white px-4 py-5 md:px-5">
				<Avatar name={customer.name} className="size-14 text-lg" />
				<div className="min-w-0">
					<p className="truncate text-lg font-semibold text-ink">{customer.name}</p>
					<div className="mt-1 flex flex-wrap items-center gap-2">
						<Badge tone={tier.tone}>{tier.name} member</Badge>
						<span className="text-sm text-ink-3">{customer.lastVisit ? `Last visit ${relativeTime(customer.lastVisit)}` : "No visits yet"}</span>
					</div>
				</div>
			</div>

			<div className="space-y-6 px-4 pt-5 md:px-5">
				<section aria-labelledby="profile-contact">
					<h3 id="profile-contact" className="sr-only">
						Contact
					</h3>
					<dl className="grid gap-3 sm:grid-cols-2">
						{contact.map((item) => (
							<div key={item.label} className="flex min-w-0 items-start gap-3">
								<span className="grid size-9 shrink-0 place-items-center rounded-full bg-slate-100 text-ink-3">
									<item.icon aria-hidden className="size-4" />
								</span>
								<div className="min-w-0 text-[15px]">
									<dt className="text-[13px] text-ink-3">{item.label}</dt>
									<dd className="text-ink">{item.value}</dd>
								</div>
							</div>
						))}
					</dl>
					{customer.note && (
						<p className="mt-3 flex items-start gap-2 rounded-control bg-warn-soft px-3 py-2.5 text-sm text-[#92400e]">
							<StickyNote aria-hidden className="mt-0.5 size-4 shrink-0" />
							{customer.note}
						</p>
					)}
				</section>

				<section aria-labelledby="profile-stats">
					<h3 id="profile-stats" className="sr-only">
						Stats
					</h3>
					<dl className="grid grid-cols-2 gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-4">
						{[
							{ label: "Visits", value: num(customer.visits) },
							{ label: "Total spent", value: rp(customer.totalSpent) },
							{ label: "Average basket", value: rp(customer.visits ? customer.totalSpent / customer.visits : 0) },
							{ label: "Joined", value: fmtDate(customer.joinedAt) },
						].map((item) => (
							<div key={item.label} className="bg-white px-3 py-3">
								<dt className="text-[13px] text-ink-3">{item.label}</dt>
								<dd className="money mt-0.5 font-semibold text-ink">{item.value}</dd>
							</div>
						))}
					</dl>
				</section>

				<section aria-labelledby="profile-loyalty" className="rounded-card border border-line">
					<div className="flex flex-wrap items-start justify-between gap-3 px-4 pt-4">
						<div>
							<h3 id="profile-loyalty" className="flex items-center gap-2 text-base font-semibold text-ink">
								<Sparkles aria-hidden className="size-[18px] text-brand" />
								Loyalty
							</h3>
							<p className="mt-0.5 text-sm text-ink-3">
								1 point for every {rp(config.pointsEarnPer)} spent
							</p>
						</div>
						{canAdjust && (
							<Button size="sm" icon={SlidersHorizontal} onClick={() => setAdjusting(true)}>
								Adjust points
							</Button>
						)}
					</div>
					<div className="grid gap-4 px-4 pt-4 pb-4 sm:grid-cols-2">
						<div className="rounded-control bg-ink px-4 py-3.5 text-white">
							<p className="flex items-center gap-1.5 text-sm text-slate-300">
								<Coins aria-hidden className="size-4" />
								Points balance
							</p>
							<p className="money mt-1 text-kpi font-bold">{num(customer.points)}</p>
							<p className="money text-sm text-slate-300">Worth {rp(customer.points * config.pointValue)}</p>
						</div>
						<div>
							<div className="flex items-center justify-between gap-2 text-sm">
								<Badge tone={tier.tone}>{tier.name}</Badge>
								{progress.next && <span className="text-ink-3">{progress.next.name}</span>}
							</div>
							<div
								className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-100"
								role="progressbar"
								aria-label={progress.next ? `Progress to ${progress.next.name}` : "Top tier reached"}
								aria-valuemin={0}
								aria-valuemax={100}
								aria-valuenow={Math.round(progress.ratio * 100)}
							>
								<div className="h-full rounded-full bg-brand" style={{ width: `${Math.max(3, progress.ratio * 100)}%` }} />
							</div>
							<p className="mt-2 text-sm text-ink-2">
								{progress.next ? (
									<>
										Spend <span className="money font-semibold">{rp(progress.remaining)}</span> more to reach {progress.next.name}.
									</>
								) : (
									"Top tier: Lumbung members are our most loyal regulars."
								)}
							</p>
						</div>
					</div>
					<p className="flex items-start gap-2 border-t border-line bg-slate-50/70 px-4 py-3 text-sm text-ink-3">
						<Gift aria-hidden className="mt-0.5 size-4 shrink-0 text-brand-strong" />
						<span>
							Points are redeemed in the register at checkout once the balance reaches {num(config.minRedeem)} points. Each point takes {rp(config.pointValue)} off the bill and points earned on an order are reversed if it is refunded.
						</span>
					</p>
				</section>

				<section aria-labelledby="profile-favourites">
					<h3 id="profile-favourites" className="text-base font-semibold text-ink">
						Favourite products
					</h3>
					{!orders ? (
						<Skeleton className="mt-3 h-16 w-full" />
					) : favourites.length ? (
						<ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
							{favourites.map((item) => {
								const product = catalog.productMap.get(item.productId);
								return (
									<li key={item.productId} className="flex items-center gap-2.5 rounded-control border border-line p-2 sm:flex-col sm:items-start">
										<ProductThumb photo={product?.photo} name={item.name} color={catalog.categoryMap.get(item.categoryId)?.color ?? "#475569"} className="size-11 shrink-0 rounded-lg sm:size-12" />
										<div className="min-w-0">
											<p className="line-clamp-2 text-sm font-medium text-ink">{item.name}</p>
											<p className="text-[13px] text-ink-3">{num(item.qty)} bought</p>
										</div>
									</li>
								);
							})}
						</ul>
					) : (
						<p className="mt-2 text-sm text-ink-3">No purchases yet. Favourites appear after the first order.</p>
					)}
				</section>

				<section aria-label="History">
					<Tabs
						label="Customer history"
						value={tab}
						onChange={setTab}
						tabs={[
							{ value: "orders", label: "Purchases", count: orders?.length },
							{ value: "points", label: "Points ledger", count: ledger?.length },
						]}
					/>
					{tab === "orders" ? (
						!orders ? (
							<div className="mt-3 space-y-2">
								<Skeleton className="h-16 w-full" />
								<Skeleton className="h-16 w-full" />
							</div>
						) : orders.length === 0 ? (
							<EmptyState icon={ReceiptText} title="No purchases yet">
								Orders show up here once this customer is attached to a sale in the register.
							</EmptyState>
						) : (
							<>
								<ul className="divide-y divide-line">
									{orders.slice(0, limit).map((order) => {
										const items = order.lines.map((line) => `${line.qty}x ${line.name}`).join(", ");
										return (
											<li key={order.id} className="flex items-start gap-3 py-3">
												<div className="min-w-0 flex-1">
													<div className="flex flex-wrap items-center gap-2">
														<span className="money text-[15px] font-semibold text-ink">{order.no}</span>
														<Badge tone={STATUS[order.status].tone}>{STATUS[order.status].label}</Badge>
													</div>
													<p className="mt-0.5 text-[13px] text-ink-3">
														{fmtDateTime(order.at)}, {catalog.outletMap.get(order.outletId)?.shortName ?? order.outletId}
													</p>
													<p className="mt-1 line-clamp-2 text-sm text-ink-2">{items}</p>
												</div>
												<p className={clsx("money shrink-0 font-semibold", order.status === "refunded" ? "text-ink-3 line-through" : "text-ink")}>{rp(order.total)}</p>
											</li>
										);
									})}
								</ul>
								{orders.length > limit && (
									<Button block className="mt-2" onClick={() => setLimit((current) => current + 12)}>
										Show more purchases
									</Button>
								)}
							</>
						)
					) : !ledger ? (
						<Skeleton className="mt-3 h-32 w-full" />
					) : ledger.length === 0 ? (
						<EmptyState icon={Coins} title="No points activity">
							Points appear after the first order with this customer attached.
						</EmptyState>
					) : (
						<ul className="divide-y divide-line">
							{ledger.map((row) => (
								<li key={row.id} className="flex items-center gap-3 py-3">
									<span
										className={clsx(
											"money grid h-8 min-w-14 shrink-0 place-items-center rounded-full px-2 text-sm font-bold",
											row.delta > 0 ? "bg-brand-soft text-brand-deep" : "bg-danger-soft text-danger",
										)}
									>
										{row.delta > 0 ? `+${num(row.delta)}` : `-${num(-row.delta)}`}
									</span>
									<div className="min-w-0 flex-1">
										<p className="text-[15px] font-medium text-ink">{row.title}</p>
										<p className="truncate text-[13px] text-ink-3">
											{fmtDate(row.at)}, {row.detail}
										</p>
									</div>
									<p className="money shrink-0 text-right text-sm text-ink-3">
										<span className="sr-only">Balance </span>
										{num(row.balance)} pts
									</p>
								</li>
							))}
						</ul>
					)}
				</section>
			</div>
			{adjusting && <AdjustPointsDialog customer={customer} onClose={() => setAdjusting(false)} />}
		</div>
	);
}

const ADJUST_REASONS = ["Goodwill for a late order", "Birthday bonus", "Missed scan at the till", "Duplicate points removed"];

function AdjustPointsDialog({ customer, onClose }: { customer: Customer; onClose: () => void }) {
	const session = useSession();
	const toast = useToast();
	const [direction, setDirection] = useState<"add" | "deduct">("add");
	const [points, setPoints] = useState("");
	const [reason, setReason] = useState("");
	const [errors, setErrors] = useState<{ points?: string; reason?: string }>({});
	const [busy, setBusy] = useState(false);
	const amount = Math.floor(Number(points) || 0);
	const delta = direction === "add" ? amount : -amount;

	async function submit(event: FormEvent) {
		event.preventDefault();
		const next: typeof errors = {};
		if (amount <= 0) next.points = "Enter a whole number of points";
		else if (amount > 5000) next.points = "Adjust at most 5.000 points at a time";
		else if (direction === "deduct" && amount > customer.points) next.points = `Only ${num(customer.points)} points to deduct`;
		if (reason.trim().length < 3) next.reason = "Give a reason for the audit trail";
		setErrors(next);
		if (next.points || next.reason) return;
		setBusy(true);
		try {
			const applied = await adjustPoints(customer.id, delta, reason.trim(), session.staffId);
			toast({ title: "Points adjusted", description: `${applied > 0 ? "+" : ""}${num(applied)} points for ${customer.name}`, tone: "success" });
			onClose();
		} catch (failure) {
			toast({ title: "Could not adjust points", description: failure instanceof Error ? failure.message : undefined, tone: "error" });
		} finally {
			setBusy(false);
		}
	}

	return (
		<Dialog
			open
			onClose={onClose}
			title="Adjust points"
			description={`${customer.name} has ${num(customer.points)} points`}
			variant="responsive"
			width="28rem"
			footer={
				<div className="flex items-center justify-between gap-3">
					<p className="text-sm text-ink-3">
						New balance <span className="money font-semibold text-ink">{num(Math.max(0, customer.points + delta))}</span>
					</p>
					<div className="flex gap-2">
						<Button onClick={onClose}>Cancel</Button>
						<Button variant="primary" type="submit" form="adjust-points-form" disabled={busy}>
							Save
						</Button>
					</div>
				</div>
			}
		>
			<form id="adjust-points-form" onSubmit={submit} className="space-y-4">
				<Segmented
					label="Adjustment"
					value={direction}
					onChange={setDirection}
					className="w-full"
					options={[
						{ value: "add", label: "Add points" },
						{ value: "deduct", label: "Deduct points" },
					]}
				/>
				<Field label="Points" htmlFor="adjust-points" error={errors.points}>
					<Input
						id="adjust-points"
						type="number"
						inputMode="numeric"
						min={1}
						autoFocus
						value={points}
						invalid={Boolean(errors.points)}
						onChange={(event) => {
							setPoints(event.target.value);
							setErrors((current) => ({ ...current, points: undefined }));
						}}
					/>
				</Field>
				<Field label="Reason" htmlFor="adjust-reason" error={errors.reason}>
					<Input
						id="adjust-reason"
						value={reason}
						invalid={Boolean(errors.reason)}
						onChange={(event) => {
							setReason(event.target.value);
							setErrors((current) => ({ ...current, reason: undefined }));
						}}
					/>
				</Field>
				<div className="flex flex-wrap gap-2" role="group" aria-label="Quick reasons">
					{ADJUST_REASONS.map((option) => (
						<button
							key={option}
							type="button"
							aria-pressed={reason === option}
							onClick={() => {
								setReason(option);
								setErrors((current) => ({ ...current, reason: undefined }));
							}}
							className={clsx(
								"inline-flex h-10 items-center rounded-full border px-3.5 text-sm font-medium transition-colors xl:h-9",
								reason === option ? "border-brand bg-brand-soft text-brand-deep" : "border-line-strong bg-white text-ink-2 hover:bg-slate-50",
							)}
						>
							{option}
						</button>
					))}
				</div>
			</form>
		</Dialog>
	);
}
