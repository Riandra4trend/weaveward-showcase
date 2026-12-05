import clsx from "clsx";
import {
	ArrowRight,
	Building,
	ChartColumn,
	CornerDownLeft,
	Handshake,
	LayoutDashboard,
	ListChecks,
	Magnet,
	Moon,
	PhoneCall,
	Plus,
	Search,
	Settings,
	SquareKanban,
	Sun,
	Upload,
	UserRound,
	Users,
	CalendarDays,
	type LucideIcon,
} from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useNavigate } from "react-router";
import { useCreate } from "../components/create/CreateProvider";
import { ROLE_LABELS } from "../db/catalog";
import { useCompanies, useCompanyMap, useContacts, useDeals, useLeads, useStageMap } from "../db/hooks";
import type { Role } from "../db/types";
import { formatRupiahCompact } from "../lib/format";
import { useSession } from "../state/session";
import { useToast } from "../state/toast";
import { StageDot } from "../ui/display";

interface PaletteItem {
	id: string;
	group: string;
	label: string;
	detail?: string;
	icon: LucideIcon | null;
	stageTone?: Parameters<typeof StageDot>[0]["stage"];
	keywords?: string;
	run: () => void;
}

const PaletteContext = createContext<{ open: () => void } | null>(null);

export function usePalette(): { open: () => void } {
	const value = useContext(PaletteContext);
	if (!value) throw new Error("usePalette must be used inside PaletteProvider");
	return value;
}

function isTyping(target: EventTarget | null): boolean {
	return target instanceof HTMLElement && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));
}

/** Ctrl or Cmd + K (or "/") anywhere opens search and quick actions. */
export function PaletteProvider({ children }: { children: ReactNode }) {
	const [isOpen, setOpen] = useState(false);
	useEffect(() => {
		const onKey = (event: KeyboardEvent) => {
			if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
				event.preventDefault();
				setOpen((v) => !v);
			} else if (event.key === "/" && !isTyping(event.target) && !document.querySelector("dialog[open]")) {
				event.preventDefault();
				setOpen(true);
			}
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, []);
	const value = useMemo(() => ({ open: () => setOpen(true) }), []);
	return (
		<PaletteContext.Provider value={value}>
			{children}
			<CommandPalette open={isOpen} onClose={() => setOpen(false)} />
		</PaletteContext.Provider>
	);
}

function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
	const ref = useRef<HTMLDialogElement>(null);
	const inputRef = useRef<HTMLInputElement>(null);
	const listRef = useRef<HTMLDivElement>(null);
	const opener = useRef<Element | null>(null);
	const [query, setQuery] = useState("");
	const [active, setActive] = useState(0);
	const navigate = useNavigate();
	const create = useCreate();
	const toast = useToast();
	const { theme, toggleTheme, setRole, role } = useSession();
	const deals = useDeals();
	const companies = useCompanies();
	const companyMap = useCompanyMap();
	const contacts = useContacts();
	const leads = useLeads();
	const stages = useStageMap();

	useEffect(() => {
		const dialog = ref.current;
		if (!dialog) return;
		if (open && !dialog.open) {
			opener.current = document.activeElement;
			setQuery("");
			setActive(0);
			dialog.showModal();
			inputRef.current?.focus();
		} else if (!open && dialog.open) {
			dialog.close();
			if (opener.current instanceof HTMLElement) opener.current.focus();
		}
	}, [open]);

	const go = useCallback(
		(path: string) => {
			onClose();
			navigate(path);
		},
		[navigate, onClose],
	);

	const items = useMemo<PaletteItem[]>(() => {
		const q = query.trim().toLowerCase();
		const then = (fn: () => void) => () => {
			onClose();
			fn();
		};
		const switchRole = (next: Role) =>
			then(() => {
				setRole(next);
				toast({ title: `Viewing as ${ROLE_LABELS[next].toLowerCase()}`, description: next === "rep" ? "Only Andi Pratama's deals, leads and activities are visible." : "Every team's records are visible.", tone: "info" });
			});
		const actions: PaletteItem[] = [
			{ id: "new-deal", group: "Quick actions", label: "New deal", icon: Plus, keywords: "create add opportunity", run: then(() => create("deal")) },
			{ id: "new-lead", group: "Quick actions", label: "New lead", icon: Magnet, keywords: "create add prospect", run: then(() => create("lead")) },
			{ id: "log", group: "Quick actions", label: "Log a call, meeting or note", icon: PhoneCall, keywords: "activity log call meeting email note", run: then(() => create("activity")) },
			{ id: "task", group: "Quick actions", label: "New task", icon: ListChecks, keywords: "todo reminder follow up", run: then(() => create("activity", { activityType: "task" })) },
			{ id: "import", group: "Quick actions", label: "Import leads from CSV", icon: Upload, keywords: "upload spreadsheet", run: () => go("/leads?import=1") },
			{ id: "new-contact", group: "Quick actions", label: "New contact", icon: UserRound, keywords: "create person", run: then(() => create("contact")) },
			{ id: "new-company", group: "Quick actions", label: "New company", icon: Building, keywords: "create account", run: then(() => create("company")) },
		];
		const pages: PaletteItem[] = [
			{ id: "p-dash", group: "Go to", label: "Dashboard", icon: LayoutDashboard, run: () => go("/") },
			{ id: "p-pipe", group: "Go to", label: "Pipeline", icon: SquareKanban, keywords: "deals kanban board", run: () => go("/deals") },
			{ id: "p-leads", group: "Go to", label: "Leads", icon: Magnet, run: () => go("/leads") },
			{ id: "p-acts", group: "Go to", label: "Activities and calendar", icon: CalendarDays, keywords: "tasks calendar agenda", run: () => go("/activities") },
			{ id: "p-contacts", group: "Go to", label: "Contacts", icon: Users, run: () => go("/contacts") },
			{ id: "p-companies", group: "Go to", label: "Companies", icon: Building, keywords: "accounts", run: () => go("/companies") },
			{ id: "p-reports", group: "Go to", label: "Reports", icon: ChartColumn, keywords: "funnel forecast analytics", run: () => go("/reports") },
			{ id: "p-settings", group: "Go to", label: "Settings", icon: Settings, keywords: "pipeline stages scoring users reset", run: () => go("/settings") },
		];
		const prefs: PaletteItem[] = [
			{ id: "theme", group: "Preferences", label: theme === "dark" ? "Switch to light theme" : "Switch to dark theme", icon: theme === "dark" ? Sun : Moon, keywords: "theme dark light mode appearance", run: then(toggleTheme) },
			...(["manager", "admin", "rep"] as Role[])
				.filter((r) => r !== role)
				.map((r) => ({ id: `role-${r}`, group: "Preferences", label: `View as ${ROLE_LABELS[r].toLowerCase()}`, icon: UserRound, keywords: "role switch user admin manager rep", run: switchRole(r) })),
		];

		if (!q) {
			const hot = (deals ?? [])
				.filter((d) => stages?.get(d.stageId)?.kind === "open")
				.sort((a, b) => b.updatedAt - a.updatedAt)
				.slice(0, 4)
				.map<PaletteItem>((d) => ({
					id: `d-${d.id}`,
					group: "Recently updated deals",
					label: d.name,
					detail: `${companyMap?.get(d.companyId)?.name ?? ""} · ${formatRupiahCompact(d.value)}`,
					icon: null,
					stageTone: stages?.get(d.stageId),
					run: () => go(`/deals/${d.id}`),
				}));
			return [...actions.slice(0, 5), ...hot, ...pages.slice(0, 4), ...prefs.slice(0, 1)];
		}

		const match = (text: string) => text.toLowerCase().includes(q);
		const commandHits = [...actions, ...pages, ...prefs].filter((i) => match(`${i.label} ${i.keywords ?? ""}`)).slice(0, 6);
		const dealHits = (deals ?? [])
			.filter((d) => match(`${d.name} ${companyMap?.get(d.companyId)?.name ?? ""}`))
			.slice(0, 5)
			.map<PaletteItem>((d) => ({
				id: `d-${d.id}`,
				group: "Deals",
				label: d.name,
				detail: `${companyMap?.get(d.companyId)?.name ?? ""} · ${stages?.get(d.stageId)?.name ?? ""} · ${formatRupiahCompact(d.value)}`,
				icon: null,
				stageTone: stages?.get(d.stageId),
				run: () => go(`/deals/${d.id}`),
			}));
		const companyHits = (companies ?? [])
			.filter((c) => c.search.includes(q) || match(c.city))
			.slice(0, 4)
			.map<PaletteItem>((c) => ({ id: `c-${c.id}`, group: "Companies", label: c.name, detail: `${c.industry} · ${c.city}`, icon: Building, run: () => go(`/companies/${c.id}`) }));
		const contactHits = (contacts ?? [])
			.filter((c) => c.search.includes(q) || match(c.email))
			.slice(0, 4)
			.map<PaletteItem>((c) => ({ id: `ct-${c.id}`, group: "Contacts", label: `${c.firstName} ${c.lastName}`, detail: `${c.title} · ${companyMap?.get(c.companyId)?.name ?? ""}`, icon: UserRound, run: () => go(`/contacts/${c.id}`) }));
		const leadHits = (leads ?? [])
			.filter((l) => l.search.includes(q))
			.slice(0, 4)
			.map<PaletteItem>((l) => ({ id: `l-${l.id}`, group: "Leads", label: `${l.firstName} ${l.lastName}`, detail: `${l.companyName} · ${l.status}`, icon: Magnet, run: () => go(`/leads/${l.id}`) }));
		return [...dealHits, ...companyHits, ...contactHits, ...leadHits, ...commandHits];
	}, [query, deals, companies, companyMap, contacts, leads, stages, theme, role, create, go, onClose, setRole, toast, toggleTheme]);

	useEffect(() => setActive(0), [query]);
	useEffect(() => {
		listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
	}, [active]);

	const groups: { name: string; items: (PaletteItem & { index: number })[] }[] = [];
	items.forEach((item, index) => {
		const last = groups[groups.length - 1];
		if (last && last.name === item.group) last.items.push({ ...item, index });
		else groups.push({ name: item.group, items: [{ ...item, index }] });
	});

	const onKeyDown = (event: React.KeyboardEvent) => {
		if (event.key === "ArrowDown") {
			event.preventDefault();
			setActive((a) => (items.length ? (a + 1) % items.length : 0));
		} else if (event.key === "ArrowUp") {
			event.preventDefault();
			setActive((a) => (items.length ? (a - 1 + items.length) % items.length : 0));
		} else if (event.key === "Enter") {
			event.preventDefault();
			items[active]?.run();
		}
	};

	return (
		<dialog
			ref={ref}
			aria-label="Search and quick actions"
			onCancel={(event) => {
				event.preventDefault();
				onClose();
			}}
			onMouseDown={(event) => {
				if (event.target === event.currentTarget) onClose();
			}}
			className="fixed inset-0 m-0 hidden h-dvh max-h-none w-full flex-col overflow-hidden bg-surface p-0 text-fg open:flex open:animate-fade-in md:mx-auto md:mt-[12vh] md:h-auto md:max-h-[min(560px,76dvh)] md:max-w-[640px] md:rounded-xl md:border md:border-line md:shadow-overlay md:open:animate-pop-in"
		>
			<div className="flex items-center gap-3 border-b border-line px-4">
				<Search className="size-5 shrink-0 text-subtle" aria-hidden />
				<input
					ref={inputRef}
					value={query}
					onChange={(e) => setQuery(e.target.value)}
					onKeyDown={onKeyDown}
					role="combobox"
					aria-expanded="true"
					aria-controls="palette-list"
					aria-activedescendant={items[active] ? `palette-${items[active].id}` : undefined}
					aria-label="Search deals, companies, contacts and leads, or type a command"
					placeholder="Search deals, companies, contacts, leads…"
					className="h-14 min-w-0 flex-1 bg-transparent text-base text-fg outline-none placeholder:text-subtle"
					autoComplete="off"
					spellCheck={false}
				/>
				<button type="button" onClick={onClose} className="rounded-md border border-line px-2 py-1 text-xs font-medium text-muted hover:bg-hover hover:text-fg pointer-coarse:px-3 pointer-coarse:py-2.5">
					Esc
				</button>
			</div>
			<div ref={listRef} id="palette-list" role="listbox" aria-label="Results" className="min-h-0 flex-1 overflow-y-auto p-2 scrollbar-thin">
				{items.length === 0 ? (
					<div className="px-4 py-12 text-center">
						<p className="font-medium text-fg">No matches for "{query}"</p>
						<p className="mt-1 text-sm text-muted">Try a company name, a city such as Surabaya, or a command such as "new deal".</p>
					</div>
				) : (
					groups.map((group) => (
						<div key={group.name} role="group" aria-label={group.name} className="mb-1">
							<p className="px-2.5 pb-1 pt-2 text-2xs font-semibold uppercase tracking-wider text-subtle">{group.name}</p>
							{group.items.map((item) => {
								const Icon = item.icon;
								const selected = item.index === active;
								return (
									<div
										key={item.id}
										id={`palette-${item.id}`}
										role="option"
										aria-selected={selected}
										data-index={item.index}
										onMouseMove={() => setActive(item.index)}
										onClick={item.run}
										className={clsx("flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2 transition-colors duration-100", selected ? "bg-accent-soft" : "hover:bg-hover")}
									>
										<span className={clsx("grid size-8 shrink-0 place-items-center rounded-md border", selected ? "border-brand-200 bg-surface text-accent dark:border-brand-500/40" : "border-line bg-sunken text-muted")}>
											{Icon ? <Icon className="size-4" aria-hidden /> : item.stageTone ? <StageDot stage={item.stageTone} className="size-2.5" /> : <Handshake className="size-4" aria-hidden />}
										</span>
										<span className="min-w-0 flex-1">
											<span className="block truncate font-medium text-fg">{item.label}</span>
											{item.detail ? <span className="block truncate text-xs text-muted">{item.detail}</span> : null}
										</span>
										{selected ? <CornerDownLeft className="size-4 shrink-0 text-accent" aria-hidden /> : <ArrowRight className="size-4 shrink-0 text-transparent" aria-hidden />}
									</div>
								);
							})}
						</div>
					))
				)}
			</div>
			<div className="hidden items-center gap-4 border-t border-line bg-sunken/60 px-4 py-2.5 text-xs text-muted md:flex">
				<span className="inline-flex items-center gap-1.5">
					<kbd className="rounded border border-line bg-surface px-1.5 font-sans">↑</kbd>
					<kbd className="rounded border border-line bg-surface px-1.5 font-sans">↓</kbd> to move
				</span>
				<span className="inline-flex items-center gap-1.5">
					<kbd className="rounded border border-line bg-surface px-1.5 font-sans">Enter</kbd> to open
				</span>
				<span className="ml-auto inline-flex items-center gap-1.5">
					<kbd className="rounded border border-line bg-surface px-1.5 font-sans">Ctrl</kbd>
					<kbd className="rounded border border-line bg-surface px-1.5 font-sans">K</kbd> anywhere
				</span>
			</div>
		</dialog>
	);
}
