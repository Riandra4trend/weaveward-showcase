import { clsx } from "clsx";
import { useLiveQuery } from "dexie-react-hooks";
import { CalendarClock, Clock, MapPin, Pencil, Plus, ReceiptText, Sparkles, Tag, Trash2, Zap } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { type Catalog, useCatalog } from "../db/hooks";
import { db, type Promotion } from "../db/schema";
import { Page } from "../layout/AppShell";
import { addDays, num, rp, rpCompact } from "../lib/format";
import { isPromoLive } from "../lib/pricing";
import { useSession } from "../state/session";
import { ConfirmDialog, useToast } from "../ui/overlay";
import { Badge, Button, Card, EmptyState, IconButton, PageHeader, Segmented, Skeleton, Stat, Switch } from "../ui/primitives";
import { PromotionEditor } from "./promotions/PromotionEditor";
import { DAY_LONG, DAY_ORDER, DAY_SHORT, daysLabel, regularBundlePrice, TYPE_META, windowLabel } from "./promotions/shared";

type Impact = Record<string, { orders: number; amount: number }>;
type Filter = "all" | "live" | "active" | "paused";

/** Re-renders every 30 seconds so Live now badges follow the clock. */
function useNow(): number {
	const [now, setNow] = useState(Date.now);
	useEffect(() => {
		const timer = window.setInterval(() => setNow(Date.now()), 30_000);
		return () => window.clearInterval(timer);
	}, []);
	return now;
}

function liveAnywhere(promo: Promotion, now: number): boolean {
	return promo.outlets.some((outletId) => isPromoLive(promo, outletId, now));
}

function ruleSummary(promo: Promotion, catalog: Catalog): { headline: string; detail?: string } {
	if (promo.type === "happy-hour") {
		return { headline: `${promo.percent ?? 0}% off`, detail: `Every item in ${catalog.categoryMap.get(promo.categoryId ?? "")?.name ?? "the chosen category"}` };
	}
	if (promo.type === "bxgy") {
		const names = (promo.productIds ?? []).map((id) => catalog.productMap.get(id)?.name ?? id);
		return { headline: `Buy ${promo.buyQty ?? 2}, get ${promo.getQty ?? 1} free`, detail: names.length ? names.join(", ") : "No products picked yet" };
	}
	const slots = promo.slots ?? [];
	const regular = regularBundlePrice(slots, catalog.products);
	return {
		headline: `${rp(promo.bundlePrice ?? 0)} bundle`,
		detail: `${slots.map((slot) => slot.label).join(" + ")}${regular > (promo.bundlePrice ?? 0) ? `. Regular from ${rp(regular)}` : ""}`,
	};
}

export default function Promotions() {
	const catalog = useCatalog();
	const session = useSession();
	const toast = useToast();
	const now = useNow();
	const promotions = useLiveQuery(() => db.promotions.toArray(), []);
	const impact = useLiveQuery(async () => {
		const orders = await db.orders.where("at").aboveOrEqual(addDays(Date.now(), -30)).toArray();
		const result: Impact = {};
		for (const order of orders) {
			for (const promo of order.promos) {
				const entry = (result[promo.id] ??= { orders: 0, amount: 0 });
				entry.orders += 1;
				entry.amount += promo.amount;
			}
		}
		return result;
	}, []);
	const [filter, setFilter] = useState<Filter>("all");
	const [editing, setEditing] = useState<Promotion | "new" | null>(null);
	const [deleting, setDeleting] = useState<Promotion | null>(null);

	const sorted = useMemo(
		() => [...(promotions ?? [])].sort((a, b) => Number(liveAnywhere(b, now)) - Number(liveAnywhere(a, now)) || Number(b.active) - Number(a.active) || a.name.localeCompare(b.name)),
		[promotions, now],
	);
	const visible = sorted.filter((promo) => (filter === "live" ? liveAnywhere(promo, now) : filter === "active" ? promo.active : filter === "paused" ? !promo.active : true));
	const totals = Object.values(impact ?? {}).reduce((sum, item) => ({ orders: sum.orders + item.orders, amount: sum.amount + item.amount }), { orders: 0, amount: 0 });
	const liveHere = sorted.filter((promo) => isPromoLive(promo, session.outletId, now)).length;

	async function toggle(promo: Promotion, active: boolean) {
		try {
			await db.promotions.put({ ...promo, active });
			toast({ title: active ? `${promo.name} is active` : `${promo.name} is paused`, description: active ? "It applies automatically during its schedule" : "The register stops applying it right away", tone: "success" });
		} catch (failure) {
			toast({ title: "Could not update the promotion", description: failure instanceof Error ? failure.message : undefined, tone: "error" });
		}
	}

	async function remove() {
		if (!deleting) return;
		const name = deleting.name;
		try {
			await db.promotions.delete(deleting.id);
			toast({ title: "Promotion deleted", description: `${name} no longer applies. Past orders keep their discount.`, tone: "success" });
		} catch (failure) {
			toast({ title: "Could not delete the promotion", description: failure instanceof Error ? failure.message : undefined, tone: "error" });
		}
		setDeleting(null);
	}

	return (
		<Page>
			<PageHeader
				title="Promotions"
				description="Happy hours, buy X get Y deals and bundles for both outlets. Discounts are calculated by the register, so cashiers never key them in."
				actions={
					<Button variant="primary" icon={Plus} onClick={() => setEditing("new")}>
						New promotion
					</Button>
				}
			/>

			<div className="mt-6 grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
				{promotions && impact ? (
					<>
						<Stat label={`Live at ${catalog.outletMap.get(session.outletId)?.shortName ?? "this outlet"}`} value={num(liveHere)} icon={Zap} hint={liveHere ? "Applying to carts right now" : "None in schedule right now"} />
						<Stat label="Active promotions" value={`${num(sorted.filter((promo) => promo.active).length)} of ${num(sorted.length)}`} icon={Tag} hint="Paused ones never apply" />
						<Stat label="Orders with a promo" value={num(totals.orders)} icon={ReceiptText} hint="Last 30 days, both outlets" />
						<Stat label="Discount given" value={rpCompact(totals.amount)} icon={Sparkles} hint="Last 30 days, both outlets" />
					</>
				) : (
					Array.from({ length: 4 }, (_, index) => <Skeleton key={index} className="h-[7.5rem] rounded-card" />)
				)}
			</div>

			<Card className="mt-6 overflow-hidden" aria-labelledby="promo-how">
				<div className="flex flex-col gap-4 p-4 md:flex-row md:items-center md:p-5">
					<span className="grid size-11 shrink-0 place-items-center rounded-card bg-brand-soft text-brand-strong">
						<Zap aria-hidden className="size-5" />
					</span>
					<div className="min-w-0 flex-1">
						<h2 id="promo-how" className="text-base font-semibold text-ink">
							Promotions apply automatically in the register
						</h2>
						<p className="mt-0.5 text-sm text-ink-3">
							The pricing engine reads these promotions on every cart change. When a promotion is active, in its time window and set for the outlet, it is applied in this order: happy hours first, then buy X get Y, then bundles. Lines with a manual discount are left alone, and the receipt lists every promotion used.
						</p>
					</div>
				</div>
			</Card>

			<div className="mt-6 flex flex-wrap items-center justify-between gap-3">
				<h2 className="text-base font-semibold text-ink">All promotions</h2>
				<div className="no-scrollbar max-w-full overflow-x-auto">
					<Segmented
						label="Filter promotions"
						value={filter}
						onChange={setFilter}
						options={[
							{ value: "all", label: "All" },
							{ value: "live", label: "Live now" },
							{ value: "active", label: "Active" },
							{ value: "paused", label: "Paused" },
						]}
					/>
				</div>
			</div>

			{!promotions ? (
				<div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
					{Array.from({ length: 3 }, (_, index) => (
						<Skeleton key={index} className="h-80 rounded-card" />
					))}
				</div>
			) : visible.length === 0 ? (
				<Card className="mt-4">
					<EmptyState
						icon={Tag}
						title={sorted.length === 0 ? "No promotions yet" : "Nothing matches this filter"}
						action={
							<Button variant="primary" icon={Plus} onClick={() => setEditing("new")}>
								New promotion
							</Button>
						}
					>
						{sorted.length === 0 ? "Create a happy hour, a buy X get Y deal or a bundle. The register applies it on its own." : filter === "live" ? "No promotion is in its time window right now." : "Try another filter."}
					</EmptyState>
				</Card>
			) : (
				<ul className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
					{visible.map((promo) => (
						<li key={promo.id} className="min-w-0">
							<PromotionCard
								promo={promo}
								live={liveAnywhere(promo, now)}
								impact={impact?.[promo.id]}
								impactReady={Boolean(impact)}
								catalog={catalog}
								onToggle={(active) => toggle(promo, active)}
								onEdit={() => setEditing(promo)}
								onDelete={() => setDeleting(promo)}
							/>
						</li>
					))}
				</ul>
			)}

			{editing && <PromotionEditor promotion={editing === "new" ? undefined : editing} onClose={() => setEditing(null)} />}
			<ConfirmDialog open={Boolean(deleting)} onClose={() => setDeleting(null)} onConfirm={remove} title="Delete promotion" confirmLabel="Delete promotion" tone="danger">
				<p>
					Delete <strong className="font-semibold text-ink">{deleting?.name}</strong>? The register stops applying it immediately. Orders that already used it keep their discount and stay in the reports.
				</p>
				<p className="mt-2 text-sm text-ink-3">To stop it for a while instead, switch it off and keep the setup.</p>
			</ConfirmDialog>
		</Page>
	);
}

function PromotionCard({
	promo,
	live,
	impact,
	impactReady,
	catalog,
	onToggle,
	onEdit,
	onDelete,
}: {
	promo: Promotion;
	live: boolean;
	impact?: { orders: number; amount: number };
	impactReady: boolean;
	catalog: Catalog;
	onToggle: (active: boolean) => void;
	onEdit: () => void;
	onDelete: () => void;
}) {
	const meta = TYPE_META[promo.type];
	const rule = ruleSummary(promo, catalog);
	const titleId = `promo-${promo.id}`;
	return (
		<Card as="article" className={clsx("flex h-full flex-col transition-shadow hover:shadow-raised", !promo.active && "bg-slate-50/60")} aria-labelledby={titleId}>
			<div className="flex items-start gap-3 px-4 pt-4 md:px-5 md:pt-5">
				<span className={clsx("grid size-10 shrink-0 place-items-center rounded-lg ring-1 ring-inset", meta.tile)}>
					<meta.icon aria-hidden className="size-5" />
				</span>
				<div className="min-w-0 flex-1">
					<p className="text-[13px] font-medium text-ink-3">{meta.label}</p>
					<h3 id={titleId} className="truncate text-base font-semibold text-ink">
						{promo.name}
					</h3>
				</div>
				{live ? (
					<Badge tone="brand" className="shrink-0">
						<span aria-hidden className="relative flex size-1.5">
							<span className="absolute inline-flex size-full animate-ping rounded-full bg-brand opacity-75" />
							<span className="relative inline-flex size-1.5 rounded-full bg-brand" />
						</span>
						Live now
					</Badge>
				) : promo.active ? (
					<Badge tone="info" className="shrink-0">
						Scheduled
					</Badge>
				) : (
					<Badge className="shrink-0">Paused</Badge>
				)}
			</div>

			{promo.description && <p className="mt-2 line-clamp-2 px-4 text-sm text-ink-3 md:px-5">{promo.description}</p>}

			<div className="mx-4 mt-3 rounded-control bg-slate-50 px-3 py-2.5 ring-1 ring-line ring-inset md:mx-5">
				<p className="money text-[15px] font-semibold text-ink">{rule.headline}</p>
				{rule.detail && <p className="mt-0.5 line-clamp-2 text-[13px] text-ink-3">{rule.detail}</p>}
			</div>

			<dl className="mt-3 space-y-2.5 px-4 text-sm md:px-5">
				<div className="flex items-center gap-2">
					<dt className="sr-only">Days</dt>
					<CalendarClock aria-hidden className="size-4 shrink-0 text-ink-4" />
					<dd className="flex flex-wrap gap-1">
						<span className="sr-only">{daysLabel(promo.days)}</span>
						{DAY_ORDER.map((day) => (
							<span
								key={day}
								aria-hidden
								title={DAY_LONG[day]}
								className={clsx("grid h-6 min-w-7 place-items-center rounded-md px-1 text-[11px] font-semibold", promo.days.includes(day) ? "bg-brand-soft text-brand-deep" : "bg-slate-100 text-ink-3 line-through")}
							>
								{DAY_SHORT[day]?.slice(0, 2)}
							</span>
						))}
					</dd>
				</div>
				<div className="flex items-center gap-2">
					<dt className="sr-only">Time window</dt>
					<Clock aria-hidden className="size-4 shrink-0 text-ink-4" />
					<dd className="money text-ink-2">{windowLabel(promo.startMinute, promo.endMinute)}</dd>
				</div>
				<div className="flex items-center gap-2">
					<dt className="sr-only">Outlets</dt>
					<MapPin aria-hidden className="size-4 shrink-0 text-ink-4" />
					<dd className="flex flex-wrap gap-1.5">
						{promo.outlets.map((id) => (
							<Badge key={id}>{catalog.outletMap.get(id)?.shortName ?? id}</Badge>
						))}
					</dd>
				</div>
			</dl>

			<div className="mx-4 mt-4 mb-4 grid grid-cols-2 gap-px overflow-hidden rounded-control border border-line bg-line md:mx-5">
				<div className="bg-white px-3 py-2">
					<p className="text-[12px] text-ink-3">Orders, 30 days</p>
					{impactReady ? <p className="money font-semibold text-ink">{num(impact?.orders ?? 0)}</p> : <Skeleton className="mt-1 h-5 w-12" />}
				</div>
				<div className="bg-white px-3 py-2">
					<p className="text-[12px] text-ink-3">Discount, 30 days</p>
					{impactReady ? <p className="money font-semibold text-ink">{rp(impact?.amount ?? 0)}</p> : <Skeleton className="mt-1 h-5 w-20" />}
				</div>
			</div>

			<div className="mt-auto flex items-center gap-2 border-t border-line px-4 py-3 md:px-5">
				<div className="min-w-0 flex-1">
					<Switch checked={promo.active} onChange={onToggle} label="Active" />
				</div>
				<span aria-hidden className="h-6 w-px bg-line" />
				<IconButton icon={Pencil} label={`Edit ${promo.name}`} onClick={onEdit} />
				<IconButton icon={Trash2} label={`Delete ${promo.name}`} onClick={onDelete} className="hover:bg-danger-soft hover:text-danger" />
			</div>
		</Card>
	);
}
