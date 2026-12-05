import { useLiveQuery } from "dexie-react-hooks";
import { Check, ChevronRight, Clock3, PauseCircle, Plus, ScanBarcode, SlidersHorizontal, Sparkles, Store, Wallet } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router";
import { completeSale, holdCart, openShift } from "../../db/actions";
import { pricingContext, useCatalog, useOpenShift } from "../../db/hooks";
import { db, type HeldOrder, type LineModifier, type Order, type OrderLine, type Payment, type Product } from "../../db/schema";
import { registerDemo } from "../../lib/demo";
import { fmtTime, num, rp } from "../../lib/format";
import { isPromoLive, priceCart } from "../../lib/pricing";
import { useSession } from "../../state/session";
import { Dialog, useToast } from "../../ui/overlay";
import { Badge, Button, clsx, EmptyState, Field, Input, Kbd, MoneyInput, MQ, ProductThumb, Textarea, useMediaQuery } from "../../ui/primitives";
import { type CartState, emptyCart, useCart } from "./cart";
import { CartPanel } from "./CartPanel";
import { CustomerDialog, DiscountDialog, HeldDialog, SaleCompleteDialog } from "./dialogs";
import { ModifierDialog } from "./ModifierDialog";
import { PaymentDialog } from "./PaymentDialog";

type DialogState =
	| { kind: "modifier"; product: Product; line?: OrderLine }
	| { kind: "payment"; method?: Payment["method"]; reference: string }
	| { kind: "customer" }
	| { kind: "discount"; line?: OrderLine }
	| { kind: "held" }
	| { kind: "hold" }
	| { kind: "note" }
	| { kind: "shift" }
	| { kind: "complete"; order: Order }
	| null;

function useNow(interval: number): number {
	const [now, setNow] = useState(() => Date.now());
	useEffect(() => {
		const timer = setInterval(() => setNow(Date.now()), interval);
		return () => clearInterval(timer);
	}, [interval]);
	return now;
}

export default function Register() {
	const session = useSession();
	const catalog = useCatalog();
	const toast = useToast();
	const { outletId } = session;
	const outlet = catalog.outletMap.get(outletId);
	const api = useCart(outletId);
	const { cart } = api;
	const now = useNow(30_000);
	const lg = useMediaQuery(MQ.lg);
	const md = useMediaQuery(MQ.md);
	const shift = useOpenShift(outletId);
	const stock = useLiveQuery(() => db.stock.where("outletId").equals(outletId).toArray(), [outletId]);
	const held = useLiveQuery(async () => (await db.held.where("outletId").equals(outletId).sortBy("at")).reverse(), [outletId]);
	const customer = useLiveQuery(() => (cart.customerId ? db.customers.get(cart.customerId) : undefined), [cart.customerId]);
	const [dialog, setDialog] = useState<DialogState>(null);
	const [cartOpen, setCartOpen] = useState(false);
	const [category, setCategory] = useState("all");
	const [query, setQuery] = useState("");
	const [highlight, setHighlight] = useState<string>();
	const [pulse, setPulse] = useState(0);
	const searchRef = useRef<HTMLInputElement>(null);

	const priced = useMemo(() => priceCart(cart, pricingContext(catalog, outletId, now)), [cart, catalog, outletId, now]);
	const stockMap = useMemo(() => new Map((stock ?? []).map((level) => [level.itemId, level])), [stock]);
	const products = useMemo(
		() =>
			catalog.products
				.filter((product) => product.active && product.outlets.includes(outletId))
				.sort((a, b) => (catalog.categoryMap.get(a.categoryId)?.sort ?? 99) - (catalog.categoryMap.get(b.categoryId)?.sort ?? 99) || a.name.localeCompare(b.name)),
		[catalog.categoryMap, catalog.products, outletId],
	);
	const livePromos = useMemo(() => catalog.promotions.filter((promo) => isPromoLive(promo, outletId, now)), [catalog.promotions, now, outletId]);
	const promoProducts = useMemo(() => {
		const ids = new Set<string>();
		for (const promo of livePromos) {
			for (const product of products) {
				if (promo.categoryId === product.categoryId || promo.productIds?.includes(product.id) || promo.slots?.some((slot) => slot.productIds?.includes(product.id))) ids.add(product.id);
			}
		}
		return ids;
	}, [livePromos, products]);

	const categories = useMemo(
		() =>
			catalog.categories
				.map((entry) => ({ ...entry, count: products.filter((product) => product.categoryId === entry.id).length }))
				.filter((entry) => entry.count > 0),
		[catalog.categories, products],
	);

	const visible = useMemo(() => {
		const term = query.trim().toLowerCase();
		return products.filter((product) => {
			if (term) return product.name.toLowerCase().includes(term) || product.sku.toLowerCase().includes(term) || product.barcode.includes(term);
			return category === "all" || product.categoryId === category;
		});
	}, [category, products, query]);

	const flash = useCallback((productId: string) => {
		setHighlight(productId);
		setPulse((value) => value + 1);
		window.setTimeout(() => setHighlight((current) => (current === productId ? undefined : current)), 900);
	}, []);

	const addProduct = useCallback(
		(product: Product) => {
			if (product.kind === "retail" && (stockMap.get(product.id)?.qty ?? 0) <= 0) {
				toast({ title: `${product.name} is out of stock`, description: `Nothing on hand at ${outlet?.shortName ?? "this outlet"}. Request a transfer in Inventory.`, tone: "error" });
				return;
			}
			if (product.modifierGroupIds.length) {
				setDialog({ kind: "modifier", product });
				return;
			}
			api.add(product.id, []);
			flash(product.id);
		},
		[api, flash, outlet?.shortName, stockMap, toast],
	);

	const scan = () => {
		const term = query.trim().toLowerCase();
		if (!term) return;
		const exact = products.find((product) => product.sku.toLowerCase() === term || product.barcode === term);
		const target = exact ?? (visible.length === 1 ? visible[0] : undefined);
		if (target) {
			addProduct(target);
			setQuery("");
		} else toast({ title: "No exact match", description: `Nothing has the SKU or barcode "${query.trim()}".`, tone: "error" });
	};

	const payBlockedReason = !shift
		? "Open a shift before taking payments"
		: cart.type === "dine-in" && !cart.table
			? "Pick a table for this dine-in order"
			: cart.type === "delivery" && !cart.deliveryPartner
				? "Choose the delivery partner"
				: undefined;
	const canPay = priced.lines.length > 0 && !payBlockedReason;

	const openPayment = useCallback(
		(method?: Payment["method"]) => {
			setCartOpen(false);
			setDialog({ kind: "payment", method, reference: `${outlet?.code ?? "KSR"}-${Date.now().toString(36).slice(-5).toUpperCase()}` });
		},
		[outlet?.code],
	);

	const finalizeSale = useCallback(
		async (sale: CartState, payments: Payment[]) => {
			// Read the drawer from the database, not the live query, so a sale never lands on a stale shift
			const openNow = await db.shifts.where("outletId").equals(outletId).filter((entry) => entry.status === "open").first();
			if (!openNow) throw new Error("No open shift");
			const pricedNow = priceCart(sale, pricingContext(catalog, outletId, Date.now()));
			const order = await completeSale({ cart: sale, priced: pricedNow, payments, outletId, staffId: session.staffId, shiftId: openNow.id, heldId: sale.heldId });
			api.clear();
			setCartOpen(false);
			setDialog({ kind: "complete", order });
		},
		[api, catalog, outletId, session.staffId],
	);

	const holdCurrent = async (label: string, source: CartState = cart) => {
		const { heldId, heldLabel: _label, ...ticket } = source;
		if (heldId) await db.held.put({ id: heldId, outletId, at: Date.now(), label, staffId: session.staffId, cart: ticket });
		else await holdCart(outletId, session.staffId, ticket, label);
	};

	const resume = async (order: HeldOrder) => {
		if (cart.lines.length && cart.heldId !== order.id) {
			await holdCurrent(`Parked ${fmtTime(Date.now())}${cart.table ? `, table ${cart.table}` : ""}`);
			toast({ title: "Current ticket parked", description: "It is waiting in Held orders.", tone: "info" });
		}
		api.replace({ ...emptyCart(), ...order.cart, heldId: order.id, heldLabel: order.label });
		setDialog(null);
		toast({ title: `Resumed ${order.label}` });
	};

	// Keyboard: F2 search, F4 hold, F8 pay. Escape is handled by each dialog.
	useEffect(() => {
		const onKey = (event: KeyboardEvent) => {
			if (document.querySelector("dialog[open]")) return;
			if (event.key === "F2") {
				event.preventDefault();
				searchRef.current?.focus();
				searchRef.current?.select();
			} else if (event.key === "F8") {
				event.preventDefault();
				if (canPay) openPayment();
				else if (priced.lines.length && payBlockedReason) toast({ title: payBlockedReason, tone: "error" });
			} else if (event.key === "F4" && cart.lines.length) {
				event.preventDefault();
				setDialog({ kind: "hold" });
			}
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [canPay, cart.lines.length, openPayment, payBlockedReason, priced.lines.length, toast]);

	// Capture hooks for the portfolio screenshots (see src/lib/demo.ts)
	const demoCart = useCallback((): CartState => {
		const mod = (groupId: string, optionId: string): LineModifier => {
			const group = catalog.groupMap.get(groupId);
			const option = group?.options.find((candidate) => candidate.id === optionId);
			return { groupId, groupName: group?.name ?? "", optionId, name: option?.name ?? optionId, price: option?.price ?? 0 };
		};
		return {
			...emptyCart(),
			lines: [
				{ id: "d1", productId: "p-eskopisusu", qty: 2, modifiers: [mod("mg-size", "large"), mod("mg-milk", "fresh"), mod("mg-sugar", "less")] },
				{ id: "d2", productId: "p-matcha", qty: 1, modifiers: [mod("mg-size", "regular"), mod("mg-milk", "oat"), mod("mg-sugar", "normal")] },
				{ id: "d3", productId: "p-almond-croissant", qty: 1, modifiers: [mod("mg-serve", "warm")], note: "Cut in half" },
				{ id: "d4", productId: "p-ham-cheese", qty: 1, modifiers: [mod("mg-serve", "warm"), mod("mg-addon", "egg")] },
			],
			customerId: "cu-007",
			type: "dine-in",
			table: "7",
			orderDiscount: { kind: "pct", value: 10 },
		};
	}, [catalog.groupMap]);

	useEffect(() => {
		const offPayment = registerDemo("payment", async () => {
			api.replace(demoCart());
			await new Promise((resolve) => setTimeout(resolve, 150));
			openPayment("qris");
			await new Promise((resolve) => setTimeout(resolve, 500));
		});
		const offReceipt = registerDemo("receipt", async () => {
			const sale = demoCart();
			const total = priceCart(sale, pricingContext(catalog, outletId, Date.now())).total;
			const qris = 100_000;
			const cash = total - qris;
			const tendered = Math.ceil(cash / 50_000) * 50_000;
			await finalizeSale(sale, [
				{ method: "qris", amount: qris, ref: "QR58204417" },
				{ method: "cash", amount: cash, tendered, change: tendered - cash },
			]);
			await new Promise((resolve) => setTimeout(resolve, 500));
		});
		return () => {
			offPayment();
			offReceipt();
		};
	}, [api, catalog, demoCart, finalizeSale, openPayment, outletId]);

	const cartPanel = (
		<CartPanel
			api={api}
			priced={priced}
			catalog={catalog}
			customer={customer}
			tables={outlet?.tables ?? 12}
			canPay={canPay}
			payBlockedReason={payBlockedReason}
			onPay={() => openPayment()}
			onHold={() => setDialog({ kind: "hold" })}
			onCustomer={() => setDialog({ kind: "customer" })}
			onOrderDiscount={() => setDialog({ kind: "discount" })}
			onLineDiscount={(line) => setDialog({ kind: "discount", line })}
			onEditLine={(line) => {
				const product = catalog.productMap.get(line.productId);
				if (product) setDialog({ kind: "modifier", product, line });
			}}
			onNote={() => setDialog({ kind: "note" })}
			onDismiss={lg ? undefined : () => setCartOpen(false)}
			highlight={highlight}
		/>
	);

	return (
		<div className="flex h-full">
			<div className="relative flex min-w-0 flex-1 flex-col">
				<div className="border-b border-line bg-white px-4 pt-3 pb-2 md:px-6 md:pt-4">
					<div className="flex items-center gap-3">
						<div className="min-w-0 max-md:contents">
							<h1 className="text-xl font-bold tracking-tight text-ink max-md:sr-only">Register</h1>
							<p className="hidden text-[13px] text-ink-3 md:block">
								{outlet?.shortName}, {shift ? `shift ${shift.no}` : "no open shift"}
							</p>
						</div>
						<form
							role="search"
							className="relative min-w-0 flex-1 md:ml-4"
							onSubmit={(event) => {
								event.preventDefault();
								scan();
							}}
						>
							<ScanBarcode aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-ink-4" />
							<input
								ref={searchRef}
								type="search"
								value={query}
								onChange={(event) => setQuery(event.target.value)}
								aria-label="Search menu, or type a SKU or barcode and press Enter"
								placeholder="Search menu, SKU or barcode"
								className="h-12 w-full rounded-xl border border-line-strong bg-slate-50 pr-4 pl-11 text-base text-ink placeholder:text-ink-4 focus:border-brand focus:bg-white focus:ring-3 focus:ring-brand/20 focus:outline-none xl:pr-14"
							/>
							<Kbd laptopOnly className="absolute top-1/2 right-3 -translate-y-1/2 bg-white text-ink-2">F2</Kbd>
						</form>
						<Button size="lg" icon={PauseCircle} onClick={() => setDialog({ kind: "held" })} className="relative h-12 px-3 md:px-4" aria-label={`Held orders, ${held?.length ?? 0}`}>
							<span className="hidden sm:inline">Held</span>
							{(held?.length ?? 0) > 0 && <span className="money grid size-6 place-items-center rounded-full bg-ink text-xs font-bold text-white">{held?.length}</span>}
						</Button>
					</div>
					<div role="tablist" aria-label="Categories" className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 md:-mx-6 md:px-6">
						{[{ id: "all", name: "All", count: products.length, color: "#0f172a" }, ...categories].map((entry) => {
							const active = !query && category === entry.id;
							return (
								<button
									key={entry.id}
									type="button"
									role="tab"
									aria-selected={active}
									onClick={() => {
										setCategory(entry.id);
										setQuery("");
									}}
									className={clsx(
										"flex h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-[15px] font-semibold whitespace-nowrap transition-[background-color,border-color,color] duration-150",
										active ? "border-ink bg-ink text-white" : "border-line-strong bg-white text-ink-2 hover:border-slate-400 hover:bg-slate-50",
									)}
								>
									{entry.id !== "all" && <span aria-hidden className="size-2 rounded-full" style={{ background: entry.color }} />}
									{entry.name}
									<span className={clsx("money text-xs", active ? "text-slate-300" : "text-ink-4")}>{entry.count}</span>
								</button>
							);
						})}
					</div>
				</div>

				<div className={clsx("scrollbar-thin min-h-0 flex-1 overflow-y-auto px-4 py-4 md:px-6", !lg && priced.itemCount > 0 && "pb-28")}>
					{!shift && shift !== undefined && (
						<div className="mb-4 flex flex-col gap-3 rounded-card border border-amber-200 bg-warn-soft p-4 sm:flex-row sm:items-center">
							<Wallet aria-hidden className="size-6 shrink-0 text-warn" />
							<div className="flex-1">
								<p className="font-semibold text-ink">No open shift at {outlet?.shortName}</p>
								<p className="text-sm text-ink-2">You can build orders, but payments need an open cash drawer.</p>
							</div>
							<Button variant="primary" onClick={() => setDialog({ kind: "shift" })}>
								Open shift
							</Button>
						</div>
					)}
					{livePromos.length > 0 && !query && (
						<div className="mb-4 flex items-center gap-3 overflow-hidden rounded-card bg-gradient-to-r from-brand-deep to-brand-strong px-4 py-3 text-white">
							<span className="grid size-9 shrink-0 place-items-center rounded-full bg-white/15">
								<Sparkles aria-hidden className="size-5" />
							</span>
							<div className="min-w-0 flex-1">
								<p className="text-sm font-semibold">
									Live now: {livePromos.map((promo) => promo.name).join(", ")}
								</p>
								<p className="truncate text-[13px] text-emerald-100">{livePromos[0]?.description}. Applied automatically at checkout.</p>
							</div>
							{session.can("promotions.manage") && (
								<Link to="/promotions" className="hidden shrink-0 items-center gap-1 rounded-lg px-2 py-2 text-sm font-semibold text-white hover:bg-white/10 sm:flex">
									Rules <ChevronRight aria-hidden className="size-4" />
								</Link>
							)}
						</div>
					)}
					{query && (
						<p className="mb-3 text-sm text-ink-3" aria-live="polite">
							{visible.length} {visible.length === 1 ? "match" : "matches"} for "{query}". Press Enter to add {visible.length === 1 ? "it" : "an exact SKU or barcode"}.
						</p>
					)}
					{visible.length === 0 ? (
						<EmptyState icon={Store} title="Nothing matches" action={<Button onClick={() => setQuery("")}>Clear search</Button>}>
							Try part of the name, the SKU printed on the shelf label (for example ICE-001), or scan the barcode.
						</EmptyState>
					) : md ? (
						<ul className={clsx("grid gap-3", lg ? "grid-cols-[repeat(auto-fill,minmax(10.5rem,1fr))]" : "grid-cols-[repeat(auto-fill,minmax(10rem,1fr))]")}>
							{visible.map((product, index) => {
								const color = catalog.categoryMap.get(product.categoryId)?.color ?? "#334155";
								const level = stockMap.get(product.id);
								const out = product.kind === "retail" && (level?.qty ?? 0) <= 0;
								const low = product.kind === "retail" && !out && level && level.qty <= level.threshold;
								const added = highlight === product.id;
								return (
									<li key={product.id}>
										<button
											type="button"
											onClick={() => addProduct(product)}
											aria-label={`${product.name}, ${rp(product.price)}${product.modifierGroupIds.length ? ", has options" : ""}${out ? ", out of stock" : ""}`}
											className={clsx(
												"group relative flex h-full w-full flex-col overflow-hidden rounded-card border bg-white text-left shadow-card transition-[transform,box-shadow,border-color] duration-200 ease-[var(--ease-out-quart)] hover:-translate-y-0.5 hover:shadow-raised active:translate-y-0 active:scale-[0.98]",
												added ? "border-brand ring-2 ring-brand" : "border-line",
												out && "opacity-60",
											)}
										>
											<div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
												<ProductThumb photo={product.photo} name={product.name} decorative color={color} eager={index < 8} className="size-full transition-transform duration-500 group-hover:scale-105" />
												{promoProducts.has(product.id) && (
													<span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[11px] font-bold text-brand-deep shadow-sm">
														<Sparkles aria-hidden className="size-3" /> Promo
													</span>
												)}
												{product.modifierGroupIds.length > 0 && (
													<span className="absolute top-2 right-2 grid size-7 place-items-center rounded-full bg-black/45 text-white backdrop-blur-sm">
														<SlidersHorizontal aria-hidden className="size-3.5" />
													</span>
												)}
												<span
													aria-hidden
													className={clsx(
														"absolute inset-0 grid place-items-center bg-brand/80 text-white transition-opacity duration-300",
														added ? "opacity-100" : "pointer-events-none opacity-0",
													)}
												>
													<Check className="size-10" strokeWidth={3} />
												</span>
											</div>
											<div className="flex flex-1 flex-col gap-1 p-3">
												<span className="line-clamp-2 text-[15px] leading-snug font-semibold text-ink">{product.name}</span>
												<span className="mt-auto flex items-center justify-between gap-2 pt-1">
													<span className="money text-[15px] font-bold text-ink">{rp(product.price)}</span>
													{product.kind === "retail" && (
														<span className={clsx("money text-xs font-semibold", out ? "text-danger" : low ? "text-[#92400e]" : "text-ink-3")}>
															{out ? "Out" : `${num(level?.qty ?? 0)} left`}
														</span>
													)}
												</span>
											</div>
										</button>
									</li>
								);
							})}
						</ul>
					) : (
						<ul className="-mx-1 divide-y divide-line">
							{visible.map((product, index) => {
								const color = catalog.categoryMap.get(product.categoryId)?.color ?? "#334155";
								const level = stockMap.get(product.id);
								const out = product.kind === "retail" && (level?.qty ?? 0) <= 0;
								const added = highlight === product.id;
								return (
									<li key={product.id}>
										<button
											type="button"
											onClick={() => addProduct(product)}
											className={clsx("flex min-h-[4.75rem] w-full items-center gap-3 rounded-xl px-1 py-2 text-left transition-colors active:bg-slate-100", added && "bg-brand-soft", out && "opacity-60")}
										>
											<ProductThumb photo={product.photo} name={product.name} decorative color={color} eager={index < 6} className="size-16 shrink-0 rounded-xl" />
											<span className="min-w-0 flex-1">
												<span className="block truncate text-base font-semibold text-ink">{product.name}</span>
												<span className="mt-0.5 flex items-center gap-2 text-[13px] text-ink-3">
													{promoProducts.has(product.id) && <Badge tone="brand">Promo</Badge>}
													{product.modifierGroupIds.length > 0 ? "Options" : product.kind === "retail" ? (out ? "Out of stock" : `${num(level?.qty ?? 0)} in stock`) : catalog.categoryMap.get(product.categoryId)?.name}
												</span>
											</span>
											<span className="money text-base font-bold text-ink">{rp(product.price)}</span>
											<span aria-hidden className={clsx("grid size-11 shrink-0 place-items-center rounded-full transition-colors", added ? "bg-brand-strong text-white" : "bg-brand-soft text-brand-strong")}>
												{added ? <Check className="size-5" strokeWidth={3} /> : <Plus className="size-5" />}
											</span>
										</button>
									</li>
								);
							})}
						</ul>
					)}
				</div>

				{!lg && priced.itemCount > 0 && (
					<div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center p-3 md:justify-end md:p-5">
						<button
							type="button"
							onClick={() => setCartOpen(true)}
							className="pointer-events-auto flex h-16 w-full max-w-md items-center gap-3 rounded-2xl bg-ink pr-5 pl-3 text-white shadow-overlay transition-transform active:scale-[0.98] md:w-[24rem]"
						>
							<span key={pulse} className="money grid size-10 animate-pop place-items-center rounded-xl bg-brand text-base font-bold">
								{priced.itemCount}
							</span>
							<span className="flex-1 text-left">
								<span className="block text-base font-semibold">View order</span>
								<span className="block text-[13px] text-slate-300">{cart.type === "dine-in" && cart.table ? `Table ${cart.table}` : cart.type === "dine-in" ? "Dine-in" : cart.type === "takeaway" ? "Takeaway" : "Delivery"}</span>
							</span>
							<span className="money text-lg font-bold">{rp(priced.total)}</span>
						</button>
					</div>
				)}
			</div>

			{lg && <aside className="w-[22rem] shrink-0 border-l border-line xl:w-[25rem]">{cartPanel}</aside>}
			{!lg && (
				<Dialog open={cartOpen} onClose={() => setCartOpen(false)} title="Current order" hideTitle variant={md ? "right" : "sheet"} width="26rem" bodyClassName="p-0 overflow-hidden">
					{cartPanel}
				</Dialog>
			)}

			{dialog?.kind === "modifier" && (
				<ModifierDialog
					product={dialog.product}
					initial={dialog.line ? { modifiers: dialog.line.modifiers, qty: dialog.line.qty, note: dialog.line.note } : undefined}
					confirmLabel={dialog.line ? "Update item" : "Add to order"}
					onClose={() => setDialog(null)}
					onConfirm={(choice) => {
						if (dialog.line) api.updateLine(dialog.line.id, { modifiers: choice.modifiers, qty: choice.qty, note: choice.note });
						else {
							api.add(dialog.product.id, choice.modifiers, choice.qty, choice.note);
							flash(dialog.product.id);
						}
						setDialog(null);
					}}
				/>
			)}
			{dialog?.kind === "payment" && (
				<PaymentDialog
					total={priced.total}
					itemCount={priced.itemCount}
					customerName={customer?.name}
					outlet={outlet}
					reference={dialog.reference}
					initialMethod={dialog.method}
					onClose={() => setDialog(null)}
					onComplete={(payments) => finalizeSale(cart, payments)}
				/>
			)}
			{dialog?.kind === "customer" && (
				<CustomerDialog
					onClose={() => setDialog(null)}
					onSelect={(selected) => {
						api.patch({ customerId: selected.id, redeemPoints: 0 });
						setDialog(null);
					}}
				/>
			)}
			{dialog?.kind === "discount" && (
				<DiscountDialog
					title={dialog.line ? `Discount: ${dialog.line.name}` : "Order discount"}
					base={dialog.line ? dialog.line.gross - dialog.line.promoDiscount : priced.gross - priced.promoTotal - priced.lineDiscountTotal}
					current={dialog.line ? dialog.line.discount : cart.orderDiscount}
					onClose={() => setDialog(null)}
					onApply={(discount) => {
						if (dialog.line) api.updateLine(dialog.line.id, { discount });
						else api.setOrderDiscount(discount);
						setDialog(null);
						if (discount) toast({ title: "Discount applied", description: discount.approvedBy ? `Approved by ${catalog.staffMap.get(discount.approvedBy)?.name ?? "a manager"}.` : undefined });
					}}
				/>
			)}
			{dialog?.kind === "held" && (
				<HeldDialog
					held={held ?? []}
					onClose={() => setDialog(null)}
					onResume={(order) => void resume(order)}
					onDelete={async (order) => {
						await db.held.delete(order.id);
						if (cart.heldId === order.id) api.patch({ heldId: undefined, heldLabel: undefined });
						toast({ title: "Held order discarded", tone: "info" });
					}}
				/>
			)}
			{dialog?.kind === "hold" && (
				<HoldDialog
					defaultLabel={cart.heldLabel ?? (cart.type === "dine-in" && cart.table ? `Table ${cart.table}` : customer ? customer.name : `${cart.type === "delivery" ? "Delivery" : "Takeaway"} ${fmtTime(Date.now())}`)}
					onClose={() => setDialog(null)}
					onHold={async (label) => {
						await holdCurrent(label);
						api.clear();
						setCartOpen(false);
						setDialog(null);
						toast({ title: "Order held", description: `${label} is parked in Held orders.` });
					}}
				/>
			)}
			{dialog?.kind === "note" && (
				<NoteDialog
					value={cart.note ?? ""}
					onClose={() => setDialog(null)}
					onSave={(note) => {
						api.patch({ note: note.trim() || undefined });
						setDialog(null);
					}}
				/>
			)}
			{dialog?.kind === "shift" && (
				<OpenShiftDialog
					outletName={outlet?.shortName ?? ""}
					onClose={() => setDialog(null)}
					onOpen={async (float) => {
						await openShift(outletId, session.staffId, float);
						setDialog(null);
						toast({ title: "Shift opened", description: `Float of ${rp(float)} counted into the drawer.` });
					}}
				/>
			)}
			{dialog?.kind === "complete" && <SaleCompleteDialog order={dialog.order} onClose={() => setDialog(null)} />}
		</div>
	);
}

function HoldDialog({ defaultLabel, onClose, onHold }: { defaultLabel: string; onClose: () => void; onHold: (label: string) => void }) {
	const [label, setLabel] = useState(defaultLabel);
	return (
		<Dialog open onClose={onClose} title="Hold order" description="Park this ticket and start another. Resume it from Held orders." variant="responsive" width="26rem">
			<form
				onSubmit={(event) => {
					event.preventDefault();
					onHold(label.trim() || defaultLabel);
				}}
			>
				<Field label="Ticket name" htmlFor="hold-label" hint="A table, a name or what the guest is wearing">
					<Input id="hold-label" value={label} onChange={(event) => setLabel(event.target.value)} autoFocus />
				</Field>
				<Button type="submit" variant="primary" size="lg" block icon={Clock3} className="mt-4">
					Hold order
				</Button>
			</form>
		</Dialog>
	);
}

function NoteDialog({ value, onClose, onSave }: { value: string; onClose: () => void; onSave: (note: string) => void }) {
	const [note, setNote] = useState(value);
	return (
		<Dialog open onClose={onClose} title="Order note" description="Printed on the receipt and the kitchen ticket" variant="responsive" width="28rem">
			<form
				onSubmit={(event) => {
					event.preventDefault();
					onSave(note);
				}}
			>
				<Field label="Note" htmlFor="order-note">
					<Textarea id="order-note" rows={3} value={note} onChange={(event) => setNote(event.target.value)} placeholder="Birthday candle on the cake, serve drinks first" autoFocus />
				</Field>
				<Button type="submit" variant="primary" size="lg" block className="mt-4">
					Save note
				</Button>
			</form>
		</Dialog>
	);
}

function OpenShiftDialog({ outletName, onClose, onOpen }: { outletName: string; onClose: () => void; onOpen: (float: number) => void }) {
	const [float, setFloat] = useState(500_000);
	return (
		<Dialog open onClose={onClose} title={`Open shift at ${outletName}`} description="Count the starting cash in the drawer" variant="responsive" width="26rem">
			<form
				onSubmit={(event) => {
					event.preventDefault();
					onOpen(float);
				}}
			>
				<Field label="Opening float" htmlFor="open-float">
					<MoneyInput id="open-float" value={float} onChange={setFloat} autoFocus />
				</Field>
				<Button type="submit" variant="primary" size="lg" block className="mt-4" disabled={float < 0}>
					Open shift
				</Button>
			</form>
		</Dialog>
	);
}
