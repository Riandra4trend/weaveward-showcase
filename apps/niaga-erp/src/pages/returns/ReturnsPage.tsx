import clsx from "clsx";
import { Check, CircleCheck, FileMinus, PackageOpen, Plus, Receipt, Undo2, XCircle } from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { decideReturn, issueCreditNote, receiveReturn } from "../../db/actions";
import { WAREHOUSES } from "../../db/catalog";
import type { ReturnDoc } from "../../db/types";
import { fmtDate, fmtStamp } from "../../lib/dates";
import { num, rp } from "../../lib/format";
import { RETURN_STATUS } from "../../lib/status";
import { useGuard } from "../../state/guard";
import { useSession } from "../../state/session";
import { useStore } from "../../state/store";
import { Button, ButtonLink } from "../../ui/Button";
import { Chip, StatusChip } from "../../ui/Chip";
import { Dialog } from "../../ui/Dialog";
import { Field, Textarea } from "../../ui/Field";
import { Card, Empty, KeyValues, td, th } from "../../ui/kit";
import { useToast } from "../../ui/Toast";
import { type DetailAction, DetailHeader, Section } from "../../components/Detail";
import { ListScreen, type StatusFilter } from "../../components/ListScreen";

const FILTERS: StatusFilter<ReturnDoc>[] = [
	{ key: "all", label: "All", test: () => true },
	{ key: "open", label: "Open", test: (r) => r.status === "requested" || r.status === "approved" || r.status === "received" },
	{ key: "requested", label: "To approve", test: (r) => r.status === "requested" },
	{ key: "credited", label: "Credited", test: (r) => r.status === "credited" },
	{ key: "rejected", label: "Rejected", test: (r) => r.status === "rejected" },
];

const STEPS: { key: ReturnDoc["status"]; label: string }[] = [
	{ key: "requested", label: "Requested" },
	{ key: "approved", label: "Approved" },
	{ key: "received", label: "Goods received" },
	{ key: "credited", label: "Credit note issued" },
];

export function ReturnsPage() {
	const { id } = useParams();
	const store = useStore();
	const { visible } = useSession();
	const { guard } = useGuard();
	const navigate = useNavigate();
	const items = useMemo(() => visible(store.returns), [store.returns, visible]);
	const doc = id ? store.returnById.get(id) : undefined;
	const name = (customerId: string) => store.customerById.get(customerId)?.name ?? customerId;
	return (
		<ListScreen
			title="Returns"
			description="Return requests, goods receipt with restock or write-off, and credit notes against the original invoice."
			actions={
				<Button variant="primary" icon={<Plus className="size-4" aria-hidden />} onClick={() => guard("returnRequest", () => navigate("/returns/new"))}>
					New return
				</Button>
			}
			items={items}
			getId={(r) => r.id}
			hrefFor={(r) => `/returns/${r.id}`}
			basePath="/returns"
			filters={FILTERS}
			searchText={(r) => `${r.number} ${r.invoiceId} ${name(r.customerId)} ${r.reason} ${r.creditNote?.number ?? ""}`}
			searchLabel="Search return, invoice or customer"
			emptyIcon={<Undo2 className="size-5" aria-hidden />}
			selectedId={id}
			detail={id ? doc ? <ReturnDetail doc={doc} /> : <Card><Empty icon={<Undo2 className="size-5" aria-hidden />} title={`Return ${id} is not available`} action={<ButtonLink to="/returns">Back to returns</ButtonLink>} /></Card> : undefined}
			columns={[
				{ key: "number", header: "Return", cell: (r) => r.number },
				{ key: "customer", header: "Customer", cell: (r) => <span className="block max-w-[220px] truncate">{name(r.customerId)}</span> },
				{ key: "invoice", header: "Invoice", hideBelow: "lg", cell: (r) => r.invoiceId },
				{ key: "reason", header: "Reason", hideBelow: "xl", cell: (r) => r.reason },
				{ key: "date", header: "Date", cell: (r) => fmtDate(r.date) },
				{ key: "status", header: "Status", cell: (r) => <StatusChip status={RETURN_STATUS[r.status]} /> },
				{ key: "total", header: "Credit value", align: "right", cell: (r) => rp(r.total) },
			]}
			card={(r) => (
				<div>
					<div className="flex items-center justify-between gap-2">
						<span className="num font-semibold text-ink-900">{r.number}</span>
						<StatusChip status={RETURN_STATUS[r.status]} />
					</div>
					<p className="mt-1 truncate text-ink-800">{name(r.customerId)}</p>
					<p className="num mt-0.5 flex justify-between text-sm text-ink-600">
						<span className="truncate">{r.reason}</span>
						<span className="shrink-0 font-medium text-ink-900">{rp(r.total)}</span>
					</p>
				</div>
			)}
		/>
	);
}

function ReturnDetail({ doc }: { doc: ReturnDoc }) {
	const store = useStore();
	const { guard } = useGuard();
	const toast = useToast();
	const navigate = useNavigate();
	const [deciding, setDeciding] = useState<null | "approve" | "reject">(null);
	const [note, setNote] = useState("");
	const customer = store.customerById.get(doc.customerId);
	const invoice = store.invoiceById.get(doc.invoiceId);
	const warehouse = WAREHOUSES.find((w) => w.id === doc.warehouseId);
	const stepIndex = STEPS.findIndex((s) => s.key === doc.status);
	const actions: DetailAction[] = [];
	if (doc.status === "requested") {
		actions.push({ key: "approve", label: "Approve return", primary: true, variant: "success", icon: <CircleCheck className="size-4" aria-hidden />, onClick: () => guard("returnProcess", () => setDeciding("approve")) });
		actions.push({ key: "reject", label: "Reject", variant: "danger", icon: <XCircle className="size-4" aria-hidden />, onClick: () => guard("returnProcess", () => setDeciding("reject")) });
	}
	if (doc.status === "approved")
		actions.push({
			key: "receive",
			label: "Receive goods",
			primary: true,
			icon: <PackageOpen className="size-4" aria-hidden />,
			onClick: () =>
				guard("returnProcess", () => void toast.run(() => receiveReturn(doc.id), () => `Goods received at ${warehouse?.name}`, (r) => `${num(r.restocked)} pcs back in stock${r.writtenOff ? `, ${num(r.writtenOff)} pcs written off as damaged` : ""}.`)),
		});
	if (doc.status === "received")
		actions.push({
			key: "credit",
			label: "Issue credit note",
			primary: true,
			icon: <FileMinus className="size-4" aria-hidden />,
			onClick: () => guard("creditNote", () => void toast.run(() => issueCreditNote(doc.id), (n) => `${n} issued for ${rp(doc.total)}`, `Applied to ${doc.invoiceId}; receivables and revenue are reduced.`)),
		});
	actions.push({ key: "invoice", label: "Open invoice", icon: <Receipt className="size-4" aria-hidden />, onClick: () => navigate(`/invoices/${doc.invoiceId}`) });

	return (
		<div className="space-y-5">
			<DetailHeader
				backTo="/returns"
				backLabel="All returns"
				kind="Return request"
				number={doc.number}
				status={<StatusChip status={RETURN_STATUS[doc.status]} />}
				meta={
					<span>
						{customer && (
							<Link to={`/customers/${customer.id}`} className="font-medium text-ink-900 hover:text-primary-800 hover:underline">
								{customer.name}
							</Link>
						)}
						<span className="num"> · {fmtDate(doc.date)} · {doc.reason}</span>
					</span>
				}
				actions={actions}
			/>
			{doc.status !== "rejected" ? (
				<Card className="p-4 md:p-5">
					<h2 className="sr-only">Return progress</h2>
					<ol className="grid grid-cols-4 gap-2">
						{STEPS.map((step, index) => (
							<li key={step.key}>
								<div className={clsx("h-1.5 rounded-full", index <= stepIndex ? "bg-ok-600" : "bg-ink-100")} />
								<p className={clsx("mt-2 flex items-center gap-1 text-sm font-medium", index <= stepIndex ? "text-ink-900" : "text-ink-500")}>
									{index < stepIndex && <Check className="size-3.5 text-ok-700" aria-hidden />}
									{step.label}
								</p>
							</li>
						))}
					</ol>
				</Card>
			) : (
				<p className="rounded-lg bg-ink-100 p-3 text-ink-800">{doc.notes || "Rejected."}</p>
			)}
			<Section title="Returned items" padded={false}>
				<div className="overflow-x-auto">
					<table className="num w-full min-w-[560px] border-separate border-spacing-0 text-left">
						<thead>
							<tr>
								<th scope="col" className={th}>Item</th>
								<th scope="col" className={clsx(th, "text-right")}>Qty</th>
								<th scope="col" className={th}>Condition</th>
								<th scope="col" className={clsx(th, "text-right")}>Credit value</th>
							</tr>
						</thead>
						<tbody>
							{doc.lines.map((line) => (
								<tr key={line.lineId}>
									<td className={clsx(td, "whitespace-normal!")}>
										<span className="font-medium text-ink-900">{store.productById.get(line.productId)?.name}</span>
										<span className="block text-xs text-ink-600">{line.productId}</span>
									</td>
									<td className={clsx(td, "text-right")}>
										{num(line.qty)} {line.uom}
									</td>
									<td className={td}>
										<Chip tone={line.condition === "resell" ? "ok" : "bad"}>{line.condition === "resell" ? "Restock" : "Damaged, write off"}</Chip>
									</td>
									<td className={clsx(td, "text-right font-medium")}>{rp(line.qty * line.unitNet)}</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
				<dl className="num ml-auto max-w-xs space-y-1 border-t border-ink-100 p-4 md:p-5">
					<div className="flex justify-between">
						<dt className="text-ink-600">Tax base (DPP)</dt>
						<dd>{rp(doc.dpp)}</dd>
					</div>
					<div className="flex justify-between">
						<dt className="text-ink-600">PPN 11%</dt>
						<dd>{rp(doc.ppn)}</dd>
					</div>
					<div className="flex justify-between border-t border-ink-200 pt-2 font-semibold">
						<dt>Credit total</dt>
						<dd>{rp(doc.total)}</dd>
					</div>
				</dl>
			</Section>
			<div className="grid gap-5 lg:grid-cols-2">
				<Section title="Against">
					<KeyValues
						items={[
							{ label: "Invoice", value: <Link className="num text-primary-800 hover:underline" to={`/invoices/${doc.invoiceId}`}>{doc.invoiceId}</Link> },
							{ label: "Sales order", value: <Link className="num text-primary-800 hover:underline" to={`/orders/${doc.orderId}`}>{doc.orderId}</Link> },
							{ label: "Invoice total", value: invoice ? rp(invoice.total) : "" },
							{ label: "Restock to", value: warehouse?.name ?? doc.warehouseId },
						]}
					/>
					{doc.notes && doc.status !== "rejected" && <p className="mt-4 rounded-lg bg-ink-50 p-3 text-ink-700">{doc.notes}</p>}
				</Section>
				<Section title="Credit note">
					{doc.creditNote ? (
						<KeyValues
							items={[
								{ label: "Number", value: <span className="num">{doc.creditNote.number}</span> },
								{ label: "Date", value: fmtDate(doc.creditNote.date) },
								{ label: "Amount", value: <span className="num">{rp(doc.creditNote.amount)}</span> },
								{ label: "Applied to", value: doc.creditNote.invoiceId },
								...(doc.receivedAt ? [{ label: "Goods received", value: fmtStamp(doc.receivedAt) }] : []),
							]}
						/>
					) : (
						<p className="text-ink-600">Finance issues the credit note once the warehouse has received the goods. It reduces the invoice balance, the customer's receivables and recognised revenue.</p>
					)}
				</Section>
			</div>
			<Dialog
				open={Boolean(deciding)}
				onClose={() => setDeciding(null)}
				size="sm"
				title={deciding === "approve" ? `Approve ${doc.number}` : `Reject ${doc.number}`}
				description={deciding === "approve" ? "The driver collects the goods on the next drop." : "The customer keeps the goods; the reason is shown on the return."}
				footer={
					<>
						<Button variant="ghost" onClick={() => setDeciding(null)}>
							Cancel
						</Button>
						<Button
							variant={deciding === "approve" ? "success" : "danger"}
							onClick={async () => {
								await toast.run(() => decideReturn(doc.id, deciding === "approve", note), deciding === "approve" ? `${doc.number} approved` : `${doc.number} rejected`);
								setDeciding(null);
							}}
						>
							{deciding === "approve" ? "Approve" : "Reject"}
						</Button>
					</>
				}
			>
				<Field label="Note" hint="Optional for approval, shown on the return">
					{(props) => <Textarea {...props} value={note} onChange={(e) => setNote(e.target.value)} />}
				</Field>
			</Dialog>
		</div>
	);
}
