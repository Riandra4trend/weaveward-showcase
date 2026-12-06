import clsx from "clsx";
import { pct, rp } from "../lib/format";

/** Stacked exposure bar: receivables, open orders and the order being checked, against the credit limit. */
export function CreditBar({ receivables, openOrders, orderTotal, limit, className }: { receivables: number; openOrders: number; orderTotal: number; limit: number; className?: string }) {
	const exposure = receivables + openOrders + orderTotal;
	const scale = Math.max(limit, exposure) || 1;
	const over = exposure - limit;
	const parts = [
		{ key: "ar", label: "Receivables", value: receivables, color: "bg-primary-800" },
		{ key: "open", label: "Open orders", value: openOrders, color: "bg-primary-400" },
		{ key: "order", label: "This order", value: orderTotal, color: over > 0 ? "bg-hold-500" : "bg-ok-600" },
	];
	return (
		<div className={className}>
			<div className="relative pt-6">
				<div className="flex h-4 w-full overflow-hidden rounded-full bg-ink-100" role="img" aria-label={`Exposure ${rp(exposure)} against a limit of ${rp(limit)}`}>
					{parts.map((part) => (
						<div key={part.key} className={clsx("h-full transition-[width] duration-500 ease-out first:rounded-l-full", part.color)} style={{ width: `${(part.value / scale) * 100}%` }} />
					))}
				</div>
				<div className="absolute bottom-0 top-0 flex flex-col items-center" style={{ left: `${(limit / scale) * 100}%` }} aria-hidden>
					<span className="-translate-x-1/2 whitespace-nowrap text-xs font-semibold text-ink-800" style={{ transform: limit / scale > 0.8 ? "translateX(-100%)" : "translateX(-50%)" }}>
						Limit
					</span>
					<span className="mt-0.5 h-6 w-0.5 -translate-x-1/2 rounded bg-ink-900" />
				</div>
			</div>
			<dl className="num mt-4 grid grid-cols-2 gap-x-4 gap-y-3 md:grid-cols-4">
				{parts.map((part) => (
					<div key={part.key}>
						<dt className="flex items-center gap-1.5 text-sm text-ink-600">
							<span className={clsx("size-2.5 rounded-sm", part.color)} aria-hidden />
							{part.label}
						</dt>
						<dd className="font-semibold text-ink-900">{rp(part.value)}</dd>
					</div>
				))}
				<div>
					<dt className="text-sm text-ink-600">Credit limit</dt>
					<dd className="font-semibold text-ink-900">{rp(limit)}</dd>
				</div>
			</dl>
			<p className={clsx("mt-3 rounded-lg px-3 py-2 text-sm font-medium", over > 0 ? "bg-hold-100 text-hold-800" : "bg-ok-50 text-ok-800")}>
				{over > 0
					? `Exposure of ${rp(exposure)} is ${pct(exposure / (limit || 1), 0)} of the limit, ${rp(over)} over.`
					: `Exposure of ${rp(exposure)} uses ${pct(exposure / (limit || 1), 0)} of the limit, ${rp(-over)} headroom.`}
			</p>
		</div>
	);
}
