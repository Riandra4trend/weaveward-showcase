import { useLiveQuery } from "dexie-react-hooks";
import { Building2, Clock, FilePlus2, Mail, MapPin, Pencil, Phone, Wallet } from "lucide-react";
import { useId, useState } from "react";
import { useCatalog } from "../../db/hooks";
import { saveSupplier } from "../../db/purchasing";
import { db, type Supplier } from "../../db/schema";
import { initials, rp } from "../../lib/format";
import { Dialog, useToast } from "../../ui/overlay";
import { Badge, Button, Card, EmptyState, Field, Input, Select, Skeleton } from "../../ui/primitives";
import { useStockItems } from "../inventory/common";
import { isOpen, poOutstanding, supplierItems } from "./po";
import { PurchaseEditor } from "./PurchaseEditor";

const TERMS = ["Cash on delivery", "Net 7", "Net 14", "Net 30", "Net 45"];

type Draft = Omit<Supplier, "id">;
type Errors = Partial<Record<keyof Draft, string>>;

function SupplierEditor({ supplier, onClose }: { supplier: Supplier | null; onClose: () => void }) {
	const toast = useToast();
	const ids = { name: useId(), contact: useId(), phone: useId(), email: useId(), city: useId(), terms: useId(), lead: useId(), supplies: useId() };
	const [draft, setDraft] = useState<Draft>(
		() => supplier ?? { name: "", contact: "", phone: "+62 21 ", email: "", city: "", terms: "Net 14", leadDays: 2, supplies: "" },
	);
	const [errors, setErrors] = useState<Errors>({});
	const [saving, setSaving] = useState(false);
	const set = <K extends keyof Draft>(key: K, value: Draft[K]) => {
		setDraft((current) => ({ ...current, [key]: value }));
		setErrors((current) => ({ ...current, [key]: undefined }));
	};

	const save = async () => {
		const found: Errors = {};
		if (!draft.name.trim()) found.name = "Enter the company name";
		if (!draft.contact.trim()) found.contact = "Who do you order from?";
		if (!/^\+62[\d\s]{8,}$/.test(draft.phone.trim())) found.phone = "Use the +62 format, for example +62 21 0560 3381";
		if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim())) found.email = "Enter a valid email address";
		if (!draft.city.trim()) found.city = "Enter the city";
		if (!Number.isInteger(draft.leadDays) || draft.leadDays < 0 || draft.leadDays > 60) found.leadDays = "Between 0 and 60 days";
		setErrors(found);
		if (Object.values(found).some(Boolean)) return;
		setSaving(true);
		try {
			const saved = await saveSupplier({
				id: supplier?.id,
				name: draft.name.trim(),
				contact: draft.contact.trim(),
				phone: draft.phone.trim(),
				email: draft.email.trim(),
				city: draft.city.trim(),
				terms: draft.terms,
				leadDays: draft.leadDays,
				supplies: draft.supplies.trim(),
			});
			toast({ title: supplier ? `${saved.name} updated` : `${saved.name} added`, description: `${saved.terms}, ${saved.leadDays}-day lead time` });
			onClose();
		} catch (failure) {
			toast({ title: "Could not save the supplier", description: (failure as Error).message, tone: "error" });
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
			title={supplier ? `Edit ${supplier.name}` : "New supplier"}
			description="Contact details and terms used on purchase orders."
			footer={
				<div className="flex justify-end gap-2">
					<Button onClick={onClose} className="flex-1 md:flex-none">
						Cancel
					</Button>
					<Button variant="primary" onClick={save} disabled={saving} className="flex-1 md:flex-none">
						{supplier ? "Save supplier" : "Add supplier"}
					</Button>
				</div>
			}
		>
			<form
				noValidate
				className="grid gap-4 md:grid-cols-2"
				onSubmit={(event) => {
					event.preventDefault();
					void save();
				}}
			>
				<Field label="Company name" htmlFor={ids.name} error={errors.name} className="md:col-span-2">
					<Input id={ids.name} value={draft.name} invalid={Boolean(errors.name)} onChange={(event) => set("name", event.target.value)} placeholder="Kebun Teh Malabar" />
				</Field>
				<Field label="Contact person" htmlFor={ids.contact} error={errors.contact}>
					<Input id={ids.contact} value={draft.contact} invalid={Boolean(errors.contact)} onChange={(event) => set("contact", event.target.value)} placeholder="Rudi Hartono" />
				</Field>
				<Field label="City" htmlFor={ids.city} error={errors.city}>
					<Input id={ids.city} value={draft.city} invalid={Boolean(errors.city)} onChange={(event) => set("city", event.target.value)} placeholder="Pangalengan" />
				</Field>
				<Field label="Phone" htmlFor={ids.phone} error={errors.phone}>
					<Input id={ids.phone} type="tel" value={draft.phone} invalid={Boolean(errors.phone)} onChange={(event) => set("phone", event.target.value)} />
				</Field>
				<Field label="Email" htmlFor={ids.email} error={errors.email}>
					<Input id={ids.email} type="email" value={draft.email} invalid={Boolean(errors.email)} onChange={(event) => set("email", event.target.value)} placeholder="order@malabar.example" />
				</Field>
				<Field label="Payment terms" htmlFor={ids.terms}>
					<Select id={ids.terms} value={draft.terms} onChange={(event) => set("terms", event.target.value)}>
						{[...new Set([...TERMS, draft.terms])].map((term) => (
							<option key={term} value={term}>
								{term}
							</option>
						))}
					</Select>
				</Field>
				<Field label="Lead time (days)" htmlFor={ids.lead} error={errors.leadDays} hint="Used for expected delivery dates">
					<Input id={ids.lead} type="number" inputMode="numeric" min={0} max={60} value={draft.leadDays} invalid={Boolean(errors.leadDays)} onChange={(event) => set("leadDays", Math.round(Number(event.target.value)))} />
				</Field>
				<Field label="What they supply" htmlFor={ids.supplies} hint="Short description shown on the supplier card" className="md:col-span-2">
					<Input id={ids.supplies} value={draft.supplies} onChange={(event) => set("supplies", event.target.value)} placeholder="Black and green tea leaves" />
				</Field>
			</form>
		</Dialog>
	);
}

export function SuppliersTab({ createOpen, onCreateClose }: { createOpen: boolean; onCreateClose: () => void }) {
	const catalog = useCatalog();
	const { items } = useStockItems(catalog);
	const [editing, setEditing] = useState<Supplier | null>(null);
	const [ordering, setOrdering] = useState<string | null>(null);
	const orders = useLiveQuery(() => db.purchaseOrders.toArray(), []);

	if (!catalog.ready || !orders) {
		return (
			<div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
				{[0, 1, 2].map((index) => (
					<Skeleton key={index} className="h-72 rounded-card" />
				))}
			</div>
		);
	}

	return (
		<>
			{catalog.suppliers.length === 0 ? (
				<Card>
					<EmptyState icon={Building2} title="No suppliers yet">
						Add the roasters, dairies and wholesalers you buy from, then raise purchase orders against them.
					</EmptyState>
				</Card>
			) : (
				<div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
					{catalog.suppliers.map((supplier) => {
						const supplied = supplierItems(items, supplier.id);
						const open = orders.filter((po) => po.supplierId === supplier.id && isOpen(po));
						const drafts = orders.filter((po) => po.supplierId === supplier.id && po.status === "draft").length;
						const owed = open.reduce((sum, po) => sum + poOutstanding(po), 0);
						return (
							<Card key={supplier.id} as="article" className="flex flex-col">
								<div className="flex items-start gap-3 px-4 pt-4 md:px-5 md:pt-5">
									<span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-xl bg-ink text-sm font-bold text-white">
										{initials(supplier.name)}
									</span>
									<div className="min-w-0 flex-1">
										<h2 className="truncate text-base font-semibold text-ink">{supplier.name}</h2>
										<p className="truncate text-sm text-ink-3">{supplier.supplies || "General supplies"}</p>
									</div>
									{open.length > 0 ? <Badge tone="info">{open.length} open</Badge> : drafts > 0 ? <Badge tone="neutral">{drafts} draft</Badge> : null}
								</div>
								<dl className="mt-4 grid gap-2 px-4 text-sm md:px-5">
									<div className="flex items-center gap-2 text-ink-2">
										<dt className="sr-only">Contact</dt>
										<dd className="font-medium">{supplier.contact}</dd>
									</div>
									<div className="flex items-center gap-2">
										<dt>
											<Phone aria-label="Phone" className="size-4 text-ink-4" />
										</dt>
										<dd>
											<a href={`tel:${supplier.phone.replace(/\s/g, "")}`} className="money inline-flex min-h-6 items-center text-brand-strong hover:underline">
												{supplier.phone}
											</a>
										</dd>
									</div>
									<div className="flex items-center gap-2">
										<dt>
											<Mail aria-label="Email" className="size-4 text-ink-4" />
										</dt>
										<dd className="min-w-0 truncate">
											<a href={`mailto:${supplier.email}`} className="text-brand-strong hover:underline">
												{supplier.email}
											</a>
										</dd>
									</div>
									<div className="flex items-center gap-2 text-ink-2">
										<dt>
											<MapPin aria-label="City" className="size-4 text-ink-4" />
										</dt>
										<dd>{supplier.city}</dd>
									</div>
								</dl>
								<div className="mt-4 flex flex-wrap gap-2 px-4 md:px-5">
									<Badge tone="neutral">
										<Wallet aria-hidden className="size-3.5" />
										{supplier.terms}
									</Badge>
									<Badge tone="neutral">
										<Clock aria-hidden className="size-3.5" />
										{supplier.leadDays === 1 ? "Next-day delivery" : `${supplier.leadDays}-day lead time`}
									</Badge>
								</div>
								<div className="mt-4 px-4 md:px-5">
									<p className="text-[13px] font-medium text-ink-3">{supplied.length ? `Supplies ${supplied.length} stock items` : "No stock items linked yet"}</p>
									{supplied.length > 0 && (
										<p className="mt-1.5 flex flex-wrap gap-1.5">
											{supplied.slice(0, 5).map((item) => (
												<Badge key={item.id} tone="brand">
													{item.name}
												</Badge>
											))}
											{supplied.length > 5 && <Badge tone="dark">+{supplied.length - 5} more</Badge>}
										</p>
									)}
								</div>
								<div className="mt-auto flex items-center justify-between gap-2 border-t border-line px-4 py-3 md:px-5">
									<p className="text-[13px] text-ink-3">{owed ? <>Outstanding <span className="money font-semibold text-ink">{rp(owed)}</span></> : "Nothing outstanding"}</p>
									<div className="flex gap-1">
										<Button size="sm" variant="ghost" icon={Pencil} onClick={() => setEditing(supplier)} aria-label={`Edit ${supplier.name}`}>
											Edit
										</Button>
										<Button size="sm" variant="soft" icon={FilePlus2} onClick={() => setOrdering(supplier.id)} disabled={supplied.length === 0} aria-label={`Order from ${supplier.name}`}>
											Order
										</Button>
									</div>
								</div>
							</Card>
						);
					})}
				</div>
			)}

			{editing && <SupplierEditor key={editing.id} supplier={editing} onClose={() => setEditing(null)} />}
			{createOpen && <SupplierEditor key="new" supplier={null} onClose={onCreateClose} />}
			{ordering && <PurchaseEditor key={ordering} po={null} initialSupplierId={ordering} onClose={() => setOrdering(null)} />}
		</>
	);
}
