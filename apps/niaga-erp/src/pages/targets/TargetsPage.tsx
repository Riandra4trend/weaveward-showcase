import clsx from "clsx";
import { CalendarClock, Pencil, Target as TargetIcon, TrendingUp, Wallet } from "lucide-react";
import { type FormEvent, type ReactNode, useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { setTarget } from "../../db/actions";
import { SALESPEOPLE, TERRITORIES } from "../../db/catalog";
import type { Salesperson, Territory } from "../../db/types";
import { AXIS, ChartTooltip, GRID, SERIES } from "../../lib/chart";
import { daysInMonth, monthKey, monthLabel, TODAY } from "../../lib/dates";
import { axisRp, dec, pct, rp, rpShort } from "../../lib/format";
import { commission, saleFacts, sumBy } from "../../lib/metrics";
import type { Tone } from "../../lib/status";
import { useGuard } from "../../state/guard";
import { useSession } from "../../state/session";
import { useStore } from "../../state/store";
import { Button } from "../../ui/Button";
import { Chip } from "../../ui/Chip";
import { Dialog } from "../../ui/Dialog";
import { Field, MoneyInput } from "../../ui/Field";
import { Avatar, Card, CardHeader, Meter, PageHeader, Segmented, td, th } from "../../ui/kit";
import { useToast } from "../../ui/Toast";

const MONTHS = ["2026-08", "2026-09", "2026-10", "2026-11", "2026-12"] as const;
type Month = (typeof MONTHS)[number];
const CURRENT_MONTH = monthKey(TODAY);

type PaceKey = "ahead" | "on" | "behind" | "met" | "missed";
const PACE: Record<PaceKey, { label: string; tone: Tone }> = {
	ahead: { label: "Ahead", tone: "ok" },
	on: { label: "On pace", tone: "info" },
	behind: { label: "Behind", tone: "hold" },
	met: { label: "Target met", tone: "done" },
	missed: { label: "Missed", tone: "bad" },
};
const ON_TRACK: PaceKey[] = ["ahead", "on", "met"];

interface Row {
	sp: Salesperson;
	territory: Territory | undefined;
	targetId: string | undefined;
	target: number;
	achieved: number;
	ratio: number;
	gap: number;
	projected: number;
	pace: PaceKey;
	rate: number;
	earned: number;
	/** Commission if the month closes at the projected figure. */
	projectedEarned: number;
}

function shortName(name: string): string {
	const [first, second] = name.split(" ");
	return second ? `${first} ${second[0]}.` : (first ?? name);
}

export function TargetsPage() {
	const store = useStore();
	const { user, role } = useSession();
	const { allowed, guard } = useGuard();
	const toast = useToast();
	const [month, setMonth] = useState<Month>("2026-12");
	const [editing, setEditing] = useState<Row | null>(null);
	const [amount, setAmount] = useState(0);
	const [saving, setSaving] = useState(false);

	const own = user.salespersonId;
	const isCurrent = month === CURRENT_MONTH;
	const dim = daysInMonth(`${month}-01`);
	const elapsed = isCurrent ? Number(TODAY.slice(8, 10)) : dim;
	const pace = elapsed / dim;
	const { settings } = store;

	const facts = useMemo(() => saleFacts(store), [store]);
	const rows = useMemo<Row[]>(() => {
		const achievedBy = sumBy(
			facts.filter((fact) => monthKey(fact.date) === month),
			(fact) => fact.salespersonId,
			(fact) => fact.revenue,
		);
		const targetBy = new Map(store.targets.filter((target) => target.month === month).map((target) => [target.salespersonId, target]));
		return SALESPEOPLE.map((sp) => {
			const record = targetBy.get(sp.id);
			const target = record?.amount ?? 0;
			const achieved = achievedBy.get(sp.id) ?? 0;
			const ratio = target > 0 ? achieved / target : 0;
			const projected = elapsed > 0 ? Math.round((achieved / elapsed) * dim) : achieved;
			const paceKey: PaceKey = !isCurrent ? (ratio >= 1 ? "met" : "missed") : ratio / pace >= 1.05 ? "ahead" : ratio / pace >= 0.95 ? "on" : "behind";
			const now = commission(achieved, target, settings);
			return {
				sp,
				territory: TERRITORIES.find((territory) => territory.id === sp.territoryId),
				targetId: record?.id,
				target,
				achieved,
				ratio,
				gap: Math.max(0, target - achieved),
				projected,
				pace: paceKey,
				rate: now.rate,
				earned: now.amount,
				projectedEarned: commission(projected, target, settings).amount,
			};
		});
	}, [facts, store.targets, month, elapsed, dim, isCurrent, pace, settings]);

	const tableRows = own ? rows.filter((row) => row.sp.id === own) : rows;
	const hero = useMemo(() => {
		const target = tableRows.reduce((sum, row) => sum + row.target, 0);
		const achieved = tableRows.reduce((sum, row) => sum + row.achieved, 0);
		return {
			target,
			achieved,
			ratio: target > 0 ? achieved / target : 0,
			projected: tableRows.reduce((sum, row) => sum + row.projected, 0),
			earned: tableRows.reduce((sum, row) => sum + row.earned, 0),
			pool: tableRows.reduce((sum, row) => sum + (isCurrent ? row.projectedEarned : row.earned), 0),
		};
	}, [tableRows, isCurrent]);

	const territories = useMemo(
		() =>
			TERRITORIES.map((territory) => {
				const members = rows.filter((row) => row.sp.territoryId === territory.id);
				const target = members.reduce((sum, row) => sum + row.target, 0);
				const achieved = members.reduce((sum, row) => sum + row.achieved, 0);
				return { territory, target, achieved, ratio: target > 0 ? achieved / target : 0, reps: members.length, onTrack: members.filter((row) => ON_TRACK.includes(row.pace)).length };
			}),
		[rows],
	);

	const chartData = own
		? territories.map((entry) => ({ name: entry.territory.name, target: entry.target, achieved: entry.achieved }))
		: rows.map((row) => ({ name: shortName(row.sp.name), target: row.target, achieved: row.achieved }));

	const totals = {
		target: tableRows.reduce((sum, row) => sum + row.target, 0),
		achieved: tableRows.reduce((sum, row) => sum + row.achieved, 0),
		gap: tableRows.reduce((sum, row) => sum + row.gap, 0),
		earned: tableRows.reduce((sum, row) => sum + row.earned, 0),
	};

	const canEdit = allowed("targets");
	const showEdit = role !== "sales";
	const openEditor = (row: Row) =>
		guard("targets", () => {
			setEditing(row);
			setAmount(row.target);
		});

	const save = (event: FormEvent) => {
		event.preventDefault();
		const row = editing;
		if (!row?.targetId) return;
		const targetId = row.targetId;
		guard("targets", () => {
			setSaving(true);
			void toast
				.run(
					async () => {
						await setTarget(targetId, amount);
						return true;
					},
					"Target updated",
					`${row.sp.name}: ${rp(amount)} for ${monthLabel(month, true)}`,
				)
				.then((ok) => {
					setSaving(false);
					if (ok) setEditing(null);
				});
		});
	};

	const { floorPct, baseRate, acceleratedRate } = settings.commission;
	const ownTerritory = own ? SALESPEOPLE.find((sp) => sp.id === own)?.territoryId : undefined;

	return (
		<div className="space-y-5 md:space-y-6">
			<PageHeader
				title="Sales targets"
				eyebrow={isCurrent ? `Month to date, day ${elapsed} of ${dim}` : "Closed month"}
				description={own ? "Your monthly target, achievement and commission, with territory totals for context." : "Monthly targets per salesperson against invoiced revenue, with pace and commission."}
				actions={
					<Segmented
						label="Month"
						value={month}
						onChange={setMonth}
						options={MONTHS.map((key) => ({ value: key, label: monthLabel(key).replace(" 2026", "") }))}
					/>
				}
			/>

			<Card className="overflow-hidden">
				<div className="grid grid-cols-2 gap-px bg-ink-100 md:grid-cols-3 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
					<div className="col-span-2 bg-white p-4 md:col-span-3 md:p-5 lg:col-span-1">
						<p className="flex items-center gap-2 text-sm font-medium text-ink-600">
							<TargetIcon className="size-4 text-primary-700" aria-hidden />
							{own ? "Your target" : "Company target"}, {monthLabel(month, true)}
						</p>
						<p className="num mt-2 text-hero font-semibold text-ink-900">{rpShort(hero.achieved)}</p>
						<p className="num mt-1 text-ink-600">
							of {rp(hero.target)} target <span className="font-semibold text-ink-900">{pct(hero.ratio)}</span>
						</p>
						<Meter className="mt-3" value={hero.ratio} marker={isCurrent ? pace : undefined} tone={hero.ratio >= (isCurrent ? pace : 1) ? "ok" : "hold"} label={`Achievement ${pct(hero.ratio)} of target`} />
						{isCurrent && <p className="mt-2 text-sm text-ink-600">The marker shows the expected pace: {pct(pace, 0)} of the month has passed.</p>}
					</div>
					<HeroStat
						icon={<TrendingUp className="size-4" aria-hidden />}
						label={isCurrent ? "Projected month end" : "Final revenue"}
						value={rpShort(isCurrent ? hero.projected : hero.achieved)}
						note={hero.target > 0 ? `${pct((isCurrent ? hero.projected : hero.achieved) / hero.target)} of target` : "No target set"}
						tone={(isCurrent ? hero.projected : hero.achieved) >= hero.target ? "ok" : "hold"}
					/>
					<HeroStat
						icon={<CalendarClock className="size-4" aria-hidden />}
						label="Gap to target"
						value={rpShort(Math.max(0, hero.target - hero.achieved))}
						note={isCurrent ? `${dim - elapsed} days left in ${monthLabel(month).replace(" 2026", "")}` : hero.achieved >= hero.target ? "Target reached" : "Month closed"}
						tone={hero.achieved >= hero.target ? "ok" : "neutral"}
					/>
					<HeroStat
						icon={<Wallet className="size-4" aria-hidden />}
						label={isCurrent ? "Commission pool estimate" : "Commission earned"}
						value={rpShort(hero.pool)}
						note={isCurrent ? (hero.earned > 0 ? `${rp(hero.earned)} earned on revenue to date` : `None earned yet: below the ${dec(floorPct)}% floor`) : `${own ? "Your" : "All"} commission for the month`}
						tone="neutral"
						className="col-span-2 md:col-span-1"
					/>
				</div>
				<p className="border-t border-ink-100 bg-ink-50/60 px-4 py-2.5 text-sm text-ink-600 md:px-5">
					Commission rule: nothing below {dec(floorPct)}% of target, {dec(baseRate)}% of revenue from {dec(floorPct)}% up to target, {dec(acceleratedRate)}% on all revenue once the target is reached.
				</p>
			</Card>

			<section aria-labelledby="territories-heading">
				<h2 id="territories-heading" className="mb-3 font-semibold text-ink-900">
					Territories
				</h2>
				<ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
					{territories.map((entry) => (
						<li key={entry.territory.id}>
							<Card as="div" className={clsx("relative h-full overflow-hidden p-4", ownTerritory === entry.territory.id && "ring-2 ring-primary-300")}>
								<span className="absolute inset-y-0 left-0 w-1" style={{ background: entry.territory.color }} aria-hidden />
								<div className="flex items-start justify-between gap-3">
									<div className="min-w-0">
										<p className="font-semibold text-ink-900">{entry.territory.name}</p>
										<p className="text-sm text-ink-600">
											{entry.territory.warehouseId === "CKR" ? "Cikarang DC" : "Sidoarjo DC"}
											{ownTerritory === entry.territory.id && ", your territory"}
										</p>
									</div>
									<span className="num text-lg font-semibold text-ink-900">{pct(entry.ratio, 0)}</span>
								</div>
								<p className="num mt-3 text-ink-700">
									<span className="font-semibold text-ink-900">{rpShort(entry.achieved)}</span> of {rpShort(entry.target)}
								</p>
								<Meter className="mt-2" value={entry.ratio} marker={isCurrent ? pace : undefined} tone={entry.ratio >= (isCurrent ? pace : 1) ? "ok" : "hold"} label={`${entry.territory.name} achievement`} />
								<p className="num mt-2 text-sm text-ink-600">
									{entry.onTrack} of {entry.reps} reps {isCurrent ? "on track" : "met target"}
								</p>
							</Card>
						</li>
					))}
				</ul>
			</section>

			<div className="grid gap-5 2xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] 2xl:items-start">
				<Card>
					<CardHeader title={own ? "Territory target vs achieved" : "Target vs achieved by salesperson"} subtitle={`Invoiced revenue, ${monthLabel(month, true)}${isCurrent ? " to date" : ""}`} />
					<div className="px-2 pb-3 pt-2 md:px-4" style={{ height: chartData.length * 36 + 70 }}>
						<ResponsiveContainer width="100%" height="100%">
							<BarChart data={chartData} layout="vertical" margin={{ top: 4, right: 12, bottom: 0, left: 0 }} barGap={-14} barCategoryGap={8}>
								<CartesianGrid {...GRID} vertical horizontal={false} />
								<XAxis type="number" {...AXIS} tickFormatter={axisRp} />
								<YAxis type="category" dataKey="name" {...AXIS} width={own ? 130 : 84} />
								<Tooltip content={<ChartTooltip />} cursor={{ fill: "#F5F7FA" }} />
								<Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, color: "#5F6B7E" }} />
								<Bar dataKey="target" name="Target" fill={SERIES.primarySoft} barSize={14} radius={[0, 4, 4, 0]} />
								<Bar dataKey="achieved" name="Achieved" fill={SERIES.primary} barSize={14} radius={[0, 4, 4, 0]} />
							</BarChart>
						</ResponsiveContainer>
					</div>
				</Card>

				<Card className="overflow-hidden">
					<CardHeader
						title={own ? "Your month" : "Salespeople"}
						subtitle={showEdit ? (canEdit ? "Use the pencil to change a target" : "Targets are set by the Sales Director") : `${monthLabel(month, true)}, invoiced revenue less credit notes`}
					/>
					<ul className="mt-3 divide-y divide-ink-100 border-t border-ink-100 md:hidden">
						{tableRows.map((row) => (
							<li key={row.sp.id} className={clsx("px-4 py-3", own && "bg-primary-50/60")}>
								<div className="flex items-center gap-3">
									<Avatar name={row.sp.name} />
									<div className="min-w-0 flex-1">
										<p className="truncate font-medium text-ink-900">{row.sp.name}</p>
										<p className="text-sm text-ink-600">{row.territory?.name}</p>
									</div>
									<Chip tone={PACE[row.pace].tone}>{PACE[row.pace].label}</Chip>
								</div>
								<div className="num mt-3 flex items-baseline justify-between gap-3">
									<span className="font-semibold text-ink-900">{rp(row.achieved)}</span>
									<span className="text-sm text-ink-600">of {rpShort(row.target)}, {pct(row.ratio)}</span>
								</div>
								<Meter className="mt-2" value={row.ratio} marker={isCurrent ? pace : undefined} tone={ON_TRACK.includes(row.pace) ? "ok" : "hold"} label={`${row.sp.name} achievement`} />
								<div className="num mt-2 flex items-center justify-between gap-3 text-sm text-ink-600">
									<span>Gap {rpShort(row.gap)}</span>
									<span>
										Commission {dec(row.rate)}%: <span className="font-medium text-ink-900">{rp(row.earned)}</span>
									</span>
								</div>
								{showEdit && row.targetId && (
									<Button size="sm" variant="secondary" className="mt-3 w-full" icon={<Pencil className="size-4" aria-hidden />} onClick={() => openEditor(row)}>
										Edit target
									</Button>
								)}
							</li>
						))}
					</ul>
					<div className="scroll-thin mt-3 hidden overflow-x-auto md:block">
						<table className="w-full text-left">
							<thead>
								<tr>
									<th scope="col" className={th}>
										Salesperson
									</th>
									<th scope="col" className={clsx(th, "text-right")}>
										Target
									</th>
									<th scope="col" className={clsx(th, "text-right")}>
										Achieved
									</th>
									<th scope="col" className={th}>
										Achievement
									</th>
									<th scope="col" className={clsx(th, "text-right")}>
										Gap
									</th>
									<th scope="col" className={th}>
										{isCurrent ? "Pace" : "Result"}
									</th>
									<th scope="col" className={clsx(th, "text-right")}>
										Commission
									</th>
									{showEdit && (
										<th scope="col" className={th}>
											<span className="sr-only">Edit</span>
										</th>
									)}
								</tr>
							</thead>
							<tbody className="num">
								{tableRows.map((row) => (
									<tr key={row.sp.id} className={clsx("hover:bg-ink-50/70", own && "bg-primary-50/60")}>
										<td className={td}>
											<div className="flex items-center gap-2.5">
												<Avatar name={row.sp.name} />
												<div className="min-w-0">
													<p className="font-medium text-ink-900">{row.sp.name}</p>
													<p className="flex items-center gap-1.5 text-xs text-ink-600">
														<span className="size-2 rounded-full" style={{ background: row.territory?.color }} aria-hidden />
														{row.territory?.name}
													</p>
												</div>
											</div>
										</td>
										<td className={clsx(td, "text-right")}>{rp(row.target)}</td>
										<td className={clsx(td, "text-right font-medium text-ink-900")}>{rp(row.achieved)}</td>
										<td className={clsx(td, "min-w-36")}>
											<div className="flex items-center gap-2">
												<Meter size="sm" value={row.ratio} marker={isCurrent ? pace : undefined} tone={ON_TRACK.includes(row.pace) ? "ok" : "hold"} label={`${row.sp.name} achievement`} />
												<span className="w-14 shrink-0 text-right text-ink-900">{pct(row.ratio)}</span>
											</div>
										</td>
										<td className={clsx(td, "text-right", row.gap > 0 ? "text-ink-700" : "text-ok-700")}>{row.gap > 0 ? rpShort(row.gap) : "Reached"}</td>
										<td className={td}>
											<Chip tone={PACE[row.pace].tone}>{PACE[row.pace].label}</Chip>
										</td>
										<td className={clsx(td, "text-right")}>
											<p className="font-medium text-ink-900">{rp(row.earned)}</p>
											<p className="text-xs text-ink-600">{dec(row.rate)}% rate</p>
										</td>
										{showEdit && (
											<td className={clsx(td, "text-right")}>
												{row.targetId && (
													<Button size="icon" variant="ghost" aria-label={`Edit target for ${row.sp.name}`} onClick={() => openEditor(row)}>
														<Pencil className="size-4" aria-hidden />
													</Button>
												)}
											</td>
										)}
									</tr>
								))}
							</tbody>
							{!own && (
								<tfoot className="num font-semibold text-ink-900">
									<tr className="bg-ink-50">
										<td className={td}>All salespeople</td>
										<td className={clsx(td, "text-right")}>{rp(totals.target)}</td>
										<td className={clsx(td, "text-right")}>{rp(totals.achieved)}</td>
										<td className={td}>{pct(totals.target > 0 ? totals.achieved / totals.target : 0)}</td>
										<td className={clsx(td, "text-right")}>{rpShort(totals.gap)}</td>
										<td className={td} />
										<td className={clsx(td, "text-right")}>{rp(totals.earned)}</td>
										{showEdit && <td className={td} />}
									</tr>
								</tfoot>
							)}
						</table>
					</div>
				</Card>
			</div>

			<Dialog
				open={Boolean(editing)}
				onClose={() => setEditing(null)}
				size="sm"
				title={editing ? `Target for ${editing.sp.name}` : "Edit target"}
				description={`${monthLabel(month, true)}. Achievement and commission recalculate immediately.`}
				footer={
					<>
						<Button variant="ghost" onClick={() => setEditing(null)}>
							Cancel
						</Button>
						<Button variant="primary" type="submit" form="target-form" loading={saving} disabled={amount <= 0}>
							Save target
						</Button>
					</>
				}
			>
				{editing && (
					<form id="target-form" onSubmit={save} className="space-y-4">
						<Field label="Monthly target, before PPN" hint={`Currently ${rp(editing.target)}. Achieved so far: ${rp(editing.achieved)}.`}>
							{(props) => <MoneyInput {...props} value={amount} onChange={setAmount} data-autofocus />}
						</Field>
						{amount > 0 && (
							<p className="num text-sm text-ink-600">
								At this target the achievement is {pct(editing.achieved / amount)} and the commission estimate is {rp(commission(editing.achieved, amount, settings).amount)}.
							</p>
						)}
					</form>
				)}
			</Dialog>
		</div>
	);
}

function HeroStat({ icon, label, value, note, tone, className }: { icon: ReactNode; label: string; value: string; note: string; tone: "ok" | "hold" | "neutral"; className?: string }) {
	return (
		<div className={clsx("bg-white p-4 md:p-5", className)}>
			<p className="flex items-center gap-2 text-sm font-medium text-ink-600">
				<span className="text-primary-700">{icon}</span>
				{label}
			</p>
			<p className="num mt-2 text-metric font-semibold text-ink-900">{value}</p>
			<p className={clsx("num mt-1 text-sm", tone === "ok" ? "text-ok-700" : tone === "hold" ? "text-hold-800" : "text-ink-600")}>{note}</p>
		</div>
	);
}
