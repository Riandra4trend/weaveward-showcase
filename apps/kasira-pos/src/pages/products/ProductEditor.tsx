import { ImageOff, Plus, Trash2 } from "lucide-react";
import { useId, useMemo, useState } from "react";
import { saveProduct } from "../../db/catalog-actions";
import { useCatalog } from "../../db/hooks";
import type { OutletId, Product, RecipeLine } from "../../db/schema";
import { pct, rp } from "../../lib/format";
import { PHOTO_KEYS } from "../../lib/photos";
import { Dialog, useToast } from "../../ui/overlay";
import { Badge, Button, clsx, Field, IconButton, Input, MoneyInput, ProductThumb, Segmented, Select, Switch, Textarea } from "../../ui/primitives";
import { CheckRow, fmtQty, OUTLET_OPTIONS, QtyInput, rpUnit } from "../inventory/common";

type Draft = Omit<Product, "id">;
type Errors = Partial<Record<"name" | "sku" | "barcode" | "categoryId" | "price" | "outlets" | "recipe", string>>;

function photoLabel(key: string): string {
	const words = key.replace(/-/g, " ");
	return words.charAt(0).toUpperCase() + words.slice(1);
}

export function marginTone(margin: number): "brand" | "neutral" | "warn" | "danger" {
	if (margin >= 0.6) return "brand";
	if (margin >= 0.4) return "neutral";
	if (margin >= 0.2) return "warn";
	return "danger";
}

function Section({ title, description, children, action }: { title: string; description?: string; children: React.ReactNode; action?: React.ReactNode }) {
	const id = useId();
	return (
		<section aria-labelledby={id} className="border-t border-line py-5 first:border-t-0 first:pt-0">
			<div className="mb-3 flex items-start justify-between gap-3">
				<div>
					<h3 id={id} className="text-[15px] font-semibold text-ink">
						{title}
					</h3>
					{description && <p className="mt-0.5 text-[13px] text-ink-3">{description}</p>}
				</div>
				{action}
			</div>
			{children}
		</section>
	);
}

export function ProductEditor({ product, onClose }: { product: Product | null; onClose: () => void }) {
	const catalog = useCatalog();
	const toast = useToast();
	const ids = { name: useId(), sku: useId(), barcode: useId(), category: useId(), price: useId(), cost: useId(), description: useId() };
	const firstMenuCategory = catalog.categories.find((category) => category.kind === "menu")?.id ?? "";
	const [draft, setDraft] = useState<Draft>(() =>
		product
			? { ...product, recipe: product.recipe.map((line) => ({ ...line })), modifierGroupIds: [...product.modifierGroupIds], outlets: [...product.outlets] }
			: {
					name: "",
					sku: "",
					barcode: "",
					categoryId: firstMenuCategory,
					kind: "menu",
					price: 0,
					cost: 0,
					taxable: true,
					modifierGroupIds: [],
					outlets: ["kemang", "riau"],
					photo: undefined,
					recipe: [],
					active: true,
					description: "",
				},
	);
	const [errors, setErrors] = useState<Errors>({});
	const [saving, setSaving] = useState(false);
	const set = <K extends keyof Draft>(key: K, value: Draft[K]) => {
		setDraft((current) => ({ ...current, [key]: value }));
		setErrors((current) => ({ ...current, [key]: undefined }));
	};

	const categories = catalog.categories.filter((category) => category.kind === draft.kind);
	const category = catalog.categoryMap.get(draft.categoryId);
	const recipeCost = useMemo(
		() => draft.recipe.reduce((sum, line) => sum + line.qty * (catalog.ingredientMap.get(line.ingredientId)?.cost ?? 0), 0),
		[draft.recipe, catalog.ingredientMap],
	);
	const totalCost = Math.round(draft.kind === "menu" ? recipeCost + draft.cost : draft.cost);
	const margin = draft.price > 0 ? (draft.price - totalCost) / draft.price : 0;

	const setKind = (kind: Draft["kind"]) => {
		setDraft((current) => ({
			...current,
			kind,
			categoryId: catalog.categoryMap.get(current.categoryId)?.kind === kind ? current.categoryId : (catalog.categories.find((item) => item.kind === kind)?.id ?? ""),
		}));
	};

	const updateLine = (index: number, patch: Partial<RecipeLine>) => {
		set(
			"recipe",
			draft.recipe.map((line, position) => (position === index ? { ...line, ...patch } : line)),
		);
	};
	const addLine = () => {
		const used = new Set(draft.recipe.map((line) => line.ingredientId));
		const next = catalog.ingredients.find((ingredient) => !used.has(ingredient.id));
		if (next) set("recipe", [...draft.recipe, { ingredientId: next.id, qty: 0 }]);
	};

	const validate = (): Errors => {
		const next: Errors = {};
		if (!draft.name.trim()) next.name = "Give the product a name";
		const sku = draft.sku.trim().toUpperCase();
		if (!sku) next.sku = "Enter a SKU";
		else if (catalog.products.some((item) => item.id !== product?.id && item.sku.toUpperCase() === sku)) next.sku = `${sku} is already used by another product`;
		const barcode = draft.barcode.trim();
		if (barcode && !/^\d{8,14}$/.test(barcode)) next.barcode = "Barcodes are 8 to 14 digits";
		else if (barcode && catalog.products.some((item) => item.id !== product?.id && item.barcode === barcode)) next.barcode = "Another product already has this barcode";
		if (!draft.categoryId) next.categoryId = "Choose a category";
		if (draft.price <= 0) next.price = "Price must be above Rp 0";
		if (draft.outlets.length === 0) next.outlets = "Choose at least one outlet";
		if (draft.kind === "menu" && draft.recipe.some((line) => line.qty <= 0)) next.recipe = "Every recipe line needs a quantity above 0";
		return next;
	};

	const save = async () => {
		const found = validate();
		setErrors(found);
		if (Object.values(found).some(Boolean)) {
			toast({ title: "Check the highlighted fields", tone: "error" });
			return;
		}
		setSaving(true);
		try {
			const saved = await saveProduct({
				...draft,
				id: product?.id,
				name: draft.name.trim(),
				sku: draft.sku.trim().toUpperCase(),
				barcode: draft.barcode.trim(),
				description: draft.description?.trim() || undefined,
				recipe: draft.kind === "menu" ? draft.recipe : [],
				modifierGroupIds: draft.kind === "menu" ? draft.modifierGroupIds : [],
			});
			toast({ title: product ? `${saved.name} updated` : `${saved.name} added to the menu`, description: `${rp(saved.price)}, ${pct(margin)} margin` });
			onClose();
		} catch (error) {
			toast({ title: "Could not save the product", description: (error as Error).message, tone: "error" });
		} finally {
			setSaving(false);
		}
	};

	return (
		<Dialog
			open
			onClose={onClose}
			variant="responsive-right"
			width="42rem"
			title={product ? `Edit ${product.name}` : "New product"}
			description={product ? `${product.sku}, ${catalog.categoryMap.get(product.categoryId)?.name ?? "Uncategorised"}` : "Add a menu item or a retail product to the register."}
			footer={
				<div className="flex items-center justify-between gap-3">
					<p className="hidden text-sm text-ink-3 md:block">
						Margin <span className={clsx("money font-semibold", margin < 0.4 ? "text-warn" : "text-brand-strong")}>{pct(margin)}</span>
					</p>
					<div className="flex flex-1 justify-end gap-2 md:flex-none">
						<Button onClick={onClose} className="flex-1 md:flex-none">
							Cancel
						</Button>
						<Button variant="primary" onClick={save} disabled={saving} className="flex-1 md:flex-none">
							{product ? "Save changes" : "Add product"}
						</Button>
					</div>
				</div>
			}
		>
			<form
				noValidate
				onSubmit={(event) => {
					event.preventDefault();
					void save();
				}}
			>
				<div className="mb-5 flex items-center gap-4 rounded-card border border-line bg-slate-50/70 p-3">
					<ProductThumb photo={draft.photo} name={draft.name || "New product"} color={category?.color ?? "#047857"} className="size-16 shrink-0 rounded-xl [container-type:inline-size]" />
					<div className="min-w-0 flex-1">
						<p className="truncate text-base font-semibold text-ink">{draft.name || "Untitled product"}</p>
						<p className="mt-0.5 text-sm text-ink-3">
							{category?.name ?? "No category"} <span aria-hidden>·</span> {draft.kind === "menu" ? "Menu item" : "Retail"}
						</p>
					</div>
					<div className="text-right">
						<p className="money text-lg font-bold text-ink">{rp(draft.price)}</p>
						<Badge tone={marginTone(margin)}>{pct(margin)} margin</Badge>
					</div>
				</div>

				<Section title="Basics">
					<div className="grid gap-4 md:grid-cols-2">
						<Field label="Product type" className="md:col-span-2">
							<Segmented
								label="Product type"
								value={draft.kind}
								onChange={setKind}
								options={[
									{ value: "menu", label: "Menu item" },
									{ value: "retail", label: "Retail product" },
								]}
								className="w-full md:w-auto"
							/>
						</Field>
						<Field label="Name" htmlFor={ids.name} error={errors.name} className="md:col-span-2">
							<Input id={ids.name} value={draft.name} invalid={Boolean(errors.name)} onChange={(event) => set("name", event.target.value)} placeholder="Es Kopi Susu Gula Aren" />
						</Field>
						<Field label="SKU" htmlFor={ids.sku} error={errors.sku} hint="Shown on receipts and stock reports">
							<Input id={ids.sku} value={draft.sku} invalid={Boolean(errors.sku)} onChange={(event) => set("sku", event.target.value.toUpperCase())} placeholder="ICE-009" className="uppercase" />
						</Field>
						<Field label="Barcode" htmlFor={ids.barcode} error={errors.barcode} hint="EAN-13 for scanning, optional">
							<Input id={ids.barcode} inputMode="numeric" value={draft.barcode} invalid={Boolean(errors.barcode)} onChange={(event) => set("barcode", event.target.value.replace(/\D/g, ""))} placeholder="8990000012345" />
						</Field>
						<Field label="Category" htmlFor={ids.category} error={errors.categoryId} className="md:col-span-2">
							<Select id={ids.category} value={draft.categoryId} onChange={(event) => set("categoryId", event.target.value)}>
								{categories.length === 0 && <option value="">Create a {draft.kind} category first</option>}
								{categories.map((item) => (
									<option key={item.id} value={item.id}>
										{item.name}
									</option>
								))}
							</Select>
						</Field>
						<Field label="Description" htmlFor={ids.description} hint="Optional, shown on the register tile" className="md:col-span-2">
							<Textarea id={ids.description} rows={2} value={draft.description ?? ""} onChange={(event) => set("description", event.target.value)} placeholder="Double ristretto, fresh milk and palm sugar" />
						</Field>
					</div>
				</Section>

				<Section title="Price and cost" description={draft.kind === "menu" ? "Cost is the recipe at moving-average ingredient cost plus packaging and labour." : "Retail cost is the moving-average unit cost, updated when goods are received."}>
					<div className="grid gap-4 md:grid-cols-2">
						<Field label="Selling price" htmlFor={ids.price} error={errors.price} hint={draft.taxable ? `Before PPN ${catalog.config.ppnRate}%` : "No PPN charged"}>
							<MoneyInput id={ids.price} value={draft.price} invalid={Boolean(errors.price)} onChange={(value) => set("price", value)} />
						</Field>
						<Field label={draft.kind === "menu" ? "Other cost per item" : "Unit cost"} htmlFor={ids.cost} hint={draft.kind === "menu" ? "Cup, lid, bag and labour" : "Moving average"}>
							<MoneyInput id={ids.cost} value={draft.cost} onChange={(value) => set("cost", value)} />
						</Field>
					</div>
					<dl className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-card border border-line bg-line md:grid-cols-4">
						{[
							{ label: "Recipe cost", value: draft.kind === "menu" ? rp(recipeCost) : "None" },
							{ label: "Total cost", value: rp(totalCost) },
							{ label: "Gross profit", value: rp(draft.price - totalCost) },
							{ label: "Margin", value: pct(margin) },
						].map((item) => (
							<div key={item.label} className="bg-white px-3 py-2.5">
								<dt className="text-[13px] text-ink-3">{item.label}</dt>
								<dd className="money mt-0.5 font-semibold text-ink">{item.value}</dd>
							</div>
						))}
					</dl>
					<div className="mt-4">
						<Switch checked={draft.taxable} onChange={(value) => set("taxable", value)} label={`Charge PPN ${catalog.config.ppnRate}%`} description="Turn off for gift cards and other untaxed items" />
					</div>
				</Section>

				{draft.kind === "menu" && (
					<Section
						title="Recipe"
						description="Each sale draws these ingredients from the outlet's stock."
						action={
							<Button size="sm" variant="soft" icon={Plus} onClick={addLine} disabled={draft.recipe.length >= catalog.ingredients.length}>
								Add ingredient
							</Button>
						}
					>
						{draft.recipe.length === 0 ? (
							<p className="rounded-card border border-dashed border-line-strong px-4 py-5 text-center text-sm text-ink-3">No ingredients yet. Add the beans, milk or flour this item uses so stock stays accurate.</p>
						) : (
							<ul className="flex flex-col gap-3">
								{draft.recipe.map((line, index) => {
									const ingredient = catalog.ingredientMap.get(line.ingredientId);
									const unit = ingredient?.unit ?? "g";
									return (
										<li key={`${line.ingredientId}-${index}`} className="grid grid-cols-[1fr_auto] items-center gap-2 rounded-control border border-line p-2 md:grid-cols-[minmax(0,1fr)_8.5rem_6.5rem_auto] md:border-0 md:p-0">
											<Select
												aria-label={`Ingredient for line ${index + 1}`}
												value={line.ingredientId}
												onChange={(event) => updateLine(index, { ingredientId: event.target.value })}
												className="col-span-2 md:col-span-1"
											>
												{catalog.ingredients.map((option) => (
													<option key={option.id} value={option.id} disabled={option.id !== line.ingredientId && draft.recipe.some((other) => other.ingredientId === option.id)}>
														{option.name}
													</option>
												))}
											</Select>
											<QtyInput aria-label={`Quantity of ${ingredient?.name ?? "ingredient"}`} value={line.qty} unit={unit} invalid={Boolean(errors.recipe) && line.qty <= 0} onChange={(value) => updateLine(index, { qty: value })} />
											<p className="money hidden text-right text-sm font-semibold text-ink md:block">{rp(line.qty * (ingredient?.cost ?? 0))}</p>
											<div className="col-span-2 flex items-center justify-between md:col-span-1">
												<span className="money text-sm text-ink-3 md:hidden">
													{rp(line.qty * (ingredient?.cost ?? 0))} at {rpUnit(ingredient?.cost ?? 0, unit)}
												</span>
												<IconButton icon={Trash2} label={`Remove ${ingredient?.name ?? "line"}`} onClick={() => set("recipe", draft.recipe.filter((_, position) => position !== index))} />
											</div>
										</li>
									);
								})}
							</ul>
						)}
						{errors.recipe && (
							<p role="alert" className="mt-2 text-[13px] font-medium text-danger">
								{errors.recipe}
							</p>
						)}
						{draft.recipe.length > 0 && (
							<p className="mt-3 text-[13px] text-ink-3">
								Per item: {draft.recipe.map((line) => `${fmtQty(line.qty, catalog.ingredientMap.get(line.ingredientId)?.unit ?? "g")} ${catalog.ingredientMap.get(line.ingredientId)?.name.toLowerCase() ?? ""}`).join(", ")}.
							</p>
						)}
					</Section>
				)}

				{draft.kind === "menu" && (
					<Section title="Modifier groups" description="Options the cashier is asked for at the register.">
						{catalog.modifierGroups.length === 0 ? (
							<p className="text-sm text-ink-3">No modifier groups yet. Create them in the Modifiers tab.</p>
						) : (
							<div className="grid gap-2 md:grid-cols-2">
								{catalog.modifierGroups.map((group) => (
									<CheckRow
										key={group.id}
										checked={draft.modifierGroupIds.includes(group.id)}
										onChange={(checked) => set("modifierGroupIds", checked ? [...draft.modifierGroupIds, group.id] : draft.modifierGroupIds.filter((id) => id !== group.id))}
										label={group.name}
										description={group.options.map((option) => option.name).join(", ")}
									/>
								))}
							</div>
						)}
					</Section>
				)}

				<Section title="Availability">
					<div className="grid gap-2 md:grid-cols-2">
						{OUTLET_OPTIONS.map((outlet) => (
							<CheckRow
								key={outlet.value}
								checked={draft.outlets.includes(outlet.value)}
								onChange={(checked) => set("outlets", checked ? [...draft.outlets, outlet.value] : draft.outlets.filter((id: OutletId) => id !== outlet.value))}
								label={catalog.outletMap.get(outlet.value)?.name ?? outlet.label}
								description={catalog.outletMap.get(outlet.value)?.city}
							/>
						))}
					</div>
					{errors.outlets && (
						<p role="alert" className="mt-2 text-[13px] font-medium text-danger">
							{errors.outlets}
						</p>
					)}
					<div className="mt-4">
						<Switch checked={draft.active} onChange={(value) => set("active", value)} label="Active" description="Inactive products are hidden from the register but keep their sales history" />
					</div>
				</Section>

				<Section title="Photo" description="Products without a photo get a tile in the category colour.">
					<div role="radiogroup" aria-label="Product photo" className="grid grid-cols-4 gap-2 md:grid-cols-6">
						<button
							type="button"
							role="radio"
							aria-checked={!draft.photo}
							aria-label="No photo"
							onClick={() => set("photo", undefined)}
							className={clsx(
								"relative flex aspect-square flex-col items-center justify-center gap-1 rounded-lg border-2 bg-slate-50 text-xs font-semibold text-ink-3 transition-colors hover:bg-slate-100",
								!draft.photo ? "border-brand-strong" : "border-transparent",
							)}
						>
							<ImageOff aria-hidden className="size-5" />
							No photo
						</button>
						{PHOTO_KEYS.map((key) => (
							<button
								key={key}
								type="button"
								role="radio"
								aria-checked={draft.photo === key}
								aria-label={photoLabel(key)}
								title={photoLabel(key)}
								onClick={() => set("photo", key)}
								className={clsx(
									"overflow-hidden rounded-lg border-2 transition-[border-color,transform] hover:scale-[1.03]",
									draft.photo === key ? "border-brand-strong ring-2 ring-brand/25" : "border-transparent",
								)}
							>
								<ProductThumb photo={key} name="" color="#047857" className="aspect-square w-full" />
							</button>
						))}
					</div>
				</Section>
			</form>
		</Dialog>
	);
}
