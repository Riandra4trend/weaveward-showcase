/** The wishlist: a list of SKUs in localStorage, shared by every heart button. */

export const WISH_KEY = "sekar:wishlist:v1";
const EVENT = "sekar:wish-change";

export function readWishlist(): string[] {
	try {
		const raw = localStorage.getItem(WISH_KEY);
		const parsed = raw ? (JSON.parse(raw) as unknown) : [];
		return Array.isArray(parsed) ? parsed.filter((sku): sku is string => typeof sku === "string") : [];
	} catch {
		return [];
	}
}

function write(skus: string[]): void {
	try {
		localStorage.setItem(WISH_KEY, JSON.stringify(skus));
	} catch {
		/* Storage unavailable: the heart still toggles for this page view. */
	}
	window.dispatchEvent(new CustomEvent(EVENT, { detail: skus }));
}

export function isWished(sku: string): boolean {
	return readWishlist().includes(sku);
}

/** Toggles a SKU and returns whether it is now saved. */
export function toggleWish(sku: string): boolean {
	const list = readWishlist();
	const saved = list.includes(sku);
	write(saved ? list.filter((entry) => entry !== sku) : [sku, ...list]);
	return !saved;
}

export function removeWish(sku: string): void {
	write(readWishlist().filter((entry) => entry !== sku));
}

export function onWishChange(listener: (skus: string[]) => void): void {
	window.addEventListener(EVENT, () => listener(readWishlist()));
	window.addEventListener("storage", (event) => {
		if (event.key === null || event.key === WISH_KEY) listener(readWishlist());
	});
}

/** Syncs every `[data-wish]` heart button inside `root` with the stored list. */
export function syncHearts(root: ParentNode = document): void {
	const list = readWishlist();
	root.querySelectorAll<HTMLButtonElement>("[data-wish]").forEach((button) => {
		const saved = list.includes(button.dataset.wish ?? "");
		button.setAttribute("aria-pressed", String(saved));
		const name = button.dataset.wishName ?? "this piece";
		button.setAttribute("aria-label", saved ? `Remove ${name} from wishlist` : `Save ${name} to wishlist`);
	});
}
