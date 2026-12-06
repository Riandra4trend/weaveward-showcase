import { useParams } from "react-router";
import { SALESPEOPLE, WAREHOUSES } from "../../db/catalog";
import { casesAndPieces, lineNet, outstanding, totals, uomFactor } from "../../lib/calc";
import { fmtDate, fmtStamp } from "../../lib/dates";
import { TERMS_LABEL } from "../../lib/domain";
import { dec, num, rp } from "../../lib/format";
import { useStore } from "../../state/store";
import { ButtonLink } from "../../ui/Button";
import { Empty } from "../../ui/kit";
import { PrintSheet, SheetParty, sheetTd, sheetTh } from "../../components/PrintSheet";
import { FileX } from "lucide-react";

function Missing({ what, back }: { what: string; back: string }) {
	return (
		<main id="main" className="grid min-h-dvh place-items-center bg-canvas p-6">
			<div className="rounded-xl bg-white shadow-card ring-1 ring-ink-200">
				<h1 className="sr-only">{what} not found</h1>
				<Empty icon={<FileX className="size-5" aria-hidden />} title={`${what} not found`} body="It may have been removed when the demo data was reset." action={<ButtonLink to={back}>Go back</ButtonLink>} />
			</div>
		</main>
	);
}

const ONES = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

function hundreds(n: number): string {
	const h = Math.floor(n / 100);
	const rest = n % 100;
	const parts: string[] = [];
	if (h) parts.push(`${ONES[h]} hundred`);
	if (rest >= 20) parts.push(`${TENS[Math.floor(rest / 10)]}${rest % 10 ? `-${ONES[rest % 10]}` : ""}`);
	else if (rest) parts.push(ONES[rest] ?? "");
	return parts.join(" ");
}

/** "Twelve million four hundred fifty thousand rupiah" for the amount-in-words line Indonesian invoices carry. */
function rupiahInWords(value: number): string {
	const scales: [number, string][] = [
		[1e12, "trillion"],
		[1e9, "billion"],
		[1e6, "million"],
		[1e3, "thousand"],
	];
	let rest = Math.round(value);
	const words: string[] = [];
	for (const [size, label] of scales) {
		const chunk = Math.floor(rest / size);
		if (chunk) words.push(`${hundreds(chunk)} ${label}`);
		rest -= chunk * size;
	}
	if (rest) words.push(hundreds(rest));
	const text = words.join(" ") || "zero";
	return `${text[0]?.toUpperCase()}${text.slice(1)} rupiah`;
}

function binFor(sku: string): string {
	const n = Number(sku.replace(/\D/g, "")) || 0;
	return `${String.fromCharCode(65 + (n % 6))}-${String((n % 14) + 1).padStart(2, "0")}-${(n % 4) + 1}`;
}

export function QuotationPrint() {
	const { id = "" } = useParams();
	const store = useStore();
	const quotation = store.quotationById.get(id);
	if (!quotation) return <Missing what="Quotation" back="/quotations" />;
	const customer = store.customerById.get(quotation.customerId);
	const t = totals(quotation.lines, quotation.headerDiscountPct);
	const sp = SALESPEOPLE.find((s) => s.id === quotation.salespersonId);
	return (
		<PrintSheet title={quotation.number} docType="Quotation" backTo={`/quotations/${quotation.id}`} watermark={quotation.status === "draft" ? "Draft" : undefined}>
			<div className="mt-6 grid gap-6 sm:grid-cols-2">
				<SheetParty label="Quoted to">
					<p className="font-semibold">{customer?.name}</p>
					<p className="text-ink-700">{customer?.address}</p>
					<p className="text-ink-700">Attn. {customer?.contacts[0]?.name}, {customer?.contacts[0]?.role}</p>
				</SheetParty>
				<dl className="num grid grid-cols-[auto_auto] content-start gap-x-4 gap-y-1 sm:justify-self-end">
					<dt className="text-ink-600">Date</dt>
					<dd>{fmtDate(quotation.date)}</dd>
					<dt className="text-ink-600">Valid until</dt>
					<dd className="font-semibold">{fmtDate(quotation.validUntil)}</dd>
					<dt className="text-ink-600">Terms</dt>
					<dd>{customer ? TERMS_LABEL[customer.terms] : ""}</dd>
					<dt className="text-ink-600">Salesperson</dt>
					<dd>{sp?.name}</dd>
				</dl>
			</div>
			<div className="mt-6 overflow-x-auto">
				<table className="num w-full min-w-[560px] border-collapse text-left">
					<thead>
						<tr>
							<th className={sheetTh}>No</th>
							<th className={sheetTh}>Item</th>
							<th className={`${sheetTh} text-right`}>Qty</th>
							<th className={`${sheetTh} text-right`}>Unit price</th>
							<th className={`${sheetTh} text-right`}>Disc.</th>
							<th className={`${sheetTh} text-right`}>Amount</th>
						</tr>
					</thead>
					<tbody>
						{quotation.lines.map((line, index) => {
							const product = store.productById.get(line.productId);
							return (
								<tr key={line.id}>
									<td className={sheetTd}>{index + 1}</td>
									<td className={sheetTd}>
										{product?.name}
										<span className="block text-[11px] text-ink-600">{line.productId}{line.uom === "ctn" ? `, carton of ${product?.caseQty}` : ""}</span>
									</td>
									<td className={`${sheetTd} text-right`}>
										{num(line.qty)} {line.uom}
									</td>
									<td className={`${sheetTd} text-right`}>{rp(line.unitPrice)}</td>
									<td className={`${sheetTd} text-right`}>{line.discountPct ? `${line.discountPct}%` : ""}</td>
									<td className={`${sheetTd} text-right`}>{rp(lineNet(line))}</td>
								</tr>
							);
						})}
					</tbody>
				</table>
			</div>
			<SheetTotals rows={[["Subtotal", t.subtotal], ...(t.headerDiscount ? ([[`Discount ${quotation.headerDiscountPct}%`, -t.headerDiscount]] as [string, number][]) : []), ["Tax base (DPP)", t.dpp], ["PPN 11%", t.ppn]]} total={t.total} />
			{quotation.notes && <p className="mt-6 rounded bg-ink-50 p-3 text-ink-800">{quotation.notes}</p>}
			<ul className="mt-6 list-disc space-y-1 pl-5 text-ink-700">
				<li>Prices in rupiah, per the {customer?.group} price list, PPN 11% shown separately</li>
				<li>Stock is reserved only when the order is confirmed</li>
				<li>Delivery from {WAREHOUSES.find((w) => w.id === customer?.warehouseId)?.name} within two working days of order</li>
			</ul>
			<Signatures labels={[`Prepared by ${sp?.name ?? ""}`, "Accepted by customer"]} />
		</PrintSheet>
	);
}

export function DeliveryPrint() {
	const { id = "" } = useParams();
	const store = useStore();
	const delivery = store.deliveryById.get(id);
	if (!delivery) return <Missing what="Delivery order" back="/deliveries" />;
	const customer = store.customerById.get(delivery.customerId);
	const order = store.orderById.get(delivery.orderId);
	const warehouse = WAREHOUSES.find((w) => w.id === delivery.warehouseId);
	return (
		<PrintSheet title={delivery.number} docType="Surat jalan" backTo={`/deliveries/${delivery.id}`}>
			<p className="mt-2 text-ink-600">Delivery order</p>
			<div className="mt-5 grid gap-6 sm:grid-cols-[1fr_1fr_1.25fr]">
				<SheetParty label="Ship from">
					<p className="font-semibold">{warehouse?.name}</p>
					<p className="text-ink-700">{warehouse?.address}</p>
				</SheetParty>
				<SheetParty label="Ship to">
					<p className="font-semibold">{customer?.name}</p>
					<p className="text-ink-700">{customer?.address}</p>
					<p className="text-ink-700">{customer?.phone}</p>
				</SheetParty>
				<dl className="num grid grid-cols-[auto_minmax(0,1fr)] content-start gap-x-4 gap-y-1">
					<dt className="text-ink-600">Date</dt>
					<dd>{fmtDate(delivery.shippedAt ?? delivery.date)}</dd>
					<dt className="text-ink-600">Order</dt>
					<dd>{delivery.orderId}</dd>
					<dt className="text-ink-600">Customer PO</dt>
					<dd>{order?.poNumber || "None"}</dd>
					<dt className="text-ink-600">Driver</dt>
					<dd>{delivery.driver ?? "To be assigned"}</dd>
					<dt className="text-ink-600">Vehicle</dt>
					<dd>{delivery.vehicle?.split(",")[0] ?? "To be assigned"}</dd>
				</dl>
			</div>
			<div className="mt-6 overflow-x-auto">
				<table className="num w-full min-w-[560px] border-collapse text-left">
					<thead>
						<tr>
							<th className={sheetTh}>No</th>
							<th className={sheetTh}>Item</th>
							<th className={`${sheetTh} text-right`}>Qty</th>
							<th className={`${sheetTh} text-right`}>Pieces</th>
							<th className={sheetTh}>Lot / expiry</th>
							<th className={`${sheetTh} text-center`}>Checked</th>
						</tr>
					</thead>
					<tbody>
						{delivery.lines.map((line, index) => {
							const product = store.productById.get(line.productId);
							return (
								<tr key={line.lineId}>
									<td className={sheetTd}>{index + 1}</td>
									<td className={sheetTd}>
										{product?.name}
										<span className="block text-[11px] text-ink-600">{line.productId}</span>
									</td>
									<td className={`${sheetTd} text-right`}>
										{num(line.qty)} {line.uom}
									</td>
									<td className={`${sheetTd} text-right`}>{num(line.qty * uomFactor(product, line.uom))}</td>
									<td className={sheetTd}>
										{line.lots.map((lot) => (
											<span key={lot.lot} className="block">
												{lot.lot} / {fmtDate(lot.expiry)}
											</span>
										))}
									</td>
									<td className={`${sheetTd} text-center`}>
										<span className="inline-block size-4 rounded-sm border border-ink-400" aria-hidden />
									</td>
								</tr>
							);
						})}
					</tbody>
				</table>
			</div>
			<p className="num mt-4 text-ink-800">
				Packages: <strong>{num(delivery.packages)}</strong> · Gross weight: <strong>{dec(delivery.weightKg)} kg</strong>
			</p>
			<p className="mt-2 text-ink-700">Please check the goods on arrival. Shortages or damage must be written on this note and signed by the driver.</p>
			{delivery.pod && (
				<p className="mt-3 rounded bg-ok-50 p-3 text-ok-800">
					Received by {delivery.pod.receivedBy} on {fmtStamp(delivery.pod.at)}
					{delivery.pod.note ? `. ${delivery.pod.note}` : ""}
				</p>
			)}
			<Signatures labels={["Warehouse", "Driver", "Received by"]} />
		</PrintSheet>
	);
}

export function PickListPrint() {
	const { id = "" } = useParams();
	const store = useStore();
	const delivery = store.deliveryById.get(id);
	if (!delivery) return <Missing what="Pick list" back="/deliveries" />;
	const customer = store.customerById.get(delivery.customerId);
	const rows = delivery.lines
		.flatMap((line) => {
			const product = store.productById.get(line.productId);
			const lots = line.lots.length ? line.lots : [{ lot: "FEFO at dispatch", expiry: "", qty: line.qty * uomFactor(product, line.uom) }];
			return lots.map((lot) => ({ line, product, lot, bin: binFor(line.productId) }));
		})
		.sort((a, b) => a.bin.localeCompare(b.bin));
	return (
		<PrintSheet title={delivery.number} docType="Pick list" backTo={`/deliveries/${delivery.id}`}>
			<div className="mt-5 grid gap-6 sm:grid-cols-2">
				<SheetParty label="For">
					<p className="font-semibold">{customer?.name}</p>
					<p className="text-ink-700">Order {delivery.orderId}</p>
				</SheetParty>
				<dl className="num grid grid-cols-[auto_auto] content-start gap-x-4 gap-y-1 sm:justify-self-end">
					<dt className="text-ink-600">Warehouse</dt>
					<dd>{WAREHOUSES.find((w) => w.id === delivery.warehouseId)?.name}</dd>
					<dt className="text-ink-600">Released</dt>
					<dd>{fmtStamp(delivery.pickedAt)}</dd>
					<dt className="text-ink-600">Route</dt>
					<dd>Sorted by bin</dd>
				</dl>
			</div>
			<div className="mt-6 overflow-x-auto">
				<table className="num w-full min-w-[560px] border-collapse text-left">
					<thead>
						<tr>
							<th className={sheetTh}>Bin</th>
							<th className={sheetTh}>Item</th>
							<th className={sheetTh}>Lot</th>
							<th className={sheetTh}>Expiry</th>
							<th className={`${sheetTh} text-right`}>Pick</th>
							<th className={`${sheetTh} text-center`}>Done</th>
						</tr>
					</thead>
					<tbody>
						{rows.map((row) => (
							<tr key={`${row.line.lineId}-${row.lot.lot}`}>
								<td className={`${sheetTd} font-semibold`}>{row.bin}</td>
								<td className={sheetTd}>
									{row.product?.name}
									<span className="block text-[11px] text-ink-600">{row.line.productId}</span>
								</td>
								<td className={sheetTd}>{row.lot.lot}</td>
								<td className={sheetTd}>{row.lot.expiry ? fmtDate(row.lot.expiry) : ""}</td>
								<td className={`${sheetTd} text-right`}>{casesAndPieces(row.lot.qty, row.product?.caseQty ?? 1)}</td>
								<td className={`${sheetTd} text-center`}>
									<span className="inline-block size-4 rounded-sm border border-ink-400" aria-hidden />
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
			<Signatures labels={["Picked by", "Checked by"]} />
		</PrintSheet>
	);
}

export function InvoicePrint() {
	const { id = "" } = useParams();
	const store = useStore();
	const invoice = store.invoiceById.get(id);
	if (!invoice) return <Missing what="Invoice" back="/invoices" />;
	const customer = store.customerById.get(invoice.customerId);
	const order = store.orderById.get(invoice.orderId);
	const open = outstanding(invoice);
	return (
		<PrintSheet title={invoice.number} docType="Invoice" backTo={`/invoices/${invoice.id}`} watermark={open <= 0 ? "Paid" : undefined}>
			<div className="mt-6 grid gap-6 sm:grid-cols-2">
				<SheetParty label="Bill to">
					<p className="font-semibold">{customer?.name}</p>
					<p className="text-ink-700">{customer?.address}</p>
					<p className="text-ink-700">NPWP {customer?.npwp || "not registered"}</p>
				</SheetParty>
				<dl className="num grid grid-cols-[auto_auto] content-start gap-x-4 gap-y-1 sm:justify-self-end">
					<dt className="text-ink-600">Invoice date</dt>
					<dd>{fmtDate(invoice.date)}</dd>
					<dt className="text-ink-600">Due date</dt>
					<dd className="font-semibold">{fmtDate(invoice.dueDate)}</dd>
					<dt className="text-ink-600">Terms</dt>
					<dd>{TERMS_LABEL[invoice.terms]}</dd>
					<dt className="text-ink-600">Tax invoice</dt>
					<dd>{invoice.taxNumber}</dd>
					<dt className="text-ink-600">Order / PO</dt>
					<dd>
						{invoice.orderId}
						{order?.poNumber ? ` / ${order.poNumber}` : ""}
					</dd>
					<dt className="text-ink-600">Delivery</dt>
					<dd>{invoice.deliveryIds.join(", ")}</dd>
				</dl>
			</div>
			<div className="mt-6 overflow-x-auto">
				<table className="num w-full min-w-[560px] border-collapse text-left">
					<thead>
						<tr>
							<th className={sheetTh}>No</th>
							<th className={sheetTh}>Item</th>
							<th className={`${sheetTh} text-right`}>Qty</th>
							<th className={`${sheetTh} text-right`}>Unit price</th>
							<th className={`${sheetTh} text-right`}>Disc.</th>
							<th className={`${sheetTh} text-right`}>Amount</th>
						</tr>
					</thead>
					<tbody>
						{invoice.lines.map((line, index) => (
							<tr key={line.lineId}>
								<td className={sheetTd}>{index + 1}</td>
								<td className={sheetTd}>
									{store.productById.get(line.productId)?.name}
									<span className="block text-[11px] text-ink-600">{line.productId}</span>
								</td>
								<td className={`${sheetTd} text-right`}>
									{num(line.qty)} {line.uom}
								</td>
								<td className={`${sheetTd} text-right`}>{rp(line.unitPrice)}</td>
								<td className={`${sheetTd} text-right`}>{line.discountPct ? `${line.discountPct}%` : ""}</td>
								<td className={`${sheetTd} text-right`}>{rp(lineNet(line))}</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
			<SheetTotals
				rows={[
					["Subtotal", invoice.subtotal],
					...(invoice.headerDiscount ? ([[`Discount ${invoice.headerDiscountPct}%`, -invoice.headerDiscount]] as [string, number][]) : []),
					["Tax base (DPP)", invoice.dpp],
					["PPN 11%", invoice.ppn],
				]}
				total={invoice.total}
				after={[
					...(invoice.paid ? ([["Paid", -invoice.paid]] as [string, number][]) : []),
					...(invoice.credited ? ([["Credit notes", -invoice.credited]] as [string, number][]) : []),
					...(invoice.paid || invoice.credited ? ([["Balance due", open]] as [string, number][]) : []),
				]}
			/>
			<p className="mt-4 italic text-ink-700">Amount in words: {rupiahInWords(invoice.total)}</p>
			<div className="mt-6 rounded border border-ink-200 p-4">
				<p className="font-semibold">Payment</p>
				<p className="text-ink-700">Transfer to {store.settings.company.bank}, quoting {invoice.number}. Virtual account payments are matched automatically.</p>
				<p className="mt-1 text-[11px] text-ink-600">Tax invoice numbers in the TX-DEMO series are a clearly fictional sample format, not issued by DJP.</p>
			</div>
			<Signatures labels={["Finance, PT Sinar Niaga Distribusi"]} />
		</PrintSheet>
	);
}

function SheetTotals({ rows, total, after = [] }: { rows: [string, number][]; total: number; after?: [string, number][] }) {
	return (
		<dl className="num ml-auto mt-4 w-full max-w-xs space-y-1">
			{rows.map(([label, value]) => (
				<div key={label} className="flex justify-between">
					<dt className="text-ink-600">{label}</dt>
					<dd>{value < 0 ? `-${rp(-value)}` : rp(value)}</dd>
				</div>
			))}
			<div className="flex justify-between border-t-2 border-ink-900 pt-1.5 text-base font-semibold">
				<dt>Total</dt>
				<dd>{rp(total)}</dd>
			</div>
			{after.map(([label, value]) => (
				<div key={label} className="flex justify-between">
					<dt className="text-ink-600">{label}</dt>
					<dd className={label === "Balance due" ? "font-semibold" : ""}>{value < 0 ? `-${rp(-value)}` : rp(value)}</dd>
				</div>
			))}
		</dl>
	);
}

function Signatures({ labels }: { labels: string[] }) {
	return (
		<div className="mt-10 grid grid-cols-2 gap-6 sm:grid-cols-3">
			{labels.map((label) => (
				<div key={label} className="text-center">
					<div className="h-16 border-b border-ink-400" />
					<p className="mt-1 text-[11px] text-ink-600">{label}</p>
					<p className="text-[11px] text-ink-600">Name and date</p>
				</div>
			))}
		</div>
	);
}
