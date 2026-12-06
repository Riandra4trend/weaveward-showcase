import clsx from "clsx";
import { ArrowLeft, Eye, PackageSearch, Save, Send, ShieldAlert, ShoppingCart, Trash2, TriangleAlert } from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import { createOrder, saveQuotation } from "../../db/actions";
import { SALESPEOPLE, WAREHOUSES } from "../../db/catalog";
import type { Customer, Line, Product, Uom } from "../../db/types";
import { casesAndPieces, lineNet, maxDiscountPct, totals, uomFactor } from "../../lib/calc";
import { addDays, addWorkdays, fmtDate, TODAY } from "../../lib/dates";
import { priceFor, TERMS_LABEL } from "../../lib/domain";
import { num, pct, rp } from "../../lib/format";
import { useGuard } from "../../state/guard";
import { useSession } from "../../state/session";
import { useStore } from "../../state/store";
import { Button, ButtonLink } from "../../ui/Button";
import { Chip } from "../../ui/Chip";
import { Field, Input, Select, Textarea } from "../../ui/Field";
import { Card, Empty, Meter } from "../../ui/kit";
import { useToast } from "../../ui/Toast";
import { Combobox } from "../../components/Combobox";
import { TotalsBox } from "../../components/Detail";

const GROUP_LABEL = { retail: "Retail price list", wholesale: "Wholesale price list", horeca: "Horeca price list" } as const;

export function DocEditorPage({ mode }: { mode: "quotation" | "order" }) {
	const { id } = useParams();
	const [params] = useSearchParams();
	const store = useStore();
	const existing = id ? store.quotationById.get(id) : undefined;
	if (id && !existing) {
		return (
			<Card>
				<Empty icon={<PackageSearch className="size-5" aria-hidden />} title={`Quotation ${id} is not available`} body="It may have been reset with the demo data." action={<ButtonLink to="/quotations">Back to quotations</ButtonLink>} />
			</Card>
		);
	}
	if (existing?.status === "converted") {
		return (
			<Card>
				<Empty icon={<PackageSearch className="size-5" aria-hidden />} title={`${existing.number} is already an order`} body="Converted quotations are locked so the order and the quote always agree." action={<ButtonLink to={`/quotations/${existing.id}`}>Open the quotation</ButtonLink>} />
			</Card>
		);
	}
	return <Editor key={id ?? `${mode}-new`} mode={mode} quotationId={existing?.id} initialCustomer={existing?.customerId ?? params.get("customer") ?? undefined} />;
}

function Editor({ mode, quotationId, initialCustomer }: { mode: "quotation" | "order"; quotationId?: string; initialCustomer?: string }) {
	const store = useStore();
	const { visible } = useSession();
	const { guard } = useGuard();
	const toast = useToast();
	const navigate = useNavigate();
	const existing = quotationId ? store.quotationById.get(quotationId) : undefined;
	const customers = useMemo(() => visible(store.customers).sort((a, b) => a.name.localeCompare(b.name)), [store.customers, visible]);
	const [customerId, setCustomerId] = useState<string | undefined>(initialCustomer && store.customerById.has(initialCustomer) ? initialCustomer : undefined);
	const [lines, setLines] = useState<Line[]>(() => existing?.lines.map((l) => ({ ...l })) ?? []);
	const [headerDiscountPct, setHeaderDiscount] = useState(existing?.headerDiscountPct ?? 0);
	const [validUntil, setValidUntil] = useState(existing && existing.validUntil >= TODAY ? existing.validUntil : addDays(TODAY, 14));
	const [requestedDate, setRequestedDate] = useState(addWorkdays(TODAY, 2));
	const [poNumber, setPoNumber] = useState("");
	const [notes, setNotes] = useState(existing?.notes ?? "");
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [busy, setBusy] = useState(false);

	const customer = customerId ? store.customerById.get(customerId) : undefined;
	const credit = customerId ? store.credit.get(customerId) : undefined;
	const t = totals(lines, headerDiscountPct);
	const discount = maxDiscountPct(lines, headerDiscountPct);
	const needsApproval = discount > store.settings.approval.discountPct;
	const projected = credit ? credit.exposure + t.total : 0;
	const creditHold = customer && customer.terms !== "COD" && credit ? projected > credit.limit : false;
	const warehouse = customer?.warehouseId ?? "CKR";

	const chooseCustomer = (next: Customer) => {
		setCustomerId(next.id);
		setErrors((e) => ({ ...e, customer: "" }));
		setLines((list) =>
			list.map((line) => {
				const product = store.productById.get(line.productId);
				return product ? { ...line, unitPrice: priceFor(product, next.group, line.uom) } : line;
			}),
		);
	};
	const addProduct = (product: Product) => {
		if (!customer) {
			setErrors((e) => ({ ...e, customer: "Choose the customer first so the right price list applies" }));
			return;
		}
		setLines((list) => {
			const same = list.find((l) => l.productId === product.id && l.uom === "ctn");
			if (same) return list.map((l) => (l === same ? { ...l, qty: l.qty + 1 } : l));
			return [...list, { id: `L${list.length + 1}`, productId: product.id, uom: "ctn", qty: 1, unitPrice: priceFor(product, customer.group, "ctn"), discountPct: 0 }];
		});
		setErrors((e) => ({ ...e, lines: "" }));
	};
	const update = (index: number, patch: Partial<Line>) =>
		setLines((list) =>
			list.map((line, i) => {
				if (i !== index) return line;
				const next = { ...line, ...patch };
				const product = store.productById.get(next.productId);
				if (patch.uom && product && customer) next.unitPrice = priceFor(product, customer.group, patch.uom);
				return next;
			}),
		);
	const remove = (index: number) => setLines((list) => list.filter((_, i) => i !== index));

	const validate = () => {
		const next: Record<string, string> = {};
		if (!customer) next.customer = "Choose a customer";
		if (!lines.length) next.lines = "Add at least one product";
		if (lines.some((l) => !(l.qty > 0))) next.lines = "Every line needs a quantity above zero";
		if (lines.some((l) => l.discountPct < 0 || l.discountPct > 50)) next.lines = "Line discounts must be between 0% and 50%";
		if (headerDiscountPct < 0 || headerDiscountPct > 30) next.header = "Order discount must be between 0% and 30%";
		if (mode === "quotation" && validUntil < TODAY) next.validUntil = "Validity cannot be in the past";
		if (mode === "order" && requestedDate < TODAY) next.requestedDate = "Delivery date cannot be in the past";
		setErrors(next);
		return Object.values(next).every((v) => !v);
	};

	const saveQuote = (status: "draft" | "sent") =>
		guard("quote", async () => {
			if (!validate() || !customer) return;
			setBusy(true);
			const saved = await toast.run(
				() => saveQuotation({ id: existing?.id, customerId: customer.id, validUntil, lines, headerDiscountPct, notes }, status),
				(n) => (status === "sent" ? `${n} saved and marked as sent` : `${n} saved as draft`),
				`Valid until ${fmtDate(validUntil)}`,
			);
			setBusy(false);
			if (saved) navigate(`/quotations/${saved}`);
		});
	const placeOrder = () =>
		guard("order", async () => {
			if (!validate() || !customer) return;
			setBusy(true);
			const order = await toast.run(
				() => createOrder({ customerId: customer.id, lines, headerDiscountPct, poNumber, notes, requestedDate }),
				(o) => (o.status === "credit_hold" ? `${o.number} created and put on credit hold` : o.status === "pending_approval" ? `${o.number} created, waiting for discount approval` : `${o.number} confirmed`),
				(o) => (o.status === "confirmed" ? "Stock is reserved at the warehouse." : "Approvers have been notified."),
			);
			setBusy(false);
			if (order) navigate(`/orders/${order.id}`);
		});

	const title = mode === "order" ? "New sales order" : existing ? `Edit ${existing.number}` : "New quotation";
	const back = mode === "order" ? "/orders" : existing ? `/quotations/${existing.id}` : "/quotations";

	const primaryAction =
		mode === "order" ? (
			<Button variant="primary" size="lg" className="w-full" icon={<ShoppingCart className="size-4" aria-hidden />} onClick={placeOrder} loading={busy}>
				Create order
			</Button>
		) : (
			<Button variant="primary" size="lg" className="w-full" icon={<Send className="size-4" aria-hidden />} onClick={() => saveQuote("sent")} loading={busy}>
				Save as sent
			</Button>
		);

	return (
		<div className="space-y-5 pb-24 md:pb-0">
			<div>
				<Link to={back} className="mb-2 inline-flex h-10 items-center gap-1.5 text-sm font-medium text-ink-600 hover:text-ink-900 md:h-auto">
					<ArrowLeft className="size-4" aria-hidden />
					{mode === "order" ? "Sales orders" : existing ? existing.number : "Quotations"}
				</Link>
				<p className="text-sm font-medium text-primary-700">{mode === "order" ? "Order entry" : "Quotation editor"}</p>
				<h1 className="num text-title font-semibold text-ink-900">{title}</h1>
			</div>

			<div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
				<div className="min-w-0 space-y-5">
					<Card className="p-4 md:p-5">
						<div className="grid gap-4 md:grid-cols-2">
							<Combobox
								label="Customer"
								items={customers}
								getKey={(c) => c.id}
								getText={(c) => `${c.name} · ${c.code} · ${c.city}`}
								initialText={customer?.name}
								placeholder="Search name, code or city"
								error={errors.customer || undefined}
								onSelect={chooseCustomer}
								render={(c) => (
									<span className="block">
										<span className="block font-medium text-ink-900">{c.name}</span>
										<span className="block text-sm text-ink-600">
											{c.code} · {c.segment} · {c.city}
										</span>
									</span>
								)}
							/>
							{mode === "quotation" ? (
								<Field label="Valid until" error={errors.validUntil || undefined}>
									{(props) => <Input {...props} type="date" min={TODAY} value={validUntil} onChange={(e) => setValidUntil(e.target.value)} />}
								</Field>
							) : (
								<div className="grid grid-cols-2 gap-3">
									<Field label="Delivery date" error={errors.requestedDate || undefined}>
										{(props) => <Input {...props} type="date" min={TODAY} value={requestedDate} onChange={(e) => setRequestedDate(e.target.value)} />}
									</Field>
									<Field label="Customer PO">
										{(props) => <Input {...props} value={poNumber} onChange={(e) => setPoNumber(e.target.value)} placeholder="Optional" />}
									</Field>
								</div>
							)}
						</div>
						{customer ? (
							<div className="mt-4 grid gap-3 rounded-lg bg-ink-50 p-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
								<p>
									<span className="block text-ink-600">Price list</span>
									<span className="font-medium text-ink-900">{GROUP_LABEL[customer.group]}</span>
								</p>
								<p>
									<span className="block text-ink-600">Terms</span>
									<span className="font-medium text-ink-900">{TERMS_LABEL[customer.terms]}</span>
								</p>
								<p>
									<span className="block text-ink-600">Ships from</span>
									<span className="font-medium text-ink-900">{WAREHOUSES.find((w) => w.id === customer.warehouseId)?.name}</span>
								</p>
								<p>
									<span className="block text-ink-600">Salesperson</span>
									<span className="font-medium text-ink-900">{SALESPEOPLE.find((s) => s.id === customer.salespersonId)?.name}</span>
								</p>
							</div>
						) : (
							<p className="mt-3 text-sm text-ink-600">The customer's group sets the price list (retail, wholesale or horeca); their payment terms and credit limit drive the discount and credit checks.</p>
						)}
					</Card>

					<Card className="overflow-visible">
						<div className="flex flex-col gap-3 border-b border-ink-100 p-4 md:flex-row md:items-end md:p-5">
							<div className="min-w-0 flex-1">
								<h2 className="mb-2 font-semibold text-ink-900">Lines</h2>
								<Combobox
									label="Add product"
									hideLabel
									items={store.products}
									getKey={(p) => p.id}
									getText={(p) => `${p.name} · ${p.sku}`}
									placeholder="Add a product by name or SKU"
									clearOnSelect
									onSelect={addProduct}
									render={(p) => {
										const stock = store.stockById.get(`${p.id}@${warehouse}`);
										const free = stock ? stock.onHand - stock.reserved : 0;
										return (
											<span className="flex items-center justify-between gap-3">
												<span className="min-w-0">
													<span className="block truncate font-medium text-ink-900">{p.name}</span>
													<span className="block text-sm text-ink-600">
														{p.sku} · {p.caseQty} pcs per ctn
														{customer ? ` · ${rp(priceFor(p, customer.group, "ctn"))} per ctn` : ""}
													</span>
												</span>
												<span className={clsx("num shrink-0 text-sm", free > 0 ? "text-ok-700" : "text-bad-700")}>{free > 0 ? `${num(Math.floor(free / p.caseQty))} ctn free` : "Out of stock"}</span>
											</span>
										);
									}}
								/>
							</div>
						</div>
						{errors.lines && <p className="px-4 pt-3 text-sm text-bad-700 md:px-5">{errors.lines}</p>}
						{lines.length === 0 ? (
							<Empty icon={<PackageSearch className="size-5" aria-hidden />} title="No lines yet" body="Search above to add products. Quantities can be in cartons or pieces; prices follow the customer's price list." />
						) : (
							<ul className="divide-y divide-ink-100">
								{lines.map((line, index) => (
									<LineRow key={`${line.productId}-${index}`} line={line} index={index} warehouse={warehouse} onChange={update} onRemove={remove} threshold={store.settings.approval.discountPct} />
								))}
							</ul>
						)}
					</Card>

					<Card className="grid gap-4 p-4 md:grid-cols-[200px_minmax(0,1fr)] md:p-5">
						<Field label="Order discount %" error={errors.header || undefined} hint="Applies after line discounts">
							{(props) => <Input {...props} type="number" min={0} max={30} step={0.5} value={headerDiscountPct} onChange={(e) => setHeaderDiscount(Number(e.target.value) || 0)} className="num" />}
						</Field>
						<Field label="Notes for the customer">
							{(props) => <Textarea {...props} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Delivery window, promotion reference or special terms" className="min-h-[68px]" />}
						</Field>
					</Card>
				</div>

				<aside className="min-w-0 space-y-4 xl:sticky xl:top-[88px] xl:self-start" aria-label="Summary and checks">
					<Card className="p-4 md:p-5">
						<h2 className="mb-3 font-semibold text-ink-900">Summary</h2>
						<TotalsBox totals={t} headerDiscountPct={headerDiscountPct} />
						<div className="mt-4 hidden space-y-2 md:block">
							{primaryAction}
							{mode === "quotation" && (
								<Button variant="secondary" className="w-full" icon={<Save className="size-4" aria-hidden />} onClick={() => saveQuote("draft")} disabled={busy}>
									Save draft
								</Button>
							)}
							{existing && (
								<ButtonLink to={`/quotations/${existing.id}/print`} variant="ghost" className="w-full" icon={<Eye className="size-4" aria-hidden />}>
									Print preview of saved version
								</ButtonLink>
							)}
						</div>
					</Card>

					<Card className="space-y-4 p-4 md:p-5">
						<h2 className="font-semibold text-ink-900">Checks</h2>
						<div className={clsx("flex gap-3 rounded-lg p-3", needsApproval ? "bg-hold-50 text-hold-800 ring-1 ring-hold-200" : "bg-ok-50 text-ok-800")}>
							{needsApproval ? <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden /> : <ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden />}
							<p className="text-sm">
								{needsApproval
									? `Highest discount is ${discount}%, above the ${store.settings.approval.discountPct}% limit. ${mode === "order" ? "The order waits for the Sales Director's approval." : "The order will need the Sales Director's approval."}`
									: `Highest discount ${discount}%, within the ${store.settings.approval.discountPct}% limit.`}
							</p>
						</div>
						{customer && credit && customer.terms !== "COD" ? (
							<div>
								<div className="flex items-baseline justify-between text-sm">
									<span className="text-ink-600">Credit after this {mode}</span>
									<span className={clsx("num font-semibold", creditHold ? "text-hold-700" : "text-ink-900")}>{pct(projected / (credit.limit || 1), 0)}</span>
								</div>
								<Meter className="mt-2" value={projected / (credit.limit || 1)} marker={credit.exposure / (credit.limit || 1)} tone="auto" label="Projected credit usage" />
								<p className="num mt-2 text-sm text-ink-600">
									{rp(credit.exposure)} exposure + {rp(t.total)} of {rp(credit.limit)} limit
								</p>
								{creditHold && <p className="mt-2 rounded-lg bg-hold-50 p-3 text-sm text-hold-800 ring-1 ring-hold-200">Over the limit by {rp(projected - credit.limit)}: {mode === "order" ? "the order will go on credit hold until Finance or the Sales Director releases it." : "converting this quote puts the order on credit hold."}</p>}
							</div>
						) : customer ? (
							<p className="text-sm text-ink-700">Cash on delivery customer: no credit check, payment is due on delivery.</p>
						) : (
							<p className="text-sm text-ink-600">Choose a customer to see credit headroom.</p>
						)}
					</Card>
				</aside>
			</div>

			<div className="no-print safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-ink-200 bg-white/95 px-3 pt-3 backdrop-blur md:hidden">
				<div className="flex items-center gap-3 pb-3">
					<div className="shrink-0">
						<p className="text-sm text-ink-600">Total</p>
						<p className="num whitespace-nowrap font-semibold text-ink-900">{rp(t.total)}</p>
					</div>
					<div className="flex flex-1 justify-end gap-2">
						{mode === "quotation" && (
							<Button variant="secondary" size="lg" onClick={() => saveQuote("draft")} disabled={busy}>
								Draft
							</Button>
						)}
						<div className="flex-1">{primaryAction}</div>
					</div>
				</div>
			</div>
		</div>
	);
}

function LineRow({ line, index, warehouse, onChange, onRemove, threshold }: { line: Line; index: number; warehouse: "CKR" | "SDA"; onChange: (index: number, patch: Partial<Line>) => void; onRemove: (index: number) => void; threshold: number }) {
	const store = useStore();
	const product = store.productById.get(line.productId);
	const stock = store.stockById.get(`${line.productId}@${warehouse}`);
	const free = stock ? stock.onHand - stock.reserved : 0;
	const need = line.qty * uomFactor(product, line.uom);
	const short = need > free;
	const caseQty = product?.caseQty ?? 1;
	return (
		<li className="grid grid-cols-2 gap-3 p-4 md:grid-cols-[minmax(0,1fr)_116px_84px_76px_116px_36px] md:items-center md:gap-2.5 md:px-5 md:py-3">
			<div className="col-span-2 min-w-0 md:col-span-1">
				<p className="line-clamp-2 font-medium leading-snug text-ink-900" title={product?.name}>
					{product?.name}
				</p>
				<p className="num mt-0.5 text-sm text-ink-600 md:text-xs">
					{line.productId} · {rp(line.unitPrice)} per {line.uom}
				</p>
				<p className={clsx("num text-sm md:text-xs", short ? "font-medium text-hold-700" : "text-ok-700")}>
					{short ? `${casesAndPieces(Math.max(0, free), caseQty)} free, rest on backorder` : `${casesAndPieces(free, caseQty)} free at ${warehouse === "CKR" ? "Cikarang" : "Sidoarjo"}`}
				</p>
			</div>
			<Field label={<span className="md:sr-only">Unit</span>}>
				{(props) => (
					<Select {...props} value={line.uom} onChange={(e) => onChange(index, { uom: e.target.value as Uom })}>
						<option value="ctn">ctn ({caseQty})</option>
						<option value="pcs">pcs</option>
					</Select>
				)}
			</Field>
			<Field label={<span className="md:sr-only">Quantity</span>}>
				{(props) => <Input {...props} type="number" min={1} value={line.qty} onChange={(e) => onChange(index, { qty: Math.max(0, Math.round(Number(e.target.value) || 0)) })} className="num text-right" />}
			</Field>
			<Field label={<span className="md:sr-only">Discount %</span>}>
				{(props) => <Input {...props} type="number" min={0} max={50} step={0.5} value={line.discountPct} onChange={(e) => onChange(index, { discountPct: Number(e.target.value) || 0 })} className={clsx("num text-right", line.discountPct > threshold && "text-hold-700 ring-hold-400")} />}
			</Field>
			<p className="num self-end text-right font-semibold text-ink-900 md:self-center">
				<span className="mr-1 text-sm font-normal text-ink-600 md:hidden">Net</span>
				{rp(lineNet(line))}
				{line.discountPct > threshold && (
					<span className="ml-1 align-middle">
						<Chip tone="hold" dot={false}>
							Approval
						</Chip>
					</span>
				)}
			</p>
			<button type="button" onClick={() => onRemove(index)} className="grid size-11 place-items-center justify-self-end rounded-md text-ink-500 hover:bg-bad-50 hover:text-bad-700 md:size-9" aria-label={`Remove ${product?.name ?? "line"}`}>
				<Trash2 className="size-4" aria-hidden />
			</button>
		</li>
	);
}
