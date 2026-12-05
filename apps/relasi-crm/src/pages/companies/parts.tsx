import clsx from "clsx";
import { useLiveQuery } from "dexie-react-hooks";
import { useMemo } from "react";
import { db } from "../../db/db";
import { useAllDeals, useStageMap } from "../../db/hooks";
import { toneForText } from "../../lib/tones";

/* Monogram: initials of the trading name (legal prefixes dropped) on a tinted square. */

const LEGAL_PREFIX = /^(PT|CV|RS|Yayasan|UD|Koperasi)\.?\s+/i;

const MONOGRAM_TONES = [
	"bg-indigo-50 text-indigo-700 ring-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-200 dark:ring-indigo-500/30",
	"bg-sky-50 text-sky-700 ring-sky-200 dark:bg-sky-500/15 dark:text-sky-200 dark:ring-sky-500/30",
	"bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-200 dark:ring-emerald-500/30",
	"bg-amber-50 text-amber-800 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-200 dark:ring-amber-500/30",
	"bg-rose-50 text-rose-700 ring-rose-200 dark:bg-rose-500/15 dark:text-rose-200 dark:ring-rose-500/30",
	"bg-violet-50 text-violet-700 ring-violet-200 dark:bg-violet-500/15 dark:text-violet-200 dark:ring-violet-500/30",
	"bg-teal-50 text-teal-700 ring-teal-200 dark:bg-teal-500/15 dark:text-teal-200 dark:ring-teal-500/30",
	"bg-orange-50 text-orange-800 ring-orange-200 dark:bg-orange-500/15 dark:text-orange-200 dark:ring-orange-500/30",
	"bg-fuchsia-50 text-fuchsia-700 ring-fuchsia-200 dark:bg-fuchsia-500/15 dark:text-fuchsia-200 dark:ring-fuchsia-500/30",
	"bg-slate-100 text-slate-700 ring-slate-200 dark:bg-slate-500/20 dark:text-slate-200 dark:ring-slate-500/30",
] as const;

const MONOGRAM_SIZES = {
	sm: "size-8 rounded-md text-2xs",
	xs: "size-6 rounded text-[10px]",
	md: "size-9 rounded-lg text-xs",
	lg: "size-12 rounded-xl text-sm",
	xl: "size-16 rounded-2xl text-lg",
};

export function CompanyMonogram({ name, size = "md", className }: { name: string; size?: keyof typeof MONOGRAM_SIZES; className?: string }) {
	const core = name.replace(LEGAL_PREFIX, "").trim() || name;
	const words = core.split(/\s+/);
	const letters = ((words[0]?.[0] ?? "") + (words[1]?.[0] ?? "")).toUpperCase();
	return (
		<span
			aria-hidden
			className={clsx(
				"inline-grid shrink-0 select-none place-items-center font-semibold tracking-tight ring-1 ring-inset",
				MONOGRAM_TONES[toneForText(core) % MONOGRAM_TONES.length],
				MONOGRAM_SIZES[size],
				className,
			)}
		>
			{letters}
		</span>
	);
}

/* Size bands */

export type SizeBand = "smb" | "mid" | "enterprise";

export const SIZE_BANDS: { value: SizeBand; label: string; hint: string }[] = [
	{ value: "smb", label: "SMB", hint: "under 200 employees" },
	{ value: "mid", label: "Mid-market", hint: "200 to 999 employees" },
	{ value: "enterprise", label: "Enterprise", hint: "1,000+ employees" },
];

export function sizeBandOf(employees: number): SizeBand {
	return employees >= 1000 ? "enterprise" : employees >= 200 ? "mid" : "smb";
}

/* Account roll-ups from every deal (company figures are the same for every role). */

export interface CompanyStats {
	openCount: number;
	openValue: number;
	weightedValue: number;
	wonCount: number;
	wonValue: number;
	lostCount: number;
	dealCount: number;
}

export function emptyStats(): CompanyStats {
	return { openCount: 0, openValue: 0, weightedValue: 0, wonCount: 0, wonValue: 0, lostCount: 0, dealCount: 0 };
}

export function useCompanyStats(): Map<string, CompanyStats> | undefined {
	const deals = useAllDeals();
	const stages = useStageMap();
	return useMemo(() => {
		if (!deals || !stages) return undefined;
		const map = new Map<string, CompanyStats>();
		for (const deal of deals) {
			const stage = stages.get(deal.stageId);
			const stats = map.get(deal.companyId) ?? emptyStats();
			stats.dealCount += 1;
			if (stage?.kind === "open") {
				stats.openCount += 1;
				stats.openValue += deal.value;
				stats.weightedValue += (deal.value * stage.probability) / 100;
			} else if (stage?.kind === "won") {
				stats.wonCount += 1;
				stats.wonValue += deal.value;
			} else if (stage?.kind === "lost") stats.lostCount += 1;
			map.set(deal.companyId, stats);
		}
		return map;
	}, [deals, stages]);
}

/** Most recent completed activity per company. */
export function useLastActivityByCompany(): Map<string, number> | undefined {
	return useLiveQuery(async () => {
		const map = new Map<string, number>();
		await db.activities.each((activity) => {
			if (!activity.done || !activity.companyId) return;
			if (activity.at > (map.get(activity.companyId) ?? 0)) map.set(activity.companyId, activity.at);
		});
		return map;
	}, []);
}
