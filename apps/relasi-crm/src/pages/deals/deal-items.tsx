import { Package, Plus, Trash } from "lucide-react";
import { useMemo, useState } from "react";
import { setDealItems } from "../../db/actions";
import { newId } from "../../db/db";
import { useProducts } from "../../db/hooks";
import type { Deal, LineItem, ProductCategory } from "../../db/types";
import { dealTotals, lineNet } from "../../lib/metrics";
import { useToast } from "../../state/toast";
import { Button, IconButton } from "../../ui/Button";
import { Card, CardHeader, EmptyState, Money, Skeleton } from "../../ui/display";
import { Select } from "../../ui/forms";
import { NumberCell } from "./deal-parts";

const CATEGORIES: ProductCategory[] = ["Licence", "Implementation", "Support", "Training"];
const MAX_DISCOUNT = 50;

/** Quote lines with live totals; every change goes through setDealItems so the deal value follows. */
export function LineItemsCard({ deal, compact }: { deal: Deal; compact?: boolean }) {
	const products = useProducts();
	const toast = useToast();
	const [picking, setPicking] = useState(false);
	const productMap = useMemo(() => new Map((products ?? []).map((p) => [p.id, p])), [products]);
	const totals = dealTotals(deal.items);

	const save = (items: LineItem[]) => void setDealItems(deal.id, items);
	const patchLine = (id: string, patch: Partial<LineItem>) => save(deal.items.map((li) => (li.id === id ? { ...li, ...patch } : li)));

	const addProduct = (productId: string) => {
		const product = productMap.get(productId);
		if (!product) return;
		const existing = deal.items.find((li) => li.productId === productId);
		if (existing) {
			patchLine(existing.id, { quantity: existing.quantity + 1 });
			toast({ title: "Quantity increased", description: `${product.name} is already on the quote.`, tone: "info" });
			return;
		}
		save([...deal.items, { id: newId("li"), productId, quantity: 1, unitPrice: product.unitPrice, discount: 0 }]);
		toast({ title: "Product added", description: `${product.name}. The deal value now follows the quote.`, tone: "success" });
	};

	const removeLine = (line: LineItem) => {
		const before = deal.items;
		save(before.filter((li) => li.id !== line.id));
		toast({
			title: "Line removed",
			description: productMap.get(line.productId)?.name,
			action: { label: "Undo", onClick: () => save(before) },
		});
	};

	const addSelect = (
		<Select
			autoFocus={picking}
			aria-label="Add a product to the quote"
			value=""
			onChange={(e) => {
				addProduct(e.target.value);
				setPicking(false);
			}}
			className="w-full sm:w-64"
			disabled={!products}
		>
			<option value="" disabled>
				Add product
			</option>
			{CATEGORIES.map((category) => (
				<optgroup key={category} label={category}>
					{(products ?? [])
						.filter((p) => p.category === category)
						.map((p) => (
							<option key={p.id} value={p.id}>
								{p.name}
							</option>
						))}
				</optgroup>
			))}
		</Select>
	);

	return (
		<Card aria-labelledby="deal-items-title">
			<CardHeader
				id="deal-items-title"
				title="Products and pricing"
				description={deal.items.length ? `${deal.items.length} ${deal.items.length === 1 ? "line" : "lines"}, prices exclude PPN` : "Build the quote line by line"}
				action={deal.items.length && !compact ? addSelect : undefined}
			/>
			{!products ? (
				<div className="space-y-2 p-4 md:p-5" role="status" aria-label="Loading products">
					<Skeleton className="h-10" />
					<Skeleton className="h-10" />
					<Skeleton className="h-10" />
				</div>
			) : deal.items.length === 0 ? (
				<EmptyState
					icon={<Package />}
					title="No products on this deal yet"
					description={
						<>
							The deal value of <Money value={deal.value} className="font-medium text-fg" /> is an estimate. Add products to build the quote and the value will follow the net total.
						</>
					}
					action={
						picking ? (
							<div className="flex w-full max-w-xs flex-col items-stretch gap-2">{addSelect}</div>
						) : (
							<Button variant="primary" icon={<Plus aria-hidden />} onClick={() => setPicking(true)}>
								Add product
							</Button>
						)
					}
				/>
			) : (
				<>
					{compact ? (
						<ul className="mt-3 divide-y divide-line border-y border-line">
							{deal.items.map((line) => {
								const product = productMap.get(line.productId);
								return (
									<li key={line.id} className="px-4 py-3.5">
										<div className="flex items-start justify-between gap-3">
											<div className="min-w-0">
												<p className="font-medium text-fg">{product?.name ?? "Product no longer in the catalogue"}</p>
												<p className="mt-0.5 text-xs text-subtle">
													{product?.sku ?? "No SKU"}, <Money value={line.unitPrice} /> {product?.unit ?? ""}
												</p>
											</div>
											<IconButton label={`Remove ${product?.name ?? "line"}`} size="sm" onClick={() => removeLine(line)} className="-mr-2 -mt-1">
												<Trash aria-hidden />
											</IconButton>
										</div>
										<div className="mt-3 grid grid-cols-[1fr_1fr_auto] items-end gap-3">
											<label className="text-xs font-medium text-muted">
												Quantity
												<NumberCell value={line.quantity} min={1} max={100000} label={`Quantity for ${product?.name ?? "line"}`} onCommit={(quantity) => patchLine(line.id, { quantity })} className="mt-1" />
											</label>
											<label className="text-xs font-medium text-muted">
												Discount
												<NumberCell value={line.discount} min={0} max={MAX_DISCOUNT} suffix="%" label={`Discount percent for ${product?.name ?? "line"}`} onCommit={(discount) => patchLine(line.id, { discount })} className="mt-1" />
											</label>
											<div className="pb-2.5 text-right">
												<p className="text-xs text-subtle">Line net</p>
												<Money value={lineNet(line.quantity, line.unitPrice, line.discount)} className="font-semibold text-fg" />
											</div>
										</div>
									</li>
								);
							})}
						</ul>
					) : (
						<div className="mt-3 overflow-x-auto border-y border-line scrollbar-thin">
							<table className="w-full min-w-[640px] text-sm">
								<caption className="sr-only">Products on this deal with quantity, unit price, discount and line net</caption>
								<thead className="bg-sunken/60 text-left text-xs font-medium text-muted">
									<tr>
										<th scope="col" className="py-2 pl-4 pr-3 font-medium md:pl-5">
											Product
										</th>
										<th scope="col" className="w-24 px-2 py-2 text-right font-medium">
											Qty
										</th>
										<th scope="col" className="px-3 py-2 text-right font-medium">
											Unit price
										</th>
										<th scope="col" className="w-24 px-2 py-2 text-right font-medium">
											Discount
										</th>
										<th scope="col" className="px-3 py-2 text-right font-medium">
											Line net
										</th>
										<th scope="col" className="w-12 py-2 pr-3">
											<span className="sr-only">Remove</span>
										</th>
									</tr>
								</thead>
								<tbody className="divide-y divide-line">
									{deal.items.map((line) => {
										const product = productMap.get(line.productId);
										return (
											<tr key={line.id} className="transition-colors hover:bg-hover/50">
												<td className="py-2.5 pl-4 pr-3 md:pl-5">
													<p className="font-medium text-fg">{product?.name ?? "Product no longer in the catalogue"}</p>
													<p className="text-xs text-subtle">
														<span className="font-mono text-2xs">{product?.sku ?? "No SKU"}</span>
														{product ? `, ${product.unit}` : ""}
													</p>
												</td>
												<td className="px-2 py-2.5">
													<NumberCell value={line.quantity} min={1} max={100000} label={`Quantity for ${product?.name ?? "line"}`} onCommit={(quantity) => patchLine(line.id, { quantity })} />
												</td>
												<td className="whitespace-nowrap px-3 py-2.5 text-right text-muted">
													<Money value={line.unitPrice} />
												</td>
												<td className="px-2 py-2.5">
													<NumberCell value={line.discount} min={0} max={MAX_DISCOUNT} suffix="%" label={`Discount percent for ${product?.name ?? "line"}`} onCommit={(discount) => patchLine(line.id, { discount })} />
												</td>
												<td className="whitespace-nowrap px-3 py-2.5 text-right font-medium text-fg">
													<Money value={lineNet(line.quantity, line.unitPrice, line.discount)} />
												</td>
												<td className="py-2.5 pr-3 text-right">
													<IconButton label={`Remove ${product?.name ?? "line"}`} size="sm" onClick={() => removeLine(line)}>
														<Trash aria-hidden />
													</IconButton>
												</td>
											</tr>
										);
									})}
								</tbody>
							</table>
						</div>
					)}
					<div className="flex flex-col gap-4 p-4 md:flex-row md:items-start md:justify-between md:p-5">
						<div className="flex flex-col gap-2 md:max-w-64">
							{compact ? addSelect : null}
							<p className="text-xs text-subtle">Discounts are capped at {MAX_DISCOUNT}% per line. The deal value is the net total before PPN.</p>
						</div>
						<dl className="w-full space-y-1.5 text-sm md:w-80">
							<TotalRow label="Subtotal" value={totals.gross} />
							<TotalRow label="Discount" value={-totals.discount} muted />
							<TotalRow label="Net (deal value)" value={totals.net} strong />
							<TotalRow label="PPN 11%" value={totals.ppn} muted />
							<div className="mt-2 flex items-baseline justify-between gap-3 border-t border-line pt-2.5">
								<dt className="font-semibold text-fg">Grand total</dt>
								<dd>
									<Money value={totals.total} className="text-base font-semibold text-fg" />
								</dd>
							</div>
						</dl>
					</div>
				</>
			)}
		</Card>
	);
}

function TotalRow({ label, value, muted, strong }: { label: string; value: number; muted?: boolean; strong?: boolean }) {
	return (
		<div className="flex items-baseline justify-between gap-3">
			<dt className={muted ? "text-subtle" : "text-muted"}>{label}</dt>
			<dd>
				<Money value={value} className={strong ? "font-semibold text-fg" : muted ? "text-muted" : "text-fg"} />
			</dd>
		</div>
	);
}
