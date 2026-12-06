import { Check, DatabaseZap, RotateCcw } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { getMeta } from "../db/db";
import { SEED_VERSION, seedDatabase } from "../db/seed";
import { LogoMark } from "./Logo";

type BootState = { phase: "checking" } | { phase: "seeding" } | { phase: "ready" } | { phase: "error"; message: string };

const STEPS = ["150 companies across Java, Bali, Sumatra and Kalimantan", "400 contacts and 120 inbound leads", "220 deals across seven pipeline stages", "1,500 calls, meetings, emails and notes"];

/** Shared so React StrictMode's double effect does not seed twice. */
let bootPromise: Promise<"existing" | "seeded"> | null = null;

function ensureSeeded(): Promise<"existing" | "seeded"> {
	bootPromise ??= (async () => {
		const version = await getMeta<number>("seedVersion", 0);
		if (version === SEED_VERSION) return "existing";
		await seedDatabase();
		return "seeded";
	})();
	return bootPromise;
}

/** Seeds IndexedDB on first visit behind a short preparing screen, then renders the app. */
export function Boot({ children }: { children: ReactNode }) {
	const [state, setState] = useState<BootState>({ phase: "checking" });
	const [step, setStep] = useState(0);

	useEffect(() => {
		let cancelled = false;
		const started = performance.now();
		const seedingTimer = window.setTimeout(() => !cancelled && setState((s) => (s.phase === "checking" ? { phase: "seeding" } : s)), 120);
		ensureSeeded()
			.then(async (result) => {
				if (result === "seeded") {
					const rest = 450 - (performance.now() - started);
					if (rest > 0) await new Promise((resolve) => setTimeout(resolve, rest));
				}
				if (!cancelled) setState({ phase: "ready" });
			})
			.catch((error: unknown) => {
				bootPromise = null;
				if (!cancelled) setState({ phase: "error", message: error instanceof Error ? error.message : String(error) });
			});
		return () => {
			cancelled = true;
			window.clearTimeout(seedingTimer);
		};
	}, [state.phase === "error"]);

	useEffect(() => {
		if (state.phase !== "seeding") return;
		const timer = window.setInterval(() => setStep((s) => Math.min(STEPS.length, s + 1)), 220);
		return () => window.clearInterval(timer);
	}, [state.phase]);

	if (state.phase === "ready") return <>{children}</>;
	if (state.phase === "checking") return <div className="min-h-dvh bg-canvas" />;

	return (
		<main id="main" className="grid min-h-dvh place-items-center bg-canvas px-6">
			<div className="w-full max-w-sm animate-pop-in">
				<div className="flex items-center gap-3">
					<LogoMark className="size-10" />
					<div>
						<p className="text-sm font-semibold text-fg">Relasi CRM</p>
						<p className="text-xs text-muted">Nusantara Cloud Solutions</p>
					</div>
				</div>
				{state.phase === "error" ? (
					<div className="mt-8 rounded-xl border border-line bg-surface p-5 shadow-card" role="alert">
						<DatabaseZap className="size-6 text-danger" aria-hidden />
						<h1 className="mt-3 text-base font-semibold text-fg">The demo could not open its local database</h1>
						<p className="mt-1.5 text-sm text-muted">
							Relasi keeps its demo data in this browser with IndexedDB. Private browsing or blocked site storage can stop it. Allow storage for this site and try again.
						</p>
						<p className="mt-3 rounded-md bg-sunken px-3 py-2 font-mono text-xs text-muted">{state.message}</p>
						<button
							type="button"
							onClick={() => setState({ phase: "checking" })}
							className="mt-4 inline-flex h-10 items-center gap-2 rounded-md bg-brand-600 px-4 text-sm font-medium text-white hover:bg-brand-700"
						>
							<RotateCcw className="size-4" aria-hidden /> Try again
						</button>
					</div>
				) : (
					<div className="mt-8" role="status" aria-live="polite">
						<h1 className="text-lg font-semibold tracking-tight text-fg">Preparing your demo workspace</h1>
						<p className="mt-1 text-sm text-muted">Generating a fictional sales team's last six months. Everything stays in this browser.</p>
						<div className="mt-5 h-1.5 overflow-hidden rounded-full bg-sunken">
							<div className="h-full rounded-full bg-brand-600 transition-[width] duration-300 ease-[var(--ease-soft)]" style={{ width: `${12 + (step / STEPS.length) * 88}%` }} />
						</div>
						<ul className="mt-5 space-y-2.5">
							{STEPS.map((label, i) => (
								<li key={label} className="flex items-center gap-2.5 text-sm">
									<span className={`grid size-5 place-items-center rounded-full transition-colors duration-200 ${i < step ? "bg-brand-600 text-white" : "border border-line-strong text-transparent"}`}>
										<Check className="size-3" strokeWidth={3} aria-hidden />
									</span>
									<span className={i < step ? "text-fg" : "text-subtle"}>{label}</span>
								</li>
							))}
						</ul>
					</div>
				)}
			</div>
		</main>
	);
}
