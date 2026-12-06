import clsx from "clsx";
import { CircleAlert, CircleCheck, Info, X } from "lucide-react";
import { createContext, type ReactNode, useCallback, useContext, useMemo, useRef, useState } from "react";

type ToastTone = "success" | "error" | "info";

interface ToastItem {
	id: number;
	tone: ToastTone;
	title: string;
	body?: string;
}

interface ToastApi {
	success: (title: string, body?: string) => void;
	error: (title: string, body?: string) => void;
	info: (title: string, body?: string) => void;
	/** Runs an action and reports its outcome; returns the action's result or undefined when it failed. */
	run: <T>(work: () => Promise<T>, success: string | ((result: T) => string), body?: string | ((result: T) => string)) => Promise<T | undefined>;
}

const ToastContext = createContext<ToastApi | null>(null);

const ICON = { success: CircleCheck, error: CircleAlert, info: Info };
const STYLE = {
	success: "text-ok-700",
	error: "text-bad-600",
	info: "text-primary-700",
};

export function ToastProvider({ children }: { children: ReactNode }) {
	const [items, setItems] = useState<ToastItem[]>([]);
	const seq = useRef(0);
	const dismiss = useCallback((id: number) => setItems((list) => list.filter((item) => item.id !== id)), []);
	const push = useCallback(
		(tone: ToastTone, title: string, body?: string) => {
			seq.current += 1;
			const id = seq.current;
			setItems((list) => [...list.slice(-2), { id, tone, title, body }]);
			window.setTimeout(() => dismiss(id), tone === "error" ? 7000 : 4500);
		},
		[dismiss],
	);
	const api = useMemo<ToastApi>(
		() => ({
			success: (title, body) => push("success", title, body),
			error: (title, body) => push("error", title, body),
			info: (title, body) => push("info", title, body),
			run: async (work, success, body) => {
				try {
					const result = await work();
					push("success", typeof success === "function" ? success(result) : success, typeof body === "function" ? body(result) : body);
					return result;
				} catch (error) {
					push("error", "That did not go through", error instanceof Error ? error.message : String(error));
					return undefined;
				}
			},
		}),
		[push],
	);
	return (
		<ToastContext.Provider value={api}>
			{children}
			<div className="no-print pointer-events-none fixed inset-x-0 bottom-20 z-[60] flex flex-col items-center gap-2 px-4 md:bottom-6 md:left-auto md:right-6 md:items-end" aria-live="polite" role="status">
				{items.map((item) => {
					const Icon = ICON[item.tone];
					return (
						<div key={item.id} className="pointer-events-auto flex w-full max-w-sm animate-toast-in items-start gap-3 rounded-lg bg-ink-900 px-4 py-3 text-white shadow-overlay">
							<Icon className={clsx("mt-0.5 size-5 shrink-0 rounded-full bg-white", STYLE[item.tone])} aria-hidden />
							<div className="min-w-0 flex-1">
								<p className="font-medium">{item.title}</p>
								{item.body && <p className="mt-0.5 text-sm text-ink-200">{item.body}</p>}
							</div>
							<button type="button" onClick={() => dismiss(item.id)} className="-mr-1 grid size-8 place-items-center rounded text-ink-300 hover:bg-white/10 hover:text-white" aria-label="Dismiss">
								<X className="size-4" aria-hidden />
							</button>
						</div>
					);
				})}
			</div>
		</ToastContext.Provider>
	);
}

export function useToast(): ToastApi {
	const api = useContext(ToastContext);
	if (!api) throw new Error("useToast must be used inside ToastProvider");
	return api;
}
