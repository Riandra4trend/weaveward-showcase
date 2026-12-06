import clsx from "clsx";
import { type ReactNode, useEffect, useRef } from "react";
import { NavLink } from "react-router";
import { initials } from "../lib/format";

export function Card({ children, className, as: Tag = "section", ...rest }: { children: ReactNode; className?: string; as?: "section" | "div" | "article" | "aside" } & React.HTMLAttributes<HTMLElement>) {
	return (
		<Tag className={clsx("rounded-xl bg-white shadow-card ring-1 ring-ink-200/70", className)} {...rest}>
			{children}
		</Tag>
	);
}

export function CardHeader({ title, subtitle, action, className, level = 2 }: { title: ReactNode; subtitle?: ReactNode; action?: ReactNode; className?: string; level?: 2 | 3 }) {
	const Heading = level === 2 ? "h2" : "h3";
	return (
		<div className={clsx("flex items-start gap-3 px-4 pt-4 md:px-5", className)}>
			<div className="min-w-0 flex-1">
				<Heading className="font-semibold text-ink-900">{title}</Heading>
				{subtitle && <p className="mt-0.5 text-sm text-ink-600">{subtitle}</p>}
			</div>
			{action}
		</div>
	);
}

/** Horizontal bar for credit usage, target achievement and similar ratios. Over 100% turns the tone up. */
export function Meter({ value, marker, tone = "primary", className, label, size = "md" }: { value: number; marker?: number; tone?: "primary" | "ok" | "hold" | "bad" | "auto"; className?: string; label: string; size?: "sm" | "md" }) {
	const pctValue = Math.max(0, Math.min(1, value));
	const resolved = tone === "auto" ? (value > 1 ? "bad" : value >= 0.85 ? "hold" : "ok") : tone;
	const color = { primary: "bg-primary-700", ok: "bg-ok-600", hold: "bg-hold-500", bad: "bg-bad-600" }[resolved];
	return (
		<div
			className={clsx("relative w-full overflow-hidden rounded-full bg-ink-100", size === "sm" ? "h-1.5" : "h-2.5", className)}
			role="meter"
			aria-label={label}
			aria-valuemin={0}
			aria-valuemax={100}
			aria-valuenow={Math.round(value * 100)}
		>
			<div className={clsx("h-full rounded-full transition-[width] duration-500 ease-out", color)} style={{ width: `${pctValue * 100}%` }} />
			{marker !== undefined && <div className="absolute inset-y-0 w-0.5 bg-ink-900/70" style={{ left: `${Math.min(1, Math.max(0, marker)) * 100}%` }} aria-hidden />}
		</div>
	);
}

export function Empty({ icon, title, body, action, className }: { icon: ReactNode; title: string; body?: ReactNode; action?: ReactNode; className?: string }) {
	return (
		<div className={clsx("flex flex-col items-center justify-center px-6 py-12 text-center", className)}>
			<div className="grid size-12 place-items-center rounded-xl bg-primary-50 text-primary-700 ring-1 ring-primary-100">{icon}</div>
			<p className="mt-4 font-semibold text-ink-900">{title}</p>
			{body && <p className="mt-1 max-w-sm text-ink-600">{body}</p>}
			{action && <div className="mt-5">{action}</div>}
		</div>
	);
}

export function PageHeader({ title, eyebrow, description, actions, className }: { title: ReactNode; eyebrow?: ReactNode; description?: ReactNode; actions?: ReactNode; className?: string }) {
	return (
		<div className={clsx("flex flex-col gap-3 md:flex-row md:items-end md:justify-between", className)}>
			<div className="min-w-0">
				{eyebrow && <p className="mb-1 text-sm font-medium text-primary-700">{eyebrow}</p>}
				<h1 className="text-title font-semibold text-ink-900">{title}</h1>
				{description && <p className="mt-1 max-w-2xl text-ink-600">{description}</p>}
			</div>
			{actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
		</div>
	);
}

export function Avatar({ name, className, tone = "primary" }: { name: string; className?: string; tone?: "primary" | "ok" | "hold" | "neutral" }) {
	const color = { primary: "bg-primary-100 text-primary-800", ok: "bg-ok-100 text-ok-800", hold: "bg-hold-100 text-hold-800", neutral: "bg-ink-100 text-ink-700" }[tone];
	return (
		<span className={clsx("grid size-8 shrink-0 place-items-center rounded-full text-xs font-semibold", color, className)} aria-hidden>
			{initials(name)}
		</span>
	);
}

export function KeyValues({ items, className, columns = 2 }: { items: { label: string; value: ReactNode }[]; className?: string; columns?: 1 | 2 | 3 }) {
	return (
		<dl className={clsx("grid gap-x-6 gap-y-3", columns === 1 ? "grid-cols-1" : columns === 2 ? "grid-cols-2" : "grid-cols-2 lg:grid-cols-3", className)}>
			{items.map((item) => (
				<div key={item.label} className="min-w-0">
					<dt className="text-sm text-ink-600">{item.label}</dt>
					<dd className="mt-0.5 break-words font-medium text-ink-900">{item.value}</dd>
				</div>
			))}
		</dl>
	);
}

/** Route-backed tabs: each tab is a link so screens can be opened directly. */
export function TabLinks({ tabs, label, className }: { tabs: { to: string; label: string; count?: number; end?: boolean }[]; label: string; className?: string }) {
	return (
		<nav aria-label={label} className={clsx("scroll-thin -mx-4 overflow-x-auto px-4 md:mx-0 md:px-0", className)}>
			<div className="flex min-w-max gap-1 border-b border-ink-200">
				{tabs.map((tab) => (
					<NavLink
						key={tab.to}
						to={tab.to}
						end={tab.end}
						className={({ isActive }) =>
							clsx(
								"-mb-px inline-flex h-11 items-center gap-2 border-b-2 px-3 font-medium transition-colors duration-150 md:h-10",
								isActive ? "border-primary-700 text-primary-800" : "border-transparent text-ink-600 hover:border-ink-300 hover:text-ink-900",
							)
						}
					>
						{tab.label}
						{tab.count !== undefined && <span className="num rounded-full bg-ink-100 px-1.5 text-xs text-ink-700">{tab.count}</span>}
					</NavLink>
				))}
			</div>
		</nav>
	);
}

/** Button-backed tabs for state inside one screen. */
export function Segmented<T extends string>({ value, onChange, options, label, className }: { value: T; onChange: (value: T) => void; options: { value: T; label: string }[]; label: string; className?: string }) {
	return (
		<div role="radiogroup" aria-label={label} className={clsx("inline-flex rounded-lg bg-ink-100 p-0.5", className)}>
			{options.map((option) => (
				<button
					key={option.value}
					type="button"
					role="radio"
					aria-checked={value === option.value}
					onClick={() => onChange(option.value)}
					className={clsx(
						"h-10 rounded-md px-3 text-sm font-medium transition-[background-color,color,box-shadow] duration-150 md:h-8",
						value === option.value ? "bg-white text-ink-900 shadow-card" : "text-ink-600 hover:text-ink-900",
					)}
				>
					{option.label}
				</button>
			))}
		</div>
	);
}

/** Anchored popover panel that closes on outside click and Escape. */
export function Popover({ open, onClose, children, className, label }: { open: boolean; onClose: () => void; children: ReactNode; className?: string; label: string }) {
	const ref = useRef<HTMLDivElement>(null);
	useEffect(() => {
		if (!open) return;
		const onDown = (event: PointerEvent) => {
			const root = ref.current?.parentElement;
			if (root && !root.contains(event.target as Node)) onClose();
		};
		const onKey = (event: KeyboardEvent) => {
			if (event.key === "Escape") onClose();
		};
		document.addEventListener("pointerdown", onDown);
		document.addEventListener("keydown", onKey);
		return () => {
			document.removeEventListener("pointerdown", onDown);
			document.removeEventListener("keydown", onKey);
		};
	}, [open, onClose]);
	if (!open) return null;
	return (
		<div ref={ref} role="dialog" aria-label={label} className={clsx("absolute right-0 top-full z-40 mt-2 origin-top-right animate-pop-in rounded-xl bg-white shadow-pop ring-1 ring-ink-200", className)}>
			{children}
		</div>
	);
}

export const th = "sticky top-0 z-10 whitespace-nowrap border-b border-ink-200 bg-ink-50/95 px-3 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-ink-600 backdrop-blur first:pl-4 last:pr-4 md:first:pl-5 md:last:pr-5";
export const td = "whitespace-nowrap border-b border-ink-100 px-3 py-2.5 first:pl-4 last:pr-4 md:first:pl-5 md:last:pr-5";
