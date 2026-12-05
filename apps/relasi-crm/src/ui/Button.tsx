import clsx from "clsx";
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { Link, type LinkProps } from "react-router";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "success";
export type ButtonSize = "sm" | "md";

const VARIANTS: Record<ButtonVariant, string> = {
	primary:
		"bg-brand-600 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.14),0_1px_2px_rgb(15_23_42/0.12)] hover:bg-brand-700 active:bg-brand-800",
	secondary: "border border-line bg-surface text-fg shadow-card hover:bg-hover hover:border-line-strong active:bg-sunken",
	ghost: "text-muted hover:bg-hover hover:text-fg active:bg-sunken",
	danger: "bg-rose-600 text-white hover:bg-rose-700 active:bg-rose-800",
	success: "bg-emerald-600 text-white hover:bg-emerald-700 active:bg-emerald-800",
};

/* Dense on mouse, 44 px on touch screens. */
const SIZES: Record<ButtonSize, string> = {
	sm: "h-8 gap-1.5 px-2.5 text-xs pointer-coarse:h-11 pointer-coarse:px-3 pointer-coarse:text-sm",
	md: "h-9 gap-2 px-3.5 text-sm pointer-coarse:h-11 pointer-coarse:px-4",
};

export function buttonClass(variant: ButtonVariant = "secondary", size: ButtonSize = "md", extra?: string): string {
	return clsx(
		"inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap rounded-md font-medium transition-[background-color,border-color,color,box-shadow,transform] duration-150 ease-[var(--ease-soft)] active:translate-y-px disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
		VARIANTS[variant],
		SIZES[size],
		extra,
	);
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
	variant?: ButtonVariant;
	size?: ButtonSize;
	icon?: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
	{ variant = "secondary", size = "md", icon, className, children, type = "button", ...rest },
	ref,
) {
	return (
		<button ref={ref} type={type} className={buttonClass(variant, size, className)} {...rest}>
			{icon}
			{children}
		</button>
	);
});

export interface ButtonLinkProps extends LinkProps {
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

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
	label: string;
	variant?: "ghost" | "secondary";
	size?: "sm" | "md";
}

/** Square icon-only button with an accessible name. */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
	{ label, variant = "ghost", size = "md", className, children, type = "button", ...rest },
	ref,
) {
	return (
		<button
			ref={ref}
			type={type}
			aria-label={label}
			title={label}
			className={clsx(
				"relative inline-grid shrink-0 place-items-center rounded-md transition-colors duration-150 active:translate-y-px disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-[18px]",
				size === "md" ? "size-9 pointer-coarse:size-11" : "size-8 pointer-coarse:size-11",
				variant === "ghost"
					? "text-muted hover:bg-hover hover:text-fg active:bg-sunken"
					: "border border-line bg-surface text-muted shadow-card hover:bg-hover hover:text-fg",
				className,
			)}
			{...rest}
		>
			{children}
		</button>
	);
});
