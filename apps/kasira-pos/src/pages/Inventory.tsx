import { useLiveQuery } from "dexie-react-hooks";
import { ClipboardCheck, Coins, PackageX, Plus, TriangleAlert, Truck } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router";
import { useCatalog } from "../db/hooks";
import { db, type OutletId } from "../db/schema";
import { Page } from "../layout/AppShell";
import { num, rp, rpCompact } from "../lib/format";
import { useSession } from "../state/session";
import { Button, MQ, PageHeader, Skeleton, Stat, Tabs, useMediaQuery } from "../ui/primitives";
import { OUTLET_NAME, OutletSwitch, stockStatus, useStockItems, useStockLevels } from "./inventory/common";
import { CountsTab } from "./inventory/CountsTab";
import { LedgerTab } from "./inventory/LedgerTab";
import { StockTab } from "./inventory/StockTab";
import { TransfersTab } from "./inventory/TransfersTab";

type Tab = "stock" | "transfers" | "counts" | "ledger";

export default function Inventory() {
	const session = useSession();
	const catalog = useCatalog();
	const xl = useMediaQuery(MQ.xl);
	const [outletId, setOutletId] = useState<OutletId>(session.outletId);
	const [tab, setTab] = useState<Tab>("stock");
	const [creating, setCreating] = useState(false);
	const { items, itemMap } = useStockItems(catalog);
	const levels = useStockLevels(outletId);
	const inTransit = useLiveQuery(() => db.transfers.where("status").equals("sent").toArray(), []);

	const summary = useMemo(() => {
		if (!levels) return undefined;
		let value = 0;
		let low = 0;
		let out = 0;
		for (const item of items) {
			const level = levels.get(item.id);
			const qty = level?.qty ?? 0;
			value += Math.max(0, qty) * item.cost;
			const status = stockStatus(qty, level?.threshold ?? 0);
			if (status === "low") low += 1;
			if (status === "out") out += 1;
		}
		return { value, low, out };
	}, [items, levels]);

	const transit = (inTransit ?? []).filter((transfer) => transfer.from === outletId || transfer.to === outletId);
	const incoming = transit.filter((transfer) => transfer.to === outletId).length;
	const ready = catalog.ready && summary;

	const action =
		tab === "transfers" ? (
			<Button variant="primary" icon={Plus} onClick={() => setCreating(true)}>
				New transfer
			</Button>
		) : tab === "counts" ? (
			<Button variant="primary" icon={ClipboardCheck} onClick={() => setCreating(true)}>
				Start count
			</Button>
		) : tab === "stock" && session.can("purchasing.manage") ? (
			<Link
				to="/purchasing"
				className="inline-flex h-11 items-center gap-2 rounded-control border border-line-strong bg-white px-4 text-[15px] font-semibold text-ink-2 shadow-xs transition-colors hover:border-slate-400 hover:bg-slate-50 xl:h-10 xl:text-sm"
			>
				<Truck aria-hidden className="size-[18px]" />
				Purchase orders
			</Link>
		) : null;

	return (
		<Page>
			<PageHeader
				title="Inventory"
				description={`Ingredients and retail stock at ${OUTLET_NAME[outletId]}, with transfers, counts and the full movement ledger.`}
				actions={
					<>
						<OutletSwitch value={outletId} onChange={setOutletId} />
						{action}
					</>
				}
			/>

			<div className="mt-5 grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
				{ready ? (
					<>
						<Stat label="Stock value" value={xl ? rp(summary.value) : rpCompact(summary.value)} hint="At moving-average cost" icon={Coins} />
						<Stat label="Low stock" value={num(summary.low)} hint="At or under the reorder point" icon={TriangleAlert} />
						<Stat label="Out of stock" value={num(summary.out)} hint={summary.out ? "Reorder or transfer today" : "Everything is available"} icon={PackageX} />
						<Stat label="In transit" value={num(transit.length)} hint={`${incoming} incoming to ${OUTLET_NAME[outletId]}`} icon={Truck} />
					</>
				) : (
					[0, 1, 2, 3].map((index) => <Skeleton key={index} className="h-32 rounded-card" />)
				)}
			</div>

			<div className="mt-6">
				<Tabs
					label="Inventory sections"
					value={tab}
					onChange={(next) => {
						setTab(next);
						setCreating(false);
					}}
					tabs={[
						{ value: "stock", label: "Stock", count: summary ? summary.low + summary.out : undefined },
						{ value: "transfers", label: "Transfers", count: transit.length || undefined },
						{ value: "counts", label: "Counts" },
						{ value: "ledger", label: "Ledger" },
					]}
				/>
			</div>
			<div role="tabpanel" aria-label={tab === "stock" ? "Stock" : tab === "transfers" ? "Transfers" : tab === "counts" ? "Counts" : "Ledger"} className="mt-5">
				{tab === "stock" && <StockTab outletId={outletId} items={items} levels={levels} />}
				{tab === "transfers" && <TransfersTab outletId={outletId} items={items} itemMap={itemMap} createOpen={creating} onCreateClose={() => setCreating(false)} />}
				{tab === "counts" && <CountsTab outletId={outletId} items={items} itemMap={itemMap} createOpen={creating} onCreateClose={() => setCreating(false)} />}
				{tab === "ledger" && <LedgerTab outletId={outletId} items={items} itemMap={itemMap} />}
			</div>
		</Page>
	);
}
