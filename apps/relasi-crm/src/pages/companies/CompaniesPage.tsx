import clsx from "clsx";
import { Building, Download, Plus, SearchX } from "lucide-react";
import { useMemo, useState, type MouseEvent, type ReactNode } from "react";
import { Link, useNavigate } from "react-router";
import { useCreate } from "../../components/create/CreateProvider";
import { COMPANY_TAGS, INDUSTRIES } from "../../db/catalog";
import { useCompanies, useUserMap } from "../../db/hooks";
import { downloadCsv } from "../../lib/csv";
import { DAY, toDateInput } from "../../lib/dates";
import { formatDate, formatNumber, formatRelativeDay, pluralize } from "../../lib/format";
import { useSession } from "../../state/session";
import { useToast } from "../../state/toast";
import { Button } from "../../ui/Button";
import { Card, EmptyState, Money, PageHeader, UserAvatar } from "../../ui/display";
import { Field, SearchInput, Select } from "../../ui/forms";
import { ActiveFilters, ChipFilter, FilterDrawer, FiltersButton, ListSkeleton, ShowMore, SortHeader, TagList, tagVocabulary, usePaging, useQueryState, type ActiveFilter } from "../contacts/parts";
import { CompanyMonogram, SIZE_BANDS, emptyStats, sizeBandOf, useCompanyStats, useLastActivityByCompany, type SizeBand } from "./parts";

type SortKey = "name" | "pipeline" | "activity";

const PAGE_SIZE = 50;
const SORTS: { value: SortKey; label: string }[] = [
	{ value: "name", label: "Sort by name" },
	{ value: "pipeline", label: "Sort by open pipeline" },
	{ value: "activity", label: "Sort by last activity" },
];
const DRAWER_KEYS = ["industry", "city", "size", "owner"] as const;
type DrawerKey = (typeof DRAWER_KEYS)[number];

export function CompaniesPage() {
	const companies = useCompanies();
	const users = useUserMap();
	const stats = useCompanyStats();
	const lastActivity = useLastActivityByCompany();
	const { userId } = useSession();
	const create = useCreate();
	const toast = useToast();
	const navigate = useNavigate();
	const query = useQueryState();
	const [filtersOpen, setFiltersOpen] = useState(false);

	const search = query.get("q");
	const tag = query.get("tag");
	const industry = query.get("industry");
	const city = query.get("city");
	const size = query.get("size") as SizeBand | "";
	const owner = query.get("owner");
	const sort = (SORTS.some((s) => s.value === query.get("sort")) ? query.get("sort") : "name") as SortKey;
	const paging = usePaging(query.signature, PAGE_SIZE);

	const base = useMemo(() => {
		if (!companies) return undefined;
		const needle = search.trim().toLowerCase();
		return companies.filter((c) => {
			if (needle && !c.search.includes(needle) && !c.city.toLowerCase().includes(needle)) return false;
			if (industry && c.industry !== industry) return false;
			if (city && c.city !== city) return false;
			if (size && sizeBandOf(c.employees) !== size) return false;
			if (owner && c.ownerId !== owner) return false;
			return true;
		});
	}, [companies, search, industry, city, size, owner]);

	const rows = useMemo(() => {
		if (!base || !stats || !lastActivity) return undefined;
		const list = tag ? base.filter((c) => c.tags.includes(tag)) : [...base];
		if (sort === "name") list.sort((a, b) => a.name.localeCompare(b.name));
		else if (sort === "pipeline") list.sort((a, b) => (stats.get(b.id)?.openValue ?? 0) - (stats.get(a.id)?.openValue ?? 0) || a.name.localeCompare(b.name));
		else list.sort((a, b) => (lastActivity.get(b.id) ?? 0) - (lastActivity.get(a.id) ?? 0));
		return list;
	}, [base, tag, sort, stats, lastActivity]);

	const tags = useMemo(() => tagVocabulary(COMPANY_TAGS, companies), [companies]);
	const tagOptions = useMemo(() => tags.map((t) => ({ value: t, label: t, count: base?.filter((c) => c.tags.includes(t)).length ?? 0 })), [tags, base]);
	const cities = useMemo(() => [...new Set(companies?.map((c) => c.city))].sort(), [companies]);
	const owners = useMemo(() => {
		const ids = new Set(companies?.map((c) => c.ownerId));
		return [...(users?.values() ?? [])]
			.filter((u) => ids.has(u.id))
			.sort((a, b) => a.name.localeCompare(b.name))
			.map((u) => ({ id: u.id, name: u.id === userId ? `${u.name} (you)` : u.name }));
	}, [companies, users, userId]);

	if (!companies || !users || !stats || !lastActivity || !rows || !base) return <ListSkeleton />;

	const totalOpen = companies.reduce((sum, c) => sum + (stats.get(c.id)?.openValue ?? 0), 0);
	const withOpen = companies.filter((c) => (stats.get(c.id)?.openCount ?? 0) > 0).length;
	const active: ActiveFilter[] = [
		...(industry ? [{ key: "industry", label: industry }] : []),
		...(city ? [{ key: "city", label: city }] : []),
		...(size ? [{ key: "size", label: SIZE_BANDS.find((b) => b.value === size)?.label ?? size }] : []),
		...(owner ? [{ key: "owner", label: `Owner: ${users.get(owner)?.name ?? "Unknown"}` }] : []),
	];
	const clearAll = () => query.set({ q: null, tag: null, industry: null, city: null, size: null, owner: null });
	const clearDrawer = () => query.set(Object.fromEntries(DRAWER_KEYS.map((k) => [k, null])));
	const visible = rows.slice(0, paging.count);
	const now = Date.now();

	const exportCsv = () => {
		downloadCsv(
			`relasi-companies-${toDateInput(now)}.csv`,
			["Company", "Industry", "City", "Address", "Employees", "Size band", "Website", "Phone", "Owner", "Tags", "Open deals", "Open pipeline (IDR)", "Won revenue (IDR)", "Last activity"],
			rows.map((c) => {
				const s = stats.get(c.id) ?? emptyStats();
				const last = lastActivity.get(c.id);
				return [
					c.name,
					c.industry,
					c.city,
					c.address,
					c.employees,
					SIZE_BANDS.find((b) => b.value === sizeBandOf(c.employees))?.label ?? "",
					c.website,
					c.phone,
					users.get(c.ownerId)?.name ?? "",
					c.tags.join("; "),
					s.openCount,
					Math.round(s.openValue),
					Math.round(s.wonValue),
					last ? toDateInput(last) : "",
				];
			}),
		);
		toast({ title: `Exported ${pluralize(rows.length, "company", "companies")}`, description: "Includes open pipeline and won revenue per account." });
	};

	const openRow = (event: MouseEvent<HTMLTableRowElement>, id: string) => {
		if ((event.target as HTMLElement).closest("a, button")) return;
		navigate(`/companies/${id}`);
	};

	const filterProps = { industry, city, size, owner, cities, owners, onChange: (key: DrawerKey, value: string | null) => query.set({ [key]: value }) };

	return (
		<div className="space-y-5">
			<PageHeader
				title="Companies"
				description={
					<>
						{pluralize(companies.length, "account")}, {formatNumber(withOpen)} with open deals worth <Money value={totalOpen} compact className="font-medium text-fg" />.
					</>
				}
				actions={
					<>
						<Button icon={<Download aria-hidden />} onClick={exportCsv} disabled={rows.length === 0} className="flex-1 md:flex-none">
							Export CSV
						</Button>
						<Button variant="primary" icon={<Plus aria-hidden />} onClick={() => create("company")} className="flex-1 md:flex-none">
							New company
						</Button>
					</>
				}
			/>

			<div className="space-y-3">
				<div className="flex flex-col gap-2 md:flex-row md:items-center">
					<SearchInput label="Search companies by name or city" placeholder="Search company or city" value={search} onChange={(event) => query.set({ q: event.target.value })} className="md:w-72 xl:w-64" />
					<div className="flex items-center gap-2 md:flex-1">
						<div className="hidden xl:flex xl:items-center xl:gap-2">
							<FilterFields {...filterProps} />
						</div>
						<FiltersButton count={active.length} onClick={() => setFiltersOpen(true)} className="flex-1 md:flex-none xl:hidden" />
						<Select aria-label="Sort companies" value={sort} onChange={(event) => query.set({ sort: event.target.value === "name" ? null : event.target.value })} className="flex-1 md:ml-auto md:w-52 md:flex-none xl:w-48">
							{SORTS.map((s) => (
								<option key={s.value} value={s.value}>
									{s.label}
								</option>
							))}
						</Select>
					</div>
				</div>
				<ChipFilter label="Filter by tag" options={tagOptions} value={tag} onChange={(value) => query.set({ tag: value })} allLabel="All companies" allCount={base.length} />
				<ActiveFilters filters={active} onRemove={(key) => query.set({ [key]: null })} onClear={clearAll} pillsClassName="xl:hidden" />
			</div>

			{rows.length === 0 ? (
				<Card>
					{companies.length === 0 ? (
						<EmptyState icon={<Building />} title="No companies yet" description="Add the accounts you sell to, then attach contacts and deals." action={<Button variant="primary" icon={<Plus aria-hidden />} onClick={() => create("company")}>New company</Button>} />
					) : (
						<EmptyState icon={<SearchX />} title="No companies match" description="Try a shorter search or remove a filter to widen the list." action={<Button onClick={clearAll}>Clear search and filters</Button>} />
					)}
				</Card>
			) : (
				<>
					<Card className="hidden overflow-hidden md:block">
						<div className="overflow-x-auto">
							<table className="w-full text-left text-sm">
								<caption className="sr-only">Companies, {pluralize(rows.length, "result")}</caption>
								<thead className="border-b border-line bg-sunken/60 text-xs text-muted">
									<tr>
										<SortHeader label="Company" active={sort === "name"} direction="ascending" onClick={() => query.set({ sort: null })} className="pl-4 md:pl-5" />
										<th scope="col" className="hidden px-3 py-2.5 font-medium xl:table-cell">
											Industry and city
										</th>
										<th scope="col" className="hidden px-3 py-2.5 text-right font-medium lg:table-cell">
											Employees
										</th>
										<SortHeader label="Open pipeline" active={sort === "pipeline"} direction="descending" onClick={() => query.set({ sort: "pipeline" })} align="right" />
										<th scope="col" className="hidden px-3 py-2.5 text-right font-medium lg:table-cell">
											Won
										</th>
										<SortHeader label="Last activity" active={sort === "activity"} direction="descending" onClick={() => query.set({ sort: "activity" })} />
										<th scope="col" className="px-3 py-2.5 font-medium">
											Owner
										</th>
										<th scope="col" className="hidden py-2.5 pl-3 pr-5 font-medium xl:table-cell">
											Tags
										</th>
									</tr>
								</thead>
								<tbody className="divide-y divide-line">
									{visible.map((c) => {
										const s = stats.get(c.id) ?? emptyStats();
										const last = lastActivity.get(c.id);
										return (
											<tr key={c.id} onClick={(event) => openRow(event, c.id)} className="cursor-pointer transition-colors duration-150 hover:bg-hover">
												<td className="max-w-72 py-2.5 pl-4 pr-3 md:pl-5">
													<div className="flex min-w-0 items-center gap-3">
														<CompanyMonogram name={c.name} />
														<div className="min-w-0">
															<Link to={`/companies/${c.id}`} className="block truncate rounded font-medium text-fg hover:text-accent">
																{c.name}
															</Link>
															<p className="truncate text-xs text-subtle xl:hidden">
																{c.industry}, {c.city}
															</p>
															<p className="hidden truncate text-xs text-subtle xl:block">{c.website}</p>
														</div>
													</div>
												</td>
												<td className="hidden px-3 py-2.5 xl:table-cell">
													<p className="whitespace-nowrap text-fg">{c.industry}</p>
													<p className="text-xs text-subtle">{c.city}</p>
												</td>
												<td className="hidden px-3 py-2.5 text-right lg:table-cell">
													<span className="tabular-nums text-fg">{formatNumber(c.employees)}</span>
												</td>
												<td className="whitespace-nowrap px-3 py-2.5 text-right">
													{s.openCount > 0 ? (
														<>
															<Money value={s.openValue} compact className="font-medium text-fg" />
															<p className="text-xs text-subtle">{pluralize(s.openCount, "open deal")}</p>
														</>
													) : (
														<span className="text-xs text-subtle">No open deals</span>
													)}
												</td>
												<td className="hidden whitespace-nowrap px-3 py-2.5 text-right lg:table-cell">
													{s.wonValue > 0 ? <Money value={s.wonValue} compact className="text-fg" /> : <span className="text-subtle">None</span>}
												</td>
												<td className="whitespace-nowrap px-3 py-2.5">
													<LastActivity at={last} now={now} />
												</td>
												<td className="px-3 py-2.5">
													<UserAvatar user={users.get(c.ownerId)} size="sm" />
												</td>
												<td className="hidden py-2.5 pl-3 pr-5 xl:table-cell">
													<TagList tags={c.tags} className="flex-nowrap" />
												</td>
											</tr>
										);
									})}
								</tbody>
							</table>
						</div>
						<div className="border-t border-line">
							<ShowMore shown={visible.length} total={rows.length} noun="company" onMore={paging.more} pageSize={PAGE_SIZE} />
						</div>
					</Card>

					<div className="md:hidden">
						<ul className="space-y-2.5" aria-label="Companies">
							{visible.map((c) => {
								const s = stats.get(c.id) ?? emptyStats();
								const last = lastActivity.get(c.id);
								return (
									<li key={c.id}>
										<Link to={`/companies/${c.id}`} className="block rounded-xl border border-line bg-surface p-3.5 shadow-card transition-colors active:bg-sunken">
											<div className="flex gap-3">
												<CompanyMonogram name={c.name} />
												<div className="min-w-0 flex-1">
													<div className="flex items-baseline justify-between gap-2">
														<p className="truncate font-semibold text-fg">{c.name}</p>
														<UserAvatar user={users.get(c.ownerId)} size="xs" />
													</div>
													<p className="truncate text-xs text-muted">
														{c.industry}, {c.city}, {formatNumber(c.employees)} staff
													</p>
												</div>
											</div>
											<div className="mt-3 grid grid-cols-3 gap-2 rounded-lg bg-sunken/70 px-3 py-2 text-xs">
												<div className="min-w-0">
													<p className="text-muted">Open pipeline</p>
													<p className="truncate font-semibold text-fg">{s.openCount > 0 ? <Money value={s.openValue} compact /> : "None"}</p>
												</div>
												<div className="min-w-0">
													<p className="text-muted">Won</p>
													<p className="truncate font-semibold text-fg">{s.wonValue > 0 ? <Money value={s.wonValue} compact /> : "None"}</p>
												</div>
												<div className="min-w-0">
													<p className="text-muted">Last activity</p>
													<p className="truncate font-medium text-fg">{last ? formatRelativeDay(last, now) : "None"}</p>
												</div>
											</div>
										</Link>
									</li>
								);
							})}
						</ul>
						<ShowMore shown={visible.length} total={rows.length} noun="company" onMore={paging.more} pageSize={PAGE_SIZE} />
					</div>
				</>
			)}

			<FilterDrawer open={filtersOpen} onClose={() => setFiltersOpen(false)} onClear={clearDrawer} resultCount={rows.length} noun="company">
				<FilterFields stacked {...filterProps} />
			</FilterDrawer>
		</div>
	);
}

function LastActivity({ at, now }: { at: number | undefined; now: number }) {
	if (!at) return <span className="text-sm text-subtle">None yet</span>;
	const stale = now - at > 30 * DAY;
	return (
		<span title={formatDate(at)} className={clsx("text-sm tabular-nums", stale ? "font-medium text-warning" : "text-muted")}>
			{formatRelativeDay(at, now)}
		</span>
	);
}

function FilterFields({
	industry,
	city,
	size,
	owner,
	cities,
	owners,
	onChange,
	stacked,
}: {
	industry: string;
	city: string;
	size: string;
	owner: string;
	cities: string[];
	owners: { id: string; name: string }[];
	onChange: (key: DrawerKey, value: string | null) => void;
	stacked?: boolean;
}) {
	const wrap = (label: string, control: (props: { id?: string; "aria-label"?: string }) => ReactNode) =>
		stacked ? <Field label={label}>{(props) => control(props)}</Field> : control({ "aria-label": label });
	const width = stacked ? undefined : "w-36";
	return (
		<>
			{wrap("Industry", (props) => (
				<Select {...props} value={industry} onChange={(e) => onChange("industry", e.target.value || null)} className={width}>
					<option value="">All industries</option>
					{INDUSTRIES.map((i) => (
						<option key={i}>{i}</option>
					))}
				</Select>
			))}
			{wrap("City", (props) => (
				<Select {...props} value={city} onChange={(e) => onChange("city", e.target.value || null)} className={width}>
					<option value="">All cities</option>
					{cities.map((c) => (
						<option key={c}>{c}</option>
					))}
				</Select>
			))}
			{wrap("Company size", (props) => (
				<Select {...props} value={size} onChange={(e) => onChange("size", e.target.value || null)} className={width}>
					<option value="">All sizes</option>
					{SIZE_BANDS.map((b) => (
						<option key={b.value} value={b.value}>
							{b.label}, {b.hint}
						</option>
					))}
				</Select>
			))}
			{wrap("Owner", (props) => (
				<Select {...props} value={owner} onChange={(e) => onChange("owner", e.target.value || null)} className={width}>
					<option value="">All owners</option>
					{owners.map((u) => (
						<option key={u.id} value={u.id}>
							{u.name}
						</option>
					))}
				</Select>
			))}
		</>
	);
}
