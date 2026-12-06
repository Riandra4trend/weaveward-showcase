import { useLiveQuery } from "dexie-react-hooks";
import { type ReactNode, useMemo, useState } from "react";
import type { Catalog } from "../../db/hooks";
import { db, type ItemType, type OutletId, type StockLevel, type Unit } from "../../db/schema";
import { Badge, clsx, Segmented, Skeleton } from "../../ui/primitives";

export const OUTLET_OPTIONS: { value: OutletId; label: string }[] = [
	{ value: "kemang", label: "Kemang" },
	{ value: "riau", label: "Jalan Riau" },
];

export const OUTLET_NAME: Record<OutletId, string> = { kemang: "Kemang", riau: "Jalan Riau" };

export function otherOutlet(outletId: OutletId): OutletId {
	return outletId === "kemang" ? "riau" : "kemang";
}

export function OutletSwitch({ value, onChange }: { value: OutletId; onChange: (value: OutletId) => void }) {
	return <Segmented label="Outlet" value={value} onChange={onChange} options={OUTLET_OPTIONS} />;
}

/* Quantities and unit costs */

const qtyFmt = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 });

/** 9.000 g reads as "9 kg", 2.250 ml as "2,25 L"; pieces stay in pcs. */
export function fmtQty(qty: number, unit: string): string {
	if ((unit === "g" || unit === "ml") && Math.abs(qty) >= 1000) return `${qtyFmt.format(qty / 1000)}\u00a0${unit === "g" ? "kg" : "L"}`;
	return `${qtyFmt.format(qty)}\u00a0${unit}`;
}

export function fmtQtySigned(qty: number, unit: string): string {
	return `${qty > 0 ? "+" : qty < 0 ? "-" : ""}${fmtQty(Math.abs(qty), unit)}`;
}

/** Plain number for inputs and tables: 25.000 */
export function fmtNum(qty: number): string {
	return qtyFmt.format(qty);
}

/** Per-unit cost, keeping cents for cheap base units: "Rp 22,4/ml". */
export function rpUnit(cost: number, unit: string): string {
	const digits = cost < 100 ? 2 : 0;
	return `Rp\u00a0${cost.toLocaleString("id-ID", { maximumFractionDigits: digits })}/${unit}`;
}

/* Stock items: ingredients plus retail products */

export interface StockItem {
	id: string;
	type: ItemType;
	name: string;
	unit: Unit;
	cost: number;
	/** "Ingredient" or the retail category name. */
	group: string;
	categoryId?: string;
	supplierId?: string;
	packSize: number;
	packLabel: string;
}

export function buildStockItems(catalog: Catalog): StockItem[] {
	const ingredients: StockItem[] = catalog.ingredients.map((ingredient) => ({
		id: ingredient.id,
		type: "ingredient",
		name: ingredient.name,
		unit: ingredient.unit,
		cost: ingredient.cost,
		group: "Ingredient",
		supplierId: ingredient.supplierId,
		packSize: ingredient.packSize,
		packLabel: ingredient.packLabel,
	}));
	const retail: StockItem[] = catalog.products
		.filter((product) => product.kind === "retail")
		.map((product) => ({
			id: product.id,
			type: "product",
			name: product.name,
			unit: "pcs",
			cost: product.cost,
			group: catalog.categoryMap.get(product.categoryId)?.name ?? "Retail",
			categoryId: product.categoryId,
			packSize: 1,
			packLabel: "1 pcs",
		}));
	return [...ingredients, ...retail].sort((a, b) => a.name.localeCompare(b.name));
}

export function useStockItems(catalog: Catalog): { items: StockItem[]; itemMap: Map<string, StockItem> } {
	return useMemo(() => {
		const items = buildStockItems(catalog);
		return { items, itemMap: new Map(items.map((item) => [item.id, item])) };
	}, [catalog]);
}

/** Live stock levels at one outlet keyed by item id; undefined while loading. */
export function useStockLevels(outletId: OutletId): Map<string, StockLevel> | undefined {
	const levels = useLiveQuery(() => db.stock.where("outletId").equals(outletId).toArray(), [outletId]);
	return useMemo(() => (levels ? new Map(levels.map((level) => [level.itemId, level])) : undefined), [levels]);
}

export type StockStatus = "ok" | "low" | "out";

export function stockStatus(qty: number, threshold: number): StockStatus {
	if (qty <= 0) return "out";
	if (qty <= threshold) return "low";
	return "ok";
}

export function StockBadge({ status }: { status: StockStatus }) {
	if (status === "out") return <Badge tone="danger" dot>Out</Badge>;
	if (status === "low") return <Badge tone="warn" dot>Low</Badge>;
	return <Badge tone="brand" dot>OK</Badge>;
}

/* Filter chips */

export function Chip({ active, onClick, children, count }: { active: boolean; onClick: () => void; children: ReactNode; count?: number }) {
	return (
		<button
			type="button"
			aria-pressed={active}
			onClick={onClick}
			className={clsx(
				"inline-flex h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-semibold whitespace-nowrap transition-colors duration-150 active:scale-[0.98] md:h-10 xl:h-9 xl:px-3.5",
				active ? "border-ink bg-ink text-white" : "border-line-strong bg-white text-ink-2 hover:border-slate-400 hover:bg-slate-50",
			)}
		>
			{children}
			{count !== undefined && (
				<span className={clsx("money rounded-full px-1.5 text-xs", active ? "bg-white/15 text-white" : "bg-slate-100 text-ink-3")}>{count}</span>
			)}
		</button>
	);
}

/** Horizontally scrolling chip row that bleeds to the screen edge on phones. */
export function ChipRow({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
	return (
		<div role="group" aria-label={label} className={clsx("no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0", className)}>
			{children}
		</div>
	);
}

/* Tables */

export const TH = "px-4 py-3 text-left text-[13px] font-semibold whitespace-nowrap text-ink-3 first:pl-5 last:pr-5";
export const TD = "px-4 py-3 align-middle text-sm text-ink-2 first:pl-5 last:pr-5";
export const TR = "border-b border-line transition-colors last:border-0 hover:bg-slate-50/70";

export function TableFrame({ children, label }: { children: ReactNode; label: string }) {
	return (
		<div className="overflow-x-auto">
			<table className="w-full border-collapse" aria-label={label}>
				{children}
			</table>
		</div>
	);
}

export function THead({ children }: { children: ReactNode }) {
	return (
		<thead className="border-b border-line bg-slate-50/80">
			<tr>{children}</tr>
		</thead>
	);
}

export function ListSkeleton({ rows = 6, className }: { rows?: number; className?: string }) {
	return (
		<div role="status" aria-busy="true" aria-label="Loading" className={clsx("flex flex-col gap-3 p-4 md:p-5", className)}>
			{Array.from({ length: rows }, (_, index) => (
				<div key={index} className="flex items-center gap-3">
					<Skeleton className="size-10 shrink-0 rounded-lg" />
					<div className="flex-1">
						<Skeleton className="h-4 w-1/2" />
						<Skeleton className="mt-2 h-3 w-1/3" />
					</div>
					<Skeleton className="h-5 w-20" />
				</div>
			))}
		</div>
	);
}

/* Quantity input */

function parseQty(text: string): number {
	const value = Number(text.trim().replace(",", "."));
	return Number.isFinite(value) ? value : Number.NaN;
}

function showQty(value: number): string {
	return value ? String(value).replace(".", ",") : "";
}

/** Decimal quantity input with the unit inside the field. Empty reads as 0. */
export function QtyInput({
	value,
	onChange,
	unit,
	id,
	invalid,
	className,
	placeholder = "0",
	"aria-label": ariaLabel,
	"aria-describedby": describedBy,
}: {
	value: number;
	onChange: (value: number) => void;
	unit: string;
	id?: string;
	invalid?: boolean;
	className?: string;
	placeholder?: string;
	"aria-label"?: string;
	"aria-describedby"?: string;
}) {
	const [text, setText] = useState(() => showQty(value));
	const [last, setLast] = useState(value);
	if (value !== last) {
		setLast(value);
		if ((parseQty(text) || 0) !== value) setText(showQty(value));
	}
	return (
		<div className={clsx("relative", className)}>
			<input
				id={id}
				inputMode="decimal"
				autoComplete="off"
				aria-label={ariaLabel}
				aria-describedby={describedBy}
				aria-invalid={invalid || undefined}
				placeholder={placeholder}
				value={text}
				onChange={(event) => {
					const next = event.target.value.replace(/[^\d.,]/g, "");
					setText(next);
					const parsed = parseQty(next);
					const resolved = Number.isNaN(parsed) ? 0 : parsed;
					setLast(resolved);
					onChange(resolved);
				}}
				className="money h-11 w-full rounded-control border border-line-strong bg-white pr-12 pl-3 text-right text-base font-semibold text-ink shadow-xs transition-[border-color,box-shadow] duration-150 placeholder:font-normal placeholder:text-ink-4 hover:border-slate-400 focus:border-brand focus:ring-3 focus:ring-brand/20 focus:outline-none aria-invalid:border-danger xl:h-10 xl:text-[15px]"
			/>
			<span aria-hidden className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm font-medium text-ink-4">
				{unit}
			</span>
		</div>
	);
}

/** Little horizontal gauge of stock against three times its reorder threshold. */
export function StockGauge({ qty, threshold }: { qty: number; threshold: number }) {
	const status = stockStatus(qty, threshold);
	const ceiling = Math.max(threshold * 3, qty, 1);
	const width = Math.max(0, Math.min(100, (qty / ceiling) * 100));
	return (
		<span aria-hidden className="relative block h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
			<span
				className={clsx("absolute inset-y-0 left-0 rounded-full", status === "ok" ? "bg-brand" : status === "low" ? "bg-amber-500" : "bg-danger")}
				style={{ width: `${status === "out" ? 0 : Math.max(4, width)}%` }}
			/>
			{threshold > 0 && <span className="absolute inset-y-0 w-px bg-ink/30" style={{ left: `${(threshold / ceiling) * 100}%` }} />}
		</span>
	);
}

/** Checkbox row with a 44 px hit area, a label and optional supporting text. */
export function CheckRow({ checked, onChange, label, description, disabled }: { checked: boolean; onChange: (value: boolean) => void; label: ReactNode; description?: ReactNode; disabled?: boolean }) {
	return (
		<label
			className={clsx(
				"flex min-h-11 cursor-pointer items-start gap-3 rounded-control border px-3 py-2.5 transition-colors",
				checked ? "border-brand/40 bg-brand-soft/60" : "border-line bg-white hover:bg-slate-50",
				disabled && "cursor-not-allowed opacity-60",
			)}
		>
			<input type="checkbox" checked={checked} disabled={disabled} onChange={(event) => onChange(event.target.checked)} className="mt-0.5 size-5 shrink-0 accent-[#047857]" />
			<span className="min-w-0 flex-1">
				<span className="block text-[15px] font-medium text-ink xl:text-sm">{label}</span>
				{description && <span className="mt-0.5 block text-[13px] text-ink-3">{description}</span>}
			</span>
		</label>
	);
}
