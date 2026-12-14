import { BRAND_NAME, CONDITION_LABEL } from "../db/catalog";
import type { BrandId, CategoryId, Condition, Product, Rail } from "../db/schema";

export type SortKey = "terbaru" | "termurah" | "termahal" | "terlaris";

export const SORT_LABEL: Record<SortKey, string> = { terbaru: "Terbaru", termurah: "Harga terendah", termahal: "Harga tertinggi", terlaris: "Terlaris" };

export interface Filters {
	q: string;
	category?: CategoryId;
	/** Category chips on the all-products list (the category route fixes `category` instead). */
	categories: CategoryId[];
	types: string[];
	brands: BrandId[];
	series: string[];
	conditions: Condition[];
	min?: number;
	max?: number;
	inStock: boolean;
	promo: boolean;
	sort: SortKey;
}

const list = (params: URLSearchParams, key: string) => (params.get(key) ?? "").split(",").filter(Boolean);
const numberOrUndefined = (value: string | null) => (value && Number.isFinite(Number(value)) ? Number(value) : undefined);

/** Every filter lives in the URL so a filtered list can be shared, bookmarked and restored with Back. */
export function readFilters(params: URLSearchParams, category?: CategoryId): Filters {
	const sort = params.get("urut");
	return {
		q: params.get("q") ?? "",
		category,
		categories: list(params, "kategori") as CategoryId[],
		types: list(params, "tipe"),
		brands: list(params, "merek") as BrandId[],
		series: list(params, "seri"),
		conditions: list(params, "kondisi") as Condition[],
		min: numberOrUndefined(params.get("min")),
		max: numberOrUndefined(params.get("max")),
		inStock: params.get("stok") === "1",
		promo: params.get("promo") === "1",
		sort: sort === "termurah" || sort === "termahal" || sort === "terlaris" ? sort : "terbaru",
	};
}

export function writeFilters(filters: Filters, base?: URLSearchParams): URLSearchParams {
	const params = new URLSearchParams(base);
	const set = (key: string, value: string | undefined) => (value ? params.set(key, value) : params.delete(key));
	set("q", filters.q.trim() || undefined);
	set("kategori", filters.categories.join(",") || undefined);
	set("tipe", filters.types.join(",") || undefined);
	set("merek", filters.brands.join(",") || undefined);
	set("seri", filters.series.join(",") || undefined);
	set("kondisi", filters.conditions.join(",") || undefined);
	set("min", filters.min !== undefined ? String(filters.min) : undefined);
	set("max", filters.max !== undefined ? String(filters.max) : undefined);
	set("stok", filters.inStock ? "1" : undefined);
	set("promo", filters.promo ? "1" : undefined);
	set("urut", filters.sort === "terbaru" ? undefined : filters.sort);
	return params;
}

export function activeFilterCount(filters: Filters): number {
	return filters.categories.length + filters.types.length + filters.brands.length + filters.series.length + filters.conditions.length + (filters.min !== undefined || filters.max !== undefined ? 1 : 0) + (filters.inStock ? 1 : 0) + (filters.promo ? 1 : 0);
}

/** Lower-case haystack: name, brand, type, condition, SKU and every compatible model, so "drum ir 5000" finds the drum. */
export function searchText(product: Product): string {
	return [product.name, BRAND_NAME[product.brand], product.type, CONDITION_LABEL[product.condition], product.sku, ...product.compat, ...product.series].join(" ").toLowerCase();
}

export function matchesQuery(product: Product, q: string): boolean {
	const words = q.toLowerCase().replace(/[^a-z0-9 ]+/g, " ").split(/\s+/).filter(Boolean);
	if (words.length === 0) return true;
	const hay = searchText(product).replace(/[^a-z0-9 ]+/g, " ");
	return words.every((word) => hay.includes(word));
}

export function applyFilters(products: Product[], filters: Filters): Product[] {
	const result = products.filter((product) => {
		if (filters.categories.length && !filters.categories.includes(product.category)) return false;
		if (filters.category && product.category !== filters.category) return false;
		if (filters.types.length && !filters.types.includes(product.type)) return false;
		if (filters.brands.length && !filters.brands.includes(product.brand)) return false;
		if (filters.series.length && !filters.series.some((series) => product.series.includes(series) || product.compat.includes(series))) return false;
		if (filters.conditions.length && !product.variants.some((variant) => filters.conditions.includes(variant.condition))) return false;
		if (filters.min !== undefined && product.price < filters.min) return false;
		if (filters.max !== undefined && product.price > filters.max) return false;
		if (filters.inStock && product.variants.every((variant) => variant.stock <= 0)) return false;
		if (filters.promo && !(product.compareAt && product.compareAt > product.price)) return false;
		return matchesQuery(product, filters.q);
	});
	return sortProducts(result, filters.sort);
}

export function sortProducts(products: Product[], sort: SortKey): Product[] {
	const sorted = [...products];
	if (sort === "termurah") sorted.sort((a, b) => a.price - b.price);
	else if (sort === "termahal") sorted.sort((a, b) => b.price - a.price);
	else if (sort === "terlaris") sorted.sort((a, b) => b.sold - a.sold);
	else sorted.sort((a, b) => b.createdAt - a.createdAt);
	return sorted;
}

/** Products a homepage rail shows, from its rule. */
export function railProducts(rail: Rail, products: Product[], limit = 10): Product[] {
	const rule = rail.rule;
	let picked: Product[];
	if (rule === "terlaris") picked = sortProducts(products, "terlaris");
	else if (rule === "promo") picked = sortProducts(products.filter((product) => product.compareAt && product.compareAt > product.price), "terlaris");
	else if (rule === "baru") picked = sortProducts(products, "terbaru");
	else if (rule === "unggulan") picked = sortProducts(products.filter((product) => product.featured), "terlaris");
	else {
		const [kind, value = ""] = rule.split(":") as [string, string];
		if (kind === "kategori") picked = products.filter((product) => product.category === value);
		else if (kind === "merek") picked = products.filter((product) => product.brand === value);
		else if (kind === "seri") picked = products.filter((product) => product.series.includes(value));
		else if (kind === "kondisi") picked = products.filter((product) => product.variants.some((variant) => variant.condition === value));
		else picked = products;
		picked = sortProducts(picked, "terlaris");
	}
	return picked.slice(0, limit);
}

/** Link to the full list behind a rail's "Lihat semua". */
export function railLink(rail: Rail): string {
	const rule = rail.rule;
	if (rule === "terlaris") return "/produk?urut=terlaris";
	if (rule === "promo") return "/produk?promo=1&urut=terlaris";
	if (rule === "baru" || rule === "unggulan") return "/produk";
	const [kind, value = ""] = rule.split(":") as [string, string];
	if (kind === "kategori") return `/kategori/${value}`;
	if (kind === "merek") return `/produk?merek=${value}`;
	if (kind === "seri") return `/produk?seri=${encodeURIComponent(value)}`;
	if (kind === "kondisi") return `/produk?kondisi=${value}`;
	return "/produk";
}

/** "CANON · ORIGINAL", the caption above every product name. */
export function productCaption(product: Product, condition = product.condition): string {
	return `${BRAND_NAME[product.brand]} · ${CONDITION_LABEL[condition]}`;
}
