import clsx from "clsx";
import { useParams } from "react-router";
import { SALESPEOPLE } from "../../db/catalog";
import { PrintSheet, SheetParty, sheetTd, sheetTh } from "../../components/PrintSheet";
import { fmtDate, TODAY } from "../../lib/dates";
import { AGING_BUCKETS, TERMS_LABEL } from "../../lib/domain";
import { rp } from "../../lib/format";
import { aging } from "../../lib/metrics";
import { useSession } from "../../state/session";
import { type Store, useStore } from "../../state/store";

/** Statements open on the first day of the demo ledger unless a shorter period is chosen. */
export const STATEMENT_START = "2026-08-01";

export interface StatementRow {
	key: string;
	date: string;
	kind: "invoice" | "payment" | "credit";
	number: string;
	href: string;
	description: string;
	debit: number;
	credit: number;
	balance: number;
}

export interface Statement {
	from: string;
	to: string;
	opening: number;
	rows: StatementRow[];
	debits: number;
	credits: number;
	closing: number;
}

const KIND_ORDER: Record<StatementRow["kind"], number> = { invoice: 0, credit: 1, payment: 2 };

/**
 * Chronological account of one customer: invoices are debits at their total, payments are credits for what was
 * allocated to this customer's invoices plus anything left unallocated, and credit notes are credits at their amount.
 */
export function buildStatement(store: Store, customerId: string, from: string, to = TODAY): Statement {
	const entries: Omit<StatementRow, "balance">[] = [];
	for (const invoice of store.invoicesByCustomer.get(customerId) ?? []) {
		entries.push({
			key: `inv-${invoice.id}`,
			date: invoice.date,
			kind: "invoice",
			number: invoice.number,
			href: `/invoices/${invoice.id}`,
			description: `Invoice, ${TERMS_LABEL[invoice.terms]}, due ${fmtDate(invoice.dueDate)}`,
			debit: invoice.total,
			credit: 0,
		});
	}
	for (const payment of store.payments) {
		if (payment.customerId !== customerId) continue;
		const allocated = payment.allocations.reduce((sum, a) => (store.invoiceById.get(a.invoiceId)?.customerId === customerId ? sum + a.amount : sum), 0);
		const amount = allocated + payment.unallocated;
		if (amount <= 0) continue;
		entries.push({
			key: `pay-${payment.id}`,
			date: payment.date,
			kind: "payment",
			number: payment.number,
			href: `/payments/${payment.id}`,
			description: `Payment by ${payment.method.toLowerCase()}, ${payment.bank}${payment.reference ? `, ref ${payment.reference}` : ""}`,
			debit: 0,
			credit: amount,
		});
	}
	for (const doc of store.returns) {
		if (doc.customerId !== customerId || !doc.creditNote) continue;
		const invoice = store.invoiceById.get(doc.creditNote.invoiceId);
		entries.push({
			key: `cn-${doc.id}`,
			date: doc.creditNote.date,
			kind: "credit",
			number: doc.creditNote.number,
			href: `/returns/${doc.id}`,
			description: `Credit note for return ${doc.number}${invoice ? ` on ${invoice.number}` : ""}`,
			debit: 0,
			credit: doc.creditNote.amount,
		});
	}
	entries.sort((a, b) => a.date.localeCompare(b.date) || KIND_ORDER[a.kind] - KIND_ORDER[b.kind] || a.number.localeCompare(b.number));

	const opening = entries.reduce((sum, entry) => (entry.date < from ? sum + entry.debit - entry.credit : sum), 0);
	let balance = opening;
	let debits = 0;
	let credits = 0;
	const rows: StatementRow[] = [];
	for (const entry of entries) {
		if (entry.date < from || entry.date > to) continue;
		balance += entry.debit - entry.credit;
		debits += entry.debit;
		credits += entry.credit;
		rows.push({ ...entry, balance });
	}
	return { from, to, opening, rows, debits, credits, closing: opening + debits - credits };
}

/** "Rp 1.250.000" for debit balances, "Rp 1.250.000 CR" when the customer has paid ahead. */
export function balanceLabel(value: number): string {
	return value < 0 ? `${rp(-value)} CR` : rp(value);
}

export function StatementPrint() {
	const { id = "" } = useParams();
	const store = useStore();
	const { isMine } = useSession();
	const customer = store.customerById.get(id);

	if (!customer || !isMine(customer)) {
		return (
			<PrintSheet docType="Statement of account" title={id} backTo="/customers">
				<p className="mt-8 text-base text-ink-700">This customer is not available. It may belong to another salesperson, or the demo data was reset.</p>
			</PrintSheet>
		);
	}

	const statement = buildStatement(store, customer.id, STATEMENT_START);
	const buckets = aging(store.invoicesByCustomer.get(customer.id) ?? []);
	const salesperson = SALESPEOPLE.find((s) => s.id === customer.salespersonId);
	const right = "text-right";

	return (
		<PrintSheet docType="Statement of account" title={customer.code} backTo={`/customers/${customer.id}?tab=statement`}>
			<div className="mt-6 grid gap-5 sm:grid-cols-2">
				<SheetParty label="Bill to">
					<p className="font-semibold">{customer.name}</p>
					<p>{customer.address}</p>
					<p>{customer.city}</p>
					<p className="num">NPWP {customer.npwp}</p>
					<p className="num">{customer.phone}</p>
				</SheetParty>
				<SheetParty label="Statement">
					<dl className="num grid grid-cols-[auto_1fr] gap-x-4 gap-y-0.5">
						<dt className="text-ink-600">Period</dt>
						<dd>
							{fmtDate(statement.from)} to {fmtDate(statement.to)}
						</dd>
						<dt className="text-ink-600">Issued</dt>
						<dd>{fmtDate(TODAY)}</dd>
						<dt className="text-ink-600">Account</dt>
						<dd>{customer.code}</dd>
						<dt className="text-ink-600">Terms</dt>
						<dd>{TERMS_LABEL[customer.terms]}</dd>
						<dt className="text-ink-600">Salesperson</dt>
						<dd>{salesperson?.name ?? customer.salespersonId}</dd>
					</dl>
				</SheetParty>
			</div>

			<div className="mt-6 overflow-x-auto">
				<table className="num w-full min-w-[560px] border-collapse">
					<thead>
						<tr>
							<th scope="col" className={sheetTh}>Date</th>
							<th scope="col" className={sheetTh}>Document</th>
							<th scope="col" className={sheetTh}>Description</th>
							<th scope="col" className={clsx(sheetTh, right)}>Debit</th>
							<th scope="col" className={clsx(sheetTh, right)}>Credit</th>
							<th scope="col" className={clsx(sheetTh, right)}>Balance</th>
						</tr>
					</thead>
					<tbody>
						<tr>
							<td className={sheetTd}>{fmtDate(statement.from)}</td>
							<td className={sheetTd} />
							<td className={clsx(sheetTd, "font-medium")}>Opening balance</td>
							<td className={sheetTd} />
							<td className={sheetTd} />
							<td className={clsx(sheetTd, right, "font-medium")}>{balanceLabel(statement.opening)}</td>
						</tr>
						{statement.rows.map((row) => (
							<tr key={row.key}>
								<td className={clsx(sheetTd, "whitespace-nowrap")}>{fmtDate(row.date)}</td>
								<td className={clsx(sheetTd, "whitespace-nowrap")}>{row.number}</td>
								<td className={sheetTd}>{row.description}</td>
								<td className={clsx(sheetTd, right, "whitespace-nowrap")}>{row.debit ? rp(row.debit) : ""}</td>
								<td className={clsx(sheetTd, right, "whitespace-nowrap")}>{row.credit ? rp(row.credit) : ""}</td>
								<td className={clsx(sheetTd, right, "whitespace-nowrap")}>{balanceLabel(row.balance)}</td>
							</tr>
						))}
					</tbody>
					<tfoot>
						<tr className="font-semibold">
							<td className="pt-3" colSpan={3}>
								Closing balance at {fmtDate(statement.to)}
							</td>
							<td className="whitespace-nowrap pt-3 text-right">{rp(statement.debits)}</td>
							<td className="whitespace-nowrap pt-3 text-right">{rp(statement.credits)}</td>
							<td className="whitespace-nowrap pt-3 text-right text-base">{balanceLabel(statement.closing)}</td>
						</tr>
					</tfoot>
				</table>
			</div>

			<div className="mt-8">
				<p className="text-[11px] font-semibold uppercase tracking-wide text-ink-600">Aging of open invoices at {fmtDate(TODAY)}</p>
				<div className="mt-2 overflow-x-auto">
					<table className="num w-full min-w-[560px] border-collapse">
						<thead>
							<tr>
								{AGING_BUCKETS.map((bucket) => (
									<th key={bucket.key} scope="col" className={clsx(sheetTh, right)}>
										{bucket.short}
									</th>
								))}
								<th scope="col" className={clsx(sheetTh, right)}>Total due</th>
							</tr>
						</thead>
						<tbody>
							<tr>
								{AGING_BUCKETS.map((bucket) => (
									<td key={bucket.key} className={clsx(sheetTd, right, "whitespace-nowrap", bucket.key !== "current" && buckets[bucket.key] > 0 && "font-semibold text-bad-700")}>
										{rp(buckets[bucket.key])}
									</td>
								))}
								<td className={clsx(sheetTd, right, "whitespace-nowrap font-semibold")}>{rp(buckets.total)}</td>
							</tr>
						</tbody>
					</table>
				</div>
			</div>

			<p className="mt-8 text-ink-700">
				Please settle overdue amounts by bank transfer to {store.settings.company.bank}, quoting account {customer.code} and the invoice numbers. If your records differ from this statement, contact {store.settings.company.email} within 14 days.
			</p>
		</PrintSheet>
	);
}
