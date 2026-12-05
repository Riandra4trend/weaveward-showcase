import { ChevronRight, Coffee, Package, Pencil, SearchX, ShoppingBag, TrendingUp } from "lucide-react";
import { useMemo, useState } from "react";
import { useCatalog } from "../../db/hooks";
import type { Product } from "../../db/schema";
import { pct, rp } from "../../lib/format";
import { unitCost } from "../../lib/pricing";
import { Badge, Button, Card, clsx, EmptyState, IconButton, MQ, ProductThumb, SearchInput, Segmented, Stat, useMediaQuery } from "../../ui/primitives";
import { Chip, ChipRow, ListSkeleton, TableFrame, TD, TH, THead, TR } from "../inventory/common";
import { marginTone, ProductEditor } from "./ProductEditor";

type KindFilter = "all" | "menu" | "retail";

interface Row {
	product: Product;
	cost: number;
	margin: number;
}

export function ProductsTab({ createOpen, onCreateClose }: { createOpen: boolean; onCreateClose: () => void }) {
	const catalog = useCatalog();
	const md = useMediaQuery(MQ.md);
	const [query, setQuery] = useState("");
	const [kind, setKind] = useState<KindFilter>("all");
	const [categoryId, setCategoryId] = useState("all");
	const [editing, setEditing] = useState<Product | null>(null);

	const rows = useMemo<Row[]>(() => {
		const ctx = { ingredients: catalog.ingredientMap, modifierGroups: catalog.groupMap };
		const order = new Map(catalog.categories.map((category, index) => [category.id, index]));
		return catalog.products
			.map((product) => {
				const cost = unitCost(product, { modifiers: [] }, ctx);
				return { product, cost, margin: product.price > 0 ? (product.price - cost) / product.price : 0 };
			})
			.sort((a, b) => (order.get(a.product.categoryId) ?? 99) - (order.get(b.product.categoryId) ?? 99) || a.product.name.localeCompare(b.product.name));
	}, [catalog]);

	const needle = query.trim().toLowerCase();
	const byKind = rows.filter((row) => kind === "all" || row.product.kind === kind);
	const visible = byKind.filter(
		({ product }) =>
			(categoryId === "all" || product.categoryId === categoryId) &&
			(!needle || product.name.toLowerCase().includes(needle) || product.sku.toLowerCase().includes(needle) || product.barcode.includes(needle)),
	);
	const chipCategories = catalog.categories.filter((category) => kind === "all" || category.kind === kind);

	const active = rows.filter((row) => row.product.active);
	const menu = active.filter((row) => row.product.kind === "menu");
	const retail = active.filter((row) => row.product.kind === "retail");
	const average = (list: Row[]) => (list.length ? list.reduce((sum, row) => sum + row.margin, 0) / list.length : 0);
	const lowest = [...active].sort((a, b) => a.margin - b.margin)[0];

	const clearFilters = () => {
		setQuery("");
		setKind("all");
		setCategoryId("all");
	};

	if (!catalog.ready) {
		return (
			<Card className="mt-5">
				<ListSkeleton rows={8} />
			</Card>
		);
	}

	return (
		<div className="mt-5 flex flex-col gap-5">
			<div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
				<Stat label="Active products" value={active.length} hint={`${rows.length - active.length} hidden from the register`} icon={Package} />
				<Stat label="Menu margin" value={pct(average(menu))} hint={`Average of ${menu.length} menu items`} icon={Coffee} />
				<Stat label="Retail margin" value={pct(average(retail))} hint={`Average of ${retail.length} retail items`} icon={ShoppingBag} />
				<Stat label="Lowest margin" value={lowest ? pct(lowest.margin) : "None"} hint={lowest?.product.name} icon={TrendingUp} />
			</div>

			<Card>
				<div className="flex flex-col gap-3 border-b border-line p-4 md:p-5">
					<div className="flex flex-col gap-3 md:flex-row md:items-center">
						<SearchInput value={query} onChange={setQuery} label="Search products" placeholder="Search by name, SKU or barcode" className="md:max-w-sm md:flex-1" />
						<Segmented
							label="Product type"
							value={kind}
							onChange={(value) => {
								setKind(value);
								setCategoryId("all");
							}}
							options={[
								{ value: "all", label: "All" },
								{ value: "menu", label: "Menu" },
								{ value: "retail", label: "Retail" },
							]}
							className="md:ml-auto"
						/>
					</div>
					<ChipRow label="Filter by category">
						<Chip active={categoryId === "all"} onClick={() => setCategoryId("all")} count={byKind.length}>
							All categories
						</Chip>
						{chipCategories.map((category) => (
							<Chip key={category.id} active={categoryId === category.id} onClick={() => setCategoryId(category.id)} count={byKind.filter((row) => row.product.categoryId === category.id).length}>
								<span aria-hidden className="size-2.5 rounded-full" style={{ background: category.color }} />
								{category.name}
							</Chip>
						))}
					</ChipRow>
				</div>

				{visible.length === 0 ? (
					<EmptyState
						icon={SearchX}
						title="No products match"
						action={
							<Button variant="secondary" onClick={clearFilters}>
								Clear filters
							</Button>
						}
					>
						Nothing in this view{needle ? ` matches "${query.trim()}"` : ""}. Try another category or clear the search.
					</EmptyState>
				) : md ? (
					<TableFrame label="Products">
						<THead>
							<th className={TH}>Product</th>
							<th className={clsx(TH, "hidden lg:table-cell")}>Category</th>
							<th className={clsx(TH, "text-right")}>Price</th>
							<th className={clsx(TH, "text-right")}>Cost</th>
							<th className={clsx(TH, "text-right")}>Margin</th>
							<th className={clsx(TH, "hidden xl:table-cell")}>Outlets</th>
							<th className={TH}>Status</th>
							<th className={TH}>
								<span className="sr-only">Actions</span>
							</th>
						</THead>
						<tbody>
							{visible.map(({ product, cost, margin }) => {
								const category = catalog.categoryMap.get(product.categoryId);
								return (
									<tr key={product.id} className={clsx(TR, !product.active && "bg-slate-50/60")}>
										<td className={TD}>
											<div className="flex min-w-56 items-center gap-3">
												<ProductThumb photo={product.photo} name={product.name} color={category?.color ?? "#475569"} className="size-11 shrink-0 rounded-lg text-xs [container-type:inline-size]" />
												<div className="min-w-0">
													<button type="button" onClick={() => setEditing(product)} className="-my-3 block max-w-72 truncate py-3 text-left font-semibold text-ink hover:text-brand-strong hover:underline">
														{product.name}
													</button>
													<p className="text-[13px] text-ink-4">
														{product.sku}
														<span className="lg:hidden"> · {category?.name}</span>
													</p>
												</div>
											</div>
										</td>
										<td className={clsx(TD, "hidden lg:table-cell")}>
											<span className="inline-flex items-center gap-2 whitespace-nowrap">
												<span aria-hidden className="size-2.5 rounded-full" style={{ background: category?.color }} />
												{category?.name ?? "Uncategorised"}
											</span>
										</td>
										<td className={clsx(TD, "money text-right font-semibold text-ink")}>{rp(product.price)}</td>
										<td className={clsx(TD, "money text-right")}>{rp(cost)}</td>
										<td className={clsx(TD, "text-right")}>
											<Badge tone={marginTone(margin)} className="money">
												{pct(margin)}
											</Badge>
										</td>
										<td className={clsx(TD, "hidden xl:table-cell")}>
											<div className="flex gap-1">
												{product.outlets.map((outletId) => (
													<Badge key={outletId} tone="neutral">
														{catalog.outletMap.get(outletId)?.shortName ?? outletId}
													</Badge>
												))}
											</div>
										</td>
										<td className={TD}>{product.active ? <Badge tone="brand" dot>Active</Badge> : <Badge tone="neutral" dot>Hidden</Badge>}</td>
										<td className={clsx(TD, "text-right")}>
											<IconButton icon={Pencil} label={`Edit ${product.name}`} size="sm" onClick={() => setEditing(product)} />
										</td>
									</tr>
								);
							})}
						</tbody>
					</TableFrame>
				) : (
					<ul className="divide-y divide-line">
						{visible.map(({ product, cost, margin }) => {
							const category = catalog.categoryMap.get(product.categoryId);
							return (
								<li key={product.id}>
									<button type="button" onClick={() => setEditing(product)} className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors active:bg-slate-100">
										<ProductThumb photo={product.photo} name={product.name} color={category?.color ?? "#475569"} className="size-14 shrink-0 rounded-xl text-sm [container-type:inline-size]" />
										<div className="min-w-0 flex-1">
											<p className="truncate text-base font-semibold text-ink">{product.name}</p>
											<p className="truncate text-sm text-ink-3">
												{product.sku} · {category?.name}
											</p>
											<div className="mt-1.5 flex flex-wrap items-center gap-1.5">
												<Badge tone={marginTone(margin)}>{pct(margin)} margin</Badge>
												{!product.active && <Badge tone="neutral">Hidden</Badge>}
												{product.outlets.length === 1 && <Badge tone="info">{catalog.outletMap.get(product.outlets[0] ?? "kemang")?.shortName} only</Badge>}
											</div>
										</div>
										<div className="text-right">
											<p className="money text-base font-semibold text-ink">{rp(product.price)}</p>
											<p className="money text-[13px] text-ink-3">cost {rp(cost)}</p>
										</div>
										<ChevronRight aria-hidden className="size-5 shrink-0 text-ink-4" />
									</button>
								</li>
							);
						})}
					</ul>
				)}
				{visible.length > 0 && (
					<p className="border-t border-line px-4 py-3 text-[13px] text-ink-3 md:px-5">
						Showing {visible.length} of {rows.length} products. Costs use moving-average ingredient prices.
					</p>
				)}
			</Card>

			{editing && <ProductEditor key={editing.id} product={editing} onClose={() => setEditing(null)} />}
			{createOpen && <ProductEditor key="new" product={null} onClose={onCreateClose} />}
		</div>
	);
}
