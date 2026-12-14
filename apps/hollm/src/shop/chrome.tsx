import { clsx } from "clsx";
import { Bell, ChevronLeft, ChevronRight, Heart, House, LayoutGrid, MessageCircle, Search, ShoppingBag, User } from "lucide-react";
import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate, useSearchParams } from "react-router";
import { BRANDS } from "../db/catalog";
import { useCartCount, useCatalog, useCustomer, useUnreadNotices, useWishIds } from "../db/hooks";
import { DEMO_NOTICE, STORE, whatsappLink } from "../lib/brand";
import { initials } from "../lib/format";
import { PAYMENT_OPTIONS } from "../lib/payment";
import { COURIERS } from "../lib/shipping";
import { Dialog } from "../ui/overlay";
import { Button, CountBadge, Ico, Wordmark } from "../ui/primitives";
import { CartSheet } from "./cart-sheet";

/* ------------------------------------------------------------------ shared sheets (cart side sheet, WhatsApp CS) */

interface ShopUi {
	openCart: () => void;
	openWhatsApp: (message?: string) => void;
}

const ShopUiContext = createContext<ShopUi>({ openCart: () => {}, openWhatsApp: () => {} });

export function useShopUi(): ShopUi {
	return useContext(ShopUiContext);
}

export const DEFAULT_CS_MESSAGE = "Halo HOLLM, saya ingin bertanya tentang sparepart untuk mesin fotocopy saya.";

export function WhatsAppSheet({ open, onClose, message }: { open: boolean; onClose: () => void; message: string }) {
	const [text, setText] = useState(message);
	useEffect(() => setText(message), [message]);
	return (
		<Dialog
			open={open}
			onClose={onClose}
			title="Chat dengan CS HOLLM"
			titleClassName="font-serif text-[24px] leading-7 font-medium text-ink"
			description={`Biasanya membalas dalam 10 menit (${STORE.csHours})`}
			headerIcon={
				<span className="grid size-12 shrink-0 place-items-center rounded-full bg-wa text-white">
					<MessageCircle aria-hidden size={24} strokeWidth={1.7} />
				</span>
			}
			width="30rem"
		>
			<label htmlFor="cs-message" className="t-label mt-2 block text-muted-ink">
				Pesan otomatis
			</label>
			<textarea id="cs-message" value={text} onChange={(event) => setText(event.target.value)} rows={4} className="t-body-lg mt-3 w-full resize-none rounded-card border-0 bg-sage-light px-4 py-4 text-ink outline-none focus-visible:outline-2 focus-visible:outline-sage-dark" />
			<p className="t-body-sm mt-3 text-muted-ink">Pesan bisa diubah sebelum dikirim di WhatsApp. Nomor CS demo {STORE.whatsapp} tidak terhubung ke layanan sungguhan.</p>
			<a href={whatsappLink(text)} target="_blank" rel="noreferrer" onClick={onClose} className="t-button mt-6 flex h-12 w-full items-center justify-center gap-2.5 rounded-control bg-wa text-white hover:bg-[#146b39]">
				<MessageCircle aria-hidden size={20} strokeWidth={1.7} />
				Lanjut ke WhatsApp
			</a>
			<button type="button" onClick={onClose} className="mt-2 h-11 w-full text-[15px] font-medium text-ink">
				Batal
			</button>
		</Dialog>
	);
}

export function ShopLayout() {
	const [cartOpen, setCartOpen] = useState(false);
	const [wa, setWa] = useState<string | null>(null);
	const location = useLocation();
	const openCart = useCallback(() => setCartOpen(true), []);
	const openWhatsApp = useCallback((message?: string) => setWa(message ?? DEFAULT_CS_MESSAGE), []);
	const ui = useMemo(() => ({ openCart, openWhatsApp }), [openCart, openWhatsApp]);

	useEffect(() => {
		window.scrollTo(0, 0);
	}, [location.pathname]);

	return (
		<ShopUiContext.Provider value={ui}>
			<a
				href="#main"
				onClick={(event) => {
					event.preventDefault();
					document.getElementById("main")?.focus();
				}}
				className="fixed top-2 left-2 z-[80] -translate-y-24 rounded-control bg-ink px-4 py-3 text-white focus:translate-y-0"
			>
				Lewati ke konten
			</a>
			<DesktopHeader />
			<main id="main" tabIndex={-1} className="min-h-dvh outline-none lg:min-h-0">
				<Outlet />
			</main>
			<SiteFooter className="hidden lg:block" />
			<CartSheet open={cartOpen} onClose={() => setCartOpen(false)} />
			<WhatsAppSheet open={wa !== null} onClose={() => setWa(null)} message={wa ?? DEFAULT_CS_MESSAGE} />
		</ShopUiContext.Provider>
	);
}

/* ------------------------------------------------------------------ desktop storefront header */

function DesktopHeader() {
	const cartCount = useCartCount();
	const wishCount = useWishIds().size;
	const unread = useUnreadNotices();
	const { customer, signedIn } = useCustomer();
	const { categories } = useCatalog();
	const navigate = useNavigate();
	const [params] = useSearchParams();
	const location = useLocation();
	const { openCart } = useShopUi();
	const [q, setQ] = useState(location.pathname === "/cari" ? (params.get("q") ?? "") : "");

	return (
		<header className="print-hide hidden lg:block">
			<div className="bg-sage-dark text-white">
				<p className="mx-auto max-w-[1240px] px-8 py-2 text-center text-[12.5px] tracking-[0.04em]">Pickup kurir setiap hari pukul 15.00 · Garansi pemasangan 7 hari · Bayar dengan QRIS, e-wallet atau virtual account</p>
			</div>
			<div className="border-b border-line bg-ivory">
				<div className="mx-auto flex max-w-[1240px] items-center gap-8 px-8 py-4">
					<Link to="/" aria-label="HOLLM, ke beranda" className="shrink-0">
						<Wordmark size="md" sub="SPAREPART FOTOCOPY" />
					</Link>
					<form
						role="search"
						className="relative flex-1"
						onSubmit={(event) => {
							event.preventDefault();
							navigate(q.trim() ? `/cari?q=${encodeURIComponent(q.trim())}&hasil=1` : "/cari");
						}}
					>
						<label htmlFor="desktop-search" className="sr-only">
							Cari sparepart
						</label>
						<Search aria-hidden size={20} strokeWidth={1.6} className="pointer-events-none absolute top-1/2 left-5 -translate-y-1/2 text-muted-ink" />
						<input id="desktop-search" type="search" value={q} onChange={(event) => setQ(event.target.value)} placeholder="Cari drum, roller, toner, tipe mesin…" className="h-12 w-full rounded-full border border-transparent bg-cream pr-5 pl-13 text-[15px] text-ink outline-none focus:border-sage-dark" />
					</form>
					<nav aria-label="Akun dan keranjang" className="flex items-center gap-1">
						<Link to="/notifikasi" aria-label={`Notifikasi${unread ? `, ${unread} belum dibaca` : ""}`} className="relative grid size-11 place-items-center rounded-full hover:bg-cream">
							<Ico icon={Bell} />
							{unread ? <span aria-hidden className="absolute top-2.5 right-3 size-2 rounded-full bg-caramel" /> : null}
						</Link>
						<Link to="/wishlist" aria-label={`Wishlist, ${wishCount} produk`} className="relative grid size-11 place-items-center rounded-full hover:bg-cream">
							<Ico icon={Heart} />
							{wishCount ? <CountBadge value={wishCount} /> : null}
						</Link>
						<button type="button" onClick={openCart} aria-label={`Keranjang, ${cartCount} produk`} className="relative grid size-11 place-items-center rounded-full hover:bg-cream">
							<Ico icon={ShoppingBag} />
							{cartCount ? <CountBadge value={cartCount} /> : null}
						</button>
						<Link to={signedIn ? "/akun" : "/masuk"} className="ml-2 flex h-11 items-center gap-2.5 rounded-full pr-3 pl-1 hover:bg-cream">
							<span aria-hidden className="grid size-9 place-items-center rounded-full bg-sage font-serif text-[15px] text-white">
								{signedIn && customer ? initials(customer.name) : <User size={18} strokeWidth={1.6} />}
							</span>
							<span className="text-[14px] font-medium text-ink">{signedIn && customer ? customer.name.split(" ")[0] : "Masuk"}</span>
						</Link>
					</nav>
				</div>
				<nav aria-label="Kategori" className="mx-auto flex max-w-[1240px] items-center gap-1 px-6 pb-1">
					<CategoryTab to="/produk" label="Semua Produk" end />
					{categories.map((category) => (
						<CategoryTab key={category.id} to={`/kategori/${category.id}`} label={category.short} />
					))}
					<span aria-hidden className="mx-2 h-5 w-px bg-line" />
					{BRANDS.map((brand) => (
						<Link key={brand.id} to={`/produk?merek=${brand.id}`} className="hidden h-11 items-center px-2.5 text-[13px] font-medium tracking-[0.06em] text-muted-ink uppercase hover:text-ink xl:inline-flex">
							{brand.tab}
						</Link>
					))}
					<Link to="/produk?promo=1" className="ml-auto inline-flex h-11 items-center px-3 text-[13px] font-semibold tracking-[0.08em] text-caramel-ink uppercase">
						Promo
					</Link>
				</nav>
			</div>
		</header>
	);
}

function CategoryTab({ to, label, end }: { to: string; label: string; end?: boolean }) {
	return (
		<NavLink
			to={to}
			end={end}
			className={({ isActive }) => clsx("relative inline-flex h-11 items-center px-3 text-[13px] font-semibold tracking-[0.08em] uppercase transition-colors", isActive ? "text-ink after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:bg-ink" : "text-muted-ink hover:text-ink")}
		>
			{label}
		</NavLink>
	);
}

/* ------------------------------------------------------------------ footer */

export function SiteFooter({ className, compact }: { className?: string; compact?: boolean }) {
	const { categories } = useCatalog();
	const Tag = compact ? "section" : "footer";
	return (
		<Tag aria-label={compact ? "Tentang HOLLM" : undefined} className={clsx("print-hide border-t border-line bg-cream", className)}>
			<div className={clsx("mx-auto max-w-[1240px] px-5 md:px-8", compact ? "py-8" : "py-12")}>
				<div className={clsx("grid gap-8", !compact && "lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]")}>
					<div>
						<Wordmark sub="SPAREPART FOTOCOPY" className="items-start" />
						<p className="t-body mt-4 max-w-sm text-muted-ink">
							Toko sparepart mesin fotocopy Canon, Fuji Xerox, Konica Minolta dan Ricoh. Drum, fuser, toner, roller, gear hingga mesin rekondisi, dikirim dari {STORE.address}.
						</p>
						<p className="t-body mt-3 text-ink">
							CS WhatsApp {STORE.whatsapp} · {STORE.hours}
						</p>
					</div>
					{!compact && (
						<>
							<FooterColumn title="Belanja" links={[{ to: "/produk", label: "Semua produk" }, ...categories.map((category) => ({ to: `/kategori/${category.id}`, label: category.name })), { to: "/produk?promo=1", label: "Promo" }]} />
							<FooterColumn
								title="Bantuan"
								links={[
									{ to: "/pesanan", label: "Lacak pesanan" },
									{ to: "/riwayat", label: "Riwayat & beli lagi" },
									{ to: "/akun/alamat", label: "Buku alamat" },
									{ to: "/notifikasi", label: "Notifikasi" },
									{ to: "/admin", label: "Dashboard admin (demo)" },
								]}
							/>
							<div>
								<h2 className="t-label text-ink">Pembayaran</h2>
								<p className="t-body-sm mt-3 text-muted-ink">{PAYMENT_OPTIONS.map((option) => option.label).join(" · ")}</p>
								<h2 className="t-label mt-6 text-ink">Pengiriman</h2>
								<p className="t-body-sm mt-3 text-muted-ink">{[...new Set(COURIERS.map((courier) => courier.name))].join(" · ")}</p>
							</div>
						</>
					)}
				</div>
				<p className="t-body-sm mt-10 border-t border-line pt-6 text-muted-ink">{DEMO_NOTICE}</p>
				<p className="t-body-sm mt-2 text-muted-ink">© 2027 {STORE.legalName} · {STORE.site}</p>
			</div>
		</Tag>
	);
}

function FooterColumn({ title, links }: { title: string; links: { to: string; label: string }[] }) {
	return (
		<div>
			<h2 className="t-label text-ink">{title}</h2>
			<ul className="mt-3 space-y-1">
				{links.map((link) => (
					<li key={link.to + link.label}>
						<Link to={link.to} className="t-body inline-flex min-h-8 items-center text-muted-ink hover:text-ink hover:underline">
							{link.label}
						</Link>
					</li>
				))}
			</ul>
		</div>
	);
}

/* ------------------------------------------------------------------ phone and iPad: title bar, bottom tabs, action bar */

export interface Crumb {
	label: string;
	to?: string;
}

export function BackButton({ to, label = "Kembali" }: { to?: string | true; label?: string }) {
	const navigate = useNavigate();
	return (
		<button
			type="button"
			aria-label={label}
			onClick={() => {
				if (typeof to === "string") navigate(to);
				else if (window.history.length > 1) navigate(-1);
				else navigate("/");
			}}
			className="grid size-11 shrink-0 place-items-center rounded-full text-ink hover:bg-cream"
		>
			<ChevronLeft aria-hidden size={24} strokeWidth={1.6} />
		</button>
	);
}

export interface ScreenProps {
	/** Title bar text on phone and iPad (uppercase via the Title Bar style). */
	title: ReactNode;
	/** Heading on the laptop storefront, when it should read differently. */
	desktopTitle?: ReactNode;
	subtitle?: ReactNode;
	back?: string | true;
	actions?: ReactNode;
	desktopActions?: ReactNode;
	crumbs?: Crumb[];
	tabs?: boolean;
	bottomBar?: ReactNode;
	/** For screens that draw their own phone header (home). The h1 stays, visually hidden. */
	hideTitleBar?: boolean;
	children: ReactNode;
	className?: string;
	/** Laptop content width: "page" (1240 px) or "narrow" (760 px, forms and documents). */
	width?: "page" | "narrow" | "medium";
}

export function Screen({ title, desktopTitle, subtitle, back, actions, desktopActions, crumbs, tabs, bottomBar, hideTitleBar, children, className, width = "page" }: ScreenProps) {
	const maxWidth = width === "narrow" ? "lg:max-w-[760px]" : width === "medium" ? "lg:max-w-[1000px]" : "lg:max-w-[1240px]";
	const padBottom = tabs && bottomBar ? "pb-48" : bottomBar ? "pb-32" : tabs ? "pb-24" : "pb-10";
	return (
		<div className={clsx("min-h-dvh lg:min-h-0", padBottom, "lg:pb-16")}>
			<header
				className={clsx(
					"print-hide sticky top-0 z-30 flex h-14 items-center gap-1 border-b border-line bg-ivory/95 px-1.5 backdrop-blur md:px-4",
					"lg:static lg:mx-auto lg:h-auto lg:flex-wrap lg:items-end lg:gap-x-6 lg:gap-y-2 lg:border-0 lg:bg-transparent lg:px-8 lg:pt-7 lg:pb-6 lg:backdrop-blur-none",
					maxWidth,
					hideTitleBar && "sr-only lg:not-sr-only",
				)}
			>
				{crumbs && crumbs.length > 0 && (
					<nav aria-label="Breadcrumb" className="hidden w-full lg:block">
						<ol className="t-body-sm flex flex-wrap items-center gap-1.5 text-muted-ink">
							<li>
								<Link to="/" className="hover:text-ink hover:underline">
									Beranda
								</Link>
							</li>
							{crumbs.map((crumb) => (
								<li key={crumb.label} className="flex items-center gap-1.5">
									<ChevronRight aria-hidden size={14} />
									{crumb.to ? (
										<Link to={crumb.to} className="hover:text-ink hover:underline">
											{crumb.label}
										</Link>
									) : (
										<span aria-current="page" className="text-ink">
											{crumb.label}
										</span>
									)}
								</li>
							))}
						</ol>
					</nav>
				)}
				<div className="flex w-11 shrink-0 lg:hidden">{back ? <BackButton to={back} /> : null}</div>
				<div className="min-w-0 flex-1 text-center lg:text-left">
					<h1 className="t-titlebar truncate text-ink lg:font-serif lg:text-[34px] lg:leading-10 lg:font-semibold lg:tracking-normal lg:normal-case lg:whitespace-normal">
						{desktopTitle ? (
							<>
								<span className="lg:hidden">{title}</span>
								<span className="hidden lg:inline">{desktopTitle}</span>
							</>
						) : (
							title
						)}
					</h1>
					{subtitle && <p className="t-body mt-1 hidden text-muted-ink lg:block">{subtitle}</p>}
				</div>
				<div className="flex min-w-11 shrink-0 items-center justify-end lg:hidden">{actions}</div>
				{desktopActions && <div className="hidden shrink-0 items-center gap-3 lg:flex">{desktopActions}</div>}
			</header>
			<div className={clsx("mx-auto w-full", maxWidth, "lg:px-8", className)}>{children}</div>
			{bottomBar && (
				<div className={clsx("print-hide fixed inset-x-0 z-30 border-t border-line bg-white px-5 py-3.5 md:px-8 lg:hidden", tabs ? "bottom-[calc(64px+env(safe-area-inset-bottom))]" : "bottom-0 pb-[max(0.875rem,env(safe-area-inset-bottom))]")}>
					<div className="mx-auto max-w-[760px]">{bottomBar}</div>
				</div>
			)}
			{tabs && <BottomTabs />}
		</div>
	);
}

const TABS = [
	{ to: "/", label: "Beranda", icon: House, end: true },
	{ to: "/kategori", label: "Kategori", icon: LayoutGrid, match: ["/kategori", "/produk", "/cari"] },
	{ to: "/wishlist", label: "Wishlist", icon: Heart },
	{ to: "/keranjang", label: "Keranjang", icon: ShoppingBag },
	{ to: "/akun", label: "Akun", icon: User, match: ["/akun", "/pesanan", "/notifikasi", "/riwayat"] },
];

export function BottomTabs() {
	const location = useLocation();
	return (
		<nav aria-label="Navigasi utama" className="print-hide fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
			<ul className="mx-auto grid h-16 max-w-[760px] grid-cols-5">
				{TABS.map((tab) => {
					const active = tab.end ? location.pathname === "/" : (tab.match ?? [tab.to]).some((prefix) => location.pathname.startsWith(prefix));
					return (
						<li key={tab.to}>
							<Link to={tab.to} aria-current={active ? "page" : undefined} className="relative flex h-16 flex-col items-center justify-center gap-1">
								<span className="relative">
									<Ico icon={tab.icon} active={active} className={active ? undefined : "text-muted-ink"} />
								</span>
								<span className={clsx("text-[10.5px] leading-3", active ? "font-semibold text-sage-dark" : "text-muted-ink")}>{tab.label}</span>
							</Link>
						</li>
					);
				})}
			</ul>
			<span aria-hidden className="mx-auto mb-1.5 block h-[5px] w-32 rounded-full bg-ink md:hidden" />
		</nav>
	);
}

/** Round sage chat button that opens the WhatsApp CS sheet (Figma 2.1). */
export function WhatsAppFab({ message, withTabs = true }: { message?: string; withTabs?: boolean }) {
	const { openWhatsApp } = useShopUi();
	return (
		<button
			type="button"
			onClick={() => openWhatsApp(message)}
			aria-label="Chat CS HOLLM lewat WhatsApp"
			className={clsx("print-hide fixed right-5 z-30 grid size-14 place-items-center rounded-full bg-sage text-white shadow-float transition-colors hover:bg-sage-dark lg:right-8 lg:bottom-8", withTabs ? "bottom-[calc(80px+env(safe-area-inset-bottom))]" : "bottom-6")}
		>
			<MessageCircle aria-hidden size={26} strokeWidth={1.6} />
		</button>
	);
}

/** Section heading for rails and blocks: Cormorant H3 with an uppercase "Lihat semua" link. */
export function SectionHeading({ title, subtitle, to, linkLabel = "Lihat semua", id }: { title: string; subtitle?: string; to?: string; linkLabel?: string; id?: string }) {
	return (
		<div className="flex items-end justify-between gap-4">
			<div className="min-w-0">
				<h2 id={id} className="t-h3 text-ink lg:text-[30px] lg:leading-9">
					{title}
				</h2>
				{subtitle && <p className="t-body-sm mt-1 hidden text-muted-ink md:block lg:text-[14px]">{subtitle}</p>}
			</div>
			{to && (
				<Link to={to} className="t-label inline-flex min-h-11 shrink-0 items-center text-muted-ink hover:text-ink lg:hidden">
					{linkLabel}
				</Link>
			)}
		</div>
	);
}

export function Panel({ title, children, className, action }: { title?: ReactNode; children: ReactNode; className?: string; action?: ReactNode }) {
	return (
		<section className={clsx("rounded-card border border-line bg-white p-4 md:p-5", className)}>
			{(title || action) && (
				<div className="mb-3 flex items-center justify-between gap-3">
					{title && <h2 className="t-label text-muted-ink">{title}</h2>}
					{action}
				</div>
			)}
			{children}
		</section>
	);
}

export function SignInPrompt({ title = "Masuk dulu, ya", text = "Masuk untuk melihat pesanan, alamat dan wishlist kamu." }: { title?: string; text?: string }) {
	return (
		<div className="flex flex-col items-center px-6 py-16 text-center">
			<Wordmark size="lg" />
			<h2 className="t-h3 mt-8 text-ink">{title}</h2>
			<p className="t-body mt-2 max-w-xs text-muted-ink">{text}</p>
			<Link to="/masuk" className="t-button mt-6 inline-flex h-12 w-full max-w-xs items-center justify-center rounded-control bg-sage text-white hover:bg-sage-dark">
				Masuk
			</Link>
			<Link to="/daftar" className="mt-3 inline-flex min-h-11 items-center text-[14px] text-ink underline">
				Belum punya akun? Daftar
			</Link>
		</div>
	);
}

export { Button };
