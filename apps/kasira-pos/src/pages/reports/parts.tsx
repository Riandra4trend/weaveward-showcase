import { ArrowDown, ArrowUp, ArrowUpDown, Download, type LucideIcon } from "lucide-react";
import { type ReactNode, useId, useMemo, useState } from "react";
import { Badge, Button, Card, CardHeader, clsx, MQ, Select, useMediaQuery } from "../../ui/primitives";
import { pct } from "../../lib/format";

export const CHART = {
	brand: "#059669",
	brandSoft: "#a7f3d0",
	slate: "#64748b",
	slateDark: "#334155",
	amber: "#d97706",
	sky: "#0284c7",
	grid: "#e2e8f0",
	tick: "#475569",
} as const;

export const AXIS_TICK = { fontSize: 12, fill: CHART.tick } as const;

/** Card with an h2 header, an optional action and a body. */
export function ReportCard({
	title,
	description,
	action,
	icon,
	children,
	className,
	bodyClassName,
}: {
	title: string;
	description?: ReactNode;
	action?: ReactNode;
	icon?: LucideIcon;
	children: ReactNode;
	className?: string;
	bodyClassName?: string;
}) {
	const id = useId();
	return (
		<Card aria-labelledby={id} className={clsx("min-w-0", className)}>
			<CardHeader id={id} title={title} description={description} action={action} icon={icon} />
			<div className={bodyClassName ?? "px-4 pt-4 pb-4 md:px-5 md:pb-5"}>{children}</div>
		</Card>
	);
}

export function ExportButton({ onClick, label = "Export CSV" }: { onClick: () => void; label?: string }) {
	return (
		<Button size="sm" variant="secondary" icon={Download} onClick={onClick} aria-label={`${label}`}>
			<span className="hidden sm:inline">{label}</span>
			<span className="sm:hidden">CSV</span>
		</Button>
	);
}

interface TipEntry {
	name?: string | number;
	value?: unknown;
	color?: string;
	dataKey?: unknown;
	payload?: unknown;
}

function entryColor(entry: TipEntry): string | undefined {
	if (entry.color) return entry.color;
	const payload = entry.payload as { fill?: string } | undefined;
	return payload?.fill;
}

/** Tooltip body shared by every chart: white card, coloured keys, values formatted by the caller. */
export function ChartTooltip({
	active,
	label,
	payload,
	format,
	title,
}: {
	active?: boolean;
	label?: string | number;
	payload?: readonly TipEntry[];
	format: (value: number, key: string) => string;
	title?: (label: string | number | undefined) => ReactNode;
}) {
	if (!active || !payload?.length) return null;
	return (
		<div className="min-w-44 rounded-lg border border-line bg-white px-3 py-2.5 text-sm shadow-raised">
			<p className="mb-1.5 font-semibold text-ink">{title ? title(label) : label}</p>
			<ul className="flex flex-col gap-1">
				{payload.map((entry) => (
					<li key={String(entry.dataKey ?? entry.name)} className="flex items-center justify-between gap-4">
						<span className="flex items-center gap-1.5 text-ink-3">
							<span aria-hidden className="size-2.5 rounded-sm" style={{ background: entryColor(entry) }} />
							{entry.name}
						</span>
						<span className="money font-semibold text-ink">{format(Number(entry.value ?? 0), String(entry.dataKey ?? ""))}</span>
					</li>
				))}
			</ul>
		</div>
	);
}

export function MarginBadge({ value }: { value: number }) {
	const tone = value >= 0.6 ? "brand" : value >= 0.4 ? "neutral" : "warn";
	return <Badge tone={tone}>{pct(value)}</Badge>;
}

export interface Column<T> {
	key: string;
	label: string;
	align?: "left" | "right";
	render: (row: T) => ReactNode;
	sort?: (row: T) => number | string;
	/** Rendered in the table footer row. */
	total?: ReactNode;
	/** Hidden from the phone card body (for example when it is already the card title). */
	phoneHidden?: boolean;
	headClassName?: string;
}

/**
 * Report table: a sortable <table> from md up, a card list on phones with a sort picker.
 * The first column is the row title on phones.
 */
export function ReportTable<T>({
	rows,
	columns,
	rowKey,
	caption,
	defaultSort,
	phoneTitle,
	phoneMeta,
	totalLabel,
	minWidth = "40rem",
}: {
	rows: T[];
	columns: Column<T>[];
	rowKey: (row: T) => string;
	caption: string;
	defaultSort?: { key: string; dir: "asc" | "desc" };
	phoneTitle: (row: T) => ReactNode;
	phoneMeta?: (row: T) => ReactNode;
	totalLabel?: string;
	minWidth?: string;
}) {
	const md = useMediaQuery(MQ.md);
	const [sort, setSort] = useState(defaultSort ?? null);
	const sortId = useId();
	const sorted = useMemo(() => {
		if (!sort) return rows;
		const column = columns.find((candidate) => candidate.key === sort.key);
		const getter = column?.sort;
		if (!getter) return rows;
		const factor = sort.dir === "asc" ? 1 : -1;
		return [...rows].sort((a, b) => {
			const left = getter(a);
			const right = getter(b);
			if (typeof left === "number" && typeof right === "number") return (left - right) * factor;
			return String(left).localeCompare(String(right)) * factor;
		});
	}, [columns, rows, sort]);
	const hasTotal = columns.some((column) => column.total !== undefined);
	const sortable = columns.filter((column) => column.sort);

	const toggle = (key: string) =>
		setSort((current) => (current?.key === key ? { key, dir: current.dir === "desc" ? "asc" : "desc" } : { key, dir: key === columns[0]?.key ? "asc" : "desc" }));

	if (!md) {
		return (
			<div>
				{sortable.length > 0 && (
					<div className="mb-3 flex items-center gap-2">
						<label htmlFor={sortId} className="shrink-0 text-sm font-medium text-ink-3">
							Sort by
						</label>
						<Select
							id={sortId}
							value={sort ? `${sort.key}:${sort.dir}` : ""}
							onChange={(event) => {
								const [key, dir] = event.target.value.split(":");
								if (key && (dir === "asc" || dir === "desc")) setSort({ key, dir });
							}}
						>
							{sortable.flatMap((column) => {
								const sample = rows[0];
								const text = sample !== undefined && typeof column.sort?.(sample) === "string";
								return [
									<option key={`${column.key}:desc`} value={`${column.key}:desc`}>
										{column.label}, {text ? "Z to A" : "highest first"}
									</option>,
									<option key={`${column.key}:asc`} value={`${column.key}:asc`}>
										{column.label}, {text ? "A to Z" : "lowest first"}
									</option>,
								];
							})}
						</Select>
					</div>
				)}
				<ul className="flex flex-col gap-2" aria-label={caption}>
					{sorted.map((row) => (
						<li key={rowKey(row)} className="rounded-lg border border-line bg-white p-3.5">
							<div className="flex items-start justify-between gap-3">
								<div className="min-w-0 text-[15px] font-semibold text-ink">{phoneTitle(row)}</div>
								{phoneMeta && <div className="shrink-0">{phoneMeta(row)}</div>}
							</div>
							<dl className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-2">
								{columns
									.filter((column) => !column.phoneHidden)
									.map((column) => (
										<div key={column.key} className="min-w-0">
											<dt className="text-[13px] text-ink-3">{column.label}</dt>
											<dd className="money text-[15px] font-semibold text-ink">{column.render(row)}</dd>
										</div>
									))}
							</dl>
						</li>
					))}
					{hasTotal && (
						<li className="rounded-lg border border-ink/10 bg-slate-50 p-3.5">
							<p className="text-[15px] font-semibold text-ink">{totalLabel ?? "Total"}</p>
							<dl className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-2">
								{columns
									.filter((column) => !column.phoneHidden && column.total !== undefined)
									.map((column) => (
										<div key={column.key} className="min-w-0">
											<dt className="text-[13px] text-ink-3">{column.label}</dt>
											<dd className="money text-[15px] font-bold text-ink">{column.total}</dd>
										</div>
									))}
							</dl>
						</li>
					)}
				</ul>
			</div>
		);
	}

	return (
		<div className="scrollbar-thin -mx-4 overflow-x-auto md:-mx-5">
			<table className="w-full border-collapse text-sm" style={{ minWidth }}>
				<caption className="sr-only">{caption}</caption>
				<thead>
					<tr className="border-y border-line bg-slate-50/80">
						{columns.map((column, index) => {
							const active = sort?.key === column.key;
							const SortIcon = active ? (sort?.dir === "asc" ? ArrowUp : ArrowDown) : ArrowUpDown;
							return (
								<th
									key={column.key}
									scope="col"
									aria-sort={active ? (sort?.dir === "asc" ? "ascending" : "descending") : undefined}
									className={clsx(
										"h-11 px-3 text-[13px] font-semibold whitespace-nowrap text-ink-3",
										column.align === "right" ? "text-right" : "text-left",
										index === 0 && "pl-4 md:pl-5",
										index === columns.length - 1 && "pr-4 md:pr-5",
										column.headClassName,
									)}
								>
									{column.sort ? (
										<button
											type="button"
											onClick={() => toggle(column.key)}
											className={clsx(
												"-mx-1.5 inline-flex h-8 items-center gap-1 rounded-md px-1.5 transition-colors hover:bg-slate-200/60 hover:text-ink",
												active && "text-ink",
												column.align === "right" && "flex-row-reverse",
											)}
										>
											{column.label}
											<SortIcon aria-hidden className={clsx("size-3.5", active ? "text-brand-strong" : "text-ink-4")} />
										</button>
									) : (
										column.label
									)}
								</th>
							);
						})}
					</tr>
				</thead>
				<tbody>
					{sorted.map((row) => (
						<tr key={rowKey(row)} className="border-b border-line transition-colors last:border-b-0 hover:bg-slate-50/70">
							{columns.map((column, index) => {
								const Cell = index === 0 ? "th" : "td";
								return (
									<Cell
										key={column.key}
										scope={index === 0 ? "row" : undefined}
										className={clsx(
											"h-12 px-3 font-normal whitespace-nowrap text-ink",
											column.align === "right" ? "money text-right" : "text-left",
											index === 0 && "pl-4 md:pl-5",
											index === columns.length - 1 && "pr-4 md:pr-5",
										)}
									>
										{column.render(row)}
									</Cell>
								);
							})}
						</tr>
					))}
				</tbody>
				{hasTotal && (
					<tfoot>
						<tr className="border-t-2 border-line-strong bg-slate-50/80">
							{columns.map((column, index) => (
								<td
									key={column.key}
									className={clsx(
										"h-12 px-3 font-bold whitespace-nowrap text-ink",
										column.align === "right" ? "money text-right" : "text-left",
										index === 0 && "pl-4 md:pl-5",
										index === columns.length - 1 && "pr-4 md:pr-5",
									)}
								>
									{index === 0 ? (totalLabel ?? "Total") : column.total}
								</td>
							))}
						</tr>
					</tfoot>
				)}
			</table>
		</div>
	);
}
