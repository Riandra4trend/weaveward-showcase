import { useLiveQuery } from "dexie-react-hooks";
import { createContext, createElement, type ReactNode, useContext, useMemo } from "react";
import { type AdminPermission, type AdminUser, type Banner, type CartLine, type Category, db, DEMO_CUSTOMER_ID, type Customer, type Product, type Rail, ROLE_PERMISSIONS, type Variant } from "./schema";

export interface Catalog {
	/** Every product, hidden ones included (the admin needs them). */
	products: Product[];
	/** Products the shop shows. */
	shopProducts: Product[];
	productMap: Map<string, Product>;
	categories: Category[];
	categoryMap: Map<string, Category>;
	banners: Banner[];
	rails: Rail[];
}

const CatalogContext = createContext<Catalog | null>(null);

/** Catalogue, homepage banners and rails from one live query: an admin edit shows up in the shop at once. */
export function useCatalog(): Catalog {
	const catalog = useContext(CatalogContext);
	if (!catalog) throw new Error("useCatalog outside CatalogProvider");
	return catalog;
}

export function CatalogProvider({ children }: { children: ReactNode }) {
	const data = useLiveQuery(async () => {
		const [products, categories, banners, rails] = await Promise.all([db.products.toArray(), db.categories.orderBy("sort").toArray(), db.banners.orderBy("sort").toArray(), db.rails.orderBy("sort").toArray()]);
		return { products, categories, banners, rails };
	}, []);
	const value = useMemo<Catalog | null>(() => {
		if (!data) return null;
		return {
			products: data.products,
			shopProducts: data.products.filter((product) => product.visible),
			productMap: new Map(data.products.map((product) => [product.id, product])),
			categories: data.categories,
			categoryMap: new Map(data.categories.map((category) => [category.id, category])),
			banners: data.banners,
			rails: data.rails,
		};
	}, [data]);
	if (!value) return null;
	return createElement(CatalogContext.Provider, { value }, children);
}

export interface CartEntry {
	line: CartLine;
	product: Product;
	variant: Variant;
}

/** Cart lines joined with their product and variant. Lines whose product was deleted are left out. */
export function useCart(): CartEntry[] | undefined {
	const { productMap } = useCatalog();
	const lines = useLiveQuery(() => db.cart.orderBy("addedAt").toArray(), []);
	return useMemo(() => {
		if (!lines) return undefined;
		const entries: CartEntry[] = [];
		for (const line of lines) {
			const product = productMap.get(line.productId);
			const variant = product?.variants.find((item) => item.name === line.variant) ?? product?.variants[0];
			if (product && variant) entries.push({ line, product, variant });
		}
		return entries;
	}, [lines, productMap]);
}

/** Number of cart lines, the figure on the bag badge. */
export function useCartCount(): number {
	return useLiveQuery(() => db.cart.count(), [], 0);
}

export function useWishIds(): Set<string> {
	const ids = useLiveQuery(() => db.wishlist.orderBy("addedAt").reverse().primaryKeys(), []);
	return useMemo(() => new Set(ids ?? []), [ids]);
}

export function useMeta<T>(key: string, fallback: T): T {
	const row = useLiveQuery(() => db.meta.get(key), [key]);
	return (row?.value as T | undefined) ?? fallback;
}

export function useCustomer(): { customer: Customer | undefined; signedIn: boolean; loading: boolean } {
	const customer = useLiveQuery(() => db.customers.get(DEMO_CUSTOMER_ID), []);
	const session = useLiveQuery(() => db.meta.get("customerSession"), []);
	return { customer, signedIn: Boolean((session?.value as { signedIn?: boolean } | undefined)?.signedIn), loading: session === undefined };
}

export interface AdminSession {
	user: AdminUser | null;
	loading: boolean;
	can: (permission: AdminPermission) => boolean;
}

export function useAdminSession(): AdminSession {
	const data = useLiveQuery(async () => {
		const session = await db.meta.get("adminSession");
		const userId = (session?.value as { userId?: string | null } | undefined)?.userId;
		const user = userId ? await db.admins.get(userId) : undefined;
		return { user: user && user.active ? user : null };
	}, []);
	return useMemo(() => {
		const user = data?.user ?? null;
		return { user, loading: data === undefined, can: (permission: AdminPermission) => (user ? ROLE_PERMISSIONS[user.role].includes(permission) : false) };
	}, [data]);
}

export function useUnreadNotices(): number {
	return useLiveQuery(() => db.notices.filter((notice) => !notice.read).count(), [], 0);
}
