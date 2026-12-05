import { useSyncExternalStore } from "react";
import type { Activity, Company, Deal, Stage, User } from "../../db/types";
import { addMonths, DAY, endOfQuarter, startOfDay, startOfMonth, startOfQuarter } from "../../lib/dates";
import { formatRupiahCompact } from "../../lib/format";
import { isOpen, type StageMap } from "../../lib/metrics";

/* View preference */

export type PipelineView = "board" | "list";

const VIEW_KEY = "relasi:pipeline-view";

export function readView(): PipelineView {
	return localStorage.getItem(VIEW_KEY) === "list" ? "list" : "board";
}

export function saveView(view: PipelineView): void {
	localStorage.setItem(VIEW_KEY, view);
}

/** True from 744 px (iPad portrait) up: the board replaces the phone stage tabs. */
const WIDE_QUERY = "(min-width: 46.5rem)";

function subscribeWide(callback: () => void): () => void {
	const media = window.matchMedia(WIDE_QUERY);
	media.addEventListener("change", callback);
	return () => media.removeEventListener("change", callback);
}

export function useIsWide(): boolean {
	return useSyncExternalStore(subscribeWide, () => window.matchMedia(WIDE_QUERY).matches);
}

/* Filters */

/** Won and Lost columns only show recent closes unless "Show all closed" is on. */
export const CLOSED_WINDOW_DAYS = 30;

export type CloseFilter = "any" | "overdue" | "month" | "quarter" | "nextQuarter";
export type ValueFilter = "any" | "small" | "medium" | "large";

export const CLOSE_OPTIONS: { value: CloseFilter; label: string }[] = [
	{ value: "any", label: "Any close date" },
	{ value: "overdue", label: "Overdue" },
	{ value: "month", label: "This month" },
	{ value: "quarter", label: "This quarter" },
	{ value: "nextQuarter", label: "Next quarter" },
];

export const VALUE_OPTIONS: { value: ValueFilter; label: string }[] = [
	{ value: "any", label: "Any value" },
	{ value: "small", label: "Under Rp 100 jt" },
	{ value: "medium", label: "Rp 100 to 500 jt" },
	{ value: "large", label: "Over Rp 500 jt" },
];

export interface PipelineFilters {
	search: string;
	ownerId: string;
	teamId: string;
	close: CloseFilter;
	value: ValueFilter;
	showClosed: boolean;
}

export const DEFAULT_FILTERS: PipelineFilters = {
	search: "",
	ownerId: "",
	teamId: "",
	close: "any",
	value: "any",
	showClosed: false,
};

const JUTA = 1_000_000;

function matchesValue(value: number, filter: ValueFilter): boolean {
	if (filter === "small") return value < 100 * JUTA;
	if (filter === "medium") return value >= 100 * JUTA && value <= 500 * JUTA;
	if (filter === "large") return value > 500 * JUTA;
	return true;
}

function matchesClose(deal: Deal, filter: CloseFilter, stages: StageMap, now: number): boolean {
	if (filter === "any") return true;
	if (filter === "overdue") return isOverdue(deal, stages, now);
	if (filter === "month") {
		const start = startOfMonth(now);
		return deal.closeDate >= start && deal.closeDate < addMonths(start, 1);
	}
	if (filter === "quarter") return deal.closeDate >= startOfQuarter(now) && deal.closeDate <= endOfQuarter(now);
	const nextStart = endOfQuarter(now) + 1;
	return deal.closeDate >= nextStart && deal.closeDate <= endOfQuarter(nextStart);
}

export interface FilterContext {
	stages: StageMap;
	companies: Map<string, Company>;
	users: Map<string, User>;
	now: number;
}

export function filterDeals(deals: Deal[], filters: PipelineFilters, ctx: FilterContext): Deal[] {
	const query = filters.search.trim().toLowerCase();
	const closedSince = ctx.now - CLOSED_WINDOW_DAYS * DAY;
	return deals.filter((deal) => {
		const stage = ctx.stages.get(deal.stageId);
		if (!stage) return false;
		if (stage.kind !== "open" && !filters.showClosed && (deal.closedAt ?? deal.closeDate) < closedSince) return false;
		if (filters.ownerId && deal.ownerId !== filters.ownerId) return false;
		if (filters.teamId && ctx.users.get(deal.ownerId)?.teamId !== filters.teamId) return false;
		if (!matchesValue(deal.value, filters.value)) return false;
		if (!matchesClose(deal, filters.close, ctx.stages, ctx.now)) return false;
		if (query) {
			const company = ctx.companies.get(deal.companyId);
			if (!deal.name.toLowerCase().includes(query) && !(company?.search ?? "").includes(query)) return false;
		}
		return true;
	});
}

/** Filters that narrow the result, excluding the closed-window switch. */
export function activeFilterCount(filters: PipelineFilters): number {
	return [filters.search.trim() !== "", filters.ownerId !== "", filters.teamId !== "", filters.close !== "any", filters.value !== "any"].filter(Boolean).length;
}

/* Deal facts */

export function isOverdue(deal: Deal, stages: StageMap, now: number): boolean {
	return isOpen(deal, stages) && deal.closeDate < startOfDay(now);
}

export function daysSinceActivity(deal: Deal, now: number): number {
	return Math.max(0, Math.floor((now - (deal.lastActivityAt ?? deal.createdAt)) / DAY));
}

/** Earliest open (not done) activity per deal: the deal's next step. */
export function nextActivityByDeal(activities: Activity[]): Map<string, Activity> {
	const map = new Map<string, Activity>();
	for (const activity of activities) {
		if (activity.done || !activity.dealId) continue;
		const current = map.get(activity.dealId);
		if (!current || activity.at < current.at) map.set(activity.dealId, activity);
	}
	return map;
}

/* Columns */

export interface StageColumn {
	stage: Stage;
	deals: Deal[];
	total: number;
	weighted: number;
}

/** Open stages put the nearest close date first; Won and Lost show the latest closes first. */
export function buildColumns(stages: Stage[], deals: Deal[]): StageColumn[] {
	return stages.map((stage) => {
		const inStage = deals.filter((d) => d.stageId === stage.id);
		inStage.sort(stage.kind === "open" ? (a, b) => a.closeDate - b.closeDate : (a, b) => (b.closedAt ?? b.closeDate) - (a.closedAt ?? a.closeDate));
		const total = inStage.reduce((sum, d) => sum + d.value, 0);
		return { stage, deals: inStage, total, weighted: (total * stage.probability) / 100 };
	});
}

export function columnSummary(column: StageColumn): string {
	const count = column.deals.length;
	return `${count} ${count === 1 ? "deal" : "deals"}, ${formatRupiahCompact(column.total)} total`;
}
