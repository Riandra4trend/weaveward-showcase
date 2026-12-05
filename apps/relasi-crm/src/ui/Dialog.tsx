import clsx from "clsx";
import { X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { IconButton } from "./Button";

interface BaseProps {
	open: boolean;
	onClose: () => void;
	title: ReactNode;
	description?: ReactNode;
	children?: ReactNode;
	footer?: ReactNode;
	/** Accessible name when the visible title is not plain text. */
	ariaLabel?: string;
	initialFocus?: string;
}

/**
 * Native <dialog> with showModal(): the rest of the page is inert (focus is trapped),
 * Escape closes, a backdrop click closes, and focus returns to the opener.
 */
function useModal(open: boolean, onClose: () => void, initialFocus?: string) {
	const ref = useRef<HTMLDialogElement>(null);
	const opener = useRef<Element | null>(null);
	useEffect(() => {
		const dialog = ref.current;
		if (!dialog) return;
		if (open && !dialog.open) {
			opener.current = document.activeElement;
			dialog.showModal();
			const target = initialFocus ? dialog.querySelector<HTMLElement>(initialFocus) : null;
			(target ?? dialog.querySelector<HTMLElement>("[data-autofocus], input, select, textarea"))?.focus();
		} else if (!open && dialog.open) {
			dialog.close();
		}
	}, [open, initialFocus]);
	useEffect(() => {
		const dialog = ref.current;
		if (!dialog) return;
		const handleClose = () => {
			if (opener.current instanceof HTMLElement && opener.current.isConnected) opener.current.focus();
		};
		dialog.addEventListener("close", handleClose);
		return () => dialog.removeEventListener("close", handleClose);
	}, []);
	const bind = {
		ref,
		onCancel: (event: React.SyntheticEvent) => {
			event.preventDefault();
			onClose();
		},
		onMouseDown: (event: React.MouseEvent<HTMLDialogElement>) => {
			if (event.target === event.currentTarget) onClose();
		},
	};
	return bind;
}

export interface DialogProps extends BaseProps {
	size?: "sm" | "md" | "lg" | "xl";
}

const WIDTHS = { sm: "md:max-w-md", md: "md:max-w-lg", lg: "md:max-w-2xl", xl: "md:max-w-4xl" };

/** Centered on tablet and laptop, a bottom sheet on phones. */
export function Dialog({ open, onClose, title, description, children, footer, size = "md", ariaLabel, initialFocus }: DialogProps) {
	const bind = useModal(open, onClose, initialFocus);
	const titleId = useId();
	const descId = useId();
	return (
		<dialog
			{...bind}
			aria-labelledby={ariaLabel ? undefined : titleId}
			aria-label={ariaLabel}
			aria-describedby={description ? descId : undefined}
			className={clsx(
				"fixed inset-x-0 bottom-0 top-auto m-0 hidden open:flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-2xl border border-line bg-surface p-0 text-fg shadow-overlay",
				"open:animate-sheet-up md:inset-0 md:m-auto md:h-fit md:max-h-[86dvh] md:rounded-xl md:open:animate-pop-in",
				WIDTHS[size],
			)}
		>
			{open ? (
				<>
					<div className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-line-strong md:hidden" aria-hidden />
					<header className="flex shrink-0 items-start gap-3 border-b border-line px-5 pb-4 pt-3 md:pt-5">
						<div className="min-w-0 flex-1">
							<h2 id={titleId} className="text-base font-semibold tracking-tight text-fg">
								{title}
							</h2>
							{description ? (
								<p id={descId} className="mt-1 text-sm text-muted">
									{description}
								</p>
							) : null}
						</div>
						<IconButton label="Close dialog" onClick={onClose} className="-mr-2 -mt-1">
							<X aria-hidden />
						</IconButton>
					</header>
					<div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 scrollbar-thin">{children}</div>
					{footer ? (
						<footer className="flex shrink-0 flex-col-reverse gap-2 border-t border-line bg-sunken/60 px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:flex-row md:justify-end">
							{footer}
						</footer>
					) : null}
				</>
			) : null}
		</dialog>
	);
}

export interface DrawerProps extends BaseProps {
	side?: "left" | "right";
	width?: string;
}

/** Full-height side sheet: mobile navigation, filters, previews. */
export function Drawer({ open, onClose, title, description, children, footer, side = "right", width = "w-[min(92vw,420px)]", ariaLabel, initialFocus }: DrawerProps) {
	const bind = useModal(open, onClose, initialFocus);
	const titleId = useId();
	return (
		<dialog
			{...bind}
			aria-labelledby={ariaLabel ? undefined : titleId}
			aria-label={ariaLabel}
			className={clsx(
				"fixed inset-y-0 m-0 hidden open:flex h-dvh max-h-none flex-col border-line bg-surface p-0 text-fg shadow-overlay",
				side === "left" ? "left-0 right-auto border-r open:animate-sheet-left" : "left-auto right-0 border-l open:animate-sheet-right",
				width,
			)}
		>
			{open ? (
				<>
					<header className="flex shrink-0 items-start gap-3 border-b border-line px-5 py-4">
						<div className="min-w-0 flex-1">
							<h2 id={titleId} className="text-base font-semibold tracking-tight">
								{title}
							</h2>
							{description ? <p className="mt-1 text-sm text-muted">{description}</p> : null}
						</div>
						<IconButton label="Close panel" onClick={onClose} className="-mr-2 -mt-1">
							<X aria-hidden />
						</IconButton>
					</header>
					<div className="min-h-0 flex-1 overflow-y-auto scrollbar-thin">{children}</div>
					{footer ? <footer className="flex shrink-0 gap-2 border-t border-line px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">{footer}</footer> : null}
				</>
			) : null}
		</dialog>
	);
}
