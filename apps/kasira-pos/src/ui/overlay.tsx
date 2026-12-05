import { clsx } from "clsx";
import { CheckCircle2, CircleAlert, Info, X } from "lucide-react";
import { createContext, type CSSProperties, type ReactNode, useCallback, useContext, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { MQ, useMediaQuery } from "./primitives";

export type DialogVariant = "center" | "right" | "sheet" | "left" | "responsive" | "responsive-right";

export interface DialogProps {
	open: boolean;
	onClose: () => void;
	title: ReactNode;
	description?: ReactNode;
	children: ReactNode;
	footer?: ReactNode;
	variant?: DialogVariant;
	/** Max width for centre and right panels, for example "40rem". */
	width?: string;
	/** Hide the visible title (it stays available to screen readers). */
	hideTitle?: boolean;
	bodyClassName?: string;
	headerExtra?: ReactNode;
}

/**
 * Native <dialog> with showModal: focus is trapped by the browser, Escape closes, and focus returns
 * to the control that opened it. "responsive" is a bottom sheet on phones and a centred modal above.
 */
export function Dialog({ open, ...rest }: DialogProps) {
	if (!open) return null;
	return <DialogPanel {...rest} />;
}

function DialogPanel({ onClose, title, description, children, footer, variant = "responsive", width, hideTitle, bodyClassName, headerExtra }: Omit<DialogProps, "open">) {
	const ref = useRef<HTMLDialogElement>(null);
	const md = useMediaQuery(MQ.md);
	const titleId = useId();
	const descId = useId();
	const resolved = variant === "responsive" ? (md ? "center" : "sheet") : variant === "responsive-right" ? (md ? "right" : "sheet") : variant;
	const closeRef = useRef(onClose);
	closeRef.current = onClose;

	// Captured during render, before any autoFocus child inside the dialog takes focus
	const [opener] = useState(() => document.activeElement as HTMLElement | null);
	const initialFocus = useRef<HTMLElement | null>(null);

	useLayoutEffect(() => {
		const dialog = ref.current;
		const focused = document.activeElement as HTMLElement | null;
		if (!initialFocus.current && dialog && focused && focused !== opener && dialog.contains(focused)) initialFocus.current = focused;
		if (dialog && !dialog.open) dialog.showModal();
		// showModal focuses the first control (the close button); prefer an autoFocus field, else the dialog itself
		(initialFocus.current ?? dialog)?.focus({ preventScroll: true });
		return () => {
			dialog?.close();
			if (opener && document.contains(opener)) opener.focus({ preventScroll: true });
		};
	}, [opener]);

	return (
		<dialog
			ref={ref}
			tabIndex={-1}
			className="k-dialog outline-none"
			data-variant={resolved}
			aria-labelledby={titleId}
			aria-describedby={description ? descId : undefined}
			style={{ "--dialog-w": width } as CSSProperties}
			onCancel={(event) => {
				event.preventDefault();
				closeRef.current();
			}}
			onClick={(event) => {
				if (event.target === event.currentTarget) closeRef.current();
			}}
		>
			<div
				className={clsx(
					"flex flex-col overflow-hidden bg-surface shadow-overlay",
					resolved === "center" && "max-h-[min(92dvh,56rem)] rounded-dialog",
					resolved === "right" && "h-full",
					resolved === "left" && "h-full",
					resolved === "sheet" && "h-full rounded-t-[1.25rem]",
				)}
			>
				<div className={clsx("flex shrink-0 items-start gap-3 border-b border-line px-4 py-3.5 md:px-5 md:py-4", hideTitle && "sr-only")}>
					<div className="min-w-0 flex-1">
						<h2 id={titleId} className="text-lg font-semibold text-ink">
							{title}
						</h2>
						{description && (
							<p id={descId} className="mt-0.5 text-sm text-ink-3">
								{description}
							</p>
						)}
					</div>
					{headerExtra}
					<button
						type="button"
						onClick={() => closeRef.current()}
						aria-label="Close"
						className="-mr-1.5 -mt-0.5 grid size-11 shrink-0 place-items-center rounded-control text-ink-3 transition-colors hover:bg-slate-100 hover:text-ink active:bg-slate-200 xl:size-10"
					>
						<X aria-hidden className="size-5" />
					</button>
				</div>
				<div
					tabIndex={0}
					className={clsx(
						"scrollbar-thin min-h-0 flex-1 overflow-y-auto overscroll-contain outline-none focus-visible:shadow-[inset_0_0_0_2px_rgb(5_150_105_/_0.45)]",
						bodyClassName ?? "px-4 py-4 md:px-5",
					)}
				>
					{children}
				</div>
				{footer && <div className="shrink-0 border-t border-line bg-slate-50/70 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:px-5">{footer}</div>}
			</div>
		</dialog>
	);
}

/* Toasts */

type ToastTone = "success" | "error" | "info";
interface ToastItem {
	id: number;
	title: string;
	description?: string;
	tone: ToastTone;
}

const ToastContext = createContext<(toast: Omit<ToastItem, "id" | "tone"> & { tone?: ToastTone }) => void>(() => {});

export function useToast() {
	return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: ReactNode }) {
	const [items, setItems] = useState<ToastItem[]>([]);
	const counter = useRef(0);
	const push = useCallback((toast: Omit<ToastItem, "id" | "tone"> & { tone?: ToastTone }) => {
		counter.current += 1;
		const item: ToastItem = { id: counter.current, tone: toast.tone ?? "success", title: toast.title, description: toast.description };
		setItems((current) => [...current.slice(-2), item]);
	}, []);
	const dismiss = useCallback((id: number) => setItems((current) => current.filter((item) => item.id !== id)), []);

	return (
		<ToastContext.Provider value={push}>
			{children}
			<div
				aria-live="polite"
				className="toast-region pointer-events-none fixed inset-x-0 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-[60] flex flex-col items-center gap-2 px-4 md:right-6 md:bottom-6 md:left-auto md:items-end"
			>
				{items.map((item) => (
					<ToastCard key={item.id} item={item} onDismiss={dismiss} />
				))}
			</div>
		</ToastContext.Provider>
	);
}

function ToastCard({ item, onDismiss }: { item: ToastItem; onDismiss: (id: number) => void }) {
	useEffect(() => {
		const timer = setTimeout(() => onDismiss(item.id), 3800);
		return () => clearTimeout(timer);
	}, [item.id, onDismiss]);
	const Icon = item.tone === "success" ? CheckCircle2 : item.tone === "error" ? CircleAlert : Info;
	return (
		<div role="status" className="pointer-events-auto flex w-full max-w-sm animate-toast-in items-start gap-3 rounded-xl bg-ink px-4 py-3 text-white shadow-overlay">
			<Icon aria-hidden className={clsx("mt-0.5 size-5 shrink-0", item.tone === "success" && "text-emerald-400", item.tone === "error" && "text-red-400", item.tone === "info" && "text-sky-300")} />
			<div className="min-w-0 flex-1">
				<p className="text-[15px] font-semibold">{item.title}</p>
				{item.description && <p className="mt-0.5 text-sm text-slate-300">{item.description}</p>}
			</div>
			<button type="button" aria-label="Dismiss notification" onClick={() => onDismiss(item.id)} className="-mr-2 -mt-1 grid size-9 place-items-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-white">
				<X aria-hidden className="size-4" />
			</button>
		</div>
	);
}

/** Simple confirm dialog for destructive or irreversible actions. */
export function ConfirmDialog({
	open,
	onClose,
	onConfirm,
	title,
	children,
	confirmLabel,
	tone = "primary",
	busy,
}: {
	open: boolean;
	onClose: () => void;
	onConfirm: () => void;
	title: string;
	children: ReactNode;
	confirmLabel: string;
	tone?: "primary" | "danger";
	busy?: boolean;
}) {
	return (
		<Dialog
			open={open}
			onClose={onClose}
			title={title}
			variant="center"
			width="28rem"
			footer={
				<div className="flex justify-end gap-2">
					<button type="button" onClick={onClose} className="h-11 rounded-control border border-line-strong bg-white px-4 text-sm font-semibold text-ink-2 hover:bg-slate-50 xl:h-10">
						Cancel
					</button>
					<button
						type="button"
						disabled={busy}
						onClick={onConfirm}
						className={clsx(
							"h-11 rounded-control px-4 text-sm font-semibold text-white xl:h-10",
							tone === "danger" ? "bg-danger hover:bg-[#991b1b]" : "bg-brand-strong hover:bg-brand-deep",
						)}
					>
						{confirmLabel}
					</button>
				</div>
			}
		>
			<div className="text-[15px] text-ink-2">{children}</div>
		</Dialog>
	);
}
