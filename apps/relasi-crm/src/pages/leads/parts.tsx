import clsx from "clsx";
import { CircleCheck, CircleDashed, CircleX, Flame, Handshake, Phone, Snowflake, Sparkles, Thermometer } from "lucide-react";
import type { ReactNode } from "react";
import type { Lead, LeadStatus } from "../../db/types";
import { addDays, endOfQuarter } from "../../lib/dates";
import { SCORE_BAND_CLASSES, type LeadScore } from "../../lib/scoring";
import { Badge, type BadgeTone } from "../../ui/display";

export const LEAD_INTERESTS = ["Cloud ERP", "HRIS and payroll", "Endpoint security", "SD-WAN", "Cloud backup", "Document management", "Managed support"];
export const LEAD_TIMEFRAMES = ["This quarter", "Next quarter", "Within 6 months", "Exploring"];
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Statuses a person can set by hand; Converted only comes from the Convert flow. */
export const MANUAL_STATUSES: LeadStatus[] = ["New", "Contacted", "Qualified", "Unqualified"];

const STATUS_META: Record<LeadStatus, { tone: BadgeTone; icon: ReactNode; hint: string }> = {
	New: { tone: "info", icon: <Sparkles aria-hidden />, hint: "Not contacted yet" },
	Contacted: { tone: "brand", icon: <Phone aria-hidden />, hint: "First touch done" },
	Qualified: { tone: "success", icon: <CircleCheck aria-hidden />, hint: "Ready to convert" },
	Unqualified: { tone: "neutral", icon: <CircleX aria-hidden />, hint: "Not a fit for now" },
	Converted: { tone: "success", icon: <Handshake aria-hidden />, hint: "Now a deal" },
};

export function statusHint(status: LeadStatus): string {
	return STATUS_META[status].hint;
}

export function StatusIcon({ status }: { status: LeadStatus }) {
	return <>{STATUS_META[status].icon}</>;
}

export function LeadStatusBadge({ status, className }: { status: LeadStatus; className?: string }) {
	const meta = STATUS_META[status];
	return (
		<Badge tone={meta.tone} icon={meta.icon} className={className}>
			{status}
		</Badge>
	);
}

const BAND_ICONS: Record<LeadScore["band"], ReactNode> = {
	Hot: <Flame aria-hidden />,
	Warm: <Thermometer aria-hidden />,
	Cold: <Snowflake aria-hidden />,
};

/** Score number plus band word and icon, so the band never relies on colour alone. */
export function ScoreBadge({ score, className, showBand = true }: { score: LeadScore; className?: string; showBand?: boolean }) {
	return (
		<span
			className={clsx(
				"inline-flex h-6 items-center gap-1 whitespace-nowrap rounded-full px-2 text-xs font-semibold ring-1 ring-inset [&_svg]:size-3.5",
				SCORE_BAND_CLASSES[score.band],
				className,
			)}
			title={`Lead score ${score.score} of 100, ${score.band}`}
		>
			{BAND_ICONS[score.band]}
			<span className="tabular-nums">{score.score}</span>
			{showBand ? <span className="font-medium">{score.band}</span> : <span className="sr-only">{score.band}</span>}
		</span>
	);
}

export function BandIcon({ band }: { band: LeadScore["band"] }) {
	return <>{BAND_ICONS[band]}</>;
}

export function NoOwnerIcon() {
	return <CircleDashed aria-hidden />;
}

export function leadName(lead: Pick<Lead, "firstName" | "lastName">): string {
	return `${lead.firstName} ${lead.lastName}`.trim();
}

/** "PT Sinar Abadi Logistik" becomes "Sinar Abadi Logistik" for deal names. */
export function shortCompanyName(name: string): string {
	return name.replace(/^(PT|CV|RS|Yayasan)\.?\s+/i, "").replace(/\s+Tbk\.?$/i, "");
}

/** Expected close date implied by the timeframe the lead gave. */
export function closeDateForTimeframe(timeframe: string, now = Date.now()): number {
	switch (timeframe) {
		case "This quarter":
			return Math.max(addDays(now, 21), endOfQuarter(now) - 1);
		case "Next quarter":
			return addDays(now, 90);
		case "Within 6 months":
			return addDays(now, 150);
		default:
			return addDays(now, 120);
	}
}
