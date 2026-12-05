import clsx from "clsx";
import { Database, Gauge, KeyRound, Users, Workflow } from "lucide-react";
import { useRef, type KeyboardEvent, type ReactNode } from "react";
import { useSearchParams } from "react-router";
import { ROLE_LABELS, TENANT } from "../../db/catalog";
import { useSession } from "../../state/session";
import { Badge, PageHeader } from "../../ui/display";
import { DataTab } from "./DataTab";
import { PipelineTab } from "./PipelineTab";
import { RolesTab } from "./RolesTab";
import { ScoringTab } from "./ScoringTab";
import { UsersTab } from "./UsersTab";

type TabKey = "pipeline" | "users" | "roles" | "scoring" | "data";

const TABS: { value: TabKey; label: string; hint: string; icon: ReactNode }[] = [
	{ value: "pipeline", label: "Pipeline", hint: "Stages, order and probabilities", icon: <Workflow aria-hidden /> },
	{ value: "users", label: "Users and teams", hint: "Jakarta and Surabaya, quotas", icon: <Users aria-hidden /> },
	{ value: "roles", label: "Roles", hint: "Permissions and demo roles", icon: <KeyRound aria-hidden /> },
	{ value: "scoring", label: "Lead scoring", hint: "Rules behind Hot, Warm, Cold", icon: <Gauge aria-hidden /> },
	{ value: "data", label: "Data", hint: "Reset demo, appearance", icon: <Database aria-hidden /> },
];

const ID_BASE = "settings";

function isTab(value: string | null): value is TabKey {
	return TABS.some((t) => t.value === value);
}

/**
 * WAI-ARIA tabs that sit on top as a scrolling strip on phones and iPad portrait,
 * and become a vertical list beside the content from 1024 px.
 */
function SettingsTabs({ value, onChange }: { value: TabKey; onChange: (value: TabKey) => void }) {
	const listRef = useRef<HTMLDivElement>(null);
	const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
		const forward = event.key === "ArrowRight" || event.key === "ArrowDown";
		const back = event.key === "ArrowLeft" || event.key === "ArrowUp";
		if (!forward && !back && event.key !== "Home" && event.key !== "End") return;
		event.preventDefault();
		const next = event.key === "Home" ? 0 : event.key === "End" ? TABS.length - 1 : (index + (forward ? 1 : -1) + TABS.length) % TABS.length;
		const tab = TABS[next];
		if (!tab) return;
		onChange(tab.value);
		listRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
	};
	return (
		<div
			ref={listRef}
			role="tablist"
			aria-label="Settings sections"
			className="no-scrollbar -mx-4 flex gap-1 overflow-x-auto border-b border-line px-4 md:mx-0 md:px-0 lg:flex-col lg:gap-0.5 lg:overflow-visible lg:border-b-0"
		>
			{TABS.map((tab, index) => {
				const selected = tab.value === value;
				return (
					<button
						key={tab.value}
						type="button"
						role="tab"
						id={`${ID_BASE}-tab-${tab.value}`}
						aria-selected={selected}
						aria-controls={`${ID_BASE}-panel-${tab.value}`}
						tabIndex={selected ? 0 : -1}
						onClick={() => onChange(tab.value)}
						onKeyDown={(event) => onKeyDown(event, index)}
						className={clsx(
							"group relative -mb-px inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap border-b-2 px-3 text-sm font-medium transition-colors pointer-coarse:h-11 [&_svg]:size-4",
							"lg:mb-0 lg:h-auto lg:items-start lg:gap-3 lg:whitespace-normal lg:rounded-lg lg:border-b-0 lg:px-3 lg:py-2.5 lg:text-left",
							selected
								? "border-brand-600 text-fg dark:border-brand-400 lg:bg-surface lg:shadow-card lg:ring-1 lg:ring-line"
								: "border-transparent text-muted hover:border-line-strong hover:text-fg lg:hover:bg-hover",
						)}
					>
						<span className={clsx("hidden lg:mt-px lg:grid lg:size-7 lg:shrink-0 lg:place-items-center lg:rounded-md", selected ? "lg:bg-accent-soft lg:text-accent" : "lg:bg-sunken lg:text-subtle")}>
							{tab.icon}
						</span>
						<span className="min-w-0">
							<span className="block">{tab.label}</span>
							<span className="hidden text-xs font-normal text-subtle lg:block">{tab.hint}</span>
						</span>
					</button>
				);
			})}
		</div>
	);
}

export function SettingsPage() {
	const [params, setParams] = useSearchParams();
	const raw = params.get("tab");
	const tab: TabKey = isTab(raw) ? raw : "pipeline";
	const { role } = useSession();

	const select = (next: TabKey) => {
		const nextParams = new URLSearchParams(params);
		if (next === "pipeline") nextParams.delete("tab");
		else nextParams.set("tab", next);
		setParams(nextParams, { replace: true });
	};

	return (
		<div>
			<PageHeader
				title="Settings"
				description={`Pipeline, team, permissions and demo data for ${TENANT.name}.`}
				actions={<Badge tone="brand">Viewing as {ROLE_LABELS[role]}</Badge>}
			/>
			<div className="mt-5 lg:mt-6 lg:grid lg:grid-cols-[14rem_minmax(0,1fr)] lg:items-start lg:gap-8">
				<div className="lg:sticky lg:top-20">
					<SettingsTabs value={tab} onChange={select} />
				</div>
				<div
					role="tabpanel"
					id={`${ID_BASE}-panel-${tab}`}
					aria-labelledby={`${ID_BASE}-tab-${tab}`}
					tabIndex={0}
					className="mt-5 min-w-0 max-w-4xl animate-fade-in rounded-xl focus-visible:outline-offset-4 lg:mt-0"
					key={tab}
				>
					{tab === "pipeline" ? <PipelineTab /> : tab === "users" ? <UsersTab /> : tab === "roles" ? <RolesTab /> : tab === "scoring" ? <ScoringTab /> : <DataTab />}
				</div>
			</div>
		</div>
	);
}
