import { useLiveQuery } from "dexie-react-hooks";
import { Building, CalendarDays, Clock, Factory, Globe, Handshake, MapPin, NotebookPen, Phone, Plus, Trophy, UserPlus, UsersRound, Wallet } from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import { useCreate } from "../../components/create/CreateProvider";
import type { TimelineEvent } from "../../components/Timeline";
import { updateCompany } from "../../db/actions";
import { COMPANY_TAGS } from "../../db/catalog";
import { db } from "../../db/db";
import { useActivitiesFor, useAllDeals, useCompanies, useContacts, useStageMap, useUserMap } from "../../db/hooks";
import type { ActivityType } from "../../db/types";
import { formatDate, formatDateShort, formatNumber, formatRelativeDay, pluralize } from "../../lib/format";
import { Button } from "../../ui/Button";
import { Avatar, Card, CardHeader, EmptyState, Money, PageHeader, StatCard, UserAvatar } from "../../ui/display";
import { ActivityPanel, Crumbs, DealList, DetailSkeleton, InfoRow, MetaItem, MobileActionBar, NotFoundState, QuickLogDialog, TagEditor, TagList, tagVocabulary, useDealGroups } from "../contacts/parts";
import { CompanyMonogram, SIZE_BANDS, sizeBandOf } from "./parts";

const CLOSED_PREVIEW = 4;

export function CompanyDetailPage() {
	const { id } = useParams();
	const company = useLiveQuery(async () => (id ? ((await db.companies.get(id)) ?? null) : null), [id]);
	const allCompanies = useCompanies();
	const allContacts = useContacts();
	const allDeals = useAllDeals();
	const stages = useStageMap();
	const users = useUserMap();
	const activities = useActivitiesFor("companyId", id);
	const create = useCreate();
	const [quickLog, setQuickLog] = useState<ActivityType | null>(null);
	const [showAllClosed, setShowAllClosed] = useState(false);

	const deals = useMemo(() => (id ? allDeals?.filter((d) => d.companyId === id) : undefined), [allDeals, id]);
	const contacts = useMemo(
		() => (id ? allContacts?.filter((c) => c.companyId === id).sort((a, b) => Number(b.tags.includes("Decision maker")) - Number(a.tags.includes("Decision maker")) || a.firstName.localeCompare(b.firstName)) : undefined),
		[allContacts, id],
	);
	const groups = useDealGroups(deals);
	const vocabulary = useMemo(() => tagVocabulary(COMPANY_TAGS, allCompanies), [allCompanies]);

	if (company === null) {
		return (
			<NotFoundState
				crumb={<Crumbs items={[{ label: "Companies", to: "/companies" }, { label: "Not found" }]} />}
				title="Company not found"
				description="It may have been removed, or the demo data was reset since you opened this link."
				backTo="/companies"
				backLabel="Back to companies"
				icon={<Building />}
			/>
		);
	}
	if (!company || !users || !stages || !groups || !deals || !contacts) return <DetailSkeleton />;

	const owner = users.get(company.ownerId);
	const openValue = groups.open.reduce((sum, d) => sum + d.value, 0);
	const weighted = groups.open.reduce((sum, d) => sum + (d.value * (stages.get(d.stageId)?.probability ?? 0)) / 100, 0);
	const won = groups.closed.filter((d) => stages.get(d.stageId)?.kind === "won");
	const wonValue = won.reduce((sum, d) => sum + d.value, 0);
	const lostCount = groups.closed.length - won.length;
	const nextClose = groups.open[0];
	const lastActivity = activities?.find((a) => a.done);
	const band = SIZE_BANDS.find((b) => b.value === sizeBandOf(company.employees));
	const formProps = { companyId: company.id, contacts };
	const closedVisible = showAllClosed ? groups.closed : groups.closed.slice(0, CLOSED_PREVIEW);

	const events: TimelineEvent[] = [{ at: company.createdAt, label: "Account created" }];
	for (const deal of deals) {
		events.push({ at: deal.createdAt, label: "Deal opened:", detail: deal.name });
		const stage = stages.get(deal.stageId);
		if (deal.closedAt && stage && stage.kind !== "open") events.push({ at: deal.closedAt, label: stage.kind === "won" ? "Deal won:" : "Deal lost:", detail: deal.name });
	}

	return (
		<div className="space-y-6">
			<div className="flex items-start gap-4">
				<CompanyMonogram name={company.name} size="xl" className="max-sm:size-12 max-sm:rounded-xl max-sm:text-sm" />
				<PageHeader
					className="min-w-0 flex-1"
					eyebrow={<Crumbs items={[{ label: "Companies", to: "/companies" }, { label: company.name }]} />}
					title={company.name}
					description={`${company.industry} in ${company.city}, ${formatNumber(company.employees)} employees`}
					actions={
						<div className="hidden flex-wrap items-center gap-2 md:flex">
							<Button icon={<NotebookPen aria-hidden />} onClick={() => setQuickLog("call")}>
								Log activity
							</Button>
							<Button icon={<UserPlus aria-hidden />} onClick={() => create("contact", { companyId: company.id })}>
								New contact
							</Button>
							<Button variant="primary" icon={<Plus aria-hidden />} onClick={() => create("deal", { companyId: company.id })}>
								New deal
							</Button>
						</div>
					}
				/>
			</div>

			<div className="-mt-2 space-y-3 sm:pl-20">
				<dl className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
					<MetaItem label="Owner" icon={<UserAvatar user={owner} size="xs" />}>
						<span className="text-fg">{owner?.name ?? "Unassigned"}</span>
					</MetaItem>
					<MetaItem label="Website" icon={<Globe />}>
						{company.website}
					</MetaItem>
					<MetaItem label="Phone" icon={<Phone />}>
						<span className="tabular-nums">{company.phone}</span>
					</MetaItem>
				</dl>
				<TagEditor tags={company.tags} vocabulary={vocabulary} recordLabel={company.name} onChange={(tags) => updateCompany(company.id, { tags })} />
			</div>

			<div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
				<StatCard label="Open pipeline" icon={<Wallet />} value={<Money value={openValue} compact />} detail={groups.open.length > 0 ? <><Money value={weighted} compact /> weighted</> : "Nothing in progress"} />
				<StatCard label="Won revenue, all time" icon={<Trophy />} value={<Money value={wonValue} compact />} detail={`${pluralize(won.length, "deal")} won, ${formatNumber(lostCount)} lost`} />
				<StatCard label="Open deals" icon={<Handshake />} value={formatNumber(groups.open.length)} detail={nextClose ? `Next close ${formatDateShort(nextClose.closeDate)}` : "No close dates ahead"} />
				<StatCard
					label="Last activity"
					icon={<Clock />}
					value={<span className="inline-block first-letter:uppercase">{lastActivity ? formatRelativeDay(lastActivity.at) : "None"}</span>}
					detail={<span className="block truncate" title={lastActivity?.subject}>{lastActivity ? lastActivity.subject : "Log the first touchpoint below"}</span>}
				/>
			</div>

			<div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px] xl:grid-rows-[auto_1fr] xl:items-start">
				<Card aria-labelledby="company-deals-heading" className="min-w-0 xl:col-start-1 xl:row-start-1">
					<CardHeader
						id="company-deals-heading"
						title="Deals"
						description={`${pluralize(groups.open.length, "open deal")}, ${pluralize(groups.closed.length, "closed deal")}`}
						action={
							<Button size="sm" icon={<Plus aria-hidden />} onClick={() => create("deal", { companyId: company.id })}>
								New deal
							</Button>
						}
					/>
					{deals.length === 0 ? (
						<EmptyState icon={<Handshake />} title="No deals with this account yet" description="Open a deal to start tracking value, stage and close date." action={<Button variant="primary" icon={<Plus aria-hidden />} onClick={() => create("deal", { companyId: company.id })}>New deal</Button>} className="py-10" />
					) : (
						<div className="mt-3">
							<h3 className="flex items-center justify-between border-y border-line bg-sunken/60 px-4 py-2 text-xs font-semibold text-muted md:px-5">
								<span>Open</span>
								<Money value={openValue} compact className="font-medium" />
							</h3>
							{groups.open.length > 0 ? <DealList deals={groups.open} /> : <p className="px-4 py-4 text-sm text-muted md:px-5">No open deals. Won and lost deals are listed below.</p>}
							<h3 className="flex items-center justify-between border-y border-line bg-sunken/60 px-4 py-2 text-xs font-semibold text-muted md:px-5">
								<span>Closed</span>
								<span className="font-medium">
									{formatNumber(won.length)} won, {formatNumber(lostCount)} lost
								</span>
							</h3>
							{groups.closed.length > 0 ? <DealList deals={closedVisible} /> : <p className="px-4 py-4 text-sm text-muted md:px-5">No closed deals yet.</p>}
							{groups.closed.length > CLOSED_PREVIEW ? (
								<div className="border-t border-line px-4 py-2.5 md:px-5">
									<Button size="sm" variant="ghost" onClick={() => setShowAllClosed((v) => !v)} aria-expanded={showAllClosed}>
										{showAllClosed ? "Show fewer closed deals" : `Show all ${formatNumber(groups.closed.length)} closed deals`}
									</Button>
								</div>
							) : null}
						</div>
					)}
				</Card>

				<div className="grid gap-5 md:grid-cols-2 md:items-start xl:col-start-2 xl:row-span-2 xl:row-start-1 xl:grid-cols-1">
					<Card aria-labelledby="company-contacts-heading">
						<CardHeader
							id="company-contacts-heading"
							title="Contacts"
							description={pluralize(contacts.length, "person", "people")}
							action={
								<Button size="sm" variant="ghost" icon={<UserPlus aria-hidden />} onClick={() => create("contact", { companyId: company.id })}>
									New contact
								</Button>
							}
						/>
						{contacts.length === 0 ? (
							<EmptyState icon={<UsersRound />} title="No contacts yet" description="Add the people you talk to at this account." className="py-8" />
						) : (
							<ul className="mt-3 divide-y divide-line border-t border-line">
								{contacts.map((c) => {
									const name = `${c.firstName} ${c.lastName}`;
									return (
										<li key={c.id}>
											<Link to={`/contacts/${c.id}`} className="group flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-hover focus-visible:bg-hover md:px-5">
												<Avatar name={name} size="md" />
												<div className="min-w-0 flex-1">
													<p className="truncate text-sm font-medium text-fg group-hover:text-accent">{name}</p>
													<p className="truncate text-xs text-subtle">{c.title}</p>
												</div>
												<div className="flex shrink-0 flex-col items-end gap-1">
													{c.tags[0] ? <TagList tags={c.tags} max={1} className="justify-end" /> : null}
													<span className="text-2xs text-subtle">{c.lastContactedAt ? formatRelativeDay(c.lastContactedAt) : "Never contacted"}</span>
												</div>
											</Link>
										</li>
									);
								})}
							</ul>
						)}
					</Card>

					<Card aria-labelledby="company-details-heading">
						<CardHeader id="company-details-heading" title="Account details" />
						<dl className="divide-y divide-line px-4 pb-2 pt-1 md:px-5">
							<InfoRow icon={<MapPin />} label="Address">
								{company.address}
							</InfoRow>
							<InfoRow icon={<Factory />} label="Industry">
								{company.industry}
							</InfoRow>
							<InfoRow icon={<UsersRound />} label="Employees">
								<span className="tabular-nums">{formatNumber(company.employees)}</span>
								{band ? <span className="text-muted">, {band.label}</span> : null}
							</InfoRow>
							<InfoRow icon={<Globe />} label="Website">
								{company.website}
							</InfoRow>
							<InfoRow icon={<Phone />} label="Phone">
								<span className="tabular-nums">{company.phone}</span>
							</InfoRow>
							<InfoRow icon={<CalendarDays />} label="Customer record created">
								{formatDate(company.createdAt)}
							</InfoRow>
						</dl>
					</Card>
				</div>

				<div className="min-w-0 xl:col-start-1 xl:row-start-2">
					<ActivityPanel activities={activities} events={events} context="company" form={formProps} emptyText={`Calls, meetings, emails and notes with ${company.name} appear here.`} />
				</div>
			</div>

			<MobileActionBar label="Company actions">
				<Button variant="primary" size="sm" icon={<Plus aria-hidden />} onClick={() => create("deal", { companyId: company.id })}>
					New deal
				</Button>
				<Button size="sm" icon={<NotebookPen aria-hidden />} onClick={() => setQuickLog("call")}>
					Log activity
				</Button>
			</MobileActionBar>

			<QuickLogDialog type={quickLog} onClose={() => setQuickLog(null)} form={formProps} subjectFor={company.name} title="Log activity" />
		</div>
	);
}
