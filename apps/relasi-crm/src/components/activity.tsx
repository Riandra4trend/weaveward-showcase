import clsx from "clsx";
import { ListChecks, Mail, PhoneCall, StickyNote, Users } from "lucide-react";
import type { ActivityType } from "../db/types";

export const ACTIVITY_ICONS: Record<ActivityType, typeof PhoneCall> = {
	call: PhoneCall,
	meeting: Users,
	email: Mail,
	note: StickyNote,
	task: ListChecks,
};

export const ACTIVITY_TONES: Record<ActivityType, string> = {
	call: "bg-sky-50 text-sky-700 ring-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-500/30",
	meeting: "bg-violet-50 text-violet-700 ring-violet-200 dark:bg-violet-500/15 dark:text-violet-300 dark:ring-violet-500/30",
	email: "bg-brand-50 text-brand-700 ring-brand-200 dark:bg-brand-500/15 dark:text-brand-300 dark:ring-brand-500/30",
	note: "bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30",
	task: "bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30",
};

/** Hex per activity type for charts and calendar chips. */
export const ACTIVITY_HEX: Record<ActivityType, string> = {
	call: "#0ea5e9",
	meeting: "#8b5cf6",
	email: "#6366f1",
	note: "#f59e0b",
	task: "#10b981",
};

export function ActivityIcon({ type, size = "md", className }: { type: ActivityType; size?: "sm" | "md"; className?: string }) {
	const Icon = ACTIVITY_ICONS[type];
	return (
		<span className={clsx("grid shrink-0 place-items-center rounded-full ring-1 ring-inset", size === "md" ? "size-8" : "size-6", ACTIVITY_TONES[type], className)} aria-hidden>
			<Icon className={size === "md" ? "size-4" : "size-3.5"} />
		</span>
	);
}
