/** The shopping bag, kept in localStorage. Runs in the browser only. */

export interface ClientCatalog {
	products: Record<string, { name: string; category: string; url: string; image: string; sizes: { label: string; price: number }[] }>;
	bundles: Record<string, { name: string; url: string; image: string; price: number; value: number; items: string[] }>;
}

export interface BagLine {
	key: string;
	kind: "product" | "bundle";
	slug: string;
	size?: string;
	qty: number;
}

export interface BagState {
	lines: BagLine[];
	samples: string[];
}

export interface ResolvedLine extends BagLine {
	name: string;
	detail: string;
	url: string;
	image: string;
	unit: number;
	total: number;
	/** What the same items cost separately, for bundles. */
	compareAt?: number;
}

const KEY = "seri-bag-v1";
const ORDER_KEY = "seri-last-order";
export const MAX_QTY = 10;

let catalogCache: ClientCatalog | undefined;

export function catalog(): ClientCatalog {
	if (!catalogCache) {
		const node = document.getElementById("seri-catalog");
		catalogCache = JSON.parse(node?.textContent ?? '{"products":{},"bundles":{}}') as ClientCatalog;
	}
	return catalogCache;
}

export function readBag(): BagState {
	try {
		const parsed = JSON.parse(localStorage.getItem(KEY) ?? "") as BagState;
		if (Array.isArray(parsed.lines) && Array.isArray(parsed.samples)) return parsed;
	} catch {
		/* first visit or unreadable storage: start empty */
	}
	return { lines: [], samples: [] };
}

function writeBag(state: BagState): void {
	try {
		localStorage.setItem(KEY, JSON.stringify(state));
	} catch {
		/* private mode: the bag still works for this page view */
	}
	document.dispatchEvent(new CustomEvent("bag:change", { detail: state }));
}

const lineKey = (kind: BagLine["kind"], slug: string, size?: string): string => `${kind}:${slug}${size ? `:${size}` : ""}`;

export function addProduct(slug: string, size: string, qty = 1): void {
	const state = readBag();
	const key = lineKey("product", slug, size);
	const existing = state.lines.find((line) => line.key === key);
	if (existing) existing.qty = Math.min(MAX_QTY, existing.qty + qty);
	else state.lines.push({ key, kind: "product", slug, size, qty: Math.min(MAX_QTY, qty) });
	writeBag(state);
}

/** Adds several products at their smallest size, skipping any already in the bag. */
export function addMany(slugs: string[]): number {
	const state = readBag();
	const data = catalog();
	let added = 0;
	for (const slug of slugs) {
		const product = data.products[slug];
		if (!product) continue;
		if (state.lines.some((line) => line.kind === "product" && line.slug === slug)) continue;
		const size = product.sizes[0].label;
		state.lines.push({ key: lineKey("product", slug, size), kind: "product", slug, size, qty: 1 });
		added += 1;
	}
	writeBag(state);
	return added;
}

export function addBundle(slug: string): void {
	const state = readBag();
	const key = lineKey("bundle", slug);
	const existing = state.lines.find((line) => line.key === key);
	if (existing) existing.qty = Math.min(MAX_QTY, existing.qty + 1);
	else state.lines.push({ key, kind: "bundle", slug, qty: 1 });
	writeBag(state);
}

export function setQty(key: string, qty: number): void {
	const state = readBag();
	state.lines = state.lines
		.map((line) => (line.key === key ? { ...line, qty: Math.max(0, Math.min(MAX_QTY, qty)) } : line))
		.filter((line) => line.qty > 0);
	writeBag(state);
}

export function removeLine(key: string): void {
	setQty(key, 0);
}

export function setSamples(samples: string[]): void {
	const state = readBag();
	state.samples = samples;
	writeBag(state);
}

export function clearBag(): void {
	writeBag({ lines: [], samples: [] });
}

export function resolve(state: BagState = readBag()): ResolvedLine[] {
	const data = catalog();
	const out: ResolvedLine[] = [];
	for (const line of state.lines) {
		if (line.kind === "product") {
			const product = data.products[line.slug];
			const size = product?.sizes.find((option) => option.label === line.size);
			if (!product || !size) continue;
			out.push({ ...line, name: product.name, detail: `${product.category}, ${size.label}`, url: product.url, image: product.image, unit: size.price, total: size.price * line.qty });
		} else {
			const bundle = data.bundles[line.slug];
			if (!bundle) continue;
			out.push({
				...line,
				name: bundle.name,
				detail: `Routine bundle, ${bundle.items.length} full sizes`,
				url: bundle.url,
				image: bundle.image,
				unit: bundle.price,
				total: bundle.price * line.qty,
				compareAt: bundle.value * line.qty,
			});
		}
	}
	return out;
}

export const count = (state: BagState = readBag()): number => state.lines.reduce((sum, line) => sum + line.qty, 0);

export const subtotal = (lines: ResolvedLine[]): number => lines.reduce((sum, line) => sum + line.total, 0);

export const rupiah = (value: number): string =>
	new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);

export interface PlacedOrder {
	number: string;
	placedAt: string;
	name: string;
	email: string;
	phone: string;
	address: string;
	city: string;
	courier: string;
	courierEta: string;
	payment: string;
	lines: ResolvedLine[];
	samples: string[];
	subtotal: number;
	shipping: number;
	total: number;
}

export function saveOrder(order: PlacedOrder): void {
	try {
		sessionStorage.setItem(ORDER_KEY, JSON.stringify(order));
	} catch {
		/* the confirmation page falls back to its empty state */
	}
}

export function readOrder(): PlacedOrder | undefined {
	try {
		return JSON.parse(sessionStorage.getItem(ORDER_KEY) ?? "") as PlacedOrder;
	} catch {
		return undefined;
	}
}

export const escapeHtml = (value: string): string =>
	value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char);
