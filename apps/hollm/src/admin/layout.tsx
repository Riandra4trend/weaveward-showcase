import { clsx } from "clsx";
import { useLiveQuery } from "dexie-react-hooks";
import { BarChart3, Bell, CircleHelp, Image as ImageIcon, LayoutGrid, Lock, LogOut, type LucideIcon, Menu, Package, Search, ShoppingBag, Truck, Users, X } from "lucide-react";
import { type FormEvent, type ReactNode, useEffect, useState } from "react";
import { Navigate, NavLink, Outlet, useLocation, useNavigate } from "react-router";
import { adminSignOut } from "../db/actions";
import { useAdminSession } from "../db/hooks";
import { type AdminPermission, type AdminUser, db } from "../db/schema";
import { initials, startOfDay } from "../lib/format";
import { Dialog, useToast } from "../ui/overlay";
import { ButtonLink, Ico, Wordmark } from "../ui/primitives";
import { useNow } from "./data";

interface NavItem {
	to: string;
	label: string;
	icon: LucideIcon;
	permission: AdminPermission;
	end?: boolean;
}

const NAV: NavItem[] = [
	{ to: "/admin", label: "Dashboard", icon: LayoutGrid, permission: "dashboard", end: true },
	{ to: "/admin/pesanan", label: "Pesanan", icon: ShoppingBag, permission: "orders" },
	{ to: "/admin/produk", label: "Produk", icon: Package, permission: "products" },
	{ to: "/admin/pengiriman", label: "Pengiriman", icon: Truck, permission: "shipping" },
	{ to: "/admin/laporan", label: "Laporan", icon: BarChart3, permission: "reports" },
	{ to: "/admin/beranda", label: "Kelola Beranda", icon: ImageIcon, permission: "homepage" },
	{ to: "/admin/pengguna", label: "Pengguna & Akses", icon: Users, permission: "users" },
];

const ROLE_LABEL = { admin: "Admin", gudang: "Gudang" } as const;

/** Orders placed today: the figure on the Pesanan badge. */
function useTodayCount(now: number): number {
	const today = startOfDay(now);
	return useLiveQuery(() => db.orders.where("createdAt").aboveOrEqual(today).count(), [today], 0);
}

function useProcessingCount(): number {
	return useLiveQuery(() => db.orders.where("status").equals("processing").count(), [], 0);
}

function NavList({ items, badge, compact, onNavigate }: { items: NavItem[]; badge: number; compact?: boolean; onNavigate?: () => void }) {
	return (
		<ul className={clsx("flex flex-col", compact ? "items-center gap-2" : "gap-2")}>
			{items.map((item) => (
				<li key={item.to}>
					<NavLink
						to={item.to}
						end={item.end}
						onClick={onNavigate}
						aria-label={compact ? (item.permission === "orders" && badge ? `${item.label}, ${badge} pesanan baru hari ini` : item.label) : undefined}
						title={compact ? item.label : undefined}
						className={({ isActive }) =>
							clsx(
								"relative flex items-center rounded-admin text-[14.5px] text-white transition-colors",
								compact ? "size-12 justify-center" : "h-11 gap-3 px-4",
								isActive ? "bg-sage-dark font-semibold" : "hover:bg-white/10",
							)
						}
					>
						{({ isActive }) => (
							<>
								<Ico icon={item.icon} size={21} className={isActive ? "stroke-[1.9]" : undefined} />
								{!compact && <span className="min-w-0 flex-1 truncate">{item.label}</span>}
								{item.permission === "orders" && badge > 0 && (
									<span
										aria-label={compact ? undefined : `${badge} pesanan baru hari ini`}
										aria-hidden={compact ? true : undefined}
										className={clsx("grid h-5 min-w-5 place-items-center rounded-full bg-caramel-ink px-1.5 text-[11px] font-semibold text-white", compact && "absolute -top-1 -right-1")}
									>
										{badge > 99 ? "99+" : badge}
									</span>
								)}
							</>
						)}
					</NavLink>
				</li>
			))}
		</ul>
	);
}

function UserCard({ user, compact, onSignOut }: { user: AdminUser; compact?: boolean; onSignOut: () => void }) {
	if (compact)
		return (
			<div className="flex flex-col items-center gap-2">
				<span title={`${user.name}, ${ROLE_LABEL[user.role]}`} className="grid size-10 place-items-center rounded-full bg-cream text-[13px] font-semibold text-sage-dark">
					{initials(user.name)}
				</span>
				<button type="button" onClick={onSignOut} aria-label={`Keluar dari akun ${user.name}`} className="grid size-11 place-items-center rounded-full text-white hover:bg-white/10">
					<Ico icon={LogOut} size={20} />
				</button>
			</div>
		);
	return (
		<div className="flex items-center gap-3 rounded-admin bg-sage-dark py-3 pr-2 pl-3">
			<span className="grid size-10 shrink-0 place-items-center rounded-full bg-cream text-[13px] font-semibold text-sage-dark">{initials(user.name)}</span>
			<div className="min-w-0 flex-1">
				<p className="truncate text-[14px] font-semibold text-white">{user.name}</p>
				<p className="t-body-sm text-white">{ROLE_LABEL[user.role]}</p>
			</div>
			<button type="button" onClick={onSignOut} aria-label="Keluar" title="Keluar" className="grid size-11 shrink-0 place-items-center rounded-full text-white hover:bg-white/10">
				<Ico icon={LogOut} size={20} />
			</button>
		</div>
	);
}

function GlobalSearch({ canProducts, className, onDone, autoFocus }: { canProducts: boolean; className?: string; onDone?: () => void; autoFocus?: boolean }) {
	const navigate = useNavigate();
	const [query, setQuery] = useState("");
	const submit = async (event: FormEvent) => {
		event.preventDefault();
		const q = query.trim();
		if (!q) return;
		const needle = q.toLowerCase();
		const hit = await db.orders.filter((order) => order.id.toLowerCase().includes(needle) || (order.resi ?? "").toLowerCase().includes(needle) || order.customerName.toLowerCase().includes(needle)).first();
		const target = hit || !canProducts ? `/admin/pesanan?status=semua&from=&to=&q=${encodeURIComponent(q)}` : `/admin/produk?q=${encodeURIComponent(q)}`;
		navigate(target);
		setQuery("");
		onDone?.();
	};
	return (
		<form role="search" onSubmit={submit} className={className}>
			<label htmlFor="admin-search" className="sr-only">
				Cari pesanan, produk, resi
			</label>
			<div className="relative">
				<Search aria-hidden size={18} strokeWidth={1.6} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted-ink" />
				<input
					id="admin-search"
					type="search"
					value={query}
					onChange={(event) => setQuery(event.target.value)}
					placeholder="Cari pesanan, produk, resi…"
					autoFocus={autoFocus}
					className="h-11 w-full rounded-full border border-transparent bg-cream pr-4 pl-11 text-[14px] text-ink outline-none placeholder:text-muted focus:border-sage-dark"
				/>
			</div>
		</form>
	);
}

function HelpDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
	return (
		<Dialog open={open} onClose={onClose} title="Bantuan dashboard" variant="center" width="30rem">
			<ul className="t-body flex list-disc flex-col gap-2 pl-5 text-ink">
				<li>Cari nomor pesanan, nama customer atau nomor resi dari kolom pencarian di atas</li>
				<li>Pesanan berbayar masuk ke tab Perlu diproses; tekan Proses setelah barang dikemas</li>
				<li>Request pickup menerbitkan resi lewat agregator kurir (simulasi) dan menjadwalkan penjemputan</li>
				<li>Peran Gudang hanya melihat Dashboard, Pesanan dan Pengiriman</li>
				<li>Semua data tersimpan di browser ini, tidak ada pesanan atau pembayaran sungguhan</li>
			</ul>
		</Dialog>
	);
}

export function AdminLayout() {
	const session = useAdminSession();
	const now = useNow();
	const badge = useTodayCount(now);
	const processing = useProcessingCount();
	const toast = useToast();
	const navigate = useNavigate();
	const location = useLocation();
	const [drawer, setDrawer] = useState(false);
	const [help, setHelp] = useState(false);
	const [phoneSearch, setPhoneSearch] = useState(false);

	useEffect(() => {
		setPhoneSearch(false);
		window.scrollTo(0, 0);
	}, [location.pathname]);

	if (session.loading) return null;
	if (!session.user) return <Navigate to="/admin/masuk" replace />;
	const user = session.user;
	const items = NAV.filter((item) => session.can(item.permission));

	const signOut = async () => {
		setDrawer(false);
		await adminSignOut();
		toast({ title: "Kamu sudah keluar", description: "Masuk lagi untuk membuka dashboard." });
		navigate("/admin/masuk", { replace: true });
	};

	const bell = (
		<button
			type="button"
			onClick={() => navigate("/admin/pesanan?status=processing")}
			aria-label={processing ? `Notifikasi: ${processing} pesanan perlu diproses` : "Notifikasi: tidak ada pesanan baru"}
			className="relative grid size-11 place-items-center rounded-full text-ink hover:bg-cream"
		>
			<Ico icon={Bell} />
			{processing > 0 && <span aria-hidden className="absolute top-2 right-2.5 size-2 rounded-full bg-caramel-ink" />}
		</button>
	);

	return (
		<div className="min-h-dvh bg-ivory">
			<a href="#admin-main" onClick={(event) => { event.preventDefault(); document.getElementById("admin-main")?.focus(); }} className="print-hide fixed top-2 left-2 z-[80] -translate-y-24 rounded-control bg-white px-4 py-3 text-ink shadow-float focus:translate-y-0">
				Lompat ke konten
			</a>

			{/* iPad icon rail */}
			<aside aria-label="Navigasi admin" className="print-hide fixed inset-y-0 left-0 z-30 hidden w-[76px] flex-col items-center bg-sage py-6 md:flex lg:hidden">
				<span className="font-serif text-[22px] font-medium tracking-[0.1em] text-white">H</span>
				<nav aria-label="Menu admin" className="mt-8 flex-1">
					<NavList items={items} badge={badge} compact />
				</nav>
				<UserCard user={user} compact onSignOut={signOut} />
			</aside>

			{/* Laptop sidebar */}
			<aside aria-label="Navigasi admin" className="print-hide fixed inset-y-0 left-0 z-30 hidden w-[248px] flex-col bg-sage px-4 pt-9 pb-6 lg:flex">
				<Wordmark tone="white" sub="ADMIN" className="ml-4 items-start! self-start" />
				<nav aria-label="Menu admin" className="thin-scrollbar mt-12 flex-1 overflow-y-auto">
					<NavList items={items} badge={badge} />
				</nav>
				<UserCard user={user} onSignOut={signOut} />
			</aside>

			<div className="md:pl-[76px] lg:pl-[248px] print:pl-0">
				<header className="print-hide sticky top-0 z-20 border-b border-line bg-white">
					<div className="flex h-16 items-center gap-2 px-3 md:h-[72px] md:px-6 lg:px-8">
						<button type="button" onClick={() => setDrawer(true)} aria-label="Buka menu" className="grid size-11 place-items-center rounded-full text-ink hover:bg-cream md:hidden">
							<Ico icon={Menu} />
						</button>
						<Wordmark size="sm" sub="ADMIN" className="md:hidden" />
						<GlobalSearch canProducts={session.can("products")} className="hidden w-full max-w-[380px] md:block" />
						<div className="ml-auto flex items-center gap-1">
							<button type="button" onClick={() => setPhoneSearch((value) => !value)} aria-expanded={phoneSearch} aria-label={phoneSearch ? "Tutup pencarian" : "Cari"} className="grid size-11 place-items-center rounded-full text-ink hover:bg-cream md:hidden">
								<Ico icon={phoneSearch ? X : Search} />
							</button>
							{bell}
							<button type="button" onClick={() => setHelp(true)} aria-label="Bantuan" className="grid size-11 place-items-center rounded-full text-ink hover:bg-cream">
								<Ico icon={CircleHelp} />
							</button>
						</div>
					</div>
					{phoneSearch && <GlobalSearch canProducts={session.can("products")} className="px-4 pb-3 md:hidden" autoFocus onDone={() => setPhoneSearch(false)} />}
				</header>

				<main id="admin-main" tabIndex={-1} className="mx-auto w-full max-w-[1520px] px-4 pt-6 pb-28 outline-none md:px-6 md:pt-8 md:pb-12 lg:px-8 print:max-w-none print:p-0">
					<Outlet />
				</main>
			</div>

			<Dialog open={drawer} onClose={() => setDrawer(false)} title="Menu admin" variant="left" hideHeader bodyClassName="h-full">
				<div className="flex h-full flex-col bg-sage px-4 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
					<div className="flex items-start justify-between">
						<Wordmark tone="white" sub="ADMIN" className="ml-2 items-start!" />
						<button type="button" onClick={() => setDrawer(false)} aria-label="Tutup menu" className="grid size-11 place-items-center rounded-full text-white hover:bg-white/10">
							<Ico icon={X} />
						</button>
					</div>
					<nav aria-label="Menu admin" className="mt-8 flex-1 overflow-y-auto">
						<NavList items={items} badge={badge} onNavigate={() => setDrawer(false)} />
					</nav>
					<UserCard user={user} onSignOut={signOut} />
				</div>
			</Dialog>
			<HelpDialog open={help} onClose={() => setHelp(false)} />
		</div>
	);
}

/** Shows the screen only when the signed-in role has the permission; otherwise a designed no-access state. */
export function Guard({ permission, children }: { permission: AdminPermission; children: ReactNode }) {
	const session = useAdminSession();
	if (session.loading) return null;
	if (!session.can(permission)) return <NoAccess />;
	return <>{children}</>;
}

function NoAccess() {
	return (
		<div className="mx-auto flex max-w-lg flex-col items-center rounded-admin border border-line bg-white px-6 py-14 text-center">
			<span className="grid size-16 place-items-center rounded-full bg-caramel-light text-caramel-ink">
				<Ico icon={Lock} size={26} />
			</span>
			<h1 className="t-h2 mt-5 text-ink">Menu ini khusus Admin</h1>
			<p className="t-body mt-3 text-muted-ink">Peran Gudang bisa membuka Dashboard, Pesanan dan Pengiriman. Minta Admin toko untuk mengubah peranmu jika kamu perlu akses ke menu ini.</p>
			<ButtonLink to="/admin" className="mt-7" size="md">
				Kembali ke dashboard
			</ButtonLink>
		</div>
	);
}
