import { useLiveQuery } from "dexie-react-hooks";
import { AlertTriangle, ArrowRight, Banknote, Boxes, Percent, ReceiptText, ShoppingBasket, Store, TrendingUp } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router";
import { Area, AreaChart, Bar, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useCatalog, stockItemLabel } from "../db/hooks";
import { db, type OutletId, PAYMENT_LABEL, type PaymentMethod } from "../db/schema";
import { Page } from "../layout/AppShell";
import { addDays, businessDay, fmtDay, fmtLong, fmtTime, fmtWeekday, num, pct, rp, rpCompact, startOfDay } from "../lib/format";
import { change, orderNet, totals } from "../lib/metrics";
import { useSession } from "../state/session";
import { Badge, Card, CardHeader, clsx, EmptyState, PageHeader, ProductThumb, Segmented, Skeleton, Stat } from "../ui/primitives";

type Range = "1" | "7" | "30" | "60";
type OutletFilter = "all" | OutletId;
const HOURS = Array.from({ length: 15 }, (_, index) => index + 7);
const PAY_COLORS: Record<PaymentMethod, string> = { qris: "#059669", cash: "#0f172a", ewallet: "#0284c7", card: "#d97706" };

function ChartTooltip({ active, payload, label, formatter }: { active?: boolean; payload?: { name?: string; value?: number; color?: string }[]; label?: string | number; formatter: (label: string | number | undefined) => string }) {
	if (!active || !payload?.length) return null;
	return (
		<div className="rounded-lg border border-line bg-white px-3 py-2 text-[13px] shadow-raised">
			<p className="font-semibold text-ink">{formatter(label)}</p>
			{payload.map((entry) => (
				<p key={entry.name} className="money mt-0.5 flex items-center gap-2 text-ink-2">
					<span className="size-2 rounded-full" style={{ background: entry.color }} />
					{entry.name}: {rp(entry.value ?? 0)}
				</p>
			))}
		</div>
	);
}

export default function Dashboard() {
	const session = useSession();
	const catalog = useCatalog();
	const [range, setRange] = useState<Range>("7");
	const [outlet, setOutlet] = useState<OutletFilter>("all");
	const now = useMemo(() => Date.now(), []);
	const today = businessDay(now);
	const days = Number(range);
	const from = addDays(today, -(days - 1));
	const prevFrom = addDays(from, -days);

	const data = useLiveQuery(async () => {
		const [orders, stock] = await Promise.all([db.orders.where("at").between(Math.min(prevFrom, addDays(today, -7)), Date.now() + 60_000).toArray(), db.stock.toArray()]);
		return { orders, stock };
	}, [prevFrom, today]);

	const view = useMemo(() => {
		if (!data) return undefined;
		const scoped = data.orders.filter((order) => outlet === "all" || order.outletId === outlet);
		const current = scoped.filter((order) => order.at >= from);
		const previous = scoped.filter((order) => order.at >= prevFrom && order.at < from);
		const todays = scoped.filter((order) => order.at >= today);
		const sameDayLastWeek = scoped.filter((order) => order.at >= addDays(today, -7) && order.at < addDays(today, -7) + Math.min(now - today, 86_400_000));
		const cur = totals(current);
		const prev = totals(previous);
		const todayTotals = totals(todays);
		const lastWeekTotals = totals(sameDayLastWeek);

		const hourly = HOURS.map((hour) => {
			const inHour = (at: number) => new Date(at).getHours() === hour;
			const periodNet = current.filter((order) => inHour(order.at)).reduce((sum, order) => sum + orderNet(order), 0);
			return {
				hour,
				today: todays.filter((order) => inHour(order.at)).reduce((sum, order) => sum + orderNet(order), 0),
				average: Math.round(periodNet / days),
			};
		});

		const trendDays = Math.max(days, 7);
		const trend = Array.from({ length: trendDays }, (_, index) => {
			const dayStart = addDays(today, index - trendDays + 1);
			const dayEnd = addDays(dayStart, 1);
			const dayOrders = scoped.filter((order) => order.at >= dayStart && order.at < dayEnd);
			return { day: dayStart, net: dayOrders.reduce((sum, order) => sum + orderNet(order), 0), orders: dayOrders.length };
		});

		const productStats = new Map<string, { qty: number; net: number }>();
		for (const order of current) {
			for (const line of order.lines) {
				const entry = productStats.get(line.productId) ?? { qty: 0, net: 0 };
				const share = line.qty ? (line.qty - line.refundedQty) / line.qty : 0;
				entry.qty += line.qty - line.refundedQty;
				entry.net += Math.round(line.net * share);
				productStats.set(line.productId, entry);
			}
		}
		const top = [...productStats.entries()].sort((a, b) => b[1].net - a[1].net).slice(0, 6);

		const methods: Record<PaymentMethod, number> = { qris: 0, cash: 0, ewallet: 0, card: 0 };
		for (const order of current) for (const payment of order.payments) methods[payment.method] += payment.amount;
		const methodTotal = Object.values(methods).reduce((sum, value) => sum + value, 0);

		const low = data.stock
			.filter((level) => (outlet === "all" || level.outletId === outlet) && level.qty <= level.threshold)
			.sort((a, b) => a.qty / Math.max(1, a.threshold) - b.qty / Math.max(1, b.threshold));

		const recent = [...todays].sort((a, b) => b.at - a.at).slice(0, 5);
		return { cur, prev, todayTotals, lastWeekTotals, hourly, trend, top, methods, methodTotal, low, recent };
	}, [data, days, from, now, outlet, prevFrom, today]);

	const hour = new Date(now).getHours();
	const greeting = hour < 11 ? "Selamat pagi" : hour < 15 ? "Selamat siang" : hour < 18 ? "Selamat sore" : "Selamat malam";
	const rangeLabel = range === "1" ? "the day" : `the last ${range} days`;
	const dayName = today === startOfDay(now) ? "Today" : fmtWeekday(today);
	const margin = view && view.cur.net ? (view.cur.net - view.cur.cost) / view.cur.net : 0;
	const prevMargin = view && view.prev.net ? (view.prev.net - view.prev.cost) / view.prev.net : 0;

	return (
		<Page>
			<PageHeader
				eyebrow={`${greeting}, ${session.staff?.name.split(" ")[0] ?? ""}. ${fmtLong(now)}`}
				title="Dashboard"
				actions={
					<>
						<Segmented<OutletFilter>
							label="Outlet"
							value={outlet}
							onChange={setOutlet}
							options={[
								{ value: "all", label: "All outlets" },
								{ value: "kemang", label: "Kemang" },
								{ value: "riau", label: "Jalan Riau" },
							]}
						/>
						<Segmented<Range>
							label="Date range"
							value={range}
							onChange={setRange}
							options={[
								{ value: "1", label: "Today" },
								{ value: "7", label: "7 days" },
								{ value: "30", label: "30 days" },
								{ value: "60", label: "60 days" },
							]}
						/>
					</>
				}
			/>

			{!view ? (
				<div className="mt-6 grid gap-4 lg:grid-cols-4">
					<Skeleton className="h-44 lg:col-span-2" />
					<Skeleton className="h-44" />
					<Skeleton className="h-44" />
					<Skeleton className="h-80 lg:col-span-4" />
				</div>
			) : (
				<>
					<div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-[1.35fr_1fr_1fr]">
						<section aria-labelledby="today-title" className="relative overflow-hidden rounded-card bg-sidebar p-5 text-white shadow-raised md:row-span-2 md:p-6">
							<svg aria-hidden viewBox="0 0 400 200" className="pointer-events-none absolute -right-10 -bottom-8 w-[26rem] opacity-[0.16]">
								<circle cx="300" cy="150" r="120" fill="none" stroke="#34d399" strokeWidth="1.5" />
								<circle cx="300" cy="150" r="88" fill="none" stroke="#34d399" strokeWidth="1.5" />
								<circle cx="300" cy="150" r="56" fill="none" stroke="#34d399" strokeWidth="1.5" />
							</svg>
							<div className="relative flex items-center justify-between gap-3">
								<h2 id="today-title" className="flex items-center gap-2 text-sm font-semibold text-emerald-300">
									<span className="relative flex size-2">
										<span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60 motion-reduce:animate-none" />
										<span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
									</span>
									{today === startOfDay(now) ? `Today so far, ${fmtTime(now)}` : `Last trading day, ${fmtWeekday(today)}`}
								</h2>
								<span className="text-[13px] text-slate-400">{outlet === "all" ? "Both outlets" : catalog.outletMap.get(outlet)?.shortName}</span>
							</div>
							<p className="money relative mt-4 text-[clamp(2rem,1.5rem+1.8vw,3rem)] leading-none font-bold tracking-tight">{rp(view.todayTotals.net)}</p>
							<p className="relative mt-2 text-sm text-slate-300">
								Net sales from <span className="money font-semibold text-white">{num(view.todayTotals.orders)}</span> orders.{" "}
								{view.lastWeekTotals.net > 0 && (
									<span className={clsx("font-semibold", view.todayTotals.net >= view.lastWeekTotals.net ? "text-emerald-300" : "text-amber-300")}>
										{view.todayTotals.net >= view.lastWeekTotals.net ? "\u2191" : "\u2193"} {pct(Math.abs(change(view.todayTotals.net, view.lastWeekTotals.net)))} vs last {new Date(today).toLocaleDateString("en-GB", { weekday: "long" })}
									</span>
								)}
							</p>
							<div className="relative mt-5 h-28">
								<ResponsiveContainer width="100%" height="100%">
									<AreaChart data={view.hourly} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
										<defs>
											<linearGradient id="todayFill" x1="0" y1="0" x2="0" y2="1">
												<stop offset="0%" stopColor="#34d399" stopOpacity={0.45} />
												<stop offset="100%" stopColor="#34d399" stopOpacity={0} />
											</linearGradient>
										</defs>
										<XAxis dataKey="hour" hide />
										<Tooltip content={<ChartTooltip formatter={(label) => `${String(label).padStart(2, "0")}.00`} />} cursor={{ stroke: "#475569" }} />
										<Area type="monotone" dataKey="average" name={`Average, ${rangeLabel}`} stroke="#64748b" strokeDasharray="4 4" fill="none" strokeWidth={1.5} isAnimationActive={false} />
										<Area type="monotone" dataKey="today" name={dayName} stroke="#34d399" fill="url(#todayFill)" strokeWidth={2.5} isAnimationActive={false} />
									</AreaChart>
								</ResponsiveContainer>
							</div>
							<div className="relative mt-4 grid grid-cols-3 gap-3 border-t border-white/10 pt-4 text-sm">
								<div>
									<p className="text-slate-400">Avg basket</p>
									<p className="money mt-0.5 font-semibold">{rp(view.todayTotals.orders ? view.todayTotals.net / view.todayTotals.orders : 0)}</p>
								</div>
								<div>
									<p className="text-slate-400">Items</p>
									<p className="money mt-0.5 font-semibold">{num(view.todayTotals.items)}</p>
								</div>
								<div>
									<p className="text-slate-400">PPN</p>
									<p className="money mt-0.5 font-semibold">{rp(view.todayTotals.tax)}</p>
								</div>
							</div>
						</section>
						<Stat label={range === "1" ? "Net sales today" : `Net sales, ${range} days`} value={rp(view.cur.net)} icon={Banknote} trend={{ value: change(view.cur.net, view.prev.net) }} hint="vs previous period" />
						<Stat label="Transactions" value={num(view.cur.orders)} icon={ReceiptText} trend={{ value: change(view.cur.orders, view.prev.orders) }} hint={`${num(view.cur.items)} items sold`} />
						<Stat label="Average basket" value={rp(view.cur.orders ? view.cur.net / view.cur.orders : 0)} icon={ShoppingBasket} trend={{ value: change(view.cur.orders ? view.cur.net / view.cur.orders : 0, view.prev.orders ? view.prev.net / view.prev.orders : 0) }} hint="per order" />
						<Stat label="Gross margin" value={pct(margin)} icon={Percent} trend={{ value: margin - prevMargin }} hint={`${rp(view.cur.net - view.cur.cost)} gross profit`} />
					</div>

					<div className="mt-4 grid gap-4 xl:grid-cols-3">
						<Card className="xl:col-span-2" aria-labelledby="hourly-title">
							<CardHeader id="hourly-title" title="Sales by hour" description={`${dayName} against the hourly average for ${rangeLabel}`} icon={TrendingUp} />
							<div className="h-72 px-2 pt-4 pb-3 md:px-4">
								<ResponsiveContainer width="100%" height="100%">
									<ComposedChart data={view.hourly} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
										<CartesianGrid vertical={false} stroke="#e2e8f0" />
										<XAxis dataKey="hour" tickFormatter={(value: number) => `${String(value).padStart(2, "0")}`} tick={{ fill: "#475569", fontSize: 12 }} axisLine={false} tickLine={false} />
										<YAxis tickFormatter={(value: number) => rpCompact(value)} tick={{ fill: "#475569", fontSize: 12 }} axisLine={false} tickLine={false} width={88} />
										<Tooltip content={<ChartTooltip formatter={(label) => `${String(label).padStart(2, "0")}.00 to ${String(Number(label) + 1).padStart(2, "0")}.00`} />} cursor={{ fill: "#f1f5f9" }} />
										<Bar dataKey="today" name={dayName} fill="#059669" radius={[6, 6, 0, 0]} maxBarSize={28} isAnimationActive={false} />
										<Line type="monotone" dataKey="average" name="Average" stroke="#0f172a" strokeWidth={2} strokeDasharray="5 4" dot={false} isAnimationActive={false} />
									</ComposedChart>
								</ResponsiveContainer>
							</div>
							<div className="flex flex-wrap gap-4 px-5 pb-4 text-[13px] text-ink-3">
								<span className="flex items-center gap-2">
									<span className="h-3 w-3 rounded-sm bg-brand" /> {dayName}
								</span>
								<span className="flex items-center gap-2">
									<span className="h-0.5 w-4 border-t-2 border-dashed border-ink" /> Average per day, {rangeLabel}
								</span>
							</div>
						</Card>

						<Card aria-labelledby="top-title">
							<CardHeader id="top-title" title="Top products" description={`By net sales, ${rangeLabel}`} icon={Store} />
							{view.top.length === 0 ? (
								<EmptyState icon={Store} title="No sales yet">Products appear here after the first order of the period.</EmptyState>
							) : (
								<ol className="mt-3 space-y-1 px-3 pb-4">
									{view.top.map(([productId, stats], index) => {
										const product = catalog.productMap.get(productId);
										const max = view.top[0]?.[1].net ?? 1;
										return (
											<li key={productId} className="flex items-center gap-3 rounded-lg px-2 py-2">
												<span className="money w-4 text-sm font-semibold text-ink-4">{index + 1}</span>
												<ProductThumb photo={product?.photo} name={product?.name ?? ""} color={catalog.categoryMap.get(product?.categoryId ?? "")?.color ?? "#334155"} className="size-11 shrink-0 rounded-lg" />
												<div className="min-w-0 flex-1">
													<div className="flex items-baseline justify-between gap-2">
														<p className="truncate text-[15px] font-semibold text-ink">{product?.name}</p>
														<p className="money shrink-0 text-sm font-semibold text-ink">{rpCompact(stats.net)}</p>
													</div>
													<div className="mt-1.5 flex items-center gap-2">
														<div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
															<div className="h-full rounded-full bg-brand" style={{ width: `${(stats.net / max) * 100}%` }} />
														</div>
														<span className="money w-14 shrink-0 text-right text-xs text-ink-3">{num(stats.qty)} sold</span>
													</div>
												</div>
											</li>
										);
									})}
								</ol>
							)}
						</Card>
					</div>

					<div className="mt-4 grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
						<Card aria-labelledby="trend-title">
							<CardHeader id="trend-title" title="Daily net sales" description={`Last ${Math.max(days, 7)} days`} />
							<div className="h-48 px-2 pt-3 pb-2">
								<ResponsiveContainer width="100%" height="100%">
									<AreaChart data={view.trend} margin={{ top: 8, right: 12, bottom: 0, left: 12 }}>
										<defs>
											<linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
												<stop offset="0%" stopColor="#059669" stopOpacity={0.25} />
												<stop offset="100%" stopColor="#059669" stopOpacity={0} />
											</linearGradient>
										</defs>
										<XAxis dataKey="day" tickFormatter={(value: number) => fmtDay(value)} tick={{ fill: "#475569", fontSize: 11 }} axisLine={false} tickLine={false} minTickGap={24} />
										<Tooltip content={<ChartTooltip formatter={(label) => fmtDay(Number(label))} />} />
										<Area type="monotone" dataKey="net" name="Net sales" stroke="#059669" strokeWidth={2} fill="url(#trendFill)" isAnimationActive={false} />
									</AreaChart>
								</ResponsiveContainer>
							</div>
						</Card>

						<Card aria-labelledby="pay-title">
							<CardHeader id="pay-title" title="Payment mix" description={`Collected ${rangeLabel}`} />
							<div className="px-5 pt-4 pb-5">
								<div className="flex h-3 overflow-hidden rounded-full bg-slate-100" aria-hidden>
									{(Object.keys(view.methods) as PaymentMethod[]).map((method) => (
										<div key={method} style={{ width: `${view.methodTotal ? (view.methods[method] / view.methodTotal) * 100 : 0}%`, background: PAY_COLORS[method] }} />
									))}
								</div>
								<ul className="mt-4 space-y-2.5">
									{(Object.keys(view.methods) as PaymentMethod[])
										.sort((a, b) => view.methods[b] - view.methods[a])
										.map((method) => (
											<li key={method} className="flex items-center gap-3 text-sm">
												<span className="size-2.5 rounded-full" style={{ background: PAY_COLORS[method] }} />
												<span className="flex-1 text-ink-2">{PAYMENT_LABEL[method]}</span>
												<span className="money w-12 text-right text-ink-3">{pct(view.methodTotal ? view.methods[method] / view.methodTotal : 0, 0)}</span>
												<span className="money w-28 text-right font-semibold text-ink">{rp(view.methods[method])}</span>
											</li>
										))}
								</ul>
							</div>
						</Card>

						<Card aria-labelledby="low-title" className="lg:col-span-2 xl:col-span-1">
							<CardHeader
								id="low-title"
								title="Low-stock alerts"
								description={`${view.low.length} items at or under their threshold`}
								icon={AlertTriangle}
								action={
									session.can("inventory.manage") ? (
										<Link to="/inventory" className="inline-flex h-10 items-center gap-1 rounded-lg px-2 text-sm font-semibold text-brand-strong hover:bg-brand-soft">
											Inventory <ArrowRight aria-hidden className="size-4" />
										</Link>
									) : undefined
								}
							/>
							{view.low.length === 0 ? (
								<EmptyState icon={Boxes} title="Everything is stocked">No ingredient or retail item is under its threshold.</EmptyState>
							) : (
								<ul className="mt-2 divide-y divide-line px-5 pb-3">
									{view.low.slice(0, 5).map((level) => {
										const item = stockItemLabel(catalog, level.itemId);
										const ratio = Math.min(1, level.qty / Math.max(1, level.threshold));
										return (
											<li key={level.id} className="py-2.5">
												<div className="flex items-center justify-between gap-3">
													<p className="min-w-0 truncate text-[15px] font-medium text-ink">{item.name}</p>
													<Badge tone={level.qty <= 0 ? "danger" : "warn"}>{catalog.outletMap.get(level.outletId)?.shortName}</Badge>
												</div>
												<div className="mt-1.5 flex items-center gap-3">
													<div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
														<div className={clsx("h-full rounded-full", ratio < 0.5 ? "bg-danger" : "bg-amber-500")} style={{ width: `${Math.max(4, ratio * 100)}%` }} />
													</div>
													<span className="money shrink-0 text-[13px] text-ink-3">
														{num(level.qty)} / {num(level.threshold)} {item.unit}
													</span>
												</div>
											</li>
										);
									})}
								</ul>
							)}
						</Card>
					</div>

					<Card className="mt-4" aria-labelledby="recent-title">
						<CardHeader
							id="recent-title"
							title={dayName === "Today" ? "Latest orders today" : `Latest orders, ${dayName}`}
							action={
								<Link to="/orders" className="inline-flex h-10 items-center gap-1 rounded-lg px-2 text-sm font-semibold text-brand-strong hover:bg-brand-soft">
									All orders <ArrowRight aria-hidden className="size-4" />
								</Link>
							}
						/>
						{view.recent.length === 0 ? (
							<EmptyState icon={ReceiptText} title="No orders yet today">The first sale of the day will show up here within a second.</EmptyState>
						) : (
							<ul className="mt-2 grid gap-px overflow-hidden rounded-b-card bg-line md:grid-cols-5">
								{view.recent.map((order) => (
									<li key={order.id} className="bg-white px-5 py-4">
										<p className="money text-[13px] font-semibold text-ink-3">
											{fmtTime(order.at)}, {catalog.outletMap.get(order.outletId)?.shortName}
										</p>
										<p className="money mt-1 text-lg font-bold text-ink">{rp(order.total)}</p>
										<p className="mt-0.5 truncate text-[13px] text-ink-3">{order.lines.map((line) => line.name).join(", ")}</p>
									</li>
								))}
							</ul>
						)}
					</Card>
				</>
			)}
		</Page>
	);
}
