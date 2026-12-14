import { useLiveQuery } from "dexie-react-hooks";
import { BarChart3, Package, ShoppingBag, Upload, Wallet } from "lucide-react";
import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CATEGORY_ADMIN_LABEL } from "../../db/catalog";
import { useCatalog } from "../../db/hooks";
import { db, type Order } from "../../db/schema";
import { addDays, downloadCsv, fmtDay, isoDay, MONTHS_LONG, MONTHS_SHORT, num, parseIsoDay, rp, rpShort } from "../../lib/format";
import { useToast } from "../../ui/overlay";
import { Button, Chip, Ico, Skeleton } from "../../ui/primitives";
import { isRevenue, pctChange, useNow } from "../data";
import { Card, CardTitle, KpiCard, MiniInput, MiniSelect, PageHeader, SectionTitle, Table, tdClass, thClass } from "../ui";

type Mode = "harian" | "bulanan";
type PaidOrder = Order & { paidAt: number };

const monthKey = (at: number) => {
	const d = new Date(at);
	return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
};
const monthStart = (key: string) => parseIsoDay(`${key}-01`);
const monthEnd = (key: string) => {
	const d = new Date(monthStart(key));
	d.setMonth(d.getMonth() + 1);
	return d.getTime();
};
const monthName = (key: string, short = false) => {
	const d = new Date(monthStart(key));
	return short ? (MONTHS_SHORT[d.getMonth()] ?? "") : `${MONTHS_LONG[d.getMonth()]} ${d.getFullYear()}`;
};

interface Summary {
	revenue: number;
	orders: number;
	items: number;
}

function summarize(list: PaidOrder[]): Summary {
	return {
		revenue: list.reduce((sum, order) => sum + order.total, 0),
		orders: list.length,
		items: list.reduce((sum, order) => sum + order.items.reduce((count, item) => count + item.qty, 0), 0),
	};
}

export function ReportsPage() {
	const now = useNow();
	const toast = useToast();
	const { productMap } = useCatalog();
	const paid = useLiveQuery(() => db.orders.filter((order) => order.paidAt !== undefined && order.status !== "cancelled").toArray(), []);
	const [mode, setMode] = useState<Mode>("harian");
	const lastMonth = (() => {
		const d = new Date(now);
		d.setDate(1);
		d.setMonth(d.getMonth() - 1);
		return monthKey(d.getTime());
	})();
	const [period, setPeriod] = useState<string>(lastMonth);
	const [from, setFrom] = useState(isoDay(addDays(now, -13)));
	const [to, setTo] = useState(isoDay(now));

	const data = useMemo(() => {
		if (!paid) return null;
		const revenue = paid.filter(isRevenue);
		const months = [...new Set(revenue.map((order) => monthKey(order.paidAt)))].sort();
		const custom = period === "custom";
		let start: number;
		let end: number;
		let prevStart: number;
		let compare: string;
		if (custom) {
			start = parseIsoDay(from);
			end = addDays(parseIsoDay(to), 1);
			if (end <= start) end = addDays(start, 1);
			prevStart = start - (end - start);
			compare = "periode sebelumnya";
		} else {
			start = monthStart(period);
			end = monthEnd(period);
			const prev = new Date(start);
			prev.setMonth(prev.getMonth() - 1);
			prevStart = prev.getTime();
			compare = MONTHS_SHORT[prev.getMonth()] ?? "";
		}
		const current = revenue.filter((order) => order.paidAt >= start && order.paidAt < end);
		const previous = revenue.filter((order) => order.paidAt >= prevStart && order.paidAt < start);

		const daily: { key: string; label: string; revenue: number; orders: number; items: number }[] = [];
		for (let day = start; day < end; day = addDays(day, 1)) {
			const next = addDays(day, 1);
			const summary = summarize(current.filter((order) => order.paidAt >= day && order.paidAt < next));
			daily.push({ key: isoDay(day), label: custom ? fmtDay(day) : String(new Date(day).getDate()), ...summary });
		}
		const monthly = months.map((key) => ({ key, label: `${monthName(key, true)} ${String(new Date(monthStart(key)).getFullYear()).slice(2)}`, ...summarize(revenue.filter((order) => monthKey(order.paidAt) === key)) }));

		const products = new Map<string, { id: string; name: string; qty: number; revenue: number }>();
		for (const order of current)
			for (const item of order.items) {
				const entry = products.get(item.productId) ?? { id: item.productId, name: item.name, qty: 0, revenue: 0 };
				entry.qty += item.qty;
				entry.revenue += item.qty * item.price;
				products.set(item.productId, entry);
			}
		const top = [...products.values()].sort((a, b) => b.qty - a.qty || b.revenue - a.revenue).slice(0, 10);

		return { months, current: summarize(current), previous: summarize(previous), compare, daily, monthly, top, title: custom ? `${fmtDay(start)} sampai ${fmtDay(addDays(end, -1))}` : monthName(period) };
	}, [paid, period, from, to]);

	if (!data) return <Skeleton className="h-96" />;

	const chart = mode === "harian" ? data.daily : data.monthly;
	const best = chart.reduce((max, entry) => (entry.revenue > max ? entry.revenue : max), 0);
	const avg = data.current.orders ? data.current.revenue / data.current.orders : 0;
	const prevAvg = data.previous.orders ? data.previous.revenue / data.previous.orders : 0;
	const vs = (current: number, previous: number) => `${pctChange(current, previous)} vs ${data.compare}`;
	const tone = (current: number, previous: number) => (current >= previous ? ("sage" as const) : ("muted" as const));
	const tickEvery = Math.max(1, Math.ceil(chart.length / 7));
	const ticks = chart.filter((_, index) => index % (mode === "harian" ? 5 : tickEvery) === 0 || index === chart.length - 1).map((entry) => entry.label);

	const exportCsv = () => {
		const rows: (string | number)[][] = [[mode === "harian" ? "Tanggal" : "Bulan", "Pesanan", "Omzet (Rp)", "Produk terjual"], ...chart.map((entry) => [entry.key, entry.orders, entry.revenue, entry.items])];
		const name = mode === "harian" ? (period === "custom" ? `${from}_${to}` : period) : "bulanan";
		downloadCsv(`laporan-penjualan-hollm-${name}.csv`, rows);
		toast({ title: "Laporan diekspor", description: `${chart.length} baris, siap dibuka di spreadsheet` });
	};

	return (
		<div>
			<PageHeader
				title="Laporan Penjualan"
				subtitle="Harian & bulanan · tidak termasuk laporan keuangan / inventory"
				actions={
					<>
						<MiniSelect label="Periode" hideLabel value={period} onChange={(event) => setPeriod(event.target.value)} className="min-w-[200px] flex-1 md:flex-none">
							{[...data.months].reverse().map((key) => (
								<option key={key} value={key}>
									{monthName(key)}
								</option>
							))}
							<option value="custom">Rentang khusus</option>
						</MiniSelect>
						<Button size="md" onClick={exportCsv} className="flex-1 md:flex-none">
							<Ico icon={Upload} size={18} />
							Ekspor CSV
						</Button>
					</>
				}
			/>

			<div className="mt-7 flex flex-wrap items-end gap-4">
				<div role="group" aria-label="Tampilan grafik" className="flex gap-2">
					<Chip active={mode === "harian"} onClick={() => setMode("harian")} className="min-h-11 md:min-h-9">
						Harian
					</Chip>
					<Chip active={mode === "bulanan"} onClick={() => setMode("bulanan")} className="min-h-11 md:min-h-9">
						Bulanan
					</Chip>
				</div>
				{period === "custom" && (
					<div className="flex flex-wrap gap-3">
						<MiniInput label="Dari" type="date" value={from} max={to} onChange={(event) => setFrom(event.target.value)} />
						<MiniInput label="Sampai" type="date" value={to} min={from} onChange={(event) => setTo(event.target.value)} />
					</div>
				)}
			</div>

			<div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
				<KpiCard icon={BarChart3} label="Omzet" value={rpShort(data.current.revenue)} note={vs(data.current.revenue, data.previous.revenue)} noteTone={tone(data.current.revenue, data.previous.revenue)} />
				<KpiCard icon={ShoppingBag} label="Jumlah pesanan" value={num(data.current.orders)} note={vs(data.current.orders, data.previous.orders)} noteTone={tone(data.current.orders, data.previous.orders)} />
				<KpiCard icon={Wallet} label="Rata-rata pesanan" value={rpShort(avg)} note={vs(avg, prevAvg)} noteTone={tone(avg, prevAvg)} />
				<KpiCard icon={Package} label="Produk terjual" value={num(data.current.items)} note={vs(data.current.items, data.previous.items)} noteTone={tone(data.current.items, data.previous.items)} />
			</div>

			<Card className="mt-6 p-5 md:p-6">
				<CardTitle>{mode === "harian" ? `Omzet harian · ${data.title}` : "Omzet bulanan"}</CardTitle>
				<div className="mt-5 h-[260px] md:h-[280px]" role="img" aria-label={`Grafik omzet ${mode === "harian" ? "harian" : "bulanan"}, tertinggi ${rpShort(best)}`}>
					<ResponsiveContainer width="100%" height="100%">
						<BarChart data={chart} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
							<CartesianGrid vertical={false} stroke="#e4ded2" />
							<XAxis dataKey="label" ticks={ticks} interval={0} axisLine={{ stroke: "#e4ded2" }} tickLine={false} tick={{ fill: "#68645a", fontSize: 11.5 }} />
							<YAxis width={56} axisLine={false} tickLine={false} tick={{ fill: "#68645a", fontSize: 11.5 }} tickFormatter={(value: number) => (value === 0 ? "Rp0" : rpShort(value))} />
							<Tooltip cursor={{ fill: "#f2ede1" }} formatter={(value) => [rp(Number(value)), "Omzet"]} labelFormatter={(label) => (mode === "harian" && period !== "custom" ? `${label} ${data.title}` : String(label))} contentStyle={{ borderRadius: 4, border: "1px solid #e4ded2", fontSize: 13 }} />
							<Bar dataKey="revenue" radius={[2, 2, 0, 0]} maxBarSize={mode === "harian" ? 22 : 48}>
								{chart.map((entry) => (
									<Cell key={entry.key} fill={entry.revenue === best && best > 0 ? "#b07d56" : "#7d8c76"} />
								))}
							</Bar>
						</BarChart>
					</ResponsiveContainer>
				</div>
				{best > 0 && (
					<p className="t-body-sm mt-3 text-muted-ink">
						<span aria-hidden className="mr-1.5 inline-block size-2.5 rounded-[2px] bg-caramel align-middle" />
						{mode === "harian" ? "Hari" : "Bulan"} terbaik: {chart.find((entry) => entry.revenue === best)?.label} {mode === "harian" && period !== "custom" ? data.title : ""}, {rp(best)}
					</p>
				)}
			</Card>

			<SectionTitle className="mt-10">Produk terlaris</SectionTitle>
			{data.top.length === 0 ? (
				<p className="t-body mt-4 text-muted-ink">Belum ada penjualan di periode ini.</p>
			) : (
				<>
					<Table
						caption={`Produk terlaris, ${data.title}`}
						className="mt-4 hidden md:block"
						head={
							<>
								<th className={thClass}>#</th>
								<th className={thClass}>Produk</th>
								<th className={thClass}>Kategori</th>
								<th className={thClass}>Terjual</th>
								<th className={thClass}>Omzet</th>
							</>
						}
					>
						{data.top.map((entry, index) => {
							const product = productMap.get(entry.id);
							return (
								<tr key={entry.id}>
									<td className={`${tdClass} w-14 font-semibold`}>{index + 1}</td>
									<td className={tdClass}>{entry.name}</td>
									<td className={`${tdClass} whitespace-nowrap`}>{product ? CATEGORY_ADMIN_LABEL[product.category] : "Produk dihapus"}</td>
									<td className={tdClass}>{num(entry.qty)}</td>
									<td className={`${tdClass} money whitespace-nowrap`}>{rpShort(entry.revenue)}</td>
								</tr>
							);
						})}
					</Table>
					<ol className="mt-4 flex flex-col gap-3 md:hidden">
						{data.top.map((entry, index) => {
							const product = productMap.get(entry.id);
							return (
								<li key={entry.id} className="flex gap-3 rounded-admin border border-line bg-white p-4">
									<span className="w-6 shrink-0 font-semibold text-ink">{index + 1}</span>
									<div className="min-w-0">
										<p className="font-medium text-ink">{entry.name}</p>
										<p className="t-body-sm mt-1 text-muted-ink">
											{product ? CATEGORY_ADMIN_LABEL[product.category] : "Produk dihapus"} · {num(entry.qty)} terjual · {rpShort(entry.revenue)}
										</p>
									</div>
								</li>
							);
						})}
					</ol>
				</>
			)}
		</div>
	);
}
