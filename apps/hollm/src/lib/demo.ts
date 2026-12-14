/**
 * Capture hooks for showcase.json "setup" expressions. `window.hollmReady` resolves once the demo data is in
 * IndexedDB and the app has rendered; `window.hollmDemo(kind)` puts the shop into a state that needs a
 * placed order, such as the QRIS screen, then navigates there.
 */
import { payOrder, placeOrder } from "../db/actions";
import { db } from "../db/schema";
import type { PaymentMethod } from "../db/schema";

export type DemoKind = "qris" | "va" | "ewallet" | "card" | "success" | "expired";

const ready = Promise.withResolvers<void>();
export const appReady = ready.promise;

export function markAppReady(): void {
	ready.resolve();
}

const METHOD: Record<Exclude<DemoKind, "success" | "expired">, PaymentMethod> = { qris: "qris", va: "va-bca", ewallet: "gopay", card: "card" };

async function runDemo(kind: DemoKind): Promise<void> {
	await appReady;
	const address = (await db.addresses.filter((item) => item.primary).first()) ?? (await db.addresses.toCollection().first());
	if (!address) return;
	const payment: PaymentMethod = kind === "success" ? "gopay" : kind === "expired" ? "qris" : METHOD[kind];
	const id = await placeOrder({ addressId: address.id, courier: "jnt-ez", insurance: true, note: "", payment });
	if (kind === "success") {
		await payOrder(id);
		location.hash = `#/bayar/${id}/berhasil`;
	} else {
		if (kind === "expired") await db.orders.update(id, { expiresAt: Date.now() - 1000 });
		location.hash = `#/bayar/${id}`;
	}
	const settled = Promise.withResolvers<void>();
	setTimeout(settled.resolve, 400);
	await settled.promise;
}

declare global {
	interface Window {
		hollmReady?: Promise<void>;
		hollmDemo?: (kind: DemoKind) => Promise<void>;
	}
}

window.hollmReady = appReady;
window.hollmDemo = runDemo;
