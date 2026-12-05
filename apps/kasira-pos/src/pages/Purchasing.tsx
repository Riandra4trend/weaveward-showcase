import { useLiveQuery } from "dexie-react-hooks";
import { CalendarClock, FilePen, PackageCheck, Plus, Truck } from "lucide-react";
import { useState } from "react";
import { useCatalog } from "../db/hooks";
import { db } from "../db/schema";
import { Page } from "../layout/AppShell";
import { num, rp, rpCompact } from "../lib/format";
import { Button, MQ, PageHeader, Skeleton, Stat, Tabs, useMediaQuery } from "../ui/primitives";
import { OrdersTab } from "./purchasing/OrdersTab";
import { isOpen, isOverdue, poOutstanding } from "./purchasing/po";
import { SuppliersTab } from "./purchasing/SuppliersTab";

type Tab = "orders" | "suppliers";

export default function Purchasing() {
	const catalog = useCatalog();
	const xl = useMediaQuery(MQ.xl);
	const [tab, setTab] = useState<Tab>("orders");
	const [creating, setCreating] = useState(false);
	const orders = useLiveQuery(() => db.purchaseOrders.toArray(), []);

	const open = (orders ?? []).filter(isOpen);
	const openValue = open.reduce((sum, po) => sum + poOutstanding(po), 0);
	const drafts = (orders ?? []).filter((po) => po.status === "draft").length;
	const overdue = open.filter((po) => isOverdue(po)).length;
	const since = Date.now() - 30 * 86_400_000;
	const received = (orders ?? [])
		.filter((po) => (po.receivedAt ?? 0) >= since)
		.reduce((sum, po) => sum + po.lines.reduce((total, line) => total + line.received * line.unitCost, 0), 0);
	const money = (value: number) => (xl ? rp(value) : rpCompact(value));

	return (
		<Page>
			<PageHeader
				title="Purchasing"
				description="Purchase orders and suppliers. Receiving goods raises stock and re-weights moving-average cost."
				actions={
					<Button variant="primary" icon={Plus} onClick={() => setCreating(true)} disabled={!catalog.ready}>
						{tab === "orders" ? "New purchase order" : "New supplier"}
					</Button>
				}
			/>

			<div className="mt-5 grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
				{orders && catalog.ready ? (
					<>
						<Stat label="Open orders" value={money(openValue)} hint={`${open.length} orders awaiting delivery`} icon={Truck} />
						<Stat label="Overdue" value={num(overdue)} hint={overdue ? "Past their expected date" : "Every delivery is on time"} icon={CalendarClock} />
						<Stat label="Drafts" value={num(drafts)} hint="Not yet sent to suppliers" icon={FilePen} />
						<Stat label="Received, 30 days" value={money(received)} hint="Goods booked into stock" icon={PackageCheck} />
					</>
				) : (
					[0, 1, 2, 3].map((index) => <Skeleton key={index} className="h-32 rounded-card" />)
				)}
			</div>

			<div className="mt-6">
				<Tabs
					label="Purchasing sections"
					value={tab}
					onChange={(next) => {
						setTab(next);
						setCreating(false);
					}}
					tabs={[
						{ value: "orders", label: "Purchase orders", count: orders?.length },
						{ value: "suppliers", label: "Suppliers", count: catalog.ready ? catalog.suppliers.length : undefined },
					]}
				/>
			</div>
			<div role="tabpanel" aria-label={tab === "orders" ? "Purchase orders" : "Suppliers"} className="mt-5">
				{tab === "orders" && <OrdersTab createOpen={creating} onCreateClose={() => setCreating(false)} />}
				{tab === "suppliers" && <SuppliersTab createOpen={creating} onCreateClose={() => setCreating(false)} />}
			</div>
		</Page>
	);
}
