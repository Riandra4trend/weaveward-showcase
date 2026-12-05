import { Bike, Coins, Minus, MoreHorizontal, Pause, Pencil, Percent, Plus, ShoppingBag, Sparkles, StickyNote, Trash2, UserPlus, UtensilsCrossed, X } from "lucide-react";
import { useState } from "react";
import { DELIVERY_PARTNERS } from "../../db/catalog";
import type { Catalog } from "../../db/hooks";
import type { Customer, OrderLine, OrderType } from "../../db/schema";
import { num, rp } from "../../lib/format";
import { modifierSummary, type PricedCart } from "../../lib/pricing";
import { Avatar, Badge, Button, clsx, EmptyState, Kbd, Segmented, Select } from "../../ui/primitives";
import type { CartApi } from "./cart";
import { tierFor } from "./dialogs";

export interface CartPanelProps {
	api: CartApi;
	priced: PricedCart;
	catalog: Catalog;
	customer?: Customer;
	tables: number;
	canPay: boolean;
	payBlockedReason?: string;
	onPay: () => void;
	onHold: () => void;
	onCustomer: () => void;
	onOrderDiscount: () => void;
	onLineDiscount: (line: OrderLine) => void;
	onEditLine: (line: OrderLine) => void;
	onNote: () => void;
	/** Shows a close button when the panel lives in a drawer or sheet. */
	onDismiss?: () => void;
	highlight?: string;
}

export function CartPanel({
	api,
	priced,
	catalog,
	customer,
	tables,
	canPay,
	payBlockedReason,
	onPay,
	onHold,
	onCustomer,
	onOrderDiscount,
	onLineDiscount,
	onEditLine,
	onNote,
	onDismiss,
	highlight,
}: CartPanelProps) {
	const { cart } = api;
	const [openLine, setOpenLine] = useState<string>();
	const { config } = catalog;
	const maxRedeem = customer ? Math.min(customer.points, Math.floor((priced.net + priced.redeemValue) / config.pointValue)) : 0;
	const redeemable = Boolean(customer && customer.points >= config.minRedeem && maxRedeem >= config.minRedeem);

	return (
		<section aria-labelledby="cart-title" className="flex h-full min-h-0 flex-col bg-white">
			<div className="flex items-center gap-2 border-b border-line px-4 py-3">
				<div className="min-w-0 flex-1">
					<h2 id="cart-title" className="text-base font-semibold text-ink">
						{cart.heldLabel ? `Resumed: ${cart.heldLabel}` : "Current order"}
					</h2>
					<p className="text-[13px] text-ink-3">{priced.itemCount ? `${num(priced.itemCount)} items` : "No items yet"}</p>
				</div>
				{cart.lines.length > 0 && (
					<Button variant="ghost" size="sm" icon={Trash2} onClick={api.clear} className="text-ink-3 hover:text-danger">
						Clear
					</Button>
				)}
				{onDismiss && (
					<button type="button" aria-label="Close order" onClick={onDismiss} className="grid size-11 place-items-center rounded-lg text-ink-3 hover:bg-slate-100">
						<X aria-hidden className="size-5" />
					</button>
				)}
			</div>

			<div className="space-y-3 border-b border-line px-4 py-3">
				<Segmented<OrderType>
					label="Order type"
					value={cart.type}
					onChange={api.setType}
					className="w-full"
					size="lg"
					options={[
						{ value: "dine-in", label: "Dine-in", icon: UtensilsCrossed },
						{ value: "takeaway", label: "Takeaway", icon: ShoppingBag },
						{ value: "delivery", label: "Delivery", icon: Bike },
					]}
				/>
				<div className="flex gap-2">
					{cart.type === "dine-in" && (
						<Select aria-label="Table" value={cart.table ?? ""} onChange={(event) => api.patch({ table: event.target.value || undefined })} className="w-32! shrink-0">
							<option value="">Table</option>
							{Array.from({ length: tables }, (_, index) => String(index + 1)).map((table) => (
								<option key={table} value={table}>
									Table {table}
								</option>
							))}
						</Select>
					)}
					{cart.type === "delivery" && (
						<Select aria-label="Delivery partner" value={cart.deliveryPartner ?? ""} onChange={(event) => api.patch({ deliveryPartner: event.target.value || undefined })} className="w-36! shrink-0">
							<option value="">Partner</option>
							{DELIVERY_PARTNERS.map((partner) => (
								<option key={partner}>{partner}</option>
							))}
						</Select>
					)}
					{customer ? (
						<div className="flex min-w-0 flex-1 items-center gap-2 rounded-control border border-brand/30 bg-brand-soft/60 py-1 pr-1 pl-2">
							<Avatar name={customer.name} className="size-8 text-xs" />
							<button type="button" onClick={onCustomer} className="min-w-0 flex-1 text-left">
								<span className="block truncate text-sm font-semibold text-ink">{customer.name}</span>
								<span className="money block text-xs text-brand-deep">
									{tierFor(customer.totalSpent).name} member, {num(customer.points)} pts
								</span>
							</button>
							<button type="button" aria-label="Remove customer" onClick={() => api.patch({ customerId: undefined, redeemPoints: 0 })} className="grid size-9 shrink-0 place-items-center rounded-md text-ink-3 hover:bg-white">
								<X aria-hidden className="size-4" />
							</button>
						</div>
					) : (
						<Button icon={UserPlus} className="min-w-0 flex-1" onClick={onCustomer}>
							Add customer
						</Button>
					)}
				</div>
				{customer && redeemable && (
					<label className="flex cursor-pointer items-center gap-3 rounded-control bg-slate-50 px-3 py-2 text-sm">
						<input
							type="checkbox"
							checked={cart.redeemPoints > 0}
							onChange={(event) => api.patch({ redeemPoints: event.target.checked ? maxRedeem : 0 })}
							className="size-5 rounded accent-[#047857]"
						/>
						<Coins aria-hidden className="size-4 text-brand" />
						<span className="flex-1 text-ink-2">
							Redeem <span className="money font-semibold">{num(maxRedeem)}</span> pts
						</span>
						<span className="money font-semibold text-brand-deep">-{rp(maxRedeem * config.pointValue)}</span>
					</label>
				)}
			</div>

			<div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto">
				{priced.lines.length === 0 ? (
					<EmptyState icon={ShoppingBag} title="Start an order" className="py-10">
						Tap a product, search by name, or scan a barcode. <span className="hidden xl:inline">Press <Kbd className="text-ink-3">F2</Kbd> to search.</span>
					</EmptyState>
				) : (
					<ul className="divide-y divide-line">
						{priced.lines.map((line) => {
							const mods = modifierSummary(line.modifiers);
							const saved = line.promoDiscount + line.lineDiscount;
							const expanded = openLine === line.id;
							return (
								<li key={line.id} className={clsx("px-4 py-3 transition-colors duration-300", highlight === line.productId && "bg-brand-soft/70")}>
									<div className="flex items-start gap-3">
										<div className="min-w-0 flex-1">
											<p className="text-[15px] font-semibold leading-snug text-ink">{line.name}</p>
											{mods && <p className="mt-0.5 text-[13px] leading-snug text-ink-3">{mods}</p>}
											{line.note && (
												<p className="mt-0.5 flex items-center gap-1 text-[13px] text-ink-3 italic">
													<StickyNote aria-hidden className="size-3.5 not-italic" /> {line.note}
												</p>
											)}
											<div className="mt-1 flex flex-wrap gap-1">
												{line.promoDiscount > 0 && (
													<Badge tone="brand">
														<Sparkles aria-hidden className="size-3" />
														Promo price
													</Badge>
												)}
												{line.discount && <Badge tone="warn">{line.discount.kind === "pct" ? `${line.discount.value}% off` : `${rp(line.discount.value)} off`}</Badge>}
											</div>
										</div>
										<div className="text-right">
											<p className="money text-[15px] font-semibold text-ink">{rp(line.gross - saved)}</p>
											{saved > 0 && <p className="money text-[13px] text-ink-4 line-through">{rp(line.gross)}</p>}
										</div>
									</div>
									<div className="mt-2 flex items-center gap-2">
										<div className="flex items-center rounded-control border border-line-strong">
											<button
												type="button"
												aria-label={`Remove one ${line.name}`}
												onClick={() => api.setQty(line.id, line.qty - 1)}
												className="grid size-11 place-items-center rounded-l-control text-ink-2 hover:bg-slate-50 active:bg-slate-100 xl:size-10"
											>
												{line.qty === 1 ? <Trash2 aria-hidden className="size-4" /> : <Minus aria-hidden className="size-4" />}
											</button>
											<output aria-label={`Quantity of ${line.name}`} className="money w-8 text-center text-[15px] font-semibold">
												{line.qty}
											</output>
											<button
												type="button"
												aria-label={`Add one ${line.name}`}
												onClick={() => api.setQty(line.id, line.qty + 1)}
												className="grid size-11 place-items-center rounded-r-control text-ink-2 hover:bg-slate-50 active:bg-slate-100 xl:size-10"
											>
												<Plus aria-hidden className="size-4" />
											</button>
										</div>
										<span className="money text-[13px] text-ink-3">{rp(line.unitPrice)} each</span>
										<button
											type="button"
											aria-expanded={expanded}
											aria-label={`More actions for ${line.name}`}
											onClick={() => setOpenLine(expanded ? undefined : line.id)}
											className={clsx("ml-auto grid size-11 place-items-center rounded-control text-ink-3 hover:bg-slate-100 xl:size-10", expanded && "bg-slate-100 text-ink")}
										>
											<MoreHorizontal aria-hidden className="size-5" />
										</button>
									</div>
									{expanded && (
										<div className="mt-2 grid animate-fade-in grid-cols-3 gap-2">
											<Button size="sm" icon={Pencil} onClick={() => onEditLine(line)}>
												Edit
											</Button>
											<Button size="sm" icon={Percent} onClick={() => onLineDiscount(line)}>
												Discount
											</Button>
											<Button size="sm" icon={Trash2} onClick={() => api.remove(line.id)} className="text-danger">
												Remove
											</Button>
										</div>
									)}
								</li>
							);
						})}
					</ul>
				)}
			</div>

			<div className="border-t border-line bg-slate-50/80 px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
				<dl className="space-y-1 text-sm">
					<div className="flex justify-between text-ink-2">
						<dt>Subtotal</dt>
						<dd className="money">{rp(priced.gross)}</dd>
					</div>
					{priced.promos.map((promo) => (
						<div key={promo.id} className="flex justify-between text-brand-deep">
							<dt className="flex items-center gap-1">
								<Sparkles aria-hidden className="size-3.5" />
								{promo.name}
							</dt>
							<dd className="money">-{rp(promo.amount)}</dd>
						</div>
					))}
					{priced.lineDiscountTotal + priced.orderDiscount > 0 && (
						<div className="flex justify-between text-ink-2">
							<dt>Discounts</dt>
							<dd className="money">-{rp(priced.lineDiscountTotal + priced.orderDiscount)}</dd>
						</div>
					)}
					{priced.redeemValue > 0 && (
						<div className="flex justify-between text-ink-2">
							<dt>Points</dt>
							<dd className="money">-{rp(priced.redeemValue)}</dd>
						</div>
					)}
					{priced.service > 0 && (
						<div className="flex justify-between text-ink-2">
							<dt>Service {config.serviceRate}%</dt>
							<dd className="money">{rp(priced.service)}</dd>
						</div>
					)}
					{config.taxEnabled && (
						<div className="flex justify-between text-ink-2">
							<dt>PPN {config.ppnRate}%</dt>
							<dd className="money">{rp(priced.tax)}</dd>
						</div>
					)}
					<div className="flex items-baseline justify-between pt-1.5">
						<dt className="text-base font-semibold text-ink">Total</dt>
						<dd className="money text-2xl font-bold text-ink">{rp(priced.total)}</dd>
					</div>
				</dl>
				<div className="mt-3 grid grid-cols-3 gap-2">
					<Button icon={Pause} onClick={onHold} disabled={!cart.lines.length} title="Hold order (F4)">
						Hold
					</Button>
					<Button icon={Percent} onClick={onOrderDiscount} disabled={!cart.lines.length} className={clsx(cart.orderDiscount && "border-brand text-brand-deep")}>
						{cart.orderDiscount ? (cart.orderDiscount.kind === "pct" ? `${cart.orderDiscount.value}%` : "Disc.") : "Discount"}
					</Button>
					<Button icon={StickyNote} onClick={onNote} disabled={!cart.lines.length} className={clsx(cart.note && "border-brand text-brand-deep")}>
						Note
					</Button>
				</div>
				<Button variant="primary" size="xl" block className="mt-2 h-14 justify-between" disabled={!canPay} onClick={onPay}>
					<span className="flex items-center gap-2">
						Pay <Kbd laptopOnly className="border-white/40 text-white">F8</Kbd>
					</span>
					<span className="money">{rp(priced.total)}</span>
				</Button>
				{payBlockedReason && cart.lines.length > 0 && <p className="mt-2 text-center text-[13px] font-medium text-[#92400e]">{payBlockedReason}</p>}
			</div>
		</section>
	);
}
