import { clsx } from "clsx";
import { useLiveQuery } from "dexie-react-hooks";
import { Bell, Check, ChevronRight, Heart, KeyRound, LogOut, MapPin, MessageCircle, Package, PencilLine, Plus, RefreshCw, ShieldCheck, Truck, Wallet } from "lucide-react";
import { type FormEvent, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import { customerSignOut, deleteAddress, saveAddress, setPrimaryAddress } from "../../db/actions";
import { STREETS } from "../../db/catalog";
import { useCustomer } from "../../db/hooks";
import { type Address, db, DEMO_CUSTOMER_ID } from "../../db/schema";
import { DEMO_NOTICE } from "../../lib/brand";
import { initials, uid } from "../../lib/format";
import { ConfirmDialog, Dialog, useToast } from "../../ui/overlay";
import { Badge, Button, ButtonLink, EmptyState, Ico, IconLink, SelectField, TextArea, TextField, Toggle } from "../../ui/primitives";
import { AccountShell } from "../account-shell";
import { Screen, SignInPrompt, useShopUi } from "../chrome";

/* ------------------------------------------------------------------ 1.6 Akun & Profil */

export function Account() {
	const { customer, signedIn, loading } = useCustomer();
	const navigate = useNavigate();
	const toast = useToast();
	const { openWhatsApp } = useShopUi();
	const [editing, setEditing] = useState(false);
	const [form, setForm] = useState({ name: "", phone: "" });
	const counts = useLiveQuery(async () => {
		const orders = await db.orders.where("customerId").equals(DEMO_CUSTOMER_ID).toArray();
		return {
			unpaid: orders.filter((order) => order.status === "unpaid").length,
			packing: orders.filter((order) => order.status === "processing" || order.status === "ready").length,
			shipped: orders.filter((order) => order.status === "shipped").length,
			done: orders.filter((order) => order.status === "completed").length,
		};
	}, []);

	if (!loading && (!signedIn || !customer)) {
		return (
			<Screen title="Akun" crumbs={[{ label: "Akun" }]} tabs>
				<SignInPrompt title="Masuk ke HOLLM" text="Masuk untuk melihat pesanan, alamat, wishlist dan notifikasi kamu." />
				<p className="text-center">
					<Link to="/onboarding" className="inline-flex min-h-11 items-center text-[14px] text-muted-ink underline">
						Lihat pengenalan aplikasi
					</Link>
				</p>
			</Screen>
		);
	}

	const statuses = [
		{ key: "belum-bayar", label: "Belum Bayar", icon: Wallet, count: counts?.unpaid ?? 0 },
		{ key: "dikemas", label: "Dikemas", icon: Package, count: counts?.packing ?? 0 },
		{ key: "dikirim", label: "Dikirim", icon: Truck, count: counts?.shipped ?? 0 },
		{ key: "selesai", label: "Selesai", icon: Check, count: 0 },
	];
	const menu: { label: string; icon: typeof Heart; to?: string; onClick?: () => void; danger?: boolean }[] = [
		{ label: "Wishlist", icon: Heart, to: "/wishlist" },
		{ label: "Buku Alamat", icon: MapPin, to: "/akun/alamat" },
		{ label: "Notifikasi", icon: Bell, to: "/notifikasi" },
		{ label: "Riwayat & Beli Lagi", icon: RefreshCw, to: "/riwayat" },
		{ label: "Bantuan via WhatsApp", icon: MessageCircle, onClick: () => openWhatsApp() },
		{ label: "Ubah Password", icon: ShieldCheck, to: "/akun/password" },
		{
			label: "Keluar",
			icon: LogOut,
			danger: true,
			onClick: async () => {
				await customerSignOut();
				toast({ title: "Kamu sudah keluar", tone: "info" });
				navigate("/masuk");
			},
		},
	];

	const save = async (event: FormEvent) => {
		event.preventDefault();
		if (form.name.trim().length < 3) return;
		await db.customers.update(DEMO_CUSTOMER_ID, { name: form.name.trim(), phone: form.phone.trim() });
		setEditing(false);
		toast({ title: "Profil diperbarui" });
	};

	return (
		<Screen title="Akun" desktopTitle="Akun saya" crumbs={[{ label: "Akun" }]} tabs actions={<IconLink to="/notifikasi" label="Notifikasi" icon={Bell} />}>
			<AccountShell>
				<div className="px-5 pt-6 md:px-8 lg:px-0 lg:pt-0">
					{customer && (
						<div className="flex items-center gap-4">
							<span aria-hidden className="grid size-[84px] shrink-0 place-items-center rounded-full bg-sage font-serif text-[30px] text-cream">
								{initials(customer.name)}
							</span>
							<div className="min-w-0 flex-1">
								<p className="font-serif text-[27px] leading-8 font-medium text-ink">{customer.name}</p>
								<p className="t-body text-muted-ink">
									{customer.email} · {customer.phone}
								</p>
							</div>
							<button
								type="button"
								aria-label="Ubah profil"
								onClick={() => {
									setForm({ name: customer.name, phone: customer.phone });
									setEditing(true);
								}}
								className="grid size-11 shrink-0 place-items-center text-muted-ink hover:text-ink"
							>
								<PencilLine aria-hidden size={22} strokeWidth={1.5} />
							</button>
						</div>
					)}

					<section aria-labelledby="pesanan-saya-title" className="mt-6 rounded-card border border-line bg-white px-3 pt-4 pb-3">
						<div className="flex items-center justify-between px-2">
							<h2 id="pesanan-saya-title" className="t-label text-ink">
								Pesanan saya
							</h2>
							<Link to="/pesanan" className="inline-flex min-h-11 items-center text-[14px] text-muted-ink hover:text-ink">
								Lihat semua
							</Link>
						</div>
						<ul className="grid grid-cols-4">
							{statuses.map((status) => (
								<li key={status.key}>
									<Link to={`/pesanan?status=${status.key}`} className="flex flex-col items-center gap-2 py-2">
										<span className="relative">
											<Ico icon={status.icon} size={24} className="text-ink" />
											{status.count > 0 && <span className="absolute -top-2 -right-2.5 grid size-[18px] place-items-center rounded-full bg-caramel-ink text-[10.5px] font-semibold text-white">{status.count}</span>}
										</span>
										<span className="text-[13.5px] text-ink">{status.label}</span>
									</Link>
								</li>
							))}
						</ul>
					</section>

					<ul className="mt-4 lg:grid lg:grid-cols-2 lg:gap-x-8">
						{menu.map((item) => {
							const content = (
								<>
									<Ico icon={item.icon} className={item.danger ? "text-error-ink" : "text-ink"} />
									<span className={clsx("flex-1 text-[17px]", item.danger ? "text-error-ink" : "text-ink")}>{item.label}</span>
									{!item.danger && <ChevronRight aria-hidden size={20} strokeWidth={1.6} className="text-muted-ink" />}
								</>
							);
							return (
								<li key={item.label} className={clsx("border-b border-line", item.danger && "lg:hidden")}>
									{item.to ? (
										<Link to={item.to} className="flex min-h-[71px] items-center gap-4 px-1">
											{content}
										</Link>
									) : (
										<button type="button" onClick={item.onClick} className="flex min-h-[71px] w-full items-center gap-4 px-1 text-left">
											{content}
										</button>
									)}
								</li>
							);
						})}
					</ul>
					<p className="t-body-sm mt-6 text-muted-ink">{DEMO_NOTICE}</p>
				</div>
			</AccountShell>
			<Dialog
				open={editing}
				onClose={() => setEditing(false)}
				title="Ubah profil"
				width="28rem"
				footer={
					<Button type="submit" form="profile-form" className="w-full">
						Simpan
					</Button>
				}
			>
				<form id="profile-form" onSubmit={save} className="space-y-4">
					<TextField label="Nama lengkap" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} error={form.name.trim().length < 3 ? "Nama minimal 3 huruf" : undefined} />
					<TextField label="Nomor HP" inputMode="tel" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} />
				</form>
			</Dialog>
		</Screen>
	);
}

/* ------------------------------------------------------------------ 1.7 Buku Alamat */

export function Addresses() {
	const addresses = useLiveQuery(() => db.addresses.toArray(), []);
	const { signedIn, loading } = useCustomer();
	const toast = useToast();
	const [removing, setRemoving] = useState<Address | null>(null);
	const sorted = [...(addresses ?? [])].sort((a, b) => Number(b.primary) - Number(a.primary));
	return (
		<Screen title="Buku Alamat" back="/akun" crumbs={[{ label: "Akun", to: "/akun" }, { label: "Buku alamat" }]}>
			{!loading && !signedIn ? (
				<SignInPrompt />
			) : (
				<AccountShell>
					<div className="px-5 pt-5 md:px-8 lg:px-0 lg:pt-0">
						{addresses && sorted.length === 0 ? (
							<EmptyState icon={MapPin} title="Belum ada alamat">
								Tambahkan alamat pengiriman untuk checkout lebih cepat.
							</EmptyState>
						) : (
							<ul className="space-y-4 lg:grid lg:grid-cols-2 lg:gap-5 lg:space-y-0">
								{sorted.map((address) => (
									<li key={address.id} className={clsx("rounded-card bg-white p-5", address.primary ? "border-[1.5px] border-sage-dark" : "border border-line")}>
										<div className="flex items-center gap-3">
											<MapPin aria-hidden size={21} strokeWidth={1.6} className="text-muted-ink" />
											<h2 className="text-[17px] font-semibold text-ink">{address.label}</h2>
											{address.primary && <Badge tone="sage">Utama</Badge>}
										</div>
										<p className="t-body mt-3 text-muted-ink">
											{address.recipient} · {address.phone}
										</p>
										<p className="t-body-lg mt-1 text-ink">
											{address.line}, {address.district}, {address.city}, {address.province} {address.postal}
										</p>
										<div className="mt-3 flex flex-wrap items-center gap-x-6">
											<Link to={`/akun/alamat/${address.id}`} className="inline-flex min-h-11 items-center text-[15px] font-semibold text-sage-dark">
												Ubah
											</Link>
											{!address.primary && (
												<>
													<button
														type="button"
														onClick={async () => {
															await setPrimaryAddress(address.id);
															toast({ title: `${address.label} jadi alamat utama` });
														}}
														className="min-h-11 text-[15px] font-semibold text-ink"
													>
														Jadikan utama
													</button>
													<button type="button" onClick={() => setRemoving(address)} className="min-h-11 text-[15px] text-error-ink">
														Hapus
													</button>
												</>
											)}
										</div>
									</li>
								))}
							</ul>
						)}
						<ButtonLink to="/akun/alamat/baru" variant="outline" className="mt-6 w-full lg:w-auto">
							<Plus aria-hidden size={20} strokeWidth={1.6} />
							Tambah alamat
						</ButtonLink>
					</div>
				</AccountShell>
			)}
			<ConfirmDialog
				open={removing !== null}
				onClose={() => setRemoving(null)}
				danger
				title="Hapus alamat?"
				confirmLabel="Hapus"
				onConfirm={async () => {
					if (removing) await deleteAddress(removing.id);
					setRemoving(null);
					toast({ title: "Alamat dihapus", tone: "info" });
				}}
			>
				Alamat {removing?.label} akan dihapus dari buku alamat.
			</ConfirmDialog>
		</Screen>
	);
}

/* ------------------------------------------------------------------ 1.8 Form Alamat + Peta */

const AREAS: { district: string; city: string; province: string; postal: string }[] = [
	{ district: "Mampang Prapatan", city: "Jakarta Selatan", province: "DKI Jakarta", postal: "12730" },
	{ district: "Pasar Minggu", city: "Jakarta Selatan", province: "DKI Jakarta", postal: "12520" },
	{ district: "Kebayoran Baru", city: "Jakarta Selatan", province: "DKI Jakarta", postal: "12160" },
	...Object.entries(STREETS).flatMap(([city, streets]) => streets.map((street) => ({ district: street.district, city, province: street.province, postal: street.postal }))),
].filter((area, index, list) => list.findIndex((other) => other.district === area.district && other.city === area.city) === index);

const areaKey = (area: { district: string; city: string; postal: string }) => `${area.district}|${area.city}|${area.postal}`;

/** Illustrated street map (inline SVG, no map tiles) with a pin the shopper drags, or moves with the arrow keys. */
function PinMap({ pin, onChange }: { pin: { x: number; y: number }; onChange: (pin: { x: number; y: number }) => void }) {
	const box = useRef<HTMLDivElement>(null);
	const dragging = useRef(false);
	const move = (event: ReactPointerEvent) => {
		const rect = box.current?.getBoundingClientRect();
		if (!rect) return;
		onChange({ x: Math.min(0.96, Math.max(0.04, (event.clientX - rect.left) / rect.width)), y: Math.min(0.92, Math.max(0.12, (event.clientY - rect.top) / rect.height)) });
	};
	const onKey = (event: ReactKeyboardEvent) => {
		const step = event.shiftKey ? 0.08 : 0.02;
		const delta = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[event.key];
		if (!delta) return;
		event.preventDefault();
		onChange({ x: Math.min(0.96, Math.max(0.04, pin.x + (delta[0] ?? 0))), y: Math.min(0.92, Math.max(0.12, pin.y + (delta[1] ?? 0))) });
	};
	const lat = (-6.2405 - pin.y * 0.03).toFixed(5);
	const lng = (106.8045 + pin.x * 0.04).toFixed(5);
	return (
		<div
			ref={box}
			className="relative h-[190px] touch-none overflow-hidden select-none md:h-[240px] lg:rounded-card"
			onPointerDown={(event) => {
				dragging.current = true;
				event.currentTarget.setPointerCapture(event.pointerId);
				move(event);
			}}
			onPointerMove={(event) => dragging.current && move(event)}
			onPointerUp={() => {
				dragging.current = false;
			}}
		>
			<svg aria-hidden viewBox="0 0 390 190" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
				<rect width="390" height="190" fill="#e3e8dc" />
				<g stroke="#fff" strokeOpacity="0.55" strokeWidth="1">
					{Array.from({ length: 12 }, (_, index) => (
						<line key={`v${index}`} x1={index * 36} y1="0" x2={index * 36} y2="190" />
					))}
					{Array.from({ length: 6 }, (_, index) => (
						<line key={`h${index}`} x1="0" y1={index * 36} x2="390" y2={index * 36} />
					))}
				</g>
				<rect x="18" y="122" width="88" height="52" rx="6" fill="#cfdac6" />
				<path d="M300 0c-8 40 18 70 8 110s-30 60-22 80" fill="none" stroke="#cfdcd8" strokeWidth="14" />
				<rect x="40" y="72" width="300" height="10" rx="5" fill="#fff" />
				<rect x="236" y="0" width="12" height="190" fill="#fff" />
				<rect x="0" y="140" width="390" height="6" fill="#fff" fillOpacity="0.8" />
				<rect x="130" y="0" width="6" height="190" fill="#fff" fillOpacity="0.8" />
				<text x="150" y="66" fontSize="9" fill="#68645a" fontFamily="Inter, sans-serif">Jl. Kemang Raya</text>
				<text x="252" y="128" fontSize="9" fill="#68645a" fontFamily="Inter, sans-serif">Jl. Bangka Raya</text>
			</svg>
			<button
				type="button"
				onKeyDown={onKey}
				aria-label={`Titik lokasi, ${lat}, ${lng}. Geser dengan tombol panah.`}
				className="absolute grid size-11 -translate-x-1/2 -translate-y-full cursor-grab place-items-center active:cursor-grabbing"
				style={{ left: `${pin.x * 100}%`, top: `${pin.y * 100}%` }}
			>
				<svg viewBox="0 0 32 40" className="h-10 w-8 drop-shadow-[0_2px_3px_rgb(43_42_38/0.3)]">
					<path d="M16 39s13-12.6 13-23A13 13 0 1 0 3 16c0 10.4 13 23 13 23Z" fill="#fff" stroke="#b07d56" strokeWidth="2.4" />
					<circle cx="16" cy="16" r="5" fill="none" stroke="#b07d56" strokeWidth="2.4" />
				</svg>
			</button>
			<span className="absolute right-4 bottom-4 rounded-full bg-white px-4 py-2 text-[14.5px] text-ink shadow-soft">Geser titik</span>
			<span className="absolute bottom-4 left-4 rounded-full bg-white/85 px-3 py-1 text-[11.5px] text-muted-ink">
				{lat}, {lng}
			</span>
		</div>
	);
}

export function AddressForm() {
	const { id } = useParams();
	const [params] = useSearchParams();
	const navigate = useNavigate();
	const toast = useToast();
	const existing = useLiveQuery(async () => (id ? ((await db.addresses.get(id)) ?? null) : null), [id]);
	const { customer } = useCustomer();
	const [form, setForm] = useState<Address | null>(null);
	const [errors, setErrors] = useState<Record<string, string>>({});
	const returnTo = params.get("kembali") === "checkout" ? "/checkout" : "/akun/alamat";

	if (form === null && existing !== undefined && customer) {
		const first = AREAS[0];
		setForm(
			existing ?? {
				id: uid("addr"),
				label: "Rumah",
				recipient: customer.name,
				phone: customer.phone,
				district: first?.district ?? "",
				city: first?.city ?? "",
				province: first?.province ?? "",
				postal: first?.postal ?? "",
				line: "",
				primary: false,
				pin: { x: 0.5, y: 0.5 },
			},
		);
	}

	const submit = async (event?: FormEvent) => {
		event?.preventDefault();
		if (!form) return;
		const next: Record<string, string> = {};
		if (form.label.trim().length < 2) next.label = "Beri label, misalnya Rumah atau Kantor";
		if (form.recipient.trim().length < 3) next.recipient = "Nama penerima minimal 3 huruf";
		if (!/^\+?[\d\s-]{9,16}$/.test(form.phone.trim())) next.phone = "Nomor HP tidak valid";
		if (form.line.trim().length < 10) next.line = "Tulis alamat lengkap: jalan, nomor, patokan";
		setErrors(next);
		if (Object.keys(next).length) return;
		await saveAddress({ ...form, label: form.label.trim(), recipient: form.recipient.trim(), phone: form.phone.trim(), line: form.line.trim() });
		toast({ title: existing ? "Alamat diperbarui" : "Alamat disimpan" });
		navigate(returnTo, { replace: true });
	};

	const title = existing ? "Ubah Alamat" : "Tambah Alamat";
	return (
		<Screen title={title} back={returnTo} crumbs={[{ label: "Akun", to: "/akun" }, { label: "Buku alamat", to: "/akun/alamat" }, { label: title }]} width="narrow" bottomBar={<Button className="w-full" onClick={() => submit()}>Simpan alamat</Button>}>
			{form && (
				<form onSubmit={submit} noValidate>
					<PinMap pin={form.pin} onChange={(pin) => setForm({ ...form, pin })} />
					<div className="space-y-5 px-5 pt-5 md:px-8 lg:px-0">
						<TextField label="Label alamat" value={form.label} onChange={(event) => setForm({ ...form, label: event.target.value })} error={errors.label} />
						<TextField label="Nama penerima" autoComplete="name" value={form.recipient} onChange={(event) => setForm({ ...form, recipient: event.target.value })} error={errors.recipient} />
						<TextField label="Nomor HP penerima" inputMode="tel" autoComplete="tel" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} error={errors.phone} />
						<SelectField
							label="Kecamatan, kota, kode pos"
							value={areaKey(form)}
							onChange={(event) => {
								const area = AREAS.find((item) => areaKey(item) === event.target.value);
								if (area) setForm({ ...form, ...area });
							}}
						>
							{AREAS.map((area) => (
								<option key={areaKey(area)} value={areaKey(area)}>
									{area.district}, {area.city}, {area.postal}
								</option>
							))}
						</SelectField>
						<TextArea label="Alamat lengkap" rows={2} value={form.line} onChange={(event) => setForm({ ...form, line: event.target.value })} error={errors.line} placeholder="Nama jalan, nomor rumah, patokan" />
						<Toggle label="Jadikan alamat utama" checked={form.primary} onChange={(primary) => setForm({ ...form, primary })} className="w-full justify-between [&>span:first-child]:text-[16px]" />
						<div className="hidden lg:block">
							<Button type="submit" className="w-full">
								Simpan alamat
							</Button>
						</div>
					</div>
				</form>
			)}
		</Screen>
	);
}

/* ------------------------------------------------------------------ Ubah password */

export function ChangePassword() {
	const navigate = useNavigate();
	const toast = useToast();
	const [form, setForm] = useState({ current: "", next: "", confirm: "" });
	const [errors, setErrors] = useState<Record<string, string>>({});
	const submit = (event: FormEvent) => {
		event.preventDefault();
		const next: Record<string, string> = {};
		if (form.current.length < 8) next.current = "Masukkan password saat ini";
		if (form.next.length < 8 || !/[a-z]/i.test(form.next) || !/\d/.test(form.next)) next.next = "Minimal 8 karakter, kombinasi huruf & angka";
		if (form.confirm !== form.next) next.confirm = "Konfirmasi password belum sama";
		setErrors(next);
		if (Object.keys(next).length) return;
		toast({ title: "Password diperbarui", description: "Di demo ini password tidak disimpan di server." });
		navigate("/akun");
	};
	return (
		<Screen title="Ubah Password" back="/akun" crumbs={[{ label: "Akun", to: "/akun" }, { label: "Ubah password" }]} width="narrow">
			<form onSubmit={submit} noValidate className="space-y-5 px-5 pt-6 md:px-8 lg:px-0 lg:pt-0">
				<div className="flex items-center gap-3 rounded-card bg-cream px-4 py-3.5">
					<KeyRound aria-hidden size={20} strokeWidth={1.6} className="text-muted-ink" />
					<p className="t-body text-ink">Gunakan password yang belum pernah dipakai di aplikasi lain.</p>
				</div>
				<TextField label="Password saat ini" type="password" autoComplete="current-password" value={form.current} onChange={(event) => setForm({ ...form, current: event.target.value })} error={errors.current} />
				<TextField label="Password baru" type="password" autoComplete="new-password" value={form.next} onChange={(event) => setForm({ ...form, next: event.target.value })} error={errors.next} hint="Minimal 8 karakter, kombinasi huruf & angka" />
				<TextField label="Ulangi password baru" type="password" autoComplete="new-password" value={form.confirm} onChange={(event) => setForm({ ...form, confirm: event.target.value })} error={errors.confirm} />
				<Button type="submit" className="w-full">
					Simpan password
				</Button>
			</form>
		</Screen>
	);
}
