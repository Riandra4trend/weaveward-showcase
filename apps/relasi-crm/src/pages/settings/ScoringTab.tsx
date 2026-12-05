import clsx from "clsx";
import { ArrowRight, Flame } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router";
import { updateScoringRule } from "../../db/actions";
import { useLeads, useScoringRules } from "../../db/hooks";
import type { Lead, ScoringRule } from "../../db/types";
import { scoreLead, SCORE_BAND_CLASSES, SCORING_KIND_LABELS, type LeadScore } from "../../lib/scoring";
import { useSession } from "../../state/session";
import { useToast } from "../../state/toast";
import { Avatar, Card, CardHeader, Skeleton } from "../../ui/display";
import { Input, Switch } from "../../ui/forms";
import { ReadOnlyNote, SaveBar } from "./parts";

interface DraftRule {
	id: string;
	enabled: boolean;
	/** Kept as typed so the field can show a validation message. */
	points: string;
}

const POINTS_MIN = -50;
const POINTS_MAX = 50;
const BANDS: LeadScore["band"][] = ["Hot", "Warm", "Cold"];

function paramText(rule: ScoringRule): string | null {
	switch (rule.kind) {
		case "source":
			return rule.param;
		case "employeesMin":
			return `${Number(rule.param).toLocaleString("en-US")} employees`;
		case "industry":
			return rule.param;
		case "bant":
			return rule.param.charAt(0).toUpperCase() + rule.param.slice(1);
		case "recentTouch":
			return `${rule.param} days`;
		case "seniority":
		case "hasPhone":
			return null;
	}
}

function pointsError(value: string): string | null {
	const n = Number(value);
	if (value.trim() === "" || !Number.isInteger(n) || n < POINTS_MIN || n > POINTS_MAX) return `Use a whole number from ${POINTS_MIN} to ${POINTS_MAX}.`;
	return null;
}

function BandBadge({ band }: { band: LeadScore["band"] }) {
	return <span className={clsx("inline-flex h-5 items-center rounded-full px-1.5 text-2xs font-semibold ring-1 ring-inset", SCORE_BAND_CLASSES[band])}>{band}</span>;
}

function SampleLead({ lead, before, after }: { lead: Lead; before: LeadScore; after: LeadScore }) {
	const delta = after.score - before.score;
	const name = `${lead.firstName} ${lead.lastName}`;
	return (
		<li className="rounded-xl border border-line bg-surface p-3.5">
			<div className="flex items-start gap-2.5">
				<Avatar name={name} size="sm" />
				<div className="min-w-0 flex-1">
					<Link to={`/leads/${lead.id}`} className="block truncate text-sm font-medium text-fg hover:text-accent hover:underline">
						{name}
					</Link>
					<p className="truncate text-xs text-muted">
						{lead.title}, {lead.companyName}
					</p>
				</div>
			</div>
			<div className="mt-3 flex items-end justify-between gap-2">
				<div>
					<p className="flex items-baseline gap-1.5">
						<span className="text-2xl font-semibold tabular-nums text-fg">{after.score}</span>
						<span className="text-xs text-subtle">/ 100</span>
					</p>
					<p className={clsx("text-xs font-medium tabular-nums", delta > 0 ? "text-success" : delta < 0 ? "text-danger" : "text-subtle")}>
						{delta === 0 ? "No change" : `${delta > 0 ? "+" : ""}${delta} from ${before.score}`}
					</p>
				</div>
				<BandBadge band={after.band} />
			</div>
			<div className="mt-2 h-1.5 overflow-hidden rounded-full bg-sunken" aria-hidden>
				<div className={clsx("h-full rounded-full transition-[width] duration-300", after.band === "Hot" ? "bg-rose-500" : after.band === "Warm" ? "bg-amber-500" : "bg-slate-400")} style={{ width: `${after.score}%` }} />
			</div>
			<ul className="mt-3 space-y-1 border-t border-line pt-2.5 text-xs" aria-label={`Rules that match ${name}`}>
				{after.lines.filter((l) => l.matched).length ? (
					after.lines
						.filter((l) => l.matched)
						.slice(0, 4)
						.map((l) => (
							<li key={l.ruleId} className="flex items-center justify-between gap-2">
								<span className="truncate text-muted">{l.label}</span>
								<span className={clsx("shrink-0 font-medium tabular-nums", l.points < 0 ? "text-danger" : "text-fg")}>
									{l.points > 0 ? "+" : ""}
									{l.points}
								</span>
							</li>
						))
				) : (
					<li className="text-subtle">No rules match this lead.</li>
				)}
				{after.lines.filter((l) => l.matched).length > 4 ? <li className="text-subtle">and {after.lines.filter((l) => l.matched).length - 4} more</li> : null}
			</ul>
		</li>
	);
}

export function ScoringTab() {
	const rules = useScoringRules();
	const leads = useLeads();
	const { canEditPipeline: canEdit } = useSession();
	const toast = useToast();
	const [draft, setDraft] = useState<DraftRule[] | null>(null);
	const [saving, setSaving] = useState(false);

	const base = useMemo(() => rules?.map((r) => ({ id: r.id, enabled: r.enabled, points: String(r.points) })), [rules]);
	const rows = draft ?? base ?? [];
	const draftById = new Map(rows.map((r) => [r.id, r]));
	const effective = (rules ?? []).map((rule) => {
		const d = draftById.get(rule.id);
		const points = d && !pointsError(d.points) ? Number(d.points) : rule.points;
		return { ...rule, enabled: d?.enabled ?? rule.enabled, points };
	});

	const openLeads = useMemo(() => (leads ?? []).filter((l) => l.status !== "Converted" && l.status !== "Unqualified"), [leads]);
	/** Highest, middle and lowest scoring lead under the saved rules, so the preview always shows the spread. */
	const samples = useMemo(() => {
		if (!rules || !openLeads.length) return [];
		const scored = openLeads.map((lead) => ({ lead, score: scoreLead(lead, rules).score })).sort((a, b) => b.score - a.score || a.lead.id.localeCompare(b.lead.id));
		const picks = [scored[0], scored[Math.floor(scored.length / 2)], scored[scored.length - 1]];
		return [...new Map(picks.filter((p) => p !== undefined).map((p) => [p.lead.id, p.lead])).values()];
	}, [rules, openLeads]);

	if (!rules || !base || !leads) {
		return (
			<div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]" role="status" aria-label="Loading scoring rules">
				<Skeleton className="h-[36rem] rounded-xl" />
				<Skeleton className="h-96 rounded-xl" />
			</div>
		);
	}

	const errors = rows.filter((r) => pointsError(r.points)).length;
	const dirty = draft !== null && JSON.stringify(draft) !== JSON.stringify(base);
	const update = (id: string, patch: Partial<DraftRule>) => setDraft(rows.map((r) => (r.id === id ? { ...r, ...patch } : r)));

	const bandsBefore = { Hot: 0, Warm: 0, Cold: 0 };
	const bandsAfter = { Hot: 0, Warm: 0, Cold: 0 };
	for (const lead of openLeads) {
		bandsBefore[scoreLead(lead, rules).band] += 1;
		bandsAfter[scoreLead(lead, effective).band] += 1;
	}
	const maxPossible = effective.filter((r) => r.enabled && r.points > 0).reduce((sum, r) => sum + r.points, 0);

	const save = async () => {
		if (errors) return;
		setSaving(true);
		try {
			await Promise.all(
				rows.map((row) => {
					const rule = rules.find((r) => r.id === row.id);
					const points = Number(row.points);
					if (rule && rule.enabled === row.enabled && rule.points === points) return Promise.resolve();
					return updateScoringRule(row.id, { enabled: row.enabled, points });
				}),
			);
			setDraft(null);
			toast({ title: "Scoring rules saved", description: "Every lead score and Hot, Warm, Cold band is recalculated.", tone: "success" });
		} catch {
			toast({ title: "Could not save the scoring rules", description: "Please try again.", tone: "error" });
		} finally {
			setSaving(false);
		}
	};

	return (
		<div className="space-y-5">
			{canEdit ? null : <ReadOnlyNote switchTo="manager">Lead scoring is set by managers and admins. As a rep you can see how scores are built.</ReadOnlyNote>}

			<div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]">
				<Card aria-labelledby="scoring-rules-title">
					<CardHeader
						id="scoring-rules-title"
						title="Scoring rules"
						description={`Points add up to a score from 0 to 100: 70 and above is Hot, 40 and above is Warm. Enabled rules can award up to ${maxPossible} points.`}
					/>
					<ul className="mt-3 divide-y divide-line border-t border-line">
						{rules.map((rule) => {
							const row = draftById.get(rule.id);
							if (!row) return null;
							const error = pointsError(row.points);
							const param = paramText(rule);
							const errorId = `${rule.id}-points-error`;
							return (
								<li key={rule.id} className={clsx("flex items-start gap-3 px-4 py-3 transition-colors md:items-center md:px-5", !row.enabled && "bg-sunken/40")}>
									<Switch checked={row.enabled} onChange={(enabled) => update(rule.id, { enabled })} label={`Use rule: ${rule.label}`} disabled={!canEdit || saving} />
									<div className={clsx("min-w-0 flex-1", !row.enabled && "opacity-60")}>
										<p className="text-sm font-medium text-fg">{rule.label}</p>
										<p className="mt-0.5 flex min-w-0 flex-wrap items-center gap-x-1.5 text-xs text-muted">
											<span>{SCORING_KIND_LABELS[rule.kind]}</span>
											{param ? (
												<span className="max-w-full truncate rounded bg-sunken px-1.5 py-px font-medium text-fg" title={param}>
													{param}
												</span>
											) : null}
										</p>
									</div>
									<div className="w-24 shrink-0">
										<div className="relative">
											<Input
												type="number"
												inputMode="numeric"
												min={POINTS_MIN}
												max={POINTS_MAX}
												step={5}
												value={row.points}
												onChange={(event) => update(rule.id, { points: event.target.value })}
												disabled={!canEdit || saving}
												aria-label={`Points for ${rule.label}`}
												aria-invalid={error ? true : undefined}
												aria-describedby={error ? errorId : undefined}
												className="pr-9 text-right tabular-nums"
											/>
											<span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-subtle">pts</span>
										</div>
										{error ? (
											<p id={errorId} className="mt-1 text-xs font-medium text-danger">
												{error}
											</p>
										) : null}
									</div>
								</li>
							);
						})}
					</ul>
					<SaveBar dirty={dirty} saving={saving} errorCount={errors} hidden={!canEdit} onDiscard={() => setDraft(null)} onSave={() => void save()} />
				</Card>

				<Card aria-labelledby="scoring-preview-title" className="xl:sticky xl:top-20">
					<CardHeader id="scoring-preview-title" title="Example leads" description={dirty ? "Scores with your unsaved changes." : "Change a rule to see the effect live."} />
					<div className="p-4 md:p-5">
						<div className="rounded-lg border border-line bg-sunken/40 p-3">
							<p className="flex items-center gap-1.5 text-xs font-medium text-muted">
								<Flame className="size-3.5 text-rose-500" aria-hidden />
								Across {openLeads.length} open leads
							</p>
							<dl className="mt-2 grid grid-cols-3 gap-2">
								{BANDS.map((band) => {
									const diff = bandsAfter[band] - bandsBefore[band];
									return (
										<div key={band}>
											<dt>
												<BandBadge band={band} />
											</dt>
											<dd className="mt-1 flex items-baseline gap-1 text-lg font-semibold tabular-nums text-fg">
												{bandsAfter[band]}
												{diff ? (
													<span className={clsx("text-xs font-medium", diff > 0 ? "text-success" : "text-danger")}>
														{diff > 0 ? "+" : ""}
														{diff}
													</span>
												) : null}
											</dd>
										</div>
									);
								})}
							</dl>
						</div>
						{samples.length ? (
							<ul className="mt-3 grid gap-3 md:grid-cols-3 xl:grid-cols-1">
								{samples.map((lead) => (
									<SampleLead key={lead.id} lead={lead} before={scoreLead(lead, rules)} after={scoreLead(lead, effective)} />
								))}
							</ul>
						) : (
							<p className="mt-3 text-sm text-muted">No open leads to preview yet.</p>
						)}
						<Link to="/leads" className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-accent hover:underline">
							Open leads <ArrowRight className="size-4" aria-hidden />
						</Link>
					</div>
				</Card>
			</div>
		</div>
	);
}
