import clsx from "clsx";
import { Bell, Check, ChevronDown, LogOut, Menu, RotateCcw, Search, ShieldAlert, Truck, Receipt, X, AlarmClock } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router";
import { ROLE_LABEL, USERS } from "../db/catalog";
import { fmtWeekday, TODAY } from "../lib/dates";
import { rp, rpShort } from "../lib/format";
import { useAttention } from "../state/attention";
import { useSession } from "../state/session";
import { useStore } from "../state/store";
import { useFocusTrap } from "../ui/Dialog";
import { Avatar, Popover } from "../ui/kit";
import { useToast } from "../ui/Toast";
import { CommandPalette } from "./CommandPalette";
import { Logo, LogoMark } from "./Logo";
import { BOTTOM_NAV, NAV_GROUPS, type NavItem } from "./nav";

const BADGE = { hold: "bg-hold-400 text-ink-950", info: "bg-primary-500 text-white", bad: "bg-bad-600 text-white" };

function NavRow({ item, compact, onNavigate }: { item: NavItem; compact: "rail" | "full" | "drawer"; onNavigate?: () => void }) {
	const attention = useAttention();
	const badge = item.badge?.(attention) ?? null;
	const Icon = item.icon;
	return (
		<NavLink
			to={item.to}
			end={item.to === "/"}
			onClick={onNavigate}
			title={compact === "rail" ? item.label : undefined}
			className={({ isActive }) =>
				clsx(
					"group relative flex items-center rounded-lg font-medium transition-colors duration-150",
					compact === "rail" ? "mx-auto size-11 justify-center" : "h-11 gap-3 px-3 xl:h-9",
					compact === "drawer" ? (isActive ? "bg-primary-50 text-primary-900" : "text-ink-700 hover:bg-ink-100") : isActive ? "bg-white/12 text-white" : "text-primary-100 hover:bg-white/8 hover:text-white",
				)
			}
		>
			{({ isActive }) => (
				<>
					{isActive && compact !== "drawer" && <span className="absolute -left-3 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r bg-[#5EEAD4]" aria-hidden />}
					<Icon className="size-[18px] shrink-0" aria-hidden />
					{compact === "rail" ? <span className="sr-only">{item.label}</span> : <span className="flex-1 truncate">{item.label}</span>}
					{badge &&
						(compact === "rail" ? (
							<span className={clsx("num absolute right-0.5 top-0.5 grid min-w-4 place-items-center rounded-full px-1 text-[10px] font-semibold leading-4", BADGE[badge.tone])}>
								{badge.count}
								<span className="sr-only"> waiting</span>
							</span>
						) : (
							<span className={clsx("num rounded-full px-1.5 text-xs font-semibold leading-5", BADGE[badge.tone])}>
								{badge.count}
								<span className="sr-only"> waiting</span>
							</span>
						))}
				</>
			)}
		</NavLink>
	);
}

function Sidebar() {
	return (
		<aside className="no-print fixed inset-y-0 left-0 z-30 hidden w-[72px] flex-col bg-nav md:flex xl:w-[248px]" aria-label="Main">
			<div className="flex h-16 items-center px-4 xl:px-5">
				<Link to="/" className="rounded-md" aria-label="Niaga dashboard">
					<span className="hidden xl:block">
						<Logo />
					</span>
					<LogoMark className="size-9 xl:hidden" />
				</Link>
			</div>
			<nav className="scroll-thin flex-1 overflow-y-auto px-3 pb-4" aria-label="Sections">
				{NAV_GROUPS.map((group) => (
					<div key={group.label} className="mt-4 first:mt-1">
						<p className="mb-1 hidden px-3 text-[11px] font-semibold uppercase tracking-wider text-primary-300 xl:block">{group.label}</p>
						<div className="hidden flex-col gap-0.5 xl:flex">
							{group.items.map((item) => (
								<NavRow key={item.to} item={item} compact="full" />
							))}
						</div>
						<div className="flex flex-col gap-1 xl:hidden">
							{group.items.map((item) => (
								<NavRow key={item.to} item={item} compact="rail" />
							))}
						</div>
					</div>
				))}
			</nav>
			<div className="hidden border-t border-white/10 p-4 text-xs text-primary-200 xl:block">
				<p className="font-medium text-white">PT Sinar Niaga Distribusi</p>
				<p className="mt-0.5">Cikarang DC · Sidoarjo DC</p>
			</div>
		</aside>
	);
}

function Drawer({ open, onClose }: { open: boolean; onClose: () => void }) {
	const panel = useRef<HTMLDivElement>(null);
	useFocusTrap(open, panel, onClose);
	if (!open) return null;
	return (
		<div className="fixed inset-0 z-50 md:hidden">
			<div className="absolute inset-0 animate-fade-in bg-ink-950/45" onClick={onClose} aria-hidden />
			<div ref={panel} role="dialog" aria-modal="true" aria-label="Menu" tabIndex={-1} className="outline-none absolute inset-y-0 left-0 flex w-[86%] max-w-xs animate-sheet-left flex-col bg-white shadow-overlay">
				<div className="flex h-16 items-center justify-between border-b border-ink-100 px-4">
					<Logo inverted={false} />
					<button type="button" onClick={onClose} className="grid size-11 place-items-center rounded-md text-ink-600 hover:bg-ink-100" aria-label="Close menu">
						<X className="size-5" aria-hidden />
					</button>
				</div>
				<nav className="scroll-thin flex-1 overflow-y-auto px-3 pb-6" aria-label="Sections">
					{NAV_GROUPS.map((group) => (
						<div key={group.label} className="mt-4">
							<p className="mb-1 px-3 text-xs font-semibold uppercase tracking-wider text-ink-600">{group.label}</p>
							{group.items.map((item) => (
								<NavRow key={item.to} item={item} compact="drawer" onNavigate={onClose} />
							))}
						</div>
					))}
				</nav>
			</div>
		</div>
	);
}

function Notifications() {
	const [open, setOpen] = useState(false);
	const attention = useAttention();
	const { role } = useSession();
	const store = useStore();
	const close = useCallback(() => setOpen(false), []);
	const showFinance = role === "finance" || role === "director";
	const showOps = role === "admin" || role === "director";
	const count = attention.approvals.length + (showFinance ? attention.toInvoice.length : 0) + (showOps ? attention.toDispatch.length : 0);
	return (
		<div className="relative">
			<button
				type="button"
				onClick={() => setOpen((v) => !v)}
				aria-expanded={open}
				aria-label={`Notifications, ${count} waiting`}
				className="relative grid size-11 place-items-center rounded-lg text-ink-700 transition-colors hover:bg-ink-100 active:bg-ink-200 md:size-10"
			>
				<Bell className="size-5" aria-hidden />
				{count > 0 && <span className="num absolute right-1.5 top-1.5 grid min-w-[18px] place-items-center rounded-full bg-hold-700 px-1 text-[10px] font-semibold leading-[18px] text-white ring-2 ring-white">{count}</span>}
			</button>
			<Popover open={open} onClose={close} label="Notifications" className="fixed inset-x-3 top-16 w-auto md:absolute md:inset-x-auto md:top-full md:w-[400px]">
				<div className="flex items-center justify-between border-b border-ink-100 px-4 py-3">
					<p className="font-semibold">Needs attention</p>
					<span className="text-sm text-ink-600">{fmtWeekday(TODAY)}</span>
				</div>
				<div className="scroll-thin max-h-[60vh] overflow-y-auto p-2">
					{attention.approvals.length > 0 && <p className="px-2 pb-1 pt-2 text-xs font-semibold uppercase tracking-wide text-ink-600">Approvals</p>}
					{attention.approvals.map((order) => {
						const approval = order.approvals.find((a) => a.status === "pending");
						const credit = approval?.kind === "credit";
						return (
							<Link key={order.id} to={`/orders/${order.id}`} onClick={close} className="flex gap-3 rounded-lg p-2 hover:bg-ink-50">
								<span className={clsx("mt-0.5 grid size-9 shrink-0 place-items-center rounded-lg", credit ? "bg-hold-50 text-hold-700" : "bg-primary-50 text-primary-700")}>
									{credit ? <ShieldAlert className="size-4" aria-hidden /> : <AlarmClock className="size-4" aria-hidden />}
								</span>
								<span className="min-w-0 flex-1">
									<span className="block font-medium text-ink-900">
										{credit ? "Credit hold" : "Discount approval"} · {order.number}
									</span>
									<span className="block truncate text-sm text-ink-600">{store.customerById.get(order.customerId)?.name}</span>
									<span className="block text-sm text-ink-700">{approval?.reason}</span>
								</span>
								<span className="num shrink-0 text-sm font-medium text-ink-800">{rpShort(order.creditCheck.orderTotal)}</span>
							</Link>
						);
					})}
					{showOps && attention.toDispatch.length > 0 && (
						<Link to="/deliveries?status=open" onClick={close} className="mt-1 flex items-center gap-3 rounded-lg p-2 hover:bg-ink-50">
							<span className="grid size-9 place-items-center rounded-lg bg-primary-50 text-primary-700">
								<Truck className="size-4" aria-hidden />
							</span>
							<span className="flex-1">
								<span className="block font-medium">{attention.toDispatch.length} deliveries to pick or dispatch</span>
								<span className="block text-sm text-ink-600">Cikarang and Sidoarjo DCs</span>
							</span>
						</Link>
					)}
					{showFinance && attention.toInvoice.length > 0 && (
						<Link to="/invoices" onClick={close} className="flex items-center gap-3 rounded-lg p-2 hover:bg-ink-50">
							<span className="grid size-9 place-items-center rounded-lg bg-ok-50 text-ok-700">
								<Receipt className="size-4" aria-hidden />
							</span>
							<span className="flex-1">
								<span className="block font-medium">{attention.toInvoice.length} orders delivered, not yet invoiced</span>
								<span className="block text-sm text-ink-600">Post invoices from proof of delivery</span>
							</span>
						</Link>
					)}
					{attention.overdue.length > 0 && (
						<Link to="/invoices?status=overdue" onClick={close} className="flex items-center gap-3 rounded-lg p-2 hover:bg-ink-50">
							<span className="grid size-9 place-items-center rounded-lg bg-bad-50 text-bad-700">
								<Receipt className="size-4" aria-hidden />
							</span>
							<span className="flex-1">
								<span className="block font-medium">{attention.overdue.length} overdue invoices</span>
								<span className="block text-sm text-ink-600">{rp(attention.overdueAmount)} past due</span>
							</span>
						</Link>
					)}
					{count === 0 && attention.overdue.length === 0 && (
						<div className="flex flex-col items-center px-4 py-8 text-center">
							<span className="grid size-10 place-items-center rounded-full bg-ok-50 text-ok-700">
								<Check className="size-5" aria-hidden />
							</span>
							<p className="mt-3 font-medium">All clear</p>
							<p className="text-sm text-ink-600">Nothing is waiting for you right now.</p>
						</div>
					)}
				</div>
			</Popover>
		</div>
	);
}

function UserMenu() {
	const [open, setOpen] = useState(false);
	const { user, role, setRole } = useSession();
	const toast = useToast();
	const close = useCallback(() => setOpen(false), []);
	return (
		<div className="relative">
			<button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="flex h-11 items-center gap-2 rounded-lg pl-1 pr-1 transition-colors hover:bg-ink-100 md:h-10 md:pr-2">
				<Avatar name={user.name} tone={role === "finance" ? "ok" : role === "sales" ? "hold" : "primary"} />
				<span className="hidden text-left leading-tight lg:block">
					<span className="block text-sm font-medium text-ink-900">{user.name}</span>
					<span className="block text-xs text-ink-600">{ROLE_LABEL[role]}</span>
				</span>
				<ChevronDown className="hidden size-4 text-ink-500 md:block" aria-hidden />
				<span className="sr-only">Account and role</span>
			</button>
			<Popover open={open} onClose={close} label="Account" className="fixed inset-x-3 top-16 w-auto md:absolute md:inset-x-auto md:top-full md:w-80">
				<div className="border-b border-ink-100 px-4 py-3">
					<p className="font-semibold">{user.name}</p>
					<p className="text-sm text-ink-600">{user.title}</p>
				</div>
				<div className="p-2">
					<p className="px-2 pb-1 pt-1 text-xs font-semibold uppercase tracking-wide text-ink-600">Switch demo role</p>
					{USERS.map((candidate) => (
						<button
							key={candidate.role}
							type="button"
							onClick={() => {
								setRole(candidate.role);
								close();
								toast.info(`Signed in as ${candidate.name}`, candidate.role === "sales" ? "You now see only your own customers and orders." : candidate.title);
							}}
							className={clsx("flex w-full items-center gap-3 rounded-lg p-2 text-left hover:bg-ink-50", candidate.role === role && "bg-primary-50")}
							aria-current={candidate.role === role}
						>
							<Avatar name={candidate.name} tone={candidate.role === "finance" ? "ok" : candidate.role === "sales" ? "hold" : "primary"} />
							<span className="min-w-0 flex-1">
								<span className="block font-medium text-ink-900">{candidate.name}</span>
								<span className="block truncate text-sm text-ink-600">{candidate.title}</span>
							</span>
							{candidate.role === role && <Check className="size-4 text-primary-700" aria-hidden />}
						</button>
					))}
				</div>
				<div className="border-t border-ink-100 p-2">
					<Link to="/settings/data" onClick={close} className="flex h-11 items-center gap-3 rounded-lg px-2 text-ink-700 hover:bg-ink-50 md:h-9">
						<RotateCcw className="size-4" aria-hidden />
						Reset demo data
					</Link>
					<p className="flex items-start gap-3 px-2 py-2 text-sm text-ink-600">
						<LogOut className="mt-0.5 size-4 shrink-0" aria-hidden />
						Demo session: everything stays in this browser and nothing is sent anywhere.
					</p>
				</div>
			</Popover>
		</div>
	);
}

const DETAIL_ROUTE = /^\/(quotations|orders|deliveries|invoices|payments|returns|customers)\/[^/]+/;

export function AppShell() {
	const [drawer, setDrawer] = useState(false);
	const [palette, setPalette] = useState(false);
	const location = useLocation();
	const attention = useAttention();
	const detail = DETAIL_ROUTE.test(location.pathname);
	const main = useRef<HTMLElement>(null);

	useEffect(() => {
		const onKey = (event: KeyboardEvent) => {
			if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
				event.preventDefault();
				setPalette(true);
			}
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, []);

	useEffect(() => {
		window.scrollTo(0, 0);
	}, [location.pathname]);

	return (
		<div className="min-h-dvh">
			<a href="#main" onClick={(event) => { event.preventDefault(); main.current?.focus(); }} className="sr-only z-[70] rounded-md bg-white px-4 py-2 font-medium text-primary-800 shadow-pop focus:not-sr-only focus:fixed focus:left-3 focus:top-3">
				Skip to content
			</a>
			<Sidebar />
			<div className="md:pl-[72px] xl:pl-[248px]">
				<header className="no-print sticky top-0 z-20 flex h-16 items-center gap-2 border-b border-ink-200/80 bg-white/90 px-3 backdrop-blur md:gap-3 md:px-6">
					<button type="button" onClick={() => setDrawer(true)} className="grid size-11 place-items-center rounded-lg text-ink-700 hover:bg-ink-100 md:hidden" aria-label="Open menu">
						<Menu className="size-5" aria-hidden />
					</button>
					<Link to="/" className="md:hidden" aria-label="Niaga dashboard">
						<LogoMark className="size-8" />
					</Link>
					<button
						type="button"
						onClick={() => setPalette(true)}
						className="ml-auto flex h-11 items-center gap-2 rounded-lg px-3 text-ink-600 ring-1 ring-inset ring-transparent transition-[background-color,box-shadow] hover:bg-ink-100 md:ml-0 md:h-10 md:w-full md:max-w-md md:bg-ink-50 md:ring-ink-200 md:hover:bg-white"
						aria-label="Search orders, invoices, customers and products"
					>
						<Search className="size-5 md:size-4" aria-hidden />
						<span className="hidden flex-1 text-left md:block">Search documents, customers, SKUs</span>
						<kbd className="hidden rounded border border-ink-200 bg-white px-1.5 font-sans text-xs text-ink-600 lg:block">Ctrl K</kbd>
					</button>
					<div className="flex items-center gap-1 md:ml-auto">
						<span className="mr-2 hidden items-center gap-2 rounded-full bg-ok-50 px-3 py-1 text-xs font-medium text-ok-800 ring-1 ring-ok-100 xl:flex">
							<span className="size-1.5 rounded-full bg-ok-600" aria-hidden />
							Demo tenant · {fmtWeekday(TODAY)}
						</span>
						<Notifications />
						<UserMenu />
					</div>
				</header>
				<main id="main" ref={main} tabIndex={-1} className={clsx("mx-auto w-full max-w-[1680px] px-4 pb-28 pt-5 outline-none md:px-6 md:pb-12 md:pt-6 xl:px-8", detail && "pb-32")}>
					<Outlet />
				</main>
			</div>
			{!detail && (
				<nav className="no-print safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-ink-200 bg-white/95 backdrop-blur md:hidden" aria-label="Quick">
					<div className="grid grid-cols-5">
						{BOTTOM_NAV.map((item) => {
							const Icon = item.icon;
							const badge = item.badge?.(attention);
							return (
								<NavLink
									key={item.to}
									to={item.to}
									end={item.to === "/"}
									className={({ isActive }) => clsx("relative flex h-16 flex-col items-center justify-center gap-1 text-xs font-medium", isActive ? "text-primary-800" : "text-ink-600")}
								>
									{({ isActive }) => (
										<>
											{isActive && <span className="absolute top-0 h-0.5 w-10 rounded-b bg-primary-700" aria-hidden />}
											<Icon className="size-5" aria-hidden />
											{item.label}
											{badge && <span className="num absolute right-[calc(50%-20px)] top-2 grid min-w-4 place-items-center rounded-full bg-hold-700 px-1 text-[10px] font-semibold leading-4 text-white">{badge.count}</span>}
										</>
									)}
								</NavLink>
							);
						})}
						<button type="button" onClick={() => setDrawer(true)} className="flex h-16 flex-col items-center justify-center gap-1 text-xs font-medium text-ink-600">
							<Menu className="size-5" aria-hidden />
							More
						</button>
					</div>
				</nav>
			)}
			<Drawer open={drawer} onClose={() => setDrawer(false)} />
			<CommandPalette open={palette} onClose={() => setPalette(false)} />
		</div>
	);
}
