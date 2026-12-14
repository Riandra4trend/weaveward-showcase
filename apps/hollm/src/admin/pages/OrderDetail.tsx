import { clsx } from "clsx";
import { useLiveQuery } from "dexie-react-hooks";
import { MessageCircle, PackageX } from "lucide-react";
import { type FormEvent, useState } from "react";
import { Link, useParams } from "react-router";
import { addOrderNote, markDelivered, markPickedUp, requestPickup } from "../../db/actions";
import { useAdminSession } from "../../db/hooks";
import { db, type Order } from "../../db/schema";
import { fmtDateTime, fmtDayTime, kg, rp } from "../../lib/format";
import { paymentLabel } from "../../lib/payment";
import { courierLabel, courierShort } from "../../lib/shipping";
import { useToast } from "../../ui/overlay";
import { Button, ButtonLink, EmptyState, Ico, ProductImage, Skeleton, TextField } from "../../ui/primitives";
import { CancelOrdersDialog, ManualResiDialog } from "../dialogs";
import { customerWhatsapp, paymentState, useNow } from "../data";
import { Card, CardTitle, OrderBadge, PageHeader } from "../ui";

export function OrderDetailPage() {
	const { id = "" } = useParams();
	const order = useLiveQuery(() => db.orders.get(id).then((found) => found ?? null), [id]);
	if (order === undefined) return <Skeleton className="h-96" />;
	if (order === null)
		return (
			<div className="rounded-admin border border-line bg-white">
				<h1 className="sr-only">Pesanan tidak ditemukan</h1>
				<EmptyState icon={PackageX} title="Pesanan tidak ditemukan" action={<ButtonLink to="/admin/pesanan">Kembali ke pesanan</ButtonLink>}>
					Periksa lagi nomor pesanan {id}.
				</EmptyState>
			</div>
		);
	return <Detail order={order} />;
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
	return (
		<div className="flex items-baseline justify-between gap-4">
			<dt className={strong ? "font-semibold text-ink" : "text-muted-ink"}>{label}</dt>
			<dd className={clsx("money text-right break-all", strong ? "font-semibold text-ink" : "text-ink")}>{value}</dd>
		</div>
	);
}

function Detail({ order }: { order: Order }) {
	const now = useNow();
	const toast = useToast();
	const { user } = useAdminSession();
	const by = user?.name ?? "Admin";
	const [cancel, setCancel] = useState(false);
	const [resi, setResi] = useState(false);
	const [note, setNote] = useState("");
	const items = order.items.reduce((sum, item) => sum + item.qty, 0);
	const events = [...order.events].sort((a, b) => b.at - a.at);
	const address = [order.address.line, order.address.district, order.address.city, `${order.address.province} ${order.address.postal}`].join(", ");
	const payment = paymentState(order, now);

	const run = async (action: () => Promise<number>, title: string) => {
		const done = await action();
		toast(done > 0 ? { title } : { tone: "error", title: "Status pesanan sudah berubah", description: "Muat ulang halaman untuk melihat status terbaru." });
	};

	const submitNote = async (event: FormEvent) => {
		event.preventDefault();
		if (!note.trim()) return;
		await addOrderNote(order.id, note, by);
		setNote("");
		toast({ title: "Catatan ditambahkan" });
	};

	const actions = (() => {
		switch (order.status) {
			case "processing":
				return (
					<>
						<Button variant="outline" size="md" onClick={() => setCancel(true)}>
							Batalkan
						</Button>
						<Button size="md" onClick={() => run(() => requestPickup([order.id], by), "Pesanan diproses, pickup diminta")}>
							Proses & Request Pickup
						</Button>
					</>
				);
			case "ready":
				return (
					<>
						{!order.resi && (
							<Button variant="outline" size="md" onClick={() => setResi(true)}>
								Input resi manual
							</Button>
						)}
						{!order.pickupRequested && (
							<Button size="md" onClick={() => run(() => requestPickup([order.id], by), "Pickup diminta, resi terbit")}>
								Request pickup
							</Button>
						)}
						{order.resi && (
							<>
								<ButtonLink to={`/admin/pengiriman/resi?ids=${order.id}`} variant="outline" size="md">
									Cetak resi
								</ButtonLink>
								<Button size="md" onClick={() => run(() => markPickedUp([order.id], by), "Ditandai sudah dijemput kurir")}>
									Tandai sudah dijemput
								</Button>
							</>
						)}
					</>
				);
			case "shipped":
				return (
					<Button size="md" onClick={() => run(() => markDelivered([order.id], by), "Pesanan ditandai terkirim")}>
						Tandai terkirim
					</Button>
				);
			case "unpaid":
				return (
					<Button variant="outline" size="md" onClick={() => setCancel(true)}>
						Batalkan
					</Button>
				);
			default:
				return null;
		}
	})();

	return (
		<div>
			<PageHeader
				title={order.id}
				titleExtra={<OrderBadge status={order.status} />}
				subtitle={
					<nav aria-label="Breadcrumb">
						<Link to="/admin/pesanan" className="inline-flex min-h-6 items-center hover:text-ink hover:underline">
							Pesanan
						</Link>{" "}
						› Detail · {fmtDateTime(order.createdAt)}
					</nav>
				}
				actions={actions}
			/>

			<div className="mt-7 grid items-start gap-6 md:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_376px]">
				<Card className="p-5 md:col-span-2 md:p-6 xl:col-span-1">
					<CardTitle>Produk ({items})</CardTitle>
					<ul className="mt-4 divide-y divide-line">
						{order.items.map((item) => (
							<li key={`${item.productId}-${item.variant}`} className="flex gap-4 py-3 first:pt-0">
								<ProductImage image={item.image} alt="" className="h-[72px] w-14 shrink-0 rounded-control" />
								<div className="min-w-0 flex-1">
									<p className="text-[14.5px] font-medium text-ink">{item.name}</p>
									<p className="t-body-sm mt-1 text-muted-ink">
										{item.variant} · {item.qty}x · {kg(item.weightKg)}
									</p>
								</div>
								<p className="money shrink-0 font-semibold text-ink">{rp(item.price * item.qty)}</p>
							</li>
						))}
					</ul>
					<dl className="t-body mt-2 flex flex-col gap-2.5 border-t border-line pt-4">
						<Row label="Subtotal" value={rp(order.subtotal)} />
						<Row label={`Ongkir · ${courierShort(order.courier)}`} value={rp(order.shipping)} />
						{order.insurance > 0 && <Row label="Asuransi" value={rp(order.insurance)} />}
						<Row label={`Total dibayar (${paymentLabel(order.payment)})`} value={rp(order.total)} strong />
					</dl>
				</Card>

				<div className="grid gap-6 md:col-span-2 md:grid-cols-2 xl:col-span-1 xl:grid-cols-1">
					<Card className="p-5 md:p-6">
						<CardTitle>Customer & alamat</CardTitle>
						<p className="mt-3 font-medium text-ink">{order.customerName}</p>
						<p className="t-body-sm mt-0.5 break-words text-muted-ink">
							{order.customerPhone} · {order.customerEmail}
						</p>
						<p className="t-body mt-3 text-ink">
							<span className="sr-only">Alamat: </span>
							{order.address.recipient !== order.customerName && `${order.address.recipient}, `}
							{address}
						</p>
						<p className="t-body-sm mt-3 text-muted-ink">
							{courierLabel(order.courier)}
							{order.resi && ` · Resi ${order.resi}${order.resiManual ? " (manual)" : ""}`}
						</p>
						{order.note && (
							<p className="t-body-sm mt-2 rounded-card bg-cream px-3 py-2 text-ink">
								<span className="font-semibold">Catatan pembeli:</span> {order.note}
							</p>
						)}
						{order.cancelReason && <p className="t-body-sm mt-2 text-error-ink">Dibatalkan: {order.cancelReason}</p>}
						<a
							href={customerWhatsapp(order.customerPhone, `Halo ${order.customerName.split(" ")[0]}, kami dari HOLLM ingin mengabari pesanan ${order.id}.`)}
							target="_blank"
							rel="noopener noreferrer"
							className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-4 text-[13.5px] font-medium text-ink hover:bg-cream"
						>
							<Ico icon={MessageCircle} size={18} />
							Chat WhatsApp
						</a>
					</Card>

					<Card className="p-5 md:p-6">
						<CardTitle>Pembayaran</CardTitle>
						<dl className="t-body mt-4 flex flex-col gap-3">
							<Row label="Metode" value={`${paymentLabel(order.payment)} (payment gateway)`} />
							<div className="flex items-baseline justify-between gap-4">
								<dt className="text-muted-ink">ID transaksi</dt>
								<dd className="min-w-0 truncate text-right text-ink" title={order.transactionId}>
									{order.transactionId ?? "Belum ada"}
								</dd>
							</div>
							<Row label="Status" value={payment} />
							<Row label="Dibayar" value={order.paidAt ? fmtDateTime(order.paidAt) : payment === "Pending" ? `Batas ${fmtDayTime(order.expiresAt)}` : "Tidak dibayar"} />
						</dl>
					</Card>
				</div>
			</div>

			<Card className="mt-6 p-5 md:p-6">
				<CardTitle>Log status</CardTitle>
				<ol className="mt-5">
					{events.map((event, index) => (
						<li key={`${event.at}-${index}`} className="relative flex gap-4 pb-6 last:pb-0">
							{index < events.length - 1 && <span aria-hidden className="absolute top-3 left-[5px] h-full w-px bg-sand" />}
							<span aria-hidden className={clsx("relative mt-1.5 size-[11px] shrink-0 rounded-full", index === 0 ? "bg-sage" : "bg-sand")} />
							<div className="min-w-0">
								<p className={clsx("text-[14.5px] text-ink", index === 0 && "font-semibold")}>
									{event.kind === "note" && <span className="mr-1.5 text-caramel-ink">Catatan:</span>}
									{event.text}
								</p>
								<p className="t-body-sm mt-0.5 text-muted-ink">
									{fmtDayTime(event.at)} · {event.by}
									{event.place && ` · ${event.place}`}
								</p>
							</div>
						</li>
					))}
				</ol>
				<form onSubmit={submitNote} className="mt-6 flex flex-col gap-3 border-t border-line pt-5 sm:flex-row sm:items-end">
					<TextField label="Tambah catatan" placeholder="Misalnya: pembeli minta dikirim sebelum jam 3" value={note} onChange={(event) => setNote(event.target.value)} className="flex-1" maxLength={200} />
					<Button type="submit" variant="outline" disabled={!note.trim()}>
						Simpan catatan
					</Button>
				</form>
			</Card>

			{cancel && <CancelOrdersDialog ids={[order.id]} by={by} onClose={() => setCancel(false)} />}
			{resi && <ManualResiDialog orderId={order.id} by={by} onClose={() => setResi(false)} />}
		</div>
	);
}
