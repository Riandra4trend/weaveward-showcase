import clsx from "clsx";
import { useLiveQuery } from "dexie-react-hooks";
import { ArrowLeft, Building, ChevronDown, CircleX, Ellipsis, Hourglass, Pencil, Plus, RotateCcw, SearchX, Trash, Trophy } from "lucide-react";
import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { LogActivityForm } from "../../components/LogActivityForm";
import { OwnerSelect } from "../../components/create/CreateProvider";
import { Timeline, type TimelineEvent } from "../../components/Timeline";
import { deleteDeal, moveDealStage, pushNotification, updateDeal } from "../../db/actions";
import { WIN_REASONS } from "../../db/catalog";
import { db } from "../../db/db";
import { useActivitiesFor, useDeal, useStages, useUserMap } from "../../db/hooks";
import type { Deal, Stage, User } from "../../db/types";
import { daysBetween, fromDateInput, toDateInput } from "../../lib/dates";
import { formatDate, formatDateLong, formatRelativeDay, formatRupiah, pluralize } from "../../lib/format";
import { dealTotals, isStale, PPN_RATE, stageMapOf } from "../../lib/metrics";
import { useSession } from "../../state/session";
import { useToast } from "../../state/toast";
import { Button, ButtonLink, IconButton } from "../../ui/Button";
import { Dialog } from "../../ui/Dialog";
import { Badge, Card, CardHeader, EmptyState, Money, PageHeader, Skeleton, StageBadge, Tabs, UserAvatar } from "../../ui/display";
import { Field, Input, Select } from "../../ui/forms";
import { Menu, type MenuSection } from "../../ui/Menu";
import { EmailComposer } from "./deal-email";
import { LineItemsCard } from "./deal-items";
import { DealSkeleton, LAPTOP_UP, TABLET_UP, useCompanyContacts, useContactsById, useMediaQuery } from "./deal-parts";
import { DealContactsCard, DealTasksCard } from "./deal-people";
import { DealCompanyCard, DealDetailsCard } from "./deal-side";
import { LostDialog, StageProgress } from "./deal-stage";

export function DealDetailPage() {
	const { id } = useParams();
	const deal = useDeal(id);
	const stages = useStages();
	const { isRep, userId } = useSession();

	if (deal === undefined || !stages) return <DealSkeleton />;
	if (deal === null) return <DealNotFound />;
	if (isRep && deal.ownerId !== userId) return <DealNotFound restricted />;
	return <DealView key={deal.id} deal={deal} stages={stages} />;
}

function DealNotFound({ restricted }: { restricted?: boolean }) {
	return (
		<div className="space-y-5">
			<PageHeader
				eyebrow={
					<Link to="/deals" className="hover:text-fg hover:underline">
						Pipeline
					</Link>
				}
				title={restricted ? "This deal belongs to another rep" : "Deal not found"}
			/>
			<Card>
				<EmptyState
					icon={<SearchX />}
					title={restricted ? "Sales reps only see their own deals" : "Nothing lives at this address"}
					description={restricted ? "Ask your sales manager to reassign the deal if you should be working it." : "The deal may have been deleted, or the link was copied incompletely."}
					action={
						<ButtonLink to="/deals" variant="primary" icon={<ArrowLeft aria-hidden />}>
							Back to Pipeline
						</ButtonLink>
					}
					className="py-16"
				/>
			</Card>
		</div>
	);
}

type DesktopTab = "timeline" | "log" | "email";
type MobileTab = "activity" | "items" | "email" | "details";

function DealView({ deal, stages }: { deal: Deal; stages: Stage[] }) {
	const navigate = useNavigate();
	const toast = useToast();
	const { isRep } = useSession();
	const isTablet = useMediaQuery(TABLET_UP);
	const isLaptop = useMediaQuery(LAPTOP_UP);
	const users = useUserMap();
	const activities = useActivitiesFor("dealId", deal.id);
	const contacts = useContactsById(deal.contactIds) ?? [];
	const companyContacts = useCompanyContacts(deal.companyId);
	const company = useLiveQuery(async () => (await db.companies.get(deal.companyId)) ?? null, [deal.companyId]);

	const [lostOpen, setLostOpen] = useState(false);
	const [renameOpen, setRenameOpen] = useState(false);
	const [deleteOpen, setDeleteOpen] = useState(false);
	const [logOpen, setLogOpen] = useState(false);
	const [desktopTab, setDesktopTab] = useState<DesktopTab>("timeline");
	const [mobileTab, setMobileTab] = useState<MobileTab>("activity");

	const stageMap = useMemo(() => stageMapOf(stages), [stages]);
	const stage = stageMap.get(deal.stageId);
	const owner = users?.get(deal.ownerId);
	const closed = stage?.kind === "won" || stage?.kind === "lost";
	const stale = isStale(deal, stageMap);
	const quietDays = daysBetween(deal.lastActivityAt ?? deal.createdAt, Date.now());
	const history = useMemo(() => (activities ?? []).filter((a) => a.done), [activities]);
	const openItems = useMemo(() => (activities ?? []).filter((a) => !a.done), [activities]);

	const events = useMemo<TimelineEvent[]>(
		() =>
			deal.stageHistory.map((event, i) => {
				const s = stageMap.get(event.stageId);
				const name = s?.name ?? "a removed stage";
				const last = i === deal.stageHistory.length - 1;
				const reason = last && s?.kind === "lost" ? deal.lostReason : last && s?.kind === "won" ? deal.winReason : null;
				return { at: event.at, label: i === 0 ? `Deal created in ${name}` : `Moved to ${name}`, detail: reason ? `(${reason})` : undefined };
			}),
		[deal.stageHistory, deal.lostReason, deal.winReason, stageMap],
	);

	/* Stage changes */

	const move = async (stageId: string, options: { lostReason?: string; lostNote?: string } = {}) => {
		const target = stageMap.get(stageId);
		if (!target || stageId === deal.stageId) return;
		const previous = deal;
		await moveDealStage(deal.id, stageId, options);
		const undo = async () => {
			await moveDealStage(previous.id, previous.stageId, {
				lostReason: previous.lostReason ?? undefined,
				lostNote: previous.lostNote ?? undefined,
				winReason: previous.winReason ?? undefined,
			});
			await updateDeal(previous.id, { closeDate: previous.closeDate, closedAt: previous.closedAt });
		};
		const undoAction = { label: "Undo", onClick: () => void undo() };
		if (target.kind === "won") {
			toast({ title: "Deal won", description: `${formatRupiah(deal.value)} added to closed revenue. Add a win reason in the banner.`, tone: "success", action: undoAction });
		} else if (target.kind === "lost") {
			toast({ title: "Deal marked as lost", description: options.lostReason, action: undoAction });
		} else {
			toast({ title: `Moved to ${target.name}`, description: `${deal.name}, ${target.probability}% probability`, action: undoAction });
		}
	};

	const wonStage = stages.find((s) => s.kind === "won");
	const lostStage = stages.find((s) => s.kind === "lost");
	const openStages = stages.filter((s) => s.kind === "open");
	const reopenStage = openStages.find((s) => /negotiation/i.test(s.name)) ?? openStages[openStages.length - 1];
	const markWon = () => {
		if (wonStage) void move(wonStage.id);
	};
	const reopen = () => {
		if (reopenStage) void move(reopenStage.id);
	};

	/* Field edits */

	const reassign = async (ownerId: string) => {
		if (!ownerId || ownerId === deal.ownerId) return;
		await updateDeal(deal.id, { ownerId });
		await pushNotification({ title: `Deal assigned to you: ${deal.name}`, body: company?.name ?? "Open the deal for details.", href: `/deals/${deal.id}`, kind: "deal", userId: ownerId });
		toast({ title: `Reassigned to ${users?.get(ownerId)?.name ?? "a new owner"}`, description: "They got a notification with a link to the deal.", tone: "success" });
	};

	const remove = async () => {
		setDeleteOpen(false);
		navigate("/deals");
		await deleteDeal(deal.id);
		toast({ title: "Deal deleted", description: `${deal.name}. Its activities stay on the company and contact timelines.` });
	};

	const moreSections: MenuSection[] = [
		{
			items: [
				{ label: "Edit name", icon: <Pencil aria-hidden />, onSelect: () => setRenameOpen(true) },
				...(company ? [{ label: "Open company", icon: <Building aria-hidden />, onSelect: () => navigate(`/companies/${company.id}`) }] : []),
			],
		},
		{ items: [{ label: "Delete deal", icon: <Trash aria-hidden />, danger: true, onSelect: () => setDeleteOpen(true) }] },
	];

	const moreMenu = (side: "top" | "bottom") => (
		<Menu
			side={side}
			sections={moreSections}
			width="w-52"
			trigger={(props) => (
				<IconButton {...props} label="More deal actions" variant="secondary">
					<Ellipsis aria-hidden />
				</IconButton>
			)}
		/>
	);

	/* Header */

	const eyebrow = (
		<nav aria-label="Breadcrumb">
			<ol className="flex min-w-0 items-center gap-1.5">
				<li>
					<Link to="/deals" className="rounded-sm hover:text-fg hover:underline">
						Pipeline
					</Link>
				</li>
				<li aria-hidden className="text-line-strong">
					/
				</li>
				<li className="min-w-0 truncate">
					{company ? (
						<Link to={`/companies/${company.id}`} className="rounded-sm hover:text-fg hover:underline">
							{company.name}
						</Link>
					) : (
						"Company"
					)}
				</li>
			</ol>
		</nav>
	);

	const description = (
		<span className="flex flex-wrap items-center gap-2">
			{stage ? <StageBadge stage={stage} /> : null}
			{stale ? (
				<Badge tone="warning" icon={<Hourglass aria-hidden />}>
					Stale, no activity for {pluralize(quietDays, "day")}
				</Badge>
			) : null}
			<Badge>Source: {deal.source}</Badge>
			{company ? <span className="text-xs text-subtle">{company.industry}, {company.city}</span> : null}
		</span>
	);

	const headerActions = (
		<>
			<Button icon={<Plus aria-hidden />} onClick={() => setLogOpen(true)}>
				Log activity
			</Button>
			{closed ? (
				<Button icon={<RotateCcw aria-hidden />} onClick={reopen}>
					Reopen
				</Button>
			) : (
				<>
					<Button icon={<CircleX className="text-danger" aria-hidden />} onClick={() => setLostOpen(true)}>
						Mark lost
					</Button>
					<Button variant="success" icon={<Trophy aria-hidden />} onClick={markWon}>
						Mark won
					</Button>
				</>
			)}
			{moreMenu("bottom")}
		</>
	);

	/* Shared blocks */

	const keyFacts = <KeyFacts deal={deal} stage={stage} owner={owner} closed={closed} canReassign={!isRep} onReassign={(v) => void reassign(v)} />;
	const banner = closed && stage ? <OutcomeBanner deal={deal} stage={stage} onReopen={reopen} reopenName={reopenStage?.name ?? "the pipeline"} /> : null;
	const stageProgress = <StageProgress deal={deal} stages={stages} onMove={(sid) => void move(sid)} onWon={markWon} compact={!isTablet} />;
	const tasks = <DealTasksCard deal={deal} activities={openItems} owner={owner} contactId={deal.contactIds[0] ?? null} />;
	const contactsCard = <DealContactsCard deal={deal} contacts={contacts} companyContacts={companyContacts} />;
	const details = <DealDetailsCard deal={deal} stage={stage} />;
	const companyCard = <DealCompanyCard company={company} />;
	const timeline = activities ? (
		<Timeline activities={history} events={events} context="deal" emptyText="Calls, meetings, emails and notes logged on this deal appear here, together with stage changes." />
	) : (
		<Skeleton className="h-40 rounded-lg" />
	);
	const composer = <EmailComposer deal={deal} company={company} owner={owner} contacts={contacts} stageName={stage?.name ?? ""} onSent={() => (isTablet ? setDesktopTab("timeline") : setMobileTab("activity"))} />;

	const dialogs = (
		<>
			<LostDialog open={lostOpen} onClose={() => setLostOpen(false)} dealName={deal.name} onConfirm={(reason, note) => (lostStage ? move(lostStage.id, { lostReason: reason, lostNote: note || undefined }) : Promise.resolve())} />
			<RenameDialog open={renameOpen} onClose={() => setRenameOpen(false)} deal={deal} />
			<Dialog
				open={deleteOpen}
				onClose={() => setDeleteOpen(false)}
				title="Delete this deal?"
				description="This cannot be undone."
				size="sm"
				footer={
					<>
						<Button variant="ghost" onClick={() => setDeleteOpen(false)} data-autofocus>
							Keep deal
						</Button>
						<Button variant="danger" icon={<Trash aria-hidden />} onClick={() => void remove()}>
							Delete deal
						</Button>
					</>
				}
			>
				<p className="text-sm text-muted">
					<span className="font-medium text-fg">{deal.name}</span> and its quote of <Money value={deal.value} className="font-medium text-fg" /> leave the pipeline, forecast and reports. Logged activities stay on the company and contact timelines.
				</p>
			</Dialog>
			<Dialog open={logOpen} onClose={() => setLogOpen(false)} title="Log activity" description={`On ${deal.name}. Saved to the timeline and the activities calendar.`}>
				<LogActivityForm dealId={deal.id} companyId={deal.companyId} contacts={contacts} onLogged={() => setLogOpen(false)} onCancel={() => setLogOpen(false)} />
			</Dialog>
		</>
	);

	if (!isTablet) {
		const mobileTabs: { value: MobileTab; label: string; count?: number }[] = [
			{ value: "activity", label: "Activity", count: activities?.length },
			{ value: "items", label: "Items", count: deal.items.length },
			{ value: "email", label: "Email" },
			{ value: "details", label: "Details" },
		];
		return (
			<div className="space-y-4 pb-20">
				<PageHeader eyebrow={eyebrow} title={deal.name} description={description} />
				{keyFacts}
				{banner}
				{stageProgress}
				<div>
					<Tabs items={mobileTabs} value={mobileTab} onChange={setMobileTab} label="Deal sections" idBase="deal-m" className="-mx-4 px-4" />
					<div role="tabpanel" id={`deal-m-panel-${mobileTab}`} aria-labelledby={`deal-m-tab-${mobileTab}`} className="mt-4 space-y-4">
						{mobileTab === "activity" ? (
							<>
								{tasks}
								<Card aria-labelledby="deal-timeline-title">
									<CardHeader id="deal-timeline-title" title="Timeline" description="Activities and stage changes, newest first" />
									<div className="p-4">{timeline}</div>
								</Card>
							</>
						) : null}
						{mobileTab === "items" ? <LineItemsCard deal={deal} compact /> : null}
						{mobileTab === "email" ? (
							<Card aria-labelledby="deal-email-title">
								<CardHeader id="deal-email-title" title="Email a contact" description="Templates fill in names, value and dates for you" />
								<div className="p-4">{composer}</div>
							</Card>
						) : null}
						{mobileTab === "details" ? (
							<>
								{details}
								{contactsCard}
								{companyCard}
							</>
						) : null}
					</div>
				</div>
				<div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-20 flex gap-2 border-t border-line bg-surface/95 px-4 py-2.5 backdrop-blur-md">
					<Button variant="primary" icon={<Plus aria-hidden />} onClick={() => setLogOpen(true)} className="min-w-0 flex-1">
						Log activity
					</Button>
					{closed ? (
						<Button icon={<RotateCcw aria-hidden />} onClick={reopen}>
							Reopen
						</Button>
					) : (
						<Menu
							side="top"
							width="w-52"
							sections={[
								{
									label: "Close the deal",
									items: [
										{ label: "Mark won", icon: <Trophy aria-hidden />, onSelect: markWon },
										{ label: "Mark lost", icon: <CircleX aria-hidden />, danger: true, onSelect: () => setLostOpen(true) },
									],
								},
							]}
							trigger={(props) => (
								<Button {...props} variant="secondary">
									Won or lost
									<ChevronDown aria-hidden />
								</Button>
							)}
						/>
					)}
					{moreMenu("top")}
				</div>
				{dialogs}
			</div>
		);
	}

	return (
		<div className="space-y-5">
			<PageHeader eyebrow={eyebrow} title={deal.name} description={description} actions={headerActions} />
			{keyFacts}
			{banner}
			<div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px] xl:grid-rows-[auto_auto_1fr] xl:items-start">
				<div className="min-w-0 xl:col-start-1 xl:row-start-1">{stageProgress}</div>
				<div className="min-w-0 xl:col-start-1 xl:row-start-2">
					<LineItemsCard deal={deal} />
				</div>
				<aside aria-label="Deal information" className="grid min-w-0 items-start gap-5 md:grid-cols-2 xl:col-start-2 xl:row-span-3 xl:row-start-1 xl:grid-cols-1">
					<div className="space-y-5">
						{details}
						{isLaptop ? null : companyCard}
					</div>
					<div className="space-y-5">
						{tasks}
						{contactsCard}
						{isLaptop ? companyCard : null}
					</div>
				</aside>
				<div className="min-w-0 xl:col-start-1 xl:row-start-3">
					<ActivityCard tab={desktopTab} onTab={setDesktopTab} count={activities?.length}>
						{desktopTab === "timeline" ? timeline : null}
						{desktopTab === "log" ? (
							<div className="max-w-2xl">
								<LogActivityForm dealId={deal.id} companyId={deal.companyId} contacts={contacts} onLogged={() => setDesktopTab("timeline")} />
							</div>
						) : null}
						{desktopTab === "email" ? composer : null}
					</ActivityCard>
				</div>
			</div>
			{dialogs}
		</div>
	);
}

function ActivityCard({ tab, onTab, count, children }: { tab: DesktopTab; onTab: (tab: DesktopTab) => void; count: number | undefined; children: ReactNode }) {
	return (
		<Card aria-labelledby="deal-activity-title">
			<h2 id="deal-activity-title" className="sr-only">
				Activity
			</h2>
			<Tabs
				items={[
					{ value: "timeline", label: "Timeline", count },
					{ value: "log", label: "Log activity" },
					{ value: "email", label: "Email" },
				]}
				value={tab}
				onChange={onTab}
				label="Deal activity"
				idBase="deal-activity"
				className="px-3 pt-1 md:px-4"
			/>
			<div role="tabpanel" id={`deal-activity-panel-${tab}`} aria-labelledby={`deal-activity-tab-${tab}`} className="p-4 md:p-5">
				{children}
			</div>
		</Card>
	);
}

/** Value, forecast, close date and owner: the four numbers a manager asks about first. */
function KeyFacts({ deal, stage, owner, closed, canReassign, onReassign }: { deal: Deal; stage: Stage | undefined; owner: User | undefined; closed: boolean; canReassign: boolean; onReassign: (ownerId: string) => void }) {
	const probability = stage?.probability ?? 0;
	const withPpn = deal.items.length ? dealTotals(deal.items).total : Math.round(deal.value * (1 + PPN_RATE));
	const daysToClose = daysBetween(Date.now(), deal.closeDate);
	const overdue = !closed && daysToClose < 0;
	return (
		<dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line shadow-card md:grid-cols-4">
			<Fact label="Deal value">
				<Money value={deal.value} className="text-lg font-semibold tracking-tight text-fg md:text-xl" />
				<span className="mt-0.5 block text-xs text-subtle">
					{deal.items.length ? (
						<>
							<Money value={withPpn} /> incl. PPN
						</>
					) : (
						"Estimate, no products yet"
					)}
				</span>
			</Fact>
			<Fact label="Weighted forecast">
				<Money value={(deal.value * probability) / 100} className="text-lg font-semibold tracking-tight text-fg md:text-xl" />
				<span className="mt-0.5 block text-xs text-subtle">{probability}% probability</span>
			</Fact>
			<Fact label={closed ? "Closed on" : "Expected close"} htmlFor={closed ? undefined : "deal-close-date"}>
				{closed ? (
					<>
						<span className="block text-lg font-semibold tracking-tight text-fg md:text-xl">{formatDate(deal.closedAt ?? deal.closeDate)}</span>
						<span className="mt-0.5 block text-xs text-subtle">{formatRelativeDay(deal.closedAt ?? deal.closeDate)}</span>
					</>
				) : (
					<>
						<Input
							id="deal-close-date"
							type="date"
							value={toDateInput(deal.closeDate)}
							aria-describedby="deal-close-hint"
							onChange={(e) => {
								if (e.target.value) void updateDeal(deal.id, { closeDate: fromDateInput(e.target.value) });
							}}
							className="max-w-44 font-medium tabular-nums"
						/>
						<span id="deal-close-hint" className={clsx("mt-1 block text-xs", overdue ? "font-medium text-danger" : "text-subtle")}>
							{overdue ? `Past due by ${pluralize(-daysToClose, "day")}` : daysToClose === 0 ? "Closes today" : `In ${pluralize(daysToClose, "day")}`}
						</span>
					</>
				)}
			</Fact>
			<Fact label="Owner" htmlFor={canReassign ? "deal-owner" : undefined}>
				{canReassign ? (
					<div className="flex min-w-0 items-center gap-2">
						<UserAvatar user={owner} size="sm" />
						<div className="min-w-0 flex-1 [&_select]:font-medium">
							<OwnerSelect id="deal-owner" value={deal.ownerId} onChange={onReassign} />
						</div>
					</div>
				) : (
					<div className="flex min-w-0 items-center gap-2">
						<UserAvatar user={owner} size="sm" />
						<span className="min-w-0 truncate font-medium text-fg">{owner?.name ?? "Unassigned"}</span>
					</div>
				)}
				<span className="mt-1 block truncate text-xs text-subtle">{owner?.title ?? "No owner"}</span>
			</Fact>
		</dl>
	);
}

function Fact({ label, htmlFor, children }: { label: string; htmlFor?: string; children: ReactNode }) {
	return (
		<div className="min-w-0 bg-surface px-4 py-3">
			<dt className="mb-1 text-xs font-medium text-muted">{htmlFor ? <label htmlFor={htmlFor}>{label}</label> : label}</dt>
			<dd className="min-w-0">{children}</dd>
		</div>
	);
}

function OutcomeBanner({ deal, stage, onReopen, reopenName }: { deal: Deal; stage: Stage; onReopen: () => void; reopenName: string }) {
	const won = stage.kind === "won";
	const toast = useToast();
	return (
		<section
			aria-label="Deal outcome"
			className={clsx(
				"flex animate-fade-in flex-col gap-3 rounded-xl border px-4 py-3.5 md:flex-row md:items-center md:justify-between",
				won ? "border-emerald-200 bg-success-soft dark:border-emerald-500/30" : "border-rose-200 bg-danger-soft dark:border-rose-500/30",
			)}
		>
			<div className="flex min-w-0 items-start gap-3">
				<span className={clsx("grid size-9 shrink-0 place-items-center rounded-full text-white [&_svg]:size-4", won ? "bg-emerald-600" : "bg-rose-600")}>{won ? <Trophy aria-hidden /> : <CircleX aria-hidden />}</span>
				<div className="min-w-0">
					<p className="font-semibold text-fg">
						{won ? "Won" : "Lost"} on {formatDateLong(deal.closedAt ?? deal.stageChangedAt)}
					</p>
					{won ? (
						<p className="mt-0.5 text-sm text-muted">
							<Money value={deal.value} className="font-medium text-fg" /> counts toward closed revenue this quarter.
						</p>
					) : (
						<p className="mt-0.5 text-sm text-muted">
							Reason: <span className="font-medium text-fg">{deal.lostReason ?? "Not recorded"}</span>
							{deal.lostNote ? <span className="mt-1 block italic">&ldquo;{deal.lostNote}&rdquo;</span> : null}
						</p>
					)}
				</div>
			</div>
			<div className="flex flex-col gap-2 sm:flex-row sm:items-center">
				{won ? (
					<Select
						aria-label="Win reason"
						value={deal.winReason ?? ""}
						onChange={(e) => {
							void updateDeal(deal.id, { winReason: e.target.value || null });
							toast({ title: "Win reason saved", description: e.target.value || "Cleared", tone: "success" });
						}}
						className="sm:w-56"
					>
						<option value="">Win reason not recorded</option>
						{WIN_REASONS.map((r) => (
							<option key={r} value={r}>
								{r}
							</option>
						))}
					</Select>
				) : null}
				<Button icon={<RotateCcw aria-hidden />} onClick={onReopen} title={`Moves the deal back to ${reopenName}`}>
					Reopen in {reopenName}
				</Button>
			</div>
		</section>
	);
}

function RenameDialog({ open, onClose, deal }: { open: boolean; onClose: () => void; deal: Deal }) {
	const toast = useToast();
	const [name, setName] = useState(deal.name);
	const [error, setError] = useState<string | null>(null);
	const close = () => {
		setName(deal.name);
		setError(null);
		onClose();
	};
	const submit = async (event: FormEvent) => {
		event.preventDefault();
		const trimmed = name.trim();
		if (trimmed.length < 3) {
			setError("Use at least 3 characters so the deal is easy to find.");
			return;
		}
		await updateDeal(deal.id, { name: trimmed });
		toast({ title: "Deal renamed", description: trimmed, tone: "success" });
		setError(null);
		onClose();
	};
	return (
		<Dialog
			open={open}
			onClose={close}
			title="Edit deal name"
			size="sm"
			footer={
				<>
					<Button variant="ghost" onClick={close}>
						Cancel
					</Button>
					<Button type="submit" form="deal-rename-form" variant="primary">
						Save name
					</Button>
				</>
			}
		>
			<form id="deal-rename-form" onSubmit={submit} noValidate>
				<Field label="Deal name" error={error} hint="Shown on the pipeline board, reports and notifications.">
					{(props) => <Input {...props} value={name} onChange={(e) => setName(e.target.value)} maxLength={90} />}
				</Field>
			</form>
		</Dialog>
	);
}
