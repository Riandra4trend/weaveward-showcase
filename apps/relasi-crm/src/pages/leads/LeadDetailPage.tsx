import clsx from "clsx";
import {
	ArrowLeft,
	ArrowRight,
	Banknote,
	Building,
	CalendarClock,
	Check,
	ChevronDown,
	Clock,
	Handshake,
	Mail,
	MapPin,
	Minus,
	Pencil,
	Phone,
	PhoneCall,
	Quote,
	Search,
	Target,
	UserRound,
	Users,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import { OwnerSelect } from "../../components/create/CreateProvider";
import { LogActivityForm } from "../../components/LogActivityForm";
import { Timeline } from "../../components/Timeline";
import { updateBant, updateLead } from "../../db/actions";
import { useActivitiesFor, useLead, useScoringRules, useUserMap } from "../../db/hooks";
import type { Activity, Bant, Lead, LeadStatus } from "../../db/types";
import { formatDate, formatNumber, formatRelativeDay } from "../../lib/format";
import { BANT_KEYS, scoreLead, type LeadScore } from "../../lib/scoring";
import { useSession } from "../../state/session";
import { useToast } from "../../state/toast";
import { Button, ButtonLink, IconButton } from "../../ui/Button";
import { Dialog } from "../../ui/Dialog";
import { Badge, Card, CardHeader, EmptyState, Money, PageHeader, Progress, ScreenSkeleton, UserAvatar } from "../../ui/display";
import { Field, Switch, Textarea } from "../../ui/forms";
import { Menu } from "../../ui/Menu";
import { ConvertLeadDialog, EditLeadDialog } from "./LeadDialogs";
import { LeadStatusBadge, MANUAL_STATUSES, ScoreBadge, StatusIcon, leadName } from "./parts";

const BANT_COPY: Record<(typeof BANT_KEYS)[number], { label: string; question: string; icon: typeof Banknote }> = {
	budget: { label: "Budget", question: "Money is set aside for this, or a range was shared", icon: Banknote },
	authority: { label: "Authority", question: "We are talking to the person who signs, or they are involved", icon: UserRound },
	need: { label: "Need", question: "A clear problem our products solve, in their words", icon: Target },
	timeline: { label: "Timeline", question: "A go-live or decision date is known", icon: CalendarClock },
};

export function LeadDetailPage() {
	const { id } = useParams();
	const lead = useLead(id);
	const rules = useScoringRules();
	const activities = useActivitiesFor("leadId", id);
	const { isRep, userId } = useSession();

	if (lead === undefined || !rules || !activities) return <ScreenSkeleton rows={4} />;
	if (lead === null) {
		return (
			<div className="space-y-6">
				<PageHeader title="Lead not found" description="It may have been deleted, or the link is from an older demo session." />
				<EmptyState
					icon={<Search />}
					title="This lead is not in the workspace"
					description="Reset demo data brings back the original 120 leads."
					action={
						<ButtonLink to="/leads" variant="primary" icon={<ArrowLeft />}>
							Back to leads
						</ButtonLink>
					}
					className="rounded-xl border border-dashed border-line bg-surface"
				/>
			</div>
		);
	}
	if (isRep && lead.ownerId !== userId) {
		return (
			<div className="space-y-6">
				<PageHeader title="This lead belongs to another rep" description="In the rep view you only see leads assigned to you." />
				<EmptyState
					icon={<Users />}
					title="Switch to the manager view to see every lead"
					description="Use the account menu at the top right to change the demo role."
					action={<ButtonLink to="/leads">Back to my leads</ButtonLink>}
					className="rounded-xl border border-dashed border-line bg-surface"
				/>
			</div>
		);
	}
	return <LeadDetail lead={lead} score={scoreLead(lead, rules)} activities={activities} />;
}

function LeadDetail({ lead, score, activities }: { lead: Lead; score: LeadScore; activities: Activity[] }) {
	const { isRep, canEditPipeline } = useSession();
	const users = useUserMap();
	const toast = useToast();
	const [convertOpen, setConvertOpen] = useState(false);
	const [editOpen, setEditOpen] = useState(false);
	const [logOpen, setLogOpen] = useState(false);
	const converted = lead.status === "Converted";
	const owner = users?.get(lead.ownerId);

	const setStatus = async (status: LeadStatus) => {
		const previous = lead.status;
		await updateLead(lead.id, { status });
		toast({ title: `Status set to ${status}`, description: leadName(lead), action: { label: "Undo", onClick: () => void updateLead(lead.id, { status: previous }) } });
	};

	const actions = converted ? (
		lead.convertedDealId ? (
			<ButtonLink to={`/deals/${lead.convertedDealId}`} variant="primary" icon={<Handshake />}>
				Open the deal
			</ButtonLink>
		) : null
	) : (
		<>
			<Button icon={<Pencil />} onClick={() => setEditOpen(true)} className="hidden md:inline-flex">
				Edit
			</Button>
			<Button icon={<PhoneCall />} onClick={() => setLogOpen(true)} className="hidden md:inline-flex">
				Log activity
			</Button>
			<Menu
				align="end"
				width="w-60"
				trigger={(props) => (
					<button {...props} type="button" className="hidden h-9 items-center gap-2 rounded-md border border-line bg-surface px-3 text-sm font-medium text-fg shadow-card transition-colors hover:bg-hover md:inline-flex pointer-coarse:h-11">
						<StatusIcon status={lead.status} />
						<span className="sr-only">Status: </span>
						{lead.status}
						<ChevronDown className="size-4 text-subtle" aria-hidden />
					</button>
				)}
				sections={[
					{
						label: "Set status",
						items: MANUAL_STATUSES.map((status) => ({ label: status, icon: <StatusIcon status={status} />, checked: lead.status === status, onSelect: () => void setStatus(status) })),
					},
				]}
			/>
			<Button variant="primary" icon={<Handshake />} onClick={() => setConvertOpen(true)} className="hidden md:inline-flex">
				Convert
			</Button>
		</>
	);

	return (
		<div className="space-y-5 pb-24 md:pb-0">
			<PageHeader
				eyebrow={
					<nav aria-label="Breadcrumb" className="flex items-center gap-1.5">
						<Link to="/leads" className="rounded hover:text-fg hover:underline">
							Leads
						</Link>
						<span aria-hidden>/</span>
						<span className="truncate">{lead.companyName}</span>
					</nav>
				}
				title={leadName(lead)}
				description={
					<span className="flex flex-wrap items-center gap-x-3 gap-y-2">
						<span>
							{lead.title || "Title not given"} at <span className="font-medium text-fg">{lead.companyName}</span>
						</span>
						<LeadStatusBadge status={lead.status} />
						<ScoreBadge score={score} />
						<Badge>{lead.source}</Badge>
					</span>
				}
				actions={actions}
			/>

			{converted ? (
				<div className="flex flex-col gap-3 rounded-xl border border-emerald-200 bg-success-soft p-4 sm:flex-row sm:items-center dark:border-emerald-500/30">
					<span className="grid size-10 shrink-0 place-items-center rounded-full bg-emerald-600 text-white">
						<Check className="size-5" aria-hidden />
					</span>
					<div className="min-w-0 flex-1">
						<p className="font-semibold text-fg">Converted into a deal</p>
						<p className="text-sm text-muted">The company, contact and deal now hold this lead's history. Qualification below is kept for reference.</p>
					</div>
					{lead.convertedDealId ? (
						<ButtonLink to={`/deals/${lead.convertedDealId}`} icon={<ArrowRight />}>
							View deal
						</ButtonLink>
					) : null}
				</div>
			) : null}

			<div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
				<div className="min-w-0 space-y-5">
					<div className="grid gap-5 lg:grid-cols-2">
						<ScoreCard score={score} canEdit={canEditPipeline} />
						<BantCard lead={lead} disabled={converted} />
					</div>
					<Card aria-labelledby="lead-activity">
						<CardHeader id="lead-activity" title="Activity" description="Calls, emails and notes with this lead. Converting moves them onto the new deal." />
						<div className="px-4 pb-5 pt-4 md:px-5">
							{!converted ? (
								<details className="group mb-5 rounded-lg border border-line bg-sunken/50 open:bg-surface">
									<summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 px-3 text-sm font-medium text-muted hover:text-fg [&::-webkit-details-marker]:hidden">
										<PhoneCall className="size-4" aria-hidden />
										Log a call, email or note
										<ChevronDown className="ml-auto size-4 transition-transform group-open:rotate-180" aria-hidden />
									</summary>
									<div className="border-t border-line p-3">
										<LeadLogForm lead={lead} />
									</div>
								</details>
							) : null}
							<Timeline activities={activities} context="lead" emptyText="No touches logged yet. A first call usually moves a lead to Contacted." />
						</div>
					</Card>
				</div>

				<aside className="grid min-w-0 content-start gap-5 md:grid-cols-2 xl:grid-cols-1" aria-label="Lead details">
					<Card aria-labelledby="lead-owner">
						<CardHeader id="lead-owner" title="Owner" description={owner ? `${owner.title}, ${owner.teamId === "t-sby" ? "Surabaya" : "Jakarta"} team` : "Nobody is working this lead yet"} />
						<div className="flex items-center gap-3 px-4 pb-4 pt-3 md:px-5">
							<UserAvatar user={owner} size="md" />
							<div className="min-w-0 flex-1">
								{isRep || converted ? (
									<p className="font-medium text-fg">{owner?.name ?? "Unassigned"}</p>
								) : (
									<OwnerSelect
										aria-label="Lead owner"
										value={lead.ownerId}
										allowUnassigned
										onChange={(ownerId) => {
											void updateLead(lead.id, { ownerId });
											toast({ title: ownerId ? `Assigned to ${users?.get(ownerId)?.name ?? "rep"}` : "Lead unassigned", description: leadName(lead) });
										}}
									/>
								)}
							</div>
						</div>
					</Card>
					<Card aria-labelledby="lead-details">
						<CardHeader id="lead-details" title="Enquiry" />
						<dl className="divide-y divide-line px-4 pb-2 pt-2 text-sm md:px-5">
							<DetailRow icon={<Mail />} label="Email">
								<span className="break-all">{lead.email}</span>
							</DetailRow>
							<DetailRow icon={<Phone />} label="Phone or WhatsApp">
								{lead.phone || <span className="text-subtle">Not given</span>}
							</DetailRow>
							<DetailRow icon={<Building />} label="Company">
								{lead.industry}, {formatNumber(lead.employees)} staff
							</DetailRow>
							<DetailRow icon={<MapPin />} label="City">
								{lead.city}
							</DetailRow>
							<DetailRow icon={<Target />} label="Interested in">
								{lead.interest}
							</DetailRow>
							<DetailRow icon={<Banknote />} label="Budget estimate">
								{lead.budgetEstimate ? <Money value={lead.budgetEstimate} /> : <span className="text-subtle">Unknown</span>}
							</DetailRow>
							<DetailRow icon={<Clock />} label="Timeframe">
								{lead.timeframe}
							</DetailRow>
							<DetailRow icon={<CalendarClock />} label="Created">
								{formatDate(lead.createdAt)}
								{lead.lastTouchAt ? <span className="block text-xs text-subtle">Last touch {formatRelativeDay(lead.lastTouchAt)}</span> : null}
							</DetailRow>
						</dl>
						{lead.message ? (
							<figure className="mx-4 mb-4 rounded-lg border border-line bg-sunken/60 p-3 md:mx-5">
								<Quote className="size-4 text-subtle" aria-hidden />
								<blockquote className="mt-1 text-sm leading-relaxed text-fg">{lead.message}</blockquote>
								<figcaption className="mt-2 text-xs text-subtle">First message, via {lead.source}</figcaption>
							</figure>
						) : null}
					</Card>
				</aside>
			</div>

			{!converted ? (
				<div className="pb-safe fixed inset-x-0 bottom-16 z-20 border-t border-line bg-surface/95 px-4 py-2.5 backdrop-blur-md md:hidden">
					<div className="flex gap-2">
						<Button className="flex-1" icon={<PhoneCall />} onClick={() => setLogOpen(true)}>
							Log
						</Button>
						<Menu
							side="top"
							align="start"
							width="w-56"
							trigger={(props) => (
								<IconButton {...props} label={`Status: ${lead.status}. Change status`} variant="secondary">
									<StatusIcon status={lead.status} />
								</IconButton>
							)}
							sections={[
								{
									label: "Set status",
									items: MANUAL_STATUSES.map((status) => ({ label: status, icon: <StatusIcon status={status} />, checked: lead.status === status, onSelect: () => void setStatus(status) })),
								},
								{ items: [{ label: "Edit lead", icon: <Pencil />, onSelect: () => setEditOpen(true) }] },
							]}
						/>
						<Button variant="primary" className="flex-[1.4]" icon={<Handshake />} onClick={() => setConvertOpen(true)}>
							Convert
						</Button>
					</div>
				</div>
			) : null}

			<ConvertLeadDialog lead={lead} open={convertOpen} onClose={() => setConvertOpen(false)} />
			<EditLeadDialog lead={lead} open={editOpen} onClose={() => setEditOpen(false)} />
			<Dialog open={logOpen} onClose={() => setLogOpen(false)} title="Log activity" description={`With ${leadName(lead)}, ${lead.companyName}`}>
				<LeadLogForm lead={lead} onDone={() => setLogOpen(false)} />
			</Dialog>
		</div>
	);
}

function LeadLogForm({ lead, onDone }: { lead: Lead; onDone?: () => void }) {
	return <LogActivityForm leadId={lead.id} onLogged={onDone} onCancel={onDone} />;
}

function DetailRow({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
	return (
		<div className="flex gap-3 py-2.5">
			<span className="mt-0.5 text-subtle [&_svg]:size-4" aria-hidden>
				{icon}
			</span>
			<dt className="sr-only">{label}</dt>
			<dd className="min-w-0 flex-1">
				<span className="block text-xs text-subtle" aria-hidden>
					{label}
				</span>
				<span className="text-fg">{children}</span>
			</dd>
		</div>
	);
}

function ScoreCard({ score, canEdit }: { score: LeadScore; canEdit: boolean }) {
	const matched = score.lines.filter((l) => l.matched);
	const missed = score.lines.filter((l) => !l.matched);
	const tone = score.band === "Hot" ? "text-rose-700 dark:text-rose-300" : score.band === "Warm" ? "text-amber-700 dark:text-amber-300" : "text-slate-600 dark:text-slate-300";
	const ring = score.band === "Hot" ? "#e11d48" : score.band === "Warm" ? "#d97706" : "#64748b";
	return (
		<Card aria-labelledby="lead-score" className="flex flex-col">
			<CardHeader
				id="lead-score"
				title="Lead score"
				description="Rule based, recalculated on every change"
				action={
					canEdit ? (
						<Link to="/settings?tab=scoring" className="rounded-md px-2 py-1 text-xs font-medium text-accent hover:bg-accent-soft pointer-coarse:py-3">
							Edit rules
						</Link>
					) : null
				}
			/>
			<div className="flex items-center gap-4 px-4 pt-4 md:px-5">
				<div className="relative grid size-20 shrink-0 place-items-center">
					<svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90" aria-hidden>
						<circle cx="18" cy="18" r="15.5" fill="none" stroke="var(--c-sunken)" strokeWidth="3.5" />
						<circle
							cx="18"
							cy="18"
							r="15.5"
							fill="none"
							stroke={ring}
							strokeWidth="3.5"
							strokeLinecap="round"
							strokeDasharray={`${(score.score / 100) * 97.4} 97.4`}
							className="transition-[stroke-dasharray] duration-500 ease-[var(--ease-soft)]"
						/>
					</svg>
					<span className="text-xl font-semibold tabular-nums text-fg">{score.score}</span>
				</div>
				<div>
					<p className={clsx("text-base font-semibold", tone)}>{score.band} lead</p>
					<p className="text-sm text-muted">
						{matched.length} of {score.lines.length} rules match. 70 and up is Hot, 40 and up is Warm.
					</p>
				</div>
			</div>
			<ul className="mt-3 flex-1 space-y-0.5 px-4 pb-4 md:px-5" aria-label="Score breakdown">
				{[...matched, ...missed].map((line) => (
					<li key={line.ruleId} className={clsx("flex items-center gap-2 py-1 text-sm", !line.matched && "text-subtle")}>
						{line.matched ? <Check className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden /> : <Minus className="size-4 shrink-0" aria-hidden />}
						<span className={clsx("min-w-0 flex-1 truncate", line.matched && "text-fg")}>{line.label}</span>
						<span className={clsx("tabular-nums", line.matched ? "font-semibold text-fg" : "")}>
							{line.matched ? `+${line.points}` : line.points}
							<span className="sr-only">{line.matched ? " points earned" : " points not earned"}</span>
						</span>
					</li>
				))}
			</ul>
		</Card>
	);
}

function BantCard({ lead, disabled }: { lead: Lead; disabled: boolean }) {
	const toast = useToast();
	const [notes, setNotes] = useState(lead.bant.notes);
	useEffect(() => setNotes(lead.bant.notes), [lead.id, lead.bant.notes]);
	const confirmed = useMemo(() => BANT_KEYS.filter((k) => lead.bant[k]).length, [lead.bant]);

	const toggle = async (key: (typeof BANT_KEYS)[number], value: boolean) => {
		const next: Bant = { ...lead.bant, [key]: value };
		await updateBant(lead.id, next);
		if (value && BANT_KEYS.every((k) => next[k]) && lead.status !== "Qualified") {
			toast({ title: "All four BANT items confirmed", description: "Mark the lead as Qualified or convert it.", action: { label: "Mark qualified", onClick: () => void updateLead(lead.id, { status: "Qualified" }) } });
		}
	};
	const notesDirty = notes !== lead.bant.notes;

	return (
		<Card aria-labelledby="lead-bant" className="flex flex-col">
			<CardHeader id="lead-bant" title="BANT qualification" description={`${confirmed} of 4 confirmed`} />
			<div className="px-4 pt-3 md:px-5">
				<Progress value={confirmed / 4} tone={confirmed === 4 ? "success" : "brand"} label="BANT items confirmed" />
			</div>
			<ul className="mt-2 divide-y divide-line px-4 md:px-5">
				{BANT_KEYS.map((key) => {
					const copy = BANT_COPY[key];
					const Icon = copy.icon;
					return (
						<li key={key} className="flex items-center gap-3 py-2.5">
							<span className={clsx("grid size-8 shrink-0 place-items-center rounded-lg", lead.bant[key] ? "bg-success-soft text-success" : "bg-sunken text-subtle")}>
								<Icon className="size-4" aria-hidden />
							</span>
							<div className="min-w-0 flex-1">
								<p className="text-sm font-medium text-fg">{copy.label}</p>
								<p className="text-xs text-muted">{copy.question}</p>
							</div>
							<Switch checked={lead.bant[key]} onChange={(value) => void toggle(key, value)} label={`${copy.label} confirmed`} disabled={disabled} />
						</li>
					);
				})}
			</ul>
			<div className="mt-auto px-4 pb-4 pt-2 md:px-5">
				<Field label="Qualification notes" optional>
					{(props) => <Textarea {...props} rows={2} value={notes} disabled={disabled} onChange={(e) => setNotes(e.target.value)} placeholder="Who signs, budget range, go-live date" className="min-h-16" />}
				</Field>
				{notesDirty ? (
					<div className="mt-2 flex justify-end gap-2">
						<Button size="sm" variant="ghost" onClick={() => setNotes(lead.bant.notes)}>
							Discard
						</Button>
						<Button
							size="sm"
							variant="primary"
							onClick={async () => {
								await updateBant(lead.id, { ...lead.bant, notes: notes.trim() });
								toast({ title: "Qualification notes saved" });
							}}
						>
							Save notes
						</Button>
					</div>
				) : null}
			</div>
		</Card>
	);
}
