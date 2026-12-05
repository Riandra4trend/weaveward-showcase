import { Check, Minus, Plus } from "lucide-react";
import { useState } from "react";
import { useCatalog } from "../../db/hooks";
import type { LineModifier, Product } from "../../db/schema";
import { rp } from "../../lib/format";
import { Dialog } from "../../ui/overlay";
import { Button, clsx, ProductThumb, Textarea } from "../../ui/primitives";

export interface ModifierChoice {
	modifiers: LineModifier[];
	qty: number;
	note?: string;
}

/** Size, sugar, milk and extras for a menu item. Single-choice groups default to their first option. */
export function ModifierDialog({
	product,
	initial,
	onClose,
	onConfirm,
	confirmLabel = "Add to order",
}: {
	product: Product;
	initial?: ModifierChoice;
	onClose: () => void;
	onConfirm: (choice: ModifierChoice) => void;
	confirmLabel?: string;
}) {
	const catalog = useCatalog();
	const groups = product.modifierGroupIds.map((id) => catalog.groupMap.get(id)).filter((group) => group !== undefined);
	const [selected, setSelected] = useState<Record<string, string[]>>(() => {
		const start: Record<string, string[]> = {};
		for (const group of groups) {
			const chosen = initial?.modifiers.filter((modifier) => modifier.groupId === group.id).map((modifier) => modifier.optionId);
			start[group.id] = chosen?.length ? chosen : group.mode === "single" && group.options[0] ? [group.options[0].id] : [];
		}
		return start;
	});
	const [qty, setQty] = useState(initial?.qty ?? 1);
	const [note, setNote] = useState(initial?.note ?? "");
	const category = catalog.categoryMap.get(product.categoryId);

	const modifiers: LineModifier[] = groups.flatMap((group) =>
		(selected[group.id] ?? []).flatMap((optionId) => {
			const option = group.options.find((candidate) => candidate.id === optionId);
			return option ? [{ groupId: group.id, groupName: group.name, optionId: option.id, name: option.name, price: option.price }] : [];
		}),
	);
	const unit = product.price + modifiers.reduce((sum, modifier) => sum + modifier.price, 0);

	const toggle = (groupId: string, optionId: string, mode: "single" | "multi") => {
		setSelected((current) => {
			const list = current[groupId] ?? [];
			if (mode === "single") return { ...current, [groupId]: [optionId] };
			return { ...current, [groupId]: list.includes(optionId) ? list.filter((id) => id !== optionId) : [...list, optionId] };
		});
	};

	return (
		<Dialog
			open
			onClose={onClose}
			title={product.name}
			description={product.description ?? `${category?.name ?? ""}, from ${rp(product.price)}`}
			variant="responsive"
			width="36rem"
			footer={
				<div className="flex items-center gap-3">
					<div className="flex items-center rounded-xl border border-line-strong bg-white">
						<button type="button" aria-label="Decrease quantity" onClick={() => setQty((value) => Math.max(1, value - 1))} className="grid size-12 place-items-center rounded-l-xl text-ink-2 hover:bg-slate-50 active:bg-slate-100">
							<Minus aria-hidden className="size-5" />
						</button>
						<output aria-live="polite" aria-label="Quantity" className="money w-9 text-center text-lg font-bold">
							{qty}
						</output>
						<button type="button" aria-label="Increase quantity" onClick={() => setQty((value) => Math.min(99, value + 1))} className="grid size-12 place-items-center rounded-r-xl text-ink-2 hover:bg-slate-50 active:bg-slate-100">
							<Plus aria-hidden className="size-5" />
						</button>
					</div>
					<Button variant="primary" size="lg" className="h-12 flex-1 justify-between" onClick={() => onConfirm({ modifiers, qty, note: note.trim() || undefined })}>
						<span>{confirmLabel}</span>
						<span className="money">{rp(unit * qty)}</span>
					</Button>
				</div>
			}
		>
			<div className="flex items-center gap-4 rounded-xl bg-slate-50 p-3">
				<ProductThumb photo={product.photo} name={product.name} color={category?.color ?? "#334155"} className="size-16 shrink-0 rounded-lg" />
				<div className="min-w-0">
					<p className="font-semibold text-ink">{product.name}</p>
					<p className="money text-sm text-ink-3">Base {rp(product.price)}</p>
				</div>
			</div>
			<div className="mt-4 space-y-5">
				{groups.map((group) => (
					<fieldset key={group.id}>
						<legend className="mb-2 flex w-full items-baseline justify-between text-sm font-semibold text-ink">
							{group.name}
							<span className="text-[13px] font-normal text-ink-3">{group.mode === "single" ? "Choose one" : "Optional, choose any"}</span>
						</legend>
						<div role={group.mode === "single" ? "radiogroup" : "group"} aria-label={group.name} className="grid grid-cols-2 gap-2 sm:grid-cols-3">
							{group.options.map((option) => {
								const active = (selected[group.id] ?? []).includes(option.id);
								return (
									<button
										key={option.id}
										type="button"
										role={group.mode === "single" ? "radio" : "checkbox"}
										aria-checked={active}
										onClick={() => toggle(group.id, option.id, group.mode)}
										className={clsx(
											"relative flex min-h-14 flex-col items-start justify-center rounded-xl border px-3 py-2 text-left transition-[background-color,border-color,box-shadow] duration-150",
											active ? "border-brand bg-brand-soft shadow-[0_0_0_1px_var(--color-brand)]" : "border-line-strong bg-white hover:border-slate-400 hover:bg-slate-50",
										)}
									>
										<span className={clsx("pr-5 text-[15px] font-semibold leading-tight", active ? "text-brand-deep" : "text-ink")}>{option.name}</span>
										<span className="money text-[13px] text-ink-3">{option.price ? `+${rp(option.price)}` : "Included"}</span>
										{active && (
											<span className="absolute top-2 right-2 grid size-5 place-items-center rounded-full bg-brand-strong text-white">
												<Check aria-hidden className="size-3.5" strokeWidth={3} />
											</span>
										)}
									</button>
								);
							})}
						</div>
					</fieldset>
				))}
				<div>
					<label htmlFor="line-note" className="mb-2 block text-sm font-semibold text-ink">
						Note for the bar or kitchen
					</label>
					<Textarea id="line-note" rows={2} value={note} onChange={(event) => setNote(event.target.value)} placeholder="Extra hot, less ice, cut in half" className="min-h-0" />
				</div>
			</div>
		</Dialog>
	);
}
