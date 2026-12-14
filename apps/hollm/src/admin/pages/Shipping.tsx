import { clsx } from "clsx";
import { useLiveQuery } from "dexie-react-hooks";
import { Clock, PackageCheck, Printer, Truck } from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { markDelivered, markPickedUp, requestPickup } from "../../db/actions";
import { useAdminSession } from "../../db/hooks";
import { db, type Order } from "../../db/schema";
import { addDays, fmtDayTime, kg, startOfDay } from "../../lib/format";
import { STORE } from "../../lib/brand";
import { COURIER_MAP, courierLabel, ORIGIN } from "../../lib/shipping";
import { useToast } from "../../ui/overlay";
import { Badge, type BadgeTone, Button, Checkbox, EmptyState, Ico, InfoBox, Skeleton } from "../../ui/primitives";
import { ManualResiDialog } from "../dialogs";
import { orderWeight, PICKUP_WINDOW, pickupWindowLabel, useNow } from "../data";
import { FilterTabs, PageHeader, Table, tdClass, thClass } from "../ui";

type TabKey = "perlu" | "menunggu" | "perjalanan" | "terkirim";

function shipStatus(order: Order): { label: string; tone: BadgeTone } {
	if (order.status === "shipped") return { label: "Dalam perjalanan", tone: "dark" };
	if (order.status === "completed") return { label: "Terkirim", tone: "outline" };
	if (!order.resi) return { label: "Belum request", tone: "caramel" };
	if (order.resiManual) return { label: "Resi manual", tone: "neutral" };
	return { label: "Resi terbit", tone: "sage" };
}

export function ShippingPage() {
	const now = useNow();
	const toast = useToast();
	const navigate = useNavigate();
	const { user } = useAdminSession();
	const by = user?.name ?? "Admin";
	const [params, setParams] = useSearchParams();
	const tab = (params.get("tab") as TabKey | null) ?? "perlu";
	const [selected, setSelected] = useState<Set<string>>(new Set());
	const [resiFor, setResiFor] = useState<string | null>(null);
	const weekAgo = addDays(startOfDay(now), -6);

	const orders = useLiveQuery(() => db.orders.where("status").anyOf(["ready", "shipped", "completed"]).toArray(), []);

	const groups = useMemo(() => {
		const list = [...(orders ?? [])].sort((a, b) => b.createdAt - a.createdAt);
		return {
			perlu: list.filter((order) => order.status === "ready"),
			menunggu: list.filter((order) => order.status === "ready" && order.pickupRequested),
			perjalanan: list.filter((order) => order.status === "shipped"),
			terkirim: list.filter((order) => order.status === "completed" && (order.completedAt ?? 0) >= weekAgo),
		} satisfies Record<TabKey, Order[]>;
	}, [orders, weekAgo]);

	const rows = groups[tab];
	const chosen = rows.filter((order) => selected.has(order.id));
	const printable = chosen.filter((order) => order.resi);
	const pickable = chosen.filter((order) => order.status === "ready" && !order.pickupRequested);
	const collectable = chosen.filter((order) => order.status === "ready" && order.resi);
	const deliverable = chosen.filter((order) => order.status === "shipped");

	const schedule = useMemo(() => {
		const byCourier = new Map<string, Order[]>();
		for (const order of groups.menunggu) {
			const name = COURIER_MAP.get(order.courier)?.name ?? order.courier;
			byCourier.set(name, [...(byCourier.get(name) ?? []), order]);
		}
		return [...byCourier.entries()].map(([name, list]) => {
			const first = list[0];
			const window = first ? PICKUP_WINDOW[first.courier] : { from: 15, to: 17 };
			const closed = new Date(now).getHours() >= window.to;
			return { name, count: list.length, label: first ? pickupWindowLabel(first.courier) : "", day: closed ? "besok" : "hari ini" };
		});
	}, [groups.menunggu, now]);

	const setTab = (key: TabKey) => {
		setParams({ tab: key }, { replace: true });
		setSelected(new Set());
	};
	const toggle = (id: string, checked: boolean) =>
		setSelected((current) => {
			const next = new Set(current);
			if (checked) next.add(id);
			else next.delete(id);
			return next;
		});

	const doPickup = async () => {
		const done = await requestPickup(
			pickable.map((order) => order.id),
			by,
		);
		toast({ title: `Pickup diminta untuk ${done} paket`, description: "Resi terbit otomatis (simulasi agregator kurir)." });
		setSelected(new Set());
	};
	const doCollected = async () => {
		const done = await markPickedUp(
			collectable.map((order) => order.id),
			by,
		);
		toast({ title: `${done} paket sudah dijemput`, description: "Status pindah ke Dalam perjalanan." });
		setSelected(new Set());
	};
	const doDelivered = async () => {
		const done = await markDelivered(
			deliverable.map((order) => order.id),
			by,
		);
		toast({ title: `${done} paket ditandai terkirim` });
		setSelected(new Set());
	};
	const printMany = () => navigate(`/admin/pengiriman/resi?ids=${printable.map((order) => order.id).join(",")}`);

	const printLink = (order: Order) =>
		order.resi ? (
			<Link to={`/admin/pengiriman/resi?ids=${order.id}`} aria-label={`Cetak resi ${order.id}`} className="grid size-11 place-items-center rounded-full text-muted-ink hover:bg-cream hover:text-ink">
				<Ico icon={Printer} size={20} />
			</Link>
		) : (
			<button type="button" onClick={() => toast({ tone: "info", title: "Resi belum terbit", description: "Request pickup atau input resi manual dulu." })} aria-label={`Cetak resi ${order.id}, resi belum terbit`} className="grid size-11 place-items-center rounded-full text-muted hover:bg-cream">
				<Ico icon={Printer} size={20} />
			</button>
		);

	const resiCell = (order: Order) =>
		order.resi ? (
			<span className="font-medium break-all text-ink">{order.resi}</span>
		) : (
			<button type="button" onClick={() => setResiFor(order.id)} className="min-h-11 rounded-control border border-dashed border-sage-dark px-3 text-[13px] whitespace-nowrap text-sage-dark hover:bg-sage-light">
				+ Input resi manual
			</button>
		);

	const tabs: { key: TabKey; label: string; count?: number }[] = [
		{ key: "perlu", label: "Perlu dikirim", count: groups.perlu.length },
		{ key: "menunggu", label: "Menunggu pickup", count: groups.menunggu.length },
		{ key: "perjalanan", label: "Dalam perjalanan" },
		{ key: "terkirim", label: "Terkirim" },
	];

	const actions = (
		<>
			{(tab === "perlu" || tab === "menunggu") && (
				<Button variant="outline" size="md" onClick={printMany} disabled={printable.length === 0} className="flex-1 md:flex-none">
					<Ico icon={Printer} size={18} />
					Cetak resi massal ({printable.length})
				</Button>
			)}
			{tab === "perlu" && (
				<Button size="md" onClick={doPickup} disabled={pickable.length === 0} className="flex-1 md:flex-none">
					<Ico icon={Truck} size={18} />
					Request pickup ({pickable.length})
				</Button>
			)}
			{tab === "menunggu" && (
				<Button size="md" onClick={doCollected} disabled={collectable.length === 0} className="flex-1 md:flex-none">
					<Ico icon={PackageCheck} size={18} />
					Tandai sudah dijemput ({collectable.length})
				</Button>
			)}
			{tab === "perjalanan" && (
				<Button size="md" onClick={doDelivered} disabled={deliverable.length === 0} className="flex-1 md:flex-none">
					<Ico icon={PackageCheck} size={18} />
					Tandai terkirim ({deliverable.length})
				</Button>
			)}
		</>
	);
	const selectable = tab !== "terkirim";
	const allChecked = rows.length > 0 && rows.every((order) => selected.has(order.id));

	return (
		<div>
			<PageHeader title="Pengiriman" subtitle="Request pickup & resi otomatis (simulasi) via agregator kurir" actions={<div className="hidden flex-wrap gap-3 md:flex">{actions}</div>} />

			<FilterTabs label="Tahap pengiriman" value={tab} onChange={setTab} items={tabs} className="mt-7" />

			{!orders ? (
				<Skeleton className="mt-5 h-72" />
			) : rows.length === 0 ? (
				<div className="mt-5 rounded-admin border border-line bg-white">
					<EmptyState icon={Truck} title="Tidak ada paket di tahap ini">
						{tab === "terkirim" ? "Belum ada paket yang diterima dalam 7 hari terakhir." : "Paket baru muncul di sini setelah pesanan diproses."}
					</EmptyState>
				</div>
			) : (
				<>
					<Table
						caption="Daftar paket"
						className="mt-5 hidden xl:block"
						head={
							<>
								{selectable && (
									<th className={thClass}>
										<Checkbox checked={allChecked} onChange={(checked) => rows.forEach((order) => toggle(order.id, checked))} srLabel="Pilih semua paket" />
									</th>
								)}
								<th className={thClass}>No. Pesanan</th>
								<th className={thClass}>Tujuan</th>
								<th className={thClass}>Kurir</th>
								<th className={thClass}>Berat</th>
								<th className={thClass}>No. Resi</th>
								<th className={thClass}>Status</th>
								<th className={thClass}>
									<span className="sr-only">Cetak</span>
								</th>
							</>
						}
					>
						{rows.map((order) => {
							const status = shipStatus(order);
							return (
								<tr key={order.id} className="hover:bg-ivory">
									{selectable && (
										<td className={`${tdClass} w-14`}>
											<Checkbox checked={selected.has(order.id)} onChange={(checked) => toggle(order.id, checked)} srLabel={`Pilih ${order.id}`} />
										</td>
									)}
									<td className={`${tdClass} whitespace-nowrap`}>
										<Link to={`/admin/pesanan/${order.id}`} className="inline-flex min-h-6 items-center hover:underline">
											{order.id}
										</Link>
									</td>
									<td className={tdClass}>{order.address.city}</td>
									<td className={`${tdClass} whitespace-nowrap`}>{courierLabel(order.courier)}</td>
									<td className={`${tdClass} whitespace-nowrap`}>{kg(orderWeight(order))}</td>
									<td className={tdClass}>{resiCell(order)}</td>
									<td className={tdClass}>
										<Badge tone={status.tone}>{status.label}</Badge>
									</td>
									<td className={`${tdClass} w-16`}>{printLink(order)}</td>
								</tr>
							);
						})}
					</Table>

					<ul className="mt-5 grid gap-3 md:grid-cols-2 xl:hidden">
						{rows.map((order) => {
							const status = shipStatus(order);
							return (
								<li key={order.id} className="flex gap-3 rounded-admin border border-line bg-white p-4">
									{selectable && <Checkbox checked={selected.has(order.id)} onChange={(checked) => toggle(order.id, checked)} srLabel={`Pilih ${order.id}`} className="self-start" />}
									<div className="min-w-0 flex-1">
										<div className="flex flex-wrap items-start justify-between gap-2">
											<Link to={`/admin/pesanan/${order.id}`} className="inline-flex min-h-6 items-center font-semibold text-ink hover:underline">
												{order.id}
											</Link>
											<Badge tone={status.tone}>{status.label}</Badge>
										</div>
										<p className="t-body-sm mt-1 text-muted-ink">
											{order.address.city} · {courierLabel(order.courier)} · {kg(orderWeight(order))}
										</p>
										{order.shippedAt && order.status === "shipped" && <p className="t-body-sm text-muted-ink">Dijemput {fmtDayTime(order.shippedAt)}</p>}
										<div className="mt-2 flex items-center justify-between gap-2">
											{resiCell(order)}
											{printLink(order)}
										</div>
									</div>
								</li>
							);
						})}
					</ul>
				</>
			)}

			{(tab === "perlu" || tab === "menunggu") && (
				<div className="mt-8 flex flex-col gap-3">
					{schedule.length === 0 ? (
						<InfoBox icon={Clock} className="items-start py-5">
							<p className="font-semibold">Belum ada pickup terjadwal</p>
							<p className="t-body-sm mt-0.5 text-muted-ink">Pilih paket lalu tekan Request pickup. Kurir menjemput di {ORIGIN.name}, {ORIGIN.street}, {ORIGIN.city}.</p>
						</InfoBox>
					) : (
						schedule.map((item) => (
							<InfoBox key={item.name} icon={Clock} className="items-start py-5">
								<p className="font-semibold">
									Pickup {item.name} dijadwalkan {item.day} {item.label}
								</p>
								<p className="t-body-sm mt-0.5 text-muted-ink">
									Kurir menjemput {item.count} paket di {ORIGIN.name}, {STORE.address}
								</p>
							</InfoBox>
						))
					)}
				</div>
			)}

			<div className={clsx("fixed inset-x-0 bottom-0 z-20 flex flex-wrap gap-2 border-t border-line bg-white px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden", chosen.length === 0 && "hidden")}>{actions}</div>
			{chosen.length > 0 && <div aria-hidden className="h-24 md:hidden" />}

			{resiFor && <ManualResiDialog orderId={resiFor} by={by} onClose={() => setResiFor(null)} />}
		</div>
	);
}
