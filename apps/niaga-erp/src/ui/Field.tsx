import clsx from "clsx";
import { ChevronDown } from "lucide-react";
import { forwardRef, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes, useId } from "react";

export const controlClass =
	"block w-full rounded-md border-0 bg-white px-3 text-base text-ink-900 ring-1 ring-inset ring-ink-200 transition-shadow duration-150 placeholder:text-ink-500 hover:ring-ink-300 focus:outline-none focus:ring-2 focus:ring-primary-600 disabled:bg-ink-50 disabled:text-ink-500 md:text-sm aria-[invalid=true]:ring-bad-500";

interface FieldProps {
	label: ReactNode;
	hint?: ReactNode;
	error?: string;
	className?: string;
	children: (props: { id: string; "aria-describedby"?: string; "aria-invalid"?: boolean }) => ReactNode;
}

export function Field({ label, hint, error, className, children }: FieldProps) {
	const id = useId();
	const hintId = `${id}-hint`;
	const describedBy = error || hint ? hintId : undefined;
	return (
		<div className={clsx("min-w-0", className)}>
			<label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink-800">
				{label}
			</label>
			{children({ id, "aria-describedby": describedBy, "aria-invalid": error ? true : undefined })}
			{(error || hint) && (
				<p id={hintId} className={clsx("mt-1.5 text-sm", error ? "text-bad-700" : "text-ink-600")}>
					{error ?? hint}
				</p>
			)}
		</div>
	);
}

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(function Input({ className, ...rest }, ref) {
	return <input ref={ref} className={clsx(controlClass, "h-11 md:h-9", className)} {...rest} />;
});

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(function Textarea({ className, ...rest }, ref) {
	return <textarea ref={ref} className={clsx(controlClass, "min-h-24 py-2", className)} {...rest} />;
});

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(function Select({ className, children, ...rest }, ref) {
	return (
		<div className={clsx("relative", className)}>
			<select ref={ref} className={clsx(controlClass, "h-11 appearance-none pr-9 md:h-9")} {...rest}>
				{children}
			</select>
			<ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 text-ink-500" aria-hidden />
		</div>
	);
});

/** Rupiah amount input that shows thousands separators while typing. */
export function MoneyInput({ value, onChange, className, ...rest }: Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange"> & { value: number; onChange: (value: number) => void }) {
	return (
		<div className={clsx("relative", className)}>
			<span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-500">Rp</span>
			<input
				inputMode="numeric"
				className={clsx(controlClass, "num h-11 pl-9 text-right md:h-9")}
				value={value ? value.toLocaleString("id-ID") : ""}
				onChange={(event) => onChange(Number(event.target.value.replace(/\D/g, "")) || 0)}
				{...rest}
			/>
		</div>
	);
}
