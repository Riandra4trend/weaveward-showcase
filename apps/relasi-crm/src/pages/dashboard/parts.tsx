import clsx from "clsx";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { useCallback, useSyncExternalStore, type ReactNode } from "react";
import { Skeleton } from "../../ui/display";

/**
 * Change versus a comparison period. Direction is shown with an arrow and a sign,
 * so colour is never the only signal. `goodWhen="down"` flips the colours (sales cycle).
 */
export function Delta({ value, text, goodWhen = "up", suffix }: { value: number; text: string; goodWhen?: "up" | "down"; suffix?: ReactNode }) {
	const flat = Math.abs(value) < 1e-9;
	const up = value > 0;
	const good = flat ? null : goodWhen === "up" ? up : !up;
	const Icon = flat ? Minus : up ? ArrowUpRight : ArrowDownRight;
	return (
		<span className="inline-flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
			<span
				className={clsx(
					"inline-flex items-center gap-0.5 rounded-full px-1.5 py-px text-2xs font-semibold tabular-nums",
					good === null ? "bg-sunken text-muted" : good ? "bg-success-soft text-success" : "bg-danger-soft text-danger",
				)}
			>
				<Icon className="size-3" aria-hidden />
				{text}
			</span>
			{suffix ? <span className="text-subtle">{suffix}</span> : null}
		</span>
	);
}

/** Wrapper that gives a chart an accessible name; the SVG inside is decorative for assistive tech. */
export function ChartFigure({ label, height, children, className }: { label: string; height: number; children: ReactNode; className?: string }) {
	return (
		<div role="img" aria-label={label} className={clsx("w-full min-w-0", className)} style={{ height }}>
			{children}
		</div>
	);
}

/** Visually hidden data table that mirrors a chart for screen readers. */
export function SrTable({ caption, header, rows }: { caption: string; header: string[]; rows: ReactNode[][] }) {
	return (
		<table className="sr-only">
			<caption>{caption}</caption>
			<thead>
				<tr>
					{header.map((h) => (
						<th key={h} scope="col">
							{h}
						</th>
					))}
				</tr>
			</thead>
			<tbody>
				{rows.map((row, i) => (
					<tr key={i}>
						{row.map((cell, j) => (j === 0 ? <th key={j} scope="row">{cell}</th> : <td key={j}>{cell}</td>))}
					</tr>
				))}
			</tbody>
		</table>
	);
}

export function CardSkeleton({ className, lines = 4 }: { className?: string; lines?: number }) {
	return (
		<div className={clsx("rounded-xl border border-line bg-surface p-4 shadow-card md:p-5", className)} aria-hidden>
			<Skeleton className="h-4 w-36" />
			<Skeleton className="mt-2 h-3 w-52 max-w-full" />
			<div className="mt-5 space-y-3">
				{Array.from({ length: lines }, (_, i) => (
					<Skeleton key={i} className="h-8 rounded-lg" />
				))}
			</div>
		</div>
	);
}

/** Percentage-point difference, e.g. +4 pts. */
export function pointsText(diff: number): string {
	const pts = Math.round(diff * 100);
	return `${pts > 0 ? "+" : ""}${pts} pts`;
}

/** Relative change, e.g. +12%. */
export function relativeText(current: number, previous: number): { value: number; text: string } {
	if (!previous) return { value: 0, text: "n/a" };
	const change = (current - previous) / previous;
	const pct = Math.round(change * 100);
	return { value: pct, text: `${pct > 0 ? "+" : ""}${pct}%` };
}

/** Live media query match, used to thin out chart ticks on narrow screens. */
export function useMediaQuery(query: string): boolean {
	const subscribe = useCallback(
		(notify: () => void) => {
			const list = window.matchMedia(query);
			list.addEventListener("change", notify);
			return () => list.removeEventListener("change", notify);
		},
		[query],
	);
	return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
}
