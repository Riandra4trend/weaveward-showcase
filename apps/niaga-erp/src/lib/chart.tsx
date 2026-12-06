import type { ReactNode } from "react";
import { rp } from "./format";

/** Shared recharts styling so every chart uses the same axis, grid and tooltip language. */
export const AXIS = { stroke: "#B7BFCC", tick: { fill: "#5F6B7E", fontSize: 12 }, tickLine: false, axisLine: false } as const;
export const GRID = { stroke: "#ECEFF4", vertical: false } as const;

export const SERIES = {
	primary: "#1E3A8A",
	primarySoft: "#BCCDF6",
	teal: "#0F766E",
	tealSoft: "#A6E3D8",
	amber: "#D9861A",
	red: "#C8302B",
	grey: "#B7BFCC",
};

export function ChartTooltip({ active, payload, label, format = rp, labelFormat }: { active?: boolean; payload?: { name?: string; value?: number | string; color?: string; dataKey?: string | number }[]; label?: ReactNode; format?: (value: number) => string; labelFormat?: (label: ReactNode) => ReactNode }) {
	if (!active || !payload?.length) return null;
	return (
		<div className="num rounded-lg bg-ink-900 px-3 py-2 text-sm text-white shadow-overlay">
			{label !== undefined && <p className="mb-1 font-medium">{labelFormat ? labelFormat(label) : label}</p>}
			{payload.map((entry) => (
				<p key={String(entry.dataKey ?? entry.name)} className="flex items-center gap-2">
					<span className="size-2 rounded-full" style={{ background: entry.color }} aria-hidden />
					<span className="text-ink-200">{entry.name}</span>
					<span className="ml-auto pl-3 font-medium">{typeof entry.value === "number" ? format(entry.value) : entry.value}</span>
				</p>
			))}
		</div>
	);
}
