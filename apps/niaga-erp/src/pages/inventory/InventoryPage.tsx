import clsx from "clsx";
import { ArrowRight, ArrowRightLeft, ChevronRight, Download, PackageCheck, PackageSearch, Search, ShoppingBag, Trash2, Truck, Warehouse as WarehouseIcon } from "lucide-react";
import { type FormEvent, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { Combobox } from "../../components/Combobox";
import { Section } from "../../components/Detail";
import { createTransfer, receiveTransfer } from "../../db/actions";
import { WAREHOUSES } from "../../db/catalog";
import type { Product, Transfer, WarehouseId } from "../../db/types";
import { casesAndPieces } from "../../lib/calc";
import { downloadCsv } from "../../lib/csv";
import { fmtDate, fmtStamp, TODAY } from "../../lib/dates";
import { num, plural, rpShort } from "../../lib/format";
import { type StatusInfo, TRANSFER_STATUS } from "../../lib/status";
import { useGuard } from "../../state/guard";
import { type Store, useStore } from "../../state/store";
import { Button, ButtonLink } from "../../ui/Button";
import { Chip, StatusChip } from "../../ui/Chip";
import { Dialog } from "../../ui/Dialog";
import { Field, Input, Select, Textarea } from "../../ui/Field";
import { Card, Empty, PageHeader, Segmented, TabLinks, td, th } from "../../ui/kit";
import { useToast } from "../../ui/Toast";

const WAREHOUSE_NAME: Record<WarehouseId, string> = { CKR: "Cikarang DC", SDA: "Sidoarjo DC" };
const OTHER: Record<WarehouseId, WarehouseId> = { CKR: "SDA", SDA: "CKR" };
const PAGE = 60;

interface TransferDraft {
	from: WarehouseId;
	lines: { productId: string; ctn: number }[];
	note: string;
}

/** Pieces free to move or sell: on hand less what confirmed orders have reserved. */
function freeStock(store: Store, productId: string, warehouseId: WarehouseId): number {
	const row = store.stockById.get(`${productId}@${warehouseId}`);
	return row ? row.onHand - row.reserved : 0;
}

function stockStatus(available: number, reorderPoint: number): StatusInfo {
	if (available <= 0) return { label: "Out", tone: "bad" };
	if (available < reorderPoint) return { label: "Low", tone: "hold" };
	return { label: "In stock", tone: "ok" };
}

interface Suggestion {
	key: string;
	product: Product;
	warehouseId: WarehouseId;
	available: number;
	suggestedCtn: number;
	/** Set when the other DC holds more than twice its reorder point, so a transfer can cover the gap. */
	source?: WarehouseId;
	transferCtn: number;
}

/** Rows below the reorder point, with cartons that bring free stock back to twice the reorder point. */
function reorderSuggestions(store: Store): Suggestion[] {
	const list: Suggestion[] = [];
	for (const product of store.products) {
		for (const warehouse of WAREHOUSES) {
			const available = freeStock(store, product.id, warehouse.id);
			if (available >= product.reorderPoint) continue;
			const target = product.reorderPoint * 2;
			const suggestedCtn = Math.max(1, Math.ceil((target - Math.max(0, available)) / product.caseQty));
			const other = OTHER[warehouse.id];
			const spare = Math.floor((freeStock(store, product.id, other) - target) / product.caseQty);
			list.push({
				key: `${product.id}@${warehouse.id}`,
				product,
				warehouseId: warehouse.id,
				available,
				suggestedCtn,
				source: spare >= 1 ? other : undefined,
				transferCtn: spare >= 1 ? Math.min(suggestedCtn, spare) : 0,
			});
		}
	}
	return list.sort((a, b) => a.available / a.product.reorderPoint - b.available / b.product.reorderPoint || a.product.name.localeCompare(b.product.name));
}

export function InventoryPage() {
	const { tab } = useParams();
	const store = useStore();
	const { guard } = useGuard();
	const [draft, setDraft] = useState<TransferDraft | null>(null);
	const suggestions = useMemo(() => reorderSuggestions(store), [store]);
	const inTransit = store.transfers.filter((t) => t.status === "in_transit").length;
	const openTransfer = (next?: TransferDraft) => guard("transfer", () => setDraft(next ?? { from: "CKR", lines: [], note: "" }));

	return (
		<div className="space-y-5">
			<PageHeader
				title="Inventory"
				description="Free stock in Cikarang and Sidoarjo, transfers between the two DCs and what to replenish next."
				actions={
					<Button variant="primary" icon={<ArrowRightLeft className="size-4" aria-hidden />} onClick={() => openTransfer()}>
						New transfer
					</Button>
				}
			/>
			<TabLinks
				label="Inventory views"
				tabs={[
					{ to: "/inventory", label: "Stock", end: true },
					{ to: "/inventory/transfers", label: "Transfers", count: inTransit || undefined },
					{ to: "/inventory/reorder", label: "Reorder suggestions", count: suggestions.length },
				]}
			/>
			{tab === undefined ? (
				<StockTab />
			) : tab === "transfers" ? (
				<TransfersTab />
			) : tab === "reorder" ? (
				<ReorderTab suggestions={suggestions} onTransfer={openTransfer} />
			) : (
				<Card>
					<Empty icon={<PackageSearch className="size-5" aria-hidden />} title="This inventory view does not exist" body="Choose Stock, Transfers or Reorder suggestions above." action={<ButtonLink to="/inventory">Back to stock</ButtonLink>} />
				</Card>
			)}
			{draft && <TransferDialog draft={draft} onClose={() => setDraft(null)} />}
		</div>
	);
}

function Kpi({ label, value, hint, tone }: { label: string; value: string; hint: string; tone?: "hold" }) {
	return (
		<Card as="div" className="p-4">
			<p className="text-sm text-ink-600">{label}</p>
			<p className={clsx("num mt-1 text-metric font-semibold", tone === "hold" ? "text-hold-700" : "text-ink-900")}>{value}</p>
			<p className="mt-1 text-sm text-ink-600">{hint}</p>
		</Card>
	);
}

type WarehouseFilter = "all" | WarehouseId;
type StatusFilter = "all" | "low" | "out";

interface StockLine {
	key: string;
	product: Product;
	warehouseId: WarehouseId;
	onHand: number;
	reserved: number;
	available: number;
	status: StatusInfo;
}

function StockTab() {
	const store = useStore();
	const [warehouse, setWarehouse] = useState<WarehouseFilter>("all");
	const [status, setStatus] = useState<StatusFilter>("all");
	const [query, setQuery] = useState("");
	const [limit, setLimit] = useState(PAGE);

	const rows = useMemo(() => {
		const list: StockLine[] = [];
		for (const product of [...store.products].sort((a, b) => a.name.localeCompare(b.name))) {
			for (const w of WAREHOUSES) {
				if (warehouse !== "all" && w.id !== warehouse) continue;
				const row = store.stockById.get(`${product.id}@${w.id}`);
				const onHand = row?.onHand ?? 0;
				const reserved = row?.reserved ?? 0;
				const available = onHand - reserved;
				list.push({ key: `${product.id}@${w.id}`, product, warehouseId: w.id, onHand, reserved, available, status: stockStatus(available, product.reorderPoint) });
			}
		}
		return list;
	}, [store.products, store.stockById, warehouse]);

	const kpis = useMemo(() => {
		const stocked = new Set<string>();
		let value = 0;
		let reservedValue = 0;
		let below = 0;
		for (const row of rows) {
			if (row.onHand > 0) stocked.add(row.product.id);
			value += row.onHand * row.product.cost;
			reservedValue += row.reserved * row.product.cost;
			if (row.available < row.product.reorderPoint) below += 1;
		}
		return { skus: stocked.size, value, reservedValue, below };
	}, [rows]);

	const filtered = useMemo(() => {
		const q = query.trim().toLowerCase();
		return rows.filter(
			(row) =>
				(status === "all" || (status === "out" ? row.available <= 0 : row.available < row.product.reorderPoint)) &&
				(!q || `${row.product.name} ${row.product.sku} ${row.product.brand}`.toLowerCase().includes(q)),
		);
	}, [rows, status, query]);
	const shown = filtered.slice(0, limit);
	const qty = (pieces: number, caseQty: number) => casesAndPieces(Math.max(0, pieces), caseQty);

	return (
		<div className="space-y-5">
			<div className="scroll-thin -mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
				<Segmented
					label="Warehouse"
					value={warehouse}
					onChange={(next) => {
						setWarehouse(next);
						setLimit(PAGE);
					}}
					options={[
						{ value: "all", label: "All" },
						{ value: "CKR", label: "Cikarang DC" },
						{ value: "SDA", label: "Sidoarjo DC" },
					]}
				/>
			</div>

			<div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
				<Kpi label="SKUs in stock" value={num(kpis.skus)} hint={`of ${num(store.products.length)} in the catalogue`} />
				<Kpi label="Stock value at cost" value={rpShort(kpis.value)} hint="On hand, before PPN" />
				<Kpi label="Reserved value" value={rpShort(kpis.reservedValue)} hint="Held for confirmed orders" />
				<Kpi label="Below reorder point" value={num(kpis.below)} hint={warehouse === "all" ? "Item and DC pairs" : `Items at ${WAREHOUSE_NAME[warehouse]}`} tone={kpis.below > 0 ? "hold" : undefined} />
			</div>

			<div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
				<Segmented
					label="Stock status"
					value={status}
					onChange={(next) => {
						setStatus(next);
						setLimit(PAGE);
					}}
					options={[
						{ value: "all", label: "All statuses" },
						{ value: "low", label: "Low or out" },
						{ value: "out", label: "Out" },
					]}
				/>
				<label className="relative block lg:w-72">
					<span className="sr-only">Search product, SKU or brand</span>
					<Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-500" aria-hidden />
					<input
						type="search"
						value={query}
						onChange={(event) => {
							setQuery(event.target.value);
							setLimit(PAGE);
						}}
						placeholder="Search product, SKU or brand"
						className="h-11 w-full rounded-lg bg-white pl-9 pr-3 text-base ring-1 ring-inset ring-ink-200 placeholder:text-ink-500 hover:ring-ink-300 focus:outline-none focus:ring-2 focus:ring-primary-600 md:h-9 md:text-sm"
					/>
				</label>
			</div>

			<Card as="div" className="overflow-hidden">
				{shown.length ? (
					<>
						<div className="hidden overflow-x-auto md:block">
							<table className="num w-full border-separate border-spacing-0">
								<thead>
									<tr>
										<th scope="col" className={th}>Product</th>
										<th scope="col" className={th}>Warehouse</th>
										<th scope="col" className={clsx(th, "text-right")}>On hand</th>
										<th scope="col" className={clsx(th, "hidden text-right lg:table-cell")}>Reserved</th>
										<th scope="col" className={clsx(th, "text-right")}>Available</th>
										<th scope="col" className={clsx(th, "hidden text-right lg:table-cell")}>Reorder point</th>
										<th scope="col" className={th}>Status</th>
									</tr>
								</thead>
								<tbody>
									{shown.map((row) => (
										<tr key={row.key} className="hover:bg-primary-50/50">
											<td className={td}>
												<Link to={`/products/${row.product.id}`} className="block max-w-[300px] truncate font-medium text-primary-800 hover:underline">
													{row.product.name}
												</Link>
												<span className="block text-xs text-ink-600">{row.product.sku}</span>
											</td>
											<td className={td}>{WAREHOUSE_NAME[row.warehouseId]}</td>
											<td className={clsx(td, "text-right")}>{qty(row.onHand, row.product.caseQty)}</td>
											<td className={clsx(td, "hidden text-right text-ink-700 lg:table-cell")}>{qty(row.reserved, row.product.caseQty)}</td>
											<td className={clsx(td, "text-right font-semibold", row.status.tone === "bad" ? "text-bad-700" : row.status.tone === "hold" ? "text-hold-700" : "text-ink-900")}>{qty(row.available, row.product.caseQty)}</td>
											<td className={clsx(td, "hidden text-right text-ink-700 lg:table-cell")}>{qty(row.product.reorderPoint, row.product.caseQty)}</td>
											<td className={td}>
												<StatusChip status={row.status} />
											</td>
										</tr>
									))}
								</tbody>
							</table>
						</div>
						<ul className="divide-y divide-ink-100 md:hidden">
							{shown.map((row) => (
								<li key={row.key}>
									<Link to={`/products/${row.product.id}`} className="block px-4 py-3 active:bg-ink-100">
										<span className="flex items-start justify-between gap-2">
											<span className="min-w-0 font-semibold text-ink-900">{row.product.name}</span>
											<StatusChip status={row.status} />
										</span>
										<span className="num mt-0.5 block text-sm text-ink-600">
											{row.product.sku} · {WAREHOUSE_NAME[row.warehouseId]}
										</span>
										<span className="num mt-2 grid grid-cols-3 gap-2 text-sm">
											<span>
												<span className="block text-ink-600">Available</span>
												<span className="font-semibold text-ink-900">{qty(row.available, row.product.caseQty)}</span>
											</span>
											<span>
												<span className="block text-ink-600">On hand</span>
												{qty(row.onHand, row.product.caseQty)}
											</span>
											<span>
												<span className="block text-ink-600">Reorder at</span>
												{qty(row.product.reorderPoint, row.product.caseQty)}
											</span>
										</span>
									</Link>
								</li>
							))}
						</ul>
						{filtered.length > shown.length && (
							<div className="flex justify-center border-t border-ink-100 p-3">
								<button type="button" onClick={() => setLimit((n) => n + PAGE)} className="h-11 rounded-lg px-4 font-medium text-primary-700 hover:bg-primary-50 md:h-9">
									Show {Math.min(PAGE, filtered.length - shown.length)} more of {filtered.length - shown.length}
								</button>
							</div>
						)}
					</>
				) : (
					<Empty icon={<PackageSearch className="size-5" aria-hidden />} title="No stock lines match" body={query ? `Nothing in this view matches "${query}".` : "No items have this status right now."} />
				)}
			</Card>
		</div>
	);
}

type TransferFilter = "all" | Transfer["status"];

function TransfersTab() {
	const store = useStore();
	const toast = useToast();
	const { guard } = useGuard();
	const [filter, setFilter] = useState<TransferFilter>("all");
	const [expanded, setExpanded] = useState<string | null>(null);
	const [receiving, setReceiving] = useState<string | null>(null);
	const list = store.transfers.filter((t) => filter === "all" || t.status === filter);

	const receive = (transfer: Transfer) =>
		guard("transfer", async () => {
			setReceiving(transfer.id);
			await toast.run(
				() => receiveTransfer(transfer.id),
				`${transfer.number} received at ${WAREHOUSE_NAME[transfer.to]}`,
				(count) => (count > 0 ? `Stock reserved for ${plural(count, "backordered order")}` : "No backordered orders were waiting for these items"),
			);
			setReceiving(null);
		});

	return (
		<div className="space-y-4">
			<div className="scroll-thin -mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
				<Segmented
					label="Transfer status"
					value={filter}
					onChange={setFilter}
					options={[
						{ value: "all", label: `All (${store.transfers.length})` },
						{ value: "in_transit", label: `In transit (${store.transfers.filter((t) => t.status === "in_transit").length})` },
						{ value: "received", label: `Received (${store.transfers.filter((t) => t.status === "received").length})` },
					]}
				/>
			</div>
			<Card as="div" className="overflow-hidden">
				{list.length ? (
					<ul className="divide-y divide-ink-100">
						{list.map((transfer) => {
							const open = expanded === transfer.id;
							const cartons = transfer.lines.reduce((sum, line) => sum + line.qty / (store.productById.get(line.productId)?.caseQty ?? 1), 0);
							return (
								<li key={transfer.id}>
									<div className="flex flex-col gap-2 px-4 py-3 md:flex-row md:items-center md:gap-4 md:px-5">
										<button
											type="button"
											aria-expanded={open}
											aria-controls={`transfer-${transfer.id}`}
											onClick={() => setExpanded(open ? null : transfer.id)}
											className="flex min-h-11 min-w-0 flex-1 items-center gap-3 rounded-md text-left"
										>
											<ChevronRight className={clsx("size-4 shrink-0 text-ink-500 transition-transform duration-150", open && "rotate-90")} aria-hidden />
											<span className="min-w-0 flex-1 md:grid md:grid-cols-[150px_110px_minmax(0,1fr)_140px] md:items-center md:gap-4">
												<span className="num block font-semibold text-ink-900">{transfer.number}</span>
												<span className="num block text-sm text-ink-600 md:text-base md:text-ink-800">{fmtDate(transfer.date)}</span>
												<span className="flex items-center gap-1.5 text-ink-800">
													{WAREHOUSE_NAME[transfer.from]}
													<ArrowRight className="size-4 text-ink-500" aria-label="to" />
													{WAREHOUSE_NAME[transfer.to]}
												</span>
												<span className="num block text-sm text-ink-600">
													{plural(transfer.lines.length, "item")}, {num(Math.round(cartons))} ctn
												</span>
											</span>
										</button>
										<div className="flex items-center justify-between gap-2 pl-7 md:justify-end md:pl-0">
											<StatusChip status={TRANSFER_STATUS[transfer.status]} />
											{transfer.status === "in_transit" ? (
												<Button variant="success" icon={<PackageCheck className="size-4" aria-hidden />} loading={receiving === transfer.id} onClick={() => receive(transfer)}>
													Receive
												</Button>
											) : (
												<span className="num text-sm text-ink-600">{fmtStamp(transfer.receivedAt)}</span>
											)}
										</div>
									</div>
									{open && (
										<div id={`transfer-${transfer.id}`} className="border-t border-ink-100 bg-ink-50/60 px-4 py-3 md:px-5 md:pl-12">
											{transfer.note && <p className="mb-2 text-ink-700">{transfer.note}</p>}
											<ul className="divide-y divide-ink-200/70">
												{transfer.lines.map((line) => {
													const product = store.productById.get(line.productId);
													return (
														<li key={line.productId} className="flex flex-col gap-1 py-2 md:flex-row md:items-center md:gap-4">
															<Link to={`/products/${line.productId}`} className="min-w-0 flex-1 truncate font-medium text-primary-800 hover:underline">
																{product?.name ?? line.productId}
															</Link>
															<span className="num text-sm text-ink-600">{line.lots.map((lot) => `${lot.lot} exp ${fmtDate(lot.expiry)}`).join(", ")}</span>
															<span className="num font-medium text-ink-900 md:w-36 md:text-right">{casesAndPieces(line.qty, product?.caseQty ?? 1)}</span>
														</li>
													);
												})}
											</ul>
										</div>
									)}
								</li>
							);
						})}
					</ul>
				) : (
					<Empty icon={<Truck className="size-5" aria-hidden />} title="No transfers here" body="Transfers you create move free stock between Cikarang and Sidoarjo and arrive as in transit." />
				)}
			</Card>
		</div>
	);
}

function ReorderTab({ suggestions, onTransfer }: { suggestions: Suggestion[]; onTransfer: (draft: TransferDraft) => void }) {
	const exportCsv = () =>
		downloadCsv(
			`reorder-suggestions-${TODAY}.csv`,
			["SKU", "Product", "Warehouse", "Available pcs", "Reorder point pcs", "Suggested ctn", "Pcs per ctn", "Source"],
			suggestions.map((s) => [
				s.product.sku,
				s.product.name,
				WAREHOUSE_NAME[s.warehouseId],
				Math.max(0, s.available),
				s.product.reorderPoint,
				s.suggestedCtn,
				s.product.caseQty,
				s.source ? `Transfer from ${WAREHOUSE_NAME[s.source]}` : "Purchase from principal",
			]),
		);

	return (
		<div className="space-y-5">
			<div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
				<p className="max-w-2xl text-ink-600">Items whose free stock is under the reorder point. Suggested quantities bring free stock back to twice the reorder point; a transfer is proposed when the other DC can spare it.</p>
				<Button icon={<Download className="size-4" aria-hidden />} onClick={exportCsv} disabled={!suggestions.length}>
					Export CSV
				</Button>
			</div>
			{WAREHOUSES.map((warehouse) => {
				const rows = suggestions.filter((s) => s.warehouseId === warehouse.id);
				const transferable = rows.filter((s) => s.source);
				const other = OTHER[warehouse.id];
				const draftFor = (items: Suggestion[]): TransferDraft => ({
					from: other,
					lines: items.map((s) => ({ productId: s.product.id, ctn: s.transferCtn })),
					note: `Replenish ${warehouse.name} below reorder point`,
				});
				return (
					<Section
						key={warehouse.id}
						title={`${warehouse.name}: ${plural(rows.length, "item")}`}
						padded={false}
						action={
							transferable.length > 1 ? (
								<Button variant="quiet" icon={<ArrowRightLeft className="size-4" aria-hidden />} onClick={() => onTransfer(draftFor(transferable))}>
									Transfer {transferable.length}
									<span className="hidden sm:inline">from {WAREHOUSE_NAME[other]}</span>
								</Button>
							) : undefined
						}
					>
						{rows.length ? (
							<>
								<div className="hidden overflow-x-auto md:block">
									<table className="num w-full border-separate border-spacing-0">
										<thead>
											<tr>
												<th scope="col" className={th}>Product</th>
												<th scope="col" className={clsx(th, "text-right")}>Available</th>
												<th scope="col" className={clsx(th, "hidden text-right lg:table-cell")}>Reorder point</th>
												<th scope="col" className={clsx(th, "text-right")}>Suggested</th>
												<th scope="col" className={th}>Source</th>
											</tr>
										</thead>
										<tbody>
											{rows.map((s) => (
												<tr key={s.key}>
													<td className={td}>
														<Link to={`/products/${s.product.id}`} className="block max-w-[280px] truncate font-medium text-primary-800 hover:underline">
															{s.product.name}
														</Link>
														<span className="block text-xs text-ink-600">{s.product.sku}</span>
													</td>
													<td className={clsx(td, "text-right font-semibold", s.available <= 0 ? "text-bad-700" : "text-hold-700")}>{casesAndPieces(Math.max(0, s.available), s.product.caseQty)}</td>
													<td className={clsx(td, "hidden text-right text-ink-700 lg:table-cell")}>{casesAndPieces(s.product.reorderPoint, s.product.caseQty)}</td>
													<td className={clsx(td, "text-right font-medium")}>{num(s.suggestedCtn)} ctn</td>
													<td className={td}>
														<SourceAction suggestion={s} onTransfer={() => onTransfer(draftFor([s]))} />
													</td>
												</tr>
											))}
										</tbody>
									</table>
								</div>
								<ul className="divide-y divide-ink-100 md:hidden">
									{rows.map((s) => (
										<li key={s.key} className="px-4 py-3">
											<div className="flex items-start justify-between gap-2">
												<Link to={`/products/${s.product.id}`} className="min-w-0 font-semibold text-ink-900">
													{s.product.name}
												</Link>
												<span className="num shrink-0 font-semibold text-ink-900">{num(s.suggestedCtn)} ctn</span>
											</div>
											<p className="num mt-0.5 text-sm text-ink-600">
												Free <span className={clsx("font-medium", s.available <= 0 ? "text-bad-700" : "text-hold-700")}>{casesAndPieces(Math.max(0, s.available), s.product.caseQty)}</span> of {casesAndPieces(s.product.reorderPoint, s.product.caseQty)} reorder point
											</p>
											<div className="mt-2">
												<SourceAction suggestion={s} onTransfer={() => onTransfer(draftFor([s]))} />
											</div>
										</li>
									))}
								</ul>
							</>
						) : (
							<Empty className="py-8" icon={<WarehouseIcon className="size-5" aria-hidden />} title="Nothing to reorder" body={`Every item at ${warehouse.name} is at or above its reorder point.`} />
						)}
					</Section>
				);
			})}
		</div>
	);
}

function SourceAction({ suggestion, onTransfer }: { suggestion: Suggestion; onTransfer: () => void }) {
	if (!suggestion.source) {
		return (
			<Chip tone="neutral" dot={false} className="gap-1.5">
				<ShoppingBag className="size-3.5" aria-hidden />
				Purchase from principal
			</Chip>
		);
	}
	return (
		<Button variant="secondary" icon={<ArrowRightLeft className="size-4" aria-hidden />} onClick={onTransfer}>
			Transfer from {WAREHOUSE_NAME[suggestion.source]}
		</Button>
	);
}

function TransferDialog({ draft, onClose }: { draft: TransferDraft; onClose: () => void }) {
	const store = useStore();
	const toast = useToast();
	const { guard } = useGuard();
	const navigate = useNavigate();
	const [from, setFrom] = useState<WarehouseId>(draft.from);
	const [lines, setLines] = useState(() => draft.lines.map((line) => ({ productId: line.productId, ctn: String(line.ctn) })));
	const [note, setNote] = useState(draft.note);
	const [touched, setTouched] = useState(false);
	const [busy, setBusy] = useState(false);
	const to = OTHER[from];

	const candidates = useMemo(
		() => store.products.filter((p) => !lines.some((line) => line.productId === p.id) && freeStock(store, p.id, from) >= p.caseQty),
		[store, lines, from],
	);

	const rows = lines.map((line) => {
		const product = store.productById.get(line.productId);
		const caseQty = product?.caseQty ?? 1;
		const free = freeStock(store, line.productId, from);
		const ctn = Number(line.ctn);
		const pieces = Number.isInteger(ctn) && ctn > 0 ? ctn * caseQty : 0;
		const error = !pieces ? "Enter whole cartons, at least 1" : pieces > free ? `Only ${casesAndPieces(Math.max(0, free), caseQty)} free at ${WAREHOUSE_NAME[from]}` : undefined;
		return { ...line, product, caseQty, free, ctn, pieces, error };
	});
	const totalCtn = rows.reduce((sum, row) => sum + (row.pieces ? row.ctn : 0), 0);
	const invalid = !rows.length || rows.some((row) => row.error);

	const updateLine = (productId: string, ctn: string) => setLines((list) => list.map((line) => (line.productId === productId ? { ...line, ctn } : line)));

	const submit = (event: FormEvent) => {
		event.preventDefault();
		setTouched(true);
		if (invalid) return;
		guard("transfer", async () => {
			setBusy(true);
			const number = await toast.run(
				() => createTransfer({ from, to, note, lines: rows.map((row) => ({ productId: row.productId, qty: row.pieces })) }),
				(created) => `Transfer ${created} created`,
				`${plural(totalCtn, "carton")} on the way from ${WAREHOUSE_NAME[from]} to ${WAREHOUSE_NAME[to]}`,
			);
			setBusy(false);
			if (number) {
				onClose();
				navigate("/inventory/transfers");
			}
		});
	};

	return (
		<Dialog
			open
			onClose={onClose}
			size="lg"
			title="New stock transfer"
			description="Stock leaves the source DC now, first expiry first out, and arrives as in transit until the destination receives it."
			footer={
				<>
					<span className="num mr-auto text-sm text-ink-600">{totalCtn ? `${plural(totalCtn, "carton")} in ${plural(rows.length, "line")}` : "No items yet"}</span>
					<Button variant="ghost" onClick={onClose}>
						Cancel
					</Button>
					<Button variant="primary" type="submit" form="transfer-form" loading={busy} icon={<Truck className="size-4" aria-hidden />}>
						Create transfer
					</Button>
				</>
			}
		>
			<form id="transfer-form" onSubmit={submit} noValidate className="space-y-5">
				<div className="grid grid-cols-2 gap-3">
					<Field label="From">
						{(props) => (
							<Select {...props} value={from} onChange={(event) => setFrom(event.target.value as WarehouseId)}>
								{WAREHOUSES.map((w) => (
									<option key={w.id} value={w.id}>
										{w.name}
									</option>
								))}
							</Select>
						)}
					</Field>
					<Field label="To">
						{(props) => (
							<Select {...props} value={to} onChange={(event) => setFrom(OTHER[event.target.value as WarehouseId])}>
								{WAREHOUSES.map((w) => (
									<option key={w.id} value={w.id}>
										{w.name}
									</option>
								))}
							</Select>
						)}
					</Field>
				</div>

				<Combobox
					label="Add a product"
					items={candidates}
					getKey={(p) => p.id}
					getText={(p) => `${p.name} · ${p.sku}`}
					placeholder={`Search items with free stock at ${WAREHOUSE_NAME[from]}`}
					clearOnSelect
					error={touched && !rows.length ? "Add at least one item to transfer" : undefined}
					onSelect={(p) => setLines((list) => [...list, { productId: p.id, ctn: "1" }])}
					render={(p) => (
						<span className="flex items-center justify-between gap-3">
							<span className="min-w-0">
								<span className="block truncate font-medium text-ink-900">{p.name}</span>
								<span className="num block text-xs text-ink-600">{p.sku}</span>
							</span>
							<span className="num shrink-0 text-sm text-ink-700">{casesAndPieces(freeStock(store, p.id, from), p.caseQty)} free</span>
						</span>
					)}
				/>

				{rows.length > 0 && (
					<ul className="divide-y divide-ink-100 rounded-lg ring-1 ring-ink-200">
						{rows.map((row) => (
							<li key={row.productId} className="flex flex-col gap-3 p-3 sm:flex-row sm:items-start">
								<div className="min-w-0 flex-1">
									<p className="font-medium text-ink-900">{row.product?.name ?? row.productId}</p>
									<p className="num text-sm text-ink-600">
										{row.product?.sku} · {casesAndPieces(Math.max(0, row.free), row.caseQty)} free at {WAREHOUSE_NAME[from]}
									</p>
								</div>
								<div className="flex items-start gap-2">
									<Field
										className="w-32"
										label={
											<>
												Cartons<span className="sr-only"> of {row.product?.name ?? row.productId}</span>
											</>
										}
										hint={row.pieces ? `${num(row.pieces)} pcs` : undefined}
										error={touched || row.pieces > row.free ? row.error : undefined}
									>
										{(props) => <Input {...props} type="number" inputMode="numeric" min={1} step={1} value={row.ctn} onChange={(event) => updateLine(row.productId, event.target.value)} className="num text-right" />}
									</Field>
									<Button
										size="icon"
										variant="ghost"
										className="mt-6"
										aria-label={`Remove ${row.product?.name ?? row.productId}`}
										onClick={() => setLines((list) => list.filter((line) => line.productId !== row.productId))}
									>
										<Trash2 className="size-4" aria-hidden />
									</Button>
								</div>
							</li>
						))}
					</ul>
				)}

				<Field label="Note" hint="Shown on the transfer and the receiving screen">
					{(props) => <Textarea {...props} value={note} onChange={(event) => setNote(event.target.value)} placeholder="Reason or truck details" />}
				</Field>
			</form>
		</Dialog>
	);
}
