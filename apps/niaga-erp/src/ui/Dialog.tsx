import clsx from "clsx";
import { X } from "lucide-react";
import { type ReactNode, useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Keeps Tab inside `container`, closes on Escape and gives focus back to the opener when it unmounts. */
export function useFocusTrap(open: boolean, container: React.RefObject<HTMLElement | null>, onClose: () => void) {
	const onCloseRef = useRef(onClose);
	onCloseRef.current = onClose;
	useEffect(() => {
		if (!open) return;
		const opener = document.activeElement as HTMLElement | null;
		const node = container.current;
		// Focus the field marked data-autofocus, otherwise the panel itself so screen readers start at the title.
		const first = node?.querySelector<HTMLElement>("[data-autofocus]") ?? node;
		first?.focus({ preventScroll: true });
		const onKey = (event: KeyboardEvent) => {
			if (event.key === "Escape") {
				event.stopPropagation();
				onCloseRef.current();
				return;
			}
			if (event.key !== "Tab" || !node) return;
			const items = Array.from(node.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.offsetParent !== null);
			if (!items.length) return;
			const head = items[0];
			const tail = items[items.length - 1];
			if (event.shiftKey && document.activeElement === head) {
				event.preventDefault();
				tail?.focus();
			} else if (!event.shiftKey && document.activeElement === tail) {
				event.preventDefault();
				head?.focus();
			}
		};
		document.addEventListener("keydown", onKey);
		const overflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		return () => {
			document.removeEventListener("keydown", onKey);
			document.body.style.overflow = overflow;
			opener?.focus?.({ preventScroll: true });
		};
	}, [open, container]);
}

interface DialogProps {
	open: boolean;
	onClose: () => void;
	title: ReactNode;
	description?: ReactNode;
	children: ReactNode;
	footer?: ReactNode;
	size?: "sm" | "md" | "lg" | "xl";
	/** "center" is a sheet from the bottom on phones and a centred dialog from iPad up; "right" slides in from the right. */
	placement?: "center" | "right";
}

const WIDTH = { sm: "md:max-w-md", md: "md:max-w-xl", lg: "md:max-w-3xl", xl: "md:max-w-5xl" };

export function Dialog({ open, onClose, title, description, children, footer, size = "md", placement = "center" }: DialogProps) {
	const panel = useRef<HTMLDivElement>(null);
	const titleId = useId();
	const descriptionId = useId();
	useFocusTrap(open, panel, onClose);
	if (!open) return null;
	return createPortal(
		<div className={clsx("fixed inset-0 z-50 flex", placement === "right" ? "justify-end" : "items-end justify-center md:items-center md:p-6")}>
			<div className="absolute inset-0 animate-fade-in bg-ink-950/45 backdrop-blur-[2px]" onClick={onClose} aria-hidden />
			<div
				ref={panel}
				role="dialog"
				aria-modal="true"
				tabIndex={-1}
				aria-labelledby={titleId}
				aria-describedby={description ? descriptionId : undefined}
				className={clsx(
					"relative flex w-full flex-col bg-white shadow-overlay outline-none",
					placement === "right"
						? "h-full max-w-xl animate-sheet-right"
						: clsx("max-h-[92dvh] animate-sheet-up rounded-t-2xl md:animate-pop-in md:rounded-xl", WIDTH[size]),
				)}
			>
				{placement === "center" && <div className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-ink-200 md:hidden" aria-hidden />}
				<header className="flex items-start gap-3 border-b border-ink-100 px-5 pb-4 pt-4 md:px-6 md:pt-5">
					<div className="min-w-0 flex-1">
						<h2 id={titleId} className="text-lg font-semibold tracking-tight text-ink-900">
							{title}
						</h2>
						{description && (
							<p id={descriptionId} className="mt-1 text-ink-600">
								{description}
							</p>
						)}
					</div>
					<button type="button" onClick={onClose} className="-mr-2 -mt-1 grid size-11 place-items-center rounded-md text-ink-500 hover:bg-ink-100 hover:text-ink-900 md:size-9" aria-label="Close">
						<X className="size-5" aria-hidden />
					</button>
				</header>
				<div className="scroll-thin min-h-0 flex-1 overflow-y-auto px-5 py-4 md:px-6 md:py-5">{children}</div>
				{footer && <footer className="safe-bottom flex flex-wrap items-center justify-end gap-2 border-t border-ink-100 bg-ink-50/60 px-5 py-3 md:px-6">{footer}</footer>}
			</div>
		</div>,
		document.body,
	);
}
