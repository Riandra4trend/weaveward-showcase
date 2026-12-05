import { PackagePlus, Plus, Sparkles, Trash2 } from "lucide-react";
import { useId, useMemo, useState } from "react";
import { useCatalog } from "../../db/hooks";
import { createPurchase, type PurchaseDraft, updatePurchase } from "../../db/purchasing";
import type { OutletId, PurchaseOrder } from "../../db/schema";
import { addDays, fmtDate, isoDay, parseIsoDay, rp, startOfDay } from "../../lib/format";
import { useSession } from "../../state/session";
import { Dialog, useToast } from "../../ui/overlay";
import { Button, clsx, EmptyState, Field, IconButton, Input, MoneyInput, Select, Textarea } from "../../ui/primitives";
import { fmtNum, fmtQty, OUTLET_OPTIONS, OutletSwitch, QtyInput, stockStatus, useStockItems, useStockLevels } from "../inventory/common";
import { supplierItems } from "./po";

interface Line {
	key: string;
	itemId: string;
	qty: number;
	/** Rupiah per purchase pack; stored on the PO as cost per base unit. */
	packCost: number;
}

let lineSeq = 0;
const lineKey = () => `pl${(lineSeq += 1)}`;

export function PurchaseEditor({ po, initialSupplierId, onClose }: { po: PurchaseOrder | null; initialSupplierId?: string; onClose: () => void }) {
	const catalog = useCatalog();
	const session = useSession();
	const toast = useToast();
	const ids = { supplier: useId(), expected: useId(), note: useId(), items: useId() };
	const { items, itemMap } = useStockItems(catalog);
	const [supplierId, setSupplierId] = useState(po?.supplierId ?? initialSupplierId ?? catalog.suppliers[0]?.id ?? "");
	const [outletId, setOutletId] = useState<OutletId>(po?.outletId ?? session.outletId);
	const lead = (id: string) => catalog.supplierMap.get(id)?.leadDays ?? 2;
	const [expected, setExpected] = useState(isoDay(po?.expectedAt ?? addDays(Date.now(), lead(supplierId))));
	const [lines, setLines] = useState<Line[]>(
		() =>
			po?.lines.map((line) => ({
				key: lineKey(),
				itemId: line.itemId,
				qty: line.qty,
				packCost: Math.round(line.unitCost * (itemMap.get(line.itemId)?.packSize ?? 1)),
			})) ?? [],
	);
	const [note, setNote] = useState(po?.note ?? "");
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [saving, setSaving] = useState(false);
	const levels = useStockLevels(outletId);
	const supplier = catalog.supplierMap.get(supplierId);
	const offered = useMemo(() => supplierItems(items, supplierId), [items, supplierId]);
	const used = new Set(lines.map((line) => line.itemId));

	const lineTotal = (line: Line) => (line.qty * line.packCost) / (itemMap.get(line.itemId)?.packSize ?? 1);
	const total = Math.round(lines.reduce((sum, line) => sum + lineTotal(line), 0));

	const newLine = (itemId: string, qty?: number): Line => {
		const item = itemMap.get(itemId);
		const packSize = item?.packSize ?? 1;
		return { key: lineKey(), itemId, qty: qty ?? packSize, packCost: Math.round((item?.cost ?? 0) * packSize) };
	};

	const patch = (key: string, next: Partial<Line>) => {
		setLines((current) => current.map((line) => (line.key === key ? { ...line, ...next } : line)));
		setErrors((current) => ({ ...current, [key]: "", lines: "" }));
	};

	const changeSupplier = (next: string) => {
		const keep = new Set(supplierItems(items, next).map((item) => item.id));
		const dropped = lines.filter((line) => !keep.has(line.itemId)).length;
		setSupplierId(next);
		setLines((current) => current.filter((line) => keep.has(line.itemId)));
		setExpected(isoDay(addDays(Date.now(), lead(next))));
		if (dropped) toast({ title: `${dropped} lines removed`, description: `${catalog.supplierMap.get(next)?.name ?? "This supplier"} does not carry them.`, tone: "info" });
	};

	const suggest = () => {
		if (!levels) return;
		const additions: Line[] = [];
		for (const item of offered) {
			if (used.has(item.id)) continue;
			const level = levels.get(item.id);
			const qty = level?.qty ?? 0;
			const threshold = level?.threshold ?? 0;
			if (stockStatus(qty, threshold) === "ok") continue;
			const need = Math.max(threshold * 3 - qty, threshold, item.packSize);
			additions.push(newLine(item.id, Math.ceil(need / item.packSize) * item.packSize));
		}
		if (additions.length === 0) {
			toast({ title: "Nothing to suggest", description: `No ${supplier?.name ?? "supplier"} items are under their reorder point at ${OUTLET_OPTIONS.find((option) => option.value === outletId)?.label}.`, tone: "info" });
			return;
		}
		setLines((current) => [...current, ...additions]);
		setErrors((current) => ({ ...current, lines: "" }));
		toast({ title: `${additions.length} low items added`, description: "Quantities top each item up to three times its reorder point, in whole packs.", tone: "info" });
	};

	const save = async (send: boolean) => {
		const found: Record<string, string> = {};
		if (!supplierId) found.supplier = "Choose a supplier";
		if (!expected) found.expected = "Choose a delivery date";
		else if (parseIsoDay(expected) < startOfDay(po?.createdAt ?? Date.now())) found.expected = "Delivery cannot be before the order date";
		if (lines.length === 0) found.lines = "Add at least one item";
		for (const line of lines) {
			if (line.qty <= 0) found[line.key] = "Enter a quantity above 0";
			else if (line.packCost <= 0) found[line.key] = "Enter the pack cost";
		}
		setErrors(found);
		if (Object.values(found).some(Boolean)) return;
		const draft: PurchaseDraft = {
			supplierId,
			outletId,
			expectedAt: parseIsoDay(expected) + 10 * 3_600_000,
			note,
			lines: lines.map((line) => {
				const item = itemMap.get(line.itemId);
				return { itemId: line.itemId, itemType: item?.type ?? "ingredient", qty: line.qty, unitCost: Math.round((line.packCost / (item?.packSize ?? 1)) * 100) / 100 };
			}),
		};
		setSaving(true);
		try {
			const saved = po ? await updatePurchase(po.id, draft, send) : await createPurchase(draft, session.staffId, send);
			toast({
				title: send ? `${saved.no} sent to ${supplier?.name ?? "supplier"}` : `${saved.no} saved as draft`,
				description: `${saved.lines.length} items, ${rp(total)}, expected ${fmtDate(saved.expectedAt)}`,
			});
			onClose();
		} catch (failure) {
			toast({ title: "Could not save the purchase order", description: (failure as Error).message, tone: "error" });
		} finally {
			setSaving(false);
		}
	};

	return (
		<Dialog
			open
			onClose={onClose}
			variant="responsive-right"
			width="46rem"
			title={po ? `Edit ${po.no}` : "New purchase order"}
			description="Quantities are in stock units. Costs are per purchase pack, as on the supplier's price list."
			footer={
				<div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
					<p className="text-sm text-ink-3">
						{lines.length} items, total <span className="money text-base font-bold text-ink">{rp(total)}</span>
					</p>
					<div className="flex gap-2">
						<Button onClick={() => void save(false)} disabled={saving} className="flex-1 md:flex-none">
							Save draft
						</Button>
						<Button variant="primary" onClick={() => void save(true)} disabled={saving} className="flex-1 md:flex-none">
							Save and send
						</Button>
					</div>
				</div>
			}
		>
			<form
				noValidate
				className="flex flex-col gap-5"
				onSubmit={(event) => {
					event.preventDefault();
					void save(false);
				}}
			>
				<div className="grid gap-4 md:grid-cols-2">
					<Field label="Supplier" htmlFor={ids.supplier} error={errors.supplier} hint={supplier ? `${supplier.terms}, usually ${supplier.leadDays} days` : undefined}>
						<Select id={ids.supplier} value={supplierId} onChange={(event) => changeSupplier(event.target.value)}>
							{catalog.suppliers.map((option) => (
								<option key={option.id} value={option.id}>
									{option.name}
								</option>
							))}
						</Select>
					</Field>
					<Field label="Expected delivery" htmlFor={ids.expected} error={errors.expected}>
						<Input id={ids.expected} type="date" value={expected} invalid={Boolean(errors.expected)} onChange={(event) => setExpected(event.target.value)} />
					</Field>
					<div className="flex flex-col gap-1.5 md:col-span-2">
						<span className="text-sm font-medium text-ink-2">Deliver to</span>
						<OutletSwitch value={outletId} onChange={setOutletId} />
					</div>
				</div>

				<section aria-labelledby={ids.items}>
					<div className="flex flex-wrap items-center justify-between gap-2">
						<h3 id={ids.items} className="text-[15px] font-semibold text-ink">
							Items
						</h3>
						<Button size="sm" variant="soft" icon={Sparkles} onClick={suggest} disabled={!levels || offered.length === 0}>
							Suggest from low stock
						</Button>
					</div>
					{lines.length === 0 ? (
						<EmptyState icon={PackagePlus} title="No items yet" className="py-8">
							Add items {supplier ? `from ${supplier.name}` : ""} one by one, or let Kasira fill in everything under its reorder point.
						</EmptyState>
					) : (
						<ul className="mt-3 flex flex-col gap-2">
							{lines.map((line, index) => {
								const item = itemMap.get(line.itemId);
								const level = levels?.get(line.itemId);
								const packs = item && item.packSize > 1 ? line.qty / item.packSize : undefined;
								return (
									<li key={line.key} className="rounded-card border border-line p-3">
										<div className="flex items-start gap-2">
											<Select
												aria-label={`Item ${index + 1}`}
												value={line.itemId}
												onChange={(event) => {
													const fresh = newLine(event.target.value);
													patch(line.key, { itemId: fresh.itemId, qty: fresh.qty, packCost: fresh.packCost });
												}}
												className="min-w-0 flex-1"
											>
												{offered.map((option) => (
													<option key={option.id} value={option.id} disabled={option.id !== line.itemId && used.has(option.id)}>
														{option.name}
													</option>
												))}
											</Select>
											<IconButton icon={Trash2} label={`Remove ${item?.name ?? "line"}`} onClick={() => setLines((current) => current.filter((other) => other.key !== line.key))} className="hover:text-danger" />
										</div>
										<div className="mt-2 grid grid-cols-2 gap-2 md:grid-cols-[9rem_11rem_1fr] md:items-center">
											<QtyInput aria-label={`Quantity of ${item?.name ?? "item"} in ${item?.unit ?? "units"}`} value={line.qty} unit={item?.unit ?? ""} invalid={Boolean(errors[line.key])} onChange={(value) => patch(line.key, { qty: value })} />
											<MoneyInput aria-label={`Cost per ${item?.packLabel ?? "pack"}`} value={line.packCost} invalid={Boolean(errors[line.key]) && line.packCost <= 0} onChange={(value) => patch(line.key, { packCost: value })} />
											<p className="money col-span-2 text-right text-base font-semibold text-ink md:col-span-1">{rp(lineTotal(line))}</p>
										</div>
										<p className={clsx("mt-1.5 text-[13px]", errors[line.key] ? "font-medium text-danger" : "text-ink-3")} role={errors[line.key] ? "alert" : undefined}>
											{errors[line.key] ||
												[
													packs !== undefined ? `${fmtNum(Math.round(packs * 100) / 100)} x ${item?.packLabel}` : undefined,
													`cost per ${item?.packLabel ?? "unit"}`,
													level ? `${fmtQty(level.qty, item?.unit ?? "")} on hand, reorder at ${fmtQty(level.threshold, item?.unit ?? "")}` : undefined,
												]
													.filter(Boolean)
													.join(" · ")}
										</p>
									</li>
								);
							})}
						</ul>
					)}
					{errors.lines && (
						<p role="alert" className="mt-2 text-[13px] font-medium text-danger">
							{errors.lines}
						</p>
					)}
					<Button
						variant="secondary"
						size="sm"
						icon={Plus}
						className="mt-3"
						disabled={offered.every((item) => used.has(item.id))}
						onClick={() => {
							const next = offered.find((item) => !used.has(item.id));
							if (next) setLines((current) => [...current, newLine(next.id)]);
							setErrors((current) => ({ ...current, lines: "" }));
						}}
					>
						Add item
					</Button>
				</section>

				<Field label="Note to supplier" htmlFor={ids.note} hint="Optional, printed on the order">
					<Textarea id={ids.note} rows={2} value={note} onChange={(event) => setNote(event.target.value)} placeholder="Deliver before 09.00 through the side entrance" />
				</Field>
			</form>
		</Dialog>
	);
}
