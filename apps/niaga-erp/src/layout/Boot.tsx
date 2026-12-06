import clsx from "clsx";
import { Check, Database, LoaderCircle, TriangleAlert } from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import { ensureSeeded, resetDemoData, type SeedPhase } from "../db/seed";
import { Button } from "../ui/Button";
import { LogoMark } from "./Logo";

const STEPS: { phase: SeedPhase; label: string }[] = [
	{ phase: "checking", label: "Opening the demo tenant in this browser" },
	{ phase: "generating", label: "Generating 302 SKUs, 180 customers and four months of documents" },
	{ phase: "writing", label: "Writing stock, orders, invoices and payments to IndexedDB" },
];

export function Preparing({ phase = "ready", error, onRetry }: { phase?: SeedPhase; error?: string; onRetry?: () => void }) {
	const index = phase === "ready" ? STEPS.length : STEPS.findIndex((step) => step.phase === phase);
	return (
		<div className="grid min-h-dvh place-items-center bg-nav px-5 py-10">
			<div className="w-full max-w-md animate-pop-in rounded-2xl bg-white p-6 shadow-overlay md:p-8" role="status" aria-live="polite">
				<div className="flex items-center gap-3">
					<LogoMark className="size-10" />
					<div>
						<h1 className="text-lg font-semibold tracking-tight">Niaga Sales ERP</h1>
						<p className="text-ink-600">PT Sinar Niaga Distribusi</p>
					</div>
				</div>
				{error ? (
					<div className="mt-6 rounded-lg bg-bad-50 p-4 text-bad-700 ring-1 ring-bad-100">
						<p className="flex items-center gap-2 font-medium">
							<TriangleAlert className="size-4" aria-hidden />
							The demo data could not be prepared
						</p>
						<p className="mt-1 text-sm">{error}</p>
						{onRetry && (
							<Button variant="primary" className="mt-4" onClick={onRetry}>
								Rebuild the demo data
							</Button>
						)}
					</div>
				) : (
					<>
						<p className="mt-6 font-medium text-ink-900">Preparing your demo session</p>
						<div className="mt-3 h-1.5 overflow-hidden rounded-full bg-ink-100" aria-hidden>
							<div className="h-full rounded-full bg-primary-700 transition-[width] duration-300 ease-out" style={{ width: `${Math.max(12, ((index + 0.6) / STEPS.length) * 100)}%` }} />
						</div>
						<ol className="mt-5 space-y-3">
							{STEPS.map((step, i) => (
								<li key={step.phase} className={clsx("flex items-start gap-3", i > index ? "text-ink-500" : "text-ink-800")}>
									<span className={clsx("mt-0.5 grid size-5 shrink-0 place-items-center rounded-full", i < index ? "bg-ok-700 text-white" : i === index ? "text-primary-700" : "bg-ink-100")}>
										{i < index ? <Check className="size-3" aria-hidden /> : i === index ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : null}
									</span>
									<span>{step.label}</span>
								</li>
							))}
						</ol>
						<p className="mt-6 flex items-center gap-2 border-t border-ink-100 pt-4 text-sm text-ink-600">
							<Database className="size-4 shrink-0" aria-hidden />
							Fictional data, generated in your browser. Nothing leaves this device.
						</p>
					</>
				)}
			</div>
		</div>
	);
}

export function Boot({ children }: { children: ReactNode }) {
	const [phase, setPhase] = useState<SeedPhase>("checking");
	const [error, setError] = useState<string>();
	useEffect(() => {
		ensureSeeded(setPhase).catch((reason: unknown) => setError(reason instanceof Error ? reason.message : String(reason)));
	}, []);
	if (error || phase !== "ready")
		return (
			<Preparing
				phase={phase}
				error={error}
				onRetry={() => {
					setError(undefined);
					resetDemoData(setPhase).catch((reason: unknown) => setError(reason instanceof Error ? reason.message : String(reason)));
				}}
			/>
		);
	return <>{children}</>;
}
