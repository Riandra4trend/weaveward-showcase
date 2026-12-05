import { useLiveQuery } from "dexie-react-hooks";
import { Boxes, Database, HardDrive, Loader2, ReceiptText, RotateCcw, ShieldCheck, UsersRound, UtensilsCrossed } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { db } from "../../db/schema";
import { resetDemoData } from "../../db/seed";
import { fmtDateTime, num, num1 } from "../../lib/format";
import { ConfirmDialog, useToast } from "../../ui/overlay";
import { Button, Card, CardHeader, Skeleton } from "../../ui/primitives";

const STEPS = ["Setting up outlets and menu", "Replaying 60 days of sales", "Stocking suppliers and purchase orders", "Saving to this browser"];

export function DataPanel() {
	const toast = useToast();
	const navigate = useNavigate();
	const [confirming, setConfirming] = useState(false);
	const [step, setStep] = useState<string | null>(null);
	const [usage, setUsage] = useState<number | null>(null);
	const facts = useLiveQuery(async () => {
		const [orders, customers, products, movements, seededAt] = await Promise.all([db.orders.count(), db.customers.count(), db.products.count(), db.movements.count(), db.meta.get("seededAt")]);
		return { orders, customers, products, movements, seededAt: typeof seededAt?.value === "number" ? seededAt.value : undefined };
	}, []);

	useEffect(() => {
		let live = true;
		navigator.storage
			?.estimate?.()
			.then((estimate) => live && setUsage(estimate.usage ?? null))
			.catch(() => undefined);
		return () => {
			live = false;
		};
	}, []);

	const running = step !== null;
	const stepIndex = step ? Math.max(0, STEPS.indexOf(step)) : 0;

	const reset = async () => {
		setConfirming(false);
		setStep(STEPS[0] ?? "");
		try {
			await resetDemoData((next) => setStep(next));
			toast({ title: "Demo data reset", description: "60 days of sales, stock and customers were generated again.", tone: "success" });
			navigate("/");
		} catch {
			setStep(null);
			toast({ title: "Reset failed", description: "The browser refused the write. Close other Kasira tabs and try again.", tone: "error" });
		}
	};

	const tiles = [
		{ label: "Orders", value: facts?.orders, icon: ReceiptText },
		{ label: "Customers", value: facts?.customers, icon: UsersRound },
		{ label: "Products", value: facts?.products, icon: UtensilsCrossed },
		{ label: "Stock movements", value: facts?.movements, icon: Boxes },
	];

	return (
		<div className="flex flex-col gap-4 md:gap-6">
			<Card aria-labelledby="storage-title">
				<CardHeader
					id="storage-title"
					title="Stored in this browser"
					icon={HardDrive}
					description={
						facts?.seededAt
							? `Generated ${fmtDateTime(facts.seededAt)}${usage ? `, about ${num1(usage / 1_048_576)} MB used` : ""}`
							: "Live counts from IndexedDB"
					}
				/>
				<ul className="grid grid-cols-2 gap-3 px-4 py-4 md:px-5 md:py-5 xl:grid-cols-4">
					{tiles.map((tile) => {
						const Icon = tile.icon;
						return (
							<li key={tile.label} className="rounded-lg border border-line p-3.5">
								<p className="flex items-center gap-2 text-sm font-medium text-ink-3">
									<Icon aria-hidden className="size-4 text-brand" />
									{tile.label}
								</p>
								{tile.value === undefined ? <Skeleton className="mt-2 h-7 w-20" /> : <p className="money mt-1 text-kpi font-bold text-ink">{num(tile.value)}</p>}
							</li>
						);
					})}
				</ul>
			</Card>

			<Card aria-labelledby="privacy-title" className="border-brand-tint bg-brand-soft/60">
				<div className="flex gap-3 p-4 md:p-5">
					<span className="grid size-10 shrink-0 place-items-center rounded-lg bg-white text-brand-strong shadow-xs">
						<ShieldCheck aria-hidden className="size-5" />
					</span>
					<div>
						<h2 id="privacy-title" className="text-base font-semibold text-ink">
							Fictional data that never leaves this browser
						</h2>
						<p className="mt-1 text-[15px] text-ink-2">
							Lumbung Roti &amp; Kopi, its outlets, staff, customers, orders and prices are invented for this demo. Nothing is sent to a server: everything lives in IndexedDB on this
							device, and clearing site data in your browser removes it.
						</p>
					</div>
				</div>
			</Card>

			<Card aria-labelledby="reset-title">
				<CardHeader
					id="reset-title"
					title="Reset demo data"
					icon={Database}
					description="Wipe every change and generate a fresh tenant: 60 days of orders ending today, shifts, purchase orders, transfers and a stock count."
				/>
				<div className="px-4 py-4 md:px-5 md:py-5">
					{running ? (
						<div role="status" aria-live="polite" className="rounded-lg border border-line bg-slate-50 p-4">
							<p className="flex items-center gap-2 text-[15px] font-semibold text-ink">
								<Loader2 aria-hidden className="size-4 animate-spin text-brand" />
								{step}
							</p>
							<div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200" aria-hidden>
								<div className="h-full rounded-full bg-brand transition-[width] duration-300" style={{ width: `${((stepIndex + 1) / STEPS.length) * 100}%` }} />
							</div>
							<p className="money mt-2 text-[13px] text-ink-3">
								Step {stepIndex + 1} of {STEPS.length}. Keep this tab open.
							</p>
						</div>
					) : (
						<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
							<p className="text-sm text-ink-3">Settings, staff, products and every order you rang up will be replaced. This takes a few seconds.</p>
							<Button variant="danger" icon={RotateCcw} onClick={() => setConfirming(true)} className="w-full sm:w-auto">
								Reset demo data
							</Button>
						</div>
					)}
				</div>
			</Card>

			<ConfirmDialog open={confirming} onClose={() => setConfirming(false)} onConfirm={() => void reset()} title="Reset all demo data?" confirmLabel="Reset data" tone="danger">
				Every order, stock change, customer and setting in this browser is replaced with a freshly generated demo tenant. This cannot be undone.
			</ConfirmDialog>
		</div>
	);
}
