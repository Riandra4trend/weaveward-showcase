import { clsx } from "clsx";
import { ArrowDown, ArrowUp, ChevronDown, ChevronLeft, ChevronRight, GripVertical, type LucideIcon, Search } from "lucide-react";
import { type InputHTMLAttributes, type PointerEvent as ReactPointerEvent, type ReactNode, type SelectHTMLAttributes, useId, useRef, useState } from "react";
import type { OrderStatus } from "../db/schema";
import { num } from "../lib/format";
import { ADMIN_STATUS } from "../lib/status";
import { Badge, Chip, Ico } from "../ui/primitives";

/** The page title block: Cormorant h1, muted subtitle or breadcrumb, actions on the right. */
export function PageHeader({ title, subtitle, actions, titleExtra, className }: { title: string; subtitle?: ReactNode; actions?: ReactNode; titleExtra?: ReactNode; className?: string }) {
	return (
		<div className={clsx("flex flex-col gap-4 md:flex-row md:items-start md:justify-between", className)}>
			<div className="min-w-0">
				<div className="flex flex-wrap items-center gap-x-4 gap-y-2">
					<h1 className="t-h1 break-words text-ink lg:text-[36px] lg:leading-10">{title}</h1>
					{titleExtra}
				</div>
				{subtitle && <div className="t-body mt-1.5 text-muted-ink">{subtitle}</div>}
			</div>
			{actions && <div className="flex flex-wrap gap-3 md:shrink-0 md:justify-end">{actions}</div>}
		</div>
	);
}

export function Card({ className, children, as: Tag = "section" }: { className?: string; children: ReactNode; as?: "section" | "div" | "article" }) {
	return <Tag className={clsx("rounded-admin border border-line bg-white", className)}>{children}</Tag>;
}

export function CardTitle({ children, className, sub }: { children: ReactNode; className?: string; sub?: ReactNode }) {
	return (
		<div className={className}>
			<h2 className="text-[16px] leading-6 font-semibold text-ink">{children}</h2>
			{sub && <p className="t-body-sm mt-0.5 text-muted-ink">{sub}</p>}
		</div>
	);
}

/** Section heading in Cormorant, as "Pesanan masuk" and "Stok menipis". */
export function SectionTitle({ children, extra, className }: { children: ReactNode; extra?: ReactNode; className?: string }) {
	return (
		<div className={clsx("flex flex-wrap items-center gap-x-6 gap-y-2", className)}>
			<h2 className="t-h3 text-ink">{children}</h2>
			{extra}
		</div>
	);
}

export function KpiCard({ icon, label, value, note, noteTone = "sage" }: { icon: LucideIcon; label: string; value: string; note: ReactNode; noteTone?: "sage" | "muted" | "caramel" | "error" }) {
	const tones = { sage: "text-sage-dark", muted: "text-muted-ink", caramel: "text-caramel-ink", error: "text-error-ink" };
	return (
		<Card as="div" className="p-5">
			<div className="flex items-start gap-4">
				<span className="grid size-10 shrink-0 place-items-center rounded-full bg-sage-light text-sage-dark">
					<Ico icon={icon} size={20} />
				</span>
				<div className="min-w-0">
					<p className="t-body-sm text-muted-ink">{label}</p>
					<p className="money mt-0.5 text-[26px] leading-8 font-semibold break-words text-ink">{value}</p>
				</div>
			</div>
			<p className={clsx("t-body-sm mt-4", tones[noteTone])}>{note}</p>
		</Card>
	);
}

export function OrderBadge({ status }: { status: OrderStatus }) {
	const meta = ADMIN_STATUS[status];
	return <Badge tone={meta.tone}>{meta.label}</Badge>;
}

export interface TabItem<K extends string> {
	key: K;
	label: string;
	count?: number;
}

/** Chip tabs that filter a list. */
export function FilterTabs<K extends string>({ items, value, onChange, label, className }: { items: TabItem<K>[]; value: K; onChange: (key: K) => void; label: string; className?: string }) {
	return (
		<div role="group" aria-label={label} className={clsx("flex flex-wrap gap-2", className)}>
			{items.map((item) => (
				<Chip key={item.key} active={item.key === value} onClick={() => onChange(item.key)} className="min-h-11 md:min-h-9">
					{item.label}
					{item.count !== undefined && ` (${num(item.count)})`}
				</Chip>
			))}
		</div>
	);
}

/** Pill search field with a visually hidden label. */
export function SearchField({ label, className, ...rest }: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
	const id = useId();
	return (
		<div className={clsx("relative", className)}>
			<label htmlFor={id} className="sr-only">
				{label}
			</label>
			<Search aria-hidden size={18} strokeWidth={1.6} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted-ink" />
			<input id={id} type="search" className="h-11 w-full rounded-full border border-line bg-white pr-4 pl-11 text-[14px] text-ink outline-none placeholder:text-muted focus:border-sage-dark" {...rest} />
		</div>
	);
}

/** Compact select for toolbars; the label is visible above on phones and hidden on wide screens when `hideLabel`. */
export function MiniSelect({ label, hideLabel, className, children, ...rest }: SelectHTMLAttributes<HTMLSelectElement> & { label: string; hideLabel?: boolean }) {
	const id = useId();
	return (
		<div className={className}>
			<label htmlFor={id} className={clsx("t-label mb-1.5 block text-muted-ink", hideLabel && "sr-only")}>
				{label}
			</label>
			<div className="relative">
				<select id={id} className="h-11 w-full appearance-none rounded-control border border-line bg-white pr-10 pl-3.5 text-[14px] text-ink outline-none focus:border-sage-dark" {...rest}>
					{children}
				</select>
				<ChevronDown aria-hidden size={18} strokeWidth={1.6} className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted-ink" />
			</div>
		</div>
	);
}

/** Small labelled input for dense forms and table cells. */
export function MiniInput({ label, hideLabel, error, className, ...rest }: InputHTMLAttributes<HTMLInputElement> & { label: string; hideLabel?: boolean; error?: string }) {
	const id = useId();
	return (
		<div className={className}>
			<label htmlFor={id} className={clsx("t-label mb-1.5 block text-muted-ink", hideLabel && "sr-only")}>
				{label}
			</label>
			<input
				id={id}
				aria-invalid={error ? true : undefined}
				aria-describedby={error ? `${id}-error` : undefined}
				className={clsx("h-11 w-full min-w-0 rounded-control border bg-white px-3 text-[14px] text-ink outline-none focus:border-sage-dark", error ? "border-error" : "border-line")}
				{...rest}
			/>
			{error && (
				<p id={`${id}-error`} className="t-body-sm mt-1 text-error-ink">
					{error}
				</p>
			)}
		</div>
	);
}

export const thClass = "t-label h-11 px-4 text-left align-middle font-semibold whitespace-nowrap text-muted-ink first:pl-5 last:pr-5";
export const tdClass = "px-4 py-3.5 align-middle first:pl-5 last:pr-5";

/** Table shell: cream header row, white body, 1 px Line border, 6 px radius. */
export function Table({ head, children, className, caption }: { head: ReactNode; children: ReactNode; className?: string; caption: string }) {
	return (
		<div className={clsx("overflow-x-auto rounded-admin border border-line bg-white", className)}>
			<table className="w-full border-collapse text-[14px]">
				<caption className="sr-only">{caption}</caption>
				<thead className="bg-cream">
					<tr>{head}</tr>
				</thead>
				<tbody className="divide-y divide-line">{children}</tbody>
			</table>
		</div>
	);
}

export function Pagination({ page, pageSize, total, onPage }: { page: number; pageSize: number; total: number; onPage: (page: number) => void }) {
	const pages = Math.max(1, Math.ceil(total / pageSize));
	if (total <= pageSize) return null;
	const from = (page - 1) * pageSize + 1;
	const to = Math.min(total, page * pageSize);
	return (
		<nav aria-label="Halaman" className="mt-4 flex flex-wrap items-center justify-between gap-3">
			<p className="t-body-sm text-muted-ink">
				{num(from)}-{num(to)} dari {num(total)}
			</p>
			<div className="flex items-center gap-2">
				<button type="button" disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label="Halaman sebelumnya" className="grid size-11 place-items-center rounded-control border border-line bg-white text-ink hover:bg-cream disabled:opacity-40">
					<Ico icon={ChevronLeft} size={18} />
				</button>
				<span className="t-body min-w-20 text-center text-ink">
					{page} / {pages}
				</span>
				<button type="button" disabled={page >= pages} onClick={() => onPage(page + 1)} aria-label="Halaman berikutnya" className="grid size-11 place-items-center rounded-control border border-line bg-white text-ink hover:bg-cream disabled:opacity-40">
					<Ico icon={ChevronRight} size={18} />
				</button>
			</div>
		</nav>
	);
}

/** Pointer handlers spread onto a drag grip. */
export interface DragHandleProps {
	onPointerDown: (event: ReactPointerEvent<HTMLElement>) => void;
	onPointerMove: (event: ReactPointerEvent<HTMLElement>) => void;
	onPointerUp: () => void;
	onPointerCancel: () => void;
}

/**
 * Pointer-driven reordering for short lists: press the grip, drag, release to commit.
 * Up and down buttons give keyboard users the same control.
 */
export function useReorder<T extends { id: string }>(items: T[], commit: (ids: string[]) => void) {
	const [draft, setDraft] = useState<string[] | null>(null);
	const [dragging, setDragging] = useState<string | null>(null);
	const refs = useRef(new Map<string, HTMLElement>());
	const byId = new Map(items.map((item) => [item.id, item]));
	const order = (draft ?? items.map((item) => item.id)).filter((id) => byId.has(id));
	const list = order.map((id) => byId.get(id)).filter((item): item is T => Boolean(item));

	const register = (id: string) => (element: HTMLElement | null) => {
		if (element) refs.current.set(id, element);
		else refs.current.delete(id);
	};

	const handleProps = (id: string): DragHandleProps => ({
		onPointerDown: (event) => {
			if (event.button !== 0) return;
			event.preventDefault();
			event.currentTarget.setPointerCapture(event.pointerId);
			setDragging(id);
			setDraft(order);
		},
		onPointerMove: (event) => {
			if (dragging !== id || !draft) return;
			const y = event.clientY;
			const others = draft.filter((other) => other !== id);
			let target = 0;
			for (const other of others) {
				const rect = refs.current.get(other)?.getBoundingClientRect();
				if (rect && y > rect.top + rect.height / 2) target += 1;
			}
			const next = [...others];
			next.splice(target, 0, id);
			if (next.join() !== draft.join()) setDraft(next);
		},
		onPointerUp: () => {
			if (dragging !== id) return;
			const next = draft;
			setDragging(null);
			setDraft(null);
			if (next && next.join() !== items.map((item) => item.id).join()) commit(next);
		},
		onPointerCancel: () => {
			setDragging(null);
			setDraft(null);
		},
	});

	const move = (id: string, delta: number) => {
		const ids = items.map((item) => item.id);
		const from = ids.indexOf(id);
		const to = from + delta;
		if (from === -1 || to < 0 || to >= ids.length) return;
		ids.splice(from, 1);
		ids.splice(to, 0, id);
		commit(ids);
	};

	return { list, dragging, register, handleProps, move };
}

/** Grip plus up and down buttons for a reorderable row. */
export function ReorderControls({ name, index, count, onMove, handle }: { name: string; index: number; count: number; onMove: (delta: number) => void; handle: DragHandleProps }) {
	return (
		<div className="flex shrink-0 items-center">
			<span {...handle} aria-hidden className="grid h-11 w-7 cursor-grab touch-none place-items-center text-muted-ink active:cursor-grabbing">
				<GripVertical size={18} strokeWidth={1.6} />
			</span>
			<div className="flex flex-col">
				<button type="button" disabled={index === 0} onClick={() => onMove(-1)} aria-label={`Naikkan ${name}`} className="grid h-6 w-8 place-items-center rounded-control text-muted-ink hover:bg-cream hover:text-ink disabled:opacity-30 max-md:h-11 max-md:w-11">
					<ArrowUp aria-hidden size={14} strokeWidth={1.8} />
				</button>
				<button type="button" disabled={index === count - 1} onClick={() => onMove(1)} aria-label={`Turunkan ${name}`} className="grid h-6 w-8 place-items-center rounded-control text-muted-ink hover:bg-cream hover:text-ink disabled:opacity-30 max-md:h-11 max-md:w-11">
					<ArrowDown aria-hidden size={14} strokeWidth={1.8} />
				</button>
			</div>
		</div>
	);
}

/** Digits only, for rupiah and stock inputs. Empty string stays empty. */
export function digits(value: string): string {
	return value.replace(/\D/g, "");
}

/** "0,9" or "0.9" to 0.9. NaN when the field is empty or not a number. */
export function parseDecimal(value: string): number {
	const clean = value.trim().replace(/\s/g, "").replace(",", ".");
	if (!clean) return Number.NaN;
	return Number(clean);
}

export function decimalText(value: number): string {
	return Number.isFinite(value) ? String(value).replace(".", ",") : "";
}
