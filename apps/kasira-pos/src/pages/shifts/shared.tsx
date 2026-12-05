import { useLiveQuery } from "dexie-react-hooks";
import { type ShiftSummary, summariseShift } from "../../db/actions";
import { db, type Shift } from "../../db/schema";
import { rp } from "../../lib/format";
import { Badge } from "../../ui/primitives";

export interface Denomination {
	key: string;
	value: number;
	kind: "note" | "coin";
}

export const DENOMINATIONS: Denomination[] = [
	{ key: "note-100000", value: 100_000, kind: "note" },
	{ key: "note-50000", value: 50_000, kind: "note" },
	{ key: "note-20000", value: 20_000, kind: "note" },
	{ key: "note-10000", value: 10_000, kind: "note" },
	{ key: "note-5000", value: 5_000, kind: "note" },
	{ key: "note-2000", value: 2_000, kind: "note" },
	{ key: "note-1000", value: 1_000, kind: "note" },
	{ key: "coin-1000", value: 1_000, kind: "coin" },
	{ key: "coin-500", value: 500, kind: "coin" },
	{ key: "coin-200", value: 200, kind: "coin" },
	{ key: "coin-100", value: 100, kind: "coin" },
];

export function countedTotal(counts: Record<string, number>): number {
	return DENOMINATIONS.reduce((sum, item) => sum + item.value * (counts[item.key] ?? 0), 0);
}

export type VarianceTone = "brand" | "danger" | "warn";

export function varianceInfo(variance: number): { tone: VarianceTone; label: string; text: string } {
	if (variance === 0) return { tone: "brand", label: "Balanced", text: "The drawer matches the expected cash" };
	if (variance < 0) return { tone: "danger", label: `Short ${rp(-variance)}`, text: "Less cash than expected" };
	return { tone: "warn", label: `Over ${rp(variance)}`, text: "More cash than expected" };
}

export function VarianceBadge({ shift }: { shift: Shift }) {
	if (shift.status === "open") {
		return (
			<Badge tone="info" dot>
				Open
			</Badge>
		);
	}
	const variance = (shift.countedCash ?? 0) - (shift.expectedCash ?? 0);
	const info = varianceInfo(variance);
	return (
		<Badge tone={info.tone} dot>
			{info.label}
		</Badge>
	);
}

export function duration(from: number, to: number): string {
	const minutes = Math.max(0, Math.round((to - from) / 60_000));
	const hours = Math.floor(minutes / 60);
	const rest = minutes % 60;
	if (!hours) return `${rest} min`;
	return rest ? `${hours} h ${rest} min` : `${hours} h`;
}

/**
 * Live summary of one shift. Uses the same order window as closeShift: every order from the
 * moment the shift opened (until it closed), so refunds rung up during the shift are included.
 */
export function useShiftSummary(shift: Shift | null | undefined): ShiftSummary | undefined {
	return useLiveQuery(async () => {
		if (!shift) return undefined;
		const range = shift.closedAt ? db.orders.where("at").between(shift.openedAt, shift.closedAt, true, true) : db.orders.where("at").aboveOrEqual(shift.openedAt);
		return summariseShift(shift, await range.toArray());
	}, [shift]);
}
