import { useLiveQuery } from "dexie-react-hooks";
import { BarChart3, Package, ShoppingBag, Truck } from "lucide-react";
import { useMemo } from "react";
import { Link } from "react-router";
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { useAdminSession, useCatalog } from "../../db/hooks";
import { db } from "../../db/schema";
import { addDays, DAYS_SHORT, fmtLong, fmtTime, num, rp, rpShort, startOfDay } from "../../lib/format";
import { paymentLabel } from "../../lib/payment";
import { ButtonLink, ProductImage, Skeleton } from "../../ui/primitives";
import { courierBrand, greeting, isRevenue, nextPickup, pctChange, useNow } from "../data";
import { Card, CardTitle, KpiCard, OrderBadge, PageHeader, SectionTitle, Table, tdClass, thClass } from "../ui";

const DAY = 86_400_000;

export function DashboardPage() {
	const now = useNow();
	const { user, can } = useAdminSession();
	const { products } = useCatalog();
	const today = startOfDay(now);
	const weekStart = addDays(today, -7);

	const recent = useLiveQuery(() => db.orders.where("createdAt").aboveOrEqual(weekStart).reverse().sortBy("createdAt"), [weekStart]);
	const paidWeek = useLiveQuery(() => db.orders.filter((order) => (order.paidAt ?? 0) >= weekStart).toArray(), [weekStart]);
	const open = useLiveQuery(() => db.orders.where("status").anyOf(["processing", "ready"]).toArray(), []);

	const stats = useMemo(() => {
		if (!recent || !paidWeek || !open) return null;
		const yesterday = addDays(today, -1);
		const newToday = recent.filter((order) => order.createdAt >= today).length;
		const newYesterday = recent.filter((order) => order.createdAt >= yesterday && order.createdAt < today).length;
		const processing = open.filter((order) => order.status === "processing");
		const ready = open.filter((order) => order.status === "ready");
		const waitingLong = processing.filter((order) => (order.paidAt ?? order.createdAt) < now - 6 * 3_600_000).length;
		const pickup = nextPickup(
			ready.map((order) => order.courier),
			now,
		);
		const revenue = paidWeek.filter(isRevenue);
		const days = Array.from({ length: 7 }, (_, index) => {
			const start = addDays(today, index - 6);
			const list = revenue.filter((order) => order.paidAt >= start && order.paidAt < start + DAY);
			return { label: DAYS_SHORT[new Date(start).getDay()] ?? "", total: list.reduce((sum, order) => sum + order.total, 0), orders: list.length, today: index === 6 };
		});
		const todayRevenue = days[6]?.total ?? 0;
		const previous = revenue.filter((order) => order.paidAt < today);
		const average = previous.reduce((sum, order) => sum + order.total, 0) / 7;
		return {
			newToday,
			delta: newToday - newYesterday,
			processing: processing.length,
			waitingLong,
			ready: ready.length,
			pickup,
			todayRevenue,
			average,
			days,
			weekTotal: days.reduce((sum, day) => sum + day.total, 0),
			weekOrders: days.reduce((sum, day) => sum + day.orders, 0),
			latest: recent.slice(0, 6),
		};
	}, [recent, paidWeek, open, today, now]);

	const lowStock = useMemo(
		() =>
			products
				.filter((product) => product.visible && product.stock <= 5)
				.sort((a, b) => a.stock - b.stock)
				.slice(0, 6),
		[products],
	);

	const firstName = user?.name.split(" ")[0] ?? "";

	return (
		<div>
			<PageHeader
				title={`${greeting(now)}, ${firstName}`}
				subtitle={`${fmtLong(now)} · Ringkasan toko hari ini`}
				actions={
					<ButtonLink to="/admin/pesanan" className="w-full md:w-auto md:min-w-[180px]">
						Lihat Pesanan
					</ButtonLink>
				}
			/>

			{!stats ? (
				<div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
					{[0, 1, 2, 3].map((key) => (
						<Skeleton key={key} className="h-[124px]" />
					))}
				</div>
			) : (
				<>
					<div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
						<KpiCard icon={ShoppingBag} label="Pesanan baru" value={num(stats.newToday)} note={stats.delta === 0 ? "Sama dengan kemarin" : `${stats.delta > 0 ? "+" : ""}${stats.delta} dari kemarin`} />
						<KpiCard icon={Package} label="Perlu diproses" value={num(stats.processing)} note={stats.waitingLong > 0 ? `${stats.waitingLong} menunggu > 6 jam` : "Semua di bawah 6 jam"} noteTone={stats.waitingLong > 0 ? "caramel" : "sage"} />
						<KpiCard icon={Truck} label="Perlu dikirim" value={num(stats.ready)} note={stats.pickup ? `Pickup ${courierBrand(stats.pickup.courier)} ${stats.pickup.at >= today + DAY ? "besok " : ""}${fmtTime(stats.pickup.at)}` : "Tidak ada antrean kirim"} />
						<KpiCard icon={BarChart3} label="Omzet hari ini" value={rpShort(stats.todayRevenue)} note={`${pctChange(stats.todayRevenue, stats.average)} dari rata-rata`} noteTone={stats.todayRevenue >= stats.average ? "sage" : "muted"} />
					</div>

					<div className="mt-9 grid gap-6 xl:grid-cols-[minmax(0,1fr)_344px]">
						<section aria-labelledby="orders-in">
							<SectionTitle
								extra={
									<span className="inline-flex items-center gap-2 text-[12.5px] font-medium text-sage-dark">
										<span aria-hidden className="size-2 animate-pulse rounded-full bg-sage" />
										Realtime
									</span>
								}
							>
								<span id="orders-in">Pesanan masuk</span>
							</SectionTitle>
							<Table
								caption="Enam pesanan terbaru"
								className="mt-4 hidden md:block"
								head={
									<>
										<th className={thClass}>No. Pesanan</th>
										<th className={thClass}>Customer</th>
										<th className={thClass}>Total</th>
										<th className={thClass}>Pembayaran</th>
										<th className={thClass}>Status</th>
									</>
								}
							>
								{stats.latest.map((order) => (
									<tr key={order.id} className="hover:bg-ivory">
										<td className={`${tdClass} h-14 font-semibold whitespace-nowrap`}>
											<Link to={`/admin/pesanan/${order.id}`} className="inline-flex min-h-6 items-center hover:underline">
												{order.id}
											</Link>
										</td>
										<td className={tdClass}>{order.customerName}</td>
										<td className={`${tdClass} money whitespace-nowrap`}>{rp(order.total)}</td>
										<td className={tdClass}>{paymentLabel(order.payment)}</td>
										<td className={tdClass}>
											<OrderBadge status={order.status} />
										</td>
									</tr>
								))}
							</Table>
							<ul className="mt-4 flex flex-col gap-3 md:hidden">
								{stats.latest.map((order) => (
									<li key={order.id}>
										<Link to={`/admin/pesanan/${order.id}`} className="block rounded-admin border border-line bg-white p-4">
											<div className="flex items-start justify-between gap-3">
												<p className="font-semibold text-ink">{order.id}</p>
												<OrderBadge status={order.status} />
											</div>
											<p className="t-body mt-1 text-ink">{order.customerName}</p>
											<p className="t-body-sm mt-1 text-muted-ink">
												<span className="money font-semibold text-ink">{rp(order.total)}</span> · {paymentLabel(order.payment)}
											</p>
										</Link>
									</li>
								))}
							</ul>
						</section>

						<Card className="p-5 xl:mt-0">
							<CardTitle sub={`${rpShort(stats.weekTotal)} · ${num(stats.weekOrders)} pesanan`}>Penjualan 7 hari</CardTitle>
							<div className="mt-4 h-[300px]" role="img" aria-label={`Omzet 7 hari terakhir: ${stats.days.map((day) => `${day.label} ${rpShort(day.total)}`).join(", ")}`}>
								<ResponsiveContainer width="100%" height="100%">
									<BarChart data={stats.days} margin={{ top: 8, right: 0, bottom: 0, left: 0 }}>
										<XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: "#68645a", fontSize: 11.5 }} />
										<Tooltip cursor={{ fill: "#f2ede1" }} formatter={(value) => [rp(Number(value)), "Omzet"]} contentStyle={{ borderRadius: 4, border: "1px solid #e4ded2", fontSize: 13 }} />
										<Bar dataKey="total" radius={[2, 2, 0, 0]} maxBarSize={28}>
											{stats.days.map((day) => (
												<Cell key={day.label} fill={day.today ? "#687a62" : "#e3e8dc"} />
											))}
										</Bar>
									</BarChart>
								</ResponsiveContainer>
							</div>
						</Card>
					</div>
				</>
			)}

			<section aria-labelledby="low-stock" className="mt-10">
				<SectionTitle>
					<span id="low-stock">Stok menipis</span>
				</SectionTitle>
				{lowStock.length === 0 ? (
					<p className="t-body mt-4 text-muted-ink">Semua produk yang tampil punya stok lebih dari 5.</p>
				) : (
					<ul className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
						{lowStock.map((product) => {
							const body = (
								<>
									<ProductImage image={product.image} alt="" className="h-[72px] w-[54px] shrink-0 rounded-control" />
									<div className="min-w-0">
										<p className="text-[14.5px] leading-5 font-medium text-ink">{product.name}</p>
										<p className={`t-body-sm mt-1 font-semibold ${product.stock === 0 ? "text-error-ink" : "text-caramel-ink"}`}>{product.stock === 0 ? "Habis" : `${product.stock} tersisa`}</p>
									</div>
								</>
							);
							return (
								<li key={product.id}>
									{can("products") ? (
										<Link to={`/admin/produk/${product.id}`} className="flex items-center gap-4 rounded-admin border border-line bg-white p-3 hover:border-sage">
											{body}
										</Link>
									) : (
										<div className="flex items-center gap-4 rounded-admin border border-line bg-white p-3">{body}</div>
									)}
								</li>
							);
						})}
					</ul>
				)}
			</section>
		</div>
	);
}
