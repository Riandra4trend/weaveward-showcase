import clsx from "clsx";
import { LoaderCircle } from "lucide-react";
import { type ButtonHTMLAttributes, forwardRef, type ReactNode } from "react";
import { Link, type LinkProps } from "react-router";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "success" | "hold" | "quiet";
export type ButtonSize = "sm" | "md" | "lg" | "icon";

const VARIANT: Record<ButtonVariant, string> = {
	primary: "bg-primary-800 text-white shadow-card hover:bg-primary-900 active:bg-primary-950 disabled:bg-ink-300",
	secondary: "bg-white text-ink-800 ring-1 ring-inset ring-ink-200 shadow-card hover:bg-ink-50 hover:ring-ink-300 active:bg-ink-100 disabled:text-ink-400",
	ghost: "text-ink-700 hover:bg-ink-100 active:bg-ink-200 disabled:text-ink-400",
	quiet: "text-primary-700 hover:bg-primary-50 active:bg-primary-100 disabled:text-ink-400",
	danger: "bg-white text-bad-700 ring-1 ring-inset ring-bad-200 hover:bg-bad-50 active:bg-bad-100 disabled:text-ink-400",
	success: "bg-ok-700 text-white shadow-card hover:bg-ok-800 active:bg-ok-800 disabled:bg-ink-300",
	hold: "bg-hold-700 text-white shadow-card hover:bg-hold-800 active:bg-hold-800 disabled:bg-ink-300",
};

/** Touch layouts get 44 px targets; iPad and laptop get the denser desktop size. */
const SIZE: Record<ButtonSize, string> = {
	sm: "h-10 md:h-8 px-3 text-sm gap-1.5 rounded-md",
	md: "h-11 md:h-9 px-3.5 text-[15px] md:text-sm gap-2 rounded-md",
	lg: "h-12 md:h-11 px-5 text-base gap-2 rounded-lg",
	icon: "size-11 md:size-9 rounded-md justify-center",
};

export function buttonClass(variant: ButtonVariant = "secondary", size: ButtonSize = "md", extra?: string): string {
	return clsx(
		"inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap font-medium transition-[background-color,box-shadow,color,transform] duration-150 ease-out active:translate-y-px disabled:pointer-events-none disabled:shadow-none",
		VARIANT[variant],
		SIZE[size],
		extra,
	);
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
	variant?: ButtonVariant;
	size?: ButtonSize;
	icon?: ReactNode;
	loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
	{ variant = "secondary", size = "md", icon, loading, className, children, type = "button", disabled, ...rest },
	ref,
) {
	return (
		<button ref={ref} type={type} className={buttonClass(variant, size, className)} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
			{loading ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : icon}
			{children}
		</button>
	);
});

interface ButtonLinkProps extends LinkProps {
	variant?: ButtonVariant;
	size?: ButtonSize;
	icon?: ReactNode;
}

export function ButtonLink({ variant = "secondary", size = "md", icon, className, children, ...rest }: ButtonLinkProps) {
	return (
		<Link className={buttonClass(variant, size, typeof className === "string" ? className : undefined)} {...rest}>
			{icon}
			{children}
		</Link>
	);
}
