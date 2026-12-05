import type { Lead, ScoringRule } from "../db/types";
import { DAY } from "./dates";

export interface ScoreLine {
	ruleId: string;
	label: string;
	points: number;
	matched: boolean;
}

export interface LeadScore {
	/** 0 to 100. */
	score: number;
	band: "Hot" | "Warm" | "Cold";
	lines: ScoreLine[];
}

const SENIOR_TITLE = /\b(chief|ceo|cfo|cio|cto|coo|director|direktur|head|owner|founder|president|vp|general manager)\b/i;

export const BANT_KEYS = ["budget", "authority", "need", "timeline"] as const;

export function ruleMatches(rule: ScoringRule, lead: Lead, now = Date.now()): boolean {
	switch (rule.kind) {
		case "source":
			return lead.source === rule.param;
		case "employeesMin":
			return lead.employees >= Number(rule.param);
		case "industry":
			return rule.param
				.split(",")
				.map((part) => part.trim().toLowerCase())
				.includes(lead.industry.toLowerCase());
		case "seniority":
			return SENIOR_TITLE.test(lead.title);
		case "bant": {
			const key = rule.param as (typeof BANT_KEYS)[number];
			return BANT_KEYS.includes(key) ? lead.bant[key] : false;
		}
		case "recentTouch":
			return lead.lastTouchAt !== null && now - lead.lastTouchAt <= Number(rule.param) * DAY;
		case "hasPhone":
			return lead.phone.trim().length > 0;
	}
}

export function scoreLead(lead: Lead, rules: ScoringRule[], now = Date.now()): LeadScore {
	const lines = rules
		.filter((rule) => rule.enabled)
		.sort((a, b) => a.order - b.order)
		.map((rule) => ({ ruleId: rule.id, label: rule.label, points: rule.points, matched: ruleMatches(rule, lead, now) }));
	const raw = lines.reduce((sum, line) => sum + (line.matched ? line.points : 0), 0);
	const score = Math.max(0, Math.min(100, raw));
	return { score, band: score >= 70 ? "Hot" : score >= 40 ? "Warm" : "Cold", lines };
}

export const SCORE_BAND_CLASSES: Record<LeadScore["band"], string> = {
	Hot: "bg-rose-50 text-rose-800 ring-rose-200 dark:bg-rose-500/15 dark:text-rose-200 dark:ring-rose-500/30",
	Warm: "bg-amber-50 text-amber-800 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-200 dark:ring-amber-500/30",
	Cold: "bg-slate-100 text-slate-700 ring-slate-200 dark:bg-slate-500/15 dark:text-slate-200 dark:ring-slate-500/30",
};

export const SCORING_KIND_LABELS: Record<ScoringRule["kind"], string> = {
	source: "Lead source is",
	employeesMin: "Company size at least",
	industry: "Industry is one of",
	seniority: "Title is senior (director, head, chief, owner)",
	bant: "BANT item confirmed",
	recentTouch: "Replied within days",
	hasPhone: "Has a phone or WhatsApp number",
};
