import { clsx } from "clsx";
import { CheckCircle2, CircleAlert, Info, X } from "lucide-react";
import { createContext, type CSSProperties, type ReactNode, useCallback, useContext, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Button } from "./primitives";

export type DialogVariant = "sheet" | "right" | "center" | "left";

export interface DialogProps {
	open: boolean;
	onClose: () => void;
	title: string;
	description?: ReactNode;
	children: ReactNode;
	footer?: ReactNode;
	/** "sheet" is a bottom sheet on phones and a centred modal from 744 px up. */
	variant?: DialogVariant;
	width?: string;
	hideHeader?: boolean;
	bodyClassName?: string;
	/** Heading style: the Figma bottom sheets use the serif H4. */
	titleClassName?: string;
	headerIcon?: ReactNode;
}

/**
 * Native <dialog> with showModal: the browser traps focus, Escape closes, and focus returns to the
 * control that opened it.
 */
export function Dialog({ open, ...rest }: DialogProps) {
	if (!open) return null;
	return <DialogPanel {...rest} />;
}

function DialogPanel({ onClose, title, description, children, footer, variant = "sheet", width, hideHeader, bodyClassName, titleClassName, headerIcon }: Omit<DialogProps, "open">) {
	const ref = useRef<HTMLDialogElement>(null);
	const titleId = useId();
	const descId = useId();
	const closeRef = useRef(onClose);
	closeRef.current = onClose;
	const [opener] = useState(() => document.activeElement as HTMLElement | null);

	useLayoutEffect(() => {
		const dialog = ref.current;
		if (dialog && !dialog.open) dialog.showModal();
		dialog?.focus({ preventScroll: true });
		return () => {
			dialog?.close();
			if (opener && document.contains(opener)) opener.focus({ preventScroll: true });
		};
	}, [opener]);

	return (
		<dialog
			ref={ref}
			tabIndex={-1}
			className="h-dialog outline-none"
			data-variant={variant}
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
					"flex flex-col overflow-hidden bg-white",
					variant === "sheet" && "max-h-[92dvh] rounded-t-[20px] shadow-sheet md:max-h-[88dvh] md:rounded-admin",
					variant === "center" && "max-h-[90dvh] rounded-admin shadow-float",
					(variant === "right" || variant === "left") && "h-full shadow-float",
				)}
			>
				{variant === "sheet" && <span aria-hidden className="mx-auto mt-2.5 h-1 w-12 shrink-0 rounded-full bg-sand md:hidden" />}
				<div className={clsx("flex shrink-0 items-start gap-3 px-5 pt-4 pb-3 md:px-6 md:pt-5", hideHeader && "sr-only")}>
					{headerIcon}
					<div className="min-w-0 flex-1">
						<h2 id={titleId} className={clsx(titleClassName ?? "t-h4 text-ink")}>
							{title}
						</h2>
						{description && (
							<div id={descId} className="t-body-sm mt-1 text-muted-ink">
								{description}
							</div>
						)}
					</div>
					<button type="button" onClick={() => closeRef.current()} aria-label="Tutup" className="-mt-2 -mr-2 grid size-11 shrink-0 place-items-center rounded-full text-ink hover:bg-cream">
						<X aria-hidden size={22} strokeWidth={1.6} />
					</button>
				</div>
				<div tabIndex={-1} className={clsx("thin-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain outline-none", bodyClassName ?? "px-5 pb-5 md:px-6")}>
					{children}
				</div>
				{footer && <div className="shrink-0 border-t border-line bg-white px-5 py-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] md:px-6">{footer}</div>}
			</div>
		</dialog>
	);
}

/* ------------------------------------------------------------------ toasts */

type ToastTone = "success" | "error" | "info";
interface ToastItem {
	id: number;
	title: string;
	description?: string;
	tone: ToastTone;
}
type PushToast = (toast: { title: string; description?: string; tone?: ToastTone }) => void;

const ToastContext = createContext<PushToast>(() => {});

export function useToast(): PushToast {
	return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: ReactNode }) {
	const [items, setItems] = useState<ToastItem[]>([]);
	const counter = useRef(0);
	const push = useCallback<PushToast>((toast) => {
		counter.current += 1;
		setItems((current) => [...current.slice(-2), { id: counter.current, tone: toast.tone ?? "success", title: toast.title, description: toast.description }]);
	}, []);
	const dismiss = useCallback((id: number) => setItems((current) => current.filter((item) => item.id !== id)), []);
	return (
		<ToastContext.Provider value={push}>
			{children}
			<div aria-live="polite" className="print-hide pointer-events-none fixed inset-x-0 bottom-[calc(6rem+env(safe-area-inset-bottom))] z-[70] flex flex-col items-center gap-2 px-4 lg:right-6 lg:bottom-6 lg:left-auto lg:items-end">
				{items.map((item) => (
					<ToastCard key={item.id} item={item} onDismiss={dismiss} />
				))}
			</div>
		</ToastContext.Provider>
	);
}

function ToastCard({ item, onDismiss }: { item: ToastItem; onDismiss: (id: number) => void }) {
	useEffect(() => {
		const timer = setTimeout(() => onDismiss(item.id), 3600);
		return () => clearTimeout(timer);
	}, [item.id, onDismiss]);
	const Icon = item.tone === "success" ? CheckCircle2 : item.tone === "error" ? CircleAlert : Info;
	return (
		<div role="status" className="pointer-events-auto flex w-full max-w-sm animate-toast-in items-start gap-3 rounded-card bg-ink px-4 py-3 text-white shadow-float">
			<Icon aria-hidden size={20} strokeWidth={1.8} className={clsx("mt-0.5 shrink-0", item.tone === "success" && "text-[#b9c9b2]", item.tone === "error" && "text-[#f0a993]", item.tone === "info" && "text-cream")} />
			<div className="min-w-0 flex-1">
				<p className="text-[14px] font-semibold">{item.title}</p>
				{item.description && <p className="t-body-sm mt-0.5 text-[#d9d4c8]">{item.description}</p>}
			</div>
			<button type="button" aria-label="Tutup notifikasi" onClick={() => onDismiss(item.id)} className="-mt-1.5 -mr-2 grid size-9 place-items-center rounded-full text-[#d9d4c8] hover:bg-white/10">
				<X aria-hidden size={16} />
			</button>
		</div>
	);
}

export function ConfirmDialog({ open, onClose, onConfirm, title, children, confirmLabel, danger }: { open: boolean; onClose: () => void; onConfirm: () => void; title: string; children: ReactNode; confirmLabel: string; danger?: boolean }) {
	return (
		<Dialog
			open={open}
			onClose={onClose}
			title={title}
			variant="center"
			width="26rem"
			footer={
				<div className="flex justify-end gap-3">
					<Button variant="outline" size="md" onClick={onClose}>
						Batal
					</Button>
					<Button variant={danger ? "danger" : "primary"} size="md" onClick={onConfirm}>
						{confirmLabel}
					</Button>
				</div>
			}
		>
			<div className="t-body text-muted-ink">{children}</div>
		</Dialog>
	);
}
