import { ArrowRightLeft, FilePen, FileText, Plus, Printer, Send, ThumbsDown, Undo2 } from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { convertQuotation, setQuotationStatus } from "../../db/actions";
import { LOST_REASONS, SALESPEOPLE } from "../../db/catalog";
import type { Quotation } from "../../db/types";
import { totals } from "../../lib/calc";
import { diffDays, fmtDate, TODAY } from "../../lib/dates";
import { TERMS_LABEL } from "../../lib/domain";
import { rp, rpShort } from "../../lib/format";
import { QUOTATION_STATUS } from "../../lib/status";
import { useGuard } from "../../state/guard";
import { useSession } from "../../state/session";
import { useStore } from "../../state/store";
import { Button, ButtonLink } from "../../ui/Button";
import { Chip, StatusChip } from "../../ui/Chip";
import { Dialog } from "../../ui/Dialog";
import { Field, Select } from "../../ui/Field";
import { Card, Empty, KeyValues } from "../../ui/kit";
import { useToast } from "../../ui/Toast";
import { type DetailAction, DetailHeader, LinesTable, Section, TotalsBox } from "../../components/Detail";
import { DocFlow } from "../../components/DocFlow";
import { ListScreen, type StatusFilter } from "../../components/ListScreen";

const FILTERS: StatusFilter<Quotation>[] = [
	{ key: "all", label: "All", test: () => true },
	{ key: "open", label: "Open", test: (q) => q.status === "draft" || q.status === "sent" },
	{ key: "draft", label: "Drafts", test: (q) => q.status === "draft" },
	{ key: "converted", label: "Converted", test: (q) => q.status === "converted" },
	{ key: "closed", label: "Expired or lost", test: (q) => q.status === "expired" || q.status === "lost" },
];

export function QuotationsPage() {
	const { id } = useParams();
	const store = useStore();
	const { visible } = useSession();
	const { guard } = useGuard();
	const navigate = useNavigate();
	const items = useMemo(() => visible(store.quotations), [store.quotations, visible]);
	const quotation = id ? store.quotationById.get(id) : undefined;
	const name = (customerId: string) => store.customerById.get(customerId)?.name ?? customerId;
	const total = (q: Quotation) => totals(q.lines, q.headerDiscountPct).total;
	const open = items.filter((q) => q.status === "sent" || q.status === "draft");
	const converted = items.filter((q) => q.status === "converted" || q.status === "lost").filter((q) => diffDays(TODAY, q.date) <= 90);
	const winRate = converted.length ? converted.filter((q) => q.status === "converted").length / converted.length : 0;

	return (
		<ListScreen
			title="Quotations"
			description="Quotes priced from each customer's price list, with PPN, validity and one-click conversion to an order."
			actions={
				<Button variant="primary" icon={<Plus className="size-4" aria-hidden />} onClick={() => guard("quote", () => navigate("/quotations/new"))}>
					New quotation
				</Button>
			}
			summary={
				<div className="grid grid-cols-2 gap-3 md:grid-cols-3">
					<Card className="p-4">
						<p className="text-sm text-ink-600">Open quotes</p>
						<p className="num text-metric font-semibold">{open.length}</p>
					</Card>
					<Card className="p-4">
						<p className="text-sm text-ink-600">Open value incl. PPN</p>
						<p className="num text-metric font-semibold">{rpShort(open.reduce((s, q) => s + total(q), 0))}</p>
					</Card>
					<Card className="col-span-2 p-4 md:col-span-1">
						<p className="text-sm text-ink-600">Win rate, last 90 days</p>
						<p className="num text-metric font-semibold">{Math.round(winRate * 100)}%</p>
					</Card>
				</div>
			}
			items={items}
			getId={(q) => q.id}
			hrefFor={(q) => `/quotations/${q.id}`}
			basePath="/quotations"
			filters={FILTERS}
			searchText={(q) => `${q.number} ${name(q.customerId)}`}
			searchLabel="Search quote or customer"
			emptyIcon={<FileText className="size-5" aria-hidden />}
			selectedId={id}
			detail={id ? quotation ? <QuotationDetail quotation={quotation} /> : <Card><Empty icon={<FileText className="size-5" aria-hidden />} title={`Quotation ${id} is not available`} action={<ButtonLink to="/quotations">Back to quotations</ButtonLink>} /></Card> : undefined}
			columns={[
				{ key: "number", header: "Quote", cell: (q) => q.number },
				{ key: "customer", header: "Customer", cell: (q) => <span className="block max-w-[260px] truncate">{name(q.customerId)}</span> },
				{ key: "date", header: "Date", cell: (q) => fmtDate(q.date) },
				{ key: "valid", header: "Valid until", hideBelow: "lg", cell: (q) => fmtDate(q.validUntil) },
				{ key: "sales", header: "Salesperson", hideBelow: "xl", cell: (q) => SALESPEOPLE.find((s) => s.id === q.salespersonId)?.name ?? "" },
				{ key: "status", header: "Status", cell: (q) => <StatusChip status={QUOTATION_STATUS[q.status]} /> },
				{ key: "total", header: "Total", align: "right", cell: (q) => rp(total(q)) },
			]}
			card={(q) => (
				<div>
					<div className="flex items-center justify-between gap-2">
						<span className="num font-semibold text-ink-900">{q.number}</span>
						<StatusChip status={QUOTATION_STATUS[q.status]} />
					</div>
					<p className="mt-1 truncate text-ink-800">{name(q.customerId)}</p>
					<p className="num mt-0.5 flex justify-between text-sm text-ink-600">
						<span>Valid to {fmtDate(q.validUntil)}</span>
						<span className="font-medium text-ink-900">{rp(total(q))}</span>
					</p>
				</div>
			)}
		/>
	);
}

function QuotationDetail({ quotation }: { quotation: Quotation }) {
	const store = useStore();
	const { guard } = useGuard();
	const toast = useToast();
	const navigate = useNavigate();
	const [lostOpen, setLostOpen] = useState(false);
	const [reason, setReason] = useState(LOST_REASONS[0] ?? "");
	const customer = store.customerById.get(quotation.customerId);
	const t = totals(quotation.lines, quotation.headerDiscountPct);
	const expired = quotation.validUntil < TODAY;
	const editable = quotation.status === "draft" || quotation.status === "sent" || quotation.status === "expired";
	const actions: DetailAction[] = [];
	if (quotation.status === "draft" || quotation.status === "sent")
		actions.push({
			key: "convert",
			label: "Convert to order",
			primary: true,
			icon: <ArrowRightLeft className="size-4" aria-hidden />,
			disabled: expired,
			onClick: () =>
				guard("order", async () => {
					const order = await toast.run(
						() => convertQuotation(quotation.id),
						(o) => (o.status === "credit_hold" ? `${o.number} created and put on credit hold` : o.status === "pending_approval" ? `${o.number} created, waiting for discount approval` : `${o.number} confirmed`),
						(o) => (o.status === "confirmed" ? "Stock is reserved at the warehouse." : "Approvers have been notified."),
					);
					if (order) navigate(`/orders/${order.id}`);
				}),
		});
	if (quotation.status === "draft") actions.push({ key: "send", label: "Mark sent", icon: <Send className="size-4" aria-hidden />, onClick: () => guard("quote", () => void toast.run(() => setQuotationStatus(quotation.id, "sent"), `${quotation.number} marked as sent`)) });
	if (editable) actions.push({ key: "edit", label: expired ? "Edit and extend" : "Edit", icon: <FilePen className="size-4" aria-hidden />, onClick: () => guard("quote", () => navigate(`/quotations/${quotation.id}/edit`)) });
	actions.push({ key: "print", label: "Print", icon: <Printer className="size-4" aria-hidden />, onClick: () => navigate(`/quotations/${quotation.id}/print`) });
	if (quotation.status === "sent" || quotation.status === "draft") actions.push({ key: "lost", label: "Mark lost", variant: "danger", icon: <ThumbsDown className="size-4" aria-hidden />, onClick: () => guard("quote", () => setLostOpen(true)) });
	if (quotation.status === "lost") actions.push({ key: "reopen", label: "Reopen", icon: <Undo2 className="size-4" aria-hidden />, primary: true, onClick: () => guard("quote", () => void toast.run(() => setQuotationStatus(quotation.id, "draft"), `${quotation.number} reopened as a draft`)) });

	return (
		<div className="space-y-5">
			<DetailHeader
				backTo="/quotations"
				backLabel="All quotations"
				kind="Quotation"
				number={quotation.number}
				status={
					<span className="flex items-center gap-1.5">
						<StatusChip status={QUOTATION_STATUS[quotation.status]} />
						{expired && (quotation.status === "sent" || quotation.status === "draft") && <Chip tone="bad">Past validity</Chip>}
					</span>
				}
				meta={
					<span>
						{customer && (
							<Link to={`/customers/${customer.id}`} className="font-medium text-ink-900 hover:text-primary-800 hover:underline">
								{customer.name}
							</Link>
						)}
						<span className="num"> · {fmtDate(quotation.date)} · {rp(t.total)}</span>
					</span>
				}
				actions={actions}
			/>
			<DocFlow orderId={quotation.orderId} quotationId={quotation.id} activeId={quotation.id} />
			<Section title="Lines" padded={false}>
				<LinesTable lines={quotation.lines} />
				<div className="flex justify-end border-t border-ink-100 p-4 md:p-5">
					<TotalsBox totals={t} headerDiscountPct={quotation.headerDiscountPct} className="w-full max-w-sm" />
				</div>
			</Section>
			<Section title="Terms">
				<KeyValues
					items={[
						{ label: "Valid until", value: fmtDate(quotation.validUntil) },
						{ label: "Payment terms", value: customer ? TERMS_LABEL[customer.terms] : "" },
						{ label: "Price list", value: customer ? `${customer.group[0]?.toUpperCase()}${customer.group.slice(1)}` : "" },
						{ label: "Salesperson", value: SALESPEOPLE.find((s) => s.id === quotation.salespersonId)?.name ?? "" },
						...(quotation.lostReason ? [{ label: "Lost reason", value: quotation.lostReason }] : []),
					]}
				/>
				{quotation.notes && <p className="mt-4 rounded-lg bg-ink-50 p-3 text-ink-700">{quotation.notes}</p>}
			</Section>
			<Dialog
				open={lostOpen}
				onClose={() => setLostOpen(false)}
				size="sm"
				title={`Mark ${quotation.number} as lost`}
				footer={
					<>
						<Button variant="ghost" onClick={() => setLostOpen(false)}>
							Cancel
						</Button>
						<Button
							variant="danger"
							onClick={async () => {
								await toast.run(() => setQuotationStatus(quotation.id, "lost", reason), `${quotation.number} marked as lost`);
								setLostOpen(false);
							}}
						>
							Mark lost
						</Button>
					</>
				}
			>
				<Field label="Why was it lost?">
					{(props) => (
						<Select {...props} value={reason} onChange={(e) => setReason(e.target.value)}>
							{LOST_REASONS.map((r) => (
								<option key={r}>{r}</option>
							))}
						</Select>
					)}
				</Field>
			</Dialog>
		</div>
	);
}
