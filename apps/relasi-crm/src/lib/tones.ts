import type { StageTone } from "../db/types";

export interface ToneClasses {
	/** Solid dot or bar fill. */
	dot: string;
	/** Soft badge: background plus readable text. */
	soft: string;
	/** Accent text only. */
	text: string;
	/** Top border accent for Kanban columns. */
	border: string;
	/** Hex used by charts (light theme). */
	hex: string;
	/** Hex used by charts (dark theme). */
	hexDark: string;
}

export const STAGE_TONES: Record<StageTone, ToneClasses> = {
	slate: {
		dot: "bg-slate-400",
		soft: "bg-slate-100 text-slate-700 dark:bg-slate-500/20 dark:text-slate-200",
		text: "text-slate-600 dark:text-slate-300",
		border: "border-t-slate-400",
		hex: "#94a3b8",
		hexDark: "#94a3b8",
	},
	sky: {
		dot: "bg-sky-500",
		soft: "bg-sky-50 text-sky-800 dark:bg-sky-500/15 dark:text-sky-200",
		text: "text-sky-700 dark:text-sky-300",
		border: "border-t-sky-500",
		hex: "#0ea5e9",
		hexDark: "#38bdf8",
	},
	violet: {
		dot: "bg-violet-500",
		soft: "bg-violet-50 text-violet-800 dark:bg-violet-500/15 dark:text-violet-200",
		text: "text-violet-700 dark:text-violet-300",
		border: "border-t-violet-500",
		hex: "#8b5cf6",
		hexDark: "#a78bfa",
	},
	amber: {
		dot: "bg-amber-500",
		soft: "bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-200",
		text: "text-amber-700 dark:text-amber-300",
		border: "border-t-amber-500",
		hex: "#f59e0b",
		hexDark: "#fbbf24",
	},
	orange: {
		dot: "bg-orange-500",
		soft: "bg-orange-50 text-orange-800 dark:bg-orange-500/15 dark:text-orange-200",
		text: "text-orange-700 dark:text-orange-300",
		border: "border-t-orange-500",
		hex: "#f97316",
		hexDark: "#fb923c",
	},
	emerald: {
		dot: "bg-emerald-500",
		soft: "bg-emerald-50 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-200",
		text: "text-emerald-700 dark:text-emerald-300",
		border: "border-t-emerald-500",
		hex: "#10b981",
		hexDark: "#34d399",
	},
	rose: {
		dot: "bg-rose-500",
		soft: "bg-rose-50 text-rose-800 dark:bg-rose-500/15 dark:text-rose-200",
		text: "text-rose-700 dark:text-rose-300",
		border: "border-t-rose-500",
		hex: "#f43f5e",
		hexDark: "#fb7185",
	},
};

export const STAGE_TONE_KEYS = Object.keys(STAGE_TONES) as StageTone[];

/** Initials avatar colours, indexed by User.tone or a hash of the name. */
export const AVATAR_TONES = [
	"bg-indigo-100 text-indigo-800 dark:bg-indigo-500/25 dark:text-indigo-100",
	"bg-sky-100 text-sky-800 dark:bg-sky-500/25 dark:text-sky-100",
	"bg-emerald-100 text-emerald-800 dark:bg-emerald-500/25 dark:text-emerald-100",
	"bg-amber-100 text-amber-900 dark:bg-amber-500/25 dark:text-amber-100",
	"bg-rose-100 text-rose-800 dark:bg-rose-500/25 dark:text-rose-100",
	"bg-violet-100 text-violet-800 dark:bg-violet-500/25 dark:text-violet-100",
	"bg-teal-100 text-teal-800 dark:bg-teal-500/25 dark:text-teal-100",
	"bg-orange-100 text-orange-900 dark:bg-orange-500/25 dark:text-orange-100",
	"bg-fuchsia-100 text-fuchsia-800 dark:bg-fuchsia-500/25 dark:text-fuchsia-100",
	"bg-lime-100 text-lime-900 dark:bg-lime-500/25 dark:text-lime-100",
] as const;

export function toneForText(text: string): number {
	let hash = 0;
	for (let i = 0; i < text.length; i += 1) hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
	return hash % AVATAR_TONES.length;
}

/** Chart palette for series that are not stages (activity types, products, industries). */
export const CHART_SERIES = {
	light: ["#4f46e5", "#0ea5e9", "#10b981", "#f59e0b", "#f43f5e", "#8b5cf6", "#14b8a6", "#64748b"],
	dark: ["#818cf8", "#38bdf8", "#34d399", "#fbbf24", "#fb7185", "#a78bfa", "#2dd4bf", "#94a3b8"],
};
