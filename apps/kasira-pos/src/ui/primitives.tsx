import { clsx } from "clsx";
import type { LucideIcon } from "lucide-react";
import {
	type ButtonHTMLAttributes,
	type InputHTMLAttributes,
	type ReactNode,
	type SelectHTMLAttributes,
	type TextareaHTMLAttributes,
	forwardRef,
	useId,
	useMemo,
	useSyncExternalStore,
} from "react";
import { initials } from "../lib/format";
import { photoUrl } from "../lib/photos";

export { clsx };

/* Buttons */

type Variant = "primary" | "secondary" | "ghost" | "danger" | "soft" | "dark";
type Size = "sm" | "md" | "lg" | "xl";

const VARIANT: Record<Variant, string> = {
	primary: "bg-brand-strong text-white shadow-sm hover:bg-brand-deep active:bg-[#064e3b] disabled:bg-slate-300 disabled:text-slate-600",
	secondary: "border border-line-strong bg-white text-ink-2 shadow-xs hover:bg-slate-50 hover:border-slate-400 active:bg-slate-100 disabled:text-slate-400",
	ghost: "text-ink-2 hover:bg-slate-100 active:bg-slate-200 disabled:text-slate-400",
	danger: "bg-danger text-white shadow-sm hover:bg-[#991b1b] active:bg-[#7f1d1d] disabled:bg-slate-300",
	soft: "bg-brand-soft text-brand-deep hover:bg-brand-tint active:bg-[#a7f3d0] disabled:text-slate-400",
	dark: "bg-ink text-white hover:bg-slate-800 active:bg-slate-950",
};

const SIZE: Record<Size, string> = {
	sm: "h-10 xl:h-9 px-3 text-sm gap-1.5 rounded-control",
	md: "h-11 xl:h-10 px-4 text-[15px] xl:text-sm gap-2 rounded-control",
	lg: "h-12 px-5 text-base gap-2 rounded-control",
	xl: "h-14 px-6 text-lg gap-2.5 rounded-xl",
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
	variant?: Variant;
	size?: Size;
	icon?: LucideIcon;
	iconRight?: LucideIcon;
	block?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
	{ variant = "secondary", size = "md", icon: Icon, iconRight: IconRight, block, className, children, type = "button", ...rest },
	ref,
) {
	return (
		<button
			ref={ref}
			type={type}
			className={clsx(
				"inline-flex shrink-0 select-none items-center justify-center font-semibold whitespace-nowrap transition-[background-color,border-color,color,transform,box-shadow] duration-150 ease-[var(--ease-standard)] active:scale-[0.98] disabled:active:scale-100",
				VARIANT[variant],
				SIZE[size],
				block && "w-full",
				className,
			)}
			{...rest}
		>
			{Icon && <Icon aria-hidden className={clsx("shrink-0", size === "xl" ? "size-5" : "size-[18px]")} strokeWidth={2} />}
			{children}
			{IconRight && <IconRight aria-hidden className="size-[18px] shrink-0" strokeWidth={2} />}
		</button>
	);
});

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
	icon: LucideIcon;
	label: string;
	variant?: Variant;
	size?: "sm" | "md" | "lg";
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
	{ icon: Icon, label, variant = "ghost", size = "md", className, type = "button", ...rest },
	ref,
) {
	return (
		<button
			ref={ref}
			type={type}
			aria-label={label}
			title={label}
			className={clsx(
				"inline-flex shrink-0 items-center justify-center rounded-control transition-[background-color,color,transform] duration-150 active:scale-95",
				VARIANT[variant],
				size === "sm" && "size-10 xl:size-9",
				size === "md" && "size-11 xl:size-10",
				size === "lg" && "size-12",
				className,
			)}
			{...rest}
		>
			<Icon aria-hidden className="size-5" strokeWidth={2} />
		</button>
	);
});

/* Badges */

type Tone = "neutral" | "brand" | "warn" | "danger" | "info" | "dark";
const TONE: Record<Tone, string> = {
	neutral: "bg-slate-100 text-ink-2 ring-slate-200",
	brand: "bg-brand-soft text-brand-deep ring-brand-tint",
	warn: "bg-warn-soft text-[#92400e] ring-amber-200",
	danger: "bg-danger-soft text-danger ring-red-200",
	info: "bg-info-soft text-info ring-blue-200",
	dark: "bg-ink text-white ring-ink",
};

export function Badge({ tone = "neutral", children, className, dot }: { tone?: Tone; children: ReactNode; className?: string; dot?: boolean }) {
	return (
		<span className={clsx("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ring-1 ring-inset", TONE[tone], className)}>
			{dot && <span aria-hidden className="size-1.5 rounded-full bg-current" />}
			{children}
		</span>
	);
}

/* Layout blocks */

export function Card({ children, className, as: Tag = "section", ...rest }: { children: ReactNode; className?: string; as?: "section" | "div" | "article"; "aria-labelledby"?: string }) {
	return (
		<Tag className={clsx("rounded-card border border-line bg-surface shadow-card", className)} {...rest}>
			{children}
		</Tag>
	);
}

export function CardHeader({ title, description, action, id, icon: Icon }: { title: string; description?: ReactNode; action?: ReactNode; id?: string; icon?: LucideIcon }) {
	return (
		<div className="flex items-start justify-between gap-3 px-4 pt-4 md:px-5 md:pt-5">
			<div className="min-w-0">
				<h2 id={id} className="flex items-center gap-2 text-base font-semibold text-ink">
					{Icon && <Icon aria-hidden className="size-[18px] text-brand" />}
					{title}
				</h2>
				{description && <p className="mt-0.5 text-sm text-ink-3">{description}</p>}
			</div>
			{action}
		</div>
	);
}

export function PageHeader({ title, description, actions, eyebrow }: { title: string; description?: ReactNode; actions?: ReactNode; eyebrow?: ReactNode }) {
	return (
		<div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
			<div className="min-w-0">
				{eyebrow && <div className="mb-1 text-sm font-medium text-ink-3">{eyebrow}</div>}
				<h1 className="text-display font-bold tracking-tight text-ink">{title}</h1>
				{description && <p className="mt-1.5 max-w-2xl text-[15px] text-ink-3">{description}</p>}
			</div>
			{actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
		</div>
	);
}

export function Stat({
	label,
	value,
	hint,
	icon: Icon,
	trend,
	className,
}: {
	label: string;
	value: ReactNode;
	hint?: ReactNode;
	icon?: LucideIcon;
	trend?: { value: number; label?: string };
	className?: string;
}) {
	const up = (trend?.value ?? 0) >= 0;
	return (
		<Card as="div" className={clsx("p-4 md:p-5", className)}>
			<div className="flex items-center justify-between gap-2">
				<p className="text-sm font-medium text-ink-3">{label}</p>
				{Icon && (
					<span className="grid size-9 place-items-center rounded-lg bg-brand-soft text-brand-strong">
						<Icon aria-hidden className="size-[18px]" />
					</span>
				)}
			</div>
			<p className="money mt-2 text-kpi font-bold text-ink">{value}</p>
			<div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px]">
				{trend && (
					<span className={clsx("inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 font-semibold", up ? "bg-brand-soft text-brand-deep" : "bg-danger-soft text-danger")}>
						<span aria-hidden>{up ? "\u2191" : "\u2193"}</span>
						{Math.abs(trend.value * 100).toFixed(1).replace(".", ",")}%
					</span>
				)}
				{hint && <span className="text-ink-3">{hint}</span>}
			</div>
		</Card>
	);
}

export function EmptyState({
	icon: Icon,
	title,
	children,
	action,
	className,
}: {
	icon: LucideIcon;
	title: string;
	children?: ReactNode;
	action?: ReactNode;
	className?: string;
}) {
	return (
		<div className={clsx("flex flex-col items-center px-6 py-12 text-center", className)}>
			<div className="relative mb-4 grid size-16 place-items-center">
				<span aria-hidden className="absolute inset-0 rounded-2xl bg-brand-soft" />
				<span aria-hidden className="absolute inset-2 rotate-6 rounded-xl border border-dashed border-brand/40" />
				<Icon aria-hidden className="relative size-7 text-brand-strong" />
			</div>
			<p className="text-base font-semibold text-ink">{title}</p>
			{children && <div className="mt-1 max-w-sm text-sm text-ink-3">{children}</div>}
			{action && <div className="mt-5">{action}</div>}
		</div>
	);
}

export function Skeleton({ className }: { className?: string }) {
	return <div aria-hidden className={clsx("skeleton", className)} />;
}

/** Keyboard hint. `laptopOnly` hides it below 1280 px, where the register is used by touch. */
export function Kbd({ children, className, laptopOnly }: { children: ReactNode; className?: string; laptopOnly?: boolean }) {
	return (
		<kbd
			className={clsx(
				"h-5 min-w-5 items-center justify-center rounded border border-current/25 px-1 font-sans text-[11px] font-semibold",
				laptopOnly ? "hidden xl:inline-flex" : "inline-flex",
				className,
			)}
		>
			{children}
		</kbd>
	);
}

export function Avatar({ name, className, tone = "brand" }: { name: string; className?: string; tone?: "brand" | "dark" | "light" }) {
	return (
		<span
			aria-hidden
			className={clsx(
				"inline-grid shrink-0 place-items-center rounded-full font-semibold",
				tone === "brand" && "bg-brand-tint text-brand-deep",
				tone === "dark" && "bg-slate-700 text-white",
				tone === "light" && "bg-slate-100 text-ink-2",
				className ?? "size-9 text-sm",
			)}
		>
			{initials(name)}
		</span>
	);
}

/**
 * Product photo, or a designed tile in the category colour when the item has no photo.
 * Pass `decorative` when a surrounding control already names the product.
 */
export function ProductThumb({
	photo,
	name,
	color,
	className,
	eager,
	decorative,
}: {
	photo?: string;
	name: string;
	color: string;
	className?: string;
	eager?: boolean;
	decorative?: boolean;
}) {
	const url = photoUrl(photo);
	if (url) {
		return (
			<img
				src={url}
				alt={decorative ? "" : name}
				width={320}
				height={320}
				loading={eager ? "eager" : "lazy"}
				decoding="async"
				className={clsx("object-cover", className)}
			/>
		);
	}
	return (
		<div
			role={decorative ? undefined : "img"}
			aria-label={decorative ? undefined : name}
			aria-hidden={decorative || undefined}
			className={clsx("relative grid place-items-center overflow-hidden [container-type:inline-size]", className)}
			style={{ background: `linear-gradient(135deg, ${color} 0%, color-mix(in srgb, ${color} 70%, #0f172a) 100%)` }}
		>
			<svg aria-hidden viewBox="0 0 100 100" className="absolute inset-0 size-full opacity-[0.14]" preserveAspectRatio="none">
				<defs>
					<pattern id={`dots-${color.slice(1)}`} width="10" height="10" patternUnits="userSpaceOnUse">
						<circle cx="2" cy="2" r="1.2" fill="#fff" />
					</pattern>
				</defs>
				<rect width="100" height="100" fill={`url(#dots-${color.slice(1)})`} />
			</svg>
			<span className="relative text-[clamp(1rem,30cqi,2rem)] font-bold tracking-tight text-white/95">{initials(name)}</span>
		</div>
	);
}

/* Form fields */

export function Field({
	label,
	hint,
	error,
	children,
	className,
	htmlFor,
}: {
	label: string;
	hint?: ReactNode;
	error?: string;
	children: ReactNode;
	className?: string;
	htmlFor?: string;
}) {
	return (
		<div className={clsx("flex flex-col gap-1.5", className)}>
			<label htmlFor={htmlFor} className="text-sm font-medium text-ink-2">
				{label}
			</label>
			{children}
			{error ? (
				<p className="text-[13px] font-medium text-danger" role="alert">
					{error}
				</p>
			) : (
				hint && <p className="text-[13px] text-ink-4">{hint}</p>
			)}
		</div>
	);
}

const CONTROL =
	"w-full rounded-control border border-line-strong bg-white px-3 text-base text-ink shadow-xs transition-[border-color,box-shadow] duration-150 placeholder:text-ink-4 hover:border-slate-400 focus:border-brand focus:ring-3 focus:ring-brand/20 focus:outline-none disabled:bg-slate-50 disabled:text-ink-4 xl:text-[15px] aria-invalid:border-danger aria-invalid:ring-danger/15";

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }>(function Input({ className, invalid, ...rest }, ref) {
	return <input ref={ref} aria-invalid={invalid || undefined} className={clsx(CONTROL, "h-11 xl:h-10", className)} {...rest} />;
});

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(function Select({ className, children, ...rest }, ref) {
	return (
		<select
			ref={ref}
			className={clsx(
				CONTROL,
				"h-11 appearance-none bg-[length:16px] bg-[right_0.75rem_center] bg-no-repeat pr-9 xl:h-10",
				"bg-[url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23475569' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")]",
				className,
			)}
			{...rest}
		>
			{children}
		</select>
	);
});

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(function Textarea({ className, ...rest }, ref) {
	return <textarea ref={ref} className={clsx(CONTROL, "min-h-20 py-2.5", className)} {...rest} />;
});

/** Rupiah input that keeps a number and shows thousands separators. */
export function MoneyInput({
	value,
	onChange,
	id,
	className,
	invalid,
	autoFocus,
	"aria-label": ariaLabel,
}: {
	value: number;
	onChange: (value: number) => void;
	id?: string;
	className?: string;
	invalid?: boolean;
	autoFocus?: boolean;
	"aria-label"?: string;
}) {
	return (
		<div className={clsx("relative", className)}>
			<span aria-hidden className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm font-semibold text-ink-4">
				Rp
			</span>
			<input
				id={id}
				inputMode="numeric"
				autoFocus={autoFocus}
				aria-label={ariaLabel}
				aria-invalid={invalid || undefined}
				className={clsx(CONTROL, "money h-11 pl-10 text-right font-semibold xl:h-10")}
				value={value ? value.toLocaleString("id-ID") : ""}
				placeholder="0"
				onChange={(event) => onChange(Number(event.target.value.replace(/\D/g, "")) || 0)}
			/>
		</div>
	);
}

export function Switch({ checked, onChange, label, description, disabled }: { checked: boolean; onChange: (value: boolean) => void; label: string; description?: ReactNode; disabled?: boolean }) {
	const id = useId();
	return (
		<div className="flex items-start justify-between gap-4">
			<div className="min-w-0">
				<label htmlFor={id} className="text-[15px] font-medium text-ink">
					{label}
				</label>
				{description && <p className="text-[13px] text-ink-3">{description}</p>}
			</div>
			<button
				id={id}
				type="button"
				role="switch"
				aria-checked={checked}
				disabled={disabled}
				onClick={() => onChange(!checked)}
				className={clsx(
					"relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors duration-200 disabled:opacity-50",
					checked ? "bg-brand-strong" : "bg-slate-300",
				)}
			>
				<span className={clsx("inline-block size-5 rounded-full bg-white shadow transition-transform duration-200 ease-[var(--ease-out-quart)]", checked ? "translate-x-6" : "translate-x-1")} />
			</button>
		</div>
	);
}

/** Segmented control: a radio group styled as pills. */
export function Segmented<T extends string>({
	value,
	onChange,
	options,
	label,
	size = "md",
	className,
}: {
	value: T;
	onChange: (value: T) => void;
	options: { value: T; label: ReactNode; icon?: LucideIcon }[];
	label: string;
	size?: "md" | "lg";
	className?: string;
}) {
	return (
		<div role="radiogroup" aria-label={label} className={clsx("inline-flex rounded-[10px] bg-slate-100 p-1", className)}>
			{options.map((option) => {
				const active = option.value === value;
				const Icon = option.icon;
				return (
					<button
						key={option.value}
						type="button"
						role="radio"
						aria-checked={active}
						onClick={() => onChange(option.value)}
						className={clsx(
							"inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 font-semibold whitespace-nowrap transition-[background-color,color,box-shadow] duration-150",
							size === "lg" ? "h-11 text-[15px]" : "h-9 text-sm",
							active ? "bg-white text-ink shadow-sm" : "text-ink-3 hover:text-ink",
						)}
					>
						{Icon && <Icon aria-hidden className="size-4" />}
						{option.label}
					</button>
				);
			})}
		</div>
	);
}

/** Underlined tabs for page sections. */
export function Tabs<T extends string>({ value, onChange, tabs, label }: { value: T; onChange: (value: T) => void; tabs: { value: T; label: string; count?: number }[]; label: string }) {
	return (
		<div role="tablist" aria-label={label} className="no-scrollbar -mx-4 flex gap-1 overflow-x-auto border-b border-line px-4 md:mx-0 md:px-0">
			{tabs.map((tab) => {
				const active = tab.value === value;
				return (
					<button
						key={tab.value}
						type="button"
						role="tab"
						aria-selected={active}
						onClick={() => onChange(tab.value)}
						className={clsx(
							"relative inline-flex h-11 shrink-0 items-center gap-2 px-3 text-[15px] font-semibold whitespace-nowrap transition-colors",
							active ? "text-brand-deep" : "text-ink-3 hover:text-ink",
						)}
					>
						{tab.label}
						{tab.count !== undefined && (
							<span className={clsx("rounded-full px-1.5 text-xs", active ? "bg-brand-soft text-brand-deep" : "bg-slate-100 text-ink-3")}>{tab.count}</span>
						)}
						<span aria-hidden className={clsx("absolute inset-x-2 -bottom-px h-0.5 rounded-full transition-colors", active ? "bg-brand" : "bg-transparent")} />
					</button>
				);
			})}
		</div>
	);
}

/** Small search box with an icon. */
export function SearchInput({ value, onChange, placeholder, label, className, inputRef }: { value: string; onChange: (value: string) => void; placeholder: string; label: string; className?: string; inputRef?: React.Ref<HTMLInputElement> }) {
	return (
		<div className={clsx("relative", className)}>
			<svg aria-hidden viewBox="0 0 24 24" className="pointer-events-none absolute top-1/2 left-3 size-[18px] -translate-y-1/2 text-ink-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
				<circle cx="11" cy="11" r="7" />
				<path d="m20 20-3.5-3.5" />
			</svg>
			<input ref={inputRef} type="search" aria-label={label} placeholder={placeholder} value={value} onChange={(event) => onChange(event.target.value)} className={clsx(CONTROL, "h-11 pl-10 xl:h-10")} />
		</div>
	);
}

/* Media queries */

function subscribeMedia(query: string) {
	return (callback: () => void) => {
		const list = window.matchMedia(query);
		list.addEventListener("change", callback);
		return () => list.removeEventListener("change", callback);
	};
}

export function useMediaQuery(query: string): boolean {
	const subscribe = useMemo(() => subscribeMedia(query), [query]);
	return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
}

export const MQ = {
	md: "(min-width: 46.5rem)",
	lg: "(min-width: 64rem)",
	xl: "(min-width: 80rem)",
} as const;
