import clsx from "clsx";
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

export interface MenuItem {
	label: ReactNode;
	icon?: ReactNode;
	onSelect: () => void;
	danger?: boolean;
	checked?: boolean;
	disabled?: boolean;
	hint?: ReactNode;
}

export interface MenuSection {
	label?: string;
	items: MenuItem[];
}

interface TriggerProps {
	ref: React.RefObject<HTMLButtonElement | null>;
	id: string;
	"aria-haspopup": "menu" | "dialog";
	"aria-expanded": boolean;
	"aria-controls": string;
	onClick: () => void;
	onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
}

function useDismiss(open: boolean, close: () => void, refs: React.RefObject<HTMLElement | null>[]) {
	useEffect(() => {
		if (!open) return;
		const onPointer = (event: PointerEvent) => {
			if (refs.some((ref) => ref.current?.contains(event.target as Node))) return;
			close();
		};
		const onKey = (event: globalThis.KeyboardEvent) => {
			if (event.key === "Escape") close();
		};
		document.addEventListener("pointerdown", onPointer);
		document.addEventListener("keydown", onKey);
		return () => {
			document.removeEventListener("pointerdown", onPointer);
			document.removeEventListener("keydown", onKey);
		};
	}, [open, close, refs]);
}

/** Dropdown menu: arrow keys move, Enter selects, Escape closes and returns focus to the trigger. */
export function Menu({
	trigger,
	sections,
	align = "end",
	side = "bottom",
	className,
	width = "w-60",
}: {
	trigger: (props: TriggerProps) => ReactNode;
	sections: MenuSection[];
	align?: "start" | "end";
	side?: "bottom" | "top";
	className?: string;
	width?: string;
}) {
	const [open, setOpen] = useState(false);
	const triggerRef = useRef<HTMLButtonElement>(null);
	const panelRef = useRef<HTMLDivElement>(null);
	const id = useId();
	const close = useRef(() => setOpen(false)).current;
	const refs = useRef([triggerRef, panelRef]).current;
	useDismiss(open, close, refs);

	const focusItem = (index: number) => {
		const items = panelRef.current?.querySelectorAll<HTMLButtonElement>('[role^="menuitem"]:not([disabled])');
		if (!items?.length) return;
		items[(index + items.length) % items.length]?.focus();
	};
	useEffect(() => {
		if (open) requestAnimationFrame(() => focusItem(0));
	}, [open]);

	const onPanelKey = (event: KeyboardEvent<HTMLDivElement>) => {
		const items = Array.from(panelRef.current?.querySelectorAll<HTMLButtonElement>('[role^="menuitem"]:not([disabled])') ?? []);
		const index = items.indexOf(document.activeElement as HTMLButtonElement);
		if (event.key === "ArrowDown") {
			event.preventDefault();
			focusItem(index + 1);
		} else if (event.key === "ArrowUp") {
			event.preventDefault();
			focusItem(index - 1);
		} else if (event.key === "Home") {
			event.preventDefault();
			focusItem(0);
		} else if (event.key === "End") {
			event.preventDefault();
			focusItem(items.length - 1);
		} else if (event.key === "Escape") {
			event.preventDefault();
			setOpen(false);
			triggerRef.current?.focus();
		} else if (event.key === "Tab") {
			setOpen(false);
		}
	};

	return (
		<div className={clsx("relative", className)}>
			{trigger({
				ref: triggerRef,
				id: `${id}-trigger`,
				"aria-haspopup": "menu",
				"aria-expanded": open,
				"aria-controls": `${id}-menu`,
				onClick: () => setOpen((v) => !v),
				onKeyDown: (event) => {
					if (event.key === "ArrowDown" || event.key === "ArrowUp") {
						event.preventDefault();
						setOpen(true);
					}
				},
			})}
			{open ? (
				<div
					ref={panelRef}
					id={`${id}-menu`}
					role="menu"
					aria-labelledby={`${id}-trigger`}
					onKeyDown={onPanelKey}
					className={clsx(
						"absolute z-50 max-h-[70dvh] animate-pop-in overflow-y-auto rounded-lg border border-line bg-surface p-1 shadow-pop scrollbar-thin",
						align === "end" ? "right-0" : "left-0",
						side === "bottom" ? "top-full mt-1.5" : "bottom-full mb-1.5",
						width,
					)}
				>
					{sections.map((section, s) => (
						<div key={s} role="group" aria-label={section.label} className={clsx(s > 0 && "mt-1 border-t border-line pt-1")}>
							{section.label ? <p className="px-2.5 pb-1 pt-1.5 text-2xs font-semibold uppercase tracking-wider text-subtle">{section.label}</p> : null}
							{section.items.map((item, i) => (
								<button
									key={i}
									type="button"
									role={item.checked === undefined ? "menuitem" : "menuitemradio"}
									aria-checked={item.checked}
									disabled={item.disabled}
									onClick={() => {
										setOpen(false);
										triggerRef.current?.focus();
										item.onSelect();
									}}
									className={clsx(
										"flex min-h-9 w-full items-center gap-2.5 rounded-md px-2.5 text-left text-sm outline-none transition-colors pointer-coarse:min-h-11 [&_svg]:size-4 [&_svg]:shrink-0",
										item.danger ? "text-danger hover:bg-danger-soft focus-visible:bg-danger-soft" : "text-fg hover:bg-hover focus-visible:bg-hover",
										"disabled:opacity-50",
									)}
								>
									{item.icon ? <span className="text-subtle">{item.icon}</span> : null}
									<span className="min-w-0 flex-1 truncate">{item.label}</span>
									{item.hint ? <span className="text-xs text-subtle">{item.hint}</span> : null}
									{item.checked ? <span className="size-1.5 rounded-full bg-brand-600 dark:bg-brand-400" aria-hidden /> : null}
								</button>
							))}
						</div>
					))}
				</div>
			) : null}
		</div>
	);
}

/** Non-menu popover (notifications): a labelled region that closes on outside click and Escape. */
export function Popover({
	trigger,
	children,
	label,
	align = "end",
	width = "w-[min(92vw,380px)]",
	open,
	onOpenChange,
}: {
	trigger: (props: TriggerProps) => ReactNode;
	children: ReactNode;
	label: string;
	align?: "start" | "end";
	width?: string;
	open: boolean;
	onOpenChange: (open: boolean) => void;
}) {
	const triggerRef = useRef<HTMLButtonElement>(null);
	const panelRef = useRef<HTMLDivElement>(null);
	const id = useId();
	const closeRef = useRef(onOpenChange);
	closeRef.current = onOpenChange;
	const close = useRef(() => closeRef.current(false)).current;
	const refs = useRef([triggerRef, panelRef]).current;
	useDismiss(open, close, refs);
	return (
		<div className="relative">
			{trigger({
				ref: triggerRef,
				id: `${id}-trigger`,
				"aria-haspopup": "dialog",
				"aria-expanded": open,
				"aria-controls": `${id}-panel`,
				onClick: () => onOpenChange(!open),
				onKeyDown: () => undefined,
			})}
			{open ? (
				<div
					ref={panelRef}
					id={`${id}-panel`}
					role="dialog"
					aria-label={label}
					onKeyDown={(event) => {
						if (event.key === "Escape") triggerRef.current?.focus();
					}}
					className={clsx("absolute top-full z-50 mt-2 animate-pop-in overflow-hidden rounded-xl border border-line bg-surface shadow-pop", align === "end" ? "right-0" : "left-0", width)}
				>
					{children}
				</div>
			) : null}
		</div>
	);
}
