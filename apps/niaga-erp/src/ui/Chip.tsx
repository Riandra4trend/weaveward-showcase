import clsx from "clsx";
import type { ReactNode } from "react";
import type { StatusInfo, Tone } from "../lib/status";

const TONE: Record<Tone, { chip: string; dot: string }> = {
	neutral: { chip: "bg-ink-100 text-ink-700", dot: "bg-ink-400" },
	info: { chip: "bg-primary-50 text-primary-800 ring-1 ring-inset ring-primary-100", dot: "bg-primary-600" },
	progress: { chip: "bg-primary-100 text-primary-900", dot: "bg-primary-700" },
	ok: { chip: "bg-ok-50 text-ok-800 ring-1 ring-inset ring-ok-100", dot: "bg-ok-600" },
	done: { chip: "bg-ok-100 text-ok-800", dot: "bg-ok-700" },
	hold: { chip: "bg-hold-50 text-hold-800 ring-1 ring-inset ring-hold-200", dot: "bg-hold-500" },
	bad: { chip: "bg-bad-50 text-bad-700 ring-1 ring-inset ring-bad-100", dot: "bg-bad-600" },
};

export function toneDot(tone: Tone): string {
	return TONE[tone].dot;
}

export function Chip({ tone = "neutral", children, className, dot = true }: { tone?: Tone; children: ReactNode; className?: string; dot?: boolean }) {
	return (
		<span className={clsx("inline-flex h-6 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs font-medium", TONE[tone].chip, className)}>
			{dot && <span className={clsx("size-1.5 rounded-full", TONE[tone].dot)} aria-hidden />}
			{children}
		</span>
	);
}

export function StatusChip({ status, className }: { status: StatusInfo; className?: string }) {
	return (
		<Chip tone={status.tone} className={className}>
			{status.label}
		</Chip>
	);
}
