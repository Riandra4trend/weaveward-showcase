import { clsx } from "clsx";
import { useLiveQuery } from "dexie-react-hooks";
import { Box, ChevronRight, MapPin, Plus, QrCode, ShoppingBag, Truck } from "lucide-react";
import { useMemo, useState, useSyncExternalStore } from "react";
import { Link, useNavigate } from "react-router";
import { ActionError, placeOrder } from "../../db/actions";
import { type CartEntry, useCart } from "../../db/hooks";
import { type Address, type CourierId, db, type PaymentMethod } from "../../db/schema";
import { kg, rp } from "../../lib/format";
import { PAYMENT_MAP, PAYMENT_OPTIONS, type PaymentOption } from "../../lib/payment";
import { COURIER_MAP, defaultCourier, GROUP_LABEL, insuranceFee, quotes, type ShippingQuote } from "../../lib/shipping";
import { Dialog, useToast } from "../../ui/overlay";
import { Button, ButtonLink, EmptyState, InfoBox, ProductImage, RadioDot, Toggle } from "../../ui/primitives";
import { Panel, Screen } from "../chrome";

/* ------------------------------------------------------------------ checkout draft (kept in localStorage between the three steps) */

interface Draft {
	addressId?: string;
	courier?: CourierId;
	insurance: boolean;
	note: string;
	payment: PaymentMethod;
}

const KEY = "hollm.checkout";
const DEFAULT_DRAFT: Draft = { insurance: true, note: "", payment: "gopay" };
const listeners = new Set<() => void>();
let cached: { raw: string | null; value: Draft } = { raw: null, value: DEFAULT_DRAFT };

function readDraft(): Draft {
	const raw = localStorage.getItem(KEY);
	if (raw === cached.raw) return cached.value;
	let value = DEFAULT_DRAFT;
	try {
		value = raw ? { ...DEFAULT_DRAFT, ...(JSON.parse(raw) as Partial<Draft>) } : DEFAULT_DRAFT;
	} catch {
		value = DEFAULT_DRAFT;
	}
	cached = { raw, value };
	return value;
}

export function updateDraft(patch: Partial<Draft>): void {
	localStorage.setItem(KEY, JSON.stringify({ ...readDraft(), ...patch }));
	for (const notify of listeners) notify();
}

function useDraft(): Draft {
	return useSyncExternalStore(
		(notify) => {
			listeners.add(notify);
			return () => listeners.delete(notify);
		},
		readDraft,
		() => DEFAULT_DRAFT,
	);
}

/** Everything the three checkout screens share: selected lines, address, courier quotes and totals. */
function useCheckout() {
	const entries = useCart();
	const addresses = useLiveQuery(() => db.addresses.toArray(), []);
	const draft = useDraft();
	return useMemo(() => {
		const lines = (entries ?? []).filter((entry) => entry.line.selected && entry.variant.stock > 0);
		const address = addresses?.find((item) => item.id === draft.addressId) ?? addresses?.find((item) => item.primary) ?? addresses?.[0];
		const weight = Math.round(lines.reduce((sum, entry) => sum + entry.product.weightKg * entry.line.qty, 0) * 10) / 10;
		const options = address ? quotes(address.city, weight) : [];
		const wanted = draft.courier ?? defaultCourier(weight);
		const quote = options.find((item) => item.courier.id === wanted) ?? options.find((item) => item.courier.id === defaultCourier(weight)) ?? options[0];
		const subtotal = lines.reduce((sum, entry) => sum + entry.variant.price * entry.line.qty, 0);
		const insurance = draft.insurance ? insuranceFee(subtotal) : 0;
		const shipping = quote?.cost ?? 0;
		const dims = lines.length
			? [Math.max(...lines.map((entry) => entry.product.dims[0])) + 5, Math.max(...lines.map((entry) => entry.product.dims[1])) + 3, Math.min(120, lines.reduce((sum, entry) => sum + entry.product.dims[2] * entry.line.qty, 0)) + 3]
			: [0, 0, 0];
		return { loading: entries === undefined || addresses === undefined, lines, addresses: addresses ?? [], address, weight, dims, options, quote, subtotal, insurance, shipping, total: subtotal + shipping + insurance, draft };
	}, [entries, addresses, draft]);
}

function lineDetail(entry: CartEntry): string {
	return `${entry.variant.name} · ${entry.line.qty}x`;
}

function EmptyCheckout() {
	return (
		<EmptyState icon={ShoppingBag} title="Belum ada produk dipilih" action={<ButtonLink to="/keranjang">Kembali ke keranjang</ButtonLink>}>
			Pilih produk di keranjang dulu, lalu lanjut checkout.
		</EmptyState>
	);
}

function AddressPicker({ open, onClose, addresses, current }: { open: boolean; onClose: () => void; addresses: Address[]; current?: string }) {
	return (
		<Dialog open={open} onClose={onClose} title="Pilih alamat pengiriman" width="30rem">
			<ul className="space-y-3">
				{addresses.map((address) => (
					<li key={address.id}>
						<button
							type="button"
							onClick={() => {
								updateDraft({ addressId: address.id, courier: undefined });
								onClose();
							}}
							className={clsx("flex w-full items-start gap-3 rounded-card border bg-white p-4 text-left", address.id === current ? "border-sage-dark" : "border-line")}
						>
							<RadioDot checked={address.id === current} />
							<span className="min-w-0">
								<span className="block text-[15px] font-semibold text-ink">
									{address.label} · {address.recipient}
								</span>
								<span className="t-body-sm mt-0.5 block text-muted-ink">
									{address.line}, {address.district}, {address.city} {address.postal}
								</span>
							</span>
						</button>
					</li>
				))}
			</ul>
			<ButtonLink to="/akun/alamat/baru?kembali=checkout" variant="outline" className="mt-4 w-full">
				<Plus aria-hidden size={18} />
				Tambah alamat
			</ButtonLink>
		</Dialog>
	);
}

function Summary({ subtotal, shipping, insurance, courier }: { subtotal: number; shipping: number; insurance: number; courier?: string }) {
	return (
		<dl className="t-body-lg space-y-1">
			<div className="flex justify-between">
				<dt className="text-ink">Subtotal</dt>
				<dd className="money text-ink">{rp(subtotal)}</dd>
			</div>
			<div className="flex justify-between">
				<dt className="text-ink">Ongkir{courier ? <span className="sr-only"> {courier}</span> : null}</dt>
				<dd className="money text-ink">{rp(shipping)}</dd>
			</div>
			<div className="flex justify-between">
				<dt className="text-ink">Asuransi</dt>
				<dd className="money text-ink">{rp(insurance)}</dd>
			</div>
		</dl>
	);
}

function TotalBar({ total, label, onClick, disabled }: { total: number; label: string; onClick: () => void; disabled?: boolean }) {
	return (
		<div className="flex items-center justify-between gap-4">
			<div>
				<p className="t-body-sm text-muted-ink">Total</p>
				<p className="money text-[22px] leading-7 font-semibold text-ink">{rp(total)}</p>
			</div>
			<Button onClick={onClick} disabled={disabled} className="min-w-[170px] px-4">
				{label}
			</Button>
		</div>
	);
}

/* ------------------------------------------------------------------ 3.2 Checkout */

export function Checkout() {
	const data = useCheckout();
	const navigate = useNavigate();
	const [picker, setPicker] = useState(false);
	const crumbs = [{ label: "Keranjang", to: "/keranjang" }, { label: "Checkout" }];
	if (!data.loading && data.lines.length === 0) {
		return (
			<Screen title="Checkout" back="/keranjang" crumbs={crumbs}>
				<EmptyCheckout />
			</Screen>
		);
	}
	const { address, quote } = data;
	const next = () => navigate("/checkout/pembayaran");
	return (
		<Screen title="Checkout" back="/keranjang" crumbs={crumbs} width="medium" bottomBar={<TotalBar total={data.total} label="Pilih pembayaran" onClick={next} disabled={!address || !quote} />}>
			<div className="px-5 pt-5 md:px-8 lg:grid lg:grid-cols-[1fr_340px] lg:items-start lg:gap-10 lg:px-0 lg:pt-0">
				<div className="space-y-6">
					<section aria-labelledby="alamat-title">
						<h2 id="alamat-title" className="t-label text-muted-ink">
							Alamat pengiriman
						</h2>
						{address ? (
							<button type="button" onClick={() => setPicker(true)} className="mt-3 flex w-full items-start gap-3 rounded-card border border-line bg-white p-4 text-left hover:border-[#cfc7b6]">
								<MapPin aria-hidden size={21} strokeWidth={1.6} className="mt-0.5 shrink-0 text-muted-ink" />
								<span className="min-w-0 flex-1">
									<span className="block text-[16px] font-semibold text-ink">
										{address.label} · {address.recipient}
									</span>
									<span className="t-body mt-1 block text-muted-ink">
										{address.line}, {address.district}, {address.city} {address.postal}
									</span>
								</span>
								<ChevronRight aria-hidden size={20} strokeWidth={1.6} className="mt-3 shrink-0 text-muted-ink" />
								<span className="sr-only">Ganti alamat</span>
							</button>
						) : (
							<ButtonLink to="/akun/alamat/baru?kembali=checkout" variant="outline" className="mt-3 w-full">
								<Plus aria-hidden size={18} />
								Tambah alamat pengiriman
							</ButtonLink>
						)}
					</section>

					<section aria-labelledby="produk-title">
						<h2 id="produk-title" className="t-label text-muted-ink">
							Produk ({data.lines.length})
						</h2>
						<ul className="mt-3 space-y-3">
							{data.lines.map((entry) => (
								<li key={entry.line.id} className="flex gap-4">
									<ProductImage image={entry.product.image} alt="" className="h-[78px] w-[62px] shrink-0 rounded-card" />
									<div className="min-w-0 flex-1">
										<p className="text-[15.5px] leading-5 text-ink">{entry.product.name}</p>
										<p className="t-body mt-2 text-muted-ink">{lineDetail(entry)}</p>
									</div>
									<p className="money t-price shrink-0 text-[15px] text-ink">{rp(entry.variant.price * entry.line.qty)}</p>
								</li>
							))}
						</ul>
					</section>

					<section aria-labelledby="kirim-title">
						<h2 id="kirim-title" className="t-label text-muted-ink">
							Pengiriman
						</h2>
						{quote ? (
							<Link to="/checkout/kurir" className="mt-3 flex items-center gap-4 rounded-card border-[1.5px] border-sage-dark bg-white p-4">
								<Truck aria-hidden size={22} strokeWidth={1.6} className="shrink-0 text-muted-ink" />
								<span className="min-w-0 flex-1">
									<span className="block text-[16px] font-semibold text-ink">
										{quote.courier.name} · {quote.courier.service}
									</span>
									<span className="t-body block text-muted-ink">
										Estimasi tiba {quote.etaLabel} · {rp(quote.cost)}
									</span>
								</span>
								<span className="text-[15px] font-semibold text-sage-dark">Ubah</span>
							</Link>
						) : (
							<p className="t-body mt-3 text-muted-ink">Pilih alamat dulu untuk melihat ongkir.</p>
						)}
						<Toggle label={`Asuransi pengiriman (${rp(insuranceFee(data.subtotal))})`} checked={data.draft.insurance} onChange={(insurance) => updateDraft({ insurance })} className="mt-3 w-full justify-between [&>span:first-child]:text-[16px]" />
						<label htmlFor="checkout-note" className="sr-only">
							Catatan untuk penjual (opsional)
						</label>
						<input id="checkout-note" value={data.draft.note} onChange={(event) => updateDraft({ note: event.target.value })} placeholder="Catatan untuk penjual (opsional)" maxLength={200} className="mt-3 h-[52px] w-full rounded-control border border-line bg-white px-4 text-[16px] outline-none focus:border-sage-dark" />
					</section>

					<section aria-labelledby="ringkasan-title" className="lg:hidden">
						<h2 id="ringkasan-title" className="t-label text-muted-ink">
							Ringkasan
						</h2>
						<div className="mt-3">
							<Summary subtotal={data.subtotal} shipping={data.shipping} insurance={data.insurance} />
						</div>
					</section>
				</div>
				<aside aria-label="Ringkasan pembayaran" className="hidden rounded-card border border-line bg-white p-6 lg:sticky lg:top-6 lg:block">
					<h2 className="t-h4 text-ink">Ringkasan</h2>
					<div className="mt-4">
						<Summary subtotal={data.subtotal} shipping={data.shipping} insurance={data.insurance} />
					</div>
					<div className="mt-4 flex items-baseline justify-between border-t border-line pt-4">
						<span className="text-[16px] font-semibold text-ink">Total</span>
						<span className="money text-[22px] font-semibold text-ink">{rp(data.total)}</span>
					</div>
					<Button className="mt-5 w-full" onClick={next} disabled={!address || !quote}>
						Pilih pembayaran
					</Button>
				</aside>
			</div>
			<AddressPicker open={picker} onClose={() => setPicker(false)} addresses={data.addresses} current={address?.id} />
		</Screen>
	);
}

/* ------------------------------------------------------------------ 3.3 Pilih Pengiriman */

function CourierOption({ quote, selected, onSelect }: { quote: ShippingQuote; selected: boolean; onSelect: () => void }) {
	return (
		<label className={clsx("flex cursor-pointer items-center gap-4 rounded-card border bg-white p-4", selected ? "border-[1.5px] border-sage-dark" : "border-line")}>
			<input type="radio" name="kurir" checked={selected} onChange={onSelect} className="sr-only" />
			<span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-control bg-sage-dark text-[13px] font-bold text-white">
				{quote.courier.mark}
			</span>
			<span className="min-w-0 flex-1">
				<span className="flex items-baseline justify-between gap-3">
					<span className="text-[16px] font-semibold text-ink">
						{quote.courier.name} · {quote.courier.service}
					</span>
					<span className="money shrink-0 text-[16px] font-semibold text-ink">{rp(quote.cost)}</span>
				</span>
				<span className="t-body mt-0.5 block text-muted-ink">Estimasi tiba {quote.etaLabel}</span>
			</span>
			<RadioDot checked={selected} />
		</label>
	);
}

export function CourierChoice() {
	const data = useCheckout();
	const navigate = useNavigate();
	const [picked, setPicked] = useState<CourierId>();
	const current = picked ?? data.quote?.courier.id;
	const chosen = data.options.find((item) => item.courier.id === current);
	const crumbs = [{ label: "Keranjang", to: "/keranjang" }, { label: "Checkout", to: "/checkout" }, { label: "Pilih pengiriman" }];
	if (!data.loading && (data.lines.length === 0 || !data.address)) {
		return (
			<Screen title="Pilih Pengiriman" back="/checkout" crumbs={crumbs}>
				<EmptyCheckout />
			</Screen>
		);
	}
	const confirm = () => {
		if (current) updateDraft({ courier: current, addressId: data.address?.id });
		navigate("/checkout");
	};
	const groups = (["reguler", "kilat", "kargo"] as const).map((group) => ({ group, items: data.options.filter((item) => item.courier.group === group) })).filter((entry) => entry.items.length > 0);
	return (
		<Screen title="Pilih Pengiriman" back="/checkout" crumbs={crumbs} width="narrow" bottomBar={<Button className="w-full" onClick={confirm} disabled={!chosen}>{chosen ? `Gunakan ${chosen.courier.name} ${chosen.courier.service}` : "Pilih kurir"}</Button>}>
			<div className="px-5 pt-5 md:px-8 lg:px-0 lg:pt-0">
				<InfoBox icon={Box}>
					<span className="block text-[15px] text-ink">
						Berat total {kg(data.weight)} · Dimensi {data.dims.join("×")} cm
					</span>
					<span className="t-body block text-muted-ink">
						Tujuan: {data.address?.district}, {data.address?.city}
					</span>
				</InfoBox>
				<fieldset className="mt-1">
					<legend className="sr-only">Pilih kurir</legend>
					{groups.map(({ group, items }) => (
						<div key={group} className="mt-5">
							<h2 className="t-label text-muted-ink">{GROUP_LABEL[group]}</h2>
							<div className="mt-3 space-y-3">
								{items.map((quote) => (
									<CourierOption key={quote.courier.id} quote={quote} selected={quote.courier.id === current} onSelect={() => setPicked(quote.courier.id)} />
								))}
							</div>
						</div>
					))}
				</fieldset>
				<p className="t-body-sm mt-5 text-muted-ink">Ongkir dihitung dari berat dibulatkan ke atas per kg, dari HOLLM Studio Jakarta Selatan. GoSend tersedia untuk alamat Jakarta bila bayar sebelum 15.00. Kargo dihitung minimal 10 kg.</p>
				<div className="mt-6 hidden lg:block">
					<Button className="w-full" onClick={confirm} disabled={!chosen}>
						{chosen ? `Gunakan ${chosen.courier.name} ${chosen.courier.service}` : "Pilih kurir"}
					</Button>
				</div>
			</div>
		</Screen>
	);
}

/* ------------------------------------------------------------------ 3.4 Metode Pembayaran */

function MethodMark({ option }: { option: PaymentOption }) {
	const tone = option.group === "ewallet" ? "bg-sage-dark text-white" : option.group === "va" ? "bg-ink text-white" : option.group === "card" ? "bg-caramel-ink text-white" : "bg-ink text-white";
	return (
		<span aria-hidden className={clsx("grid h-10 shrink-0 place-items-center rounded-control px-2 text-[11.5px] font-bold tracking-[0.02em]", option.group === "va" ? "w-[76px]" : "w-[76px]", tone)}>
			{option.group === "qris" ? <QrCode size={22} strokeWidth={1.7} /> : option.mark}
		</span>
	);
}

export function PaymentMethodScreen() {
	const data = useCheckout();
	const navigate = useNavigate();
	const toast = useToast();
	const [busy, setBusy] = useState(false);
	const method = data.draft.payment;
	const option = PAYMENT_MAP.get(method);
	const crumbs = [{ label: "Keranjang", to: "/keranjang" }, { label: "Checkout", to: "/checkout" }, { label: "Metode pembayaran" }];
	if (!data.loading && (data.lines.length === 0 || !data.address || !data.quote)) {
		return (
			<Screen title="Metode Pembayaran" back="/checkout" crumbs={crumbs}>
				<EmptyCheckout />
			</Screen>
		);
	}
	const pay = async () => {
		if (!data.address || !data.quote) return;
		setBusy(true);
		try {
			const id = await placeOrder({ addressId: data.address.id, courier: data.quote.courier.id, insurance: data.draft.insurance, note: data.draft.note, payment: method, lines: data.lines.map((entry) => entry.line) });
			updateDraft({ note: "" });
			navigate(`/bayar/${id}`, { replace: true });
		} catch (error) {
			toast({ title: error instanceof ActionError ? error.message : "Pesanan gagal dibuat", tone: "error" });
			setBusy(false);
		}
	};
	const label = option?.group === "card" ? "Bayar dengan kartu" : `Bayar dengan ${option?.label ?? ""}`;
	const groups: { key: PaymentOption["group"]; title: string }[] = [
		{ key: "ewallet", title: "E-wallet" },
		{ key: "qris", title: "QRIS" },
		{ key: "va", title: "Virtual account" },
		{ key: "card", title: "Kartu kredit / debit" },
	];
	return (
		<Screen title="Metode Pembayaran" back="/checkout" crumbs={crumbs} width="medium" bottomBar={<TotalBar total={data.total} label={busy ? "Memproses…" : label} onClick={pay} disabled={busy} />}>
			<div className="px-5 pt-5 md:px-8 lg:grid lg:grid-cols-[1fr_340px] lg:items-start lg:gap-10 lg:px-0 lg:pt-0">
				<fieldset>
					<legend className="sr-only">Pilih metode pembayaran</legend>
					{groups.map((group) => {
						const items = PAYMENT_OPTIONS.filter((item) => item.group === group.key);
						return (
							<div key={group.key} className="mb-6">
								<h2 className="t-label text-muted-ink">{group.title}</h2>
								<div className={clsx("mt-3 gap-3", group.key === "va" ? "grid grid-cols-1 min-[380px]:grid-cols-2" : "space-y-3")}>
									{items.map((item) => {
										const selected = item.id === method;
										return (
											<label key={item.id} className={clsx("flex cursor-pointer items-center gap-4 rounded-card border bg-white p-3.5", selected ? "border-[1.5px] border-ink" : "border-line")}>
												<input type="radio" name="metode" checked={selected} onChange={() => updateDraft({ payment: item.id })} className="sr-only" />
												<MethodMark option={item} />
												<span className="min-w-0 flex-1">
													<span className="block text-[16px] font-medium text-ink">{item.label}</span>
													{group.key !== "va" && <span className="t-body block text-muted-ink">{item.hint}</span>}
												</span>
												{group.key !== "va" && <RadioDot checked={selected} />}
											</label>
										);
									})}
								</div>
							</div>
						);
					})}
				</fieldset>
				<aside aria-label="Ringkasan pembayaran" className="hidden lg:block">
					<Panel title="Ringkasan">
						<Summary subtotal={data.subtotal} shipping={data.shipping} insurance={data.insurance} />
						<div className="mt-4 flex items-baseline justify-between border-t border-line pt-4">
							<span className="text-[16px] font-semibold text-ink">Total</span>
							<span className="money text-[22px] font-semibold text-ink">{rp(data.total)}</span>
						</div>
						<p className="t-body-sm mt-2 text-muted-ink">Dikirim dengan {data.quote ? `${COURIER_MAP.get(data.quote.courier.id)?.name} ${data.quote.courier.service}` : "-"} ke {data.address?.city}</p>
						<Button className="mt-5 w-full" onClick={pay} disabled={busy}>
							{busy ? "Memproses…" : label}
						</Button>
					</Panel>
				</aside>
			</div>
		</Screen>
	);
}
