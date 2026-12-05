import { clsx } from "clsx";
import { Check } from "lucide-react";
import { type KeyboardEvent, type ReactNode, useEffect, useId, useRef, useState } from "react";

export interface MenuItem {
	key: string;
	label: ReactNode;
	description?: ReactNode;
	icon?: ReactNode;
	checked?: boolean;
	disabled?: boolean;
	onSelect: () => void;
	/** Draw a divider above this item. */
	separator?: boolean;
	heading?: string;
}

/**
 * Button plus popup menu following the WAI-ARIA menu button pattern: arrow keys move,
 * Enter or Space selects, Escape closes and returns focus to the button.
 */
export function MenuButton({
	label,
	button,
	items,
	align = "end",
	className,
	buttonClassName,
	header,
	placement = "bottom",
}: {
	label: string;
	button: ReactNode;
	items: MenuItem[];
	align?: "start" | "end";
	className?: string;
	buttonClassName?: string;
	header?: ReactNode;
	placement?: "bottom" | "top";
}) {
	const [open, setOpen] = useState(false);
	const [active, setActive] = useState(0);
	const buttonRef = useRef<HTMLButtonElement>(null);
	const menuRef = useRef<HTMLDivElement>(null);
	const id = useId();
	const enabled = items.map((item, index) => (item.disabled ? -1 : index)).filter((index) => index >= 0);

	useEffect(() => {
		if (!open) return;
		const onPointer = (event: PointerEvent) => {
			if (!menuRef.current?.contains(event.target as Node) && !buttonRef.current?.contains(event.target as Node)) setOpen(false);
		};
		document.addEventListener("pointerdown", onPointer);
		return () => document.removeEventListener("pointerdown", onPointer);
	}, [open]);

	useEffect(() => {
		if (open) menuRef.current?.querySelectorAll<HTMLElement>("[role^=menuitem]")[active]?.focus();
	}, [open, active]);

	const close = (focusButton = true) => {
		setOpen(false);
		if (focusButton) buttonRef.current?.focus();
	};

	const onMenuKey = (event: KeyboardEvent) => {
		const position = enabled.indexOf(active);
		if (event.key === "ArrowDown") {
			event.preventDefault();
			setActive(enabled[(position + 1) % enabled.length] ?? 0);
		} else if (event.key === "ArrowUp") {
			event.preventDefault();
			setActive(enabled[(position - 1 + enabled.length) % enabled.length] ?? 0);
		} else if (event.key === "Home") {
			event.preventDefault();
			setActive(enabled[0] ?? 0);
		} else if (event.key === "End") {
			event.preventDefault();
			setActive(enabled[enabled.length - 1] ?? 0);
		} else if (event.key === "Escape") {
			event.preventDefault();
			event.stopPropagation();
			close();
		} else if (event.key === "Tab") {
			setOpen(false);
		}
	};

	return (
		<div className={clsx("relative", className)}>
			<button
				ref={buttonRef}
				type="button"
				aria-haspopup="menu"
				aria-expanded={open}
				aria-controls={open ? id : undefined}
				aria-label={label}
				className={buttonClassName}
				onClick={() => {
					setActive(Math.max(0, items.findIndex((item) => item.checked)) || (enabled[0] ?? 0));
					setOpen((value) => !value);
				}}
				onKeyDown={(event) => {
					if (event.key === "ArrowDown" || event.key === "ArrowUp") {
						event.preventDefault();
						setActive(event.key === "ArrowDown" ? (enabled[0] ?? 0) : (enabled[enabled.length - 1] ?? 0));
						setOpen(true);
					}
				}}
			>
				{button}
			</button>
			{open && (
				<div
					ref={menuRef}
					id={id}
					role="menu"
					aria-label={label}
					onKeyDown={onMenuKey}
					className={clsx(
						"absolute z-50 w-72 max-w-[calc(100vw-1.5rem)] animate-toast-in rounded-xl border border-line bg-white p-1.5 shadow-overlay",
						align === "end" ? "right-0" : "left-0",
						placement === "bottom" ? "top-full mt-2" : "bottom-full mb-2",
					)}
				>
					{header}
					{items.map((item, index) => (
						<div key={item.key}>
							{item.separator && <div role="separator" className="my-1.5 h-px bg-line" />}
							{item.heading && <p className="px-3 pt-2 pb-1 text-xs font-semibold tracking-wide text-ink-4 uppercase">{item.heading}</p>}
							<button
								type="button"
								role={item.checked === undefined ? "menuitem" : "menuitemradio"}
								aria-checked={item.checked === undefined ? undefined : item.checked}
								disabled={item.disabled}
								tabIndex={index === active ? 0 : -1}
								onMouseEnter={() => !item.disabled && setActive(index)}
								onClick={() => {
									item.onSelect();
									close(false);
								}}
								className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-[15px] text-ink outline-none hover:bg-slate-100 focus-visible:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-[-2px] disabled:opacity-50 xl:text-sm"
							>
								{item.icon && <span className="shrink-0 text-ink-3">{item.icon}</span>}
								<span className="min-w-0 flex-1">
									<span className="block font-medium">{item.label}</span>
									{item.description && <span className="block text-[13px] text-ink-3">{item.description}</span>}
								</span>
								{item.checked && <Check aria-hidden className="size-4 shrink-0 text-brand-strong" />}
							</button>
						</div>
					))}
				</div>
			)}
		</div>
	);
}
