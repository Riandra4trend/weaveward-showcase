import { CircleExclamationPoint, CircleCheck, Info, X } from "lucide-react";
import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";

export type ToastTone = "success" | "error" | "info";

export interface ToastInput {
	title: string;
	description?: string;
	tone?: ToastTone;
	action?: { label: string; onClick: () => void };
	/** Milliseconds; default 4500. */
	duration?: number;
}

interface ToastItem extends ToastInput {
	id: number;
}

const ToastContext = createContext<((toast: ToastInput) => void) | null>(null);

const ICONS = {
	success: <CircleCheck className="size-5 text-emerald-600 dark:text-emerald-400" aria-hidden />,
	error: <CircleExclamationPoint className="size-5 text-rose-600 dark:text-rose-400" aria-hidden />,
	info: <Info className="size-5 text-brand-600 dark:text-brand-300" aria-hidden />,
};

export function ToastProvider({ children }: { children: ReactNode }) {
	const [toasts, setToasts] = useState<ToastItem[]>([]);
	const counter = useRef(0);

	const dismiss = useCallback((id: number) => setToasts((list) => list.filter((t) => t.id !== id)), []);
	const push = useCallback(
		(toast: ToastInput) => {
			counter.current += 1;
			const id = counter.current;
			setToasts((list) => [...list.slice(-3), { ...toast, id }]);
			window.setTimeout(() => dismiss(id), toast.duration ?? 4500);
		},
		[dismiss],
	);
	const value = useMemo(() => push, [push]);

	return (
		<ToastContext.Provider value={value}>
			{children}
			<div
				aria-live="polite"
				className="pointer-events-none fixed inset-x-0 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-[70] flex flex-col items-center gap-2 px-4 md:bottom-6 md:items-end md:px-6"
			>
				{toasts.map((toast) => (
					<div
						key={toast.id}
						role={toast.tone === "error" ? "alert" : "status"}
						className="pointer-events-auto flex w-full max-w-sm animate-toast-in items-start gap-3 rounded-lg border border-line bg-surface p-3.5 shadow-pop"
					>
						<span className="mt-0.5 shrink-0">{ICONS[toast.tone ?? "success"]}</span>
						<div className="min-w-0 flex-1">
							<p className="font-medium text-fg">{toast.title}</p>
							{toast.description ? <p className="mt-0.5 text-muted">{toast.description}</p> : null}
							{toast.action ? (
								<button
									type="button"
									onClick={() => {
										toast.action?.onClick();
										dismiss(toast.id);
									}}
									className="mt-2 rounded-md text-sm font-medium text-accent hover:underline"
								>
									{toast.action.label}
								</button>
							) : null}
						</div>
						<button
							type="button"
							onClick={() => dismiss(toast.id)}
							aria-label="Dismiss notification"
							className="-m-1 grid size-8 shrink-0 place-items-center rounded-md text-subtle transition-colors hover:bg-hover hover:text-fg"
						>
							<X className="size-4" aria-hidden />
						</button>
					</div>
				))}
			</div>
		</ToastContext.Provider>
	);
}

export function useToast(): (toast: ToastInput) => void {
	const push = useContext(ToastContext);
	if (!push) throw new Error("useToast must be used inside ToastProvider");
	return push;
}
