import { ArrowDown, ArrowUp, Check, FolderPlus, Pencil, Trash2 } from "lucide-react";
import { useId, useState } from "react";
import { deleteCategory, moveCategory, saveCategory } from "../../db/catalog-actions";
import { useCatalog } from "../../db/hooks";
import type { Category } from "../../db/schema";
import { ConfirmDialog, Dialog, useToast } from "../../ui/overlay";
import { Badge, Button, Card, CardHeader, clsx, EmptyState, Field, IconButton, Input, Segmented } from "../../ui/primitives";
import { ListSkeleton } from "../inventory/common";

const SWATCHES: { color: string; name: string }[] = [
	{ color: "#92400e", name: "Roast brown" },
	{ color: "#b45309", name: "Caramel" },
	{ color: "#c2410c", name: "Terracotta" },
	{ color: "#be123c", name: "Raspberry" },
	{ color: "#047857", name: "Pandan green" },
	{ color: "#4d7c0f", name: "Olive" },
	{ color: "#0e7490", name: "Teal" },
	{ color: "#1d4ed8", name: "Indigo" },
	{ color: "#6d28d9", name: "Taro purple" },
	{ color: "#334155", name: "Slate" },
];

function CategoryEditor({ category, inUse, onClose }: { category: Category | null; inUse: number; onClose: () => void }) {
	const toast = useToast();
	const nameId = useId();
	const catalog = useCatalog();
	const [name, setName] = useState(category?.name ?? "");
	const [kind, setKind] = useState<Category["kind"]>(category?.kind ?? "menu");
	const [color, setColor] = useState(category?.color ?? SWATCHES[0]?.color ?? "#92400e");
	const [error, setError] = useState("");
	const [saving, setSaving] = useState(false);

	const save = async () => {
		const trimmed = name.trim();
		if (!trimmed) return setError("Give the category a name");
		if (catalog.categories.some((item) => item.id !== category?.id && item.name.toLowerCase() === trimmed.toLowerCase())) return setError(`There is already a category called ${trimmed}`);
		setSaving(true);
		try {
			await saveCategory({ id: category?.id, name: trimmed, kind, color });
			toast({ title: category ? `${trimmed} updated` : `${trimmed} created`, description: category ? undefined : "Assign products to it from the product editor." });
			onClose();
		} catch (failure) {
			toast({ title: "Could not save the category", description: (failure as Error).message, tone: "error" });
		} finally {
			setSaving(false);
		}
	};

	return (
		<Dialog
			open
			onClose={onClose}
			variant="responsive"
			width="30rem"
			title={category ? `Edit ${category.name}` : "New category"}
			footer={
				<div className="flex justify-end gap-2">
					<Button onClick={onClose} className="flex-1 md:flex-none">
						Cancel
					</Button>
					<Button variant="primary" onClick={save} disabled={saving} className="flex-1 md:flex-none">
						{category ? "Save category" : "Create category"}
					</Button>
				</div>
			}
		>
			<form
				noValidate
				className="flex flex-col gap-5"
				onSubmit={(event) => {
					event.preventDefault();
					void save();
				}}
			>
				<Field label="Name" htmlFor={nameId} error={error}>
					<Input
						id={nameId}
						autoFocus
						value={name}
						invalid={Boolean(error)}
						onChange={(event) => {
							setName(event.target.value);
							setError("");
						}}
						placeholder="Seasonal Specials"
					/>
				</Field>
				<Field label="Type" hint={inUse > 0 ? `Type is locked while ${inUse} products use this category` : "Menu categories hold recipes; retail ones hold stocked goods"}>
					<Segmented
						label="Category type"
						value={kind}
						onChange={(value) => inUse === 0 && setKind(value)}
						options={[
							{ value: "menu", label: "Menu" },
							{ value: "retail", label: "Retail" },
						]}
						className={clsx("w-full md:w-auto", inUse > 0 && "pointer-events-none opacity-60")}
					/>
				</Field>
				<fieldset>
					<legend className="text-sm font-medium text-ink-2">Colour</legend>
					<p className="text-[13px] text-ink-4">Used for product tiles without a photo and for chart series</p>
					<div role="radiogroup" aria-label="Category colour" className="mt-2.5 flex flex-wrap gap-2">
						{SWATCHES.map((swatch) => (
							<button
								key={swatch.color}
								type="button"
								role="radio"
								aria-checked={color === swatch.color}
								aria-label={swatch.name}
								title={swatch.name}
								onClick={() => setColor(swatch.color)}
								className={clsx(
									"grid size-11 place-items-center rounded-full ring-offset-2 transition-transform hover:scale-105",
									color === swatch.color && "ring-2 ring-ink",
								)}
								style={{ background: swatch.color }}
							>
								{color === swatch.color && <Check aria-hidden className="size-5 text-white" />}
							</button>
						))}
					</div>
				</fieldset>
			</form>
		</Dialog>
	);
}

export function CategoriesTab({ createOpen, onCreateClose }: { createOpen: boolean; onCreateClose: () => void }) {
	const catalog = useCatalog();
	const toast = useToast();
	const [editing, setEditing] = useState<Category | null>(null);
	const [deleting, setDeleting] = useState<Category | null>(null);

	const counts = new Map<string, number>();
	for (const product of catalog.products) counts.set(product.categoryId, (counts.get(product.categoryId) ?? 0) + 1);

	const move = async (category: Category, direction: -1 | 1) => {
		await moveCategory(category.id, direction);
		toast({ title: `${category.name} moved ${direction < 0 ? "up" : "down"}`, tone: "info" });
	};

	const askDelete = (category: Category) => {
		const used = counts.get(category.id) ?? 0;
		if (used > 0) {
			toast({ title: `${category.name} is in use`, description: `Move its ${used} products to another category before deleting it.`, tone: "error" });
			return;
		}
		setDeleting(category);
	};

	if (!catalog.ready) {
		return (
			<Card className="mt-5">
				<ListSkeleton rows={8} />
			</Card>
		);
	}

	const groups: { kind: Category["kind"]; title: string; description: string }[] = [
		{ kind: "menu", title: "Menu categories", description: "Made to order from recipes. The order here is the order on the register." },
		{ kind: "retail", title: "Retail categories", description: "Packaged goods counted as stock items." },
	];

	return (
		<div className="mt-5 grid gap-5 xl:grid-cols-2">
			{groups.map((group) => {
				const list = catalog.categories.filter((category) => category.kind === group.kind);
				return (
					<Card key={group.kind}>
						<CardHeader title={group.title} description={group.description} />
						{list.length === 0 ? (
							<EmptyState icon={FolderPlus} title={`No ${group.kind} categories yet`}>
								Create one with the New category button.
							</EmptyState>
						) : (
							<ol className="mt-3 divide-y divide-line border-t border-line">
								{list.map((category, index) => {
									const used = counts.get(category.id) ?? 0;
									return (
										<li key={category.id} className="flex items-center gap-3 px-4 py-2.5 md:px-5">
											<span className="money w-5 text-center text-sm font-semibold text-ink-4">{index + 1}</span>
											<span aria-hidden className="size-9 shrink-0 rounded-lg shadow-inner" style={{ background: category.color }} />
											<div className="min-w-0 flex-1">
												<p className="truncate font-semibold text-ink">{category.name}</p>
												<p className="text-[13px] text-ink-3">{used === 1 ? "1 product" : `${used} products`}</p>
											</div>
											{used === 0 && (
												<Badge tone="warn" className="hidden md:inline-flex">
													Empty
												</Badge>
											)}
											<div className="flex items-center">
												<IconButton icon={ArrowUp} size="sm" label={`Move ${category.name} up`} disabled={index === 0} onClick={() => void move(category, -1)} className="disabled:opacity-40" />
												<IconButton icon={ArrowDown} size="sm" label={`Move ${category.name} down`} disabled={index === list.length - 1} onClick={() => void move(category, 1)} className="disabled:opacity-40" />
												<IconButton icon={Pencil} size="sm" label={`Edit ${category.name}`} onClick={() => setEditing(category)} />
												<IconButton
													icon={Trash2}
													size="sm"
													label={used > 0 ? `${category.name} has products and cannot be deleted` : `Delete ${category.name}`}
													aria-disabled={used > 0 || undefined}
													onClick={() => askDelete(category)}
													className={clsx("hover:text-danger", used > 0 && "opacity-40")}
												/>
											</div>
										</li>
									);
								})}
							</ol>
						)}
					</Card>
				);
			})}

			{editing && <CategoryEditor key={editing.id} category={editing} inUse={counts.get(editing.id) ?? 0} onClose={() => setEditing(null)} />}
			{createOpen && <CategoryEditor key="new" category={null} inUse={0} onClose={onCreateClose} />}
			<ConfirmDialog
				open={Boolean(deleting)}
				onClose={() => setDeleting(null)}
				title={`Delete ${deleting?.name ?? "category"}?`}
				confirmLabel="Delete category"
				tone="danger"
				onConfirm={async () => {
					if (!deleting) return;
					try {
						await deleteCategory(deleting.id);
						toast({ title: `${deleting.name} deleted` });
					} catch (failure) {
						toast({ title: "Could not delete", description: (failure as Error).message, tone: "error" });
					}
					setDeleting(null);
				}}
			>
				No products use this category, so nothing else changes. You can create it again at any time.
			</ConfirmDialog>
		</div>
	);
}
