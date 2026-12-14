import { clsx } from "clsx";
import { useLiveQuery } from "dexie-react-hooks";
import { Bell, Check, ChevronDown, Clock3, Copy, CreditCard, Info, PackageSearch, ShieldCheck, Smartphone, Upload } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { ActionError, buyAgain, changePaymentMethod, expireOrder, payOrder } from "../../db/actions";
import { useCustomer } from "../../db/hooks";
import { db, type Order, type PaymentMethod } from "../../db/schema";
import { DEMO_NOTICE } from "../../lib/brand";
import { QRIS_NMID, qrisPayload, qrPath } from "../../lib/codes";
import { downloadBlob, fmtCountdown, fmtDateTime, rp } from "../../lib/format";
import { BANK_NAME, cardNetwork, DEMO_OTP, expiryValid, groupDigits, luhnValid, PAYMENT_MAP, PAYMENT_OPTIONS, paymentLabel, vaChannels, vaNumber } from "../../lib/payment";
import { courierShort } from "../../lib/shipping";
import { Dialog, useToast } from "../../ui/overlay";
import { Button, ButtonLink, EmptyState, InfoBox, RadioDot, TextField } from "../../ui/primitives";
import { Panel, Screen } from "../chrome";

function useNow(active: boolean): number {
	const [now, setNow] = useState(() => Date.now());
	useEffect(() => {
		if (!active) return;
		const timer = setInterval(() => setNow(Date.now()), 1000);
		return () => clearInterval(timer);
	}, [active]);
	return now;
}

function useOrder(id: string): Order | null | undefined {
	return useLiveQuery(async () => (await db.orders.get(id)) ?? null, [id]);
}

function Countdown({ remaining }: { remaining: number }) {
	return (
		<InfoBox icon={Clock3} tone="caramel" trailing={<span className="money text-[19px] font-semibold text-caramel-ink" role="timer" aria-live="off">{fmtCountdown(remaining)}</span>}>
			<span className="text-[15px] text-ink">Selesaikan pembayaran dalam</span>
		</InfoBox>
	);
}

function SimulateButton({ order, className }: { order: Order; className?: string }) {
	const navigate = useNavigate();
	const toast = useToast();
	const [busy, setBusy] = useState(false);
	return (
		<div className={clsx("rounded-card border border-dashed border-[#cfc7b6] bg-white p-4", className)}>
			<p className="t-body-sm flex items-start gap-2 text-muted-ink">
				<Info aria-hidden size={16} strokeWidth={1.7} className="mt-0.5 shrink-0" />
				Mode demo: tidak ada uang yang berpindah. Tombol ini meniru notifikasi lunas dari payment gateway.
			</p>
			<Button
				variant="soft"
				size="md"
				className="mt-3 w-full"
				disabled={busy}
				onClick={async () => {
					setBusy(true);
					try {
						await payOrder(order.id);
						navigate(`/bayar/${order.id}/berhasil`, { replace: true });
					} catch (error) {
						toast({ title: error instanceof ActionError ? error.message : "Simulasi gagal", tone: "error" });
						setBusy(false);
					}
				}}
			>
				Simulasikan pembayaran berhasil (demo)
			</Button>
		</div>
	);
}

function ChangeMethod({ order }: { order: Order }) {
	const [open, setOpen] = useState(false);
	const toast = useToast();
	return (
		<>
			<button type="button" onClick={() => setOpen(true)} className="min-h-11 text-[14px] font-medium text-sage-dark underline">
				Ganti metode pembayaran
			</button>
			<Dialog open={open} onClose={() => setOpen(false)} title="Ganti metode pembayaran" width="28rem">
				<ul className="space-y-2">
					{PAYMENT_OPTIONS.map((option) => (
						<li key={option.id}>
							<button
								type="button"
								onClick={async () => {
									await changePaymentMethod(order.id, option.id);
									setOpen(false);
									toast({ title: `Metode diganti ke ${option.label}`, tone: "info" });
								}}
								className={clsx("flex min-h-12 w-full items-center gap-3 rounded-card border px-4 text-left", option.id === order.payment ? "border-ink" : "border-line")}
							>
								<RadioDot checked={option.id === order.payment} />
								<span className="text-[15px] text-ink">{option.label}</span>
							</button>
						</li>
					))}
				</ul>
			</Dialog>
		</>
	);
}

function OrderSummaryCard({ order }: { order: Order }) {
	return (
		<Panel title={`Pesanan ${order.id}`}>
			<ul className="space-y-1.5">
				{order.items.map((item) => (
					<li key={item.productId + item.variant} className="t-body flex justify-between gap-3">
						<span className="text-ink">
							{item.name} · {item.qty}x
						</span>
						<span className="money shrink-0 text-ink">{rp(item.price * item.qty)}</span>
					</li>
				))}
			</ul>
			<dl className="t-body mt-3 space-y-1 border-t border-line pt-3">
				<div className="flex justify-between">
					<dt className="text-muted-ink">Ongkir · {courierShort(order.courier)}</dt>
					<dd className="money text-ink">{rp(order.shipping)}</dd>
				</div>
				{order.insurance > 0 && (
					<div className="flex justify-between">
						<dt className="text-muted-ink">Asuransi</dt>
						<dd className="money text-ink">{rp(order.insurance)}</dd>
					</div>
				)}
				<div className="flex justify-between pt-1 text-[16px] font-semibold">
					<dt className="text-ink">Total</dt>
					<dd className="money text-ink">{rp(order.total)}</dd>
				</div>
			</dl>
		</Panel>
	);
}

/* ------------------------------------------------------------------ 3.5 QRIS */

function QrisBody({ order }: { order: Order }) {
	const toast = useToast();
	const payload = qrisPayload(order.total, order.id);
	const qr = qrPath(payload);
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 ${qr.size + 4} ${qr.size + 4}" width="600" height="600" shape-rendering="crispEdges"><rect x="-2" y="-2" width="${qr.size + 4}" height="${qr.size + 4}" fill="#fff"/><path d="${qr.path}" fill="#2b2a26"/></svg>`;
	return (
		<>
			<div className="text-center">
				<p className="t-body text-muted-ink">Total pembayaran</p>
				<p className="money mt-1 text-[32px] leading-10 font-semibold text-ink">{rp(order.total)}</p>
			</div>
			<figure className="mx-auto mt-5 w-full max-w-[300px] rounded-card border border-line bg-white px-6 pt-5 pb-4 text-center">
				<p className="text-[15px] font-semibold tracking-[0.3em] text-ink">QRIS</p>
				<svg viewBox={`-1 -1 ${qr.size + 2} ${qr.size + 2}`} role="img" aria-label={`Kode QRIS untuk membayar ${rp(order.total)}`} shape-rendering="crispEdges" className="mx-auto mt-3 aspect-square w-full max-w-[220px]">
					<rect x={-1} y={-1} width={qr.size + 2} height={qr.size + 2} fill="#fff" />
					<path d={qr.path} fill="#2b2a26" />
				</svg>
				<figcaption className="t-body-sm mt-3 text-muted-ink">NMID: {QRIS_NMID} · HOLLM</figcaption>
			</figure>
			<p className="t-body-sm mt-2 text-center text-muted-ink">Bisa dibayar dari GoPay, OVO, DANA, ShopeePay, m-banking</p>
			<div className="mt-6 grid grid-cols-2 gap-4">
				<Button variant="outline" onClick={() => downloadBlob(`QRIS-${order.id}.svg`, new Blob([svg], { type: "image/svg+xml" }))}>
					<Upload aria-hidden size={19} strokeWidth={1.6} />
					Simpan QR
				</Button>
				<Button onClick={() => toast({ title: "Pembayaran belum diterima", description: "Status berubah otomatis setelah kamu membayar.", tone: "info" })}>Cek status</Button>
			</div>
		</>
	);
}

const QRIS_STEPS = ["Buka aplikasi bank atau e-wallet yang mendukung QRIS", "Scan QR di atas atau unggah dari galeri", "Periksa nominal lalu konfirmasi dengan PIN", "Status pesanan berubah otomatis setelah pembayaran berhasil"];

function Steps({ title, steps }: { title: string; steps: string[] }) {
	return (
		<section aria-label={title}>
			<h2 className="t-label text-muted-ink">{title}</h2>
			<ol className="mt-4 space-y-4">
				{steps.map((step, index) => (
					<li key={step} className="flex gap-4">
						<span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full bg-cream text-[13px] font-semibold text-ink">
							{index + 1}
						</span>
						<span className="t-body pt-0.5 text-ink">{step}</span>
					</li>
				))}
			</ol>
		</section>
	);
}

/* ------------------------------------------------------------------ 3.6 Virtual Account */

function CopyButton({ value, label, pill }: { value: string; label: string; pill?: boolean }) {
	const toast = useToast();
	return (
		<button
			type="button"
			aria-label={label}
			onClick={async () => {
				await navigator.clipboard?.writeText(value).catch(() => undefined);
				toast({ title: "Disalin", description: value, tone: "info" });
			}}
			className={clsx("inline-flex min-h-11 shrink-0 items-center gap-1.5 text-[15px] font-medium", pill ? "rounded-chip bg-sage-light px-3.5 text-sage-dark" : "text-muted-ink hover:text-ink")}
		>
			{pill && <Copy aria-hidden size={17} strokeWidth={1.7} />}
			Salin
		</button>
	);
}

function VaBody({ order }: { order: Order }) {
	const number = vaNumber(order);
	const bank = BANK_NAME[order.payment] ?? "Bank";
	const channels = vaChannels(order.payment);
	const [open, setOpen] = useState(0);
	return (
		<>
			<div className="rounded-card border border-line bg-white p-5">
				<div className="flex items-center gap-4">
					<span aria-hidden className="grid h-10 w-[76px] place-items-center rounded-control bg-ink text-[12px] font-bold text-white">
						{bank.toUpperCase()}
					</span>
					<p className="text-[16px] font-semibold text-ink">{bank} Virtual Account</p>
				</div>
				<p className="t-body mt-5 text-muted-ink">Nomor Virtual Account</p>
				<div className="flex items-center justify-between gap-3">
					<p className="money text-[24px] leading-8 font-semibold text-ink">{groupDigits(number)}</p>
					<CopyButton value={number} label="Salin nomor virtual account" pill />
				</div>
				<div className="mt-4 flex items-end justify-between gap-3 border-t border-line pt-4">
					<div>
						<p className="t-body text-muted-ink">Total pembayaran</p>
						<p className="money text-[22px] leading-7 font-semibold text-ink">{rp(order.total)}</p>
					</div>
					<CopyButton value={String(order.total)} label="Salin total pembayaran" />
				</div>
			</div>
			<section aria-labelledby="petunjuk-title" className="mt-6">
				<h2 id="petunjuk-title" className="t-label text-muted-ink">
					Petunjuk pembayaran
				</h2>
				<div className="mt-2">
					{channels.map((channel, index) => (
						<div key={channel.name} className="border-b border-line">
							<h3>
								<button type="button" aria-expanded={open === index} aria-controls={`va-${index}`} onClick={() => setOpen(open === index ? -1 : index)} className="flex min-h-[60px] w-full items-center justify-between text-left text-[16px] font-semibold text-ink">
									{channel.name}
									<ChevronDown aria-hidden size={20} strokeWidth={1.6} className={clsx("text-muted-ink transition-transform", open === index ? "rotate-180" : "-rotate-90")} />
								</button>
							</h3>
							<ol id={`va-${index}`} hidden={open !== index} className="t-body-lg list-inside list-decimal space-y-2.5 pb-5 text-ink marker:text-ink">
								{channel.steps.map((step) => (
									<li key={step}>{step}</li>
								))}
							</ol>
						</div>
					))}
				</div>
			</section>
		</>
	);
}

/* ------------------------------------------------------------------ e-wallet */

function EwalletBody({ order }: { order: Order }) {
	const toast = useToast();
	const option = PAYMENT_MAP.get(order.payment);
	const app = order.payment === "gopay" ? "Gojek" : order.payment === "shopeepay" ? "Shopee" : option?.label ?? "";
	const steps = order.payment === "ovo" ? [`Buka notifikasi OVO di ponsel ${order.customerPhone}`, "Periksa nama merchant HOLLM dan nominal", "Konfirmasi dengan PIN OVO", "Status pesanan berubah otomatis setelah pembayaran berhasil"] : [`Ketuk Buka aplikasi ${option?.label}, atau buka aplikasi ${app} di ponselmu`, "Periksa nama merchant HOLLM dan nominal", `Konfirmasi dengan PIN ${option?.label}`, "Status pesanan berubah otomatis setelah pembayaran berhasil"];
	return (
		<>
			<div className="rounded-card border border-line bg-white p-5 text-center">
				<span aria-hidden className="mx-auto grid h-11 w-[84px] place-items-center rounded-control bg-sage-dark text-[12px] font-bold text-white">
					{option?.mark}
				</span>
				<p className="t-body mt-4 text-muted-ink">Total pembayaran</p>
				<p className="money text-[30px] leading-9 font-semibold text-ink">{rp(order.total)}</p>
				<p className="t-body mt-3 text-muted-ink">
					Permintaan pembayaran dikirim ke akun {option?.label} dengan nomor {order.customerPhone}.
				</p>
				<Button className="mt-5 w-full" onClick={() => toast({ title: `Di ponsel, tombol ini membuka aplikasi ${app}`, description: "Di demo ini tidak ada aplikasi yang dibuka.", tone: "info" })}>
					<Smartphone aria-hidden size={19} strokeWidth={1.6} />
					Buka aplikasi {option?.label}
				</Button>
			</div>
			<div className="mt-6">
				<Steps title="Cara bayar" steps={steps} />
			</div>
		</>
	);
}

/* ------------------------------------------------------------------ card with 3-D Secure OTP */

function CardBody({ order }: { order: Order }) {
	const navigate = useNavigate();
	const toast = useToast();
	const [step, setStep] = useState<"form" | "otp">("form");
	const [card, setCard] = useState({ number: "", name: "", expiry: "", cvv: "" });
	const [errors, setErrors] = useState<Partial<Record<keyof typeof card | "otp", string>>>({});
	const [otp, setOtp] = useState("");
	const [busy, setBusy] = useState(false);

	const submitCard = (event: FormEvent) => {
		event.preventDefault();
		const next: typeof errors = {};
		if (!luhnValid(card.number)) next.number = "Nomor kartu tidak valid. Periksa lagi 16 digit di depan kartu.";
		if (card.name.trim().length < 3) next.name = "Tulis nama sesuai kartu";
		if (!expiryValid(card.expiry)) next.expiry = "Masa berlaku tidak valid atau sudah lewat (format BB/TT)";
		if (!/^\d{3,4}$/.test(card.cvv)) next.cvv = "CVV 3 atau 4 digit di belakang kartu";
		setErrors(next);
		if (Object.keys(next).length === 0) setStep("otp");
	};
	const submitOtp = async (event: FormEvent) => {
		event.preventDefault();
		if (otp.trim() !== DEMO_OTP) {
			setErrors({ otp: "Kode OTP salah. Di demo ini kodenya 123456." });
			return;
		}
		setBusy(true);
		try {
			await payOrder(order.id);
			navigate(`/bayar/${order.id}/berhasil`, { replace: true });
		} catch (error) {
			toast({ title: error instanceof ActionError ? error.message : "Pembayaran gagal", tone: "error" });
			setBusy(false);
		}
	};

	if (step === "otp") {
		return (
			<form onSubmit={submitOtp} noValidate className="rounded-card border border-line bg-white p-5">
				<div className="flex items-center gap-3">
					<ShieldCheck aria-hidden size={24} strokeWidth={1.6} className="text-sage-dark" />
					<h2 className="t-h4 text-ink">Verifikasi 3-D Secure</h2>
				</div>
				<p className="t-body mt-3 text-muted-ink">
					Bank penerbit {cardNetwork(card.number)} mengirim kode OTP ke {order.customerPhone.replace(/\d(?=\d{4})/g, "•")} untuk transaksi {rp(order.total)} di HOLLM.
				</p>
				<TextField label="Kode OTP" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, ""))} error={errors.otp} hint="Kode demo: 123456" className="mt-5" />
				<Button type="submit" className="mt-5 w-full" disabled={busy}>
					{busy ? "Memverifikasi…" : `Verifikasi & bayar ${rp(order.total)}`}
				</Button>
				<button type="button" onClick={() => setStep("form")} className="mt-2 min-h-11 w-full text-[14px] text-ink underline">
					Ubah data kartu
				</button>
			</form>
		);
	}
	return (
		<form onSubmit={submitCard} noValidate className="rounded-card border border-line bg-white p-5">
			<div className="flex items-center gap-3">
				<CreditCard aria-hidden size={24} strokeWidth={1.6} className="text-muted-ink" />
				<p className="text-[16px] font-semibold text-ink">Kartu kredit / debit · {rp(order.total)}</p>
			</div>
			<div className="mt-5 space-y-4">
				<TextField label="Nomor kartu" inputMode="numeric" autoComplete="cc-number" placeholder="4111 1111 1111 1111" value={card.number} onChange={(event) => setCard({ ...card, number: groupDigits(event.target.value.replace(/\D/g, "").slice(0, 19)) })} error={errors.number} hint="Kartu uji: 4111 1111 1111 1111" />
				<TextField label="Nama di kartu" autoComplete="cc-name" value={card.name} onChange={(event) => setCard({ ...card, name: event.target.value })} error={errors.name} />
				<div className="grid grid-cols-2 gap-4">
					<TextField
						label="Berlaku sampai"
						inputMode="numeric"
						autoComplete="cc-exp"
						placeholder="BB/TT"
						value={card.expiry}
						onChange={(event) => {
							const digits = event.target.value.replace(/\D/g, "").slice(0, 4);
							setCard({ ...card, expiry: digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits });
						}}
						error={errors.expiry}
					/>
					<TextField label="CVV" inputMode="numeric" autoComplete="cc-csc" type="password" maxLength={4} value={card.cvv} onChange={(event) => setCard({ ...card, cvv: event.target.value.replace(/\D/g, "") })} error={errors.cvv} />
				</div>
			</div>
			<Button type="submit" className="mt-6 w-full">
				Lanjut verifikasi
			</Button>
			<p className="t-body-sm mt-3 text-muted-ink">Data kartu tidak disimpan dan tidak dikirim ke mana pun: ini demo.</p>
		</form>
	);
}

/* ------------------------------------------------------------------ the payment route */

const TITLE: Partial<Record<PaymentMethod, string>> = { qris: "Pembayaran QRIS", card: "Pembayaran Kartu" };

export function PaymentPage() {
	const { id = "" } = useParams();
	const order = useOrder(id);
	const navigate = useNavigate();
	const toast = useToast();
	const unpaid = order?.status === "unpaid";
	const now = useNow(Boolean(unpaid));
	const expiring = useRef(false);
	const remaining = order ? order.expiresAt - now : 0;

	useEffect(() => {
		if (order && unpaid && remaining <= 0 && !expiring.current) {
			expiring.current = true;
			void expireOrder(order.id);
		}
	}, [order, unpaid, remaining]);

	if (order === undefined) return <Screen title="Pembayaran" back="/pesanan"><div className="h-96" /></Screen>;
	if (order === null) {
		return (
			<Screen title="Pembayaran" back="/pesanan">
				<EmptyState icon={PackageSearch} title="Pesanan tidak ditemukan" action={<ButtonLink to="/pesanan">Pesanan saya</ButtonLink>} />
			</Screen>
		);
	}
	const option = PAYMENT_MAP.get(order.payment);
	const title = TITLE[order.payment] ?? (option?.group === "va" ? `${BANK_NAME[order.payment]} Virtual Account` : `Pembayaran ${option?.label ?? ""}`);
	const crumbs = [{ label: "Pesanan saya", to: "/pesanan" }, { label: order.id, to: `/pesanan/${order.id}` }, { label: "Pembayaran" }];

	if (order.status !== "unpaid") {
		if (order.status === "cancelled") {
			return (
				<Screen title={title} back={`/pesanan/${order.id}`} crumbs={crumbs} width="narrow">
					<EmptyState
						icon={Clock3}
						title="Waktu pembayaran habis"
						action={
							<div className="flex flex-col gap-3 sm:flex-row">
								<Button
									onClick={async () => {
										const added = await buyAgain(order.items.map((item) => ({ productId: item.productId, variant: item.variant, qty: item.qty })));
										toast({ title: added ? `${added} produk kembali ke keranjang` : "Stok produk sedang habis", tone: added ? "success" : "error" });
										if (added) navigate("/keranjang");
									}}
								>
									Pesan ulang
								</Button>
								<ButtonLink to="/pesanan" variant="outline">
									Pesanan saya
								</ButtonLink>
							</div>
						}
					>
						Pesanan {order.id} dibatalkan otomatis karena belum dibayar sampai batas waktu. Stok sudah dikembalikan, kamu bisa memesan ulang.
					</EmptyState>
				</Screen>
			);
		}
		return (
			<Screen title={title} back={`/pesanan/${order.id}`} crumbs={crumbs} width="narrow">
				<EmptyState icon={Check} title="Pesanan ini sudah dibayar" action={<ButtonLink to={`/bayar/${order.id}/berhasil`}>Lihat bukti bayar</ButtonLink>}>
					Dibayar {order.paidAt ? fmtDateTime(order.paidAt) : ""} dengan {paymentLabel(order.payment)}.
				</EmptyState>
			</Screen>
		);
	}

	const body = option?.group === "qris" ? <QrisBody order={order} /> : option?.group === "va" ? <VaBody order={order} /> : option?.group === "card" ? <CardBody order={order} /> : <EwalletBody order={order} />;
	const vaCheck = () => toast({ title: "Belum ada pembayaran masuk", description: "Transfer ke nomor VA di atas, atau pakai tombol simulasi di demo ini.", tone: "info" });

	return (
		<Screen
			title={title}
			back={`/pesanan/${order.id}`}
			crumbs={crumbs}
			width="medium"
			bottomBar={
				option?.group === "va" ? (
					<Button variant="outline" className="w-full" onClick={vaCheck}>
						Saya sudah bayar
					</Button>
				) : undefined
			}
		>
			<div className="px-5 pt-5 md:px-8 lg:grid lg:grid-cols-[1fr_360px] lg:items-start lg:gap-10 lg:px-0 lg:pt-0">
				<div>
					<Countdown remaining={remaining} />
					<div className="mt-6">{body}</div>
					{option?.group === "qris" && (
						<div className="mt-8">
							<Steps title="Cara bayar" steps={QRIS_STEPS} />
						</div>
					)}
					{option?.group === "va" && (
						<Button variant="outline" className="mt-6 hidden w-full lg:flex" onClick={vaCheck}>
							Saya sudah bayar
						</Button>
					)}
				</div>
				<aside aria-label="Simulasi dan ringkasan" className="mt-8 space-y-4 lg:mt-0">
					{option?.group !== "card" && <SimulateButton order={order} />}
					<OrderSummaryCard order={order} />
					<div className="text-center lg:text-left">
						<ChangeMethod order={order} />
					</div>
				</aside>
			</div>
		</Screen>
	);
}

/* ------------------------------------------------------------------ 3.7 Pembayaran berhasil */

export function PaymentSuccess() {
	const { id = "" } = useParams();
	const order = useOrder(id);
	const { customer } = useCustomer();
	if (order === undefined) return <div className="h-dvh" />;
	if (order === null || !order.paidAt) {
		return (
			<Screen title="Pembayaran" back="/pesanan">
				<EmptyState icon={PackageSearch} title="Belum ada pembayaran untuk pesanan ini" action={<ButtonLink to={order ? `/bayar/${order.id}` : "/pesanan"}>Kembali</ButtonLink>} />
			</Screen>
		);
	}
	const first = (customer?.name ?? order.customerName).split(" ")[0];
	return (
		<div className="mx-auto flex min-h-dvh max-w-[560px] flex-col px-5 pt-16 pb-8 md:px-8 lg:min-h-0 lg:pt-14 lg:pb-16">
			<span aria-hidden className="mx-auto grid size-[104px] place-items-center rounded-full bg-sage text-white">
				<Check size={52} strokeWidth={1.6} />
			</span>
			<h1 className="t-h1 mt-8 text-center text-ink lg:text-[38px] lg:leading-[42px]">Pembayaran berhasil</h1>
			<p className="t-body-lg mx-auto mt-3 max-w-sm text-center text-muted-ink">Terima kasih, {first}. Pesananmu sedang disiapkan dan akan segera dikirim.</p>
			<dl className="t-body-lg mt-8 space-y-3 rounded-card border border-line bg-white p-5">
				<div className="flex justify-between gap-4">
					<dt className="text-muted-ink">No. pesanan</dt>
					<dd className="font-semibold text-ink">{order.id}</dd>
				</div>
				<div className="flex justify-between gap-4">
					<dt className="text-muted-ink">Metode</dt>
					<dd className="font-semibold text-ink">{paymentLabel(order.payment)}</dd>
				</div>
				<div className="flex justify-between gap-4">
					<dt className="text-muted-ink">Waktu</dt>
					<dd className="font-semibold text-ink">{fmtDateTime(order.paidAt)}</dd>
				</div>
				<div className="flex justify-between gap-4">
					<dt className="text-muted-ink">Pengiriman</dt>
					<dd className="font-semibold text-ink">{courierShort(order.courier)}</dd>
				</div>
				<div className="flex items-baseline justify-between gap-4 border-t border-line pt-3">
					<dt className="font-semibold text-ink">Total dibayar</dt>
					<dd className="money text-[20px] font-semibold text-sage-dark">{rp(order.total)}</dd>
				</div>
			</dl>
			<InfoBox icon={Bell} className="mt-5">
				Kami kirim notifikasi saat paket dikirim dan sampai.
			</InfoBox>
			<p role="note" className="t-body-sm mt-4 rounded-card border border-dashed border-[#cfc7b6] px-4 py-3 text-muted-ink">
				<strong className="font-semibold text-ink">Demo:</strong> tidak ada pesanan atau pembayaran sungguhan. {DEMO_NOTICE}
			</p>
			<div className="mt-auto space-y-3 pt-8">
				<ButtonLink to={`/pesanan/${order.id}`} className="w-full">
					Lihat pesanan
				</ButtonLink>
				<ButtonLink to="/" variant="outline" className="w-full">
					Lanjut belanja
				</ButtonLink>
			</div>
		</div>
	);
}
