import { clsx } from "clsx";
import { Printer } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { ShiftSummary } from "../../db/actions";
import { useCatalog } from "../../db/hooks";
import { PAYMENT_LABEL, type PaymentMethod, type Shift } from "../../db/schema";
import { fmtDateTime, fmtLong, fmtTime, num, pct, rp, rpSigned } from "../../lib/format";
import { Dialog } from "../../ui/overlay";
import { Button, Skeleton } from "../../ui/primitives";
import { DENOMINATIONS, duration, useShiftSummary, varianceInfo } from "./shared";

const METHODS: PaymentMethod[] = ["cash", "qris", "card", "ewallet"];

const VARIANCE_BOX = {
	brand: "border-brand-tint bg-brand-soft text-brand-deep",
	danger: "border-red-200 bg-danger-soft text-danger",
	warn: "border-amber-200 bg-warn-soft text-[#92400e]",
} as const;

function Row({ label, value, strong, muted }: { label: string; value: string; strong?: boolean; muted?: boolean }) {
	return (
		<div className={clsx("flex justify-between gap-3 py-0.5", strong && "font-bold text-ink", muted && "text-ink-3")}>
			<span className="min-w-0">{label}</span>
			<span className="money shrink-0">{value}</span>
		</div>
	);
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
	return (
		<div className="border-t border-dashed border-line-strong pt-3">
			<p className="mb-1.5 text-[11px] font-bold tracking-[0.08em] text-ink-3 uppercase">{title}</p>
			<div className="text-[13px] text-ink-2">{children}</div>
		</div>
	);
}

/** The end-of-shift slip: a paper card on screen and an 80 mm print through PrintShiftReport. */
export function ShiftReport({ shift, summary, className }: { shift: Shift; summary: ShiftSummary; className?: string }) {
	const catalog = useCatalog();
	const outlet = catalog.outletMap.get(shift.outletId);
	const opener = catalog.staffMap.get(shift.staffId)?.name ?? "Unknown";
	const closer = shift.closedBy ? (catalog.staffMap.get(shift.closedBy)?.name ?? "Unknown") : undefined;
	const expected = shift.expectedCash ?? summary.expected;
	const counted = shift.countedCash;
	const variance = counted === undefined ? undefined : counted - expected;
	const info = variance === undefined ? undefined : varianceInfo(variance);
	const paidTotal = METHODS.reduce((sum, method) => sum + summary.byMethod[method], 0);
	const counts = shift.denominations ?? {};
	const countedRows = DENOMINATIONS.filter((item) => (counts[item.key] ?? 0) > 0);

	return (
		<article className={clsx("receipt mx-auto w-full max-w-[26rem] rounded-card border border-line bg-white px-5 py-5 text-ink shadow-card", className)} aria-label={`Shift report ${shift.no}`}>
			<header className="text-center">
				<p className="text-[11px] font-bold tracking-[0.12em] text-brand-strong uppercase">Shift report</p>
				<p className="mt-1 text-base font-bold">{outlet?.name ?? "Lumbung Roti & Kopi"}</p>
				{outlet && <p className="text-xs text-ink-3">{outlet.address}</p>}
				<p className="money mt-2 text-sm font-semibold">{shift.no}</p>
				<p className="text-xs text-ink-3">{fmtLong(shift.openedAt)}</p>
			</header>

			<div className="mt-4 space-y-3">
				<Section title="Times and staff">
					<Row label="Opened" value={fmtDateTime(shift.openedAt)} />
					<Row label="Closed" value={shift.closedAt ? fmtDateTime(shift.closedAt) : "Still open"} />
					<Row label="Duration" value={duration(shift.openedAt, shift.closedAt ?? Date.now())} />
					<Row label="Opened by" value={opener} />
					{closer && <Row label="Closed by" value={closer} />}
				</Section>

				<Section title="Sales">
					<Row label="Orders" value={num(summary.orderCount)} />
					<Row label="Sales collected" value={rp(summary.sales)} strong />
					<Row label="Discounts given" value={rp(summary.discounts)} muted />
					<Row label="Service charge" value={rp(summary.service)} muted />
					<Row label="PPN collected" value={rp(summary.tax)} muted />
					<Row label="Refunds" value={rp(summary.refunds)} muted />
				</Section>

				<Section title="Totals by method">
					{METHODS.map((method) => (
						<Row
							key={method}
							label={`${PAYMENT_LABEL[method]}${paidTotal ? ` (${pct(summary.byMethod[method] / paidTotal, 0)})` : ""}`}
							value={rp(summary.byMethod[method])}
						/>
					))}
					<Row label="Total" value={rp(paidTotal)} strong />
				</Section>

				<Section title="Cash reconciliation">
					<Row label="Opening float" value={rp(shift.float)} />
					<Row label="Cash sales" value={rp(summary.cashSales)} />
					<Row label="Cash refunds" value={rpSigned(-summary.cashRefunds)} />
					<Row label="Cash in" value={rp(summary.cashIn)} />
					<Row label="Cash out" value={rpSigned(-summary.cashOut)} />
					<Row label="Expected in drawer" value={rp(expected)} strong />
					<Row label="Counted" value={counted === undefined ? "Not counted yet" : rp(counted)} strong />
				</Section>

				{info && variance !== undefined && (
					<div className={clsx("rounded-control border px-3 py-2.5 text-center", VARIANCE_BOX[info.tone])}>
						<p className="text-[11px] font-bold tracking-[0.08em] uppercase">Variance</p>
						<p className="money text-xl font-bold">{variance === 0 ? rp(0) : rpSigned(variance)}</p>
						<p className="text-xs font-medium">{info.text}</p>
					</div>
				)}

				{shift.cash.length > 0 && (
					<Section title="Cash in and out">
						{shift.cash.map((entry) => (
							<Row key={entry.id} label={`${fmtTime(entry.at)} ${entry.reason}`} value={entry.kind === "in" ? `+${rp(entry.amount)}` : rpSigned(-entry.amount)} />
						))}
					</Section>
				)}

				{countedRows.length > 0 && (
					<Section title="Drawer count">
						{countedRows.map((item) => (
							<Row
								key={item.key}
								label={`${rp(item.value)} ${item.kind === "note" ? "note" : "coin"} x ${counts[item.key]}`}
								value={rp(item.value * (counts[item.key] ?? 0))}
							/>
						))}
					</Section>
				)}

				{shift.closeNote && (
					<Section title="Note">
						<p>{shift.closeNote}</p>
					</Section>
				)}
			</div>
			<p className="mt-4 border-t border-dashed border-line-strong pt-3 text-center text-[11px] text-ink-3">Printed from Kasira POS demo. No real cash was counted.</p>
		</article>
	);
}

function PrintShiftReport({ shift, summary }: { shift: Shift; summary: ShiftSummary }) {
	return createPortal(
		<div className="print-only">
			<ShiftReport shift={shift} summary={summary} className="w-[72mm] max-w-none rounded-none border-0 px-0 py-0 shadow-none" />
		</div>,
		document.body,
	);
}

/** Dialog that shows a shift report and prints it on the 80 mm receipt printer. */
export function ShiftReportDialog({ shift, onClose, title }: { shift: Shift | null; onClose: () => void; title?: string }) {
	const summary = useShiftSummary(shift);
	const [printing, setPrinting] = useState(false);

	useEffect(() => {
		if (!printing) return;
		const done = () => setPrinting(false);
		window.addEventListener("afterprint", done);
		const frame = requestAnimationFrame(() => window.print());
		return () => {
			cancelAnimationFrame(frame);
			window.removeEventListener("afterprint", done);
		};
	}, [printing]);

	return (
		<Dialog
			open={Boolean(shift)}
			onClose={onClose}
			title={title ?? (shift ? `Shift ${shift.no}` : "Shift report")}
			description={shift?.status === "open" ? "Live figures for a shift that is still open" : "Closed shift summary, ready to print and file with the drawer bag"}
			variant="responsive-right"
			width="32rem"
			bodyClassName="bg-canvas px-4 py-5 md:px-5"
			footer={
				<div className="flex justify-end gap-2">
					<Button onClick={onClose}>Close</Button>
					<Button variant="primary" icon={Printer} disabled={!summary} onClick={() => setPrinting(true)}>
						Print report
					</Button>
				</div>
			}
		>
			{shift && summary ? (
				<ShiftReport shift={shift} summary={summary} />
			) : (
				<div className="mx-auto max-w-[26rem] space-y-3 rounded-card border border-line bg-white p-5">
					<Skeleton className="mx-auto h-4 w-24" />
					<Skeleton className="mx-auto h-5 w-48" />
					{Array.from({ length: 10 }, (_, index) => (
						<Skeleton key={index} className="h-4 w-full" />
					))}
				</div>
			)}
			{printing && shift && summary && <PrintShiftReport shift={shift} summary={summary} />}
		</Dialog>
	);
}
