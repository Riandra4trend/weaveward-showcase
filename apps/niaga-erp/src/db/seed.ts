import { DATA_TABLES, DATA_VERSION, db } from "./db";
import { type Dataset, generateDataset } from "./generate";

export type SeedPhase = "checking" | "generating" | "writing" | "ready";

let pending: Promise<void> | null = null;
let snapshot: Dataset | null = null;

/**
 * The tenant generated during this page load, if any. The app renders from it straight away while the same
 * data is written to IndexedDB; live queries queue behind that write and take over once it commits.
 */
export function seededSnapshot(): Dataset | null {
	return snapshot;
}

async function writeTenant(onPhase: (phase: SeedPhase) => void, renderWhileWriting: boolean): Promise<void> {
	onPhase("generating");
	// Give the preparing screen a frame to paint before the generator takes the main thread.
	const paint = Promise.withResolvers<void>();
	setTimeout(paint.resolve, 30);
	await paint.promise;
	const data = generateDataset();
	snapshot = data;
	const write = db.transaction("rw", [...DATA_TABLES.map((name) => db.table(name)), db.meta], async () => {
		await Promise.all([...DATA_TABLES.map((name) => db.table(name).clear()), db.meta.clear()]);
		await Promise.all([
			db.products.bulkAdd(data.products),
			db.stock.bulkAdd(data.stock),
			db.lots.bulkAdd(data.lots),
			db.customers.bulkAdd(data.customers),
			db.quotations.bulkAdd(data.quotations),
			db.orders.bulkAdd(data.orders),
			db.deliveries.bulkAdd(data.deliveries),
			db.invoices.bulkAdd(data.invoices),
			db.payments.bulkAdd(data.payments),
			db.returns.bulkAdd(data.returns),
			db.transfers.bulkAdd(data.transfers),
			db.targets.bulkAdd(data.targets),
			db.settings.put(data.settings),
		]);
		await db.meta.put({ key: "version", value: DATA_VERSION });
	});
	onPhase(renderWhileWriting ? "ready" : "writing");
	await write;
}

/** Seeds the demo tenant on first load (or after a data version bump). Safe to call more than once. */
export function ensureSeeded(onPhase: (phase: SeedPhase) => void): Promise<void> {
	if (!pending) {
		pending = (async () => {
			onPhase("checking");
			const version = await db.meta.get("version");
			if (version?.value !== DATA_VERSION) await writeTenant(onPhase, true);
			onPhase("ready");
		})().catch((error: unknown) => {
			pending = null;
			throw error;
		});
	}
	return pending;
}

/** Wipes every table and writes the original tenant again. */
export async function resetDemoData(onPhase: (phase: SeedPhase) => void = () => {}): Promise<void> {
	await writeTenant(onPhase, false);
	onPhase("ready");
}
