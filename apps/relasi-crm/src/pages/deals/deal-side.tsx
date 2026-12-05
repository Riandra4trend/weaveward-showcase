import { ArrowRight, Building, Globe, MapPin, Phone, Users } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router";
import type { Company, Deal, Stage } from "../../db/types";
import { formatAgo, formatDate, formatNumber, formatRelativeDay } from "../../lib/format";
import { dealTotals, PPN_RATE } from "../../lib/metrics";
import { ButtonLink } from "../../ui/Button";
import { Avatar, Card, CardHeader, EmptyState, Money, StageBadge } from "../../ui/display";

function Row({ label, children }: { label: string; children: ReactNode }) {
	return (
		<div className="flex items-center justify-between gap-4 py-2">
			<dt className="shrink-0 text-subtle">{label}</dt>
			<dd className="min-w-0 truncate text-right font-medium text-fg">{children}</dd>
		</div>
	);
}

export function DealDetailsCard({ deal, stage }: { deal: Deal; stage: Stage | undefined }) {
	const probability = stage?.probability ?? 0;
	const gross = deal.items.length ? dealTotals(deal.items).total : Math.round(deal.value * (1 + PPN_RATE));
	return (
		<Card aria-labelledby="deal-details-title">
			<CardHeader id="deal-details-title" title="Deal details" />
			<dl className="mt-2 divide-y divide-line px-4 pb-2 text-sm md:px-5">
				<Row label="Stage">{stage ? <StageBadge stage={stage} /> : "Unknown"}</Row>
				<Row label="Probability">
					<span className="tabular-nums">{probability}%</span>
				</Row>
				<Row label="Weighted value">
					<Money value={(deal.value * probability) / 100} />
				</Row>
				<Row label="Value incl. PPN">
					<Money value={gross} />
				</Row>
				<Row label="Source">{deal.source}</Row>
				<Row label="Created">
					<span title={formatAgo(deal.createdAt)}>{formatDate(deal.createdAt)}</span>
				</Row>
				<Row label={deal.closedAt ? "Closed" : "Expected close"}>
					{formatDate(deal.closedAt ?? deal.closeDate)}
					{deal.closedAt ? null : <span className="ml-1 font-normal text-subtle">({formatRelativeDay(deal.closeDate)})</span>}
				</Row>
				<Row label="Last activity">{deal.lastActivityAt ? formatAgo(deal.lastActivityAt) : <span className="font-normal text-subtle">None logged</span>}</Row>
				{deal.leadId ? (
					<Row label="Original lead">
						<Link to={`/leads/${deal.leadId}`} className="text-accent hover:underline">
							View lead
						</Link>
					</Row>
				) : null}
			</dl>
		</Card>
	);
}

export function DealCompanyCard({ company }: { company: Company | null | undefined }) {
	if (!company) {
		return (
			<Card aria-labelledby="deal-company-title">
				<CardHeader id="deal-company-title" title="Company" />
				<EmptyState icon={<Building />} title={company === undefined ? "Loading company" : "Company not found"} description={company === undefined ? undefined : "The company record was removed. The deal keeps its history."} className="py-8" />
			</Card>
		);
	}
	const facts: { icon: ReactNode; label: string; value: string }[] = [
		{ icon: <MapPin aria-hidden />, label: "City", value: company.city },
		{ icon: <Users aria-hidden />, label: "Employees", value: formatNumber(company.employees) },
		{ icon: <Globe aria-hidden />, label: "Website", value: company.website },
		{ icon: <Phone aria-hidden />, label: "Phone", value: company.phone },
	];
	return (
		<Card aria-labelledby="deal-company-title">
			<div className="flex items-center gap-3 px-4 pt-4 md:px-5">
				<Avatar name={company.name.replace(/^(PT|CV|RS|Yayasan)\s+/i, "")} size="lg" className="rounded-lg!" />
				<div className="min-w-0">
					<h2 id="deal-company-title" className="truncate text-sm font-semibold tracking-tight text-fg">
						<Link to={`/companies/${company.id}`} className="hover:text-accent hover:underline">
							{company.name}
						</Link>
					</h2>
					<p className="text-xs text-muted">{company.industry}</p>
				</div>
			</div>
			<dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 px-4 text-sm md:px-5">
				{facts.map((fact) => (
					<div key={fact.label} className="min-w-0">
						<dt className="flex items-center gap-1.5 text-xs text-subtle [&_svg]:size-3.5">
							{fact.icon}
							{fact.label}
						</dt>
						<dd className="mt-0.5 truncate font-medium tabular-nums text-fg" title={fact.value}>
							{fact.value}
						</dd>
					</div>
				))}
			</dl>
			{company.tags.length ? (
				<div className="mt-3 flex flex-wrap gap-1.5 px-4 md:px-5">
					{company.tags.map((tag) => (
						<span key={tag} className="rounded-md bg-sunken px-2 py-0.5 text-2xs font-medium text-muted ring-1 ring-inset ring-line">
							{tag}
						</span>
					))}
				</div>
			) : null}
			<div className="mt-4 border-t border-line px-2 py-2">
				<ButtonLink to={`/companies/${company.id}`} variant="ghost" size="sm" className="w-full justify-between">
					Open company record
					<ArrowRight aria-hidden />
				</ButtonLink>
			</div>
		</Card>
	);
}
