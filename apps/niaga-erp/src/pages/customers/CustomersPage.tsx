import clsx from "clsx";
import { Banknote, ClipboardList, FileText, Gauge, Mail, Phone, Plus, Printer, ReceiptText, ShoppingCart, Store as StoreIcon, UserPlus, Users } from "lucide-react";
import { type FormEvent, useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import { type DetailAction, DetailHeader, Section } from "../../components/Detail";
import { type Column, ListScreen, type StatusFilter } from "../../components/ListScreen";
import { addContact, setCreditLimit } from "../../db/actions";
import { SALESPEOPLE, TERRITORIES, WAREHOUSES } from "../../db/catalog";
import type { Customer, CustomerGroup } from "../../db/types";
import { outstanding, totals } from "../../lib/calc";
import { addDays, fmtDate, TODAY } from "../../lib/dates";
import { AGING_BUCKETS, daysOverdue, TERMS_LABEL } from "../../lib/domain";
import { num, pct, plural, rp, rpShort } from "../../lib/format";
import { aging } from "../../lib/metrics";
import { INVOICE_STATUS, invoiceState, ORDER_STATUS } from "../../lib/status";
import { useGuard } from "../../state/guard";
import { useSession } from "../../state/session";
import { type CustomerCredit, useStore } from "../../state/store";
import { Button, ButtonLink } from "../../ui/Button";
import { Chip, StatusChip } from "../../ui/Chip";
import { Dialog } from "../../ui/Dialog";
import { Field, Input, MoneyInput } from "../../ui/Field";
import { Avatar, Card, Empty, KeyValues, Meter, Segmented, td, th } from "../../ui/kit";
import { useToast } from "../../ui/Toast";
import { balanceLabel, buildStatement, STATEMENT_START } from "./StatementPrint";

const GROUP_LABEL: Record<CustomerGroup, string> = { retail: "Retail prices", wholesale: "Wholesale prices", horeca: "Horeca prices" };
const EMPTY_CREDIT: CustomerCredit = { receivables: 0, overdue: 0, openOrders: 0, exposure: 0, limit: 0, usage: 0, available: 0, onAccount: 0 };

function salespersonName(id: string): string {
	return SALESPEOPLE.find((s) => s.id === id)?.name ?? id;
}

export function CustomersPage() {
	const { id } = useParams();
	const store = useStore();
	const { visible } = useSession();
	const customers = useMemo(() => [...visible(store.customers)].sort((a, b) => a.name.localeCompare(b.name)), [store.customers, visible]);
	const creditOf = (c: Customer) => store.credit.get(c.id) ?? EMPTY_CREDIT;
	const customer = id ? customers.find((c) => c.id === id) : undefined;

	const filters = useMemo<StatusFilter<Customer>[]>(() => {
		const credit = (c: Customer) => store.credit.get(c.id) ?? EMPTY_CREDIT;
		return [
			{ key: "all", label: "All", test: () => true },
			{ key: "limit", label: "Over 85% of limit", test: (c) => c.terms !== "COD" && credit(c).usage > 0.85 },
			{ key: "overdue", label: "Overdue", test: (c) => credit(c).overdue > 0 },
			{ key: "cod", label: "COD", test: (c) => c.terms === "COD" },
		];
	}, [store.credit]);

	const summary = useMemo(() => {
		let receivables = 0;
		let overdue = 0;
		let tight = 0;
		for (const c of customers) {
			const credit = store.credit.get(c.id) ?? EMPTY_CREDIT;
			receivables += credit.receivables;
			overdue += credit.overdue;
			if (c.terms !== "COD" && credit.usage > 0.85) tight += 1;
		}
		return { receivables, overdue, tight };
	}, [customers, store.credit]);

	const columns: Column<Customer>[] = [
		{
			key: "customer",
			header: "Customer",
			cell: (c) => (
				<span className="block max-w-[260px]">
					<span className="block truncate">{c.name}</span>
					<span className="num block text-xs font-normal text-ink-600">{c.code}</span>
				</span>
			),
		},
		{ key: "segment", header: "Segment", hideBelow: "xl", cell: (c) => c.segment },
		{ key: "city", header: "City", hideBelow: "lg", cell: (c) => c.city },
		{ key: "sales", header: "Salesperson", hideBelow: "xl", cell: (c) => salespersonName(c.salespersonId) },
		{ key: "terms", header: "Terms", cell: (c) => (c.terms === "COD" ? <Chip tone="neutral">COD</Chip> : TERMS_LABEL[c.terms]) },
		{ key: "limit", header: "Credit limit", align: "right", hideBelow: "lg", cell: (c) => (c.terms === "COD" ? <span className="text-ink-500">No credit</span> : rp(c.creditLimit)) },
		{
			key: "exposure",
			header: "Exposure",
			cell: (c) => <ExposureCell customer={c} credit={creditOf(c)} />,
		},
		{
			key: "overdue",
			header: "Overdue",
			align: "right",
			cell: (c) => {
				const overdue = creditOf(c).overdue;
				return overdue > 0 ? <span className="font-semibold text-bad-700">{rp(overdue)}</span> : <span className="text-ink-500">Rp 0</span>;
			},
		},
	];

	return (
		<ListScreen
			title="Customers"
			description="Every B2B account with its terms, credit exposure and overdue balance, refreshed after each order, invoice and payment."
			items={customers}
			getId={(c) => c.id}
			hrefFor={(c) => `/customers/${c.id}`}
			basePath="/customers"
			filters={filters}
			searchText={(c) => `${c.name} ${c.code} ${c.city} ${c.segment} ${salespersonName(c.salespersonId)}`}
			searchLabel="Search name, code or city"
			emptyIcon={<Users className="size-5" aria-hidden />}
			selectedId={id}
			detail={id ? customer ? <CustomerDetail customer={customer} /> : <Missing id={id} /> : undefined}
			summary={
				<div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
					<Kpi label="Customers" value={num(customers.length)} hint={`${plural(customers.filter((c) => c.terms === "COD").length, "account")} on cash on delivery`} />
					<Kpi label="Receivables" value={rpShort(summary.receivables)} hint="Open invoice balances incl. PPN" />
					<Kpi label="Overdue" value={rpShort(summary.overdue)} hint="Past the due date" tone={summary.overdue > 0 ? "bad" : undefined} />
					<Kpi label="Over 85% of limit" value={num(summary.tight)} hint="Next order may go on credit hold" tone={summary.tight > 0 ? "hold" : undefined} />
				</div>
			}
			columns={columns}
			card={(c) => {
				const credit = creditOf(c);
				return (
					<div>
						<div className="flex items-start justify-between gap-2">
							<span className="min-w-0 font-semibold text-ink-900">{c.name}</span>
							{credit.overdue > 0 ? <Chip tone="bad">Overdue</Chip> : c.terms === "COD" ? <Chip tone="neutral">COD</Chip> : null}
						</div>
						<p className="num mt-0.5 text-sm text-ink-600">
							{c.code} · {c.segment} · {c.city}
						</p>
						{c.terms === "COD" ? (
							<p className="mt-1.5 text-sm text-ink-600">Cash on delivery, no credit line</p>
						) : (
							<div className="mt-2">
								<Meter value={credit.usage} tone="auto" size="sm" label={`Credit usage of ${c.name}`} />
								<p className="num mt-1 flex justify-between text-sm">
									<span className="text-ink-600">
										{rpShort(credit.exposure)} of {rpShort(credit.limit)}
									</span>
									{credit.overdue > 0 ? <span className="font-semibold text-bad-700">{rpShort(credit.overdue)} overdue</span> : <span className="text-ink-700">{pct(credit.usage, 0)}</span>}
								</p>
							</div>
						)}
					</div>
				);
			}}
		/>
	);
}

function Kpi({ label, value, hint, tone }: { label: string; value: string; hint: string; tone?: "bad" | "hold" }) {
	return (
		<Card as="div" className="p-4">
			<p className="text-sm text-ink-600">{label}</p>
			<p className={clsx("num mt-1 text-metric font-semibold", tone === "bad" ? "text-bad-700" : tone === "hold" ? "text-hold-700" : "text-ink-900")}>{value}</p>
			<p className="mt-1 text-sm text-ink-600">{hint}</p>
		</Card>
	);
}

function ExposureCell({ customer, credit }: { customer: Customer; credit: CustomerCredit }) {
	if (customer.terms === "COD") return <span className="text-ink-500">Cash on delivery</span>;
	return (
		<div className="w-44">
			<div className="flex items-baseline justify-between gap-2">
				<span>{rpShort(credit.exposure)}</span>
				<span className={clsx("text-xs font-semibold", credit.usage > 1 ? "text-bad-700" : credit.usage >= 0.85 ? "text-hold-700" : "text-ink-600")}>{pct(credit.usage, 0)}</span>
			</div>
			<Meter value={credit.usage} tone="auto" size="sm" className="mt-1" label={`Credit usage of ${customer.name}`} />
		</div>
	);
}

function Missing({ id }: { id: string }) {
	return (
		<Card>
			<Empty icon={<Users className="size-5" aria-hidden />} title={`Customer ${id} is not available`} body="It may belong to another salesperson, or the demo data was reset." action={<ButtonLink to="/customers">Back to customers</ButtonLink>} />
		</Card>
	);
}

type Tab = "overview" | "statement" | "contacts";
const TABS: { key: Tab; label: string }[] = [
	{ key: "overview", label: "Overview" },
	{ key: "statement", label: "Statement" },
	{ key: "contacts", label: "Contacts" },
];

function CustomerDetail({ customer }: { customer: Customer }) {
	const store = useStore();
	const { guard } = useGuard();
	const navigate = useNavigate();
	const [params, setParams] = useSearchParams();
	const [dialog, setDialog] = useState<null | "limit" | "contact">(null);
	const raw = params.get("tab");
	const tab: Tab = raw === "statement" || raw === "contacts" ? raw : "overview";
	const credit = store.credit.get(customer.id) ?? EMPTY_CREDIT;
	const openLimit = () => guard("creditLimit", () => setDialog("limit"));
	const openContact = () => guard("order", () => setDialog("contact"));

	const setTab = (next: Tab) => {
		const query = new URLSearchParams(params);
		if (next === "overview") query.delete("tab");
		else query.set("tab", next);
		setParams(query, { replace: true });
	};

	const actions: DetailAction[] = [
		{ key: "quote", label: "New quotation", icon: <FileText className="size-4" aria-hidden />, onClick: () => guard("quote", () => navigate(`/quotations/new?customer=${customer.id}`)) },
		{ key: "order", label: "New order", primary: true, icon: <ShoppingCart className="size-4" aria-hidden />, onClick: () => guard("order", () => navigate(`/orders/new?customer=${customer.id}`)) },
		{ key: "payment", label: "Record payment", icon: <Banknote className="size-4" aria-hidden />, onClick: () => guard("payment", () => navigate(`/payments/new?customer=${customer.id}`)) },
		{ key: "limit", label: "Change credit limit", icon: <Gauge className="size-4" aria-hidden />, onClick: openLimit },
	];

	return (
		<div className="space-y-5">
			<DetailHeader
				backTo="/customers"
				backLabel="All customers"
				kind={`Customer ${customer.code}`}
				number={customer.name}
				status={
					<span className="inline-flex flex-wrap items-center gap-1.5">
						<Chip tone="info">{customer.segment}</Chip>
						<Chip tone="neutral" dot={false}>
							{GROUP_LABEL[customer.group]}
						</Chip>
						{credit.overdue > 0 && <Chip tone="bad">{rpShort(credit.overdue)} overdue</Chip>}
					</span>
				}
				meta={
					<span>
						{customer.city} · {TERRITORIES.find((t) => t.id === customer.territoryId)?.name ?? customer.territoryId} · Salesperson {salespersonName(customer.salespersonId)}
					</span>
				}
				actions={actions}
			/>

			<div role="tablist" aria-label="Customer views" className="scroll-thin -mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
				<div className="flex min-w-max gap-1 border-b border-ink-200">
					{TABS.map((item) => (
						<button
							key={item.key}
							type="button"
							role="tab"
							id={`customer-tab-${item.key}`}
							aria-selected={tab === item.key}
							aria-controls="customer-tabpanel"
							onClick={() => setTab(item.key)}
							className={clsx(
								"-mb-px inline-flex h-11 items-center gap-2 border-b-2 px-3 font-medium transition-colors duration-150 md:h-10",
								tab === item.key ? "border-primary-700 text-primary-800" : "border-transparent text-ink-600 hover:border-ink-300 hover:text-ink-900",
							)}
						>
							{item.label}
							{item.key === "contacts" && <span className="num rounded-full bg-ink-100 px-1.5 text-xs text-ink-700">{customer.contacts.length}</span>}
						</button>
					))}
				</div>
			</div>

			<div role="tabpanel" id="customer-tabpanel" aria-labelledby={`customer-tab-${tab}`}>
				{tab === "overview" && <Overview customer={customer} credit={credit} onChangeLimit={openLimit} />}
				{tab === "statement" && <StatementTab customer={customer} />}
				{tab === "contacts" && <ContactsTab customer={customer} onAdd={openContact} />}
			</div>

			{dialog === "limit" && <CreditLimitDialog customer={customer} credit={credit} onClose={() => setDialog(null)} />}
			{dialog === "contact" && <ContactDialog customer={customer} onClose={() => setDialog(null)} />}
		</div>
	);
}

function Overview({ customer, credit, onChangeLimit }: { customer: Customer; credit: CustomerCredit; onChangeLimit: () => void }) {
	const store = useStore();
	const invoices = store.invoicesByCustomer.get(customer.id) ?? [];
	const open = invoices.filter((i) => outstanding(i) > 0).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
	const buckets = aging(invoices);
	const orders = store.orders.filter((o) => o.customerId === customer.id).slice(0, 8);
	const warehouse = WAREHOUSES.find((w) => w.id === customer.warehouseId);
	const cod = customer.terms === "COD";

	return (
		<div className="space-y-5">
			<div className="grid gap-5 lg:grid-cols-2">
				<Section
					title="Credit"
					action={
						<Button variant="quiet" icon={<Gauge className="size-4" aria-hidden />} onClick={onChangeLimit}>
							Change limit
						</Button>
					}
				>
					{cod ? (
						<div className="rounded-lg bg-ink-50 p-4 ring-1 ring-inset ring-ink-200">
							<p className="font-medium text-ink-900">Cash on delivery, no credit line</p>
							<p className="mt-1 text-ink-600">Orders ship against payment on arrival. Open orders worth {rp(credit.openOrders)} are waiting to be invoiced.</p>
						</div>
					) : (
						<>
							<div className="flex items-baseline justify-between gap-3">
								<p className="num text-metric font-semibold text-ink-900">{pct(credit.usage, 0)}</p>
								<p className="num text-right text-sm text-ink-600">
									{rp(credit.exposure)} of {rp(credit.limit)}
								</p>
							</div>
							<Meter value={credit.usage} tone="auto" className="mt-2" label={`Credit usage of ${customer.name}`} />
							<KeyValues
								className="num mt-5"
								items={[
									{ label: "Credit limit", value: rp(credit.limit) },
									{ label: "Receivables", value: rp(credit.receivables) },
									{ label: "Open orders, not invoiced", value: rp(credit.openOrders) },
									{ label: "Exposure", value: rp(credit.exposure) },
									{
										label: "Available",
										value: <span className={clsx(credit.available < 0 && "text-bad-700")}>{credit.available < 0 ? `${rp(-credit.available)} over` : rp(credit.available)}</span>,
									},
									{ label: "On account", value: credit.onAccount > 0 ? rp(credit.onAccount) : "None" },
								]}
							/>
						</>
					)}
				</Section>

				<Section title="Receivables aging" action={<span className="num text-sm text-ink-600">{plural(buckets.count, "open invoice")}</span>}>
					{buckets.total > 0 ? (
						<>
							<div className="flex h-3 w-full overflow-hidden rounded-full bg-ink-100" role="img" aria-label={`Aging of ${rp(buckets.total)} in open invoices`}>
								{AGING_BUCKETS.map((bucket) => (
									<div key={bucket.key} className="h-full" style={{ width: `${(buckets[bucket.key] / buckets.total) * 100}%`, background: bucket.color }} />
								))}
							</div>
							<ul className="num mt-4 divide-y divide-ink-100">
								{AGING_BUCKETS.map((bucket) => (
									<li key={bucket.key} className="flex items-center gap-3 py-2">
										<span className="size-2.5 shrink-0 rounded-sm" style={{ background: bucket.color }} aria-hidden />
										<span className="flex-1 text-ink-700">{bucket.label}</span>
										<span className={clsx("font-medium", bucket.key !== "current" && buckets[bucket.key] > 0 ? "text-bad-700" : "text-ink-900")}>{rp(buckets[bucket.key])}</span>
									</li>
								))}
								<li className="flex items-center justify-between py-2 font-semibold text-ink-900">
									<span>Total open</span>
									<span>{rp(buckets.total)}</span>
								</li>
							</ul>
						</>
					) : (
						<Empty className="py-6" icon={<ReceiptText className="size-5" aria-hidden />} title="Nothing outstanding" body="Every invoice for this customer is paid or credited." />
					)}
				</Section>
			</div>

			<Section title="Open invoices" padded={false} action={<span className="num text-sm text-ink-600">{rp(credit.receivables)}</span>}>
				{open.length ? (
					<>
						<div className="hidden overflow-x-auto md:block">
							<table className="num w-full border-separate border-spacing-0">
								<thead>
									<tr>
										<th scope="col" className={th}>Invoice</th>
										<th scope="col" className={th}>Date</th>
										<th scope="col" className={th}>Due</th>
										<th scope="col" className={clsx(th, "text-right")}>Days overdue</th>
										<th scope="col" className={clsx(th, "text-right")}>Total</th>
										<th scope="col" className={clsx(th, "text-right")}>Outstanding</th>
									</tr>
								</thead>
								<tbody>
									{open.map((invoice) => {
										const late = daysOverdue(invoice.dueDate);
										return (
											<tr key={invoice.id}>
												<td className={td}>
													<Link to={`/invoices/${invoice.id}`} className="font-medium text-primary-800 hover:underline">
														{invoice.number}
													</Link>
												</td>
												<td className={td}>{fmtDate(invoice.date)}</td>
												<td className={td}>{fmtDate(invoice.dueDate)}</td>
												<td className={clsx(td, "text-right")}>{late > 0 ? <span className="font-semibold text-bad-700">{num(late)}</span> : <span className="text-ink-500">Not due</span>}</td>
												<td className={clsx(td, "text-right")}>{rp(invoice.total)}</td>
												<td className={clsx(td, "text-right font-medium")}>{rp(outstanding(invoice))}</td>
											</tr>
										);
									})}
								</tbody>
							</table>
						</div>
						<ul className="divide-y divide-ink-100 md:hidden">
							{open.map((invoice) => {
								const late = daysOverdue(invoice.dueDate);
								return (
									<li key={invoice.id}>
										<Link to={`/invoices/${invoice.id}`} className="block px-4 py-3 active:bg-ink-100">
											<span className="flex items-center justify-between gap-2">
												<span className="num font-semibold text-primary-800">{invoice.number}</span>
												<StatusChip status={INVOICE_STATUS[invoiceState(invoice)]} />
											</span>
											<span className="num mt-1 flex justify-between text-sm text-ink-600">
												<span>
													Due {fmtDate(invoice.dueDate)}
													{late > 0 && <span className="font-semibold text-bad-700"> · {plural(late, "day")} late</span>}
												</span>
												<span className="font-medium text-ink-900">{rp(outstanding(invoice))}</span>
											</span>
										</Link>
									</li>
								);
							})}
						</ul>
					</>
				) : (
					<Empty className="py-8" icon={<ReceiptText className="size-5" aria-hidden />} title="No open invoices" />
				)}
			</Section>

			<div className="grid gap-5 lg:grid-cols-2">
				<Section title="Recent orders" padded={false}>
					{orders.length ? (
						<ul className="divide-y divide-ink-100">
							{orders.map((order) => (
								<li key={order.id}>
									<Link to={`/orders/${order.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-ink-50 active:bg-ink-100 md:px-5">
										<span className="min-w-0 flex-1">
											<span className="num block font-medium text-primary-800">{order.number}</span>
											<span className="num block text-sm text-ink-600">{fmtDate(order.date)}</span>
										</span>
										<StatusChip status={ORDER_STATUS[order.status]} />
										<span className="num w-28 text-right font-medium text-ink-900">{rp(totals(order.lines, order.headerDiscountPct).total)}</span>
									</Link>
								</li>
							))}
						</ul>
					) : (
						<Empty className="py-8" icon={<ClipboardList className="size-5" aria-hidden />} title="No orders yet" />
					)}
				</Section>

				<Section title="Profile">
					<KeyValues
						items={[
							{ label: "Address", value: `${customer.address}, ${customer.city}` },
							{ label: "Phone", value: <span className="num">{customer.phone}</span> },
							{ label: "Email", value: customer.email },
							{ label: "NPWP", value: <span className="num">{customer.npwp}</span> },
							{ label: "Payment terms", value: TERMS_LABEL[customer.terms] },
							{ label: "Ships from", value: warehouse?.name ?? customer.warehouseId },
							{ label: "Price group", value: GROUP_LABEL[customer.group] },
							{ label: "Customer since", value: fmtDate(customer.since) },
						]}
					/>
					{customer.notes && <p className="mt-4 rounded-lg bg-ink-50 p-3 text-ink-700">{customer.notes}</p>}
				</Section>
			</div>
		</div>
	);
}

type Period = "start" | "30" | "60" | "90";
const PERIODS: { value: Period; label: string }[] = [
	{ value: "start", label: "Since 1 Aug" },
	{ value: "30", label: "30 days" },
	{ value: "60", label: "60 days" },
	{ value: "90", label: "90 days" },
];

function StatementTab({ customer }: { customer: Customer }) {
	const store = useStore();
	const [period, setPeriod] = useState<Period>("start");
	const from = period === "start" ? STATEMENT_START : addDays(TODAY, -Number(period));
	const statement = useMemo(() => buildStatement(store, customer.id, from), [store, customer.id, from]);

	return (
		<Section
			title="Statement of account"
			padded={false}
			action={
				<ButtonLink to={`/customers/${customer.id}/statement`} icon={<Printer className="size-4" aria-hidden />}>
					Print statement
				</ButtonLink>
			}
		>
			<div className="flex flex-col gap-4 border-b border-ink-100 p-4 md:p-5 lg:flex-row lg:items-center lg:justify-between">
				<div className="scroll-thin -mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
					<Segmented label="Statement period" value={period} onChange={setPeriod} options={PERIODS} />
				</div>
				<p className="num text-sm text-ink-600">
					{fmtDate(statement.from)} to {fmtDate(statement.to)}
				</p>
			</div>
			<dl className="num grid grid-cols-2 gap-px bg-ink-100 md:grid-cols-4">
				{[
					{ label: "Opening balance", value: balanceLabel(statement.opening) },
					{ label: "Invoiced", value: rp(statement.debits) },
					{ label: "Paid and credited", value: rp(statement.credits) },
					{ label: "Closing balance", value: balanceLabel(statement.closing), strong: true },
				].map((item) => (
					<div key={item.label} className="bg-white px-4 py-3 md:px-5">
						<dt className="text-sm text-ink-600">{item.label}</dt>
						<dd className={clsx("mt-0.5 font-semibold", item.strong ? "text-primary-800" : "text-ink-900")}>{item.value}</dd>
					</div>
				))}
			</dl>

			<div className="hidden overflow-x-auto border-t border-ink-100 md:block">
				<table className="num w-full border-separate border-spacing-0">
					<thead>
						<tr>
							<th scope="col" className={th}>Date</th>
							<th scope="col" className={th}>Document</th>
							<th scope="col" className={clsx(th, "hidden lg:table-cell")}>Description</th>
							<th scope="col" className={clsx(th, "text-right")}>Debit</th>
							<th scope="col" className={clsx(th, "text-right")}>Credit</th>
							<th scope="col" className={clsx(th, "text-right")}>Balance</th>
						</tr>
					</thead>
					<tbody>
						<tr className="bg-ink-50/60">
							<td className={td}>{fmtDate(statement.from)}</td>
							<td className={clsx(td, "font-medium")}>
								Opening balance
							</td>
							<td className={clsx(td, "hidden lg:table-cell")} />
							<td className={td} />
							<td className={td} />
							<td className={clsx(td, "text-right font-medium")}>{balanceLabel(statement.opening)}</td>
						</tr>
						{statement.rows.map((row) => (
							<tr key={row.key}>
								<td className={td}>{fmtDate(row.date)}</td>
								<td className={td}>
									<Link to={row.href} className="font-medium text-primary-800 hover:underline">
										{row.number}
									</Link>
								</td>
								<td className={clsx(td, "hidden max-w-[320px] truncate text-ink-700 lg:table-cell")}>{row.description}</td>
								<td className={clsx(td, "text-right")}>{row.debit ? rp(row.debit) : ""}</td>
								<td className={clsx(td, "text-right text-ok-700")}>{row.credit ? rp(row.credit) : ""}</td>
								<td className={clsx(td, "text-right font-medium")}>{balanceLabel(row.balance)}</td>
							</tr>
						))}
						<tr className="bg-ink-50/60 font-semibold text-ink-900">
							<td className={td}>{fmtDate(statement.to)}</td>
							<td className={td}>Closing balance</td>
							<td className={clsx(td, "hidden lg:table-cell")} />
							<td className={clsx(td, "text-right")}>{rp(statement.debits)}</td>
							<td className={clsx(td, "text-right")}>{rp(statement.credits)}</td>
							<td className={clsx(td, "text-right")}>{balanceLabel(statement.closing)}</td>
						</tr>
					</tbody>
				</table>
			</div>

			<ul className="divide-y divide-ink-100 border-t border-ink-100 md:hidden">
				{statement.rows.map((row) => (
					<li key={row.key}>
						<Link to={row.href} className="block px-4 py-3 active:bg-ink-100">
							<span className="flex items-center justify-between gap-2">
								<span className="num font-medium text-primary-800">{row.number}</span>
								<span className={clsx("num font-semibold", row.credit ? "text-ok-700" : "text-ink-900")}>{row.credit ? `-${rp(row.credit)}` : rp(row.debit)}</span>
							</span>
							<span className="mt-0.5 block text-sm text-ink-600">{row.description}</span>
							<span className="num mt-0.5 flex justify-between text-sm text-ink-600">
								<span>{fmtDate(row.date)}</span>
								<span>Balance {balanceLabel(row.balance)}</span>
							</span>
						</Link>
					</li>
				))}
			</ul>
			{!statement.rows.length && <Empty className="py-8" icon={<ReceiptText className="size-5" aria-hidden />} title="No transactions in this period" body="Choose a longer period to see earlier invoices and payments." />}
		</Section>
	);
}

function ContactsTab({ customer, onAdd }: { customer: Customer; onAdd: () => void }) {
	return (
		<div className="space-y-4">
			<div className="flex items-center justify-between gap-3">
				<h2 className="font-semibold text-ink-900">Contacts at {customer.name}</h2>
				<Button icon={<UserPlus className="size-4" aria-hidden />} onClick={onAdd}>
					Add contact
				</Button>
			</div>
			{customer.contacts.length ? (
				<ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
					{customer.contacts.map((contact, index) => (
						<li key={`${contact.email}-${index}`}>
							<Card as="article" className="h-full p-4">
								<div className="flex items-start gap-3">
									<Avatar name={contact.name} className="size-10" tone={contact.primary ? "primary" : "neutral"} />
									<div className="min-w-0 flex-1">
										<div className="flex flex-wrap items-center gap-2">
											<h3 className="font-semibold text-ink-900">{contact.name}</h3>
											{contact.primary && <Chip tone="ok">Primary</Chip>}
										</div>
										<p className="text-ink-600">{contact.role}</p>
									</div>
								</div>
								<div className="mt-3 flex flex-col">
									<a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="num inline-flex h-11 items-center gap-2 text-ink-800 hover:text-primary-800 md:h-8">
										<Phone className="size-4 text-ink-500" aria-hidden />
										{contact.phone}
									</a>
									<a href={`mailto:${contact.email}`} className="inline-flex h-11 min-w-0 items-center gap-2 text-ink-800 hover:text-primary-800 md:h-8">
										<Mail className="size-4 shrink-0 text-ink-500" aria-hidden />
										<span className="truncate">{contact.email}</span>
									</a>
								</div>
							</Card>
						</li>
					))}
				</ul>
			) : (
				<Card>
					<Empty icon={<StoreIcon className="size-5" aria-hidden />} title="No contacts yet" body="Add the buyer and the person who approves payments so the team knows who to call." />
				</Card>
			)}
		</div>
	);
}

function CreditLimitDialog({ customer, credit, onClose }: { customer: Customer; credit: CustomerCredit; onClose: () => void }) {
	const toast = useToast();
	const { guard } = useGuard();
	const [limit, setLimit] = useState(customer.creditLimit);
	const [busy, setBusy] = useState(false);
	const usage = limit > 0 ? credit.exposure / limit : 0;
	const below = limit > 0 && credit.exposure > limit;

	const submit = (event: FormEvent) => {
		event.preventDefault();
		guard("creditLimit", async () => {
			setBusy(true);
			const saved = await toast.run(
				() => setCreditLimit(customer.id, limit).then(() => true),
				`Credit limit for ${customer.name} set to ${rp(limit)}`,
				below ? "Exposure is above the new limit, so the next order goes on credit hold." : undefined,
			);
			setBusy(false);
			if (saved) onClose();
		});
	};

	return (
		<Dialog
			open
			onClose={onClose}
			size="sm"
			title="Change credit limit"
			description={`${customer.name}, ${customer.code}`}
			footer={
				<>
					<Button variant="ghost" onClick={onClose}>
						Cancel
					</Button>
					<Button variant="primary" type="submit" form="credit-limit-form" loading={busy} disabled={limit === customer.creditLimit}>
						Save limit
					</Button>
				</>
			}
		>
			<form id="credit-limit-form" onSubmit={submit} className="space-y-4">
				<Field label="New credit limit" hint={customer.terms === "COD" ? "This customer buys cash on delivery; a limit only matters if the terms change." : `Current limit ${rp(customer.creditLimit)}`}>
					{(props) => <MoneyInput {...props} data-autofocus value={limit} onChange={setLimit} />}
				</Field>
				<div className="rounded-lg bg-ink-50 p-3 ring-1 ring-inset ring-ink-200">
					<div className="num flex justify-between text-sm">
						<span className="text-ink-600">Exposure today</span>
						<span className="font-medium text-ink-900">{rp(credit.exposure)}</span>
					</div>
					<Meter value={usage} tone="auto" className="mt-2" label="Usage at the new limit" />
					<p className={clsx("num mt-2 text-sm", below ? "font-medium text-bad-700" : "text-ink-600")}>
						{limit > 0 ? (below ? `${pct(usage, 0)} used: ${rp(credit.exposure - limit)} over the new limit` : `${pct(usage, 0)} used, ${rp(limit - credit.exposure)} available`) : "A zero limit puts every credit order on hold"}
					</p>
				</div>
			</form>
		</Dialog>
	);
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^\+?[0-9][0-9 ]{7,}$/;

function ContactDialog({ customer, onClose }: { customer: Customer; onClose: () => void }) {
	const toast = useToast();
	const { guard } = useGuard();
	const [form, setForm] = useState({ name: "", role: "", phone: "", email: "" });
	const [touched, setTouched] = useState(false);
	const [busy, setBusy] = useState(false);
	const errors = {
		name: form.name.trim().length < 2 ? "Enter the contact's full name" : undefined,
		role: form.role.trim() ? undefined : "Enter a role, such as Purchasing or Store owner",
		phone: PHONE.test(form.phone.trim()) ? undefined : "Enter a phone number with at least 8 digits",
		email: EMAIL.test(form.email.trim()) ? undefined : "Enter a valid email address",
	};
	const valid = !errors.name && !errors.role && !errors.phone && !errors.email;
	const set = (key: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [key]: event.target.value }));
	const show = (message: string | undefined) => (touched ? message : undefined);

	const submit = (event: FormEvent) => {
		event.preventDefault();
		setTouched(true);
		if (!valid) return;
		guard("order", async () => {
			setBusy(true);
			const contact = { name: form.name.trim(), role: form.role.trim(), phone: form.phone.trim(), email: form.email.trim(), primary: customer.contacts.length === 0 };
			const saved = await toast.run(() => addContact(customer.id, contact).then(() => true), `${contact.name} added to ${customer.name}`);
			setBusy(false);
			if (saved) onClose();
		});
	};

	return (
		<Dialog
			open
			onClose={onClose}
			size="sm"
			title="Add contact"
			description={customer.name}
			footer={
				<>
					<Button variant="ghost" onClick={onClose}>
						Cancel
					</Button>
					<Button variant="primary" type="submit" form="contact-form" loading={busy} icon={<Plus className="size-4" aria-hidden />}>
						Add contact
					</Button>
				</>
			}
		>
			<form id="contact-form" onSubmit={submit} noValidate className="grid gap-4">
				<Field label="Name" error={show(errors.name)}>
					{(props) => <Input {...props} data-autofocus autoComplete="off" value={form.name} onChange={set("name")} />}
				</Field>
				<Field label="Role" error={show(errors.role)}>
					{(props) => <Input {...props} autoComplete="off" placeholder="Purchasing" value={form.role} onChange={set("role")} />}
				</Field>
				<Field label="Phone" error={show(errors.phone)}>
					{(props) => <Input {...props} type="tel" inputMode="tel" autoComplete="off" placeholder="+62 21 0..." value={form.phone} onChange={set("phone")} />}
				</Field>
				<Field label="Email" error={show(errors.email)}>
					{(props) => <Input {...props} type="email" autoComplete="off" placeholder="name@company.example" value={form.email} onChange={set("email")} />}
				</Field>
			</form>
		</Dialog>
	);
}
