import { clsx } from "clsx";
import { useLiveQuery } from "dexie-react-hooks";
import { Box, CircleCheck, Clock3, Copy, FileText, MessageCircle, Package, PackageSearch, RefreshCw, Share2, Truck, Upload, XCircle } from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import { buyAgain, cancelOrder, confirmReceived } from "../../db/actions";
import { CONDITION_LABEL } from "../../db/catalog";
import { useCatalog, useCustomer } from "../../db/hooks";
import { db, DEMO_CUSTOMER_ID, type Order, type OrderEvent } from "../../db/schema";
import { STORE } from "../../lib/brand";
import { addDays, fmtDate, fmtDateTime, fmtDay, fmtDayTime, fmtRange, fmtWeekday, rp, startOfDay } from "../../lib/format";
import { paymentLabel } from "../../lib/payment";
import { COURIER_MAP, courierLabel, courierShort, zoneOf } from "../../lib/shipping";
import { SHOP_STATUS, SHOP_TABS } from "../../lib/status";
import { ConfirmDialog, Dialog, useToast } from "../../ui/overlay";
import { Badge, Button, ButtonLink, EmptyState, IconButton, ProductImage, Wordmark } from "../../ui/primitives";
import { AccountShell } from "../account-shell";
import { Screen, SignInPrompt, WhatsAppSheet } from "../chrome";
import { productCaption } from "../query";

function useMyOrders(): Order[] | undefined {
	return useLiveQuery(async () => (await db.orders.where("customerId").equals(DEMO_CUSTOMER_ID).toArray()).sort((a, b) => b.createdAt - a.createdAt), []);
}

function useOrder(id: string): Order | null | undefined {
	return useLiveQuery(async () => (await db.orders.get(id)) ?? null, [id]);
}

/** Delivery estimate: the day of the out-for-delivery scan, otherwise the courier window from pickup. */
export function etaOf(order: Order): { from: number; to: number; today: boolean } {
	if (order.deliveredAt) return { from: order.deliveredAt, to: order.deliveredAt, today: false };
	const out = order.events.find((event) => event.kind === "tracking" && event.text.includes("diantar"));
	if (out) return { from: out.at, to: out.at, today: startOfDay(out.at) === startOfDay(Date.now()) };
	const courier = COURIER_MAP.get(order.courier);
	const [min, max] = courier?.days[zoneOf(order.address.city)] ?? [2, 3];
	const base = startOfDay(order.shippedAt ?? order.paidAt ?? order.createdAt);
	return { from: addDays(base, min), to: addDays(base, max), today: false };
}

function itemsSummary(order: Order): string {
	return order.items.map((item) => item.name.replace(/ (Black|Original)$/, "")).join(", ");
}

function csMessage(order: Order): string {
	return `Halo HOLLM, saya ingin bertanya tentang pesanan ${order.id} (${itemsSummary(order)}).`;
}

function useBuyAgain() {
	const toast = useToast();
	const navigate = useNavigate();
	return async (order: Order | { productId: string; variant: string; qty: number }[]) => {
		const items = Array.isArray(order) ? order : order.items.map((item) => ({ productId: item.productId, variant: item.variant, qty: item.qty }));
		const added = await buyAgain(items);
		if (added) {
			toast({ title: `${added} produk masuk keranjang` });
			navigate("/keranjang");
		} else toast({ title: "Stok produk ini sedang habis", tone: "error" });
	};
}

/* ------------------------------------------------------------------ 4.1 Pesanan Saya */

function OrderCard({ order }: { order: Order }) {
	const navigate = useNavigate();
	const again = useBuyAgain();
	const status = SHOP_STATUS[order.status];
	const first = order.items[0];
	const more = order.items.length - 1;
	return (
		<li className="rounded-card border border-line bg-white px-4 pt-4 pb-4 md:px-5">
			<div className="flex items-start justify-between gap-3 border-b border-line pb-3">
				<div>
					<Link to={`/pesanan/${order.id}`} className="inline-flex min-h-6 items-center text-[15.5px] font-semibold text-ink hover:underline">
						{order.id}
					</Link>
					<p className="t-body text-muted-ink">{fmtDate(order.createdAt)}</p>
				</div>
				<Badge tone={status.tone} className="h-7 px-3 text-[12.5px]">
					{status.label}
				</Badge>
			</div>
			{first && (
				<Link to={`/pesanan/${order.id}`} className="flex gap-4 pt-3">
					<ProductImage image={first.image} alt="" className="h-[78px] w-[62px] shrink-0 rounded-card" />
					<span className="min-w-0 pt-1">
						<span className="block text-[15.5px] leading-5 text-ink">{first.name}</span>
						<span className="t-body mt-1 block text-muted-ink">{more > 0 ? `+${more} produk lainnya` : `${first.qty} produk`}</span>
					</span>
				</Link>
			)}
			<div className="mt-3 flex items-center justify-between gap-3">
				<p className="text-[15.5px] font-semibold text-ink">
					Total <span className="money ml-1">{rp(order.total)}</span>
				</p>
				{order.status === "shipped" && (
					<Button variant="outline" size="md" className="min-w-[124px]" onClick={() => navigate(`/pesanan/${order.id}/lacak`)}>
						Lacak
					</Button>
				)}
				{order.status === "unpaid" && (
					<Button size="md" className="min-w-[124px]" onClick={() => navigate(`/bayar/${order.id}`)}>
						Bayar
					</Button>
				)}
				{(order.status === "completed" || order.status === "cancelled") && (
					<Button size="md" className="min-w-[124px]" onClick={() => again(order)}>
						Beli lagi
					</Button>
				)}
				{(order.status === "processing" || order.status === "ready") && (
					<Button variant="outline" size="md" className="min-w-[124px]" onClick={() => navigate(`/pesanan/${order.id}`)}>
						Detail
					</Button>
				)}
			</div>
		</li>
	);
}

export function Orders() {
	const orders = useMyOrders();
	const { signedIn, loading } = useCustomer();
	const [params, setParams] = useSearchParams();
	const tab = SHOP_TABS.find((item) => item.key === params.get("status")) ?? SHOP_TABS[0];
	const counts = useMemo(() => new Map(SHOP_TABS.map((item) => [item.key, (orders ?? []).filter(item.match).length])), [orders]);
	const list = (orders ?? []).filter((order) => tab?.match(order));
	return (
		<Screen title="Pesanan Saya" back="/akun" crumbs={[{ label: "Akun", to: "/akun" }, { label: "Pesanan saya" }]} tabs>
			{!loading && !signedIn ? (
				<SignInPrompt />
			) : (
				<AccountShell>
					<div role="tablist" aria-label="Status pesanan" className="no-scrollbar flex gap-2.5 overflow-x-auto px-5 pt-4 md:px-8 lg:px-0 lg:pt-0">
						{SHOP_TABS.map((item) => {
							const active = item.key === tab?.key;
							const count = counts.get(item.key) ?? 0;
							return (
								<button
									key={item.key}
									type="button"
									role="tab"
									aria-selected={active}
									onClick={() => setParams(item.key === "semua" ? {} : { status: item.key }, { replace: true })}
									className={clsx("inline-flex h-11 shrink-0 items-center gap-1.5 rounded-chip border px-4 text-[15px] whitespace-nowrap", active ? "border-sage bg-sage font-semibold text-white" : "border-line bg-white text-ink")}
								>
									{item.label}
									{item.key !== "semua" && count > 0 && <span className={clsx("text-[12px]", active ? "text-white" : "text-muted-ink")}>({count})</span>}
								</button>
							);
						})}
					</div>
					<div className="px-5 pt-4 md:px-8 lg:px-0">
						{orders && list.length === 0 ? (
							<EmptyState icon={Package} title="Belum ada pesanan di sini" action={<ButtonLink to="/produk">Mulai belanja</ButtonLink>} />
						) : (
							<ul className="grid gap-4 xl:grid-cols-2">
								{list.map((order) => (
									<OrderCard key={order.id} order={order} />
								))}
							</ul>
						)}
					</div>
				</AccountShell>
			)}
		</Screen>
	);
}

/* ------------------------------------------------------------------ 4.2 Detail Pesanan (+ 4.7 Hubungi CS sheet) */

function StatusBanner({ order }: { order: Order }) {
	const eta = etaOf(order);
	const map: Record<Order["status"], { icon: typeof Truck; title: string; text: string; tone: string }> = {
		unpaid: { icon: Clock3, title: "Menunggu pembayaran", text: `Bayar sebelum ${fmtDayTime(order.expiresAt)} dengan ${paymentLabel(order.payment)}`, tone: "bg-caramel-light" },
		processing: { icon: Box, title: "Pesanan dikemas", text: "Penjual sedang menyiapkan pesananmu", tone: "bg-cream" },
		ready: { icon: Box, title: "Siap dijemput kurir", text: `Pickup ${COURIER_MAP.get(order.courier)?.name ?? "kurir"} hari ini pukul 15.00-17.00`, tone: "bg-cream" },
		shipped: { icon: Truck, title: "Pesanan dikirim", text: eta.today ? `Tiba hari ini, ${fmtDate(eta.to)}` : `Estimasi tiba ${fmtRange(eta.from, eta.to)} ${new Date(eta.to).getFullYear()}`, tone: "bg-sage-light" },
		completed: { icon: CircleCheck, title: "Pesanan selesai", text: `Diterima ${order.deliveredAt ? fmtDate(order.deliveredAt) : ""}`, tone: "bg-sage-light" },
		cancelled: { icon: XCircle, title: "Pesanan dibatalkan", text: order.cancelReason ?? "Dibatalkan", tone: "bg-error-light" },
	};
	const state = map[order.status];
	return (
		<div className={clsx("flex items-start gap-4 px-5 py-6 md:px-8 lg:rounded-card lg:px-6", state.tone)}>
			<state.icon aria-hidden size={28} strokeWidth={1.5} className="mt-0.5 shrink-0 text-muted-ink" />
			<div>
				<p className="font-serif text-[27px] leading-8 font-medium text-ink">{state.title}</p>
				<p className="t-body mt-1 text-ink">{state.text}</p>
			</div>
		</div>
	);
}

export function OrderDetail() {
	const { id = "" } = useParams();
	const order = useOrder(id);
	const [params, setParams] = useSearchParams();
	const navigate = useNavigate();
	const toast = useToast();
	const again = useBuyAgain();
	const [cancelling, setCancelling] = useState(false);
	const csOpen = params.get("cs") === "1";
	const setCs = (open: boolean) => setParams(open ? { cs: "1" } : {}, { replace: !open });

	if (order === undefined) return <Screen title="Detail Pesanan" back="/pesanan"><div className="h-96" /></Screen>;
	if (order === null) {
		return (
			<Screen title="Detail Pesanan" back="/pesanan">
				<EmptyState icon={PackageSearch} title="Pesanan tidak ditemukan" action={<ButtonLink to="/pesanan">Pesanan saya</ButtonLink>} />
			</Screen>
		);
	}

	const actions = (
		<div className="space-y-3">
			{order.paidAt && (
				<div className="grid grid-cols-2 gap-3">
					<ButtonLink to={`/pesanan/${order.id}/invoice`} variant="outline">
						<FileText aria-hidden size={19} strokeWidth={1.6} />
						Invoice
					</ButtonLink>
					<ButtonLink to={`/pesanan/${order.id}/lacak`} variant="outline">
						<Truck aria-hidden size={19} strokeWidth={1.6} />
						Lacak
					</ButtonLink>
				</div>
			)}
			{order.status === "shipped" && (
				<Button
					className="w-full"
					onClick={async () => {
						await confirmReceived(order.id);
						toast({ title: "Terima kasih, pesanan selesai", description: "Jangan lupa beri ulasan untuk part-nya." });
					}}
				>
					Pesanan diterima
				</Button>
			)}
			{order.status === "unpaid" && (
				<>
					<Button className="w-full" onClick={() => navigate(`/bayar/${order.id}`)}>
						Bayar sekarang
					</Button>
					<Button variant="ghost" className="w-full normal-case tracking-normal" onClick={() => setCancelling(true)}>
						Batalkan pesanan
					</Button>
				</>
			)}
			{(order.status === "completed" || order.status === "cancelled") && (
				<Button className="w-full" onClick={() => again(order)}>
					<RefreshCw aria-hidden size={19} strokeWidth={1.6} />
					Beli lagi
				</Button>
			)}
		</div>
	);

	return (
		<Screen
			title="Detail Pesanan"
			desktopTitle={`Pesanan ${order.id}`}
			back="/pesanan"
			crumbs={[{ label: "Pesanan saya", to: "/pesanan" }, { label: order.id }]}
			actions={<IconButton label="Chat CS tentang pesanan ini" icon={MessageCircle} onClick={() => setCs(true)} />}
			desktopActions={
				<Button variant="outline" size="md" onClick={() => setCs(true)}>
					<MessageCircle aria-hidden size={18} strokeWidth={1.6} />
					Hubungi CS
				</Button>
			}
		>
			<AccountShell>
				<StatusBanner order={order} />
				<div className="px-5 md:px-8 lg:grid lg:grid-cols-[1fr_300px] lg:gap-8 lg:px-0 lg:pt-6">
					<div>
						{order.resi && (
							<section aria-labelledby="resi-title" className="flex items-center justify-between gap-3 border-b border-line py-4">
								<div className="min-w-0">
									<h2 id="resi-title" className="t-label text-muted-ink">
										No. resi
									</h2>
									<p className="mt-1.5 text-[16px] font-semibold text-ink">
										{COURIER_MAP.get(order.courier)?.name} · {order.resi}
									</p>
								</div>
								<button
									type="button"
									onClick={async () => {
										await navigator.clipboard?.writeText(order.resi ?? "").catch(() => undefined);
										toast({ title: "Nomor resi disalin", description: order.resi, tone: "info" });
									}}
									className="inline-flex h-10 shrink-0 items-center rounded-chip border border-line bg-white px-4 text-[15px] text-ink"
								>
									Salin
								</button>
							</section>
						)}
						<section aria-labelledby="kirim-ke-title" className="border-b border-line py-4">
							<h2 id="kirim-ke-title" className="t-label text-muted-ink">
								Dikirim ke
							</h2>
							<p className="mt-1.5 text-[16px] text-ink">
								{order.address.recipient} · {order.address.phone}
							</p>
							<p className="t-body text-muted-ink">
								{order.address.line}, {order.address.district}, {order.address.city} {order.address.postal}
							</p>
						</section>
						<section aria-labelledby="produk-pesanan-title" className="border-b border-line py-4">
							<h2 id="produk-pesanan-title" className="t-label text-muted-ink">
								Produk · {order.id}
							</h2>
							<ul className="mt-3 space-y-3">
								{order.items.map((item) => (
									<li key={item.productId + item.variant} className="flex gap-4">
										<ProductImage image={item.image} alt="" className="h-[78px] w-[62px] shrink-0 rounded-card" />
										<div className="min-w-0 flex-1">
											<Link to={`/produk/${item.productId}`} className="inline-flex min-h-6 items-center text-[15.5px] leading-5 text-ink hover:underline">
												{item.name}
											</Link>
											<p className="t-body mt-2 text-muted-ink">
												{item.variant} · {item.qty}x
											</p>
										</div>
										<p className="money shrink-0 text-[15.5px] font-semibold text-ink">{rp(item.price * item.qty)}</p>
									</li>
								))}
							</ul>
						</section>
						<dl className="t-body-lg space-y-1 py-4">
							<div className="flex justify-between">
								<dt className="text-muted-ink">Subtotal</dt>
								<dd className="money text-ink">{rp(order.subtotal)}</dd>
							</div>
							<div className="flex justify-between">
								<dt className="text-muted-ink">Ongkir · {courierShort(order.courier)}</dt>
								<dd className="money text-ink">{rp(order.shipping)}</dd>
							</div>
							<div className="flex justify-between">
								<dt className="text-muted-ink">Asuransi</dt>
								<dd className="money text-ink">{rp(order.insurance)}</dd>
							</div>
							<div className="flex justify-between font-semibold">
								<dt className="text-ink">{order.paidAt ? `Dibayar dengan ${paymentLabel(order.payment)}` : `Total (${paymentLabel(order.payment)})`}</dt>
								<dd className="money text-ink">{rp(order.total)}</dd>
							</div>
						</dl>
						{order.note && <p className="t-body mb-4 rounded-card bg-cream px-4 py-3 text-ink">Catatan: {order.note}</p>}
						<div className="pb-6 lg:hidden">{actions}</div>
					</div>
					<aside aria-label="Aksi pesanan" className="hidden lg:block">
						<div className="sticky top-6 rounded-card border border-line bg-white p-5">
							<p className="t-body text-muted-ink">Dipesan {fmtDateTime(order.createdAt)}</p>
							<p className="t-body mb-4 text-muted-ink">{courierLabel(order.courier)}</p>
							{actions}
						</div>
					</aside>
				</div>
			</AccountShell>
			<WhatsAppSheet open={csOpen} onClose={() => setCs(false)} message={csMessage(order)} />
			<ConfirmDialog
				open={cancelling}
				onClose={() => setCancelling(false)}
				danger
				title="Batalkan pesanan?"
				confirmLabel="Ya, batalkan"
				onConfirm={async () => {
					await cancelOrder(order.id, "Dibatalkan pembeli", order.customerName);
					setCancelling(false);
					toast({ title: "Pesanan dibatalkan", tone: "info" });
				}}
			>
				Pesanan {order.id} akan dibatalkan dan stok dikembalikan. Kamu bisa memesan ulang kapan saja.
			</ConfirmDialog>
		</Screen>
	);
}

/* ------------------------------------------------------------------ 4.3 Lacak Pesanan */

function timelineOf(order: Order): { event: OrderEvent; title: string; sub: string }[] {
	return order.events
		.filter((event) => event.kind === "tracking" || (event.kind === "payment" && event.text.startsWith("Pembayaran diterima")) || (event.kind === "status" && (event.text.startsWith("Pesanan diproses") || event.text.startsWith("Pesanan dikemas") || event.text.startsWith("Pesanan selesai") || event.text.startsWith("Pesanan diterima"))))
		.map((event) => {
			if (event.kind === "payment") return { event, title: "Pembayaran berhasil", sub: `${fmtDayTime(event.at)} · ${paymentLabel(order.payment)}` };
			if (event.text.startsWith("Pesanan dikemas")) return { event, title: "Pesanan diproses penjual", sub: fmtDayTime(event.at) };
			return { event, title: event.text, sub: event.place ? `${fmtDayTime(event.at)} · ${event.place}` : fmtDayTime(event.at) };
		});
}

export function Tracking() {
	const { id = "" } = useParams();
	const order = useOrder(id);
	const toast = useToast();
	const [cs, setCs] = useState(false);
	if (order === undefined) return <Screen title="Lacak Pesanan" back="/pesanan"><div className="h-96" /></Screen>;
	if (order === null) {
		return (
			<Screen title="Lacak Pesanan" back="/pesanan">
				<EmptyState icon={PackageSearch} title="Pesanan tidak ditemukan" action={<ButtonLink to="/pesanan">Pesanan saya</ButtonLink>} />
			</Screen>
		);
	}
	const courier = COURIER_MAP.get(order.courier);
	const eta = etaOf(order);
	const items = timelineOf(order);
	const csButton = (
		<Button variant="outline" className="w-full" onClick={() => setCs(true)}>
			<MessageCircle aria-hidden size={19} strokeWidth={1.6} />
			Hubungi CS
		</Button>
	);
	return (
		<Screen title="Lacak Pesanan" back={`/pesanan/${order.id}`} crumbs={[{ label: "Pesanan saya", to: "/pesanan" }, { label: order.id, to: `/pesanan/${order.id}` }, { label: "Lacak" }]} width="narrow" bottomBar={csButton}>
			<div className="px-5 pt-5 md:px-8 lg:px-0 lg:pt-0">
				<div className="rounded-card border border-line bg-white p-5">
					<div className="flex items-center gap-4">
						<span aria-hidden className="grid size-[52px] shrink-0 place-items-center rounded-card bg-sage-dark text-[14px] font-bold text-white">
							{courier?.mark}
						</span>
						<div className="min-w-0 flex-1">
							<p className="text-[16.5px] font-semibold text-ink">{courierLabel(order.courier)}</p>
							<p className="t-body text-muted-ink">{order.resi ?? "Resi terbit setelah pesanan dikemas"}</p>
						</div>
						{order.resi && (
							<IconButton
								label="Salin nomor resi"
								icon={Copy}
								onClick={async () => {
									await navigator.clipboard?.writeText(order.resi ?? "").catch(() => undefined);
									toast({ title: "Nomor resi disalin", tone: "info" });
								}}
							/>
						)}
					</div>
					<div className="mt-4 flex items-center justify-between border-t border-line pt-4">
						<span className="t-body text-muted-ink">{order.status === "completed" ? "Tiba" : "Estimasi tiba"}</span>
						<span className="text-[15.5px] font-semibold text-ink">{eta.from === eta.to ? fmtWeekday(eta.to) : `${fmtRange(eta.from, eta.to)} ${new Date(eta.to).getFullYear()}`}</span>
					</div>
				</div>
				{items.length === 0 ? (
					<p className="t-body mt-6 text-muted-ink">Belum ada riwayat perjalanan. Status muncul setelah pembayaran diterima.</p>
				) : (
					<ol className="relative mt-7 pl-1" aria-label="Riwayat perjalanan paket">
						{items.map((item, index) => {
							const latest = index === 0;
							return (
								<li key={`${item.event.at}-${item.title}`} className="relative flex gap-5 pb-8 last:pb-0">
									{index < items.length - 1 && <span aria-hidden className={clsx("absolute top-6 left-[11px] h-full w-[1.5px]", latest ? "bg-sage" : "bg-line")} />}
									<span aria-hidden className={clsx("relative z-10 mt-0.5 grid size-6 shrink-0 place-items-center rounded-full", latest ? "border-2 border-sage bg-white" : "bg-transparent")}>
										<span className={clsx("rounded-full", latest ? "size-2.5 bg-sage" : "size-3 bg-line")} />
									</span>
									<div>
										<p className={clsx("text-[16px] leading-6", latest ? "font-semibold text-ink" : "text-muted-ink")}>{item.title}</p>
										<p className="t-body text-muted-ink">{item.sub}</p>
									</div>
								</li>
							);
						})}
					</ol>
				)}
				<div className="mt-8 hidden lg:block">{csButton}</div>
			</div>
			<WhatsAppSheet open={cs} onClose={() => setCs(false)} message={csMessage(order)} />
		</Screen>
	);
}

/* ------------------------------------------------------------------ 4.4 Riwayat & Beli Lagi */

export function History() {
	const orders = useMyOrders();
	const { productMap } = useCatalog();
	const again = useBuyAgain();
	const toast = useToast();
	const [review, setReview] = useState<{ name: string; productId: string } | null>(null);
	const [stars, setStars] = useState(5);
	const [text, setText] = useState("");
	const purchases = useMemo(() => {
		const seen = new Set<string>();
		const rows: { order: Order; item: Order["items"][number] }[] = [];
		for (const order of orders ?? []) {
			if (order.status !== "completed") continue;
			for (const item of order.items) {
				const key = `${item.productId}::${item.variant}`;
				if (seen.has(key)) continue;
				seen.add(key);
				rows.push({ order, item });
			}
		}
		return rows;
	}, [orders]);

	return (
		<Screen title="Riwayat Pembelian" desktopTitle="Riwayat & beli lagi" subtitle="Produk yang pernah kamu beli" back="/akun" crumbs={[{ label: "Akun", to: "/akun" }, { label: "Riwayat pembelian" }]}>
			<AccountShell>
				<div className="px-5 pt-4 md:px-8 lg:px-0 lg:pt-0">
					<p className="t-body text-muted-ink lg:hidden">Produk yang pernah kamu beli</p>
					{orders && purchases.length === 0 ? (
						<EmptyState icon={RefreshCw} title="Belum ada pembelian selesai" action={<ButtonLink to="/produk">Mulai belanja</ButtonLink>} />
					) : (
						<ul className="divide-y divide-line lg:grid lg:grid-cols-2 lg:gap-x-8 lg:divide-y-0">
							{purchases.map(({ order, item }) => {
								const product = productMap.get(item.productId);
								return (
									<li key={`${item.productId}-${item.variant}`} className="flex gap-4 py-5 lg:border-b lg:border-line">
										<ProductImage image={item.image} alt="" className="h-[155px] w-[118px] shrink-0 rounded-card" />
										<div className="min-w-0 flex-1">
											<p className="t-caption text-muted-ink">{product ? productCaption(product, item.condition) : CONDITION_LABEL[item.condition]}</p>
											<Link to={`/produk/${item.productId}`} className="mt-1 flex min-h-6 items-center text-[16px] leading-6 text-ink hover:underline">
												{item.name}
											</Link>
											<p className="t-body mt-0.5 text-muted-ink">
												{item.variant} · {product?.series[0] ?? ""} · dibeli {fmtDate(order.createdAt)}
											</p>
											<p className="money mt-1 text-[16px] font-semibold text-ink">{rp(product?.variants.find((variant) => variant.name === item.variant)?.price ?? item.price)}</p>
											<div className="mt-3 flex items-center gap-4">
												<Button size="md" onClick={() => again([{ productId: item.productId, variant: item.variant, qty: 1 }])}>
													<RefreshCw aria-hidden size={18} strokeWidth={1.6} />
													Beli lagi
												</Button>
												<button
													type="button"
													onClick={() => {
														setReview({ name: item.name, productId: item.productId });
														setStars(5);
														setText("");
													}}
													className="min-h-11 px-1 text-[15px] text-muted-ink hover:text-ink"
												>
													Ulas
												</button>
											</div>
										</div>
									</li>
								);
							})}
						</ul>
					)}
				</div>
			</AccountShell>
			<Dialog
				open={review !== null}
				onClose={() => setReview(null)}
				title="Ulas produk"
				description={review?.name}
				width="28rem"
				footer={
					<Button
						className="w-full"
						onClick={() => {
							setReview(null);
							toast({ title: "Terima kasih atas ulasannya", description: "Di demo ini ulasan tidak dipublikasikan." });
						}}
					>
						Kirim ulasan
					</Button>
				}
			>
				<fieldset>
					<legend className="t-label text-muted-ink">Rating</legend>
					<div className="mt-2 flex gap-1">
						{[1, 2, 3, 4, 5].map((value) => (
							<button key={value} type="button" aria-label={`${value} bintang`} aria-pressed={stars === value} onClick={() => setStars(value)} className="grid size-11 place-items-center">
								<svg viewBox="0 0 20 20" aria-hidden className="size-7 text-caramel" fill={value <= stars ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.3}>
									<path d="m10 2.6 2.3 4.7 5.1.7-3.7 3.6.9 5.1L10 14.3l-4.6 2.4.9-5.1L2.6 8l5.1-.7Z" strokeLinejoin="round" />
								</svg>
							</button>
						))}
					</div>
				</fieldset>
				<label htmlFor="review-text" className="t-label mt-4 block text-muted-ink">
					Ceritakan pengalamanmu
				</label>
				<textarea id="review-text" value={text} onChange={(event) => setText(event.target.value)} rows={4} placeholder="Cocok di mesin apa, hasil copy, kecepatan kirim…" className="mt-2 w-full rounded-control border border-line bg-white px-4 py-3 text-[15px] outline-none focus:border-sage-dark" />
			</Dialog>
		</Screen>
	);
}

/* ------------------------------------------------------------------ 4.6 Invoice */

export function invoiceNumber(order: Order): string {
	const d = new Date(order.createdAt);
	return `INV/${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}/HLM/${order.id.slice(-4)}`;
}

export function Invoice() {
	const { id = "" } = useParams();
	const order = useOrder(id);
	const { signedIn } = useCustomer();
	const toast = useToast();
	if (order === undefined) return <Screen title="Invoice" back="/pesanan"><div className="h-96" /></Screen>;
	if (order === null || !signedIn) {
		return (
			<Screen title="Invoice" back="/pesanan">
				{signedIn ? <EmptyState icon={PackageSearch} title="Pesanan tidak ditemukan" action={<ButtonLink to="/pesanan">Pesanan saya</ButtonLink>} /> : <SignInPrompt />}
			</Screen>
		);
	}
	const paid = Boolean(order.paidAt);
	const share = async () => {
		if (navigator.share) {
			await navigator.share({ title: invoiceNumber(order), url: location.href }).catch(() => undefined);
			return;
		}
		await navigator.clipboard?.writeText(location.href).catch(() => undefined);
		toast({ title: "Link invoice disalin", tone: "info" });
	};
	return (
		<Screen
			title="Invoice"
			back={`/pesanan/${order.id}`}
			crumbs={[{ label: "Pesanan saya", to: "/pesanan" }, { label: order.id, to: `/pesanan/${order.id}` }, { label: "Invoice" }]}
			width="narrow"
			actions={<IconButton label="Bagikan invoice" icon={Share2} onClick={share} />}
			desktopActions={
				<Button size="md" onClick={() => window.print()}>
					<Upload aria-hidden size={18} strokeWidth={1.6} />
					Unduh PDF
				</Button>
			}
		>
			<div className="px-5 pt-5 md:px-8 lg:px-0 lg:pt-0">
				<article aria-label={`Invoice ${invoiceNumber(order)}`} className="print-area rounded-card border border-line bg-white px-6 py-7 shadow-float md:px-9 md:py-9">
					<div className="flex items-start justify-between gap-4">
						<Wordmark className="items-start" />
						<p className="pt-2 text-[14px] font-semibold tracking-[0.24em] text-muted-ink">INVOICE</p>
					</div>
					<div className="mt-5 flex items-center justify-between gap-3 border-b border-line pb-5">
						<div>
							<p className="text-[16px] font-semibold text-ink">{invoiceNumber(order)}</p>
							<p className="t-body text-muted-ink">
								Tanggal {fmtDate(order.paidAt ?? order.createdAt)} · {paid ? "Lunas" : "Belum lunas"}
							</p>
						</div>
						<Badge tone={paid ? "sage" : "caramel"} className="h-8 px-3.5 text-[13px] tracking-[0.04em]">
							{paid ? "LUNAS" : "BELUM LUNAS"}
						</Badge>
					</div>
					<div className="border-b border-line py-5">
						<p className="t-label text-muted-ink">Ditagihkan ke</p>
						<p className="mt-1.5 text-[16px] font-semibold text-ink">{order.address.recipient}</p>
						<p className="t-body text-muted-ink">
							{order.address.line}, {order.address.city} {order.address.postal}
						</p>
					</div>
					<table className="mt-5 w-full text-left">
						<thead>
							<tr className="t-label text-muted-ink">
								<th scope="col" className="pb-2 font-semibold">
									Produk
								</th>
								<th scope="col" className="pb-2 text-right font-semibold">
									Jumlah
								</th>
							</tr>
						</thead>
						<tbody className="align-top">
							{order.items.map((item) => (
								<tr key={item.productId + item.variant}>
									<td className="py-2 pr-4">
										<span className="block text-[15px] leading-5 text-ink">
											{item.name} · {item.variant}
										</span>
										<span className="t-body text-muted-ink">
											{item.qty} × {rp(item.price)}
										</span>
									</td>
									<td className="money py-2 text-right text-[15px] text-ink">{rp(item.price * item.qty)}</td>
								</tr>
							))}
						</tbody>
					</table>
					<dl className="t-body-lg mt-3 space-y-1 border-t border-line pt-4">
						<div className="flex justify-between">
							<dt className="text-muted-ink">Subtotal</dt>
							<dd className="money text-ink">{rp(order.subtotal)}</dd>
						</div>
						<div className="flex justify-between">
							<dt className="text-muted-ink">Ongkir ({courierShort(order.courier).replace("J&T Express", "J&T")})</dt>
							<dd className="money text-ink">{rp(order.shipping)}</dd>
						</div>
						<div className="flex justify-between">
							<dt className="text-muted-ink">Asuransi</dt>
							<dd className="money text-ink">{rp(order.insurance)}</dd>
						</div>
					</dl>
					<div className="mt-4 flex items-center justify-between rounded-card bg-cream px-5 py-4">
						<span className="text-[17px] font-semibold text-ink">Total</span>
						<span className="money text-[22px] font-semibold text-ink">{rp(order.total)}</span>
					</div>
					<p className="t-body mt-5 text-muted-ink">{paid && order.paidAt ? `Dibayar via ${paymentLabel(order.payment)} · ${fmtDateTime(order.paidAt)}` : `Menunggu pembayaran via ${paymentLabel(order.payment)} sebelum ${fmtDay(order.expiresAt)}`}</p>
					<p className="t-body text-muted-ink">
						{STORE.legalName} · {STORE.site}
					</p>
					<p className="t-body-sm mt-4 text-muted-ink">Dokumen demo dari toko fiktif, bukan bukti transaksi sungguhan.</p>
				</article>
				<Button className="print-hide mt-6 w-full lg:hidden" onClick={() => window.print()}>
					<Upload aria-hidden size={19} strokeWidth={1.6} />
					Unduh PDF
				</Button>
			</div>
		</Screen>
	);
}
