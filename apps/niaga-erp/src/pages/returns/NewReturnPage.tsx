import clsx from "clsx";
import { ArrowLeft, Receipt, Undo2 } from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { createReturn } from "../../db/actions";
import { RETURN_REASONS } from "../../db/catalog";
import type { Invoice } from "../../db/types";
import { PPN_RATE } from "../../lib/calc";
import { diffDays, fmtDate, TODAY } from "../../lib/dates";
import { num, rp } from "../../lib/format";
import { useGuard } from "../../state/guard";
import { useSession } from "../../state/session";
import { useStore } from "../../state/store";
import { Button } from "../../ui/Button";
import { Field, Input, Select, Textarea } from "../../ui/Field";
import { Card, Empty, Segmented } from "../../ui/kit";
import { useToast } from "../../ui/Toast";
import { Combobox } from "../../components/Combobox";

export function NewReturnPage() {
	const [params] = useSearchParams();
	const store = useStore();
	const initial = params.get("invoice");
	return <ReturnForm key={initial ?? "new"} initialInvoice={initial && store.invoiceById.has(initial) ? initial : undefined} />;
}

function ReturnForm({ initialInvoice }: { initialInvoice?: string }) {
	const store = useStore();
	const { visible } = useSession();
	const { guard } = useGuard();
	const toast = useToast();
	const navigate = useNavigate();
	const invoices = useMemo(() => visible(store.invoices).filter((i) => diffDays(TODAY, i.date) <= 60), [store.invoices, visible]);
	const [invoiceId, setInvoiceId] = useState(initialInvoice);
	const invoice = invoiceId ? store.invoiceById.get(invoiceId) : undefined;
	const [qty, setQty] = useState<Record<string, number>>({});
	const [condition, setCondition] = useState<Record<string, "resell" | "damaged">>({});
	const [reason, setReason] = useState(RETURN_REASONS[0] ?? "");
	const [notes, setNotes] = useState("");
	const [error, setError] = useState<string>();
	const [busy, setBusy] = useState(false);

	const returned = useMemo(() => {
		const map = new Map<string, number>();
		if (!invoice) return map;
		for (const doc of store.returnsByInvoice.get(invoice.id) ?? []) {
			if (doc.status === "rejected") continue;
			for (const line of doc.lines) map.set(line.lineId, (map.get(line.lineId) ?? 0) + line.qty);
		}
		return map;
	}, [invoice, store.returnsByInvoice]);

	const dpp = invoice ? invoice.lines.reduce((sum, line) => sum + (qty[line.lineId] ?? 0) * Math.round(line.net / line.qty), 0) : 0;
	const total = dpp + Math.round(dpp * PPN_RATE);

	const choose = (next: Invoice) => {
		setInvoiceId(next.id);
		setQty({});
		setCondition({});
		setError(undefined);
	};

	const submit = () =>
		guard("returnRequest", async () => {
			if (!invoice) {
				setError("Choose the invoice the goods were billed on");
				return;
			}
			if (!Object.values(qty).some((q) => q > 0)) {
				setError("Enter a quantity on at least one line");
				return;
			}
			setBusy(true);
			const id = await toast.run(
				() => createReturn({ invoiceId: invoice.id, reason, notes, lines: invoice.lines.map((l) => ({ lineId: l.lineId, qty: qty[l.lineId] ?? 0, condition: condition[l.lineId] ?? (reason === "Damaged in transit" || reason === "Leaking or broken seal" ? "damaged" : "resell") })) }),
				(n) => `${n} requested`,
				"The warehouse admin approves it, then the goods are collected.",
			);
			setBusy(false);
			if (id) navigate(`/returns/${id}`);
		});

	return (
		<div className="space-y-5 pb-24 md:pb-0">
			<div>
				<Link to="/returns" className="mb-2 inline-flex h-10 items-center gap-1.5 text-sm font-medium text-ink-600 hover:text-ink-900 md:h-auto">
					<ArrowLeft className="size-4" aria-hidden />
					Returns
				</Link>
				<p className="text-sm font-medium text-primary-700">Return request</p>
				<h1 className="text-title font-semibold text-ink-900">New return</h1>
			</div>
			<Card className="grid gap-4 p-4 md:grid-cols-2 md:p-5">
				<Combobox
					label="Invoice"
					items={invoices}
					getKey={(i) => i.id}
					getText={(i) => `${i.number} · ${store.customerById.get(i.customerId)?.name ?? ""}`}
					initialText={invoice?.number}
					placeholder="Invoice number or customer, last 60 days"
					error={!invoice ? error : undefined}
					onSelect={choose}
					render={(i) => (
						<span className="block">
							<span className="num block font-medium">{i.number}</span>
							<span className="block text-sm text-ink-600">
								{store.customerById.get(i.customerId)?.name} · {fmtDate(i.date)} · {rp(i.total)}
							</span>
						</span>
					)}
				/>
				<Field label="Reason">
					{(props) => (
						<Select {...props} value={reason} onChange={(e) => setReason(e.target.value)}>
							{RETURN_REASONS.map((r) => (
								<option key={r}>{r}</option>
							))}
						</Select>
					)}
				</Field>
			</Card>
			<Card className="overflow-hidden">
				<div className="border-b border-ink-100 px-4 py-3 md:px-5">
					<h2 className="font-semibold text-ink-900">What is coming back</h2>
					<p className="text-sm text-ink-600">Up to the invoiced quantity less anything already returned. Restock puts goods back in the original lot; damaged goods are written off.</p>
				</div>
				{error && invoice && <p className="px-4 pt-3 text-sm text-bad-700 md:px-5">{error}</p>}
				{!invoice ? (
					<Empty icon={<Receipt className="size-5" aria-hidden />} title="Choose an invoice" body="Its billed lines appear here." />
				) : (
					<ul className="divide-y divide-ink-100">
						{invoice.lines.map((line) => {
							const product = store.productById.get(line.productId);
							const max = line.qty - (returned.get(line.lineId) ?? 0);
							const value = qty[line.lineId] ?? 0;
							return (
								<li key={line.lineId} className={clsx("grid gap-3 px-4 py-3 md:grid-cols-[minmax(0,1fr)_120px_auto] md:items-center md:px-5", value > 0 && "bg-primary-50/40")}>
									<div className="min-w-0">
										<p className="font-medium text-ink-900">{product?.name}</p>
										<p className="num text-sm text-ink-600">
											Billed {num(line.qty)} {line.uom} at {rp(Math.round(line.net / line.qty))} net · {num(max)} returnable
										</p>
									</div>
									<Field label={<span className="md:sr-only">Return qty ({line.uom})</span>}>
										{(props) => <Input {...props} type="number" min={0} max={max} value={value} disabled={max <= 0} onChange={(e) => { setQty((q) => ({ ...q, [line.lineId]: Math.max(0, Math.min(max, Math.round(Number(e.target.value) || 0))) })); setError(undefined); }} className="num text-right" />}
									</Field>
									<Segmented
										label={`Condition of ${product?.name ?? "item"}`}
										value={condition[line.lineId] ?? (reason === "Damaged in transit" || reason === "Leaking or broken seal" ? "damaged" : "resell")}
										onChange={(v) => setCondition((c) => ({ ...c, [line.lineId]: v }))}
										options={[{ value: "resell", label: "Restock" }, { value: "damaged", label: "Damaged" }]}
									/>
								</li>
							);
						})}
					</ul>
				)}
			</Card>
			<Card className="grid gap-4 p-4 md:grid-cols-[minmax(0,1fr)_280px] md:p-5">
				<Field label="Notes">{(props) => <Textarea {...props} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Photos, batch codes or what the store reported" className="min-h-[68px]" />}</Field>
				<div className="rounded-lg bg-ink-50 p-4">
					<p className="text-sm text-ink-600">Credit value incl. PPN</p>
					<p className="num text-metric font-semibold">{rp(total)}</p>
					<Button variant="primary" className="mt-3 hidden w-full md:inline-flex" icon={<Undo2 className="size-4" aria-hidden />} onClick={submit} loading={busy}>
						Submit return request
					</Button>
				</div>
			</Card>
			<div className="no-print safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-ink-200 bg-white/95 px-3 pt-3 backdrop-blur md:hidden">
				<div className="flex items-center gap-3 pb-3">
					<div>
						<p className="text-sm text-ink-600">Credit value</p>
						<p className="num font-semibold">{rp(total)}</p>
					</div>
					<Button variant="primary" size="lg" className="flex-1" icon={<Undo2 className="size-4" aria-hidden />} onClick={submit} loading={busy}>
						Submit request
					</Button>
				</div>
			</div>
		</div>
	);
}
