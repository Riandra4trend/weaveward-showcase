import { Lock } from "lucide-react";
import { lazy, type ReactNode, Suspense, useEffect, useState } from "react";
import { createHashRouter, Link, RouterProvider } from "react-router";
import { CatalogProvider } from "./db/hooks";
import { ensureSeeded } from "./db/seed";
import { type Permission, ROLE_LABEL } from "./db/schema";
import { AppShell, NAV, Page } from "./layout/AppShell";
import { markAppReady } from "./lib/demo";
import { SessionProvider, useSession } from "./state/session";
import { ToastProvider } from "./ui/overlay";
import { Button, EmptyState, Skeleton } from "./ui/primitives";

/** Screen chunks. They start downloading while the demo data is generated, so navigation is instant. */
const loaders = {
	dashboard: () => import("./pages/Dashboard"),
	register: () => import("./pages/register/Register"),
	orders: () => import("./pages/Orders"),
	shifts: () => import("./pages/Shifts"),
	products: () => import("./pages/Products"),
	inventory: () => import("./pages/Inventory"),
	purchasing: () => import("./pages/Purchasing"),
	customers: () => import("./pages/Customers"),
	promotions: () => import("./pages/Promotions"),
	reports: () => import("./pages/Reports"),
	settings: () => import("./pages/Settings"),
};
const Dashboard = lazy(loaders.dashboard);
const Register = lazy(loaders.register);
const Orders = lazy(loaders.orders);
const Shifts = lazy(loaders.shifts);
const Products = lazy(loaders.products);
const Inventory = lazy(loaders.inventory);
const Purchasing = lazy(loaders.purchasing);
const Customers = lazy(loaders.customers);
const Promotions = lazy(loaders.promotions);
const Reports = lazy(loaders.reports);
const Settings = lazy(loaders.settings);

function PageFallback() {
	return (
		<Page>
			<div role="status" aria-busy="true" aria-label="Loading screen">
				<Skeleton className="h-9 w-56" />
				<Skeleton className="mt-3 h-5 w-80 max-w-full" />
				<div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
					{[0, 1, 2, 3].map((index) => (
						<Skeleton key={index} className="h-32" />
					))}
				</div>
				<Skeleton className="mt-6 h-80" />
			</div>
		</Page>
	);
}

/** Renders the screen when the signed-in role holds the permission, otherwise a designed no-access state. */
function Guard({ permission, children }: { permission: Permission; children: ReactNode }) {
	const { can, role } = useSession();
	if (!can(permission)) {
		const section = NAV.find((item) => item.permission === permission)?.label ?? "This section";
		return (
			<Page>
				<h1 className="sr-only">{section}</h1>
				<div className="rounded-card border border-line bg-white shadow-card">
					<EmptyState
						icon={Lock}
						title={`${section} is not available to the ${ROLE_LABEL[role]} role`}
						action={
							<div className="flex flex-wrap justify-center gap-2">
								<Link to="/register" className="inline-flex h-11 items-center rounded-control bg-brand-strong px-4 text-sm font-semibold text-white hover:bg-brand-deep">
									Go to the register
								</Link>
								<Link to="/orders" className="inline-flex h-11 items-center rounded-control border border-line-strong bg-white px-4 text-sm font-semibold text-ink-2 hover:bg-slate-50">
									Order history
								</Link>
							</div>
						}
					>
						Ask a manager or the owner, or switch roles from the user menu in the top right to explore this screen in the demo.
					</EmptyState>
				</div>
			</Page>
		);
	}
	return <Suspense fallback={<PageFallback />}>{children}</Suspense>;
}

function NotFound() {
	return (
		<Page>
			<h1 className="text-display font-bold">Page not found</h1>
			<p className="mt-2 text-ink-3">That screen does not exist in Kasira.</p>
			<Link to="/" className="mt-4 inline-block font-semibold text-brand-strong underline">
				Back to the dashboard
			</Link>
		</Page>
	);
}

const router = createHashRouter([
	{
		path: "/",
		element: <AppShell />,
		children: [
			{ index: true, element: <Guard permission="dashboard.view"><Dashboard /></Guard> },
			{ path: "register", element: <Guard permission="register.use"><Register /></Guard> },
			{ path: "orders", element: <Guard permission="orders.view"><Orders /></Guard> },
			{ path: "shifts", element: <Guard permission="shifts.manage"><Shifts /></Guard> },
			{ path: "products", element: <Guard permission="products.edit"><Products /></Guard> },
			{ path: "inventory", element: <Guard permission="inventory.manage"><Inventory /></Guard> },
			{ path: "purchasing", element: <Guard permission="purchasing.manage"><Purchasing /></Guard> },
			{ path: "customers", element: <Guard permission="customers.view"><Customers /></Guard> },
			{ path: "promotions", element: <Guard permission="promotions.manage"><Promotions /></Guard> },
			{ path: "reports", element: <Guard permission="reports.view"><Reports /></Guard> },
			{ path: "settings/:tab?", element: <Guard permission="settings.manage"><Settings /></Guard> },
			{ path: "*", element: <NotFound /> },
		],
	},
]);

function BootScreen({ step, failed }: { step: string; failed?: string }) {
	return (
		<main className="grid min-h-dvh place-items-center bg-sidebar px-6 text-white">
			<div className="w-full max-w-sm text-center">
				<svg viewBox="0 0 32 32" aria-hidden className="mx-auto size-14">
					<rect width="32" height="32" rx="9" fill="#059669" />
					<path d="M10 8.5v15M10 16.2l7.6-7.7M12.6 13.6l6.9 9.9" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
					<circle cx="22.6" cy="9.4" r="2.1" fill="#a7f3d0" />
				</svg>
				<h1 className="mt-5 text-2xl font-bold tracking-tight">Preparing the Lumbung demo</h1>
				{failed ? (
					<>
						<p className="mt-2 text-[15px] text-red-200" role="alert">
							{failed}
						</p>
						<Button variant="soft" className="mt-5" onClick={() => location.reload()}>
							Try again
						</Button>
					</>
				) : (
					<>
						<p className="mt-2 text-[15px] text-slate-300" aria-live="polite">
							{step}
						</p>
						<div className="mx-auto mt-6 h-1.5 w-56 overflow-hidden rounded-full bg-white/10">
							<div className="h-full w-1/3 animate-[boot_1.1s_var(--ease-standard)_infinite] rounded-full bg-emerald-400" />
						</div>
						<p className="mt-6 text-[13px] text-slate-400">Two outlets, 70 products, 300 customers and 60 days of orders, generated in your browser.</p>
					</>
				)}
			</div>
			<style>{"@keyframes boot { from { transform: translateX(-100%); } to { transform: translateX(300%); } }"}</style>
		</main>
	);
}

export function App() {
	const [ready, setReady] = useState(false);
	const [step, setStep] = useState("Opening the database");
	const [failed, setFailed] = useState<string>();

	useEffect(() => {
		let alive = true;
		for (const load of Object.values(loaders)) void load();
		ensureSeeded((next) => alive && setStep(next))
			.then(() => {
				if (!alive) return;
				setReady(true);
				markAppReady();
			})
			.catch((error: unknown) => {
				if (alive) setFailed(error instanceof Error ? `The demo data could not be prepared: ${error.message}` : "The demo data could not be prepared.");
			});
		return () => {
			alive = false;
		};
	}, []);

	if (!ready) return <BootScreen step={step} failed={failed} />;
	return (
		<ToastProvider>
			<CatalogProvider>
				<SessionProvider>
					<RouterProvider router={router} />
				</SessionProvider>
			</CatalogProvider>
		</ToastProvider>
	);
}
