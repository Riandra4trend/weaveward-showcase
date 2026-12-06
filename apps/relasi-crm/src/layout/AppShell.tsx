import clsx from "clsx";
import {
	Bell,
	Building,
	CalendarDays,
	ChevronsUpDown,
	CircleCheck,
	Handshake,
	ListChecks,
	Magnet,
	Menu as MenuIcon,
	Moon,
	PhoneCall,
	Plus,
	RotateCcw,
	Search,
	Settings,
	Sparkles,
	Sun,
	UserRound,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router";
import { CreateProvider, useCreate } from "../components/create/CreateProvider";
import { markNotificationsRead } from "../db/actions";
import { ROLE_LABELS, ROLE_USERS, TENANT } from "../db/catalog";
import { useActivities, useDeals, useLeads, useNotifications, useStageMap, useUsers } from "../db/hooks";
import type { AppNotification, Role } from "../db/types";
import { endOfDay, quarterLabel } from "../lib/dates";
import { formatAgo, formatPercent, formatRupiahCompact } from "../lib/format";
import { quarterForecast } from "../lib/metrics";
import { useSession } from "../state/session";
import { useToast } from "../state/toast";
import { IconButton } from "../ui/Button";
import { Drawer } from "../ui/Dialog";
import { Avatar, Badge, Progress, UserAvatar } from "../ui/display";
import { Menu, Popover } from "../ui/Menu";
import { PaletteProvider, usePalette } from "./CommandPalette";
import { LogoMark, Wordmark } from "./Logo";
import { MOBILE_TABS, NAV_GROUPS, SETTINGS_ITEM, type NavItem } from "./nav";

export function AppShell() {
	return (
		<CreateProvider>
			<PaletteProvider>
				<Shell />
			</PaletteProvider>
		</CreateProvider>
	);
}

type Badges = Record<NonNullable<NavItem["badge"]>, number>;

function useBadges(): Badges {
	const leads = useLeads();
	const activities = useActivities();
	return useMemo(() => {
		const end = endOfDay(Date.now());
		return {
			leads: leads?.filter((l) => l.status === "New").length ?? 0,
			today: activities?.filter((a) => !a.done && a.at <= end).length ?? 0,
		};
	}, [leads, activities]);
}

function Shell() {
	const badges = useBadges();
	const [drawer, setDrawer] = useState(false);
	const location = useLocation();
	useEffect(() => {
		setDrawer(false);
		window.scrollTo(0, 0);
	}, [location.pathname]);

	return (
		<div className="min-h-dvh bg-canvas">
			<a
				href="#main"
				onClick={(event) => {
					event.preventDefault();
					document.getElementById("main")?.focus();
				}}
				className="fixed left-3 top-3 z-[80] -translate-y-20 rounded-md bg-brand-600 px-4 py-2.5 text-sm font-medium text-white shadow-pop transition-transform focus:translate-y-0"
			>
				Skip to content
			</a>
			<Sidebar badges={badges} />
			<div className="md:pl-[72px] xl:pl-[248px]">
				<TopBar onMenu={() => setDrawer(true)} />
				<main id="main" tabIndex={-1} className="min-w-0 px-4 pb-28 pt-5 outline-none md:px-6 md:pb-10 md:pt-6 xl:px-8">
					<Outlet />
				</main>
			</div>
			<MobileTabBar badges={badges} onMore={() => setDrawer(true)} moreOpen={drawer} />
			<Drawer open={drawer} onClose={() => setDrawer(false)} side="left" title={<span className="flex items-center gap-2.5"><LogoMark className="size-7" /> Relasi CRM</span>} ariaLabel="Navigation" width="w-[min(86vw,340px)]">
				<NavList variant="drawer" badges={badges} />
			</Drawer>
		</div>
	);
}

/* Sidebar: full on laptop, icon rail on iPad, hidden on phones */

function Sidebar({ badges }: { badges: Badges }) {
	return (
		<aside className="fixed inset-y-0 left-0 z-30 hidden w-[72px] flex-col border-r border-line bg-surface md:flex xl:w-[248px]">
			<div className="flex h-14 shrink-0 items-center gap-2.5 border-b border-line px-[18px] xl:px-4">
				<LogoMark className="size-9 xl:size-8" />
				<div className="hidden min-w-0 xl:block">
					<Wordmark className="block leading-tight" />
					<span className="block truncate text-2xs text-subtle">{TENANT.name}</span>
				</div>
			</div>
			<div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-3 py-4 scrollbar-thin">
				<NavList variant="sidebar" badges={badges} />
				<QuarterCard />
			</div>
		</aside>
	);
}

function NavList({ variant, badges }: { variant: "sidebar" | "drawer"; badges: Badges }) {
	const rail = variant === "sidebar";
	const renderItem = (item: NavItem) => {
		const Icon = item.icon;
		const count = item.badge ? badges[item.badge] : 0;
		return (
			<li key={item.to}>
				<NavLink
					to={item.to}
					end={item.to === "/"}
					aria-label={rail ? item.label : undefined}
					title={rail ? item.label : undefined}
					className={({ isActive }) =>
						clsx(
							"group relative flex items-center gap-3 rounded-lg text-sm font-medium transition-colors duration-150",
							rail ? "h-11 justify-center xl:h-9 xl:justify-start xl:px-2.5" : "h-12 px-3",
							isActive ? "bg-accent-soft text-accent" : "text-muted hover:bg-hover hover:text-fg active:bg-sunken",
						)
					}
				>
					{({ isActive }) => (
						<>
							{isActive && rail ? <span className="absolute -left-3 top-2 bottom-2 w-[3px] rounded-r-full bg-brand-600 dark:bg-brand-400" aria-hidden /> : null}
							<Icon className="size-[18px] shrink-0" aria-hidden />
							<span className={clsx("flex-1 truncate", rail && "hidden xl:block")}>{item.label}</span>
							{count > 0 ? (
								<span
									className={clsx(
										"grid min-w-5 place-items-center rounded-full px-1.5 text-2xs font-semibold tabular-nums",
										isActive ? "bg-brand-600 text-white dark:bg-brand-500" : "bg-sunken text-muted ring-1 ring-line",
										rail && "absolute left-[27px] top-1 min-w-4 px-1 text-[10px] leading-4 xl:static xl:min-w-5 xl:px-1.5 xl:text-2xs",
									)}
								>
									<span className="sr-only">, </span>
									{count}
									<span className="sr-only">{item.badge === "today" ? " due" : " new"}</span>
								</span>
							) : null}
						</>
					)}
				</NavLink>
			</li>
		);
	};
	return (
		<nav aria-label="Main" className="flex flex-col gap-5">
			{NAV_GROUPS.map((group) => (
				<div key={group.label}>
					<p className={clsx("mb-1.5 px-2.5 text-2xs font-semibold uppercase tracking-wider text-subtle", rail && "sr-only xl:not-sr-only")}>{group.label}</p>
					<ul className="flex flex-col gap-0.5">{group.items.map(renderItem)}</ul>
				</div>
			))}
			<ul className={clsx("flex flex-col gap-0.5 border-t border-line pt-4")}>{renderItem(SETTINGS_ITEM)}</ul>
			{variant === "drawer" ? <DrawerExtras /> : null}
		</nav>
	);
}

/** Quarter progress in the laptop sidebar: the number a sales manager checks first. */
function QuarterCard() {
	const deals = useDeals();
	const users = useUsers();
	const stages = useStageMap();
	const { isRep, user } = useSession();
	if (!deals || !users || !stages) return null;
	const target = isRep ? (user?.quota ?? 0) : users.filter((u) => u.role === "rep").reduce((s, u) => s + u.quota, 0);
	const forecast = quarterForecast(deals, stages, target);
	const share = target ? forecast.weighted / target : 0;
	return (
		<NavLink to="/reports" className="mt-auto hidden rounded-xl border border-line bg-sunken/60 p-3.5 transition-colors hover:border-line-strong hover:bg-hover xl:block">
			<div className="flex items-center justify-between text-xs">
				<span className="font-medium text-muted">{quarterLabel(Date.now())} forecast</span>
				<span className="font-semibold tabular-nums text-fg">{formatPercent(share)}</span>
			</div>
			<p className="mt-1.5 text-sm font-semibold tabular-nums text-fg">
				{formatRupiahCompact(forecast.weighted)} <span className="font-normal text-subtle">of {formatRupiahCompact(target)}</span>
			</p>
			<Progress value={share} label="Weighted forecast against target" className="mt-2.5" />
			<p className="mt-2 text-2xs text-subtle">Won {formatRupiahCompact(forecast.won)} so far</p>
		</NavLink>
	);
}

function DrawerExtras() {
	const { role, setRole, theme, toggleTheme } = useSession();
	const toast = useToast();
	return (
		<div className="border-t border-line pt-4">
			<p className="mb-2 px-1 text-2xs font-semibold uppercase tracking-wider text-subtle">View the demo as</p>
			<div className="grid grid-cols-3 gap-1.5" role="radiogroup" aria-label="Demo role">
				{(["manager", "admin", "rep"] as Role[]).map((r) => (
					<button
						key={r}
						type="button"
						role="radio"
						aria-checked={role === r}
						onClick={() => {
							setRole(r);
							toast({ title: `Viewing as ${ROLE_LABELS[r].toLowerCase()}`, tone: "info" });
						}}
						className="h-11 rounded-lg border border-line text-sm font-medium text-muted transition-colors aria-checked:border-brand-600 aria-checked:bg-accent-soft aria-checked:text-accent"
					>
						{r === "manager" ? "Manager" : r === "admin" ? "Admin" : "Rep"}
					</button>
				))}
			</div>
			<button type="button" onClick={toggleTheme} className="mt-3 flex h-12 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium text-muted hover:bg-hover hover:text-fg">
				{theme === "dark" ? <Sun className="size-[18px]" aria-hidden /> : <Moon className="size-[18px]" aria-hidden />}
				{theme === "dark" ? "Light theme" : "Dark theme"}
			</button>
		</div>
	);
}

/* Top bar */

function TopBar({ onMenu }: { onMenu: () => void }) {
	const palette = usePalette();
	const create = useCreate();
	const { role } = useSession();
	return (
		<header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b border-line bg-surface/85 px-3 backdrop-blur-md md:gap-3 md:px-6 xl:px-8">
			<div className="flex items-center gap-2 md:hidden">
				<IconButton label="Open navigation" onClick={onMenu}>
					<MenuIcon aria-hidden />
				</IconButton>
				<LogoMark className="size-7" />
				<Wordmark />
			</div>
			<button
				type="button"
				onClick={palette.open}
				className="hidden h-9 w-full max-w-md items-center gap-2.5 rounded-lg border border-line bg-sunken/70 px-3 text-left text-sm text-subtle transition-colors hover:border-line-strong hover:bg-surface md:flex pointer-coarse:h-11"
			>
				<Search className="size-4 shrink-0" aria-hidden />
				<span className="flex-1 truncate">Search or jump to…</span>
				<kbd className="hidden rounded border border-line bg-surface px-1.5 py-0.5 font-sans text-2xs font-medium text-muted lg:inline">Ctrl K</kbd>
			</button>
			{role !== "manager" ? (
				<Badge tone={role === "rep" ? "warning" : "brand"} className="max-lg:hidden">
					{role === "rep" ? "Rep view: own records only" : "Admin view"}
				</Badge>
			) : null}
			<div className="ml-auto flex items-center gap-1 md:gap-1.5">
				<IconButton label="Search" onClick={palette.open} className="md:hidden">
					<Search aria-hidden />
				</IconButton>
				<Menu
					align="end"
					width="w-56"
					trigger={(props) => (
						<button
							{...props}
							type="button"
							className="hidden h-9 items-center gap-1.5 rounded-md bg-brand-600 px-3 text-sm font-medium text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.14)] transition-colors hover:bg-brand-700 active:translate-y-px md:inline-flex pointer-coarse:h-11"
						>
							<Plus className="size-4" aria-hidden /> New
						</button>
					)}
					sections={[
						{
							items: [
								{ label: "Deal", icon: <Handshake />, onSelect: () => create("deal") },
								{ label: "Lead", icon: <Magnet />, onSelect: () => create("lead") },
								{ label: "Contact", icon: <UserRound />, onSelect: () => create("contact") },
								{ label: "Company", icon: <Building />, onSelect: () => create("company") },
							],
						},
						{
							items: [
								{ label: "Log activity", icon: <PhoneCall />, onSelect: () => create("activity") },
								{ label: "Task", icon: <ListChecks />, onSelect: () => create("activity", { activityType: "task" }) },
							],
						},
					]}
				/>
				<ThemeButton />
				<Notifications />
				<UserMenu />
			</div>
		</header>
	);
}

function ThemeButton() {
	const { theme, toggleTheme } = useSession();
	return (
		<IconButton label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"} onClick={toggleTheme} className="max-md:hidden">
			{theme === "dark" ? <Sun aria-hidden /> : <Moon aria-hidden />}
		</IconButton>
	);
}

const NOTE_ICONS: Record<AppNotification["kind"], typeof Bell> = { deal: Handshake, lead: Magnet, task: CalendarDays, system: Sparkles };

function Notifications() {
	const [open, setOpen] = useState(false);
	const notifications = useNotifications();
	const navigate = useNavigate();
	const unread = notifications?.filter((n) => !n.read) ?? [];
	return (
		<Popover
			open={open}
			onOpenChange={setOpen}
			label="Notifications"
			trigger={(props) => (
				<IconButton {...props} label={unread.length ? `Notifications, ${unread.length} unread` : "Notifications"}>
					<Bell aria-hidden />
					{unread.length ? <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-rose-500 ring-2 ring-surface pointer-coarse:right-2.5 pointer-coarse:top-2.5" aria-hidden /> : null}
				</IconButton>
			)}
		>
			<div className="flex items-center justify-between border-b border-line px-4 py-3">
				<p className="text-sm font-semibold text-fg">Notifications</p>
				<button
					type="button"
					disabled={!unread.length}
					onClick={() => void markNotificationsRead(unread.map((n) => n.id))}
					className="inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-xs font-medium text-accent hover:bg-accent-soft disabled:text-subtle disabled:hover:bg-transparent"
				>
					<CircleCheck className="size-3.5" aria-hidden /> Mark all read
				</button>
			</div>
			<ul className="max-h-[min(420px,60dvh)] overflow-y-auto py-1 scrollbar-thin">
				{notifications?.length ? (
					notifications.slice(0, 12).map((n) => {
						const Icon = NOTE_ICONS[n.kind];
						return (
							<li key={n.id}>
								<button
									type="button"
									onClick={() => {
										setOpen(false);
										void markNotificationsRead([n.id]);
										navigate(n.href);
									}}
									className="flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-hover"
								>
									<span className="grid size-8 shrink-0 place-items-center rounded-full bg-sunken text-muted ring-1 ring-line">
										<Icon className="size-4" aria-hidden />
									</span>
									<span className="min-w-0 flex-1">
										<span className={clsx("block text-sm", n.read ? "text-muted" : "font-medium text-fg")}>{n.title}</span>
										<span className="mt-0.5 block truncate text-xs text-subtle">{n.body}</span>
										<span className="mt-1 block text-2xs text-subtle">{formatAgo(n.at)}</span>
									</span>
									{!n.read ? <span className="mt-1.5 size-2 shrink-0 rounded-full bg-brand-600 dark:bg-brand-400" aria-label="Unread" /> : null}
								</button>
							</li>
						);
					})
				) : (
					<li className="px-4 py-10 text-center text-sm text-muted">You are all caught up.</li>
				)}
			</ul>
		</Popover>
	);
}

function UserMenu() {
	const { user, role, setRole, theme, toggleTheme } = useSession();
	const users = useUsers();
	const navigate = useNavigate();
	const toast = useToast();
	const switchTo = (next: Role) => {
		setRole(next);
		const name = users?.find((u) => u.id === ROLE_USERS[next])?.name ?? "";
		toast({ title: `Signed in as ${name}`, description: next === "rep" ? "Rep view: only their own deals, leads and activities." : `${ROLE_LABELS[next]} view: every team is visible.`, tone: "info" });
	};
	return (
		<Menu
			align="end"
			width="w-72"
			trigger={(props) => (
				<button {...props} type="button" aria-label={`Account menu, ${user?.name ?? ""}, ${ROLE_LABELS[role]}`} className="flex items-center gap-2 rounded-lg p-1 transition-colors hover:bg-hover pointer-coarse:p-1.5 xl:pr-2">
					<UserAvatar user={user} size="sm" />
					<span className="hidden text-left xl:block">
						<span className="block text-xs font-semibold leading-tight text-fg">{user?.name.split(" ")[0]}</span>
						<span className="block text-2xs leading-tight text-subtle">{ROLE_LABELS[role]}</span>
					</span>
					<ChevronsUpDown className="hidden size-3.5 text-subtle xl:block" aria-hidden />
				</button>
			)}
			sections={[
				{
					label: "View the demo as",
					items: (["manager", "admin", "rep"] as Role[]).map((r) => {
						const person = users?.find((u) => u.id === ROLE_USERS[r]);
						return {
							label: (
								<span className="flex items-center gap-2.5">
									{person ? <Avatar name={person.name} tone={person.tone} size="xs" /> : null}
									<span className="min-w-0">
										<span className="block truncate">{person?.name}</span>
										<span className="block text-xs text-subtle">{ROLE_LABELS[r]}</span>
									</span>
								</span>
							),
							checked: role === r,
							onSelect: () => switchTo(r),
						};
					}),
				},
				{
					items: [
						{ label: theme === "dark" ? "Light theme" : "Dark theme", icon: theme === "dark" ? <Sun /> : <Moon />, onSelect: toggleTheme },
						{ label: "Settings", icon: <Settings />, onSelect: () => navigate("/settings") },
						{ label: "Reset demo data", icon: <RotateCcw />, onSelect: () => navigate("/settings?tab=data") },
					],
				},
			]}
		/>
	);
}

/* Phone bottom bar */

function MobileTabBar({ badges, onMore, moreOpen }: { badges: Badges; onMore: () => void; moreOpen: boolean }) {
	const create = useCreate();
	return (
		<nav aria-label="Primary" className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 backdrop-blur-md md:hidden">
			<ul className="grid grid-cols-5">
				{MOBILE_TABS.slice(0, 2).map((item) => (
					<TabLink key={item.to} item={item} count={item.badge ? badges[item.badge] : 0} />
				))}
				<li className="grid place-items-center">
					<button type="button" onClick={() => create("deal")} aria-label="New deal" className="-mt-5 grid size-14 place-items-center rounded-2xl bg-brand-600 text-white shadow-[0_8px_20px_-6px_rgb(79_70_229/0.6)] transition-transform active:scale-95">
						<Plus className="size-6" aria-hidden />
					</button>
				</li>
				{MOBILE_TABS.slice(2, 3).map((item) => (
					<TabLink key={item.to} item={item} count={item.badge ? badges[item.badge] : 0} />
				))}
				<li>
					<button type="button" onClick={onMore} aria-expanded={moreOpen} className="flex h-16 w-full flex-col items-center justify-center gap-1 text-2xs font-medium text-muted">
						<MenuIcon className="size-5" aria-hidden />
						More
					</button>
				</li>
			</ul>
		</nav>
	);
}

function TabLink({ item, count }: { item: NavItem; count: number }) {
	const Icon = item.icon;
	return (
		<li>
			<NavLink
				to={item.to}
				end={item.to === "/"}
				className={({ isActive }) => clsx("relative flex h-16 flex-col items-center justify-center gap-1 text-2xs font-medium transition-colors", isActive ? "text-accent" : "text-muted active:text-fg")}
			>
				{({ isActive }) => (
					<>
						{isActive ? <span className="absolute top-0 h-0.5 w-8 rounded-b-full bg-brand-600 dark:bg-brand-400" aria-hidden /> : null}
						<span className="relative">
							<Icon className="size-5" aria-hidden />
							{count > 0 ? (
								<span className="absolute -right-2.5 -top-1.5 grid min-w-4 place-items-center rounded-full bg-rose-600 px-1 text-[10px] font-semibold leading-4 text-white">
									{count}
									<span className="sr-only">{item.badge === "today" ? " due" : " new"}</span>
								</span>
							) : null}
						</span>
						{item.label}
					</>
				)}
			</NavLink>
		</li>
	);
}
