import type { Activity, ActivityType, Company, Deal, Product, Stage, User } from "../db/types";
import { addMonths, DAY, endOfQuarter, startOfMonth, startOfQuarter } from "./dates";

/** A deal with no logged activity for this many days counts as stale. */
export const STALE_DAYS = 14;

export type StageMap = Map<string, Stage>;

export function stageMapOf(stages: Stage[]): StageMap {
	return new Map(stages.map((s) => [s.id, s]));
}

export function isOpen(deal: Deal, stages: StageMap): boolean {
	return stages.get(deal.stageId)?.kind === "open";
}

export function isWon(deal: Deal, stages: StageMap): boolean {
	return stages.get(deal.stageId)?.kind === "won";
}

export function isLost(deal: Deal, stages: StageMap): boolean {
	return stages.get(deal.stageId)?.kind === "lost";
}

export function isStale(deal: Deal, stages: StageMap, now = Date.now()): boolean {
	if (!isOpen(deal, stages)) return false;
	const last = deal.lastActivityAt ?? deal.createdAt;
	return now - last > STALE_DAYS * DAY;
}

export function weightedValue(deal: Deal, stages: StageMap): number {
	return (deal.value * (stages.get(deal.stageId)?.probability ?? 0)) / 100;
}

export interface StageTotal {
	stage: Stage;
	count: number;
	value: number;
	weighted: number;
}

export function pipelineByStage(deals: Deal[], stages: Stage[]): StageTotal[] {
	const sorted = [...stages].sort((a, b) => a.order - b.order);
	return sorted.map((stage) => {
		const inStage = deals.filter((d) => d.stageId === stage.id);
		const value = inStage.reduce((sum, d) => sum + d.value, 0);
		return { stage, count: inStage.length, value, weighted: (value * stage.probability) / 100 };
	});
}

export interface QuarterForecast {
	start: number;
	end: number;
	target: number;
	won: number;
	/** Open deals closing this quarter at 70 percent or more. */
	commit: number;
	/** Open deals closing this quarter at 50 to 69 percent. */
	bestCase: number;
	/** Every other open deal closing this quarter. */
	pipeline: number;
	/** Won plus probability-weighted open value. */
	weighted: number;
}

export function quarterForecast(deals: Deal[], stages: StageMap, target: number, now = Date.now()): QuarterForecast {
	const start = startOfQuarter(now);
	const end = endOfQuarter(now);
	let won = 0;
	let commit = 0;
	let bestCase = 0;
	let pipeline = 0;
	let weighted = 0;
	for (const deal of deals) {
		const stage = stages.get(deal.stageId);
		if (!stage) continue;
		if (stage.kind === "won" && (deal.closedAt ?? 0) >= start && (deal.closedAt ?? 0) <= end) won += deal.value;
		if (stage.kind !== "open" || deal.closeDate > end) continue;
		weighted += (deal.value * stage.probability) / 100;
		if (stage.probability >= 70) commit += deal.value;
		else if (stage.probability >= 50) bestCase += deal.value;
		else pipeline += deal.value;
	}
	return { start, end, target, won, commit, bestCase, pipeline, weighted: won + weighted };
}

export interface ClosedSummary {
	won: Deal[];
	lost: Deal[];
	winRate: number;
	avgDealSize: number;
	avgCycleDays: number;
	wonValue: number;
}

/** Deals closed since `from`: win rate, average won size and average days from creation to close. */
export function closedSummary(deals: Deal[], stages: StageMap, from: number, to = Date.now()): ClosedSummary {
	const closed = deals.filter((d) => d.closedAt !== null && d.closedAt >= from && d.closedAt <= to);
	const won = closed.filter((d) => isWon(d, stages));
	const lost = closed.filter((d) => isLost(d, stages));
	const wonValue = won.reduce((s, d) => s + d.value, 0);
	const cycle = won.reduce((s, d) => s + ((d.closedAt ?? d.createdAt) - d.createdAt) / DAY, 0);
	return {
		won,
		lost,
		wonValue,
		winRate: won.length + lost.length ? won.length / (won.length + lost.length) : 0,
		avgDealSize: won.length ? wonValue / won.length : 0,
		avgCycleDays: won.length ? cycle / won.length : 0,
	};
}

export interface LeaderRow {
	user: User;
	won: number;
	wonCount: number;
	quota: number;
	attainment: number;
	openValue: number;
}

export function leaderboard(deals: Deal[], users: User[], stages: StageMap, now = Date.now()): LeaderRow[] {
	const start = startOfQuarter(now);
	return users
		.filter((u) => u.role === "rep" && u.active)
		.map((user) => {
			const own = deals.filter((d) => d.ownerId === user.id);
			const wonDeals = own.filter((d) => isWon(d, stages) && (d.closedAt ?? 0) >= start);
			const won = wonDeals.reduce((s, d) => s + d.value, 0);
			const openValue = own.filter((d) => isOpen(d, stages)).reduce((s, d) => s + d.value, 0);
			return { user, won, wonCount: wonDeals.length, quota: user.quota, attainment: user.quota ? won / user.quota : 0, openValue };
		})
		.sort((a, b) => b.won - a.won);
}

export interface FunnelStep {
	stage: Stage;
	reached: number;
	/** Share of the previous step that reached this one. */
	conversion: number;
}

/** How many deals ever reached each open stage and Won, from stage history. */
export function funnel(deals: Deal[], stages: Stage[]): FunnelStep[] {
	const steps = [...stages].filter((s) => s.kind !== "lost").sort((a, b) => a.order - b.order);
	const reached = steps.map((stage) => {
		const reachedOrder = deals.filter((d) => {
			if (d.stageHistory.some((e) => e.stageId === stage.id)) return true;
			const current = stages.find((s) => s.id === d.stageId);
			return current !== undefined && current.kind !== "lost" && current.order >= stage.order;
		}).length;
		return { stage, reached: reachedOrder };
	});
	return reached.map((step, i) => {
		const prev = i === 0 ? step.reached : (reached[i - 1]?.reached ?? 0);
		return { ...step, conversion: prev ? step.reached / prev : 0 };
	});
}

export interface ReasonRow {
	reason: string;
	count: number;
	value: number;
}

export function reasons(deals: Deal[], field: "lostReason" | "winReason"): ReasonRow[] {
	const map = new Map<string, ReasonRow>();
	for (const deal of deals) {
		const reason = deal[field];
		if (!reason) continue;
		const row = map.get(reason) ?? { reason, count: 0, value: 0 };
		row.count += 1;
		row.value += deal.value;
		map.set(reason, row);
	}
	return [...map.values()].sort((a, b) => b.count - a.count);
}

export interface MonthForecast {
	month: number;
	won: number;
	commit: number;
	bestCase: number;
	pipeline: number;
}

/** Past months show won revenue; current and future months show open deals by expected close month. */
export function forecastByMonth(deals: Deal[], stages: StageMap, monthsBack = 3, monthsAhead = 4, now = Date.now()): MonthForecast[] {
	const first = addMonths(startOfMonth(now), -monthsBack);
	const rows: MonthForecast[] = [];
	for (let i = 0; i < monthsBack + monthsAhead; i += 1) rows.push({ month: addMonths(first, i), won: 0, commit: 0, bestCase: 0, pipeline: 0 });
	const index = (ts: number) => rows.findIndex((r, i) => ts >= r.month && ts < (rows[i + 1]?.month ?? addMonths(r.month, 1)));
	for (const deal of deals) {
		const stage = stages.get(deal.stageId);
		if (!stage) continue;
		if (stage.kind === "won") {
			const row = rows[index(deal.closedAt ?? 0)];
			if (row) row.won += deal.value;
		} else if (stage.kind === "open") {
			const row = rows[index(Math.max(deal.closeDate, startOfMonth(now)))];
			if (!row) continue;
			if (stage.probability >= 70) row.commit += deal.value;
			else if (stage.probability >= 50) row.bestCase += deal.value;
			else row.pipeline += deal.value;
		}
	}
	return rows;
}

export interface ValueRow {
	key: string;
	label: string;
	value: number;
	count: number;
}

export function revenueByProduct(wonDeals: Deal[], products: Product[]): ValueRow[] {
	const map = new Map<string, ValueRow>();
	for (const deal of wonDeals) {
		for (const li of deal.items) {
			const product = products.find((p) => p.id === li.productId);
			const row = map.get(li.productId) ?? { key: li.productId, label: product?.name ?? "Removed product", value: 0, count: 0 };
			row.value += lineNet(li.quantity, li.unitPrice, li.discount);
			row.count += 1;
			map.set(li.productId, row);
		}
	}
	return [...map.values()].sort((a, b) => b.value - a.value);
}

export function revenueByIndustry(wonDeals: Deal[], companies: Company[]): ValueRow[] {
	const byId = new Map(companies.map((c) => [c.id, c]));
	const map = new Map<string, ValueRow>();
	for (const deal of wonDeals) {
		const industry = byId.get(deal.companyId)?.industry ?? "Other";
		const row = map.get(industry) ?? { key: industry, label: industry, value: 0, count: 0 };
		row.value += deal.value;
		row.count += 1;
		map.set(industry, row);
	}
	return [...map.values()].sort((a, b) => b.value - a.value);
}

export type ActivityCounts = Record<ActivityType, number> & { user: User; total: number };

export function activitiesPerRep(activities: Activity[], users: User[], from: number, to = Date.now()): ActivityCounts[] {
	return users
		.filter((u) => u.role === "rep")
		.map((user) => {
			const row: ActivityCounts = { user, total: 0, call: 0, meeting: 0, email: 0, note: 0, task: 0 };
			for (const a of activities) {
				if (a.ownerId !== user.id || !a.done || a.at < from || a.at > to) continue;
				row[a.type] += 1;
				row.total += 1;
			}
			return row;
		})
		.sort((a, b) => b.total - a.total);
}

/** Net line amount after discount, before PPN. */
export function lineNet(quantity: number, unitPrice: number, discount: number): number {
	return Math.round(quantity * unitPrice * (1 - discount / 100));
}

export const PPN_RATE = 0.11;

export interface DealTotals {
	gross: number;
	discount: number;
	net: number;
	ppn: number;
	total: number;
}

export function dealTotals(items: Deal["items"]): DealTotals {
	const gross = items.reduce((s, li) => s + li.quantity * li.unitPrice, 0);
	const net = items.reduce((s, li) => s + lineNet(li.quantity, li.unitPrice, li.discount), 0);
	const ppn = Math.round(net * PPN_RATE);
	return { gross: Math.round(gross), discount: Math.round(gross - net), net, ppn, total: net + ppn };
}
