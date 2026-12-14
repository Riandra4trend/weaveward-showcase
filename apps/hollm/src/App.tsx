import { useEffect, useState } from "react";
import { createHashRouter, RouterProvider } from "react-router";
import { adminRoutes } from "./admin/routes";
import { CatalogProvider } from "./db/hooks";
import { ensureSeeded } from "./db/seed";
import { markAppReady } from "./lib/demo";
import { shopRoutes } from "./shop/routes";
import { ToastProvider } from "./ui/overlay";
import { Button, Wordmark } from "./ui/primitives";

const router = createHashRouter([...adminRoutes, ...shopRoutes]);

function BootScreen({ failed }: { failed?: string }) {
	return (
		<main className="grid min-h-dvh place-items-center bg-sage px-6 text-center text-white">
			<div>
				<h1 className="sr-only">HOLLM sedang menyiapkan data demo</h1>
				<Wordmark tone="cream" size="xl" sub="SPAREPART FOTOCOPY" />
				{failed ? (
					<>
						<p role="alert" className="t-body mt-8 text-white">
							{failed}
						</p>
						<Button variant="outline" className="mt-5" onClick={() => location.reload()}>
							Coba lagi
						</Button>
					</>
				) : (
					<p aria-live="polite" className="t-body mt-10 text-white">
						Menyiapkan 64 produk dan riwayat pesanan di browser kamu
					</p>
				)}
			</div>
		</main>
	);
}

export function App() {
	const [ready, setReady] = useState(false);
	const [failed, setFailed] = useState<string>();

	useEffect(() => {
		let alive = true;
		ensureSeeded()
			.then(() => {
				if (!alive) return;
				setReady(true);
				requestAnimationFrame(() => markAppReady());
			})
			.catch((error: unknown) => {
				if (alive) setFailed(error instanceof Error ? `Data demo gagal disiapkan: ${error.message}` : "Data demo gagal disiapkan.");
			});
		return () => {
			alive = false;
		};
	}, []);

	if (!ready) return <BootScreen failed={failed} />;
	return (
		<ToastProvider>
			<CatalogProvider>
				<RouterProvider router={router} />
			</CatalogProvider>
		</ToastProvider>
	);
}
