import { clsx } from "clsx";
import { useLiveQuery } from "dexie-react-hooks";
import { ChevronRight, Coins, Crown, UserPlus, Users, UserRoundPlus } from "lucide-react";
import { useDeferredValue, useMemo, useState } from "react";
import { useCatalog } from "../db/hooks";
import { type Customer, db } from "../db/schema";
import { Page } from "../layout/AppShell";
import { addDays, fmtDate, num, relativeTime, rp, rpCompact } from "../lib/format";
import { Avatar, Badge, Button, Card, EmptyState, PageHeader, SearchInput, Segmented, Skeleton, Stat } from "../ui/primitives";
import { AddCustomerDialog, phoneKey } from "./customers/AddCustomerDialog";
import { CustomerProfile } from "./customers/CustomerProfile";
import { tierFor } from "./register/dialogs";

type Sort = "recent" | "spend" | "points";
type TierFilter = "all" | "Lumbung" | "Roti" | "Biji";

const PAGE = 25;

export default function Customers() {
	const catalog = useCatalog();
	const customers = useLiveQuery(() => db.customers.toArray(), []);
	const [query, setQuery] = useState("");
	const deferred = useDeferredValue(query);
	const [sort, setSort] = useState<Sort>("recent");
	const [tier, setTier] = useState<TierFilter>("all");
	const [limit, setLimit] = useState(PAGE);
	const [adding, setAdding] = useState(false);
	const [profileId, setProfileId] = useState<string | null>(null);

	const tierCounts = useMemo(() => {
		const counts: Record<TierFilter, number> = { all: 0, Lumbung: 0, Roti: 0, Biji: 0 };
		for (const customer of customers ?? []) {
			counts.all += 1;
			counts[tierFor(customer.totalSpent).name as TierFilter] += 1;
		}
		return counts;
	}, [customers]);

	const rows = useMemo(() => {
		if (!customers) return [];
		const text = deferred.trim().toLowerCase();
		const digits = text.replace(/\D/g, "");
		const matches = customers.filter((customer) => {
			if (tier !== "all" && tierFor(customer.totalSpent).name !== tier) return false;
			if (!text) return true;
			if (customer.name.toLowerCase().includes(text) || customer.email.toLowerCase().includes(text)) return true;
			return digits.length >= 3 && (customer.phone.replace(/\D/g, "").includes(digits) || phoneKey(customer.phone).includes(phoneKey(digits)));
		});
		const by: Record<Sort, (a: Customer, b: Customer) => number> = {
			recent: (a, b) => (b.lastVisit ?? b.joinedAt) - (a.lastVisit ?? a.joinedAt),
			spend: (a, b) => b.totalSpent - a.totalSpent,
			points: (a, b) => b.points - a.points,
		};
		return matches.sort(by[sort]);
	}, [customers, deferred, sort, tier]);

	const stats = useMemo(() => {
		const list = customers ?? [];
		const monthAgo = addDays(Date.now(), -30);
		const points = list.reduce((sum, customer) => sum + customer.points, 0);
		return {
			total: list.length,
			active: list.filter((customer) => (customer.lastVisit ?? 0) >= monthAgo).length,
			points,
			newMembers: list.filter((customer) => customer.joinedAt >= monthAgo).length,
		};
	}, [customers]);

	const visible = rows.slice(0, limit);

	return (
		<Page>
			<PageHeader
				title="Customers"
				description="Members of the Lumbung loyalty programme across both outlets. Search by name, phone or email, and open a profile for history and points."
				actions={
					<Button variant="primary" icon={UserPlus} onClick={() => setAdding(true)}>
						Add customer
					</Button>
				}
			/>

			<div className="mt-6 grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
				{customers ? (
					<>
						<Stat label="Members" value={num(stats.total)} icon={Users} hint={`${num(tierCounts.Lumbung)} in Lumbung tier`} />
						<Stat label="Visited in 30 days" value={num(stats.active)} icon={Crown} hint={stats.total ? `${Math.round((stats.active / stats.total) * 100)}% of members` : undefined} />
						<Stat label="Points outstanding" value={num(stats.points)} icon={Coins} hint={`Worth ${rpCompact(stats.points * catalog.config.pointValue)}`} />
						<Stat label="New in 30 days" value={num(stats.newMembers)} icon={UserRoundPlus} hint="Signed up at the till" />
					</>
				) : (
					Array.from({ length: 4 }, (_, index) => <Skeleton key={index} className="h-[7.5rem] rounded-card" />)
				)}
			</div>

			<Card className="mt-6" aria-labelledby="customer-list">
				<h2 id="customer-list" className="sr-only">
					Customer list
				</h2>
				<div className="flex flex-col gap-3 border-b border-line p-4 md:p-5 lg:flex-row lg:items-center lg:justify-between">
					<SearchInput
						label="Search customers"
						placeholder="Search name, phone or email"
						value={query}
						onChange={(value) => {
							setQuery(value);
							setLimit(PAGE);
						}}
						className="w-full lg:max-w-sm"
					/>
					<div className="flex flex-wrap items-center gap-2">
						<span className="text-sm font-medium text-ink-3">
							Sort
						</span>
						<Segmented
							label="Sort customers"
							value={sort}
							onChange={(value) => {
								setSort(value);
								setLimit(PAGE);
							}}
							options={[
								{ value: "recent", label: "Recent" },
								{ value: "spend", label: "Top spend" },
								{ value: "points", label: "Points" },
							]}
						/>
					</div>
				</div>
				<div className="no-scrollbar flex gap-2 overflow-x-auto px-4 pt-3 md:px-5" role="group" aria-label="Filter by tier">
					{(["all", "Lumbung", "Roti", "Biji"] as const).map((value) => (
						<button
							key={value}
							type="button"
							aria-pressed={tier === value}
							onClick={() => {
								setTier(value);
								setLimit(PAGE);
							}}
							className={clsx(
								"inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-3.5 text-sm font-semibold transition-colors xl:h-9",
								tier === value ? "border-ink bg-ink text-white" : "border-line-strong bg-white text-ink-2 hover:border-slate-400 hover:bg-slate-50",
							)}
						>
							{value === "all" ? "All tiers" : value}
							<span className={clsx("rounded-full px-1.5 text-xs", tier === value ? "bg-white/15" : "bg-slate-100 text-ink-3")}>{num(tierCounts[value])}</span>
						</button>
					))}
				</div>

				{!customers ? (
					<div className="space-y-2 p-4 md:p-5">
						{Array.from({ length: 8 }, (_, index) => (
							<Skeleton key={index} className="h-14 w-full" />
						))}
					</div>
				) : rows.length === 0 ? (
					<EmptyState
						icon={Users}
						title={query ? "No customer matches that search" : "No customers in this tier yet"}
						action={
							<Button icon={UserPlus} onClick={() => setAdding(true)}>
								Add customer
							</Button>
						}
					>
						{query ? "Check the spelling or try the last digits of the phone number." : "Customers move up a tier as their lifetime spend grows."}
					</EmptyState>
				) : (
					<>
						<div className="mt-3 hidden overflow-x-auto md:block">
							<table className="w-full min-w-[52rem] text-left text-sm">
								<thead className="border-y border-line bg-slate-50 text-[13px] text-ink-3">
									<tr>
										<th scope="col" className="px-5 py-2.5 font-semibold">Customer</th>
										<th scope="col" className="px-3 py-2.5 font-semibold">Phone</th>
										<th scope="col" className="px-3 py-2.5 font-semibold">Tier</th>
										<th scope="col" className="px-3 py-2.5 text-right font-semibold">Points</th>
										<th scope="col" className="px-3 py-2.5 text-right font-semibold">Visits</th>
										<th scope="col" className="px-3 py-2.5 text-right font-semibold">Total spent</th>
										<th scope="col" className="px-5 py-2.5 font-semibold">Last visit</th>
									</tr>
								</thead>
								<tbody className="divide-y divide-line">
									{visible.map((customer) => {
										const level = tierFor(customer.totalSpent);
										return (
											<tr key={customer.id} className="group cursor-pointer transition-colors hover:bg-slate-50" onClick={() => setProfileId(customer.id)}>
												<td className="px-5 py-2.5">
													<div className="flex items-center gap-3">
														<Avatar name={customer.name} tone={level.name === "Lumbung" ? "dark" : level.name === "Roti" ? "brand" : "light"} />
														<div className="min-w-0">
															<button
																type="button"
																onClick={(event) => {
																	event.stopPropagation();
																	setProfileId(customer.id);
																}}
																className="-my-3 block max-w-full truncate rounded py-3 text-left font-semibold text-ink group-hover:text-brand-strong group-hover:underline"
															>
																{customer.name}
															</button>
															<p className="truncate text-[13px] text-ink-3">{customer.email || "No email"}</p>
														</div>
													</div>
												</td>
												<td className="money px-3 py-2.5 whitespace-nowrap text-ink-2">{customer.phone}</td>
												<td className="px-3 py-2.5">
													<Badge tone={level.tone}>{level.name}</Badge>
												</td>
												<td className="money px-3 py-2.5 text-right font-medium text-ink">{num(customer.points)}</td>
												<td className="money px-3 py-2.5 text-right text-ink-2">{num(customer.visits)}</td>
												<td className="money px-3 py-2.5 text-right font-medium text-ink">{rp(customer.totalSpent)}</td>
												<td className="px-5 py-2.5 whitespace-nowrap text-ink-2" title={customer.lastVisit ? fmtDate(customer.lastVisit) : undefined}>
													{customer.lastVisit ? relativeTime(customer.lastVisit) : "Not yet"}
												</td>
											</tr>
										);
									})}
								</tbody>
							</table>
						</div>

						<ul className="mt-2 divide-y divide-line md:hidden">
							{visible.map((customer) => {
								const level = tierFor(customer.totalSpent);
								return (
									<li key={customer.id}>
										<button type="button" onClick={() => setProfileId(customer.id)} className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-slate-50 active:bg-slate-100">
											<Avatar name={customer.name} className="size-11 text-sm" tone={level.name === "Lumbung" ? "dark" : level.name === "Roti" ? "brand" : "light"} />
											<div className="min-w-0 flex-1">
												<div className="flex items-center gap-2">
													<span className="truncate text-base font-semibold text-ink">{customer.name}</span>
													<Badge tone={level.tone}>{level.name}</Badge>
												</div>
												<p className="money truncate text-sm text-ink-3">{customer.phone}</p>
												<p className="money mt-0.5 text-sm text-ink-2">
													{num(customer.points)} pts, {num(customer.visits)} visits, {rp(customer.totalSpent)}
												</p>
											</div>
											<ChevronRight aria-hidden className="size-5 shrink-0 text-ink-4" />
										</button>
									</li>
								);
							})}
						</ul>

						<div className="flex flex-col items-center gap-2 border-t border-line px-4 py-3 text-sm text-ink-3 sm:flex-row sm:justify-between md:px-5">
							<span>
								Showing {num(visible.length)} of {num(rows.length)} customers
							</span>
							{visible.length < rows.length && (
								<Button size="sm" onClick={() => setLimit((current) => current + PAGE)}>
									Show {Math.min(PAGE, rows.length - visible.length)} more
								</Button>
							)}
						</div>
					</>
				)}
			</Card>

			{adding && (
				<AddCustomerDialog
					onClose={() => setAdding(false)}
					onCreated={(customer) => {
						setAdding(false);
						setProfileId(customer.id);
					}}
				/>
			)}
			<CustomerProfile customerId={profileId} onClose={() => setProfileId(null)} />
		</Page>
	);
}
