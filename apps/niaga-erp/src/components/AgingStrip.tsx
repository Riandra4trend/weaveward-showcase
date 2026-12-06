import clsx from "clsx";
import { Link } from "react-router";
import { AGING_BUCKETS } from "../lib/domain";
import { num, pct, rpShort } from "../lib/format";
import type { AgingRow } from "../lib/metrics";

/** Five AR aging buckets as a proportional bar plus figures; links to the aging report. */
export function AgingStrip({ row, title = "Receivables aging", className, linkTo = "/reports/aging" }: { row: AgingRow; title?: string; className?: string; linkTo?: string }) {
	return (
		<section className={clsx("rounded-xl bg-white p-4 shadow-card ring-1 ring-ink-200/70 md:p-5", className)}>
			<div className="flex flex-wrap items-baseline justify-between gap-2">
				<h2 className="font-semibold text-ink-900">{title}</h2>
				<p className="num text-sm text-ink-600">
					<span className="font-semibold text-ink-900">{rpShort(row.total)}</span> open across {num(row.count)} invoices ·{" "}
					<Link to={linkTo} className="font-medium text-primary-700 hover:underline">
						Aging report
					</Link>
				</p>
			</div>
			<div className="mt-3 flex h-3 overflow-hidden rounded-full bg-ink-100" role="img" aria-label={AGING_BUCKETS.map((b) => `${b.label} ${rpShort(row[b.key])}`).join(", ")}>
				{AGING_BUCKETS.map((bucket) => (
					<div key={bucket.key} style={{ width: `${row.total ? (row[bucket.key] / row.total) * 100 : 0}%`, background: bucket.color }} className="h-full" />
				))}
			</div>
			<dl className="num mt-3 grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3 lg:grid-cols-5">
				{AGING_BUCKETS.map((bucket) => (
					<div key={bucket.key}>
						<dt className="flex items-center gap-1.5 text-sm text-ink-600">
							<span className="size-2.5 rounded-sm" style={{ background: bucket.color }} aria-hidden />
							{bucket.short}
						</dt>
						<dd className="font-semibold text-ink-900">
							{rpShort(row[bucket.key])} <span className="text-sm font-normal text-ink-600">{row.total ? pct(row[bucket.key] / row.total, 0) : "0%"}</span>
						</dd>
					</div>
				))}
			</dl>
		</section>
	);
}
