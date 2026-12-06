import clsx from "clsx";
import { Boxes, ClipboardList, Package, Warehouse as WarehouseIcon } from "lucide-react";
import { useMemo } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Link, useParams } from "react-router";
import { DetailHeader, Section } from "../../components/Detail";
import { type Column, ListScreen, type StatusFilter } from "../../components/ListScreen";
import { WAREHOUSES } from "../../db/catalog";
import type { Category, CustomerGroup, Product, WarehouseId } from "../../db/types";
import { casesAndPieces, uomFactor } from "../../lib/calc";
import { AXIS, ChartTooltip, GRID, SERIES } from "../../lib/chart";
import { diffDays, fmtDate, monthKey, monthLabel, shiftMonth, TODAY } from "../../lib/dates";
import { num, pct, rp } from "../../lib/format";
import { saleFacts } from "../../lib/metrics";
import { ORDER_STATUS, type StatusInfo } from "../../lib/status";
import { useSession } from "../../state/session";
import { type Store, useStore } from "../../state/store";
import { ButtonLink } from "../../ui/Button";
import { Chip, StatusChip } from "../../ui/Chip";
import { Card, Empty, KeyValues, td, th } from "../../ui/kit";

const CATEGORIES: Category[] = ["Beverages", "Snacks", "Household", "Personal care"];
const GROUPS: { key: CustomerGroup; label: string; who: string }[] = [
	{ key: "retail", label: "Retail", who: "Minimarkets and grocery stores" },
	{ key: "wholesale", label: "Wholesale", who: "Wholesalers and sub-distributors" },
	{ key: "horeca", label: "Horeca", who: "Hotels, restaurants and cafes" },
];

/** Pieces free to sell in one warehouse: on hand less what confirmed orders have reserved. */
function freeStock(store: Store, productId: string, warehouseId: WarehouseId): number {
	const row = store.stockById.get(`${productId}@${warehouseId}`);
	return row ? row.onHand - row.reserved : 0;
}

function stockStatus(available: number, reorderPoint: number): StatusInfo {
	if (available <= 0) return { label: "Out of stock", tone: "bad" };
	if (available < reorderPoint) return { label: "Low", tone: "hold" };
	return { label: "In stock", tone: "ok" };
}

export function ProductsPage() {
	const { id } = useParams();
	const store = useStore();
	const products = useMemo(() => [...store.products].sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name)), [store.products]);
	const product = id ? store.productById.get(id) : undefined;

	const filters = useMemo<StatusFilter<Product>[]>(
		() => [
			{ key: "all", label: "All", test: () => true },
			...CATEGORIES.map((category) => ({ key: category.toLowerCase().replace(" ", "-"), label: category, test: (p: Product) => p.category === category })),
			{ key: "low", label: "Below reorder point", test: (p) => WAREHOUSES.some((w) => freeStock(store, p.id, w.id) < p.reorderPoint) },
		],
		[store],
	);

	const ctnPrice = (p: Product, group: CustomerGroup) => p.prices[group] * p.caseQty;
	const stockCell = (p: Product, warehouseId: WarehouseId) => {
		const free = freeStock(store, p.id, warehouseId);
		return <span className={clsx(free <= 0 ? "font-semibold text-bad-700" : free < p.reorderPoint ? "font-semibold text-hold-700" : "text-ink-900")}>{casesAndPieces(Math.max(0, free), p.caseQty)}</span>;
	};
	const lowChip = (p: Product) => {
		const worst = WAREHOUSES.map((w) => ({ w, free: freeStock(store, p.id, w.id) })).filter((x) => x.free < p.reorderPoint);
		if (!worst.length) return <Chip tone="ok">In stock</Chip>;
		const out = worst.some((x) => x.free <= 0);
		return <Chip tone={out ? "bad" : "hold"}>{`${out ? "Out" : "Low"} at ${worst.map((x) => x.w.id).join(", ")}`}</Chip>;
	};

	const columns: Column<Product>[] = [
		{
			key: "product",
			header: "Product",
			cell: (p) => (
				<span className="block max-w-[280px]">
					<span className="block truncate">{p.name}</span>
					<span className="num block text-xs font-normal text-ink-600">{p.sku}</span>
				</span>
			),
		},
		{ key: "brand", header: "Brand", hideBelow: "xl", cell: (p) => p.brand },
		{ key: "case", header: "Case", hideBelow: "xl", align: "right", cell: (p) => `${p.caseQty} pcs` },
		{ key: "retail", header: "Retail / ctn", align: "right", cell: (p) => rp(ctnPrice(p, "retail")) },
		{ key: "wholesale", header: "Wholesale / ctn", align: "right", hideBelow: "lg", cell: (p) => rp(ctnPrice(p, "wholesale")) },
		{ key: "horeca", header: "Horeca / ctn", align: "right", hideBelow: "lg", cell: (p) => rp(ctnPrice(p, "horeca")) },
		{ key: "ckr", header: "Free CKR", align: "right", cell: (p) => stockCell(p, "CKR") },
		{ key: "sda", header: "Free SDA", align: "right", cell: (p) => stockCell(p, "SDA") },
		{ key: "status", header: "Stock", cell: lowChip },
	];

	return (
		<ListScreen
			title="Products"
			description={`${num(store.products.length)} SKUs across four categories, with carton prices per customer group and free stock in both distribution centres.`}
			actions={
				<ButtonLink to="/inventory" icon={<WarehouseIcon className="size-4" aria-hidden />}>
					Inventory
				</ButtonLink>
			}
			items={products}
			getId={(p) => p.id}
			hrefFor={(p) => `/products/${p.id}`}
			basePath="/products"
			filters={filters}
			searchText={(p) => `${p.name} ${p.sku} ${p.brand} ${p.barcode}`}
			searchLabel="Search name, SKU, brand or barcode"
			emptyIcon={<Package className="size-5" aria-hidden />}
			selectedId={id}
			detail={id ? product ? <ProductDetail product={product} /> : <Missing id={id} /> : undefined}
			columns={columns}
			card={(p) => (
				<div>
					<div className="flex items-start justify-between gap-2">
						<span className="min-w-0 font-semibold text-ink-900">{p.name}</span>
						{lowChip(p)}
					</div>
					<p className="num mt-0.5 text-sm text-ink-600">
						{p.sku} · {p.brand} · {p.caseQty} pcs per ctn
					</p>
					<div className="num mt-2 grid grid-cols-3 gap-2 text-sm">
						<span>
							<span className="block text-ink-600">Retail / ctn</span>
							<span className="font-medium text-ink-900">{rp(ctnPrice(p, "retail"))}</span>
						</span>
						<span>
							<span className="block text-ink-600">Free CKR</span>
							{stockCell(p, "CKR")}
						</span>
						<span>
							<span className="block text-ink-600">Free SDA</span>
							{stockCell(p, "SDA")}
						</span>
					</div>
				</div>
			)}
		/>
	);
}

function Missing({ id }: { id: string }) {
	return (
		<Card>
			<Empty icon={<Package className="size-5" aria-hidden />} title={`Product ${id} is not in the catalogue`} body="It may have been removed when the demo data was reset." action={<ButtonLink to="/products">Back to products</ButtonLink>} />
		</Card>
	);
}

function ProductDetail({ product }: { product: Product }) {
	const store = useStore();
	const { visible } = useSession();
	const anyLow = WAREHOUSES.some((w) => freeStock(store, product.id, w.id) < product.reorderPoint);

	const sold = useMemo(() => {
		const current = monthKey(TODAY);
		const months = [-4, -3, -2, -1, 0].map((delta) => shiftMonth(current, delta));
		const byMonth = new Map(months.map((m) => [m, 0]));
		const facts = saleFacts(store, (doc) => doc.lines.some((line) => line.productId === product.id));
		for (const fact of facts) {
			if (fact.productId !== product.id) continue;
			const key = monthKey(fact.date);
			const total = byMonth.get(key);
			if (total !== undefined) byMonth.set(key, total + fact.pieces);
		}
		return months.map((m) => ({ month: monthLabel(m).slice(0, 3), label: monthLabel(m, true), pieces: byMonth.get(m) ?? 0 }));
	}, [store, product.id]);
	const soldTotal = sold.reduce((sum, m) => sum + m.pieces, 0);

	const recent = useMemo(
		() =>
			visible(store.orders)
				.filter((o) => o.lines.some((l) => l.productId === product.id))
				.slice(0, 8)
				.map((order) => {
					const pieces = order.lines.filter((l) => l.productId === product.id).reduce((sum, l) => sum + l.qty * uomFactor(product, l.uom), 0);
					return { order, pieces };
				}),
		[store.orders, visible, product],
	);

	return (
		<div className="space-y-5">
			<DetailHeader
				backTo="/products"
				backLabel="All products"
				kind={`${product.category} · ${product.brand}`}
				number={product.name}
				status={anyLow ? <Chip tone="hold">Below reorder point</Chip> : <Chip tone="ok">In stock</Chip>}
				meta={
					<span className="num">
						{product.sku} · {product.size} · {product.family}
					</span>
				}
				actions={[]}
			/>

			<div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
				<Section title="Units and handling">
					<div className="flex items-center gap-3 rounded-lg bg-primary-50 p-3 ring-1 ring-inset ring-primary-100">
						<Boxes className="size-6 shrink-0 text-primary-700" aria-hidden />
						<p className="num font-semibold text-primary-900">
							1 ctn = {product.caseQty} pcs
						</p>
					</div>
					<KeyValues
						className="num mt-4"
						items={[
							{ label: "Barcode (EAN)", value: product.barcode },
							{ label: "Weight per carton", value: `${product.weightKg.toLocaleString("id-ID")} kg` },
							{ label: "Shelf life", value: `${num(product.shelfLifeDays)} days` },
							{ label: "Reorder point", value: `${casesAndPieces(product.reorderPoint, product.caseQty)} per DC` },
							{ label: "Cost per pcs", value: rp(product.cost) },
							{ label: "Cost per ctn", value: rp(product.cost * product.caseQty) },
						]}
					/>
				</Section>

				<Section title="Price list" padded={false} action={<span className="text-sm text-ink-600">Before PPN</span>}>
					<div className="overflow-x-auto">
						<table className="num w-full border-separate border-spacing-0">
							<thead>
								<tr>
									<th scope="col" className={th}>Customer group</th>
									<th scope="col" className={clsx(th, "text-right")}>Per pcs</th>
									<th scope="col" className={clsx(th, "text-right")}>Per ctn</th>
									<th scope="col" className={clsx(th, "text-right")}>Margin</th>
								</tr>
							</thead>
							<tbody>
								{GROUPS.map((group) => {
									const price = product.prices[group.key];
									const margin = price > 0 ? (price - product.cost) / price : 0;
									return (
										<tr key={group.key}>
											<td className={td}>
												<span className="block font-medium text-ink-900">{group.label}</span>
												<span className="block text-xs text-ink-600">{group.who}</span>
											</td>
											<td className={clsx(td, "text-right")}>{rp(price)}</td>
											<td className={clsx(td, "text-right font-medium")}>{rp(price * product.caseQty)}</td>
											<td className={clsx(td, "text-right")}>
												<span className={clsx("font-semibold", margin < 0.08 ? "text-hold-700" : "text-ok-700")}>{pct(margin)}</span>
											</td>
										</tr>
									);
								})}
							</tbody>
						</table>
					</div>
				</Section>
			</div>

			<div className="grid gap-5 md:grid-cols-2">
				{WAREHOUSES.map((warehouse) => (
					<WarehouseStock key={warehouse.id} product={product} warehouseId={warehouse.id} name={warehouse.name} />
				))}
			</div>

			<div className="grid gap-5 lg:grid-cols-2">
				<Section title="Units sold per month" action={<span className="num text-sm text-ink-600">{casesAndPieces(Math.max(0, soldTotal), product.caseQty)} in 5 months</span>}>
					<div className="h-60" role="img" aria-label={`Units sold per month: ${sold.map((m) => `${m.label} ${num(m.pieces)} pcs`).join(", ")}`}>
						<ResponsiveContainer width="100%" height="100%">
							<BarChart data={sold} margin={{ top: 8, right: 4, bottom: 0, left: 0 }}>
								<CartesianGrid {...GRID} />
								<XAxis dataKey="month" {...AXIS} />
								<YAxis {...AXIS} width={48} tickFormatter={(value: number) => num(value)} />
								<Tooltip cursor={{ fill: "#F1F4F9" }} content={<ChartTooltip format={(value) => `${num(value)} pcs`} />} />
								<Bar dataKey="pieces" name="Units sold" fill={SERIES.primary} radius={[4, 4, 0, 0]} maxBarSize={44} />
							</BarChart>
						</ResponsiveContainer>
					</div>
					<p className="mt-2 text-sm text-ink-600">Invoiced pieces less returns credited, by invoice and credit note date.</p>
				</Section>

				<Section title="Recent orders with this item" padded={false}>
					{recent.length ? (
						<ul className="divide-y divide-ink-100">
							{recent.map(({ order, pieces }) => (
								<li key={order.id}>
									<Link to={`/orders/${order.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-ink-50 active:bg-ink-100 md:px-5">
										<span className="min-w-0 flex-1">
											<span className="num block font-medium text-primary-800">{order.number}</span>
											<span className="block truncate text-sm text-ink-600">
												{store.customerById.get(order.customerId)?.name ?? order.customerId} · <span className="num">{fmtDate(order.date)}</span>
											</span>
										</span>
										<span className="flex shrink-0 flex-col items-end gap-1">
											<span className="num text-sm font-medium text-ink-900">{casesAndPieces(pieces, product.caseQty)}</span>
											<StatusChip status={ORDER_STATUS[order.status]} />
										</span>
									</Link>
								</li>
							))}
						</ul>
					) : (
						<Empty className="py-8" icon={<ClipboardList className="size-5" aria-hidden />} title="No recent orders" body="No orders you can see include this product yet." />
					)}
				</Section>
			</div>
		</div>
	);
}

function WarehouseStock({ product, warehouseId, name }: { product: Product; warehouseId: WarehouseId; name: string }) {
	const store = useStore();
	const key = `${product.id}@${warehouseId}`;
	const row = store.stockById.get(key);
	const onHand = row?.onHand ?? 0;
	const reserved = row?.reserved ?? 0;
	const available = onHand - reserved;
	const lots = (store.lotsByKey.get(key) ?? []).filter((lot) => lot.qty > 0).sort((a, b) => a.expiry.localeCompare(b.expiry));
	const qty = (pieces: number) => casesAndPieces(pieces, product.caseQty);

	return (
		<Section title={name} padded={false} action={<StatusChip status={stockStatus(available, product.reorderPoint)} />}>
			<dl className="num grid grid-cols-2 gap-px bg-ink-100 lg:grid-cols-4">
				{[
					{ label: "On hand", value: qty(onHand) },
					{ label: "Reserved", value: qty(reserved) },
					{ label: "Available", value: qty(Math.max(0, available)), tone: available < product.reorderPoint ? "text-hold-700" : "text-ink-900" },
					{ label: "Reorder point", value: qty(product.reorderPoint) },
				].map((item) => (
					<div key={item.label} className="bg-white px-4 py-3 md:px-5">
						<dt className="text-sm text-ink-600">{item.label}</dt>
						<dd className={clsx("mt-0.5 font-semibold", item.tone ?? "text-ink-900")}>{item.value}</dd>
					</div>
				))}
			</dl>
			{lots.length ? (
				<div className="overflow-x-auto border-t border-ink-100">
					<table className="num w-full border-separate border-spacing-0">
						<thead>
							<tr>
								<th scope="col" className={th}>Lot</th>
								<th scope="col" className={th}>Expiry</th>
								<th scope="col" className={clsx(th, "text-right")}>Days left</th>
								<th scope="col" className={clsx(th, "text-right")}>Qty</th>
							</tr>
						</thead>
						<tbody>
							{lots.map((lot) => {
								const days = diffDays(lot.expiry, TODAY);
								return (
									<tr key={lot.id}>
										<td className={clsx(td, "font-medium")}>{lot.lot}</td>
										<td className={td}>{fmtDate(lot.expiry)}</td>
										<td className={clsx(td, "text-right")}>
											{days <= 0 ? <Chip tone="bad">Expired</Chip> : days < 60 ? <Chip tone="hold">{num(days)} days</Chip> : num(days)}
										</td>
										<td className={clsx(td, "text-right")}>{qty(lot.qty)}</td>
									</tr>
								);
							})}
						</tbody>
					</table>
				</div>
			) : (
				<p className="border-t border-ink-100 px-4 py-6 text-center text-ink-600 md:px-5">No lots in this warehouse</p>
			)}
		</Section>
	);
}
