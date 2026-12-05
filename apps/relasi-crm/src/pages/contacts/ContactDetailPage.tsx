import { useLiveQuery } from "dexie-react-hooks";
import { Building, CalendarDays, Clock, Copy, Handshake, Mail, MapPin, Phone, PhoneCall, Plus, UserRound } from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import { useCreate } from "../../components/create/CreateProvider";
import type { TimelineEvent } from "../../components/Timeline";
import { updateContact } from "../../db/actions";
import { CONTACT_TAGS } from "../../db/catalog";
import { db } from "../../db/db";
import { useActivitiesFor, useAllDeals, useCompanyMap, useContacts, useUserMap } from "../../db/hooks";
import type { ActivityType } from "../../db/types";
import { formatDate, formatRelativeDay, pluralize } from "../../lib/format";
import { useToast } from "../../state/toast";
import { Button, IconButton } from "../../ui/Button";
import { Avatar, Card, CardHeader, EmptyState, Money, PageHeader, UserAvatar } from "../../ui/display";
import { CompanyMonogram } from "../companies/parts";
import { ActivityPanel, Crumbs, DealList, DetailSkeleton, InfoRow, MetaItem, MobileActionBar, NotFoundState, QuickLogDialog, TagEditor, tagVocabulary, useDealGroups } from "./parts";

export function ContactDetailPage() {
	const { id } = useParams();
	const contact = useLiveQuery(async () => (id ? ((await db.contacts.get(id)) ?? null) : null), [id]);
	const companies = useCompanyMap();
	const users = useUserMap();
	const allContacts = useContacts();
	const allDeals = useAllDeals();
	const activities = useActivitiesFor("contactId", id);
	const create = useCreate();
	const toast = useToast();
	const [quickLog, setQuickLog] = useState<ActivityType | null>(null);

	const deals = useMemo(() => (id ? allDeals?.filter((d) => d.contactIds.includes(id)) : undefined), [allDeals, id]);
	const groups = useDealGroups(deals);
	const vocabulary = useMemo(() => tagVocabulary(CONTACT_TAGS, allContacts), [allContacts]);

	if (contact === null) {
		return (
			<NotFoundState
				crumb={<Crumbs items={[{ label: "Contacts", to: "/contacts" }, { label: "Not found" }]} />}
				title="Contact not found"
				description="It may have been removed, or the demo data was reset since you opened this link."
				backTo="/contacts"
				backLabel="Back to contacts"
				icon={<UserRound />}
			/>
		);
	}
	if (!contact || !companies || !users || !groups) return <DetailSkeleton />;

	const name = `${contact.firstName} ${contact.lastName}`;
	const company = companies.get(contact.companyId);
	const owner = users.get(contact.ownerId);
	const openValue = groups.open.reduce((sum, d) => sum + d.value, 0);
	const formProps = { contactId: contact.id, companyId: contact.companyId };
	const events: TimelineEvent[] = [{ at: contact.createdAt, label: "Contact added", detail: company ? `at ${company.name}` : undefined }];

	const copyEmail = async () => {
		try {
			await navigator.clipboard.writeText(contact.email);
			toast({ title: "Email copied", description: contact.email });
		} catch {
			toast({ title: "Could not copy the email", description: "Your browser blocked clipboard access. Select the address and copy it manually.", tone: "error" });
		}
	};

	return (
		<div className="space-y-6">
			<div className="flex items-start gap-4">
				<span aria-hidden className="shrink-0">
					<Avatar name={name} size="xl" className="max-sm:size-12 max-sm:text-sm" />
				</span>
				<PageHeader
					className="min-w-0 flex-1"
					eyebrow={<Crumbs items={[{ label: "Contacts", to: "/contacts" }, ...(company ? [{ label: company.name, to: `/companies/${company.id}` }] : []), { label: name }]} />}
					title={name}
					description={
						<>
							{contact.title}
							{company ? (
								<>
									{" at "}
									<Link to={`/companies/${company.id}`} className="font-medium text-accent hover:underline">
										{company.name}
									</Link>
								</>
							) : null}
						</>
					}
					actions={
						<div className="hidden flex-wrap items-center gap-2 md:flex">
							<Button icon={<Copy aria-hidden />} onClick={() => void copyEmail()}>
								Copy email
							</Button>
							<Button icon={<Mail aria-hidden />} onClick={() => setQuickLog("email")}>
								Log email
							</Button>
							<Button variant="primary" icon={<PhoneCall aria-hidden />} onClick={() => setQuickLog("call")}>
								Log call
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
					{company ? (
						<MetaItem label="City" icon={<MapPin />}>
							{company.city}
						</MetaItem>
					) : null}
					<MetaItem label="Last contacted" icon={<Clock />}>
						{contact.lastContactedAt ? `Last contacted ${formatRelativeDay(contact.lastContactedAt)}` : "Not contacted yet"}
					</MetaItem>
					<MetaItem label="Open deals" icon={<Handshake />}>
						{pluralize(groups.open.length, "open deal")}
						{groups.open.length > 0 ? (
							<>
								{", "}
								<Money value={openValue} compact className="font-medium text-fg" />
							</>
						) : null}
					</MetaItem>
				</dl>
				<TagEditor tags={contact.tags} vocabulary={vocabulary} recordLabel={name} onChange={(tags) => updateContact(contact.id, { tags })} />
			</div>

			<div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px] xl:items-start">
				<div className="grid gap-5 md:grid-cols-2 md:items-start xl:col-start-2 xl:row-start-1 xl:grid-cols-1">
					<Card aria-labelledby="contact-info-heading">
						<CardHeader id="contact-info-heading" title="Contact details" />
						<dl className="divide-y divide-line px-4 pb-2 pt-1 md:px-5">
							<InfoRow
								icon={<Mail />}
								label="Email"
								action={
									<IconButton label={`Copy ${contact.email}`} size="sm" onClick={() => void copyEmail()}>
										<Copy aria-hidden />
									</IconButton>
								}
							>
								{contact.email}
							</InfoRow>
							<InfoRow icon={<Phone />} label="Phone">
								<span className="tabular-nums">{contact.phone}</span>
							</InfoRow>
							<InfoRow icon={<Building />} label="Company">
								{company ? (
									<Link to={`/companies/${company.id}`} className="inline-flex items-center gap-2 font-medium text-accent hover:underline">
										<CompanyMonogram name={company.name} size="xs" />
										{company.name}
									</Link>
								) : (
									"No company"
								)}
							</InfoRow>
							{company ? (
								<InfoRow icon={<MapPin />} label="City">
									{company.city}
								</InfoRow>
							) : null}
							<InfoRow icon={<CalendarDays />} label="Added">
								{formatDate(contact.createdAt)}
							</InfoRow>
						</dl>
					</Card>

					<Card aria-labelledby="contact-deals-heading">
						<CardHeader
							id="contact-deals-heading"
							title="Deals"
							description={deals && deals.length > 0 ? `${pluralize(groups.open.length, "open deal")}, ${pluralize(groups.closed.length, "closed deal")}` : "Deals that list this person as a contact"}
							action={
								company ? (
									<Button size="sm" variant="ghost" icon={<Plus aria-hidden />} onClick={() => create("deal", { companyId: company.id })}>
										New deal
									</Button>
								) : null
							}
						/>
						<div className="mt-3 border-t border-line">
							{deals && deals.length > 0 ? (
								<DealList deals={[...groups.open, ...groups.closed]} />
							) : (
								<EmptyState icon={<Handshake />} title="No deals yet" description={`${contact.firstName} is not on any deal. Start one with ${company?.name ?? "their company"}.`} className="py-8" />
							)}
						</div>
					</Card>
				</div>

				<div className="min-w-0 xl:col-start-1 xl:row-start-1">
					<ActivityPanel activities={activities} events={events} context="contact" form={formProps} emptyText={`Calls, meetings, emails and notes with ${contact.firstName} appear here.`} />
				</div>
			</div>

			<MobileActionBar label="Contact actions">
				<Button variant="primary" size="sm" icon={<PhoneCall aria-hidden />} onClick={() => setQuickLog("call")}>
					Log call
				</Button>
				<Button size="sm" icon={<Mail aria-hidden />} onClick={() => setQuickLog("email")}>
					Log email
				</Button>
				<Button size="sm" icon={<Copy aria-hidden />} onClick={() => void copyEmail()}>
					Copy
				</Button>
			</MobileActionBar>

			<QuickLogDialog type={quickLog} onClose={() => setQuickLog(null)} form={formProps} subjectFor={name} />
		</div>
	);
}
