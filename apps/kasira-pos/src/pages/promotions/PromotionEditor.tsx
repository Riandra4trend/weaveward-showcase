import { clsx } from "clsx";
import { Check, Plus, Trash2 } from "lucide-react";
import { type FormEvent, useId, useMemo, useState } from "react";
import { useCatalog } from "../../db/hooks";
import { type OutletId, type Promotion, type PromotionType, db } from "../../db/schema";
import { num, rp, uid } from "../../lib/format";
import { Dialog, useToast } from "../../ui/overlay";
import { Button, Field, IconButton, Input, MoneyInput, ProductThumb, SearchInput, Select, Switch, Textarea } from "../../ui/primitives";
import { DAY_LONG, DAY_ORDER, DAY_SHORT, regularBundlePrice, TYPE_META } from "./shared";

interface SlotDraft {
	key: string;
	label: string;
	productIds: string[];
	categoryId?: string;
}

interface Draft {
	name: string;
	description: string;
	type: PromotionType;
	active: boolean;
	outlets: OutletId[];
	days: number[];
	allDay: boolean;
	start: string;
	end: string;
	categoryId: string;
	percent: string;
	productIds: string[];
	buyQty: string;
	getQty: string;
	slots: SlotDraft[];
	bundlePrice: number;
}

type Errors = Partial<Record<"name" | "categoryId" | "percent" | "productIds" | "qty" | "slots" | "bundlePrice" | "days" | "time" | "outlets", string>>;

function toTime(minute: number): string {
	const clamped = Math.min(minute, 1439);
	return `${String(Math.floor(clamped / 60)).padStart(2, "0")}:${String(clamped % 60).padStart(2, "0")}`;
}

function fromTime(value: string): number {
	const [hours, minutes] = value.split(":").map(Number);
	return (hours ?? 0) * 60 + (minutes ?? 0);
}

function draftFrom(promo: Promotion | undefined, outlets: OutletId[]): Draft {
	const allDay = promo ? promo.startMinute === 0 && promo.endMinute >= 1440 : false;
	return {
		name: promo?.name ?? "",
		description: promo?.description ?? "",
		type: promo?.type ?? "happy-hour",
		active: promo?.active ?? true,
		outlets: promo?.outlets ?? outlets,
		days: promo?.days ?? [1, 2, 3, 4, 5],
		allDay,
		start: promo && !allDay ? toTime(promo.startMinute) : "14:00",
		end: promo && !allDay ? toTime(promo.endMinute) : "17:00",
		categoryId: promo?.categoryId ?? "",
		percent: promo?.percent ? String(promo.percent) : "15",
		productIds: promo?.productIds ?? [],
		buyQty: String(promo?.buyQty ?? 2),
		getQty: String(promo?.getQty ?? 1),
		slots: promo?.slots?.map((slot) => ({ key: uid("slot"), label: slot.label, productIds: slot.productIds ?? [], categoryId: slot.categoryId })) ?? [
			{ key: uid("slot"), label: "", productIds: [] },
			{ key: uid("slot"), label: "", productIds: [] },
		],
		bundlePrice: promo?.bundlePrice ?? 0,
	};
}

function ProductPicker({ selected, onChange, invalid, label }: { selected: string[]; onChange: (ids: string[]) => void; invalid?: boolean; label: string }) {
	const catalog = useCatalog();
	const [query, setQuery] = useState("");
	const products = useMemo(() => {
		const order = new Map(catalog.categories.map((category) => [category.id, category.sort]));
		const text = query.trim().toLowerCase();
		return catalog.products
			.filter((product) => product.active && (!text || product.name.toLowerCase().includes(text) || catalog.categoryMap.get(product.categoryId)?.name.toLowerCase().includes(text)))
			.sort((a, b) => (order.get(a.categoryId) ?? 99) - (order.get(b.categoryId) ?? 99) || a.name.localeCompare(b.name));
	}, [catalog.categories, catalog.categoryMap, catalog.products, query]);
	const set = new Set(selected);

	return (
		<div className={clsx("overflow-hidden rounded-card border", invalid ? "border-danger" : "border-line-strong")}>
			<div className="flex items-center gap-2 border-b border-line bg-slate-50 p-2">
				<SearchInput label={`Search products for ${label}`} placeholder="Search products or categories" value={query} onChange={setQuery} className="min-w-0 flex-1" />
				<span className="shrink-0 px-1 text-sm font-medium text-ink-3">{num(selected.length)} selected</span>
			</div>
			<ul className="scrollbar-thin max-h-60 overflow-y-auto" aria-label={label}>
				{products.length === 0 && <li className="px-3 py-6 text-center text-sm text-ink-3">No product matches that search.</li>}
				{products.map((product) => {
					const checked = set.has(product.id);
					return (
						<li key={product.id}>
							<label className={clsx("flex min-h-12 cursor-pointer items-center gap-3 px-3 py-1.5 transition-colors hover:bg-slate-50", checked && "bg-brand-soft/60")}>
								<input
									type="checkbox"
									checked={checked}
									onChange={() => onChange(checked ? selected.filter((id) => id !== product.id) : [...selected, product.id])}
									className="size-5 shrink-0 accent-[#047857]"
								/>
								<ProductThumb photo={product.photo} name={product.name} color={catalog.categoryMap.get(product.categoryId)?.color ?? "#475569"} className="size-9 shrink-0 rounded-md" />
								<span className="min-w-0 flex-1">
									<span className="block truncate text-[15px] font-medium text-ink">{product.name}</span>
									<span className="block text-[13px] text-ink-3">{catalog.categoryMap.get(product.categoryId)?.name}</span>
								</span>
								<span className="money shrink-0 text-sm text-ink-2">{rp(product.price)}</span>
							</label>
						</li>
					);
				})}
			</ul>
		</div>
	);
}

function NumberField({ id, label, value, onChange, invalid, suffix }: { id: string; label: string; value: string; onChange: (value: string) => void; invalid?: boolean; suffix?: string }) {
	return (
		<div className="flex flex-col gap-1.5">
			<label htmlFor={id} className="text-sm font-medium text-ink-2">
				{label}
			</label>
			<div className="relative">
				<Input id={id} type="number" inputMode="numeric" min={1} value={value} invalid={invalid} onChange={(event) => onChange(event.target.value)} className={suffix ? "pr-10" : undefined} />
				{suffix && <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm font-semibold text-ink-3">{suffix}</span>}
			</div>
		</div>
	);
}

export function PromotionEditor({ promotion, onClose }: { promotion?: Promotion; onClose: () => void }) {
	const catalog = useCatalog();
	const toast = useToast();
	const ids = useId();
	const [draft, setDraft] = useState<Draft>(() => draftFrom(promotion, catalog.outlets.length ? catalog.outlets.map((outlet) => outlet.id) : ["kemang", "riau"]));
	const [errors, setErrors] = useState<Errors>({});
	const [busy, setBusy] = useState(false);

	function update<K extends keyof Draft>(key: K, value: Draft[K], clear?: keyof Errors) {
		setDraft((current) => ({ ...current, [key]: value }));
		if (clear) setErrors((current) => ({ ...current, [clear]: undefined }));
	}

	function updateSlot(key: string, patch: Partial<SlotDraft>) {
		setDraft((current) => ({ ...current, slots: current.slots.map((slot) => (slot.key === key ? { ...slot, ...patch } : slot)) }));
		setErrors((current) => ({ ...current, slots: undefined }));
	}

	const regular = regularBundlePrice(draft.slots, catalog.products);

	function validate(): Errors {
		const next: Errors = {};
		if (!draft.name.trim()) next.name = "Give the promotion a name";
		if (draft.type === "happy-hour") {
			const percent = Number(draft.percent);
			if (!draft.categoryId) next.categoryId = "Choose the category that gets the discount";
			if (!Number.isInteger(percent) || percent < 1 || percent > 90) next.percent = "Use a whole percentage from 1 to 90";
		}
		if (draft.type === "bxgy") {
			if (!draft.productIds.length) next.productIds = "Pick at least one product";
			const buy = Number(draft.buyQty);
			const get = Number(draft.getQty);
			if (!Number.isInteger(buy) || !Number.isInteger(get) || buy < 1 || get < 1 || buy > 10 || get > 10) next.qty = "Buy and get quantities must be whole numbers from 1 to 10";
		}
		if (draft.type === "bundle") {
			if (draft.slots.length < 2) next.slots = "A bundle needs at least two slots";
			else if (draft.slots.some((slot) => !slot.label.trim())) next.slots = "Give every slot a label";
			else if (draft.slots.some((slot) => !slot.productIds.length && !slot.categoryId)) next.slots = "Pick at least one product for every slot";
			if (draft.bundlePrice <= 0) next.bundlePrice = "Set the bundle price";
			else if (regular > 0 && draft.bundlePrice >= regular) next.bundlePrice = `Keep it below the regular ${rp(regular)}, otherwise nobody saves`;
		}
		if (!draft.days.length) next.days = "Pick at least one day";
		if (!draft.allDay && (!draft.start || !draft.end || fromTime(draft.start) >= fromTime(draft.end))) next.time = "The start time must be before the end time";
		if (!draft.outlets.length) next.outlets = "Pick at least one outlet";
		return next;
	}

	async function submit(event: FormEvent) {
		event.preventDefault();
		const next = validate();
		setErrors(next);
		if (Object.keys(next).length) {
			toast({ title: "Check the highlighted fields", tone: "error" });
			return;
		}
		const record: Promotion = {
			id: promotion?.id ?? uid("pr"),
			name: draft.name.trim(),
			description: draft.description.trim(),
			type: draft.type,
			active: draft.active,
			outlets: draft.outlets,
			days: [...draft.days].sort((a, b) => a - b),
			startMinute: draft.allDay ? 0 : fromTime(draft.start),
			endMinute: draft.allDay ? 1440 : fromTime(draft.end),
			...(draft.type === "happy-hour" && { categoryId: draft.categoryId, percent: Number(draft.percent) }),
			...(draft.type === "bxgy" && { productIds: draft.productIds, buyQty: Number(draft.buyQty), getQty: Number(draft.getQty) }),
			...(draft.type === "bundle" && {
				slots: draft.slots.map((slot) => ({ label: slot.label.trim(), productIds: slot.productIds, ...(slot.categoryId && { categoryId: slot.categoryId }) })),
				bundlePrice: draft.bundlePrice,
			}),
		};
		setBusy(true);
		try {
			await db.promotions.put(record);
			toast({ title: promotion ? "Promotion updated" : "Promotion created", description: `${record.name} ${record.active ? "applies automatically in the register" : "is saved as paused"}`, tone: "success" });
			onClose();
		} catch (failure) {
			toast({ title: "Could not save the promotion", description: failure instanceof Error ? failure.message : undefined, tone: "error" });
		} finally {
			setBusy(false);
		}
	}

	return (
		<Dialog
			open
			onClose={onClose}
			title={promotion ? `Edit ${promotion.name}` : "New promotion"}
			description="Saved promotions are picked up by the register on the next item added to a cart."
			variant="responsive"
			width="46rem"
			footer={
				<div className="flex justify-end gap-2">
					<Button onClick={onClose}>Cancel</Button>
					<Button variant="primary" type="submit" form="promotion-form" icon={Check} disabled={busy}>
						{promotion ? "Save changes" : "Create promotion"}
					</Button>
				</div>
			}
		>
			<form id="promotion-form" onSubmit={submit} noValidate className="space-y-6">
				<fieldset className="space-y-2">
					<legend className="text-sm font-medium text-ink-2">Type</legend>
					<div className="grid gap-2 sm:grid-cols-3" role="radiogroup" aria-label="Promotion type">
						{(Object.keys(TYPE_META) as PromotionType[]).map((type) => {
							const meta = TYPE_META[type];
							const active = draft.type === type;
							return (
								<button
									key={type}
									type="button"
									role="radio"
									aria-checked={active}
									onClick={() => update("type", type)}
									className={clsx(
										"flex items-start gap-3 rounded-card border p-3 text-left transition-[border-color,box-shadow,background-color]",
										active ? "border-brand bg-brand-soft/50 ring-2 ring-brand/20" : "border-line-strong hover:border-slate-400 hover:bg-slate-50",
									)}
								>
									<span className={clsx("grid size-9 shrink-0 place-items-center rounded-lg ring-1 ring-inset", meta.tile)}>
										<meta.icon aria-hidden className="size-[18px]" />
									</span>
									<span className="min-w-0">
										<span className="block text-[15px] font-semibold text-ink">{meta.label}</span>
										<span className="block text-[13px] leading-snug text-ink-3">{meta.blurb}</span>
									</span>
								</button>
							);
						})}
					</div>
				</fieldset>

				<div className="grid gap-4 md:grid-cols-2">
					<Field label="Name" htmlFor={`${ids}-name`} error={errors.name}>
						<Input id={`${ids}-name`} value={draft.name} invalid={Boolean(errors.name)} placeholder="Sore Happy Hour" onChange={(event) => update("name", event.target.value, "name")} />
					</Field>
					<div className="flex items-end pb-1">
						<div className="w-full">
							<Switch checked={draft.active} onChange={(value) => update("active", value)} label="Active" description="Paused promotions stay saved but never apply" />
						</div>
					</div>
					<Field label="Description" htmlFor={`${ids}-description`} hint="Shown to staff on the promotion card" className="md:col-span-2">
						<Textarea id={`${ids}-description`} value={draft.description} onChange={(event) => update("description", event.target.value)} placeholder="20% off every iced coffee on weekday afternoons" />
					</Field>
				</div>

				<section className="space-y-4 rounded-card border border-line bg-slate-50/60 p-4" aria-labelledby={`${ids}-rule`}>
					<h3 id={`${ids}-rule`} className="text-[15px] font-semibold text-ink">
						Rule
					</h3>
					{draft.type === "happy-hour" && (
						<div className="grid gap-4 sm:grid-cols-2">
							<Field label="Category" htmlFor={`${ids}-category`} error={errors.categoryId}>
								<Select id={`${ids}-category`} value={draft.categoryId} aria-invalid={Boolean(errors.categoryId) || undefined} onChange={(event) => update("categoryId", event.target.value, "categoryId")}>
									<option value="">Choose a category</option>
									{catalog.categories.map((category) => (
										<option key={category.id} value={category.id}>
											{category.name}
										</option>
									))}
								</Select>
							</Field>
							<Field label="Discount" htmlFor={`${ids}-percent`} error={errors.percent} hint="From 1% to 90%">
								<div className="relative">
									<Input
										id={`${ids}-percent`}
										type="number"
										inputMode="numeric"
										min={1}
										max={90}
										value={draft.percent}
										invalid={Boolean(errors.percent)}
										onChange={(event) => update("percent", event.target.value, "percent")}
										className="pr-10"
									/>
									<span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm font-semibold text-ink-3">%</span>
								</div>
							</Field>
						</div>
					)}

					{draft.type === "bxgy" && (
						<>
							<div className="grid grid-cols-2 gap-4 sm:max-w-sm">
								<NumberField id={`${ids}-buy`} label="Buy" value={draft.buyQty} invalid={Boolean(errors.qty)} suffix="pcs" onChange={(value) => update("buyQty", value, "qty")} />
								<NumberField id={`${ids}-get`} label="Get free" value={draft.getQty} invalid={Boolean(errors.qty)} suffix="pcs" onChange={(value) => update("getQty", value, "qty")} />
							</div>
							{errors.qty && (
								<p role="alert" className="text-[13px] font-medium text-danger">
									{errors.qty}
								</p>
							)}
							<p className="text-sm text-ink-3">
								In every group of {Number(draft.buyQty) + Number(draft.getQty) || 0} qualifying items, the {Number(draft.getQty) === 1 ? "cheapest one is" : `cheapest ${draft.getQty} are`} free.
							</p>
							<div className="space-y-1.5">
								<p className="text-sm font-medium text-ink-2">Qualifying products</p>
								<ProductPicker label="Qualifying products" selected={draft.productIds} invalid={Boolean(errors.productIds)} onChange={(value) => update("productIds", value, "productIds")} />
								{errors.productIds && (
									<p role="alert" className="text-[13px] font-medium text-danger">
										{errors.productIds}
									</p>
								)}
							</div>
						</>
					)}

					{draft.type === "bundle" && (
						<>
							<ol className="space-y-4">
								{draft.slots.map((slot, index) => (
									<li key={slot.key} className="space-y-2 rounded-card border border-line bg-white p-3">
										<div className="flex items-end gap-2">
											<Field label={`Slot ${index + 1} label`} htmlFor={`${ids}-${slot.key}`} className="min-w-0 flex-1">
												<Input id={`${ids}-${slot.key}`} value={slot.label} placeholder={index === 0 ? "Any latte" : "Butter Croissant"} onChange={(event) => updateSlot(slot.key, { label: event.target.value })} />
											</Field>
											<IconButton
												icon={Trash2}
												label={`Remove slot ${index + 1}`}
												variant="ghost"
												disabled={draft.slots.length <= 2}
												onClick={() => update("slots", draft.slots.filter((item) => item.key !== slot.key), "slots")}
											/>
										</div>
										{slot.categoryId && (
											<p className="text-[13px] text-ink-3">Also matches every item in {catalog.categoryMap.get(slot.categoryId)?.name ?? slot.categoryId}.</p>
										)}
										<ProductPicker label={`Products for slot ${index + 1}`} selected={slot.productIds} onChange={(value) => updateSlot(slot.key, { productIds: value })} />
									</li>
								))}
							</ol>
							{errors.slots && (
								<p role="alert" className="text-[13px] font-medium text-danger">
									{errors.slots}
								</p>
							)}
							<Button icon={Plus} size="sm" onClick={() => update("slots", [...draft.slots, { key: uid("slot"), label: "", productIds: [] }], "slots")}>
								Add slot
							</Button>
							<Field
								label="Bundle price"
								htmlFor={`${ids}-price`}
								error={errors.bundlePrice}
								hint={regular > 0 ? `Regular price from ${rp(regular)}${draft.bundlePrice > 0 && draft.bundlePrice < regular ? `, customers save ${rp(regular - draft.bundlePrice)}` : ""}` : "Pick products to see the regular price"}
								className="sm:max-w-xs"
							>
								<MoneyInput id={`${ids}-price`} value={draft.bundlePrice} invalid={Boolean(errors.bundlePrice)} onChange={(value) => update("bundlePrice", value, "bundlePrice")} />
							</Field>
						</>
					)}
				</section>

				<section className="space-y-4" aria-labelledby={`${ids}-schedule`}>
					<h3 id={`${ids}-schedule`} className="text-[15px] font-semibold text-ink">
						Schedule
					</h3>
					<fieldset>
						<legend className="mb-2 text-sm font-medium text-ink-2">Days of the week</legend>
						<div className="flex flex-wrap items-center gap-2">
							<div className="flex flex-wrap gap-1.5">
								{DAY_ORDER.map((day) => {
									const on = draft.days.includes(day);
									return (
										<button
											key={day}
											type="button"
											aria-pressed={on}
											aria-label={DAY_LONG[day]}
											onClick={() => update("days", on ? draft.days.filter((item) => item !== day) : [...draft.days, day], "days")}
											className={clsx(
												"grid size-11 place-items-center rounded-full text-sm font-semibold transition-colors xl:size-10",
												on ? "bg-brand-strong text-white hover:bg-brand-deep" : "border border-line-strong bg-white text-ink-2 hover:bg-slate-50",
											)}
										>
											{DAY_SHORT[day]?.slice(0, 2)}
										</button>
									);
								})}
							</div>
							<div className="flex gap-1">
								{[
									{ label: "Every day", days: [0, 1, 2, 3, 4, 5, 6] },
									{ label: "Weekdays", days: [1, 2, 3, 4, 5] },
									{ label: "Weekends", days: [0, 6] },
								].map((preset) => (
									<Button key={preset.label} size="sm" variant="ghost" onClick={() => update("days", preset.days, "days")}>
										{preset.label}
									</Button>
								))}
							</div>
						</div>
						{errors.days && (
							<p role="alert" className="mt-1.5 text-[13px] font-medium text-danger">
								{errors.days}
							</p>
						)}
					</fieldset>
					<Switch checked={draft.allDay} onChange={(value) => update("allDay", value, "time")} label="All day" description="From opening to closing on the chosen days" />
					{!draft.allDay && (
						<div className="grid grid-cols-2 gap-4 sm:max-w-md">
							<Field label="Start time" htmlFor={`${ids}-start`}>
								<Input id={`${ids}-start`} type="time" value={draft.start} invalid={Boolean(errors.time)} onChange={(event) => update("start", event.target.value, "time")} />
							</Field>
							<Field label="End time" htmlFor={`${ids}-end`}>
								<Input id={`${ids}-end`} type="time" value={draft.end} invalid={Boolean(errors.time)} onChange={(event) => update("end", event.target.value, "time")} />
							</Field>
						</div>
					)}
					{errors.time && (
						<p role="alert" className="text-[13px] font-medium text-danger">
							{errors.time}
						</p>
					)}
				</section>

				<fieldset>
					<legend className="mb-2 text-sm font-medium text-ink-2">Outlets</legend>
					<div className="grid gap-2 sm:grid-cols-2">
						{catalog.outlets.map((outlet) => {
							const on = draft.outlets.includes(outlet.id);
							return (
								<label
									key={outlet.id}
									className={clsx(
										"flex min-h-14 cursor-pointer items-center gap-3 rounded-card border px-3 py-2 transition-colors",
										on ? "border-brand bg-brand-soft/50" : "border-line-strong hover:bg-slate-50",
										errors.outlets && "border-danger",
									)}
								>
									<input
										type="checkbox"
										checked={on}
										onChange={() => update("outlets", on ? draft.outlets.filter((item) => item !== outlet.id) : [...draft.outlets, outlet.id], "outlets")}
										className="size-5 shrink-0 accent-[#047857]"
									/>
									<span className="min-w-0">
										<span className="block text-[15px] font-medium text-ink">{outlet.name}</span>
										<span className="block truncate text-[13px] text-ink-3">{outlet.city}</span>
									</span>
								</label>
							);
						})}
					</div>
					{errors.outlets && (
						<p role="alert" className="mt-1.5 text-[13px] font-medium text-danger">
							{errors.outlets}
						</p>
					)}
				</fieldset>
			</form>
		</Dialog>
	);
}
