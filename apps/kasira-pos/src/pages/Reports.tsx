import { useLiveQuery } from "dexie-react-hooks";
import { CalendarRange, ChartColumnBig } from "lucide-react";
import { useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { useCatalog } from "../db/hooks";
import { db, type OutletId } from "../db/schema";
import { Page } from "../layout/AppShell";
import { addDays, businessDay, endOfDay, fmtDate, isoDay, parseIsoDay, startOfDay } from "../lib/format";
import { Card, EmptyState, Input, PageHeader, Segmented, Skeleton, Tabs } from "../ui/primitives";
import { buildReport, summarise } from "./reports/metrics";
import { CategoriesSection, HoursSection, OverviewSection, PaymentsSection, PpnSection, ProductsSection, ProfitSection, StaffSection } from "./reports/sections";

type Preset = "today" | "7d" | "30d" | "60d" | "custom";
type OutletFilter = "all" | OutletId;
type Section = "overview" | "products" | "categories" | "payments" | "staff" | "hours" | "profit" | "ppn";

const PRESET_DAYS: Record<Exclude<Preset, "custom">, number> = { today: 1, "7d": 7, "30d": 30, "60d": 60 };
const PRESETS: { value: Preset; label: string }[] = [
	{ value: "today", label: "Today" },
	{ value: "7d", label: "7 days" },
	{ value: "30d", label: "30 days" },
	{ value: "60d", label: "60 days" },
	{ value: "custom", label: "Custom" },
];
const SECTIONS: { value: Section; label: string }[] = [
	{ value: "overview", label: "Overview" },
	{ value: "products", label: "Products" },
	{ value: "categories", label: "Categories" },
	{ value: "payments", label: "Payments" },
	{ value: "staff", label: "Staff" },
	{ value: "hours", label: "Hours" },
	{ value: "profit", label: "Gross profit" },
	{ value: "ppn", label: "PPN" },
];
const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;
const MAX_DAYS = 366;

export default function Reports() {
	const catalog = useCatalog();
	const [params, setParams] = useSearchParams();
	const [now] = useState(() => Date.now());
	const today = businessDay(now);

	const presetParam = params.get("range");
	const preset: Preset = presetParam && PRESETS.some((option) => option.value === presetParam) ? (presetParam as Preset) : "30d";
	const outletParam = params.get("outlet");
	const outlet: OutletFilter = outletParam === "kemang" || outletParam === "riau" ? outletParam : "all";
	const sectionParam = params.get("section");
	const section: Section = SECTIONS.find((option) => option.value === sectionParam)?.value ?? "overview";

	const { from, to } = useMemo(() => {
		if (preset !== "custom") return { from: startOfDay(addDays(today, -(PRESET_DAYS[preset] - 1))), to: endOfDay(today) };
		const rawFrom = params.get("from") ?? "";
		const rawTo = params.get("to") ?? "";
		const fromDay = ISO_DAY.test(rawFrom) ? parseIsoDay(rawFrom) : startOfDay(addDays(today, -29));
		const toDay = ISO_DAY.test(rawTo) ? parseIsoDay(rawTo) : today;
		const [start, end] = fromDay <= toDay ? [fromDay, toDay] : [toDay, fromDay];
		return { from: Math.max(start, startOfDay(addDays(end, -(MAX_DAYS - 1)))), to: endOfDay(Math.min(end, today)) };
	}, [today, params, preset]);
	const days = Math.round((startOfDay(to) - from) / 86_400_000) + 1;
	const prevFrom = startOfDay(addDays(from, -days));

	const loaded = useLiveQuery(() => db.orders.where("at").between(prevFrom, to, true, true).toArray(), [prevFrom, to]);

	const data = useMemo(() => {
		if (!loaded || !catalog.ready) return undefined;
		const scoped = outlet === "all" ? loaded : loaded.filter((order) => order.outletId === outlet);
		const current = scoped.filter((order) => order.at >= from);
		const previous = scoped.filter((order) => order.at < from);
		return {
			report: buildReport(current, from, to, { products: catalog.productMap, categories: catalog.categoryMap, staff: catalog.staffMap }),
			previous: previous.length ? summarise(previous) : null,
		};
	}, [catalog.categoryMap, catalog.productMap, catalog.ready, catalog.staffMap, from, loaded, outlet, to]);

	const update = (patch: Record<string, string | null>) =>
		setParams(
			(current) => {
				const next = new URLSearchParams(current);
				for (const [key, value] of Object.entries(patch)) {
					if (value === null) next.delete(key);
					else next.set(key, value);
				}
				return next;
			},
			{ replace: true },
		);

	const outletName = outlet === "all" ? "both outlets" : (catalog.outletMap.get(outlet)?.shortName ?? "");
	const rangeLabel = days === 1 ? fmtDate(from) : `${fmtDate(from)} to ${fmtDate(to)}`;
	const file = (name: string) => `kasira-${name}-${isoDay(from)}-${isoDay(to)}.csv`;
	const periodLabel = days === 1 ? "day" : `${days} days`;
	const minDay = isoDay(addDays(today, -MAX_DAYS));
	const maxDay = isoDay(today);

	return (
		<Page>
			<PageHeader title="Reports" description={`Sales, profit and PPN for ${outletName}, ${rangeLabel}.`} />

			<Card as="div" className="mt-5 p-3 md:mt-6 md:p-4">
				<div className="flex flex-col gap-3 xl:flex-row xl:items-end xl:justify-between">
					<div className="flex min-w-0 flex-col gap-3 lg:flex-row lg:items-end">
						<div className="min-w-0">
							<p className="mb-1.5 text-sm font-medium text-ink-2">Date range</p>
							<div className="no-scrollbar -mx-3 overflow-x-auto px-3 md:mx-0 md:px-0">
								<Segmented
									label="Date range"
									value={preset}
									onChange={(value) =>
										update(value === "custom" ? { range: "custom", from: isoDay(from), to: isoDay(to) } : { range: value === "30d" ? null : value, from: null, to: null })
									}
									options={PRESETS}
									className="min-w-max"
								/>
							</div>
						</div>
						<div className="grid grid-cols-2 gap-2 sm:max-w-sm">
							<div className="flex flex-col gap-1.5">
								<label htmlFor="report-from" className="text-sm font-medium text-ink-2">
									From
								</label>
								<Input
									id="report-from"
									type="date"
									value={isoDay(from)}
									min={minDay}
									max={maxDay}
									onChange={(event) => event.target.value && update({ range: "custom", from: event.target.value, to: isoDay(to) })}
								/>
							</div>
							<div className="flex flex-col gap-1.5">
								<label htmlFor="report-to" className="text-sm font-medium text-ink-2">
									To
								</label>
								<Input
									id="report-to"
									type="date"
									value={isoDay(to)}
									min={minDay}
									max={maxDay}
									onChange={(event) => event.target.value && update({ range: "custom", from: isoDay(from), to: event.target.value })}
								/>
							</div>
						</div>
					</div>
					<div className="min-w-0">
						<p className="mb-1.5 text-sm font-medium text-ink-2">Outlet</p>
						<Segmented
							label="Outlet"
							value={outlet}
							onChange={(value) => update({ outlet: value === "all" ? null : value })}
							options={[
								{ value: "all", label: "All outlets" },
								{ value: "kemang", label: catalog.outletMap.get("kemang")?.shortName ?? "Kemang" },
								{ value: "riau", label: catalog.outletMap.get("riau")?.shortName ?? "Jalan Riau" },
							]}
							className="w-full md:w-auto"
						/>
					</div>
				</div>
			</Card>

			<div className="mt-4 md:mt-6">
				<Tabs label="Report sections" value={section} onChange={(value) => update({ section: value === "overview" ? null : value })} tabs={SECTIONS} />
			</div>

			<div role="tabpanel" aria-label={SECTIONS.find((option) => option.value === section)?.label} className="mt-4 md:mt-6">
				{!data ? (
					<div role="status" aria-busy="true" aria-label="Loading report">
						<div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
							{[0, 1, 2, 3].map((index) => (
								<Skeleton key={index} className="h-32" />
							))}
						</div>
						<Skeleton className="mt-4 h-96 md:mt-6" />
					</div>
				) : data.report.totals.transactions === 0 && data.report.totals.refundCount === 0 ? (
					<Card>
						<EmptyState icon={section === "overview" ? ChartColumnBig : CalendarRange} title="No sales in this period">
							Nothing was sold at {outletName} in this period ({rangeLabel}). Pick a wider range or another outlet.
						</EmptyState>
					</Card>
				) : section === "overview" ? (
					<OverviewSection report={data.report} previous={data.previous} file={file} periodLabel={periodLabel} />
				) : section === "products" ? (
					<ProductsSection report={data.report} file={file} />
				) : section === "categories" ? (
					<CategoriesSection report={data.report} file={file} />
				) : section === "payments" ? (
					<PaymentsSection report={data.report} file={file} />
				) : section === "staff" ? (
					<StaffSection report={data.report} file={file} />
				) : section === "hours" ? (
					<HoursSection report={data.report} file={file} />
				) : section === "profit" ? (
					<ProfitSection report={data.report} file={file} />
				) : (
					<PpnSection report={data.report} file={file} ppnRate={catalog.config.ppnRate} />
				)}
			</div>
		</Page>
	);
}
