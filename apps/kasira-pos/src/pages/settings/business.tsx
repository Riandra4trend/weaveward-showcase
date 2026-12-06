import { Calculator, MapPin, RotateCcw, Store } from "lucide-react";
import { type FormEvent, useId, useMemo, useState } from "react";
import { DEFAULT_CONFIG, ROLE_PERSONA } from "../../db/catalog";
import { pricingContext, useCatalog } from "../../db/hooks";
import { saveConfig, saveOutlet } from "../../db/settings";
import type { Cart, Config, Outlet, OutletId } from "../../db/schema";
import { fmtDateTime, num, rp } from "../../lib/format";
import { priceCart } from "../../lib/pricing";
import { useToast } from "../../ui/overlay";
import { Badge, Button, Card, CardHeader, Field, Input, MoneyInput, Segmented, Skeleton, Switch, Textarea } from "../../ui/primitives";
import { FormFooter, parseDecimal, UnitInput } from "./parts";

type Errors<K extends string> = Partial<Record<K, string>>;

function PanelSkeleton() {
	return (
		<div role="status" aria-busy="true" aria-label="Loading settings" className="flex flex-col gap-4">
			<Skeleton className="h-80" />
			<Skeleton className="h-64" />
		</div>
	);
}

/* Outlets */

type OutletField = "name" | "shortName" | "address" | "city" | "phone" | "hours" | "tables";
type OutletDraft = Record<OutletField, string>;

function outletDraft(outlet: Outlet): OutletDraft {
	return { name: outlet.name, shortName: outlet.shortName, address: outlet.address, city: outlet.city, phone: outlet.phone, hours: outlet.hours, tables: String(outlet.tables) };
}

function validateOutlet(draft: OutletDraft): Errors<OutletField> {
	const errors: Errors<OutletField> = {};
	if (!draft.name.trim()) errors.name = "Enter the outlet name printed on receipts";
	else if (draft.name.trim().length > 60) errors.name = "Keep the name to 60 characters or fewer";
	if (!draft.shortName.trim()) errors.shortName = "Enter a short name for the outlet switcher";
	else if (draft.shortName.trim().length > 20) errors.shortName = "Keep the short name to 20 characters or fewer";
	if (draft.address.trim().length < 10) errors.address = "Enter the full street address";
	if (!draft.city.trim()) errors.city = "Enter the city";
	if (!/^\+62[\d ]{8,16}$/.test(draft.phone.trim())) errors.phone = "Use the +62 format, for example +62 21 0718 2240";
	if (!draft.hours.trim()) errors.hours = "Enter the opening hours, for example 07.00 to 22.00 daily";
	const tables = Number(draft.tables);
	if (!/^\d+$/.test(draft.tables.trim()) || tables > 99) errors.tables = "Enter a whole number from 0 to 99";
	return errors;
}

function OutletForm({ outlet }: { outlet: Outlet }) {
	const toast = useToast();
	const id = useId();
	const [draft, setDraft] = useState(() => outletDraft(outlet));
	const [errors, setErrors] = useState<Errors<OutletField>>({});
	const [saving, setSaving] = useState(false);
	const saved = outletDraft(outlet);
	const dirty = (Object.keys(draft) as OutletField[]).some((key) => draft[key] !== saved[key]);

	const set = (field: OutletField) => (event: { target: { value: string } }) => {
		setDraft((current) => ({ ...current, [field]: event.target.value }));
		if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
	};

	const submit = async (event: FormEvent) => {
		event.preventDefault();
		const found = validateOutlet(draft);
		setErrors(found);
		if (Object.keys(found).length) {
			toast({ title: "Check the highlighted fields", tone: "error" });
			return;
		}
		setSaving(true);
		try {
			const next: Outlet = {
				...outlet,
				name: draft.name.trim(),
				shortName: draft.shortName.trim(),
				address: draft.address.trim(),
				city: draft.city.trim(),
				phone: draft.phone.trim().replace(/\s+/g, " "),
				hours: draft.hours.trim(),
				tables: Number(draft.tables),
			};
			await saveOutlet(next);
			setDraft(outletDraft(next));
			toast({ title: `${next.shortName} saved`, description: "The outlet switcher, receipts and table picker use the new details.", tone: "success" });
		} catch {
			toast({ title: "Could not save the outlet", description: "Try again in a moment.", tone: "error" });
		} finally {
			setSaving(false);
		}
	};

	return (
		<Card aria-labelledby={`${id}-title`}>
			<form onSubmit={submit} noValidate>
				<CardHeader
					id={`${id}-title`}
					title={outlet.shortName}
					icon={Store}
					description={`${outlet.city} outlet, code ${outlet.code}`}
					action={<Badge tone="brand">{num(outlet.tables)} tables</Badge>}
				/>
				<div className="grid gap-4 px-4 py-4 md:grid-cols-2 md:px-5 md:py-5">
					<Field label="Outlet name" htmlFor={`${id}-name`} error={errors.name} hint="Printed at the top of receipts">
						<Input id={`${id}-name`} value={draft.name} onChange={set("name")} invalid={Boolean(errors.name)} autoComplete="organization" />
					</Field>
					<Field label="Short name" htmlFor={`${id}-short`} error={errors.shortName} hint="Shown in the outlet switcher">
						<Input id={`${id}-short`} value={draft.shortName} onChange={set("shortName")} invalid={Boolean(errors.shortName)} />
					</Field>
					<Field label="Street address" htmlFor={`${id}-address`} error={errors.address} className="md:col-span-2">
						<Input id={`${id}-address`} value={draft.address} onChange={set("address")} invalid={Boolean(errors.address)} autoComplete="street-address" />
					</Field>
					<Field label="City" htmlFor={`${id}-city`} error={errors.city}>
						<Input id={`${id}-city`} value={draft.city} onChange={set("city")} invalid={Boolean(errors.city)} autoComplete="address-level2" />
					</Field>
					<Field label="Phone" htmlFor={`${id}-phone`} error={errors.phone}>
						<Input id={`${id}-phone`} type="tel" value={draft.phone} onChange={set("phone")} invalid={Boolean(errors.phone)} autoComplete="tel" />
					</Field>
					<Field label="Opening hours" htmlFor={`${id}-hours`} error={errors.hours}>
						<Input id={`${id}-hours`} value={draft.hours} onChange={set("hours")} invalid={Boolean(errors.hours)} />
					</Field>
					<Field label="Number of tables" htmlFor={`${id}-tables`} error={errors.tables} hint="Dine-in orders pick from these">
						<Input id={`${id}-tables`} type="number" inputMode="numeric" min={0} max={99} value={draft.tables} onChange={set("tables")} invalid={Boolean(errors.tables)} className="money" />
					</Field>
				</div>
				<FormFooter
					dirty={dirty}
					saving={saving}
					onDiscard={() => {
						setDraft(saved);
						setErrors({});
					}}
				/>
			</form>
		</Card>
	);
}

export function OutletsPanel() {
	const catalog = useCatalog();
	if (!catalog.ready) return <PanelSkeleton />;
	return (
		<div className="flex flex-col gap-4 md:gap-6">
			{catalog.outlets.map((outlet) => (
				<OutletForm key={outlet.id} outlet={outlet} />
			))}
		</div>
	);
}

/* Tax and service */

type TaxField = "ppnRate" | "serviceRate" | "largeDiscountPct" | "pointsEarnPer" | "pointValue" | "minRedeem";

interface TaxDraft {
	ppnRate: string;
	taxEnabled: boolean;
	serviceRate: string;
	serviceOnDineIn: boolean;
	largeDiscountPct: string;
	pointsEarnPer: number;
	pointValue: number;
	minRedeem: string;
}

function taxDraft(config: Config): TaxDraft {
	return {
		ppnRate: String(config.ppnRate).replace(".", ","),
		taxEnabled: config.taxEnabled,
		serviceRate: String(config.serviceRate).replace(".", ","),
		serviceOnDineIn: config.serviceOnDineIn,
		largeDiscountPct: String(config.largeDiscountPct),
		pointsEarnPer: config.pointsEarnPer,
		pointValue: config.pointValue,
		minRedeem: String(config.minRedeem),
	};
}

function validateTax(draft: TaxDraft): Errors<TaxField> {
	const errors: Errors<TaxField> = {};
	const ppn = parseDecimal(draft.ppnRate);
	if (!Number.isFinite(ppn) || ppn < 0 || ppn > 25 || draft.ppnRate.trim() === "") errors.ppnRate = "Enter a rate from 0 to 25%";
	const service = parseDecimal(draft.serviceRate);
	if (!Number.isFinite(service) || service < 0 || service > 20 || draft.serviceRate.trim() === "") errors.serviceRate = "Enter a rate from 0 to 20%";
	const discount = Number(draft.largeDiscountPct);
	if (!/^\d+$/.test(draft.largeDiscountPct.trim()) || discount < 1 || discount > 100) errors.largeDiscountPct = "Enter a whole percentage from 1 to 100";
	if (draft.pointsEarnPer < 1_000 || draft.pointsEarnPer > 1_000_000) errors.pointsEarnPer = "Enter an amount from Rp 1.000 to Rp 1.000.000";
	if (draft.pointValue < 1) errors.pointValue = "A point must be worth at least Rp 1";
	else if (draft.pointValue >= draft.pointsEarnPer) errors.pointValue = "A point must be worth less than the spend that earns it";
	const minRedeem = Number(draft.minRedeem);
	if (!/^\d+$/.test(draft.minRedeem.trim()) || minRedeem < 1 || minRedeem > 10_000) errors.minRedeem = "Enter a whole number of points from 1 to 10.000";
	return errors;
}

function TaxExample({ draft }: { draft: TaxDraft }) {
	const ppnRate = Math.max(0, parseDecimal(draft.ppnRate) || 0);
	const serviceRate = Math.max(0, parseDecimal(draft.serviceRate) || 0);
	const discountPct = Number(draft.largeDiscountPct) || 0;
	const minRedeem = Number(draft.minRedeem) || 0;
	const net = 100_000;
	const service = draft.serviceOnDineIn && serviceRate > 0 ? Math.round((net * serviceRate) / 100) : 0;
	const tax = draft.taxEnabled ? Math.round(((net + service) * ppnRate) / 100) : 0;
	const total = net + service + tax;
	const points = draft.pointsEarnPer > 0 ? Math.floor(total / draft.pointsEarnPer) : 0;
	const rows = [
		{ label: "Food and drinks", value: rp(net) },
		{ label: draft.serviceOnDineIn ? `Service charge ${num(serviceRate)}%` : "Service charge (off)", value: rp(service) },
		{ label: draft.taxEnabled ? `PPN ${num(ppnRate)}% on ${rp(net + service)}` : "PPN (off)", value: rp(tax) },
	];
	return (
		<Card aria-labelledby="tax-example-title" className="xl:sticky xl:top-4">
			<CardHeader id="tax-example-title" title="Live example" icon={Calculator} description="A Rp 100.000 dine-in bill with these settings" />
			<div className="px-4 py-4 md:px-5">
				<dl className="flex flex-col gap-2.5">
					{rows.map((row) => (
						<div key={row.label} className="flex items-baseline justify-between gap-3">
							<dt className="text-[15px] text-ink-2">{row.label}</dt>
							<dd className="money shrink-0 text-[15px] font-medium text-ink">{row.value}</dd>
						</div>
					))}
					<div className="mt-1 flex items-baseline justify-between gap-3 border-t border-line-strong pt-3">
						<dt className="text-base font-semibold text-ink">Customer pays</dt>
						<dd className="money text-xl font-bold text-ink">{rp(total)}</dd>
					</div>
				</dl>
				<ul className="mt-4 flex flex-col gap-2 rounded-lg bg-slate-50 p-3 text-sm text-ink-2">
					<li>
						A member earns <span className="money font-semibold text-ink">{num(points)} points</span>, worth <span className="money font-semibold text-ink">{rp(points * draft.pointValue)}</span> next visit
					</li>
					<li>
						Points can be redeemed from <span className="money font-semibold text-ink">{num(minRedeem)} points</span> ({rp(minRedeem * draft.pointValue)})
					</li>
					<li>
						A discount above <span className="money font-semibold text-ink">{num(discountPct)}%</span> ({rp(Math.round((net * discountPct) / 100))} on this bill) needs a manager PIN
					</li>
					<li>Takeaway and delivery orders skip the service charge</li>
				</ul>
			</div>
		</Card>
	);
}

export function TaxPanel() {
	const catalog = useCatalog();
	if (!catalog.ready) return <PanelSkeleton />;
	return <TaxForm config={catalog.config} />;
}

function TaxForm({ config }: { config: Config }) {
	const toast = useToast();
	const [draft, setDraft] = useState(() => taxDraft(config));
	const [errors, setErrors] = useState<Errors<TaxField>>({});
	const [saving, setSaving] = useState(false);
	const saved = taxDraft(config);
	const dirty = (Object.keys(draft) as (keyof TaxDraft)[]).some((key) => draft[key] !== saved[key]);

	const patch = <K extends keyof TaxDraft>(key: K, value: TaxDraft[K]) => {
		setDraft((current) => ({ ...current, [key]: value }));
		if (key in errors) setErrors((current) => ({ ...current, [key]: undefined }));
	};

	const submit = async (event: FormEvent) => {
		event.preventDefault();
		const found = validateTax(draft);
		setErrors(found);
		if (Object.keys(found).length) {
			toast({ title: "Check the highlighted fields", tone: "error" });
			return;
		}
		setSaving(true);
		try {
			const next = {
				ppnRate: parseDecimal(draft.ppnRate),
				taxEnabled: draft.taxEnabled,
				serviceRate: parseDecimal(draft.serviceRate),
				serviceOnDineIn: draft.serviceOnDineIn,
				largeDiscountPct: Number(draft.largeDiscountPct),
				pointsEarnPer: draft.pointsEarnPer,
				pointValue: draft.pointValue,
				minRedeem: Number(draft.minRedeem),
			};
			await saveConfig(next);
			setDraft(taxDraft({ ...config, ...next }));
			toast({ title: "Tax and service saved", description: "New sales at both outlets use these rates from now on.", tone: "success" });
		} catch {
			toast({ title: "Could not save the settings", description: "Try again in a moment.", tone: "error" });
		} finally {
			setSaving(false);
		}
	};

	return (
		<div className="grid gap-4 md:gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
			<Card aria-labelledby="tax-form-title">
				<form onSubmit={submit} noValidate>
					<CardHeader id="tax-form-title" title="Tax and service" description="Applied by the register to every new sale. Past orders keep the amounts they were charged." />
					<div className="flex flex-col divide-y divide-line px-4 md:px-5">
						<fieldset className="grid gap-4 py-5 md:grid-cols-2">
							<legend className="sr-only">PPN</legend>
							<div className="md:col-span-2">
								<Switch checked={draft.taxEnabled} onChange={(value) => patch("taxEnabled", value)} label="Charge PPN" description="Value added tax on taxable items, calculated on net sales plus service charge" />
							</div>
							<Field label="PPN rate" htmlFor="ppn-rate" error={errors.ppnRate} hint="Standard rate is 11%">
								<UnitInput id="ppn-rate" unit="%" value={draft.ppnRate} onChange={(event) => patch("ppnRate", event.target.value)} invalid={Boolean(errors.ppnRate)} disabled={!draft.taxEnabled} />
							</Field>
						</fieldset>
						<fieldset className="grid gap-4 py-5 md:grid-cols-2">
							<legend className="sr-only">Service charge and discount approval</legend>
							<div className="md:col-span-2">
								<Switch checked={draft.serviceOnDineIn} onChange={(value) => patch("serviceOnDineIn", value)} label="Service charge on dine-in" description="Takeaway and delivery orders are never charged" />
							</div>
							<Field label="Service charge rate" htmlFor="service-rate" error={errors.serviceRate}>
								<UnitInput id="service-rate" unit="%" value={draft.serviceRate} onChange={(event) => patch("serviceRate", event.target.value)} invalid={Boolean(errors.serviceRate)} disabled={!draft.serviceOnDineIn} />
							</Field>
							<Field label="Manager PIN above" htmlFor="discount-limit" error={errors.largeDiscountPct} hint="Larger discounts need a manager or owner PIN">
								<UnitInput id="discount-limit" unit="%" inputMode="numeric" value={draft.largeDiscountPct} onChange={(event) => patch("largeDiscountPct", event.target.value)} invalid={Boolean(errors.largeDiscountPct)} />
							</Field>
						</fieldset>
						<fieldset className="grid gap-4 py-5 md:grid-cols-2">
							<legend className="mb-1 text-[15px] font-semibold text-ink md:col-span-2">Loyalty points</legend>
							<Field label="Spend to earn 1 point" htmlFor="earn-per" error={errors.pointsEarnPer}>
								<MoneyInput id="earn-per" value={draft.pointsEarnPer} onChange={(value) => patch("pointsEarnPer", value)} invalid={Boolean(errors.pointsEarnPer)} />
							</Field>
							<Field label="Value of 1 point" htmlFor="point-value" error={errors.pointValue}>
								<MoneyInput id="point-value" value={draft.pointValue} onChange={(value) => patch("pointValue", value)} invalid={Boolean(errors.pointValue)} />
							</Field>
							<Field label="Minimum to redeem" htmlFor="min-redeem" error={errors.minRedeem}>
								<UnitInput id="min-redeem" unit="points" inputMode="numeric" value={draft.minRedeem} onChange={(event) => patch("minRedeem", event.target.value)} invalid={Boolean(errors.minRedeem)} className="[&_input]:pr-16" />
							</Field>
						</fieldset>
					</div>
					<FormFooter
						dirty={dirty}
						saving={saving}
						onDiscard={() => {
							setDraft(saved);
							setErrors({});
						}}
					/>
				</form>
			</Card>
			<TaxExample draft={draft} />
		</div>
	);
}

/* Receipt */

type ReceiptField = "receiptHeader" | "receiptFooter";
const MAX_LINES = 4;
const MAX_CHARS = 160;

function validateReceipt(header: string, footer: string): Errors<ReceiptField> {
	const errors: Errors<ReceiptField> = {};
	const check = (value: string, required: boolean) => {
		if (required && !value.trim()) return "Enter at least the business name";
		if (value.split("\n").length > MAX_LINES) return `Use ${MAX_LINES} lines or fewer`;
		if (value.length > MAX_CHARS) return `Use ${MAX_CHARS} characters or fewer`;
		return undefined;
	};
	const headerError = check(header, true);
	const footerError = check(footer, false);
	if (headerError) errors.receiptHeader = headerError;
	if (footerError) errors.receiptFooter = footerError;
	return errors;
}

function ReceiptPreview({ header, footer, outletId }: { header: string; footer: string; outletId: OutletId }) {
	const catalog = useCatalog();
	const [now] = useState(() => Date.now());
	const outlet = catalog.outletMap.get(outletId);
	const cashier = catalog.staffMap.get(ROLE_PERSONA.cashier[outletId]);
	const priced = useMemo(() => {
		const picks = catalog.categories
			.filter((category) => category.kind === "menu")
			.map((category) => catalog.products.find((product) => product.categoryId === category.id && product.active && product.outlets.includes(outletId)))
			.filter((product): product is NonNullable<typeof product> => Boolean(product))
			.slice(0, 3);
		const cart: Cart = {
			type: "dine-in",
			table: "7",
			redeemPoints: 0,
			lines: picks.map((product, index) => ({ id: `preview-${product.id}`, productId: product.id, qty: index === 0 ? 2 : 1, modifiers: [] })),
		};
		return priceCart(cart, { ...pricingContext(catalog, outletId, now), promotions: [] });
	}, [catalog, now, outletId]);
	const config = catalog.config;
	const headerLines = header.split("\n").filter((line) => line.trim());
	const footerLines = footer.split("\n").filter((line) => line.trim());
	const stamp = new Date(now);
	const orderNo = `${outlet?.code ?? "KMG"}-${String(stamp.getFullYear()).slice(2)}${String(stamp.getMonth() + 1).padStart(2, "0")}${String(stamp.getDate()).padStart(2, "0")}-0042`;

	return (
		<figure className="flex flex-col items-center">
			<div className="receipt relative w-[302px] max-w-full bg-white px-5 pt-6 pb-8 text-[13px] leading-snug text-ink shadow-raised ring-1 ring-black/5">
				<div className="text-center">
					{headerLines.map((line, index) => (
						<p key={`${index}-${line}`} className={index === 0 ? "text-[15px] font-bold" : "text-ink-2"}>
							{line}
						</p>
					))}
					<p className="mt-2 font-semibold">{outlet?.name}</p>
					<p className="text-[12px] text-ink-3">{outlet?.address}</p>
					<p className="text-[12px] text-ink-3">{outlet?.phone}</p>
				</div>
				<div aria-hidden className="my-3 border-t border-dashed border-slate-400" />
				<dl className="grid grid-cols-[auto_1fr] gap-x-3 text-[12px] text-ink-2">
					<dt>Order</dt>
					<dd className="text-right">{orderNo}</dd>
					<dt>Date</dt>
					<dd className="text-right">{fmtDateTime(now)}</dd>
					<dt>Cashier</dt>
					<dd className="text-right">{cashier?.name ?? "Cashier"}</dd>
					<dt>Dine-in</dt>
					<dd className="text-right">Table 7</dd>
				</dl>
				<div aria-hidden className="my-3 border-t border-dashed border-slate-400" />
				<ul className="flex flex-col gap-1.5">
					{priced.lines.map((line) => (
						<li key={line.id}>
							<div className="flex justify-between gap-3">
								<span className="min-w-0">{line.name}</span>
								<span className="money shrink-0">{num(line.gross)}</span>
							</div>
							<p className="text-[12px] text-ink-3">
								{line.qty} x {num(line.unitPrice)}
							</p>
						</li>
					))}
				</ul>
				<div aria-hidden className="my-3 border-t border-dashed border-slate-400" />
				<dl className="flex flex-col gap-1">
					<div className="flex justify-between gap-3">
						<dt>Subtotal</dt>
						<dd className="money">{num(priced.net)}</dd>
					</div>
					{priced.service > 0 && (
						<div className="flex justify-between gap-3">
							<dt>Service {num(config.serviceRate)}%</dt>
							<dd className="money">{num(priced.service)}</dd>
						</div>
					)}
					{priced.tax > 0 && (
						<div className="flex justify-between gap-3">
							<dt>PPN {num(config.ppnRate)}%</dt>
							<dd className="money">{num(priced.tax)}</dd>
						</div>
					)}
					<div className="mt-1 flex justify-between gap-3 text-[15px] font-bold">
						<dt>Total</dt>
						<dd className="money">{rp(priced.total)}</dd>
					</div>
					<div className="flex justify-between gap-3 text-ink-2">
						<dt>QRIS</dt>
						<dd className="money">{num(priced.total)}</dd>
					</div>
				</dl>
				{footerLines.length > 0 && (
					<>
						<div aria-hidden className="my-3 border-t border-dashed border-slate-400" />
						<div className="text-center text-ink-2">
							{footerLines.map((line, index) => (
								<p key={`${index}-${line}`}>{line}</p>
							))}
						</div>
					</>
				)}
				<p className="mt-4 text-center text-[11px] text-ink-4">Kasira POS</p>
				<div
					aria-hidden
					className="absolute inset-x-0 -bottom-2 h-2"
					style={{ background: "linear-gradient(-45deg, transparent 6px, #fff 0) 0 0 / 12px 8px repeat-x, linear-gradient(45deg, transparent 6px, #fff 0) 0 0 / 12px 8px repeat-x" }}
				/>
			</div>
			<figcaption className="mt-5 text-center text-[13px] text-ink-3">80 mm receipt preview, using current menu prices and tax settings</figcaption>
		</figure>
	);
}

export function ReceiptPanel() {
	const catalog = useCatalog();
	if (!catalog.ready) return <PanelSkeleton />;
	return <ReceiptForm config={catalog.config} />;
}

function ReceiptForm({ config }: { config: Config }) {
	const toast = useToast();
	const catalog = useCatalog();
	const [header, setHeader] = useState(config.receiptHeader);
	const [footer, setFooter] = useState(config.receiptFooter);
	const [outletId, setOutletId] = useState<OutletId>("kemang");
	const [errors, setErrors] = useState<Errors<ReceiptField>>({});
	const [saving, setSaving] = useState(false);
	const dirty = header !== config.receiptHeader || footer !== config.receiptFooter;
	const isDefault = header === DEFAULT_CONFIG.receiptHeader && footer === DEFAULT_CONFIG.receiptFooter;

	const submit = async (event: FormEvent) => {
		event.preventDefault();
		const found = validateReceipt(header, footer);
		setErrors(found);
		if (Object.keys(found).length) {
			toast({ title: "Check the highlighted fields", tone: "error" });
			return;
		}
		setSaving(true);
		try {
			const next = { receiptHeader: header.trim(), receiptFooter: footer.trim() };
			await saveConfig(next);
			setHeader(next.receiptHeader);
			setFooter(next.receiptFooter);
			toast({ title: "Receipt saved", description: "The next receipt printed at either outlet uses this text.", tone: "success" });
		} catch {
			toast({ title: "Could not save the receipt", description: "Try again in a moment.", tone: "error" });
		} finally {
			setSaving(false);
		}
	};

	const lineCount = (value: string) => value.split("\n").length;

	return (
		<div className="grid gap-4 md:gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
			<Card aria-labelledby="receipt-form-title" className="self-start">
				<form onSubmit={submit} noValidate>
					<CardHeader
						id="receipt-form-title"
						title="Receipt text"
						description="Printed on every 80 mm receipt and shown on digital receipts"
						action={
							<Button
								size="sm"
								variant="ghost"
								icon={RotateCcw}
								disabled={isDefault}
								onClick={() => {
									setHeader(DEFAULT_CONFIG.receiptHeader);
									setFooter(DEFAULT_CONFIG.receiptFooter);
									setErrors({});
								}}
							>
								Use default
							</Button>
						}
					/>
					<div className="flex flex-col gap-4 px-4 py-5 md:px-5">
						<Field label="Header" htmlFor="receipt-header" error={errors.receiptHeader} hint={`${lineCount(header)} of ${MAX_LINES} lines, ${header.length} of ${MAX_CHARS} characters. The first line prints in bold.`}>
							<Textarea
								id="receipt-header"
								rows={3}
								value={header}
								aria-invalid={errors.receiptHeader ? true : undefined}
								onChange={(event) => {
									setHeader(event.target.value);
									setErrors((current) => ({ ...current, receiptHeader: undefined }));
								}}
							/>
						</Field>
						<Field label="Footer" htmlFor="receipt-footer" error={errors.receiptFooter} hint={`${lineCount(footer)} of ${MAX_LINES} lines, ${footer.length} of ${MAX_CHARS} characters. Good for thanks, Wi-Fi and loyalty reminders.`}>
							<Textarea
								id="receipt-footer"
								rows={4}
								value={footer}
								aria-invalid={errors.receiptFooter ? true : undefined}
								onChange={(event) => {
									setFooter(event.target.value);
									setErrors((current) => ({ ...current, receiptFooter: undefined }));
								}}
							/>
						</Field>
						<div className="flex items-start gap-2 rounded-lg bg-slate-50 p-3 text-[13px] text-ink-3">
							<MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-brand" />
							<p>The outlet name, address and phone come from the Outlets tab, so each outlet prints its own details under this header.</p>
						</div>
					</div>
					<FormFooter
						dirty={dirty}
						saving={saving}
						onDiscard={() => {
							setHeader(config.receiptHeader);
							setFooter(config.receiptFooter);
							setErrors({});
						}}
					/>
				</form>
			</Card>
			<section aria-labelledby="receipt-preview-title" className="flex flex-col items-center rounded-card border border-line bg-slate-100/80 px-4 py-5">
				<div className="mb-5 flex w-full flex-wrap items-center justify-between gap-3">
					<h2 id="receipt-preview-title" className="text-base font-semibold text-ink">
						Preview
					</h2>
					<Segmented
						label="Preview outlet"
						value={outletId}
						onChange={setOutletId}
						options={catalog.outlets.map((outlet) => ({ value: outlet.id, label: outlet.shortName }))}
					/>
				</div>
				<ReceiptPreview header={header} footer={footer} outletId={outletId} />
			</section>
		</div>
	);
}
