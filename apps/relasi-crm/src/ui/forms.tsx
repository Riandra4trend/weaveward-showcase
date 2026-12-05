import clsx from "clsx";
import { Check, ChevronDown, Search } from "lucide-react";
import { forwardRef, useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";

const CONTROL =
	"w-full rounded-md border border-line bg-surface text-sm text-fg shadow-card transition-[border-color,box-shadow] duration-150 placeholder:text-subtle hover:border-line-strong focus:border-brand-500 focus:outline-none focus:ring-3 focus:ring-brand-500/20 disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-rose-500 aria-invalid:ring-rose-500/15";

export interface FieldProps {
	label: ReactNode;
	hint?: ReactNode;
	error?: string | null;
	children: (props: { id: string; "aria-describedby"?: string; "aria-invalid"?: true }) => ReactNode;
	className?: string;
	optional?: boolean;
}

/** Label, control, hint and error wired together with ids. */
export function Field({ label, hint, error, children, className, optional }: FieldProps) {
	const id = useId();
	const hintId = `${id}-hint`;
	const errorId = `${id}-error`;
	const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(" ") || undefined;
	return (
		<div className={clsx("flex flex-col gap-1.5", className)}>
			<label htmlFor={id} className="text-xs font-medium text-muted">
				{label}
				{optional ? <span className="font-normal text-subtle"> (optional)</span> : null}
			</label>
			{children({ id, "aria-describedby": describedBy, "aria-invalid": error ? true : undefined })}
			{hint && !error ? (
				<p id={hintId} className="text-xs text-subtle">
					{hint}
				</p>
			) : null}
			{error ? (
				<p id={errorId} className="text-xs font-medium text-danger">
					{error}
				</p>
			) : null}
		</div>
	);
}

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(function Input({ className, ...rest }, ref) {
	return <input ref={ref} className={clsx(CONTROL, "h-9 px-3 pointer-coarse:h-11", className)} {...rest} />;
});

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(function Textarea({ className, ...rest }, ref) {
	return <textarea ref={ref} className={clsx(CONTROL, "min-h-24 px-3 py-2 leading-relaxed", className)} {...rest} />;
});

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(function Select({ className, children, ...rest }, ref) {
	return (
		<div className={clsx("relative", className)}>
			<select ref={ref} className={clsx(CONTROL, "h-9 appearance-none pl-3 pr-8 pointer-coarse:h-11")} {...rest}>
				{children}
			</select>
			<ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 text-subtle" aria-hidden />
		</div>
	);
});

export interface SearchInputProps extends InputHTMLAttributes<HTMLInputElement> {
	label: string;
}

export function SearchInput({ label, className, ...rest }: SearchInputProps) {
	return (
		<div className={clsx("relative", className)}>
			<Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-subtle" aria-hidden />
			<input type="search" aria-label={label} className={clsx(CONTROL, "h-9 pl-9 pr-3 pointer-coarse:h-11")} {...rest} />
		</div>
	);
}

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
	label?: ReactNode;
	/** Hide the label visually but keep it for screen readers. */
	srLabel?: boolean;
	indeterminate?: boolean;
}

export function Checkbox({ label, srLabel, className, indeterminate, ...rest }: CheckboxProps) {
	return (
		<label className={clsx("group inline-flex cursor-pointer items-center gap-2.5 text-sm text-fg", className)}>
			<span className="relative grid size-5 shrink-0 place-items-center pointer-coarse:size-6">
				<input
					type="checkbox"
					className="peer absolute inset-0 size-full cursor-pointer appearance-none rounded-[5px] border border-line-strong bg-surface transition-colors checked:border-brand-600 checked:bg-brand-600 hover:border-brand-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
					ref={(el) => {
						if (el) el.indeterminate = Boolean(indeterminate);
					}}
					{...rest}
				/>
				<Check className="pointer-events-none relative size-3.5 text-white opacity-0 transition-opacity peer-checked:opacity-100" strokeWidth={3} aria-hidden />
			</span>
			{label ? <span className={srLabel ? "sr-only" : undefined}>{label}</span> : null}
		</label>
	);
}

export interface SwitchProps {
	checked: boolean;
	onChange: (checked: boolean) => void;
	label: string;
	disabled?: boolean;
}

export function Switch({ checked, onChange, label, disabled }: SwitchProps) {
	return (
		<button
			type="button"
			role="switch"
			aria-checked={checked}
			aria-label={label}
			disabled={disabled}
			onClick={() => onChange(!checked)}
			className="group relative inline-flex h-6 w-10 shrink-0 items-center rounded-full p-0.5 transition-colors duration-200 aria-checked:bg-brand-600 bg-line-strong disabled:opacity-50 pointer-coarse:my-2.5"
		>
			<span className="size-5 rounded-full bg-white shadow-sm transition-transform duration-200 ease-[var(--ease-spring)] group-aria-checked:translate-x-4" />
		</button>
	);
}

export interface SegmentedOption<T extends string> {
	value: T;
	label: ReactNode;
	icon?: ReactNode;
}

export interface SegmentedProps<T extends string> {
	value: T;
	onChange: (value: T) => void;
	options: SegmentedOption<T>[];
	label: string;
	className?: string;
}

/** Radio-group style toggle such as Board / List or Week / Month. */
export function Segmented<T extends string>({ value, onChange, options, label, className }: SegmentedProps<T>) {
	return (
		<div role="radiogroup" aria-label={label} className={clsx("inline-flex rounded-lg border border-line bg-sunken p-0.5", className)}>
			{options.map((option) => (
				<button
					key={option.value}
					type="button"
					role="radio"
					aria-checked={value === option.value}
					onClick={() => onChange(option.value)}
					className="inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-xs font-medium text-muted transition-[background-color,color,box-shadow] duration-150 hover:text-fg aria-checked:bg-surface aria-checked:text-fg aria-checked:shadow-card pointer-coarse:h-10 pointer-coarse:text-sm [&_svg]:size-4"
				>
					{option.icon}
					{option.label}
				</button>
			))}
		</div>
	);
}
