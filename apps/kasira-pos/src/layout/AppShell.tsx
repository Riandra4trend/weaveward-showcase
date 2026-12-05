import { clsx } from "clsx";
import {
	BadgePercent,
	Boxes,
	CalendarClock,
	ChartColumnBig,
	ChevronDown,
	LayoutDashboard,
	Lock,
	type LucideIcon,
	MapPin,
	Menu as MenuIcon,
	ReceiptText,
	RotateCcw,
	Settings,
	Store,
	Truck,
	UserRound,
	Users,
	UtensilsCrossed,
} from "lucide-react";
import { useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router";
import { useCatalog, useOpenShift } from "../db/hooks";
import { type Permission, type Role, ROLE_LABEL } from "../db/schema";
import { useSession } from "../state/session";
import { MenuButton } from "../ui/menu";
import { Dialog } from "../ui/overlay";
import { Avatar } from "../ui/primitives";

export interface NavItem {
	to: string;
	label: string;
	icon: LucideIcon;
	permission: Permission;
	group: string;
}

export const NAV: NavItem[] = [
	{ to: "/", label: "Dashboard", icon: LayoutDashboard, permission: "dashboard.view", group: "Sell" },
	{ to: "/register", label: "Register", icon: Store, permission: "register.use", group: "Sell" },
	{ to: "/orders", label: "Orders", icon: ReceiptText, permission: "orders.view", group: "Sell" },
	{ to: "/shifts", label: "Shifts", icon: CalendarClock, permission: "shifts.manage", group: "Sell" },
	{ to: "/products", label: "Products", icon: UtensilsCrossed, permission: "products.edit", group: "Stock" },
	{ to: "/inventory", label: "Inventory", icon: Boxes, permission: "inventory.manage", group: "Stock" },
	{ to: "/purchasing", label: "Purchasing", icon: Truck, permission: "purchasing.manage", group: "Stock" },
	{ to: "/customers", label: "Customers", icon: Users, permission: "customers.view", group: "Grow" },
	{ to: "/promotions", label: "Promotions", icon: BadgePercent, permission: "promotions.manage", group: "Grow" },
	{ to: "/reports", label: "Reports", icon: ChartColumnBig, permission: "reports.view", group: "Admin" },
	{ to: "/settings", label: "Settings", icon: Settings, permission: "settings.manage", group: "Admin" },
];

const BOTTOM: string[] = ["/", "/register", "/orders", "/customers"];

function BrandMark({ className }: { className?: string }) {
	return (
		<svg viewBox="0 0 32 32" aria-hidden className={className}>
			<rect width="32" height="32" rx="9" fill="#059669" />
			<path d="M10 8.5v15M10 16.2l7.6-7.7M12.6 13.6l6.9 9.9" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
			<circle cx="22.6" cy="9.4" r="2.1" fill="#a7f3d0" />
		</svg>
	);
}

/** Full row in the phone drawer, icon rail tile on iPad (md), full row again in the laptop sidebar (xl). */
function SidebarLink({ item, onNavigate }: { item: NavItem; onNavigate?: () => void }) {
	const { can } = useSession();
	const allowed = can(item.permission);
	const Icon = item.icon;
	return (
		<NavLink
			to={item.to}
			end={item.to === "/"}
			onClick={onNavigate}
			title={item.label}
			className={({ isActive }) =>
				clsx(
					"group relative flex items-center rounded-lg font-medium transition-colors duration-150",
					"h-11 gap-3 px-3 text-[15px] md:h-14 md:flex-col md:justify-center md:gap-1 md:px-1 md:text-[11px] xl:h-10 xl:flex-row xl:justify-start xl:gap-3 xl:px-3 xl:text-sm",
					isActive ? "bg-white/10 text-white" : "text-slate-300 hover:bg-white/5 hover:text-white",
				)
			}
		>
			{({ isActive }) => (
				<>
					{isActive && <span aria-hidden className="absolute inset-y-2 -left-3 w-1 rounded-full bg-emerald-400 md:inset-y-3 md:-left-2 xl:inset-y-2 xl:-left-3" />}
					<Icon aria-hidden className={clsx("size-[18px] shrink-0 md:size-5 xl:size-[18px]", isActive ? "text-emerald-400" : "text-slate-400 group-hover:text-slate-200")} />
					<span className="md:w-full md:truncate md:text-center xl:w-auto xl:text-left">{item.label}</span>
					{!allowed && (
						<Lock aria-label="No access for this role" className="ml-auto size-3.5 text-slate-500 md:absolute md:top-1.5 md:right-1.5 md:ml-0 md:size-3 xl:static xl:ml-auto xl:size-3.5" />
					)}
				</>
			)}
		</NavLink>
	);
}

function Sidebar() {
	const { outletId } = useSession();
	const catalog = useCatalog();
	const outlet = catalog.outletMap.get(outletId);
	const groups = [...new Set(NAV.map((item) => item.group))];
	return (
		<aside aria-label="Main navigation" className="hidden w-[84px] shrink-0 flex-col bg-sidebar text-white md:flex xl:w-[248px]">
			<Link to="/" className="flex h-16 items-center justify-center gap-3 px-3 xl:justify-start xl:px-5" aria-label="Kasira POS home">
				<BrandMark className="size-9 shrink-0" />
				<span className="hidden leading-tight xl:block">
					<span className="block text-[17px] font-bold tracking-tight">Kasira</span>
					<span className="block text-xs text-slate-400">Lumbung Roti & Kopi</span>
				</span>
			</Link>
			<nav className="scrollbar-thin flex-1 overflow-y-auto px-2 pb-4 xl:px-4">
				{groups.map((group) => (
					<div key={group} className="mt-3 first:mt-1">
						<p className="mb-1 hidden px-3 text-[11px] font-semibold tracking-[0.08em] text-slate-400 uppercase xl:block">{group}</p>
						<div aria-hidden className="mx-3 mb-2 h-px bg-white/10 xl:hidden" />
						<ul className="flex flex-col gap-0.5">
							{NAV.filter((item) => item.group === group).map((item) => (
								<li key={item.to}>
									<SidebarLink item={item} />
								</li>
							))}
						</ul>
					</div>
				))}
			</nav>
			<div className="hidden border-t border-white/10 p-4 xl:block">
				<div className="rounded-lg bg-white/5 p-3">
					<p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
						<MapPin aria-hidden className="size-3.5" />
						{outlet?.shortName ?? "Outlet"}
					</p>
					<p className="mt-1 text-xs leading-relaxed text-slate-400">Demo tenant. Data is generated and stays in this browser.</p>
				</div>
			</div>
		</aside>
	);
}

function TopBar({ onMenu }: { onMenu: () => void }) {
	const session = useSession();
	const catalog = useCatalog();
	const navigate = useNavigate();
	const shift = useOpenShift(session.outletId);
	const outlet = catalog.outletMap.get(session.outletId);
	const shiftStaff = shift ? catalog.staffMap.get(shift.staffId) : undefined;
	const roles: Role[] = ["owner", "manager", "cashier"];
	const roleBlurb: Record<Role, string> = {
		owner: "Everything, both outlets",
		manager: "Back office, approves PINs",
		cashier: "Register, orders and shifts only",
	};

	return (
		<header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b border-line bg-white/90 px-3 backdrop-blur-md md:h-16 md:gap-3 md:px-6">
			<button type="button" onClick={onMenu} aria-label="Open navigation" className="grid size-11 place-items-center rounded-lg text-ink-2 hover:bg-slate-100 md:hidden">
				<MenuIcon aria-hidden className="size-6" />
			</button>
			<Link to="/" className="flex items-center gap-2 md:hidden" aria-label="Kasira POS home">
				<BrandMark className="size-8" />
				<span className="text-[17px] font-bold tracking-tight">Kasira</span>
			</Link>
			<div className="hidden min-w-0 items-center gap-2 text-sm text-ink-3 md:flex">
				<span className="truncate font-semibold text-ink">Lumbung Roti & Kopi</span>
				<span aria-hidden className="text-line-strong">/</span>
				<span className="truncate">{outlet?.city}</span>
			</div>
			<div className="ml-auto flex items-center gap-1.5 md:gap-2">
				<Link
					to="/shifts"
					className={clsx(
						"hidden h-10 items-center gap-2 rounded-full px-3 text-sm font-semibold transition-colors lg:inline-flex",
						shift ? "bg-brand-soft text-brand-deep hover:bg-brand-tint" : "bg-warn-soft text-[#92400e] hover:bg-amber-100",
					)}
				>
					<span aria-hidden className={clsx("size-2 rounded-full", shift ? "bg-brand" : "bg-amber-500")} />
					{shift ? `Shift open, ${shiftStaff?.name.split(" ")[0] ?? ""}` : "No open shift"}
				</Link>
				<MenuButton
					label={`Outlet: ${outlet?.shortName ?? ""}. Switch outlet`}
					buttonClassName="flex h-10 items-center gap-1.5 rounded-lg border border-line-strong bg-white px-2.5 text-sm font-semibold text-ink-2 shadow-xs hover:bg-slate-50 md:h-10 md:px-3"
					button={
						<>
							<MapPin aria-hidden className="size-4 text-brand" />
							<span className="max-w-24 truncate md:max-w-none">{outlet?.shortName}</span>
							<ChevronDown aria-hidden className="size-4 text-ink-4" />
						</>
					}
					items={catalog.outlets.map((candidate) => ({
						key: candidate.id,
						label: candidate.name,
						description: candidate.address.split(",").slice(0, 2).join(","),
						checked: candidate.id === session.outletId,
						onSelect: () => session.setOutlet(candidate.id),
					}))}
				/>
				<MenuButton
					label={`Signed in as ${session.staff?.name ?? ""}, ${ROLE_LABEL[session.role]}. Open user menu`}
					buttonClassName="flex h-11 items-center gap-2 rounded-full p-0.5 pr-0.5 hover:bg-slate-100 md:pr-2.5"
					button={
						<>
							<Avatar name={session.staff?.name ?? "Kasira"} className="size-9 text-sm" />
							<span className="hidden text-left leading-tight lg:block">
								<span className="block text-sm font-semibold text-ink">{session.staff?.name.split(" ")[0]}</span>
								<span className="block text-xs text-ink-3">{ROLE_LABEL[session.role]}</span>
							</span>
							<ChevronDown aria-hidden className="hidden size-4 text-ink-4 lg:block" />
						</>
					}
					header={
						<div className="mb-1 border-b border-line px-3 pt-2 pb-3">
							<p className="text-sm font-semibold text-ink">{session.staff?.name}</p>
							<p className="text-[13px] text-ink-3">{session.staff?.email}</p>
						</div>
					}
					items={[
						...roles.map((role, index) => ({
							key: role,
							heading: index === 0 ? "Demo: view as" : undefined,
							label: ROLE_LABEL[role],
							description: roleBlurb[role],
							icon: <UserRound aria-hidden className="size-4" />,
							checked: session.role === role,
							onSelect: () => session.setRole(role),
						})),
						{
							key: "reset",
							separator: true,
							label: "Reset demo data",
							description: session.can("settings.manage") ? "Settings, Data" : "Owner only",
							icon: <RotateCcw aria-hidden className="size-4" />,
							disabled: !session.can("settings.manage"),
							onSelect: () => navigate("/settings/data"),
						},
					]}
				/>
			</div>
		</header>
	);
}

function BottomNav({ onMore }: { onMore: () => void }) {
	const items = NAV.filter((item) => BOTTOM.includes(item.to));
	return (
		<nav aria-label="Quick navigation" className="z-30 shrink-0 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
			<ul className="grid grid-cols-5">
				{items.map((item) => {
					const Icon = item.icon;
					return (
						<li key={item.to}>
							<NavLink
								to={item.to}
								end={item.to === "/"}
								className={({ isActive }) =>
									clsx("flex h-16 flex-col items-center justify-center gap-1 text-xs font-semibold transition-colors", isActive ? "text-brand-strong" : "text-ink-3 hover:text-ink")
								}
							>
								{({ isActive }) => (
									<>
										<span className={clsx("grid h-7 w-12 place-items-center rounded-full transition-colors", isActive && "bg-brand-soft")}>
											<Icon aria-hidden className="size-5" />
										</span>
										{item.label}
									</>
								)}
							</NavLink>
						</li>
					);
				})}
				<li>
					<button type="button" onClick={onMore} className="flex h-16 w-full flex-col items-center justify-center gap-1 text-xs font-semibold text-ink-3 hover:text-ink">
						<span className="grid h-7 w-12 place-items-center rounded-full">
							<MenuIcon aria-hidden className="size-5" />
						</span>
						More
					</button>
				</li>
			</ul>
		</nav>
	);
}

function MobileDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
	const groups = [...new Set(NAV.map((item) => item.group))];
	return (
		<Dialog open={open} onClose={onClose} title="Kasira" variant="left" bodyClassName="bg-sidebar px-4 py-4">
			<nav aria-label="All sections" className="-mx-1">
				{groups.map((group) => (
					<div key={group} className="mt-4 first:mt-0">
						<p className="mb-1 px-3 text-[11px] font-semibold tracking-[0.08em] text-slate-400 uppercase">{group}</p>
						<ul className="flex flex-col gap-0.5 pl-3">
							{NAV.filter((item) => item.group === group).map((item) => (
								<li key={item.to}>
									<SidebarLink item={item} onNavigate={onClose} />
								</li>
							))}
						</ul>
					</div>
				))}
				<p className="mt-6 rounded-lg bg-white/5 p-3 text-xs leading-relaxed text-slate-300">Demo tenant. Every order, customer and price is fictional and stays in this browser.</p>
			</nav>
		</Dialog>
	);
}

export function AppShell() {
	const [drawer, setDrawer] = useState(false);
	const location = useLocation();
	const fullBleed = location.pathname === "/register";
	return (
		<div className="flex h-dvh overflow-hidden">
			<a href="#main" className="sr-only z-[70] rounded-lg bg-ink px-4 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
				Skip to content
			</a>
			<Sidebar />
			<div className="flex min-w-0 flex-1 flex-col">
				<TopBar onMenu={() => setDrawer(true)} />
				<main id="main" tabIndex={-1} className={clsx("relative min-h-0 flex-1 outline-none", fullBleed ? "overflow-hidden" : "scrollbar-thin overflow-y-auto")}>
					<Outlet />
				</main>
				<BottomNav onMore={() => setDrawer(true)} />
			</div>
			<MobileDrawer open={drawer} onClose={() => setDrawer(false)} />
		</div>
	);
}

/** Standard page frame for back-office screens. */
export function Page({ children, className }: { children: React.ReactNode; className?: string }) {
	return <div className={clsx("mx-auto w-full max-w-[1440px] px-4 py-5 md:px-6 md:py-6 xl:px-8 xl:py-8", className)}>{children}</div>;
}
