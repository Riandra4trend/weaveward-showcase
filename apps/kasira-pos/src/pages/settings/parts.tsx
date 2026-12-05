import { Check } from "lucide-react";
import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";
import { Button, clsx, Input } from "../../ui/primitives";

/** Save and discard row at the bottom of a settings card. */
export function FormFooter({ dirty, saving, onDiscard, saveLabel = "Save changes", note }: { dirty: boolean; saving?: boolean; onDiscard: () => void; saveLabel?: string; note?: ReactNode }) {
	return (
		<div className="flex flex-col-reverse gap-3 border-t border-line bg-slate-50/70 px-4 py-3 sm:flex-row sm:items-center sm:justify-between md:px-5">
			<p className="text-[13px] text-ink-3" aria-live="polite">
				{note ?? (dirty ? "You have unsaved changes" : "All changes saved")}
			</p>
			<div className="flex gap-2">
				<Button variant="ghost" onClick={onDiscard} disabled={!dirty || saving} className="flex-1 sm:flex-none">
					Discard
				</Button>
				<Button type="submit" variant="primary" icon={Check} disabled={!dirty || saving} className="flex-1 sm:flex-none">
					{saving ? "Saving" : saveLabel}
				</Button>
			</div>
		</div>
	);
}

/** Number input with a trailing unit such as % or points. */
export const UnitInput = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { unit: string; invalid?: boolean }>(function UnitInput({ unit, className, ...rest }, ref) {
	return (
		<div className={clsx("relative", className)}>
			<Input ref={ref} inputMode="decimal" className="money pr-14 text-right font-semibold" {...rest} />
			<span aria-hidden className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm font-semibold text-ink-4">
				{unit}
			</span>
		</div>
	);
});

/** Styled native checkbox; the label is visible or screen-reader only. */
export function Checkbox({
	checked,
	onChange,
	label,
	disabled,
	hideLabel,
	description,
	className,
}: {
	checked: boolean;
	onChange: (value: boolean) => void;
	label: string;
	disabled?: boolean;
	hideLabel?: boolean;
	description?: ReactNode;
	className?: string;
}) {
	return (
		<label className={clsx("group inline-flex min-h-11 items-center gap-3", disabled ? "cursor-not-allowed" : "cursor-pointer", className)}>
			<span className="relative grid size-6 shrink-0 place-items-center">
				<input
					type="checkbox"
					checked={checked}
					disabled={disabled}
					onChange={(event) => onChange(event.target.checked)}
					className="peer size-6 cursor-[inherit] appearance-none rounded-md border-2 border-line-strong bg-white transition-colors checked:border-brand-strong checked:bg-brand-strong hover:border-slate-400 checked:hover:bg-brand-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:border-slate-300 disabled:checked:border-slate-400 disabled:checked:bg-slate-400"
				/>
				<Check aria-hidden strokeWidth={3} className="pointer-events-none absolute size-4 text-white opacity-0 peer-checked:opacity-100" />
			</span>
			<span className={clsx(hideLabel && "sr-only")}>
				<span className="block text-[15px] text-ink">{label}</span>
				{description && <span className="block text-[13px] text-ink-3">{description}</span>}
			</span>
		</label>
	);
}

/** Compact switch for table rows, labelled with aria-label. */
export function RowSwitch({ checked, onChange, label, disabled, title }: { checked: boolean; onChange: (value: boolean) => void; label: string; disabled?: boolean; title?: string }) {
	return (
		<button
			type="button"
			role="switch"
			aria-checked={checked}
			aria-label={label}
			title={title}
			disabled={disabled}
			onClick={() => onChange(!checked)}
			className="group grid min-h-11 min-w-11 place-items-center rounded-control disabled:cursor-not-allowed"
		>
			<span className={clsx("relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 group-disabled:opacity-50", checked ? "bg-brand-strong" : "bg-slate-300")}>
				<span className={clsx("inline-block size-[18px] rounded-full bg-white shadow transition-transform duration-200", checked ? "translate-x-[23px]" : "translate-x-[3px]")} />
			</span>
		</button>
	);
}

/** Parses a decimal typed with either a comma or a dot. */
export function parseDecimal(value: string): number {
	return Number(value.replace(",", ".").trim());
}
