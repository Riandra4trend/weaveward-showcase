import { Database, type LucideIcon, Percent, ReceiptText, ShieldCheck, Store, Users } from "lucide-react";
import { type KeyboardEvent, useRef } from "react";
import { useNavigate, useParams } from "react-router";
import { Page } from "../layout/AppShell";
import { clsx, MQ, PageHeader, Tabs, useMediaQuery } from "../ui/primitives";
import { OutletsPanel, ReceiptPanel, TaxPanel } from "./settings/business";
import { DataPanel } from "./settings/data";
import { RolesPanel, StaffPanel } from "./settings/people";

type Tab = "outlets" | "tax" | "receipt" | "staff" | "roles" | "data";

const TABS: { value: Tab; label: string; description: string; icon: LucideIcon }[] = [
	{ value: "outlets", label: "Outlets", description: "Addresses, hours and tables", icon: Store },
	{ value: "tax", label: "Tax and service", description: "PPN, service charge, loyalty", icon: Percent },
	{ value: "receipt", label: "Receipt", description: "Header, footer and preview", icon: ReceiptText },
	{ value: "staff", label: "Staff", description: "Team, outlets and PINs", icon: Users },
	{ value: "roles", label: "Roles", description: "Permissions per role", icon: ShieldCheck },
	{ value: "data", label: "Demo data", description: "Reset and storage", icon: Database },
];

export default function Settings() {
	const params = useParams();
	const navigate = useNavigate();
	const lg = useMediaQuery(MQ.lg);
	const tab: Tab = TABS.find((item) => item.value === params.tab)?.value ?? "outlets";
	const listRef = useRef<HTMLDivElement>(null);
	const go = (next: Tab) => navigate(`/settings/${next}`);

	const onListKey = (event: KeyboardEvent<HTMLDivElement>) => {
		const index = TABS.findIndex((item) => item.value === tab);
		const delta = event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0;
		const target = event.key === "Home" ? 0 : event.key === "End" ? TABS.length - 1 : delta ? (index + delta + TABS.length) % TABS.length : -1;
		const next = TABS[target];
		if (!next) return;
		event.preventDefault();
		go(next.value);
		listRef.current?.querySelector<HTMLButtonElement>(`[data-tab="${next.value}"]`)?.focus();
	};

	const panel =
		tab === "outlets" ? <OutletsPanel /> : tab === "tax" ? <TaxPanel /> : tab === "receipt" ? <ReceiptPanel /> : tab === "staff" ? <StaffPanel /> : tab === "roles" ? <RolesPanel /> : <DataPanel />;
	const current = TABS.find((item) => item.value === tab);

	return (
		<Page>
			<PageHeader title="Settings" description="Outlets, tax, receipts, the team and what each role can do. Changes apply to the register straight away." />
			<div className="mt-5 md:mt-6 lg:grid lg:grid-cols-[14rem_minmax(0,1fr)] lg:items-start lg:gap-6 xl:grid-cols-[15.5rem_minmax(0,1fr)] xl:gap-8">
				{lg ? (
					<div
						ref={listRef}
						role="tablist"
						aria-label="Settings sections"
						aria-orientation="vertical"
						onKeyDown={onListKey}
						className="sticky top-4 flex flex-col gap-1 rounded-card border border-line bg-surface p-2 shadow-card"
					>
						{TABS.map((item) => {
							const active = item.value === tab;
							const Icon = item.icon;
							return (
								<button
									key={item.value}
									type="button"
									role="tab"
									data-tab={item.value}
									id={`settings-tab-${item.value}`}
									aria-selected={active}
									aria-controls="settings-panel"
									tabIndex={active ? 0 : -1}
									onClick={() => go(item.value)}
									className={clsx(
										"group flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors",
										active ? "bg-brand-soft" : "hover:bg-slate-50 active:bg-slate-100",
									)}
								>
									<span
										className={clsx(
											"mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg transition-colors",
											active ? "bg-brand-strong text-white" : "bg-slate-100 text-ink-3 group-hover:text-ink",
										)}
									>
										<Icon aria-hidden className="size-4" />
									</span>
									<span className="min-w-0">
										<span className={clsx("block text-sm font-semibold", active ? "text-brand-deep" : "text-ink")}>{item.label}</span>
										<span className="block text-[13px] leading-snug text-ink-3">{item.description}</span>
									</span>
								</button>
							);
						})}
					</div>
				) : (
					<Tabs label="Settings sections" value={tab} onChange={go} tabs={TABS.map((item) => ({ value: item.value, label: item.label }))} />
				)}
				<div id="settings-panel" role="tabpanel" aria-labelledby={lg ? `settings-tab-${tab}` : undefined} aria-label={lg ? undefined : current?.label} className="mt-4 min-w-0 md:mt-6 lg:mt-0">
					{panel}
				</div>
			</div>
		</Page>
	);
}
