import { ListPlus, Pencil, Plus, SlidersHorizontal, Trash2 } from "lucide-react";
import { useId, useState } from "react";
import { deleteModifierGroup, saveModifierGroup } from "../../db/catalog-actions";
import { type Catalog, useCatalog } from "../../db/hooks";
import type { ModifierGroup, ModifierOption } from "../../db/schema";
import { rp, uid } from "../../lib/format";
import { ConfirmDialog, Dialog, useToast } from "../../ui/overlay";
import { Badge, Button, Card, EmptyState, Field, IconButton, Input, MoneyInput, Segmented, Skeleton } from "../../ui/primitives";
import { fmtQtySigned } from "../inventory/common";

function recipeNote(option: ModifierOption, catalog: Catalog): string | undefined {
	if (!option.recipe?.length) return undefined;
	return option.recipe
		.map((line) => {
			const ingredient = catalog.ingredientMap.get(line.ingredientId);
			return `${fmtQtySigned(line.qty, ingredient?.unit ?? "g")} ${ingredient?.name.toLowerCase() ?? line.ingredientId}`;
		})
		.join(", ");
}

type OptionErrors = Record<string, string>;

function GroupEditor({ group, onClose }: { group: ModifierGroup | null; onClose: () => void }) {
	const catalog = useCatalog();
	const toast = useToast();
	const nameId = useId();
	const [name, setName] = useState(group?.name ?? "");
	const [mode, setMode] = useState<ModifierGroup["mode"]>(group?.mode ?? "single");
	const [options, setOptions] = useState<ModifierOption[]>(() => group?.options.map((option) => ({ ...option })) ?? [{ id: uid("opt"), name: "", price: 0 }]);
	const [nameError, setNameError] = useState("");
	const [optionErrors, setOptionErrors] = useState<OptionErrors>({});
	const [listError, setListError] = useState("");
	const [saving, setSaving] = useState(false);

	const patch = (id: string, next: Partial<ModifierOption>) => {
		setOptions((current) => current.map((option) => (option.id === id ? { ...option, ...next } : option)));
		setOptionErrors((current) => ({ ...current, [id]: "" }));
	};

	const save = async () => {
		const errors: OptionErrors = {};
		const seen = new Set<string>();
		for (const option of options) {
			const key = option.name.trim().toLowerCase();
			if (!key) errors[option.id] = "Name the option";
			else if (seen.has(key)) errors[option.id] = "Option names must be different";
			seen.add(key);
		}
		const trimmed = name.trim();
		const groupError = trimmed ? "" : "Give the group a name";
		const emptyError = options.length === 0 ? "Add at least one option" : "";
		setNameError(groupError);
		setOptionErrors(errors);
		setListError(emptyError);
		if (groupError || emptyError || Object.values(errors).some(Boolean)) return;
		setSaving(true);
		try {
			await saveModifierGroup({ id: group?.id, name: trimmed, mode, options: options.map((option) => ({ ...option, name: option.name.trim() })) });
			toast({ title: group ? `${trimmed} updated` : `${trimmed} created`, description: `${options.length} options, ${mode === "single" ? "pick one" : "pick any"}` });
			onClose();
		} catch (failure) {
			toast({ title: "Could not save the modifier group", description: (failure as Error).message, tone: "error" });
		} finally {
			setSaving(false);
		}
	};

	return (
		<Dialog
			open
			onClose={onClose}
			variant="responsive-right"
			width="34rem"
			title={group ? `Edit ${group.name}` : "New modifier group"}
			description="Options the cashier chooses for an item, with any extra charge."
			footer={
				<div className="flex justify-end gap-2">
					<Button onClick={onClose} className="flex-1 md:flex-none">
						Cancel
					</Button>
					<Button variant="primary" onClick={save} disabled={saving} className="flex-1 md:flex-none">
						{group ? "Save group" : "Create group"}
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
				<Field label="Group name" htmlFor={nameId} error={nameError}>
					<Input
						id={nameId}
						value={name}
						invalid={Boolean(nameError)}
						onChange={(event) => {
							setName(event.target.value);
							setNameError("");
						}}
						placeholder="Ice level"
					/>
				</Field>
				<Field label="Selection" hint={mode === "single" ? "The first option is the default" : "Customers can add several, or none"}>
					<Segmented
						label="Selection mode"
						value={mode}
						onChange={setMode}
						options={[
							{ value: "single", label: "Pick exactly one" },
							{ value: "multi", label: "Pick any" },
						]}
						className="w-full md:w-auto"
					/>
				</Field>
				<fieldset>
					<legend className="text-sm font-medium text-ink-2">Options</legend>
					<ul className="mt-2 flex flex-col gap-2">
						{options.map((option, index) => {
							const note = recipeNote(option, catalog);
							return (
								<li key={option.id} className="rounded-card border border-line bg-white p-3">
									<div className="grid grid-cols-[1fr_auto] gap-2 md:grid-cols-[minmax(0,1fr)_9rem_auto]">
										<Input
											aria-label={`Option ${index + 1} name`}
											value={option.name}
											invalid={Boolean(optionErrors[option.id])}
											onChange={(event) => patch(option.id, { name: event.target.value })}
											placeholder="Less ice"
											className="col-span-2 md:col-span-1"
										/>
										<MoneyInput aria-label={`Extra charge for option ${index + 1}`} value={option.price} onChange={(value) => patch(option.id, { price: value })} />
										<IconButton icon={Trash2} label={`Remove option ${option.name || index + 1}`} onClick={() => setOptions((current) => current.filter((item) => item.id !== option.id))} className="hover:text-danger" />
									</div>
									{(optionErrors[option.id] || note || (mode === "single" && index === 0)) && (
										<div className="mt-2 flex flex-wrap items-center gap-2 text-[13px]">
											{mode === "single" && index === 0 && <Badge tone="brand">Default</Badge>}
											{note && <span className="text-ink-3">Stock: {note}</span>}
											{optionErrors[option.id] && (
												<span role="alert" className="font-medium text-danger">
													{optionErrors[option.id]}
												</span>
											)}
										</div>
									)}
								</li>
							);
						})}
					</ul>
					{listError && (
						<p role="alert" className="mt-2 text-[13px] font-medium text-danger">
							{listError}
						</p>
					)}
					<Button
						variant="soft"
						size="sm"
						icon={Plus}
						className="mt-3"
						onClick={() => {
							setOptions((current) => [...current, { id: uid("opt"), name: "", price: 0 }]);
							setListError("");
						}}
					>
						Add option
					</Button>
				</fieldset>
			</form>
		</Dialog>
	);
}

export function ModifiersTab({ createOpen, onCreateClose }: { createOpen: boolean; onCreateClose: () => void }) {
	const catalog = useCatalog();
	const toast = useToast();
	const [editing, setEditing] = useState<ModifierGroup | null>(null);
	const [deleting, setDeleting] = useState<ModifierGroup | null>(null);

	const usersOf = (groupId: string) => catalog.products.filter((product) => product.modifierGroupIds.includes(groupId));

	if (!catalog.ready) {
		return (
			<div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
				{[0, 1, 2].map((index) => (
					<Skeleton key={index} className="h-64 rounded-card" />
				))}
			</div>
		);
	}

	return (
		<div className="mt-5">
			{catalog.modifierGroups.length === 0 ? (
				<Card>
					<EmptyState icon={SlidersHorizontal} title="No modifier groups yet">
						Groups such as Size, Milk or Sugar level let the cashier tailor an order. Create one with the New modifier group button.
					</EmptyState>
				</Card>
			) : (
				<div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
					{catalog.modifierGroups.map((group) => {
						const users = usersOf(group.id);
						return (
							<Card key={group.id} as="article" className="flex flex-col">
								<div className="flex items-start gap-3 px-4 pt-4 md:px-5 md:pt-5">
									<div className="min-w-0 flex-1">
										<h2 className="text-base font-semibold text-ink">{group.name}</h2>
										<p className="mt-1 flex flex-wrap gap-1.5">
											<Badge tone={group.mode === "single" ? "info" : "brand"}>{group.mode === "single" ? "Pick one" : "Pick any"}</Badge>
											<Badge tone="neutral">{group.options.length} options</Badge>
										</p>
									</div>
									<IconButton icon={Pencil} size="sm" label={`Edit ${group.name}`} onClick={() => setEditing(group)} />
									<IconButton icon={Trash2} size="sm" label={`Delete ${group.name}`} onClick={() => setDeleting(group)} className="hover:text-danger" />
								</div>
								<ul className="mx-4 mt-3 divide-y divide-line rounded-control border border-line md:mx-5">
									{group.options.map((option) => {
										const note = recipeNote(option, catalog);
										return (
											<li key={option.id} className="flex items-start justify-between gap-3 px-3 py-2.5">
												<div className="min-w-0">
													<p className="text-sm font-medium text-ink">{option.name}</p>
													{note && <p className="text-[13px] text-ink-3">{note}</p>}
												</div>
												<span className={option.price ? "money text-sm font-semibold text-ink" : "text-sm text-ink-3"}>{option.price ? `+${rp(option.price)}` : "Free"}</span>
											</li>
										);
									})}
								</ul>
								<div className="mt-auto px-4 pt-4 pb-4 md:px-5 md:pb-5">
									<p className="text-[13px] font-medium text-ink-3">{users.length ? `Used by ${users.length} products` : "Not used by any product yet"}</p>
									{users.length > 0 && (
										<p className="mt-1.5 flex flex-wrap gap-1.5">
											{users.slice(0, 5).map((product) => (
												<Badge key={product.id} tone="neutral">
													{product.name}
												</Badge>
											))}
											{users.length > 5 && <Badge tone="dark">+{users.length - 5} more</Badge>}
										</p>
									)}
								</div>
							</Card>
						);
					})}
					<button
						type="button"
						onClick={() => setEditing({ id: "", name: "", mode: "single", options: [] })}
						className="hidden min-h-48 flex-col items-center justify-center gap-2 rounded-card border-2 border-dashed border-line-strong text-ink-3 transition-colors hover:border-brand hover:bg-brand-soft/50 hover:text-brand-deep md:flex"
					>
						<ListPlus aria-hidden className="size-7" />
						<span className="font-semibold">Add a modifier group</span>
					</button>
				</div>
			)}

			{editing && <GroupEditor key={editing.id || "blank"} group={editing.id ? editing : null} onClose={() => setEditing(null)} />}
			{createOpen && <GroupEditor key="new" group={null} onClose={onCreateClose} />}
			<ConfirmDialog
				open={Boolean(deleting)}
				onClose={() => setDeleting(null)}
				title={`Delete ${deleting?.name ?? "group"}?`}
				confirmLabel="Delete group"
				tone="danger"
				onConfirm={async () => {
					if (!deleting) return;
					const changed = await deleteModifierGroup(deleting.id);
					toast({ title: `${deleting.name} deleted`, description: changed ? `Removed from ${changed} products.` : undefined });
					setDeleting(null);
				}}
			>
				{deleting && usersOf(deleting.id).length > 0
					? `${usersOf(deleting.id).length} products offer this group. It will be removed from them; past orders keep the options they were sold with.`
					: "No products use this group."}
			</ConfirmDialog>
		</div>
	);
}
