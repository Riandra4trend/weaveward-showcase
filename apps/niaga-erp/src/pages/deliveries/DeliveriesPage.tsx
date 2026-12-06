import clsx from "clsx";
import { Check, ClipboardCheck, FileText, PackageCheck, Printer, Receipt, Truck } from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { confirmDelivery, packDelivery, postInvoice, shipDelivery } from "../../db/actions";
import { DRIVERS, WAREHOUSES } from "../../db/catalog";
import type { Delivery } from "../../db/types";
import { fmtDate, fmtStamp } from "../../lib/dates";
import { dec, num } from "../../lib/format";
import { DELIVERY_STATUS } from "../../lib/status";
import { useGuard } from "../../state/guard";
import { useSession } from "../../state/session";
import { useStore } from "../../state/store";
import { Button, ButtonLink } from "../../ui/Button";
import { Chip, StatusChip } from "../../ui/Chip";
import { Dialog } from "../../ui/Dialog";
import { Field, Input, Select, Textarea } from "../../ui/Field";
import { Card, Empty, KeyValues, Segmented, td, th } from "../../ui/kit";
import { useToast } from "../../ui/Toast";
import { type DetailAction, DetailHeader, Section } from "../../components/Detail";
import { DocFlow } from "../../components/DocFlow";
import { ListScreen, type StatusFilter } from "../../components/ListScreen";

const FILTERS: StatusFilter<Delivery>[] = [
	{ key: "all", label: "All", test: () => true },
	{ key: "open", label: "To pick or dispatch", test: (d) => d.status === "picking" || d.status === "packed" },
	{ key: "transit", label: "In transit", test: (d) => d.status === "shipped" },
	{ key: "uninvoiced", label: "Delivered, not invoiced", test: (d) => d.status === "delivered" && !d.invoiceId },
	{ key: "delivered", label: "Delivered", test: (d) => d.status === "delivered" },
];

const STAGES: { key: Delivery["status"]; label: string; at: (d: Delivery) => string | undefined }[] = [
	{ key: "picking", label: "Picking", at: (d) => d.pickedAt },
	{ key: "packed", label: "Packed", at: (d) => d.packedAt },
	{ key: "shipped", label: "Dispatched", at: (d) => d.shippedAt },
	{ key: "delivered", label: "Delivered", at: (d) => d.deliveredAt },
];

export function DeliveriesPage() {
	const { id } = useParams();
	const store = useStore();
	const { visible } = useSession();
	const items = useMemo(() => visible(store.deliveries), [store.deliveries, visible]);
	const delivery = id ? store.deliveryById.get(id) : undefined;
	const name = (customerId: string) => store.customerById.get(customerId)?.name ?? customerId;
	return (
		<ListScreen
			title="Deliveries"
			description="Pick lists, packing, dispatch and proof of delivery from the Cikarang and Sidoarjo DCs."
			items={items}
			getId={(d) => d.id}
			hrefFor={(d) => `/deliveries/${d.id}`}
			basePath="/deliveries"
			filters={FILTERS}
			searchText={(d) => `${d.number} ${d.orderId} ${name(d.customerId)} ${d.driver ?? ""} ${d.vehicle ?? ""}`}
			searchLabel="Search DO, order, customer or driver"
			emptyIcon={<Truck className="size-5" aria-hidden />}
			selectedId={id}
			detail={id ? delivery ? <DeliveryDetail delivery={delivery} /> : <Card><Empty icon={<Truck className="size-5" aria-hidden />} title={`Delivery ${id} is not available`} action={<ButtonLink to="/deliveries">Back to deliveries</ButtonLink>} /></Card> : undefined}
			columns={[
				{ key: "number", header: "Delivery", cell: (d) => d.number },
				{ key: "order", header: "Order", hideBelow: "lg", cell: (d) => d.orderId },
				{ key: "customer", header: "Customer", cell: (d) => <span className="block max-w-[240px] truncate">{name(d.customerId)}</span> },
				{ key: "date", header: "Date", cell: (d) => fmtDate(d.date) },
				{ key: "dc", header: "DC", hideBelow: "xl", cell: (d) => (d.warehouseId === "CKR" ? "Cikarang" : "Sidoarjo") },
				{ key: "driver", header: "Driver", hideBelow: "xl", cell: (d) => d.driver ?? "Not assigned" },
				{ key: "status", header: "Status", cell: (d) => <StatusChip status={DELIVERY_STATUS[d.status]} /> },
				{ key: "cartons", header: "Packages", align: "right", hideBelow: "lg", cell: (d) => num(d.packages) },
			]}
			card={(d) => (
				<div>
					<div className="flex items-center justify-between gap-2">
						<span className="num font-semibold text-ink-900">{d.number}</span>
						<StatusChip status={DELIVERY_STATUS[d.status]} />
					</div>
					<p className="mt-1 truncate text-ink-800">{name(d.customerId)}</p>
					<p className="num mt-0.5 flex justify-between text-sm text-ink-600">
						<span>
							{fmtDate(d.date)} · {d.warehouseId === "CKR" ? "Cikarang" : "Sidoarjo"}
						</span>
						<span>{num(d.packages)} packages</span>
					</p>
				</div>
			)}
		/>
	);
}

function DeliveryDetail({ delivery }: { delivery: Delivery }) {
	const store = useStore();
	const { guard } = useGuard();
	const { actor } = useSession();
	const toast = useToast();
	const navigate = useNavigate();
	const [dialog, setDialog] = useState<null | "pack" | "ship" | "pod">(null);
	const customer = store.customerById.get(delivery.customerId);
	const order = store.orderById.get(delivery.orderId);
	const warehouse = WAREHOUSES.find((w) => w.id === delivery.warehouseId);
	const stageIndex = STAGES.findIndex((s) => s.key === delivery.status);

	const actions: DetailAction[] = [];
	if (delivery.status === "picking") actions.push({ key: "pack", label: "Mark packed", primary: true, icon: <PackageCheck className="size-4" aria-hidden />, onClick: () => guard("fulfil", () => setDialog("pack")) });
	if (delivery.status === "packed") actions.push({ key: "ship", label: "Dispatch", primary: true, icon: <Truck className="size-4" aria-hidden />, onClick: () => guard("fulfil", () => setDialog("ship")) });
	if (delivery.status === "shipped") actions.push({ key: "pod", label: "Confirm delivery", primary: true, icon: <ClipboardCheck className="size-4" aria-hidden />, onClick: () => guard("fulfil", () => setDialog("pod")) });
	if (delivery.status === "delivered" && !delivery.invoiceId)
		actions.push({
			key: "invoice",
			label: "Post invoice",
			primary: true,
			icon: <Receipt className="size-4" aria-hidden />,
			onClick: () =>
				guard("invoice", async () => {
					const invoiceId = await toast.run(() => postInvoice(delivery.orderId, actor()), (n) => `${n} posted`, "Receivables, credit usage and targets are updated.");
					if (invoiceId) navigate(`/invoices/${invoiceId}`);
				}),
		});
	if (delivery.invoiceId) actions.push({ key: "open-invoice", label: "Open invoice", icon: <Receipt className="size-4" aria-hidden />, onClick: () => navigate(`/invoices/${delivery.invoiceId}`) });
	actions.push({ key: "sj", label: "Surat jalan", icon: <Printer className="size-4" aria-hidden />, onClick: () => navigate(`/deliveries/${delivery.id}/print`) });
	if (delivery.status === "picking" || delivery.status === "packed") actions.push({ key: "pick", label: "Pick list", icon: <FileText className="size-4" aria-hidden />, onClick: () => navigate(`/deliveries/${delivery.id}/pick-list`) });

	return (
		<div className="space-y-5">
			<DetailHeader
				backTo="/deliveries"
				backLabel="All deliveries"
				kind="Delivery order (surat jalan)"
				number={delivery.number}
				status={<StatusChip status={DELIVERY_STATUS[delivery.status]} />}
				meta={
					<span>
						{customer && (
							<Link to={`/customers/${customer.id}`} className="font-medium text-ink-900 hover:text-primary-800 hover:underline">
								{customer.name}
							</Link>
						)}
						<span className="num">
							{" "}
							· {warehouse?.name} · {num(delivery.packages)} packages, {dec(delivery.weightKg)} kg
						</span>
					</span>
				}
				actions={actions}
			/>

			<Card className="p-4 md:p-5">
				<h2 className="sr-only">Delivery progress</h2>
				<ol className="grid grid-cols-4 gap-2">
					{STAGES.map((stage, index) => {
						const done = index <= stageIndex;
						const at = stage.at(delivery);
						return (
							<li key={stage.key} className="min-w-0">
								<div className={clsx("h-1.5 rounded-full", done ? (index === stageIndex && delivery.status !== "delivered" ? "bg-primary-700" : "bg-ok-600") : "bg-ink-100")} />
								<p className={clsx("mt-2 flex items-center gap-1 text-sm font-medium", done ? "text-ink-900" : "text-ink-500")}>
									{done && index < stageIndex && <Check className="size-3.5 text-ok-700" aria-hidden />}
									{stage.label}
								</p>
								<p className="num truncate text-xs text-ink-600">{at ? fmtStamp(at) : index === stageIndex + 1 ? "Next" : ""}</p>
							</li>
						);
					})}
				</ol>
			</Card>

			{order && <DocFlow orderId={order.id} activeId={delivery.id} />}

			<Section title="Items and lots" padded={false}>
				<div className="overflow-x-auto">
					<table className="num w-full min-w-[560px] border-separate border-spacing-0 text-left">
						<thead>
							<tr>
								<th scope="col" className={th}>Item</th>
								<th scope="col" className={clsx(th, "text-right")}>Qty</th>
								<th scope="col" className={th}>Lot and expiry</th>
							</tr>
						</thead>
						<tbody>
							{delivery.lines.map((line) => {
								const product = store.productById.get(line.productId);
								return (
									<tr key={line.lineId}>
										<td className={clsx(td, "whitespace-normal!")}>
											<Link to={`/products/${line.productId}`} className="font-medium text-ink-900 hover:text-primary-800 hover:underline">
												{product?.name}
											</Link>
											<span className="block text-xs text-ink-600">{line.productId}</span>
										</td>
										<td className={clsx(td, "text-right font-medium")}>
											{num(line.qty)} {line.uom}
										</td>
										<td className={td}>
											<div className="flex flex-wrap gap-1.5">
												{line.lots.map((lot) => (
													<span key={lot.lot} className="rounded-md bg-ink-50 px-2 py-0.5 text-sm ring-1 ring-ink-200">
														{lot.lot} <span className="text-ink-600">exp {fmtDate(lot.expiry)}</span> · {num(lot.qty)} pcs
													</span>
												))}
												{!line.lots.length && <span className="text-sm text-ink-600">Assigned at dispatch</span>}
											</div>
										</td>
									</tr>
								);
							})}
						</tbody>
					</table>
				</div>
			</Section>

			<div className="grid gap-5 lg:grid-cols-2">
				<Section title="Shipping">
					<KeyValues
						columns={2}
						items={[
							{ label: "Ship to", value: customer ? `${customer.name}, ${customer.address}` : "" },
							{ label: "From", value: warehouse ? `${warehouse.name}, ${warehouse.city}` : "" },
							{ label: "Driver", value: delivery.driver ?? "Assigned at dispatch" },
							{ label: "Vehicle", value: delivery.vehicle ?? "Assigned at dispatch" },
							{ label: "Packages", value: num(delivery.packages) },
							{ label: "Weight", value: `${dec(delivery.weightKg)} kg` },
						]}
					/>
				</Section>
				<Section title="Proof of delivery">
					{delivery.pod ? (
						<div className="space-y-3">
							<div className="flex items-center gap-2">
								<Chip tone={delivery.pod.condition === "good" ? "done" : "hold"}>{delivery.pod.condition === "good" ? "Received in good condition" : "Received with exception"}</Chip>
							</div>
							<KeyValues
								columns={2}
								items={[
									{ label: "Received by", value: delivery.pod.receivedBy },
									{ label: "Signed at", value: fmtStamp(delivery.pod.at) },
								]}
							/>
							{delivery.pod.note && <p className="rounded-lg bg-hold-50 p-3 text-hold-800">{delivery.pod.note}</p>}
						</div>
					) : (
						<p className="text-ink-600">{delivery.status === "shipped" ? "On the road. The driver confirms receipt with the customer's name and condition." : "Recorded when the customer signs for the goods."}</p>
					)}
				</Section>
			</div>

			{dialog === "pack" && <PackDialog delivery={delivery} onClose={() => setDialog(null)} />}
			{dialog === "ship" && <ShipDialog delivery={delivery} onClose={() => setDialog(null)} />}
			{dialog === "pod" && <PodDialog delivery={delivery} onClose={() => setDialog(null)} />}
		</div>
	);
}

function PackDialog({ delivery, onClose }: { delivery: Delivery; onClose: () => void }) {
	const toast = useToast();
	const [packages, setPackages] = useState(delivery.packages);
	const [weight, setWeight] = useState(delivery.weightKg);
	return (
		<Dialog
			open
			onClose={onClose}
			size="sm"
			title={`Pack ${delivery.number}`}
			description="Confirm what goes on the truck. Weight is estimated from carton weights."
			footer={
				<>
					<Button variant="ghost" onClick={onClose}>
						Cancel
					</Button>
					<Button
						variant="primary"
						icon={<PackageCheck className="size-4" aria-hidden />}
						onClick={async () => {
							await toast.run(() => packDelivery(delivery.id, packages, weight), `${delivery.number} packed`, "Ready for dispatch.");
							onClose();
						}}
					>
						Confirm packing
					</Button>
				</>
			}
		>
			<div className="grid grid-cols-2 gap-4">
				<Field label="Packages">{(props) => <Input {...props} type="number" min={1} value={packages} onChange={(e) => setPackages(Math.max(1, Number(e.target.value) || 1))} className="num" />}</Field>
				<Field label="Weight (kg)">{(props) => <Input {...props} type="number" min={0} step={0.1} value={weight} onChange={(e) => setWeight(Number(e.target.value) || 0)} className="num" />}</Field>
			</div>
		</Dialog>
	);
}

function ShipDialog({ delivery, onClose }: { delivery: Delivery; onClose: () => void }) {
	const toast = useToast();
	const crews = DRIVERS[delivery.warehouseId];
	const [crew, setCrew] = useState(0);
	const chosen = crews[crew];
	return (
		<Dialog
			open
			onClose={onClose}
			size="sm"
			title={`Dispatch ${delivery.number}`}
			description="Stock leaves the warehouse now: on-hand and reservations drop by the shipped quantities, lot by lot."
			footer={
				<>
					<Button variant="ghost" onClick={onClose}>
						Cancel
					</Button>
					<Button
						variant="primary"
						icon={<Truck className="size-4" aria-hidden />}
						onClick={async () => {
							if (!chosen) return;
							await toast.run(() => shipDelivery(delivery.id, chosen.name, chosen.vehicle), `${delivery.number} dispatched`, `${chosen.name} is on the way.`);
							onClose();
						}}
					>
						Dispatch
					</Button>
				</>
			}
		>
			<Field label="Driver and vehicle">
				{(props) => (
					<Select {...props} value={crew} onChange={(e) => setCrew(Number(e.target.value))}>
						{crews.map((c, i) => (
							<option key={c.name} value={i}>
								{c.name}, {c.vehicle}
							</option>
						))}
					</Select>
				)}
			</Field>
		</Dialog>
	);
}

function PodDialog({ delivery, onClose }: { delivery: Delivery; onClose: () => void }) {
	const toast = useToast();
	const store = useStore();
	const contact = store.customerById.get(delivery.customerId)?.contacts[0];
	const [receivedBy, setReceivedBy] = useState(contact ? `${contact.name} (${contact.role.toLowerCase()})` : "");
	const [condition, setCondition] = useState<"good" | "exception">("good");
	const [note, setNote] = useState("");
	const [error, setError] = useState<string>();
	return (
		<Dialog
			open
			onClose={onClose}
			title={`Proof of delivery for ${delivery.number}`}
			description="What the driver records at the customer's door."
			footer={
				<>
					<Button variant="ghost" onClick={onClose}>
						Cancel
					</Button>
					<Button
						variant="success"
						icon={<ClipboardCheck className="size-4" aria-hidden />}
						onClick={async () => {
							if (!receivedBy.trim()) {
								setError("Enter the name of the person who signed");
								return;
							}
							if (condition === "exception" && !note.trim()) {
								setError("Describe the exception so finance and the customer see the same thing");
								return;
							}
							await toast.run(() => confirmDelivery(delivery.id, { receivedBy, condition, note }), `${delivery.number} delivered`, "Finance can now post the invoice.");
							onClose();
						}}
					>
						Confirm delivery
					</Button>
				</>
			}
		>
			<div className="space-y-4">
				<Field label="Received by" error={error && !receivedBy.trim() ? error : undefined}>
					{(props) => <Input {...props} value={receivedBy} onChange={(e) => { setReceivedBy(e.target.value); setError(undefined); }} />}
				</Field>
				<div>
					<p className="mb-1.5 text-sm font-medium text-ink-800">Condition</p>
					<Segmented label="Condition" value={condition} onChange={setCondition} options={[{ value: "good", label: "Good" }, { value: "exception", label: "With exception" }]} />
				</div>
				<Field label="Note" error={error && receivedBy.trim() ? error : undefined}>
					{(props) => <Textarea {...props} value={note} onChange={(e) => { setNote(e.target.value); setError(undefined); }} placeholder="For example: one carton dented, accepted by the store" />}
				</Field>
			</div>
		</Dialog>
	);
}
