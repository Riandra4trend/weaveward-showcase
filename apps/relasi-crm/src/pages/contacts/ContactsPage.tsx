import clsx from "clsx";
import { Download, Plus, SearchX, UsersRound } from "lucide-react";
import { useMemo, useState, type MouseEvent, type ReactNode } from "react";
import { Link, useNavigate } from "react-router";
import { useCreate } from "../../components/create/CreateProvider";
import { CONTACT_TAGS, INDUSTRIES } from "../../db/catalog";
import { useCompanyMap, useContacts, useUserMap } from "../../db/hooks";
import type { Company, Contact } from "../../db/types";
import { downloadCsv } from "../../lib/csv";
import { DAY, toDateInput } from "../../lib/dates";
import { formatDate, formatRelativeDay, pluralize } from "../../lib/format";
import { useSession } from "../../state/session";
import { useToast } from "../../state/toast";
import { Button } from "../../ui/Button";
import { Avatar, Card, EmptyState, PageHeader, UserAvatar } from "../../ui/display";
import { Field, SearchInput, Select } from "../../ui/forms";
import { ActiveFilters, ChipFilter, FilterDrawer, FiltersButton, ListSkeleton, ShowMore, SortHeader, TagList, tagVocabulary, usePaging, useQueryState, type ActiveFilter } from "./parts";

type SortKey = "name" | "recent" | "company";
type Recency = "" | "recent" | "cold";

const PAGE_SIZE = 50;
const SORTS: { value: SortKey; label: string }[] = [
	{ value: "name", label: "Sort by name" },
	{ value: "recent", label: "Sort by last contacted" },
	{ value: "company", label: "Sort by company" },
];
const RECENCY: { value: Recency; label: string }[] = [
	{ value: "", label: "Any contact date" },
	{ value: "recent", label: "Contacted in last 30 days" },
	{ value: "cold", label: "Not contacted in 60+ days" },
];
const DRAWER_KEYS = ["industry", "city", "owner", "contacted"] as const;

const fullName = (c: Contact) => `${c.firstName} ${c.lastName}`;

export function ContactsPage() {
	const contacts = useContacts();
	const companies = useCompanyMap();
	const users = useUserMap();
	const { userId } = useSession();
	const create = useCreate();
	const toast = useToast();
	const navigate = useNavigate();
	const query = useQueryState();
	const [filtersOpen, setFiltersOpen] = useState(false);
	const [now] = useState(() => Date.now());

	const search = query.get("q");
	const tag = query.get("tag");
	const industry = query.get("industry");
	const city = query.get("city");
	const owner = query.get("owner");
	const recency = query.get("contacted") as Recency;
	const sort = (SORTS.some((s) => s.value === query.get("sort")) ? query.get("sort") : "name") as SortKey;
	const paging = usePaging(query.signature, PAGE_SIZE);

	/* Everything except the tag filter, so tag chips can show live counts. */
	const base = useMemo(() => {
		if (!contacts || !companies) return undefined;
		const needle = search.trim().toLowerCase();
		return contacts.filter((c) => {
			const company = companies.get(c.companyId);
			if (needle && !c.search.includes(needle) && !c.email.toLowerCase().includes(needle)) return false;
			if (industry && company?.industry !== industry) return false;
			if (city && company?.city !== city) return false;
			if (owner && c.ownerId !== owner) return false;
			if (recency === "recent" && !(c.lastContactedAt && now - c.lastContactedAt <= 30 * DAY)) return false;
			if (recency === "cold" && c.lastContactedAt && now - c.lastContactedAt < 60 * DAY) return false;
			return true;
		});
	}, [contacts, companies, search, industry, city, owner, recency, now]);

	const rows = useMemo(() => {
		if (!base || !companies) return undefined;
		const list = tag ? base.filter((c) => c.tags.includes(tag)) : [...base];
		const companyName = (c: Contact) => companies.get(c.companyId)?.name ?? "";
		if (sort === "name") list.sort((a, b) => fullName(a).localeCompare(fullName(b)));
		else if (sort === "company") list.sort((a, b) => companyName(a).localeCompare(companyName(b)) || fullName(a).localeCompare(fullName(b)));
		else list.sort((a, b) => (b.lastContactedAt ?? 0) - (a.lastContactedAt ?? 0));
		return list;
	}, [base, tag, sort, companies]);

	const tags = useMemo(() => tagVocabulary(CONTACT_TAGS, contacts), [contacts]);
	const tagOptions = useMemo(() => tags.map((t) => ({ value: t, label: t, count: base?.filter((c) => c.tags.includes(t)).length ?? 0 })), [tags, base]);
	const cities = useMemo(() => [...new Set([...(companies?.values() ?? [])].map((c) => c.city))].sort(), [companies]);
	const owners = useMemo(() => {
		const ids = new Set(contacts?.map((c) => c.ownerId));
		return [...(users?.values() ?? [])]
			.filter((u) => ids.has(u.id))
			.sort((a, b) => a.name.localeCompare(b.name))
			.map((u) => ({ id: u.id, name: u.id === userId ? `${u.name} (you)` : u.name }));
	}, [contacts, users, userId]);

	if (!contacts || !companies || !users || !rows || !base) return <ListSkeleton />;

	const accountCount = new Set(contacts.map((c) => c.companyId)).size;
	const active: ActiveFilter[] = [
		...(industry ? [{ key: "industry", label: industry }] : []),
		...(city ? [{ key: "city", label: city }] : []),
		...(owner ? [{ key: "owner", label: `Owner: ${users.get(owner)?.name ?? "Unknown"}` }] : []),
		...(recency ? [{ key: "contacted", label: RECENCY.find((r) => r.value === recency)?.label ?? recency }] : []),
	];
	const clearAll = () => query.set({ q: null, tag: null, industry: null, city: null, owner: null, contacted: null });
	const clearDrawer = () => query.set(Object.fromEntries(DRAWER_KEYS.map((k) => [k, null])));
	const visible = rows.slice(0, paging.count);

	const exportCsv = () => {
		downloadCsv(
			`relasi-contacts-${toDateInput(Date.now())}.csv`,
			["First name", "Last name", "Title", "Company", "Industry", "City", "Email", "Phone", "Tags", "Owner", "Last contacted", "Created"],
			rows.map((c) => {
				const company = companies.get(c.companyId);
				return [c.firstName, c.lastName, c.title, company?.name ?? "", company?.industry ?? "", company?.city ?? "", c.email, c.phone, c.tags.join("; "), users.get(c.ownerId)?.name ?? "", c.lastContactedAt ? toDateInput(c.lastContactedAt) : "", toDateInput(c.createdAt)];
			}),
		);
		toast({ title: `Exported ${pluralize(rows.length, "contact")}`, description: "The CSV uses your current search, filters and sort." });
	};

	const openRow = (event: MouseEvent<HTMLTableRowElement>, id: string) => {
		if ((event.target as HTMLElement).closest("a, button")) return;
		navigate(`/contacts/${id}`);
	};

	const filterProps = { industry, city, owner, recency, cities, owners, onChange: (key: string, value: string | null) => query.set({ [key]: value }) };

	return (
		<div className="space-y-5">
			<PageHeader
				title="Contacts"
				description={`${pluralize(contacts.length, "person", "people")} across ${pluralize(accountCount, "account")}. Everyone on the team can see every contact.`}
				actions={
					<>
						<Button icon={<Download aria-hidden />} onClick={exportCsv} disabled={rows.length === 0} className="flex-1 md:flex-none">
							Export CSV
						</Button>
						<Button variant="primary" icon={<Plus aria-hidden />} onClick={() => create("contact")} className="flex-1 md:flex-none">
							New contact
						</Button>
					</>
				}
			/>

			<div className="space-y-3">
				<div className="flex flex-col gap-2 md:flex-row md:items-center">
					<SearchInput
						label="Search contacts by name, company or email"
						placeholder="Search name, company or email"
						value={search}
						onChange={(event) => query.set({ q: event.target.value })}
						className="md:w-72 xl:w-64"
					/>
					<div className="flex items-center gap-2 md:flex-1">
						<div className="hidden xl:flex xl:items-center xl:gap-2">
							<FilterFields {...filterProps} />
						</div>
						<FiltersButton count={active.length} onClick={() => setFiltersOpen(true)} className="flex-1 md:flex-none xl:hidden" />
						<Select aria-label="Sort contacts" value={sort} onChange={(event) => query.set({ sort: event.target.value === "name" ? null : event.target.value })} className="flex-1 md:ml-auto md:w-52 md:flex-none xl:w-48">
							{SORTS.map((s) => (
								<option key={s.value} value={s.value}>
									{s.label}
								</option>
							))}
						</Select>
					</div>
				</div>
				<ChipFilter label="Filter by tag" options={tagOptions} value={tag} onChange={(value) => query.set({ tag: value })} allLabel="All contacts" allCount={base.length} />
				{active.length > 0 || search || tag ? (
					<ActiveFilters filters={active} onRemove={(key) => query.set({ [key]: null })} onClear={clearAll} pillsClassName="xl:hidden" />
				) : null}
			</div>

			{rows.length === 0 ? (
				<Card>
					{contacts.length === 0 ? (
						<EmptyState icon={<UsersRound />} title="No contacts yet" description="Add the people you sell to so calls, emails and deals have a home." action={<Button variant="primary" icon={<Plus aria-hidden />} onClick={() => create("contact")}>New contact</Button>} />
					) : (
						<EmptyState icon={<SearchX />} title="No contacts match" description="Try a shorter search or remove a filter to widen the list." action={<Button onClick={clearAll}>Clear search and filters</Button>} />
					)}
				</Card>
			) : (
				<>
					<Card className="hidden overflow-hidden md:block">
						<div className="overflow-x-auto">
							<table className="w-full text-left text-sm">
								<caption className="sr-only">Contacts, {pluralize(rows.length, "result")}</caption>
								<thead className="border-b border-line bg-sunken/60 text-xs text-muted">
									<tr>
										<SortHeader label="Name" active={sort === "name"} direction="ascending" onClick={() => query.set({ sort: null })} className="pl-4 md:pl-5" />
										<SortHeader label="Company" active={sort === "company"} direction="ascending" onClick={() => query.set({ sort: "company" })} />
										<th scope="col" className="hidden px-3 py-2.5 font-medium lg:table-cell">
											Email and phone
										</th>
										<th scope="col" className="hidden px-3 py-2.5 font-medium xl:table-cell">
											Tags
										</th>
										<th scope="col" className="px-3 py-2.5 font-medium">
											Owner
										</th>
										<SortHeader label="Last contacted" active={sort === "recent"} direction="descending" onClick={() => query.set({ sort: "recent" })} className="pr-4 md:pr-5" />
									</tr>
								</thead>
								<tbody className="divide-y divide-line">
									{visible.map((c) => {
										const company = companies.get(c.companyId);
										const ownerUser = users.get(c.ownerId);
										return (
											<tr key={c.id} onClick={(event) => openRow(event, c.id)} className="cursor-pointer transition-colors duration-150 hover:bg-hover">
												<td className="py-2.5 pl-4 pr-3 md:pl-5">
													<div className="flex min-w-0 items-center gap-3">
														<Avatar name={fullName(c)} size="md" />
														<div className="min-w-0">
															<Link to={`/contacts/${c.id}`} className="block truncate rounded font-medium text-fg hover:text-accent">
																{fullName(c)}
															</Link>
															<p className="truncate text-xs text-subtle">{c.title}</p>
														</div>
													</div>
												</td>
												<td className="max-w-56 px-3 py-2.5">
													{company ? <CompanyCell company={company} /> : <span className="text-subtle">No company</span>}
												</td>
												<td className="hidden max-w-64 px-3 py-2.5 lg:table-cell">
													<p className="truncate text-fg">{c.email}</p>
													<p className="truncate text-xs tabular-nums text-subtle">{c.phone}</p>
												</td>
												<td className="hidden px-3 py-2.5 xl:table-cell">
													<TagList tags={c.tags} className="flex-nowrap" />
												</td>
												<td className="px-3 py-2.5">
													<UserAvatar user={ownerUser} size="sm" />
												</td>
												<td className="whitespace-nowrap py-2.5 pl-3 pr-4 md:pr-5">
													<LastContacted at={c.lastContactedAt} now={now} />
												</td>
											</tr>
										);
									})}
								</tbody>
							</table>
						</div>
						<div className="border-t border-line">
							<ShowMore shown={visible.length} total={rows.length} noun="contact" onMore={paging.more} pageSize={PAGE_SIZE} />
						</div>
					</Card>

					<div className="md:hidden">
						<ul className="space-y-2.5" aria-label="Contacts">
							{visible.map((c) => {
								const company = companies.get(c.companyId);
								return (
									<li key={c.id}>
										<Link to={`/contacts/${c.id}`} className="flex gap-3 rounded-xl border border-line bg-surface p-3.5 shadow-card transition-colors active:bg-sunken">
											<Avatar name={fullName(c)} size="md" />
											<div className="min-w-0 flex-1">
												<div className="flex items-baseline justify-between gap-2">
													<p className="truncate font-semibold text-fg">{fullName(c)}</p>
													<LastContacted at={c.lastContactedAt} now={now} compact />
												</div>
												<p className="truncate text-xs text-muted">
													{c.title}
													{company ? `, ${company.name}` : ""}
												</p>
												<div className="mt-2.5 flex items-center justify-between gap-2">
													<TagList tags={c.tags} />
													<UserAvatar user={users.get(c.ownerId)} size="xs" />
												</div>
											</div>
										</Link>
									</li>
								);
							})}
						</ul>
						<ShowMore shown={visible.length} total={rows.length} noun="contact" onMore={paging.more} pageSize={PAGE_SIZE} />
					</div>
				</>
			)}

			<FilterDrawer open={filtersOpen} onClose={() => setFiltersOpen(false)} onClear={clearDrawer} resultCount={rows.length} noun="contact">
				<FilterFields stacked {...filterProps} />
			</FilterDrawer>
		</div>
	);
}

function CompanyCell({ company }: { company: Company }) {
	return (
		<>
			<Link to={`/companies/${company.id}`} className="block truncate rounded text-fg hover:text-accent hover:underline">
				{company.name}
			</Link>
			<p className="truncate text-xs text-subtle">
				{company.industry}, {company.city}
			</p>
		</>
	);
}

function LastContacted({ at, now, compact }: { at: number | null; now: number; compact?: boolean }) {
	if (!at) return <span className={clsx("shrink-0 font-medium text-warning", compact ? "text-xs" : "text-sm")}>Never</span>;
	const cold = now - at >= 60 * DAY;
	return (
		<span title={formatDate(at)} className={clsx("shrink-0 tabular-nums", compact ? "text-xs" : "text-sm", cold ? "font-medium text-warning" : compact ? "text-subtle" : "text-muted")}>
			{formatRelativeDay(at, now)}
		</span>
	);
}

function FilterFields({
	industry,
	city,
	owner,
	recency,
	cities,
	owners,
	onChange,
	stacked,
}: {
	industry: string;
	city: string;
	owner: string;
	recency: Recency;
	cities: string[];
	owners: { id: string; name: string }[];
	onChange: (key: (typeof DRAWER_KEYS)[number], value: string | null) => void;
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
			{wrap("Last contacted", (props) => (
				<Select {...props} value={recency} onChange={(e) => onChange("contacted", e.target.value || null)} className={stacked ? undefined : "w-44"}>
					{RECENCY.map((r) => (
						<option key={r.value} value={r.value}>
							{r.label}
						</option>
					))}
				</Select>
			))}
		</>
	);
}
