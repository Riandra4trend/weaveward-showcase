import { useLiveQuery } from "dexie-react-hooks";
import { createContext, createElement, type ReactNode, useContext, useMemo } from "react";
import type { PricingContext } from "../lib/pricing";
import { DEFAULT_CONFIG } from "./catalog";
import { type Category, type Config, db, type Ingredient, type ModifierGroup, type Outlet, type OutletId, type Product, type Promotion, type Shift, type Staff, type Supplier } from "./schema";

export interface Catalog {
	ready: boolean;
	products: Product[];
	productMap: Map<string, Product>;
	categories: Category[];
	categoryMap: Map<string, Category>;
	modifierGroups: ModifierGroup[];
	groupMap: Map<string, ModifierGroup>;
	ingredients: Ingredient[];
	ingredientMap: Map<string, Ingredient>;
	promotions: Promotion[];
	outlets: Outlet[];
	outletMap: Map<OutletId, Outlet>;
	staff: Staff[];
	staffMap: Map<string, Staff>;
	suppliers: Supplier[];
	supplierMap: Map<string, Supplier>;
	config: Config;
}

const CatalogContext = createContext<Catalog | null>(null);

/** Everything the register and back office look up by id, kept live from IndexedDB. */
export function useCatalog(): Catalog {
	const catalog = useContext(CatalogContext);
	if (!catalog) throw new Error("useCatalog outside CatalogProvider");
	return catalog;
}

/** One live query for the whole app; every screen reads the same maps. */
export function CatalogProvider({ children }: { children: ReactNode }) {
	const data = useLiveQuery(async () => {
		const [products, categories, modifierGroups, ingredients, promotions, outlets, staff, suppliers, config] = await Promise.all([
			db.products.toArray(),
			db.categories.orderBy("sort").toArray(),
			db.modifierGroups.toArray(),
			db.ingredients.toArray(),
			db.promotions.toArray(),
			db.outlets.toArray(),
			db.staff.toArray(),
			db.suppliers.toArray(),
			db.settings.get("config"),
		]);
		return { products, categories, modifierGroups, ingredients, promotions, outlets, staff, suppliers, config };
	}, []);
	const value = useMemo<Catalog>(() => {
		const products = data?.products ?? [];
		const categories = data?.categories ?? [];
		const modifierGroups = data?.modifierGroups ?? [];
		const ingredients = data?.ingredients ?? [];
		const outlets = data?.outlets ?? [];
		const staff = data?.staff ?? [];
		const suppliers = data?.suppliers ?? [];
		return {
			ready: Boolean(data),
			products,
			productMap: new Map(products.map((item) => [item.id, item])),
			categories,
			categoryMap: new Map(categories.map((item) => [item.id, item])),
			modifierGroups,
			groupMap: new Map(modifierGroups.map((item) => [item.id, item])),
			ingredients,
			ingredientMap: new Map(ingredients.map((item) => [item.id, item])),
			promotions: data?.promotions ?? [],
			outlets,
			outletMap: new Map(outlets.map((item) => [item.id, item])),
			staff,
			staffMap: new Map(staff.map((item) => [item.id, item])),
			suppliers,
			supplierMap: new Map(suppliers.map((item) => [item.id, item])),
			config: data?.config ?? DEFAULT_CONFIG,
		};
	}, [data]);
	if (!data) return null;
	return createElement(CatalogContext.Provider, { value }, children);
}

export function pricingContext(catalog: Catalog, outletId: OutletId, at = Date.now()): PricingContext {
	return {
		products: catalog.productMap,
		ingredients: catalog.ingredientMap,
		modifierGroups: catalog.groupMap,
		config: catalog.config,
		promotions: catalog.promotions,
		outletId,
		at,
	};
}

export function useOpenShift(outletId: OutletId): Shift | null | undefined {
	return useLiveQuery(
		async () => (await db.shifts.where("outletId").equals(outletId).filter((shift) => shift.status === "open").first()) ?? null,
		[outletId],
	);
}

/** Display name and unit for an ingredient or retail product in stock screens. */
export function stockItemLabel(catalog: Catalog, itemId: string): { name: string; unit: string } {
	const ingredient = catalog.ingredientMap.get(itemId);
	if (ingredient) return { name: ingredient.name, unit: ingredient.unit };
	const product = catalog.productMap.get(itemId);
	return { name: product?.name ?? itemId, unit: "pcs" };
}
