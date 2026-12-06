import clsx from "clsx";
import { ChevronDown, ChevronLeft, ChevronRight, CircleDashed, Download, Flame, Inbox, ListFilter, Plus, SearchX, Trash, Upload, UserPlus, X } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { useCreate } from "../../components/create/CreateProvider";
import { bulkUpdateLeads, deleteLeads } from "../../db/actions";
import { LEAD_SOURCES, LEAD_STATUSES } from "../../db/catalog";
import { useLeads, useReps, useScoringRules, useUserMap } from "../../db/hooks";
import type { Lead, LeadStatus, User } from "../../db/types";
import { downloadCsv } from "../../lib/csv";
import { DAY } from "../../lib/dates";
import { formatAgo, formatDate, formatNumber, formatPercent, pluralize } from "../../lib/format";
import { scoreLead, type LeadScore } from "../../lib/scoring";
import { useSession } from "../../state/session";
import { useToast } from "../../state/toast";
import { Button } from "../../ui/Button";
import { Dialog, Drawer } from "../../ui/Dialog";
import { Avatar, Card, EmptyState, PageHeader, Skeleton, StatCard, UserAvatar } from "../../ui/display";
import { Checkbox, Field, SearchInput, Select } from "../../ui/forms";
import { Menu } from "../../ui/Menu";
import { ImportLeadsDialog } from "./ImportLeadsDialog";
import { LeadStatusBadge, MANUAL_STATUSES, ScoreBadge, leadName } from "./parts";

const PAGE_SIZE = 20;
type Sort = "score" | "newest" | "touch" | "name";
const SORTS: { value: Sort; label: string }[] = [
	{ value: "score", label: "Highest score" },
	{ value: "newest", label: "Newest first" },
	{ value: "touch", label: "Least recently touched" },
	{ value: "name", label: "Name A to Z" },
];
const BANDS = ["Hot", "Warm", "Cold"] as const;

interface Row {
	lead: Lead;
	score: LeadScore;
}

export function LeadsPage() {
	const leads = useLeads();
	const rules = useScoringRules();
	const users = useUserMap();
	const reps = useReps();
	const { isRep } = useSession();
	const openCreate = useCreate();
	const toast = useToast();
	const navigate = useNavigate();
	const [params, setParams] = useSearchParams();
	const [selected, setSelected] = useState<Set<string>>(new Set());
	const [filtersOpen, setFiltersOpen] = useState(false);
	const [confirmDelete, setConfirmDelete] = useState(false);

	const q = params.get("q") ?? "";
	const status = (LEAD_STATUSES as string[]).includes(params.get("status") ?? "") ? (params.get("status") as LeadStatus) : "";
	const source = params.get("source") ?? "";
	const owner = params.get("owner") ?? "";
	const band = params.get("band") ?? "";
	const sort = (SORTS.find((s) => s.value === params.get("sort"))?.value ?? "score") as Sort;
	const importOpen = params.get("import") === "1";

	const update = (patch: Record<string, string>) => {
		setParams(
			(prev) => {
				const next = new URLSearchParams(prev);
				for (const [key, value] of Object.entries(patch)) {
					if (value) next.set(key, value);
					else next.delete(key);
				}
				if (!("page" in patch)) next.delete("page");
				return next;
			},
			{ replace: true },
		);
		if (!("page" in patch) && !("import" in patch)) setSelected(new Set());
	};

	const rows = useMemo<Row[] | undefined>(() => (leads && rules ? leads.map((lead) => ({ lead, score: scoreLead(lead, rules) })) : undefined), [leads, rules]);

	const filtered = useMemo(() => {
		if (!rows) return [];
		const needle = q.trim().toLowerCase();
		const list = rows.filter(
			({ lead, score }) =>
				(!status || lead.status === status) &&
				(!source || lead.source === source) &&
				(!owner || (owner === "unassigned" ? !lead.ownerId : lead.ownerId === owner)) &&
				(!band || score.band === band) &&
				(!needle || lead.search.includes(needle) || lead.email.toLowerCase().includes(needle)),
		);
		const touched = (l: Lead) => l.lastTouchAt ?? l.createdAt;
		return list.sort((a, b) =>
			sort === "score"
				? b.score.score - a.score.score || b.lead.createdAt - a.lead.createdAt
				: sort === "newest"
					? b.lead.createdAt - a.lead.createdAt
					: sort === "touch"
						? touched(a.lead) - touched(b.lead)
						: leadName(a.lead).localeCompare(leadName(b.lead)),
		);
	}, [rows, q, status, source, owner, band, sort]);

	if (!rows || !users) return <LeadsSkeleton />;

	const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
	const page = Math.min(pageCount, Math.max(1, Number(params.get("page")) || 1));
	const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

	const now = Date.now();
	const open = rows.filter((r) => r.lead.status === "New" || r.lead.status === "Contacted" || r.lead.status === "Qualified");
	const newThisWeek = rows.filter((r) => now - r.lead.createdAt < 7 * DAY).length;
	const hot = open.filter((r) => r.score.band === "Hot").length;
	const unassigned = rows.filter((r) => !r.lead.ownerId && r.lead.status !== "Converted" && r.lead.status !== "Unqualified").length;
	const untouched = rows.filter((r) => r.lead.status === "New").length;
	const converted = rows.filter((r) => r.lead.status === "Converted").length;
	const statusCounts = new Map<string, number>(LEAD_STATUSES.map((s) => [s, rows.filter((r) => r.lead.status === s).length]));

	const canBulk = !isRep;
	const pageIds = visible.map((r) => r.lead.id);
	const allOnPage = pageIds.length > 0 && pageIds.every((id) => selected.has(id));
	const someOnPage = pageIds.some((id) => selected.has(id));
	const toggle = (id: string, on: boolean) =>
		setSelected((prev) => {
			const next = new Set(prev);
			if (on) next.add(id);
			else next.delete(id);
			return next;
		});
	const togglePage = (on: boolean) =>
		setSelected((prev) => {
			const next = new Set(prev);
			for (const id of pageIds) {
				if (on) next.add(id);
				else next.delete(id);
			}
			return next;
		});

	const activeFilters = [source, owner, band].filter(Boolean).length;
	const hasFilters = Boolean(q || status || activeFilters);
	const clearFilters = () => update({ q: "", status: "", source: "", owner: "", band: "" });

	const assign = async (ownerId: string) => {
		const ids = [...selected];
		await bulkUpdateLeads(ids, { ownerId });
		setSelected(new Set());
		toast({ title: ownerId ? `${pluralize(ids.length, "lead")} assigned to ${users.get(ownerId)?.name ?? "the rep"}` : `${pluralize(ids.length, "lead")} unassigned`, description: ownerId ? "They get a notification to start qualifying." : undefined });
	};
	const setStatus = async (next: LeadStatus) => {
		const ids = rows.filter((r) => selected.has(r.lead.id) && r.lead.status !== "Converted").map((r) => r.lead.id);
		const skipped = selected.size - ids.length;
		if (ids.length) await bulkUpdateLeads(ids, { status: next });
		setSelected(new Set());
		toast({
			title: `${pluralize(ids.length, "lead")} marked ${next}`,
			description: skipped ? `${pluralize(skipped, "converted lead")} kept as Converted.` : undefined,
			tone: ids.length ? "success" : "info",
		});
	};
	const removeSelected = async () => {
		const ids = [...selected];
		await deleteLeads(ids);
		setSelected(new Set());
		setConfirmDelete(false);
		toast({ title: `${pluralize(ids.length, "lead")} deleted`, description: "Their logged activities were removed too." });
	};

	const exportCsv = () => {
		downloadCsv(
			`relasi-leads-${new Date().toISOString().slice(0, 10)}.csv`,
			["First name", "Last name", "Job title", "Company", "Industry", "City", "Employees", "Email", "Phone", "Source", "Status", "Score", "Band", "Owner", "Interest", "Created"],
			filtered.map(({ lead, score }) => [
				lead.firstName,
				lead.lastName,
				lead.title,
				lead.companyName,
				lead.industry,
				lead.city,
				lead.employees,
				lead.email,
				lead.phone,
				lead.source,
				lead.status,
				score.score,
				score.band,
				users.get(lead.ownerId)?.name ?? "Unassigned",
				lead.interest,
				formatDate(lead.createdAt),
			]),
		);
		toast({ title: `Exported ${pluralize(filtered.length, "lead")}`, description: "The CSV matches your current filters." });
	};

	const filterControls = (stacked: boolean) => (
		<>
			<FilterSelect label="Source" stacked={stacked} width="w-36" value={source} onChange={(value) => update({ source: value })}>
				<option value="">All sources</option>
				{LEAD_SOURCES.map((s) => (
					<option key={s}>{s}</option>
				))}
			</FilterSelect>
			{!isRep ? (
				<FilterSelect label="Owner" stacked={stacked} width="w-40" value={owner} onChange={(value) => update({ owner: value })}>
					<option value="">All owners</option>
					<option value="unassigned">Unassigned</option>
					{reps?.map((r) => (
						<option key={r.id} value={r.id}>
							{r.name}
						</option>
					))}
				</FilterSelect>
			) : null}
			<FilterSelect label="Score" stacked={stacked} width="w-32" value={band} onChange={(value) => update({ band: value })}>
				<option value="">Any score</option>
				{BANDS.map((b) => (
					<option key={b} value={b}>
						{b} {b === "Hot" ? "(70+)" : b === "Warm" ? "(40 to 69)" : "(under 40)"}
					</option>
				))}
			</FilterSelect>
			<FilterSelect label="Sort by" stacked={stacked} width="w-48" value={sort} onChange={(value) => update({ sort: value === "score" ? "" : value })}>
				{SORTS.map((s) => (
					<option key={s.value} value={s.value}>
						{s.label}
					</option>
				))}
			</FilterSelect>
		</>
	);

	return (
		<div className="space-y-5">
			<PageHeader
				title="Leads"
				description={isRep ? "Your inbound leads, scored by fit and engagement. Qualify them with BANT, then convert the good ones to deals." : "Every inbound lead across both teams, scored by fit and engagement. Assign, qualify and convert."}
				actions={
					<>
						<Button icon={<Upload aria-hidden />} onClick={() => update({ import: "1" })}>
							Import CSV
						</Button>
						<Button icon={<Download aria-hidden />} onClick={exportCsv} disabled={filtered.length === 0} className="max-sm:hidden">
							Export
						</Button>
						<Button variant="primary" icon={<Plus aria-hidden />} onClick={() => openCreate("lead")}>
							New lead
						</Button>
					</>
				}
			/>

			<div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
				<StatCard label="Open leads" value={formatNumber(open.length)} detail={`${pluralize(newThisWeek, "new lead")} this week`} />
				<StatCard label="Hot and open" value={formatNumber(hot)} detail="Score 70 or more, call these first" icon={<Flame aria-hidden />} />
				{isRep ? (
					<StatCard label="Not contacted yet" value={formatNumber(untouched)} detail="Status New, waiting for a first touch" icon={<Inbox aria-hidden />} />
				) : (
					<StatCard label="Unassigned" value={formatNumber(unassigned)} detail={unassigned ? "Select them below to assign an owner" : "Every open lead has an owner"} icon={<CircleDashed aria-hidden />} />
				)}
				<StatCard label="Converted to deals" value={formatPercent(rows.length ? converted / rows.length : 0)} detail={`${pluralize(converted, "lead")} of ${formatNumber(rows.length)}`} />
			</div>

			<Card className="min-w-0 overflow-hidden">
				<div className="space-y-3 border-b border-line p-3 md:p-4">
					<div className="flex items-center gap-2">
						<SearchInput label="Search leads" placeholder="Search name, company or email" value={q} onChange={(e) => update({ q: e.target.value })} className="min-w-0 flex-1 lg:max-w-xs" />
						<div className="hidden items-center gap-2 lg:flex">{filterControls(false)}</div>
						<Button className="lg:hidden" icon={<ListFilter aria-hidden />} onClick={() => setFiltersOpen(true)} aria-label={`Filters${activeFilters ? `, ${activeFilters} active` : ""}`}>
							<span className="hidden sm:inline">Filters</span>
							{activeFilters ? <span className="grid size-5 place-items-center rounded-full bg-brand-600 text-2xs font-semibold text-white">{activeFilters}</span> : null}
						</Button>
					</div>
					<div role="group" aria-label="Filter by status" className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1">
						{[{ value: "", label: "All", count: rows.length }, ...LEAD_STATUSES.map((s) => ({ value: s, label: s, count: statusCounts.get(s) ?? 0 }))].map((chip) => (
							<button
								key={chip.label}
								type="button"
								aria-pressed={status === chip.value}
								onClick={() => update({ status: chip.value })}
								className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-line bg-surface px-3 text-xs font-medium text-muted transition-colors duration-150 hover:border-line-strong hover:text-fg active:bg-sunken aria-pressed:border-brand-600 aria-pressed:bg-brand-50 aria-pressed:text-brand-700 dark:aria-pressed:border-brand-400 dark:aria-pressed:bg-brand-500/15 dark:aria-pressed:text-brand-200 pointer-coarse:h-10"
							>
								{chip.label}
								<span className="tabular-nums text-subtle">{formatNumber(chip.count)}</span>
							</button>
						))}
						{hasFilters ? (
							<button type="button" onClick={clearFilters} className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full px-2.5 text-xs font-medium text-accent hover:bg-accent-soft pointer-coarse:h-10">
								<X className="size-3.5" aria-hidden /> Clear filters
							</button>
						) : null}
					</div>
				</div>

				{canBulk && selected.size > 0 ? (
					<BulkBar
						count={selected.size}
						reps={reps ?? []}
						onAssign={(id) => void assign(id)}
						onStatus={(s) => void setStatus(s)}
						onDelete={() => setConfirmDelete(true)}
						onClear={() => setSelected(new Set())}
					/>
				) : null}

				{filtered.length === 0 ? (
					rows.length === 0 ? (
						<EmptyState
							icon={<Inbox />}
							title={isRep ? "No leads assigned to you" : "No leads yet"}
							description="Add a lead by hand or import a CSV export from your website form, event scanner or spreadsheet."
							action={
								<div className="flex flex-wrap justify-center gap-2">
									<Button icon={<Upload aria-hidden />} onClick={() => update({ import: "1" })}>
										Import CSV
									</Button>
									<Button variant="primary" icon={<Plus aria-hidden />} onClick={() => openCreate("lead")}>
										New lead
									</Button>
								</div>
							}
						/>
					) : (
						<EmptyState
							icon={<SearchX />}
							title="No leads match these filters"
							description={q ? `Nothing found for "${q}". Try a company name or an email address.` : "Try a different status, source or score band."}
							action={<Button onClick={clearFilters}>Clear filters</Button>}
						/>
					)
				) : (
					<>
						<div className="hidden md:block">
							<table className="w-full table-fixed text-left text-sm">
								<caption className="sr-only">Leads, sorted by {SORTS.find((s) => s.value === sort)?.label.toLowerCase()}</caption>
								<thead className="border-b border-line bg-sunken/60 text-xs font-medium text-muted">
									<tr>
										{canBulk ? (
											<th scope="col" className="w-11 py-2.5 pl-4">
												<Checkbox checked={allOnPage} indeterminate={!allOnPage && someOnPage} onChange={(e) => togglePage(e.target.checked)} label="Select all leads on this page" srLabel />
											</th>
										) : null}
										<th scope="col" className={clsx("py-2.5 pr-3 font-medium", canBulk ? "pl-1" : "pl-4")}>
											Lead
										</th>
										<th scope="col" className="px-3 py-2.5 font-medium">
											Company
										</th>
										<th scope="col" className="hidden w-28 px-3 py-2.5 font-medium lg:table-cell">
											Source
										</th>
										<th scope="col" className="w-28 px-3 py-2.5 font-medium">
											Score
										</th>
										<th scope="col" className="w-36 px-3 py-2.5 font-medium">
											Status
										</th>
										<th scope="col" className="hidden w-44 px-3 py-2.5 font-medium lg:table-cell">
											Owner
										</th>
										<th scope="col" className="hidden w-32 py-2.5 pl-3 pr-4 font-medium xl:table-cell">
											Last touch
										</th>
									</tr>
								</thead>
								<tbody className="divide-y divide-line">
									{visible.map(({ lead, score }) => {
										const owner = users.get(lead.ownerId);
										const checked = selected.has(lead.id);
										return (
											<tr
												key={lead.id}
												onClick={(event) => {
													if ((event.target as HTMLElement).closest("a, button, input, label")) return;
													navigate(`/leads/${lead.id}`);
												}}
												className={clsx("group cursor-pointer transition-colors duration-150", checked ? "bg-brand-50/60 dark:bg-brand-500/10" : "hover:bg-hover")}
											>
												{canBulk ? (
													<td className="py-3 pl-4 align-middle">
														<Checkbox checked={checked} onChange={(e) => toggle(lead.id, e.target.checked)} label={`Select ${leadName(lead)}`} srLabel />
													</td>
												) : null}
												<td className={clsx("py-3 pr-3", canBulk ? "pl-1" : "pl-4")}>
													<div className="flex min-w-0 items-center gap-3">
														<Avatar name={leadName(lead)} size="md" />
														<div className="min-w-0">
															<Link to={`/leads/${lead.id}`} className="block truncate font-medium text-fg hover:text-accent hover:underline focus-visible:underline">
																{leadName(lead)}
															</Link>
															<p className="truncate text-xs text-muted">{lead.title || "No title given"}</p>
														</div>
													</div>
												</td>
												<td className="px-3 py-3">
													<p className="truncate text-fg">{lead.companyName}</p>
													<p className="truncate text-xs text-muted">
														{lead.industry}, {lead.city}
													</p>
												</td>
												<td className="hidden px-3 py-3 text-muted lg:table-cell">{lead.source}</td>
												<td className="px-3 py-3">
													<ScoreBadge score={score} showBand={false} />
												</td>
												<td className="px-3 py-3">
													<LeadStatusBadge status={lead.status} />
												</td>
												<td className="hidden px-3 py-3 lg:table-cell">
													<OwnerCell user={owner} />
												</td>
												<td className="hidden py-3 pl-3 pr-4 text-xs text-muted xl:table-cell">{lead.lastTouchAt ? formatAgo(lead.lastTouchAt) : <span className="text-subtle">Never</span>}</td>
											</tr>
										);
									})}
								</tbody>
							</table>
						</div>

						<ul className="divide-y divide-line md:hidden" aria-label="Leads">
							{visible.map(({ lead, score }) => {
								const owner = users.get(lead.ownerId);
								const checked = selected.has(lead.id);
								return (
									<li key={lead.id} className={clsx("flex items-start gap-1 pl-2 transition-colors", checked && "bg-brand-50/60 dark:bg-brand-500/10")}>
										{canBulk ? (
											<div className="grid size-11 shrink-0 place-items-center">
												<Checkbox checked={checked} onChange={(e) => toggle(lead.id, e.target.checked)} label={`Select ${leadName(lead)}`} srLabel />
											</div>
										) : null}
										<Link to={`/leads/${lead.id}`} className={clsx("flex min-w-0 flex-1 gap-3 py-3 pr-3 active:bg-sunken", !canBulk && "pl-2")}>
											{!canBulk ? <Avatar name={leadName(lead)} size="md" /> : null}
											<div className="min-w-0 flex-1">
												<div className="flex items-start justify-between gap-2">
													<div className="min-w-0">
														<p className="truncate font-medium text-fg">{leadName(lead)}</p>
														<p className="truncate text-sm text-muted">{lead.companyName}</p>
													</div>
													<ScoreBadge score={score} showBand={false} />
												</div>
												<div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs text-muted">
													<LeadStatusBadge status={lead.status} />
													<span>{lead.source}</span>
													<span className="inline-flex min-w-0 items-center gap-1.5">
														<UserAvatar user={owner} size="xs" />
														<span className="truncate">{owner?.name.split(" ")[0] ?? "Unassigned"}</span>
													</span>
												</div>
											</div>
											<ChevronRight className="mt-2.5 size-4 shrink-0 text-subtle" aria-hidden />
										</Link>
									</li>
								);
							})}
						</ul>

						<nav aria-label="Lead pages" className="flex items-center justify-between gap-3 border-t border-line px-4 py-3 text-sm text-muted">
							<p className="tabular-nums">
								{formatNumber((page - 1) * PAGE_SIZE + 1)} to {formatNumber(Math.min(page * PAGE_SIZE, filtered.length))} of {pluralize(filtered.length, "lead")}
							</p>
							<div className="flex items-center gap-1.5">
								<Button size="sm" icon={<ChevronLeft aria-hidden />} disabled={page <= 1} onClick={() => update({ page: String(page - 1) })} aria-label="Previous page">
									<span className="hidden sm:inline">Previous</span>
								</Button>
								<span className="hidden px-1 text-xs tabular-nums sm:inline">
									Page {page} of {pageCount}
								</span>
								<Button size="sm" disabled={page >= pageCount} onClick={() => update({ page: String(page + 1) })} aria-label="Next page">
									<span className="hidden sm:inline">Next</span>
									<ChevronRight aria-hidden />
								</Button>
							</div>
						</nav>
					</>
				)}
			</Card>

			<Drawer
				open={filtersOpen}
				onClose={() => setFiltersOpen(false)}
				title="Filter leads"
				description={`${pluralize(filtered.length, "lead")} match`}
				footer={
					<>
						<Button variant="ghost" className="flex-1" onClick={() => update({ source: "", owner: "", band: "", sort: "" })}>
							Reset
						</Button>
						<Button variant="primary" className="flex-1" onClick={() => setFiltersOpen(false)}>
							Show {pluralize(filtered.length, "lead")}
						</Button>
					</>
				}
			>
				<div className="space-y-4 p-5">{filterControls(true)}</div>
			</Drawer>

			<Dialog
				open={confirmDelete}
				onClose={() => setConfirmDelete(false)}
				size="sm"
				title={`Delete ${pluralize(selected.size, "lead")}?`}
				description="Their calls, emails and notes are deleted with them. This cannot be undone."
				footer={
					<>
						<Button variant="ghost" onClick={() => setConfirmDelete(false)}>
							Keep them
						</Button>
						<Button variant="danger" icon={<Trash aria-hidden />} onClick={() => void removeSelected()}>
							Delete {pluralize(selected.size, "lead")}
						</Button>
					</>
				}
			/>

			<ImportLeadsDialog
				open={importOpen}
				onClose={() => update({ import: "" })}
				onImported={(count) => {
					update({ import: "", status: "New", sort: "newest", q: "", source: "", owner: "", band: "" });
					toast({ title: `${pluralize(count, "lead")} imported`, description: "Showing new leads, newest first. Each one is scored already." });
				}}
			/>
		</div>
	);
}

function OwnerCell({ user }: { user: User | undefined }) {
	return (
		<span className="flex min-w-0 items-center gap-2">
			<UserAvatar user={user} size="xs" />
			<span className={clsx("truncate", user ? "text-fg" : "text-subtle")}>{user?.name ?? "Unassigned"}</span>
		</span>
	);
}

type MenuTriggerProps = Parameters<Parameters<typeof Menu>[0]["trigger"]>[0];

/** Labelled field inside the filter drawer, a compact aria-labelled select in the toolbar. */
function FilterSelect({ label, stacked, width, value, onChange, children }: { label: string; stacked: boolean; width: string; value: string; onChange: (value: string) => void; children: ReactNode }) {
	if (!stacked) {
		return (
			<Select aria-label={label} className={width} value={value} onChange={(e) => onChange(e.target.value)}>
				{children}
			</Select>
		);
	}
	return (
		<Field label={label}>
			{(p) => (
				<Select {...p} value={value} onChange={(e) => onChange(e.target.value)}>
					{children}
				</Select>
			)}
		</Field>
	);
}

function BulkBar({
	count,
	reps,
	onAssign,
	onStatus,
	onDelete,
	onClear,
}: {
	count: number;
	reps: User[];
	onAssign: (ownerId: string) => void;
	onStatus: (status: LeadStatus) => void;
	onDelete: () => void;
	onClear: () => void;
}) {
	const trigger = (label: string, icon?: ReactNode) => (props: MenuTriggerProps) => (
		<Button {...props} size="sm" icon={icon}>
			{label}
			<ChevronDown aria-hidden />
		</Button>
	);
	return (
		<div role="region" aria-label="Bulk actions" className="flex animate-fade-in flex-wrap items-center gap-2 border-b border-brand-200 bg-brand-50 px-3 py-2 md:px-4 dark:border-brand-500/30 dark:bg-brand-500/10">
			<p className="mr-auto text-sm font-medium text-brand-800 dark:text-brand-100" aria-live="polite">
				{pluralize(count, "lead")} selected
			</p>
			<Menu
				align="end"
				width="w-64"
				trigger={trigger("Assign", <UserPlus aria-hidden />)}
				sections={[
					...(["t-jkt", "t-sby"] as const).map((team) => ({
						label: team === "t-jkt" ? "Jakarta team" : "Surabaya team",
						items: reps.filter((r) => r.teamId === team).map((r) => ({ label: r.name, icon: <UserAvatar user={r} size="xs" />, onSelect: () => onAssign(r.id) })),
					})),
					{ items: [{ label: "Remove owner", icon: <CircleDashed />, onSelect: () => onAssign("") }] },
				]}
			/>
			<Menu align="end" width="w-52" trigger={trigger("Status")} sections={[{ label: "Set status", items: MANUAL_STATUSES.map((s) => ({ label: s, onSelect: () => onStatus(s) })) }]} />
			<button
				type="button"
				onClick={onDelete}
				className="inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-danger transition-colors duration-150 hover:bg-danger-soft active:translate-y-px pointer-coarse:h-11 pointer-coarse:px-3 pointer-coarse:text-sm"
			>
				<Trash className="size-4" aria-hidden />
				Delete
			</button>
			<Button size="sm" variant="ghost" onClick={onClear} aria-label="Clear selection">
				<X aria-hidden />
			</Button>
		</div>
	);
}

function LeadsSkeleton() {
	return (
		<div className="space-y-5" role="status" aria-label="Loading leads">
			<div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
				<div className="space-y-2">
					<Skeleton className="h-8 w-32" />
					<Skeleton className="h-4 w-96 max-w-full" />
				</div>
				<div className="flex gap-2">
					<Skeleton className="h-9 w-28" />
					<Skeleton className="h-9 w-28" />
				</div>
			</div>
			<div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
				{Array.from({ length: 4 }, (_, i) => (
					<Skeleton key={i} className="h-28 rounded-xl" />
				))}
			</div>
			<div className="space-y-px overflow-hidden rounded-xl border border-line bg-surface">
				<Skeleton className="h-24 rounded-none" />
				{Array.from({ length: 8 }, (_, i) => (
					<Skeleton key={i} className="h-14 rounded-none opacity-70" />
				))}
			</div>
		</div>
	);
}
