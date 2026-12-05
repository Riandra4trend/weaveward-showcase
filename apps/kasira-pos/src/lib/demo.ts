/**
 * Capture hooks: showcase.json "setup" expressions call window.kasiraDemo("payment") or ("receipt")
 * to put the register into a state for a screenshot. The register registers the handlers when it mounts.
 */
type DemoKind = "payment" | "receipt";
type DemoHandler = () => Promise<void>;

const handlers = new Map<DemoKind, DemoHandler>();
let readyResolve: () => void = () => {};
export const appReady = new Promise<void>((resolve) => {
	readyResolve = resolve;
});

export function markAppReady(): void {
	readyResolve();
}

export function registerDemo(kind: DemoKind, handler: DemoHandler): () => void {
	handlers.set(kind, handler);
	return () => {
		if (handlers.get(kind) === handler) handlers.delete(kind);
	};
}

async function runDemo(kind: DemoKind): Promise<void> {
	await appReady;
	if (!location.hash.startsWith("#/register")) location.hash = "#/register";
	const started = Date.now();
	while (!handlers.has(kind) && Date.now() - started < 8000) {
		await new Promise((resolve) => setTimeout(resolve, 50));
	}
	await handlers.get(kind)?.();
}

declare global {
	interface Window {
		kasiraDemo?: (kind: DemoKind) => Promise<void>;
		/** Resolves once the demo data is in IndexedDB and the app has rendered. */
		kasiraReady?: Promise<void>;
	}
}

window.kasiraDemo = runDemo;
window.kasiraReady = appReady;
