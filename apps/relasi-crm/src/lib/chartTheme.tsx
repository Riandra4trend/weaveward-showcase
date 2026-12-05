import type { StageTone } from "../db/types";
import { useSession } from "../state/session";
import { formatRupiah, formatRupiahCompact } from "./format";
import { CHART_SERIES, STAGE_TONES } from "./tones";

export interface ChartTheme {
	dark: boolean;
	grid: string;
	axis: string;
	text: string;
	muted: string;
	brand: string;
	brandSoft: string;
	series: string[];
	stage: (tone: StageTone) => string;
	/** Props for recharts <Tooltip> so it matches the app's popovers. */
	tooltip: {
		contentStyle: React.CSSProperties;
		labelStyle: React.CSSProperties;
		itemStyle: React.CSSProperties;
		cursor: { fill: string };
	};
	/** Shared axis tick style. */
	tick: { fill: string; fontSize: number };
}

/** Concrete colours for recharts, which cannot read CSS variables reliably in SVG attributes. */
export function useChartTheme(): ChartTheme {
	const { theme } = useSession();
	const dark = theme === "dark";
	return {
		dark,
		grid: dark ? "#1f2a3c" : "#e2e8f0",
		axis: dark ? "#334155" : "#cbd5e1",
		text: dark ? "#f1f5f9" : "#0f172a",
		muted: dark ? "#94a3b8" : "#5a6a80",
		brand: dark ? "#818cf8" : "#4f46e5",
		brandSoft: dark ? "rgba(129,140,248,0.25)" : "#c7d2fe",
		series: dark ? CHART_SERIES.dark : CHART_SERIES.light,
		stage: (tone) => (dark ? STAGE_TONES[tone].hexDark : STAGE_TONES[tone].hex),
		tooltip: {
			contentStyle: {
				background: dark ? "#111827" : "#ffffff",
				border: `1px solid ${dark ? "#334155" : "#e2e8f0"}`,
				borderRadius: 8,
				boxShadow: "0 8px 24px -6px rgb(15 23 42 / 0.18)",
				fontSize: 12,
				padding: "8px 10px",
			},
			labelStyle: { color: dark ? "#f1f5f9" : "#0f172a", fontWeight: 600, marginBottom: 4 },
			itemStyle: { color: dark ? "#cbd5e1" : "#475569", padding: 0 },
			cursor: { fill: dark ? "rgba(148,163,184,0.08)" : "rgba(15,23,42,0.04)" },
		},
		tick: { fill: dark ? "#94a3b8" : "#5a6a80", fontSize: 12 },
	};
}

/** Axis tick formatter: Rp 1,2 M. */
export function axisRupiah(value: number): string {
	return formatRupiahCompact(value).replace("Rp ", "");
}

/** Tooltip formatter: full rupiah. */
export function tooltipRupiah(value: unknown): string {
	return typeof value === "number" ? formatRupiah(value) : String(value);
}
