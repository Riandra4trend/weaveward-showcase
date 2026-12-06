import clsx from "clsx";
import { useRef, type KeyboardEvent, type ReactNode } from "react";
import type { Stage, User } from "../db/types";
import { formatRupiah, formatRupiahCompact, initials } from "../lib/format";
import { AVATAR_TONES, STAGE_TONES, toneForText } from "../lib/tones";

/* Badges */

export type BadgeTone = "neutral" | "brand" | "success" | "warning" | "danger" | "info";

const BADGE_TONES: Record<BadgeTone, string> = {
	neutral: "bg-sunken text-muted ring-line",
	brand: "bg-brand-50 text-brand-700 ring-brand-200 dark:bg-brand-500/15 dark:text-brand-200 dark:ring-brand-500/30",
	success: "bg-emerald-50 text-emerald-800 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-200 dark:ring-emerald-500/30",
	warning: "bg-amber-50 text-amber-800 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-200 dark:ring-amber-500/30",
	danger: "bg-rose-50 text-rose-800 ring-rose-200 dark:bg-rose-500/15 dark:text-rose-200 dark:ring-rose-500/30",
	info: "bg-sky-50 text-sky-800 ring-sky-200 dark:bg-sky-500/15 dark:text-sky-200 dark:ring-sky-500/30",
};

export function Badge({ tone = "neutral", children, className, icon }: { tone?: BadgeTone; children: ReactNode; className?: string; icon?: ReactNode }) {
	return (
		<span
			className={clsx(
				"inline-flex h-6 items-center gap-1 whitespace-nowrap rounded-full px-2 text-xs font-medium ring-1 ring-inset [&_svg]:size-3.5",
				BADGE_TONES[tone],
				className,
			)}
		>
			{icon}
			{children}
		</span>
	);
}

export function StageDot({ stage, className }: { stage: Pick<Stage, "tone">; className?: string }) {
	return <span className={clsx("inline-block size-2 shrink-0 rounded-full", STAGE_TONES[stage.tone].dot, className)} aria-hidden />;
}

export function StageBadge({ stage, className }: { stage: Pick<Stage, "tone" | "name">; className?: string }) {
	return (
		<span className={clsx("inline-flex h-6 items-center gap-1.5 whitespace-nowrap rounded-full px-2 text-xs font-medium", STAGE_TONES[stage.tone].soft, className)}>
			<StageDot stage={stage} />
			{stage.name}
		</span>
	);
}

/* Avatars */

const AVATAR_SIZES = { xs: "size-6 text-2xs", sm: "size-7 text-2xs", md: "size-9 text-xs", lg: "size-12 text-sm", xl: "size-16 text-lg" };

export function Avatar({ name, tone, size = "sm", className, title }: { name: string; tone?: number; size?: keyof typeof AVATAR_SIZES; className?: string; title?: string }) {
	return (
		<span
			title={title ?? name}
			className={clsx(
				"inline-grid shrink-0 select-none place-items-center rounded-full font-semibold tracking-tight ring-2 ring-surface",
				AVATAR_TONES[(tone ?? toneForText(name)) % AVATAR_TONES.length],
				AVATAR_SIZES[size],
				className,
			)}
		>
			<span aria-hidden>{initials(name)}</span>
			<span className="sr-only">{name}</span>
		</span>
	);
}

export function UserAvatar({ user, size = "sm", className }: { user: User | undefined; size?: keyof typeof AVATAR_SIZES; className?: string }) {
	if (!user) return <Avatar name="Unassigned" tone={9} size={size} className={clsx("opacity-70", className)} title="Unassigned" />;
	return <Avatar name={user.name} tone={user.tone} size={size} className={className} />;
}

/* Surfaces */

export function Card({ children, className, as: Tag = "section", ...rest }: { children: ReactNode; className?: string; as?: "section" | "div" | "article" } & Record<`aria-${string}`, string | undefined>) {
	return (
		<Tag className={clsx("rounded-xl border border-line bg-surface shadow-card", className)} {...rest}>
			{children}
		</Tag>
	);
}

export function CardHeader({ title, description, action, className, id }: { title: ReactNode; description?: ReactNode; action?: ReactNode; className?: string; id?: string }) {
	return (
		<div className={clsx("flex items-start justify-between gap-3 px-4 pt-4 md:px-5", className)}>
			<div className="min-w-0">
				<h2 id={id} className="text-sm font-semibold tracking-tight text-fg">
					{title}
				</h2>
				{description ? <p className="mt-0.5 text-xs text-subtle">{description}</p> : null}
			</div>
			{action ? <div className="flex shrink-0 items-center gap-1.5">{action}</div> : null}
		</div>
	);
}

/** The page title row: one h1 per screen, description, primary actions. */
export function PageHeader({ title, description, actions, eyebrow, className }: { title: ReactNode; description?: ReactNode; actions?: ReactNode; eyebrow?: ReactNode; className?: string }) {
	return (
		<div className={clsx("flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between lg:gap-6", className)}>
			<div className="min-w-0">
				{eyebrow ? <div className="mb-1.5 text-xs font-medium text-subtle">{eyebrow}</div> : null}
				<h1 className="text-title font-semibold text-fg">{title}</h1>
				{description ? <p className="mt-1.5 max-w-2xl text-sm text-muted">{description}</p> : null}
			</div>
			{actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
		</div>
	);
}

/* States */

export function EmptyState({ icon, title, description, action, className }: { icon?: ReactNode; title: string; description?: ReactNode; action?: ReactNode; className?: string }) {
	return (
		<div className={clsx("flex flex-col items-center justify-center px-6 py-12 text-center", className)}>
			{icon ? (
				<div className="mb-4 grid size-12 place-items-center rounded-xl border border-line bg-sunken text-subtle shadow-card [&_svg]:size-5">{icon}</div>
			) : null}
			<p className="text-sm font-semibold text-fg">{title}</p>
			{description ? <p className="mt-1 max-w-sm text-sm text-muted">{description}</p> : null}
			{action ? <div className="mt-4">{action}</div> : null}
		</div>
	);
}

export function Skeleton({ className }: { className?: string }) {
	return <div className={clsx("skeleton rounded-md", className)} aria-hidden />;
}

/** Placeholder for a whole screen while IndexedDB answers. */
export function ScreenSkeleton({ rows = 6 }: { rows?: number }) {
	return (
		<div className="space-y-6" role="status" aria-label="Loading">
			<div className="space-y-2">
				<Skeleton className="h-7 w-56" />
				<Skeleton className="h-4 w-80 max-w-full" />
			</div>
			<div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
				{Array.from({ length: 4 }, (_, i) => (
					<Skeleton key={i} className="h-24 rounded-xl" />
				))}
			</div>
			<div className="space-y-2">
				{Array.from({ length: rows }, (_, i) => (
					<Skeleton key={i} className="h-12 rounded-lg" />
				))}
			</div>
		</div>
	);
}

/* Numbers */

/** Rupiah in tabular figures; compact shows Rp 1,2 M with the exact amount in the tooltip. */
export function Money({ value, compact, className }: { value: number; compact?: boolean; className?: string }) {
	return (
		<span className={clsx("tabular-nums", className)} title={compact ? formatRupiah(value) : undefined}>
			{compact ? formatRupiahCompact(value) : formatRupiah(value)}
		</span>
	);
}

export function Progress({ value, className, tone = "brand", label }: { value: number; className?: string; tone?: "brand" | "success" | "warning"; label: string }) {
	const pct = Math.max(0, Math.min(1, value));
	return (
		<div
			role="progressbar"
			aria-label={label}
			aria-valuemin={0}
			aria-valuemax={100}
			aria-valuenow={Math.round(pct * 100)}
			className={clsx("h-1.5 overflow-hidden rounded-full bg-sunken", className)}
		>
			<div
				className={clsx(
					"h-full rounded-full transition-[width] duration-500 ease-[var(--ease-soft)]",
					tone === "brand" ? "bg-brand-600 dark:bg-brand-400" : tone === "success" ? "bg-emerald-500" : "bg-amber-500",
				)}
				style={{ width: `${pct * 100}%` }}
			/>
		</div>
	);
}

/* Tabs */

export interface TabItem<T extends string> {
	value: T;
	label: ReactNode;
	count?: number;
}

/** WAI-ARIA tabs with arrow-key navigation. Render panels with id `${idBase}-panel-${value}`. */
export function Tabs<T extends string>({ items, value, onChange, label, idBase, className }: { items: TabItem<T>[]; value: T; onChange: (value: T) => void; label: string; idBase: string; className?: string }) {
	const listRef = useRef<HTMLDivElement>(null);
	const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
		const delta = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
		if (!delta && event.key !== "Home" && event.key !== "End") return;
		event.preventDefault();
		const next = event.key === "Home" ? 0 : event.key === "End" ? items.length - 1 : (index + delta + items.length) % items.length;
		const item = items[next];
		if (!item) return;
		onChange(item.value);
		listRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
	};
	return (
		<div ref={listRef} role="tablist" aria-label={label} className={clsx("no-scrollbar flex gap-1 overflow-x-auto border-b border-line", className)}>
			{items.map((item, index) => {
				const selected = item.value === value;
				return (
					<button
						key={item.value}
						type="button"
						role="tab"
						id={`${idBase}-tab-${item.value}`}
						aria-selected={selected}
						aria-controls={`${idBase}-panel-${item.value}`}
						tabIndex={selected ? 0 : -1}
						onClick={() => onChange(item.value)}
						onKeyDown={(event) => onKeyDown(event, index)}
						className={clsx(
							"relative -mb-px inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap border-b-2 px-3 text-sm font-medium transition-colors pointer-coarse:h-11",
							selected ? "border-brand-600 text-fg dark:border-brand-400" : "border-transparent text-muted hover:border-line-strong hover:text-fg",
						)}
					>
						{item.label}
						{item.count !== undefined ? (
							<span className={clsx("rounded-full px-1.5 text-2xs font-semibold tabular-nums", selected ? "bg-brand-50 text-brand-700 dark:bg-brand-500/20 dark:text-brand-200" : "bg-sunken text-muted")}>
								{item.count}
							</span>
						) : null}
					</button>
				);
			})}
		</div>
	);
}

/** Key figure with label and an optional delta line. */
export function StatCard({ label, value, detail, icon, className }: { label: string; value: ReactNode; detail?: ReactNode; icon?: ReactNode; className?: string }) {
	return (
		<div className={clsx("rounded-xl border border-line bg-surface p-4 shadow-card md:p-5", className)}>
			<div className="flex items-center justify-between gap-2">
				<p className="text-xs font-medium text-muted">{label}</p>
				{icon ? <span className="grid size-7 place-items-center rounded-md bg-sunken text-subtle [&_svg]:size-4">{icon}</span> : null}
			</div>
			<p className="mt-2 text-metric font-semibold tabular-nums text-fg">{value}</p>
			{detail ? <div className="mt-1.5 text-xs text-subtle">{detail}</div> : null}
		</div>
	);
}
