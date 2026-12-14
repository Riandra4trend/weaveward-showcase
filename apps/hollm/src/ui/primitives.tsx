import { clsx } from "clsx";
import { Check, ChevronDown, Eye, EyeOff, type LucideIcon } from "lucide-react";
import { type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes, useId, useState, useSyncExternalStore } from "react";
import { Link, type LinkProps } from "react-router";
import type { ImageKey } from "../db/schema";
import { rp } from "../lib/format";
import { IMAGE_ALT, PRODUCT_IMAGE } from "../lib/images";

export const MQ = {
	md: "(min-width: 46.5rem)",
	lg: "(min-width: 64rem)",
	xl: "(min-width: 80rem)",
} as const;

export function useMediaQuery(query: string): boolean {
	return useSyncExternalStore(
		(notify) => {
			const list = window.matchMedia(query);
			list.addEventListener("change", notify);
			return () => list.removeEventListener("change", notify);
		},
		() => window.matchMedia(query).matches,
		() => false,
	);
}

/** Lucide icon at the design system size: 22 px, 1.6 stroke, 1.9 and Sage when active. */
export function Ico({ icon: Icon, active, size = 22, className }: { icon: LucideIcon; active?: boolean; size?: number; className?: string }) {
	return <Icon aria-hidden size={size} strokeWidth={active ? 1.9 : 1.6} className={clsx("shrink-0", active && "text-sage", className)} />;
}

/* ------------------------------------------------------------------ buttons */

export type ButtonVariant = "primary" | "outline" | "dark" | "caramel" | "soft" | "ghost" | "danger" | "wa";
export type ButtonSize = "sm" | "md" | "lg";

const VARIANT: Record<ButtonVariant, string> = {
	primary: "bg-sage text-white hover:bg-sage-dark active:bg-sage-dark disabled:bg-sand disabled:text-muted-ink",
	outline: "border border-ink bg-white text-ink hover:bg-cream disabled:border-line disabled:text-muted-ink",
	dark: "bg-ink text-white hover:bg-black disabled:bg-sand disabled:text-muted-ink",
	caramel: "bg-caramel-ink text-white hover:bg-[#744a2b] disabled:bg-sand disabled:text-muted-ink",
	soft: "bg-sage-light text-sage-dark hover:bg-[#d5dcca]",
	ghost: "text-ink hover:bg-cream",
	danger: "border border-error text-error-ink bg-white hover:bg-error-light",
	wa: "bg-wa text-white hover:bg-[#146b39]",
};

const SIZE: Record<ButtonSize, string> = {
	sm: "h-9 px-3.5 text-[11px] tracking-[0.1em]",
	md: "h-11 px-5 t-button",
	lg: "h-12 px-6 t-button",
};

export function buttonClass(variant: ButtonVariant = "primary", size: ButtonSize = "lg", className?: string): string {
	return clsx(
		"inline-flex shrink-0 select-none items-center justify-center gap-2.5 rounded-control font-semibold uppercase transition-colors disabled:cursor-not-allowed",
		VARIANT[variant],
		SIZE[size],
		className,
	);
}

export function Button({ variant = "primary", size = "lg", className, type = "button", ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; size?: ButtonSize }) {
	return <button type={type} className={buttonClass(variant, size, className)} {...rest} />;
}

export function ButtonLink({ variant = "primary", size = "lg", className, ...rest }: LinkProps & { variant?: ButtonVariant; size?: ButtonSize }) {
	return <Link className={buttonClass(variant, size, className)} {...rest} />;
}

/** Square icon button with a 44 px hit area. */
export function IconButton({ label, icon, badge, className, active, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string; icon: LucideIcon; badge?: number; active?: boolean }) {
	return (
		<button type="button" aria-label={label} className={clsx("relative grid size-11 shrink-0 place-items-center rounded-full text-ink transition-colors hover:bg-cream", className)} {...rest}>
			<Ico icon={icon} active={active} />
			{badge ? <CountBadge value={badge} /> : null}
		</button>
	);
}

export function IconLink({ label, icon, badge, className, ...rest }: LinkProps & { label: string; icon: LucideIcon; badge?: number }) {
	return (
		<Link aria-label={label} className={clsx("relative grid size-11 shrink-0 place-items-center rounded-full text-ink transition-colors hover:bg-cream", className)} {...rest}>
			<Ico icon={icon} />
			{badge ? <CountBadge value={badge} /> : null}
		</Link>
	);
}

export function CountBadge({ value, className }: { value: number; className?: string }) {
	return (
		<span aria-hidden className={clsx("absolute top-1 right-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-caramel-ink px-1 text-[9.5px] leading-none font-semibold text-white", className)}>
			{value > 99 ? "99+" : value}
		</span>
	);
}

/* ------------------------------------------------------------------ form fields */

export function FieldLabel({ htmlFor, children, className }: { htmlFor?: string; children: ReactNode; className?: string }) {
	return (
		<label htmlFor={htmlFor} className={clsx("t-label mb-2 block text-muted-ink", className)}>
			{children}
		</label>
	);
}

const inputBase = "w-full rounded-control border bg-white px-4 text-[15px] text-ink outline-none transition-colors placeholder:text-muted focus:border-sage-dark focus-visible:outline-none";

export function TextField({ label, error, hint, className, inputClassName, type = "text", ...rest }: InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string; hint?: string; inputClassName?: string }) {
	const id = useId();
	const [reveal, setReveal] = useState(false);
	const isPassword = type === "password";
	const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
	return (
		<div className={className}>
			<FieldLabel htmlFor={id}>{label}</FieldLabel>
			<div className="relative">
				<input
					id={id}
					type={isPassword && reveal ? "text" : type}
					aria-invalid={error ? true : undefined}
					aria-describedby={describedBy}
					className={clsx(inputBase, "h-12", error ? "border-error" : "border-line", isPassword && "pr-12", inputClassName)}
					{...rest}
				/>
				{isPassword && (
					<button type="button" onClick={() => setReveal((value) => !value)} aria-label={reveal ? "Sembunyikan password" : "Tampilkan password"} className="absolute top-0.5 right-0.5 grid size-11 place-items-center text-muted-ink hover:text-ink">
						<Ico icon={reveal ? EyeOff : Eye} size={20} />
					</button>
				)}
			</div>
			{error ? (
				<p id={`${id}-error`} className="t-body-sm mt-1.5 text-error-ink">
					{error}
				</p>
			) : hint ? (
				<p id={`${id}-hint`} className="t-body-sm mt-1.5 text-muted-ink">
					{hint}
				</p>
			) : null}
		</div>
	);
}

export function TextArea({ label, error, className, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; error?: string }) {
	const id = useId();
	return (
		<div className={className}>
			<FieldLabel htmlFor={id}>{label}</FieldLabel>
			<textarea id={id} aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-error` : undefined} className={clsx(inputBase, "min-h-24 resize-y py-3 leading-6", error ? "border-error" : "border-line")} {...rest} />
			{error && (
				<p id={`${id}-error`} className="t-body-sm mt-1.5 text-error-ink">
					{error}
				</p>
			)}
		</div>
	);
}

export function SelectField({ label, error, className, children, ...rest }: SelectHTMLAttributes<HTMLSelectElement> & { label: string; error?: string }) {
	const id = useId();
	return (
		<div className={className}>
			<FieldLabel htmlFor={id}>{label}</FieldLabel>
			<div className="relative">
				<select id={id} aria-invalid={error ? true : undefined} className={clsx(inputBase, "h-12 appearance-none pr-11", error ? "border-error" : "border-line")} {...rest}>
					{children}
				</select>
				<ChevronDown aria-hidden strokeWidth={1.6} className="pointer-events-none absolute top-1/2 right-4 size-5 -translate-y-1/2 text-muted-ink" />
			</div>
			{error && <p className="t-body-sm mt-1.5 text-error-ink">{error}</p>}
		</div>
	);
}

/** Sage square checkbox. The native input stays for keyboard and screen readers. */
export function Checkbox({ checked, onChange, label, className, labelClassName, disabled, srLabel }: { checked: boolean; onChange: (checked: boolean) => void; label?: ReactNode; className?: string; labelClassName?: string; disabled?: boolean; srLabel?: string }) {
	return (
		<label className={clsx("inline-flex min-h-11 cursor-pointer items-center gap-3", disabled && "cursor-not-allowed opacity-50", className)}>
			<span className="relative grid size-6 shrink-0 place-items-center">
				<input type="checkbox" checked={checked} disabled={disabled} aria-label={srLabel} onChange={(event) => onChange(event.target.checked)} className="peer absolute inset-0 m-0 size-full cursor-pointer appearance-none rounded-[3px] border border-[#b9b3a6] bg-white checked:border-sage checked:bg-sage focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage-dark disabled:cursor-not-allowed" />
				<Check aria-hidden strokeWidth={2.4} className="pointer-events-none relative size-3.5 text-white opacity-0 peer-checked:opacity-100" />
			</span>
			{label && <span className={clsx("t-body text-ink", labelClassName)}>{label}</span>}
		</label>
	);
}

export function Radio({ checked, onChange, name, label, className, description }: { checked: boolean; onChange: () => void; name: string; label: ReactNode; className?: string; description?: ReactNode }) {
	return (
		<label className={clsx("inline-flex min-h-11 cursor-pointer items-center gap-3", className)}>
			<input type="radio" name={name} checked={checked} onChange={onChange} className="peer sr-only" />
			<span aria-hidden className="grid size-[22px] shrink-0 place-items-center rounded-full border border-[#b9b3a6] bg-white peer-checked:border-sage peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-sage-dark">
				<span className={clsx("size-2.5 rounded-full", checked ? "bg-sage" : "bg-transparent")} />
			</span>
			<span className="min-w-0">
				<span className="t-body block text-ink">{label}</span>
				{description && <span className="t-body-sm block text-muted-ink">{description}</span>}
			</span>
		</label>
	);
}

/** Visual radio dot for card-style options whose input is elsewhere. */
export function RadioDot({ checked }: { checked: boolean }) {
	return (
		<span aria-hidden className={clsx("grid size-[22px] shrink-0 place-items-center rounded-full border bg-white", checked ? "border-sage" : "border-[#b9b3a6]")}>
			<span className={clsx("size-2.5 rounded-full", checked ? "bg-sage" : "bg-transparent")} />
		</span>
	);
}

export function Toggle({ checked, onChange, label, srOnlyLabel, disabled, className }: { checked: boolean; onChange: (checked: boolean) => void; label: string; srOnlyLabel?: boolean; disabled?: boolean; className?: string }) {
	return (
		<button
			type="button"
			role="switch"
			aria-checked={checked}
			aria-label={srOnlyLabel ? label : undefined}
			disabled={disabled}
			onClick={() => onChange(!checked)}
			className={clsx("inline-flex min-h-11 shrink-0 items-center gap-3 disabled:cursor-not-allowed disabled:opacity-50", className)}
		>
			{!srOnlyLabel && <span className="t-body text-ink">{label}</span>}
			<span aria-hidden className={clsx("relative h-[30px] w-[50px] shrink-0 rounded-full transition-colors", checked ? "bg-sage" : "bg-sand")}>
				<span className={clsx("absolute top-[3px] left-0 size-6 rounded-full bg-white shadow-[0_1px_3px_rgb(43_42_38/0.25)] transition-transform", checked ? "translate-x-[23px]" : "translate-x-[3px]")} />
			</span>
		</button>
	);
}

/* ------------------------------------------------------------------ chips and badges */

export function Chip({ active, className, children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { active?: boolean }) {
	return (
		<button
			type="button"
			aria-pressed={active}
			className={clsx(
				"inline-flex h-9 shrink-0 items-center gap-1.5 rounded-chip border px-4 text-[13.5px] whitespace-nowrap transition-colors",
				active ? "border-sage bg-sage font-semibold text-white" : "border-line bg-white text-ink hover:border-[#cfc7b6]",
				className,
			)}
			{...rest}
		>
			{children}
		</button>
	);
}

export type BadgeTone = "sage" | "caramel" | "error" | "neutral" | "dark" | "outline";

const BADGE: Record<BadgeTone, string> = {
	sage: "bg-sage-light text-sage-dark",
	caramel: "bg-caramel-light text-caramel-ink",
	error: "bg-error-light text-error-ink",
	neutral: "bg-cream text-muted-ink",
	dark: "bg-ink text-white",
	outline: "border border-line bg-white text-muted-ink",
};

export function Badge({ tone = "sage", children, className }: { tone?: BadgeTone; children: ReactNode; className?: string }) {
	return <span className={clsx("inline-flex h-6 shrink-0 items-center rounded-chip px-2.5 text-[11.5px] font-semibold whitespace-nowrap", BADGE[tone], className)}>{children}</span>;
}

/* ------------------------------------------------------------------ brand and product imagery */

export function Wordmark({ tone = "ink", sub, size = "md", className }: { tone?: "ink" | "cream" | "sage" | "white"; sub?: string; size?: "sm" | "md" | "lg" | "xl"; className?: string }) {
	const color = tone === "cream" ? "text-cream" : tone === "sage" ? "text-sage-dark" : tone === "white" ? "text-white" : "text-ink";
	const sizes = { sm: "text-[22px] leading-6", md: "text-[28px] leading-8", lg: "text-[34px] leading-10", xl: "text-[60px] leading-[64px]" };
	return (
		<span className={clsx("inline-flex flex-col items-center", color, className)}>
			<span className={clsx("font-serif font-medium tracking-[0.18em] [margin-right:-0.18em]", sizes[size])}>HOLLM</span>
			{sub && <span className={clsx("mt-1.5 text-[10px] font-medium tracking-[0.38em] [margin-right:-0.38em]", tone === "cream" || tone === "white" ? "text-white" : "text-muted-ink", size === "xl" && "mt-4 text-[13px] tracking-[0.42em]")}>{sub}</span>}
		</span>
	);
}

/** The product illustration on its cream tile. `view` gives the gallery its five angles of the same part. */
export function ProductImage({ image, alt, className, view = 0, eager }: { image: ImageKey; alt?: string; className?: string; view?: number; eager?: boolean }) {
	const transforms = ["", "scale-x-[-1]", "scale-[1.7] origin-[78%_55%]", "rotate-[-14deg] scale-110", "scale-[1.35] origin-[30%_60%]"];
	const isPhoto = image === "machine";
	return (
		<span className={clsx("relative block overflow-hidden bg-tile", className)}>
			<img
				src={PRODUCT_IMAGE[image]}
				alt={alt ?? IMAGE_ALT[image]}
				width={isPhoto ? 900 : 130}
				height={isPhoto ? 675 : 169}
				loading={eager ? "eager" : "lazy"}
				decoding="async"
				className={clsx("absolute inset-0 size-full object-cover transition-transform duration-300", transforms[view % transforms.length], isPhoto && view === 0 && "object-[40%_50%]")}
			/>
		</span>
	);
}

export function PriceLine({ price, compareAt, size = "md", className }: { price: number; compareAt?: number; size?: "md" | "lg"; className?: string }) {
	const discounted = compareAt !== undefined && compareAt > price;
	return (
		<span className={clsx("inline-flex flex-wrap items-baseline gap-x-2", className)}>
			<span className={clsx("money font-semibold", size === "lg" ? "text-[22px] leading-7" : "t-price", discounted ? "text-caramel-ink" : "text-ink")}>{rp(price)}</span>
			{discounted && (
				<s className={clsx("money text-muted-ink", size === "lg" ? "text-[15px]" : "text-[12px]")}>
					<span className="sr-only">Harga sebelumnya </span>
					{rp(compareAt)}
				</s>
			)}
		</span>
	);
}

export function discountPct(price: number, compareAt?: number): number {
	return compareAt && compareAt > price ? Math.round(((compareAt - price) / compareAt) * 100) : 0;
}

/* ------------------------------------------------------------------ states */

export function EmptyState({ icon, title, children, action, className }: { icon: LucideIcon; title: string; children?: ReactNode; action?: ReactNode; className?: string }) {
	const Icon = icon;
	return (
		<div className={clsx("flex flex-col items-center px-6 py-12 text-center", className)}>
			<span className="grid size-16 place-items-center rounded-full bg-sage-light text-sage-dark">
				<Icon aria-hidden size={26} strokeWidth={1.6} />
			</span>
			<h2 className="t-h4 mt-5 text-ink">{title}</h2>
			{children && <p className="t-body mt-2 max-w-sm text-muted-ink">{children}</p>}
			{action && <div className="mt-6">{action}</div>}
		</div>
	);
}

export function InfoBox({ icon, children, tone = "cream", className, trailing }: { icon: LucideIcon; children: ReactNode; tone?: "cream" | "caramel" | "sage"; className?: string; trailing?: ReactNode }) {
	const tones = { cream: "bg-cream text-ink", caramel: "bg-caramel-light text-ink", sage: "bg-sage-light text-ink" };
	return (
		<div className={clsx("flex items-center gap-3 rounded-card px-4 py-3.5", tones[tone], className)}>
			<Ico icon={icon} size={20} className={tone === "caramel" ? "text-caramel-ink" : "text-muted-ink"} />
			<div className="t-body min-w-0 flex-1">{children}</div>
			{trailing}
		</div>
	);
}

export function Skeleton({ className }: { className?: string }) {
	return <div aria-hidden className={clsx("skeleton", className)} />;
}

export function Stars({ rating, className }: { rating: number; className?: string }) {
	return (
		<span className={clsx("inline-flex items-center gap-0.5 text-caramel", className)} role="img" aria-label={`Rating ${rating.toLocaleString("id-ID")} dari 5`}>
			{[0, 1, 2, 3, 4].map((index) => (
				<svg key={index} viewBox="0 0 20 20" aria-hidden className="size-3.5" fill={index < Math.round(rating) ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.4}>
					<path d="m10 2.6 2.3 4.7 5.1.7-3.7 3.6.9 5.1L10 14.3l-4.6 2.4.9-5.1L2.6 8l5.1-.7Z" strokeLinejoin="round" />
				</svg>
			))}
		</span>
	);
}
