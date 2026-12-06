import clsx from "clsx";
import { ArrowLeft, Ellipsis } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Link, useLocation } from "react-router";
import type { Line, Uom } from "../db/types";
import { lineNet, type Totals } from "../lib/calc";
import { num, rp } from "../lib/format";
import { useStore } from "../state/store";
import { Button, type ButtonVariant } from "../ui/Button";
import { Dialog } from "../ui/Dialog";
import { Card, td, th } from "../ui/kit";

export interface DetailAction {
	key: string;
	label: string;
	icon?: ReactNode;
	onClick: () => void;
	variant?: ButtonVariant;
	/** The main next step; shown full width in the phone action bar. */
	primary?: boolean;
	disabled?: boolean;
}

export function DetailHeader({
	backTo,
	backLabel,
	kind,
	number,
	status,
	meta,
	actions,
}: {
	backTo: string;
	backLabel: string;
	kind: string;
	number: string;
	status: ReactNode;
	meta: ReactNode;
	actions: DetailAction[];
}) {
	const location = useLocation();
	return (
		<>
			<div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
				<div className="min-w-0">
					<Link to={`${backTo}${location.search}`} className="mb-2 inline-flex h-10 items-center gap-1.5 text-sm font-medium text-ink-600 hover:text-ink-900 md:h-auto xl:hidden">
						<ArrowLeft className="size-4" aria-hidden />
						{backLabel}
					</Link>
					<p className="text-sm font-medium text-primary-700">{kind}</p>
					<div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-2">
						<h1 className="num text-title font-semibold text-ink-900">{number}</h1>
						{status}
					</div>
					<div className="mt-1.5 text-ink-600">{meta}</div>
				</div>
				{actions.length > 0 && (
					<div className="hidden flex-wrap items-center gap-2 md:flex md:max-w-[50%] md:justify-end">
						{actions.map((action) => (
							<Button key={action.key} variant={action.variant ?? (action.primary ? "primary" : "secondary")} icon={action.icon} onClick={action.onClick} disabled={action.disabled}>
								{action.label}
							</Button>
						))}
					</div>
				)}
			</div>
			{actions.length > 0 && <StickyActions actions={actions} />}
		</>
	);
}

/** Phone-only action bar pinned above the home indicator, with the next step as the wide button. */
function StickyActions({ actions }: { actions: DetailAction[] }) {
	const primary = actions.find((a) => a.primary) ?? actions[0];
	const rest = actions.filter((a) => a !== primary);
	const [more, setMore] = useState(false);
	if (!primary) return null;
	return (
		<div className="no-print safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-ink-200 bg-white/95 px-3 pt-3 shadow-[0_-8px_24px_-12px_rgb(15_23_42/0.25)] backdrop-blur md:hidden">
			<div className="flex gap-2 pb-3">
				{rest.length === 1 && rest[0] && (
					<Button variant={rest[0].variant === "primary" ? "secondary" : (rest[0].variant ?? "secondary")} icon={rest[0].icon} onClick={rest[0].onClick} disabled={rest[0].disabled} className="min-w-0 flex-1 px-2" size="lg">
						<span className="truncate">{rest[0].label}</span>
					</Button>
				)}
				{rest.length > 1 && (
					<Button variant="secondary" size="lg" className="px-3" icon={<Ellipsis className="size-5" aria-hidden />} onClick={() => setMore(true)} aria-label={`More actions: ${rest.map((a) => a.label).join(", ")}`}>
						More
					</Button>
				)}
				<Button variant={primary.variant ?? "primary"} icon={primary.icon} onClick={primary.onClick} disabled={primary.disabled} className="min-w-0 flex-[1.6]" size="lg">
					<span className="truncate">{primary.label}</span>
				</Button>
			</div>
			<Dialog open={more} onClose={() => setMore(false)} title="More actions" size="sm">
				<ul className="-mx-2 space-y-1">
					{rest.map((action) => (
						<li key={action.key}>
							<button
								type="button"
								disabled={action.disabled}
								onClick={() => {
									setMore(false);
									action.onClick();
								}}
								className={clsx("flex h-12 w-full items-center gap-3 rounded-lg px-3 text-left font-medium hover:bg-ink-50 active:bg-ink-100 disabled:text-ink-400", action.variant === "danger" ? "text-bad-700" : "text-ink-800")}
							>
								<span className="text-ink-500">{action.icon}</span>
								{action.label}
							</button>
						</li>
					))}
				</ul>
			</Dialog>
		</div>
	);
}

export function Section({ title, action, children, className, padded = true }: { title: string; action?: ReactNode; children: ReactNode; className?: string; padded?: boolean }) {
	return (
		<Card className={clsx("overflow-hidden", className)}>
			<div className="flex min-h-12 items-center justify-between gap-3 border-b border-ink-100 px-4 py-2 md:px-5">
				<h2 className="font-semibold text-ink-900">{title}</h2>
				{action}
			</div>
			<div className={clsx(padded && "p-4 md:p-5")}>{children}</div>
		</Card>
	);
}

export function UomLabel({ uom, caseQty }: { uom: Uom; caseQty: number }) {
	return <span className="text-ink-600">{uom === "ctn" ? `ctn (${caseQty})` : "pcs"}</span>;
}

export interface LineExtra {
	header: string;
	cell: (line: Line) => ReactNode;
}

/** Read-only line items with UoM, price, discount and net, plus optional fulfilment columns. */
export function LinesTable({ lines, extras = [] }: { lines: readonly Line[]; extras?: LineExtra[] }) {
	const { productById } = useStore();
	return (
		<>
			<div className="hidden md:block">
				<div className="overflow-x-auto">
					<table className="num w-full border-separate border-spacing-0">
						<thead>
							<tr>
								<th scope="col" className={th}>Item</th>
								<th scope="col" className={clsx(th, "text-right")}>Qty × price</th>
								<th scope="col" className={clsx(th, "text-right")}>Disc.</th>
								{extras.map((extra) => (
									<th key={extra.header} scope="col" className={clsx(th, "text-right")}>{extra.header}</th>
								))}
								<th scope="col" className={clsx(th, "text-right")}>Net</th>
							</tr>
						</thead>
						<tbody>
							{lines.map((line) => {
								const product = productById.get(line.productId);
								return (
									<tr key={line.id}>
										<td className={clsx(td, "min-w-[180px] whitespace-normal!")}>
											<Link to={`/products/${line.productId}`} className="font-medium text-ink-900 hover:text-primary-800 hover:underline">
												{product?.name ?? line.productId}
											</Link>
											<span className="block text-xs text-ink-600">{line.productId}</span>
										</td>
										<td className={clsx(td, "text-right")}>
											<span className="block">
												{num(line.qty)} <UomLabel uom={line.uom} caseQty={product?.caseQty ?? 1} />
											</span>
											<span className="block text-xs text-ink-600">@ {rp(line.unitPrice)}</span>
										</td>
										<td className={clsx(td, "text-right", line.discountPct > 10 && "font-semibold text-hold-700", !line.discountPct && "text-ink-500")}>{line.discountPct ? `${line.discountPct}%` : "0%"}</td>
										{extras.map((extra) => (
											<td key={extra.header} className={clsx(td, "text-right")}>{extra.cell(line)}</td>
										))}
										<td className={clsx(td, "text-right font-medium")}>{rp(lineNet(line))}</td>
									</tr>
								);
							})}
						</tbody>
					</table>
				</div>
			</div>
			<ul className="divide-y divide-ink-100 md:hidden">
				{lines.map((line) => {
					const product = productById.get(line.productId);
					return (
						<li key={line.id} className="px-4 py-3">
							<div className="flex items-start justify-between gap-3">
								<Link to={`/products/${line.productId}`} className="min-w-0 font-medium text-ink-900">
									{product?.name ?? line.productId}
								</Link>
								<span className="num shrink-0 font-medium">{rp(lineNet(line))}</span>
							</div>
							<p className="num mt-1 text-sm text-ink-600">
								{num(line.qty)} {line.uom === "ctn" ? `ctn of ${product?.caseQty ?? 1}` : "pcs"} × {rp(line.unitPrice)}
								{line.discountPct ? <span className={clsx(line.discountPct > 10 && "font-semibold text-hold-700")}> · {line.discountPct}% off</span> : null}
							</p>
							{extras.length > 0 && (
								<p className="num mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm">
									{extras.map((extra) => (
										<span key={extra.header}>
											<span className="text-ink-600">{extra.header}: </span>
											{extra.cell(line)}
										</span>
									))}
								</p>
							)}
						</li>
					);
				})}
			</ul>
		</>
	);
}

export function TotalsBox({ totals, headerDiscountPct, className, extra }: { totals: Totals; headerDiscountPct: number; className?: string; extra?: ReactNode }) {
	const row = "flex items-center justify-between gap-4 py-1";
	return (
		<dl className={clsx("num", className)}>
			<div className={row}>
				<dt className="text-ink-600">Gross</dt>
				<dd>{rp(totals.gross)}</dd>
			</div>
			{totals.lineDiscount > 0 && (
				<div className={row}>
					<dt className="text-ink-600">Line discounts</dt>
					<dd>-{rp(totals.lineDiscount)}</dd>
				</div>
			)}
			{totals.headerDiscount > 0 && (
				<div className={row}>
					<dt className="text-ink-600">Order discount {headerDiscountPct}%</dt>
					<dd>-{rp(totals.headerDiscount)}</dd>
				</div>
			)}
			<div className={clsx(row, "border-t border-ink-100 pt-2")}>
				<dt className="text-ink-600">Tax base (DPP)</dt>
				<dd>{rp(totals.dpp)}</dd>
			</div>
			<div className={row}>
				<dt className="text-ink-600">PPN 11%</dt>
				<dd>{rp(totals.ppn)}</dd>
			</div>
			<div className={clsx(row, "mt-1 border-t border-ink-200 pt-2 text-base font-semibold text-ink-900")}>
				<dt>Total</dt>
				<dd>{rp(totals.total)}</dd>
			</div>
			{extra}
		</dl>
	);
}
