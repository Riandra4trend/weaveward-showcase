import { uid } from "../lib/format";
import { type Category, db, type ModifierGroup, type Product } from "./schema";

/* Products */

/** Creates or replaces a product. A product without an id gets a new one. */
export async function saveProduct(input: Omit<Product, "id"> & { id?: string }): Promise<Product> {
	const product: Product = { ...input, id: input.id ?? uid("p") };
	await db.products.put(product);
	return product;
}

/* Categories */

export async function saveCategory(input: Pick<Category, "name" | "kind" | "color"> & { id?: string }): Promise<Category> {
	return db.transaction("rw", [db.categories, db.products], async () => {
		if (input.id) {
			const current = await db.categories.get(input.id);
			if (!current) throw new Error("Category not found");
			if (current.kind !== input.kind && (await db.products.where("categoryId").equals(input.id).count()) > 0) {
				throw new Error("Move the products out of this category before changing its type");
			}
			const next: Category = { ...current, name: input.name, kind: input.kind, color: input.color };
			await db.categories.put(next);
			return next;
		}
		const all = await db.categories.toArray();
		const sort = all.reduce((max, category) => Math.max(max, category.sort), 0) + 1;
		const category: Category = { id: uid("cat"), name: input.name, kind: input.kind, color: input.color, sort };
		await db.categories.add(category);
		return category;
	});
}

/** Swaps a category with its neighbour of the same kind and renumbers every category from 1. */
export async function moveCategory(id: string, direction: -1 | 1): Promise<void> {
	await db.transaction("rw", db.categories, async () => {
		const all = await db.categories.orderBy("sort").toArray();
		const index = all.findIndex((category) => category.id === id);
		const current = all[index];
		if (!current) return;
		let target = index + direction;
		while (all[target] && all[target]?.kind !== current.kind) target += direction;
		const neighbour = all[target];
		if (!neighbour) return;
		all[index] = neighbour;
		all[target] = current;
		await db.categories.bulkPut(all.map((category, position) => ({ ...category, sort: position + 1 })));
	});
}

export async function deleteCategory(id: string): Promise<void> {
	await db.transaction("rw", [db.categories, db.products], async () => {
		const inUse = await db.products.where("categoryId").equals(id).count();
		if (inUse > 0) throw new Error(`${inUse} products still use this category`);
		await db.categories.delete(id);
	});
}

/* Modifier groups */

export async function saveModifierGroup(input: Omit<ModifierGroup, "id"> & { id?: string }): Promise<ModifierGroup> {
	const group: ModifierGroup = { ...input, id: input.id ?? uid("mg") };
	await db.modifierGroups.put(group);
	return group;
}

/** Deletes a modifier group and detaches it from every product that offered it. Returns how many products changed. */
export async function deleteModifierGroup(id: string): Promise<number> {
	return db.transaction("rw", [db.modifierGroups, db.products], async () => {
		const users = await db.products.filter((product) => product.modifierGroupIds.includes(id)).toArray();
		await db.products.bulkPut(users.map((product) => ({ ...product, modifierGroupIds: product.modifierGroupIds.filter((groupId) => groupId !== id) })));
		await db.modifierGroups.delete(id);
		return users.length;
	});
}
