import clsx from "clsx";
import { ArrowLeft, Check, ListOrdered, Wallet } from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { recordPayment } from "../../db/actions";
import { BANKS } from "../../db/catalog";
import type { Customer, Invoice, Payment } from "../../db/types";
import { outstanding } from "../../lib/calc";
import { DATA_START, diffDays, fmtDate, TODAY } from "../../lib/dates";
import { rp } from "../../lib/format";
import { useGuard } from "../../state/guard";
import { useSession } from "../../state/session";
import { useStore } from "../../state/store";
import { Button } from "../../ui/Button";
import { Field, Input, MoneyInput, Select, Textarea } from "../../ui/Field";
import { Card, Empty, Segmented } from "../../ui/kit";
import { useToast } from "../../ui/Toast";
import { Combobox } from "../../components/Combobox";

export function NewPaymentPage() {
	const [params] = useSearchParams();
	const store = useStore();
	const initial = params.get("customer");
	return <PaymentForm key={initial ?? "new"} initialCustomer={initial && store.customerById.has(initial) ? initial : undefined} initialInvoice={params.get("invoice") ?? undefined} />;
}

function openInvoices(list: readonly Invoice[] | undefined): Invoice[] {
	return (list ?? []).filter((i) => outstanding(i) > 0).sort((a, b) => a.dueDate.localeCompare(b.dueDate) || a.id.localeCompare(b.id));
}

function PaymentForm({ initialCustomer, initialInvoice }: { initialCustomer?: string; initialInvoice?: string }) {
	const store = useStore();
	const { visible, actor } = useSession();
	const { guard } = useGuard();
	const toast = useToast();
	const navigate = useNavigate();
	const customers = useMemo(() => visible(store.customers).sort((a, b) => a.name.localeCompare(b.name)), [store.customers, visible]);
	const [customerId, setCustomerId] = useState(initialCustomer);
	const invoices = useMemo(() => openInvoices(customerId ? store.invoicesByCustomer.get(customerId) : undefined), [customerId, store.invoicesByCustomer]);
	const seedInvoice = initialInvoice ? store.invoiceById.get(initialInvoice) : undefined;
	const [amount, setAmount] = useState(seedInvoice && seedInvoice.customerId === initialCustomer ? outstanding(seedInvoice) : 0);
	const [allocations, setAllocations] = useState<Record<string, number>>(() => (seedInvoice && seedInvoice.customerId === initialCustomer ? { [seedInvoice.id]: outstanding(seedInvoice) } : {}));
	const [method, setMethod] = useState<Payment["method"]>("Bank transfer");
	const [bank, setBank] = useState(BANKS[0] ?? "BCA");
	const [reference, setReference] = useState("");
	const [date, setDate] = useState(TODAY);
	const [note, setNote] = useState("");
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [busy, setBusy] = useState(false);
	const allocated = Object.values(allocations).reduce((s, v) => s + v, 0);
	const onAccount = amount - allocated;

	const chooseCustomer = (customer: Customer) => {
		setCustomerId(customer.id);
		setAllocations({});
		setAmount(0);
		setErrors((e) => ({ ...e, customer: "" }));
	};
	const autoAllocate = (total = amount) => {
		let left = total;
		const next: Record<string, number> = {};
		for (const invoice of invoices) {
			if (left <= 0) break;
			const take = Math.min(left, outstanding(invoice));
			next[invoice.id] = take;
			left -= take;
		}
		setAllocations(next);
	};
	const toggle = (invoice: Invoice) => {
		setAllocations((current) => {
			const next = { ...current };
			if (next[invoice.id]) delete next[invoice.id];
			else next[invoice.id] = outstanding(invoice);
			const sum = Object.values(next).reduce((s, v) => s + v, 0);
			if (sum > amount) setAmount(sum);
			return next;
		});
	};

	const submit = () =>
		guard("payment", async () => {
			const next: Record<string, string> = {};
			if (!customerId) next.customer = "Choose the customer who paid";
			if (amount <= 0) next.amount = "Enter the amount on the bank statement";
			if (!reference.trim()) next.reference = method === "Virtual account" ? "Enter the virtual account number from the statement" : "Enter the transfer reference from the statement";
			if (date > TODAY || date < DATA_START) next.date = `Use a date between ${fmtDate(DATA_START)} and today`;
			if (allocated > amount) next.allocations = "Allocations add up to more than the amount received";
			setErrors(next);
			if (Object.values(next).some(Boolean) || !customerId) return;
			setBusy(true);
			const id = await toast.run(
				() => recordPayment({ customerId, date, method, bank, reference, amount, note, allocations: Object.entries(allocations).map(([invoiceId, value]) => ({ invoiceId, amount: value })) }, actor()),
				(n) => `${n} recorded`,
				onAccount > 0 ? `${rp(onAccount)} kept on account. Aging and credit usage are updated.` : "Aging, credit usage and the dashboard are updated.",
			);
			setBusy(false);
			if (id) navigate(`/payments/${id}`);
		});

	return (
		<div className="space-y-5 pb-24 md:pb-0">
			<div>
				<Link to="/payments" className="mb-2 inline-flex h-10 items-center gap-1.5 text-sm font-medium text-ink-600 hover:text-ink-900 md:h-auto">
					<ArrowLeft className="size-4" aria-hidden />
					Payments
				</Link>
				<p className="text-sm font-medium text-primary-700">Cash receipt</p>
				<h1 className="text-title font-semibold text-ink-900">Record payment</h1>
			</div>
			<div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
				<div className="min-w-0 space-y-5">
					<Card className="space-y-4 p-4 md:p-5">
						<Combobox
							label="Customer"
							items={customers}
							getKey={(c) => c.id}
							getText={(c) => `${c.name} · ${c.code} · ${c.city}`}
							initialText={customerId ? store.customerById.get(customerId)?.name : ""}
							placeholder="Search name, code or city"
							error={errors.customer || undefined}
							onSelect={chooseCustomer}
							render={(c) => (
								<span className="flex items-center justify-between gap-3">
									<span className="min-w-0">
										<span className="block truncate font-medium">{c.name}</span>
										<span className="block text-sm text-ink-600">{c.code} · {c.city}</span>
									</span>
									<span className="num shrink-0 text-sm text-ink-700">{rp(store.credit.get(c.id)?.receivables ?? 0)} open</span>
								</span>
							)}
						/>
						<div className="grid gap-4 md:grid-cols-2">
							<div>
								<p className="mb-1.5 text-sm font-medium text-ink-800">Method</p>
								<Segmented label="Payment method" value={method} onChange={setMethod} options={[{ value: "Bank transfer", label: "Bank transfer" }, { value: "Virtual account", label: "Virtual account" }]} />
							</div>
							<Field label="Receiving bank">
								{(props) => (
									<Select {...props} value={bank} onChange={(e) => setBank(e.target.value)}>
										{BANKS.map((b) => (
											<option key={b}>{b}</option>
										))}
									</Select>
								)}
							</Field>
							<Field label="Amount received" error={errors.amount || undefined}>
								{(props) => <MoneyInput {...props} value={amount} onChange={(v) => { setAmount(v); setErrors((e) => ({ ...e, amount: "" })); }} />}
							</Field>
							<Field label="Value date" error={errors.date || undefined}>
								{(props) => <Input {...props} type="date" min={DATA_START} max={TODAY} value={date} onChange={(e) => setDate(e.target.value)} />}
							</Field>
							<Field label={method === "Virtual account" ? "Virtual account number" : "Transfer reference"} error={errors.reference || undefined} className="md:col-span-2">
								{(props) => <Input {...props} value={reference} onChange={(e) => { setReference(e.target.value); setErrors((er) => ({ ...er, reference: "" })); }} placeholder={method === "Virtual account" ? "VA 8808 1234 5678" : `TRF/${bank}/${TODAY.slice(2).replaceAll("-", "")}/0001`} />}
							</Field>
						</div>
					</Card>

					<Card className="overflow-hidden">
						<div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-100 px-4 py-3 md:px-5">
							<div>
								<h2 className="font-semibold text-ink-900">Allocate to open invoices</h2>
								<p className="text-sm text-ink-600">Oldest due first, or tick the invoices on the customer's remittance.</p>
							</div>
							<Button variant="secondary" size="sm" icon={<ListOrdered className="size-4" aria-hidden />} onClick={() => autoAllocate()} disabled={!invoices.length || amount <= 0}>
								Oldest first
							</Button>
						</div>
						{errors.allocations && <p className="px-4 pt-3 text-sm text-bad-700 md:px-5">{errors.allocations}</p>}
						{!customerId ? (
							<Empty icon={<Wallet className="size-5" aria-hidden />} title="Choose a customer" body="Their open invoices appear here with the amount still owed on each." />
						) : invoices.length === 0 ? (
							<Empty icon={<Check className="size-5" aria-hidden />} title="No open invoices" body="Everything is paid. A payment recorded now stays on account for the next invoice." />
						) : (
							<ul className="divide-y divide-ink-100">
								{invoices.map((invoice) => {
									const checked = (allocations[invoice.id] ?? 0) > 0;
									const days = diffDays(TODAY, invoice.dueDate);
									return (
										<li key={invoice.id} className={clsx("flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center md:px-5", checked && "bg-primary-50/50")}>
											<label className="flex min-w-0 flex-1 cursor-pointer items-start gap-3">
												<input type="checkbox" checked={checked} onChange={() => toggle(invoice)} className="mt-1 size-5 accent-[var(--color-primary-800)]" />
												<span className="min-w-0">
													<span className="num block font-medium text-ink-900">{invoice.number}</span>
													<span className="num block text-sm text-ink-600">
														Due {fmtDate(invoice.dueDate)}
														{days > 0 ? <span className="font-medium text-bad-700"> · {days} days overdue</span> : ""} · {rp(outstanding(invoice))} open
													</span>
												</span>
											</label>
											<MoneyInput className="sm:w-48" aria-label={`Allocate to ${invoice.number}`} value={allocations[invoice.id] ?? 0} onChange={(v) => setAllocations((a) => ({ ...a, [invoice.id]: Math.min(v, outstanding(invoice)) }))} />
										</li>
									);
								})}
							</ul>
						)}
					</Card>
					<Card className="p-4 md:p-5">
						<Field label="Note">{(props) => <Textarea {...props} value={note} onChange={(e) => setNote(e.target.value)} placeholder="For example: remittance advice received by email" className="min-h-[68px]" />}</Field>
					</Card>
				</div>
				<aside className="xl:sticky xl:top-[88px] xl:self-start" aria-label="Payment summary">
					<Card className="p-4 md:p-5">
						<h2 className="mb-3 font-semibold text-ink-900">Summary</h2>
						<dl className="num space-y-2">
							<div className="flex justify-between">
								<dt className="text-ink-600">Received</dt>
								<dd className="font-medium">{rp(amount)}</dd>
							</div>
							<div className="flex justify-between">
								<dt className="text-ink-600">Allocated</dt>
								<dd className={clsx("font-medium", allocated > amount && "text-bad-700")}>{rp(allocated)}</dd>
							</div>
							<div className="flex justify-between border-t border-ink-200 pt-2">
								<dt className="text-ink-600">Kept on account</dt>
								<dd className={clsx("font-semibold", onAccount < 0 ? "text-bad-700" : onAccount > 0 ? "text-hold-700" : "text-ink-900")}>{rp(onAccount)}</dd>
							</div>
						</dl>
						<Button variant="primary" size="lg" className="mt-4 hidden w-full md:inline-flex" icon={<Wallet className="size-4" aria-hidden />} onClick={submit} loading={busy}>
							Record payment
						</Button>
					</Card>
				</aside>
			</div>
			<div className="no-print safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-ink-200 bg-white/95 px-3 pt-3 backdrop-blur md:hidden">
				<div className="flex items-center gap-3 pb-3">
					<div className="min-w-0">
						<p className="text-sm text-ink-600">Allocated</p>
						<p className="num font-semibold">{rp(allocated)}</p>
					</div>
					<Button variant="primary" size="lg" className="flex-1" icon={<Wallet className="size-4" aria-hidden />} onClick={submit} loading={busy}>
						Record payment
					</Button>
				</div>
			</div>
		</div>
	);
}
