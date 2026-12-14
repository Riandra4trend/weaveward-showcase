import { clsx } from "clsx";
import { useLiveQuery } from "dexie-react-hooks";
import { Calendar, Inbox } from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { processOrders, requestPickup } from "../../db/actions";
import { useAdminSession } from "../../db/hooks";
import { db, type Order, type OrderStatus } from "../../db/schema";
import { addDays, fmtDayTime, isoDay, num, parseIsoDay, rp, startOfDay } from "../../lib/format";
import { paymentLabel } from "../../lib/payment";
import { useToast } from "../../ui/overlay";
import { Button, Checkbox, EmptyState, Skeleton } from "../../ui/primitives";
import { CancelOrdersDialog } from "../dialogs";
import { itemCount, useNow } from "../data";
import { FilterTabs, OrderBadge, PageHeader, Pagination, SearchField, Table, tdClass, thClass } from "../ui";

type TabKey = "semua" | OrderStatus;
const PAGE = 25;
const TABS: { key: TabKey; label: string; counted?: boolean }[] = [
	{ key: "semua", label: "Semua" },
	{ key: "unpaid", label: "Menunggu bayar", counted: true },
	{ key: "processing", label: "Perlu diproses", counted: true },
	{ key: "ready", label: "Perlu dikirim", counted: true },
	{ key: "shipped", label: "Dikirim" },
	{ key: "completed", label: "Selesai" },
	{ key: "cancelled", label: "Dibatalkan" },
];

export function OrdersPage() {
	const now = useNow();
	const navigate = useNavigate();
	const toast = useToast();
	const { user } = useAdminSession();
	const [params, setParams] = useSearchParams();
	const today = startOfDay(now);
	const tab = (params.get("status") as TabKey | null) ?? "semua";
	const q = params.get("q") ?? "";
	const from = params.has("from") ? (params.get("from") ?? "") : isoDay(addDays(today, -7));
	const to = params.has("to") ? (params.get("to") ?? "") : isoDay(today);
	const page = Math.max(1, Number(params.get("hal")) || 1);
	const [selected, setSelected] = useState<Set<string>>(new Set());
	const [cancelling, setCancelling] = useState<string[] | null>(null);
	const by = user?.name ?? "Admin";

	const orders = useLiveQuery(() => db.orders.orderBy("createdAt").reverse().toArray(), []);

	const update = (changes: Record<string, string>) => {
		const next = new URLSearchParams(params);
		for (const [key, value] of Object.entries(changes)) next.set(key, value);
		if (!("hal" in changes)) next.delete("hal");
		if (next.get("q") === "") next.delete("q");
		setParams(next, { replace: true });
		setSelected(new Set());
	};

	const inRange = useMemo(() => {
		if (!orders) return [];
		const start = from ? parseIsoDay(from) : 0;
		const end = to ? addDays(parseIsoDay(to), 1) : Number.POSITIVE_INFINITY;
		const needle = q.trim().toLowerCase();
		const phoneNeedle = needle.replace(/\D/g, "");
		return orders.filter(
			(order) =>
				order.createdAt >= start &&
				order.createdAt < end &&
				(!needle || order.id.toLowerCase().includes(needle) || order.customerName.toLowerCase().includes(needle) || (order.resi ?? "").toLowerCase().includes(needle) || (phoneNeedle.length >= 4 && order.customerPhone.replace(/\D/g, "").includes(phoneNeedle))),
		);
	}, [orders, from, to, q]);

	const counts = useMemo(() => {
		const result: Partial<Record<OrderStatus, number>> = {};
		for (const order of inRange) result[order.status] = (result[order.status] ?? 0) + 1;
		return result;
	}, [inRange]);

	const rows = tab === "semua" ? inRange : inRange.filter((order) => order.status === tab);
	const pageRows = rows.slice((page - 1) * PAGE, page * PAGE);
	const chosen = rows.filter((order) => selected.has(order.id));
	const processable = chosen.filter((order) => order.status === "processing");
	const pickable = chosen.filter((order) => (order.status === "processing" || order.status === "ready") && !order.pickupRequested);
	const printable = chosen.filter((order) => order.resi && (order.status === "ready" || order.status === "shipped"));
	const cancellable = chosen.filter((order) => order.status === "unpaid" || order.status === "processing" || order.status === "ready");
	const allOnPage = pageRows.length > 0 && pageRows.every((order) => selected.has(order.id));

	const toggle = (id: string, checked: boolean) =>
		setSelected((current) => {
			const next = new Set(current);
			if (checked) next.add(id);
			else next.delete(id);
			return next;
		});

	const processIds = async (ids: string[]) => {
		const done = await processOrders(ids, by);
		toast({ title: done === 1 ? "Pesanan diproses" : `${done} pesanan diproses`, description: "Pindah ke Perlu dikirim. Request pickup di menu Pengiriman." });
		setSelected(new Set());
	};

	const pickup = async () => {
		const done = await requestPickup(
			pickable.map((order) => order.id),
			by,
		);
		toast({ title: `Pickup diminta untuk ${done} pesanan`, description: "Resi terbit otomatis (simulasi agregator kurir)." });
		setSelected(new Set());
	};

	const print = () => {
		if (printable.length === 0) {
			toast({ tone: "error", title: "Belum ada resi", description: "Request pickup dulu agar resi terbit." });
			return;
		}
		navigate(`/admin/pengiriman/resi?ids=${printable.map((order) => order.id).join(",")}`);
	};

	const bulk = chosen.length > 0 && (
		<>
			<span className="t-body font-semibold text-ink">{chosen.length} dipilih</span>
			<Button size="sm" onClick={() => processIds(processable.map((order) => order.id))} disabled={processable.length === 0}>
				Proses ({processable.length})
			</Button>
			<Button size="sm" variant="outline" onClick={pickup} disabled={pickable.length === 0}>
				Request pickup ({pickable.length})
			</Button>
			<Button size="sm" variant="outline" onClick={print} disabled={printable.length === 0}>
				Cetak resi ({printable.length})
			</Button>
			<Button size="sm" variant="danger" onClick={() => setCancelling(cancellable.map((order) => order.id))} disabled={cancellable.length === 0}>
				Batalkan ({cancellable.length})
			</Button>
		</>
	);

	return (
		<div className={clsx(chosen.length > 0 && "pb-36 md:pb-0")}>
			<PageHeader title="Pesanan" subtitle={`${orders ? num(orders.length) : "..."} pesanan · diperbarui realtime`} />

			<div className="mt-7 flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
				<FilterTabs label="Status pesanan" value={tab} onChange={(key) => update({ status: key })} items={TABS.map((item) => ({ key: item.key, label: item.label, count: item.counted ? (counts[item.key as OrderStatus] ?? 0) : undefined }))} />
				<fieldset className="flex shrink-0 flex-wrap items-center gap-2 rounded-full border border-line bg-white py-1 pr-2 pl-4 max-sm:rounded-admin max-sm:py-2">
					<legend className="sr-only">Rentang tanggal pesanan</legend>
					<Calendar aria-hidden size={18} strokeWidth={1.6} className="text-muted-ink" />
					<label className="flex items-center gap-2 text-[13px] text-muted-ink">
						Dari
						<input type="date" value={from} max={to || undefined} onChange={(event) => update({ from: event.target.value })} className="h-9 rounded-control px-1 text-[14px] text-ink outline-none focus:bg-cream" />
					</label>
					<label className="flex items-center gap-2 text-[13px] text-muted-ink">
						sampai
						<input type="date" value={to} min={from || undefined} onChange={(event) => update({ to: event.target.value })} className="h-9 rounded-control px-1 text-[14px] text-ink outline-none focus:bg-cream" />
					</label>
				</fieldset>
			</div>
			<SearchField label="Cari nomor pesanan, customer atau resi" placeholder="Cari nomor pesanan, customer, resi" value={q} onChange={(event) => update({ q: event.target.value })} className="mt-4 max-w-md" />

			{bulk && <div className="mt-5 hidden flex-wrap items-center gap-3 rounded-admin bg-sage-light px-4 py-3 md:flex">{bulk}</div>}

			{!orders ? (
				<Skeleton className="mt-5 h-80" />
			) : rows.length === 0 ? (
				<div className="mt-5 rounded-admin border border-line bg-white">
					<EmptyState icon={Inbox} title="Tidak ada pesanan">
						Tidak ada pesanan dengan status ini di rentang tanggal yang dipilih.
					</EmptyState>
				</div>
			) : (
				<>
					<Table
						caption="Daftar pesanan"
						className="mt-5 hidden xl:block"
						head={
							<>
								<th className={thClass}>
									<Checkbox checked={allOnPage} onChange={(checked) => pageRows.forEach((order) => toggle(order.id, checked))} srLabel="Pilih semua pesanan di halaman ini" />
								</th>
								<th className={thClass}>No. Pesanan</th>
								<th className={thClass}>Tanggal</th>
								<th className={thClass}>Customer</th>
								<th className={thClass}>Produk</th>
								<th className={thClass}>Total</th>
								<th className={thClass}>Pembayaran</th>
								<th className={thClass}>Status</th>
								<th className={thClass}>
									<span className="sr-only">Aksi</span>
								</th>
							</>
						}
					>
						{pageRows.map((order) => (
							<tr key={order.id} onClick={() => navigate(`/admin/pesanan/${order.id}`)} className="cursor-pointer hover:bg-ivory">
								<td className={`${tdClass} w-14`} onClick={(event) => event.stopPropagation()}>
									<Checkbox checked={selected.has(order.id)} onChange={(checked) => toggle(order.id, checked)} srLabel={`Pilih ${order.id}`} />
								</td>
								<td className={`${tdClass} whitespace-nowrap`}>
									<Link to={`/admin/pesanan/${order.id}`} onClick={(event) => event.stopPropagation()} className="inline-flex min-h-6 items-center font-medium hover:underline">
										{order.id}
									</Link>
								</td>
								<td className={`${tdClass} whitespace-nowrap`}>{fmtDayTime(order.createdAt)}</td>
								<td className={tdClass}>{order.customerName}</td>
								<td className={tdClass}>{itemCount(order)}</td>
								<td className={`${tdClass} money whitespace-nowrap`}>{rp(order.total)}</td>
								<td className={`${tdClass} whitespace-nowrap`}>{paymentLabel(order.payment)}</td>
								<td className={tdClass}>
									<OrderBadge status={order.status} />
								</td>
								<td className={`${tdClass} w-[110px]`} onClick={(event) => event.stopPropagation()}>
									{order.status === "processing" && (
										<Button size="sm" onClick={() => processIds([order.id])} aria-label={`Proses ${order.id}`}>
											Proses
										</Button>
									)}
								</td>
							</tr>
						))}
					</Table>

					<ul className="mt-5 grid gap-3 md:grid-cols-2 xl:hidden">
						{pageRows.map((order) => (
							<OrderCard key={order.id} order={order} checked={selected.has(order.id)} onCheck={(checked) => toggle(order.id, checked)} onProcess={() => processIds([order.id])} />
						))}
					</ul>
					<Pagination page={page} pageSize={PAGE} total={rows.length} onPage={(next) => update({ hal: String(next) })} />
				</>
			)}

			{bulk && <div className="fixed inset-x-0 bottom-0 z-20 flex flex-wrap items-center gap-2 border-t border-line bg-white px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden [&>button]:min-h-11 [&>button]:flex-1">{bulk}</div>}

			{cancelling && <CancelOrdersDialog ids={cancelling} by={by} onClose={() => setCancelling(null)} onDone={() => setSelected(new Set())} />}
		</div>
	);
}

function OrderCard({ order, checked, onCheck, onProcess }: { order: Order; checked: boolean; onCheck: (checked: boolean) => void; onProcess: () => void }) {
	return (
		<li className="flex gap-3 rounded-admin border border-line bg-white p-4">
			<Checkbox checked={checked} onChange={onCheck} srLabel={`Pilih ${order.id}`} className="self-start" />
			<div className="min-w-0 flex-1">
				<div className="flex flex-wrap items-start justify-between gap-2">
					<Link to={`/admin/pesanan/${order.id}`} className="inline-flex min-h-6 items-center font-semibold text-ink hover:underline">
						{order.id}
					</Link>
					<OrderBadge status={order.status} />
				</div>
				<p className="t-body mt-1 text-ink">{order.customerName}</p>
				<p className="t-body-sm mt-1 text-muted-ink">
					{fmtDayTime(order.createdAt)} · {itemCount(order)} produk · {paymentLabel(order.payment)}
				</p>
				<div className="mt-2 flex items-center justify-between gap-2">
					<span className="money font-semibold text-ink">{rp(order.total)}</span>
					{order.status === "processing" && (
						<Button size="sm" onClick={onProcess} className="min-h-11" aria-label={`Proses ${order.id}`}>
							Proses
						</Button>
					)}
				</div>
			</div>
		</li>
	);
}
