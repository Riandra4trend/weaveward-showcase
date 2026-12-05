import clsx from "clsx";
import { SlidersHorizontal, X } from "lucide-react";
import { useState, type ReactNode, type SelectHTMLAttributes } from "react";
import type { Team, User } from "../../db/types";
import { Button } from "../../ui/Button";
import { Drawer } from "../../ui/Dialog";
import { Field, SearchInput, Select, Switch } from "../../ui/forms";
import { activeFilterCount, CLOSE_OPTIONS, CLOSED_WINDOW_DAYS, DEFAULT_FILTERS, VALUE_OPTIONS, type CloseFilter, type PipelineFilters, type ValueFilter } from "./pipeline-model";

interface FilterBarProps {
	filters: PipelineFilters;
	onChange: (patch: Partial<PipelineFilters>) => void;
	reps: User[];
	teams: Team[];
	/** Reps only ever see their own deals, so owner and team filters are hidden. */
	showPeople: boolean;
	/** Phone stage tabs have their own count line; the toggle still applies. */
	resultLabel: ReactNode;
}

type SelectPassThrough = Omit<SelectHTMLAttributes<HTMLSelectElement>, "value" | "onChange">;

function OwnerSelect({ value, onChange, reps, ...rest }: SelectPassThrough & { value: string; onChange: (value: string) => void; reps: User[] }) {
	return (
		<Select value={value} onChange={(event) => onChange(event.target.value)} {...rest}>
			<option value="">All owners</option>
			{reps.map((rep) => (
				<option key={rep.id} value={rep.id}>
					{rep.name}
				</option>
			))}
		</Select>
	);
}

function TeamSelect({ value, onChange, teams, ...rest }: SelectPassThrough & { value: string; onChange: (value: string) => void; teams: Team[] }) {
	return (
		<Select value={value} onChange={(event) => onChange(event.target.value)} {...rest}>
			<option value="">All teams</option>
			{teams.map((team) => (
				<option key={team.id} value={team.id}>
					{team.name} team
				</option>
			))}
		</Select>
	);
}

function ClosedToggle({ checked, onChange, compact }: { checked: boolean; onChange: (value: boolean) => void; compact?: boolean }) {
	return (
		<div className="flex items-center gap-2.5">
			<Switch checked={checked} onChange={onChange} label="Show all closed deals" />
			<span className={clsx("text-sm text-fg", compact && "whitespace-nowrap text-xs font-medium text-muted")} aria-hidden>
				{compact ? "All closed" : "Show all closed deals"}
			</span>
		</div>
	);
}

/** Search plus filters: inline on large screens, a Drawer sheet on phones and iPad portrait. */
export function PipelineFilterBar({ filters, onChange, reps, teams, showPeople, resultLabel }: FilterBarProps) {
	const [drawer, setDrawer] = useState(false);
	const count = activeFilterCount(filters) - (filters.search.trim() ? 1 : 0);
	const ownerName = reps.find((r) => r.id === filters.ownerId)?.name;
	const teamName = teams.find((t) => t.id === filters.teamId)?.name;

	const chips: { key: string; label: string; clear: Partial<PipelineFilters> }[] = [];
	if (filters.search.trim()) chips.push({ key: "search", label: `"${filters.search.trim()}"`, clear: { search: "" } });
	if (filters.ownerId && ownerName) chips.push({ key: "owner", label: `Owner: ${ownerName}`, clear: { ownerId: "" } });
	if (filters.teamId && teamName) chips.push({ key: "team", label: `Team: ${teamName}`, clear: { teamId: "" } });
	if (filters.close !== "any") chips.push({ key: "close", label: `Close: ${CLOSE_OPTIONS.find((o) => o.value === filters.close)?.label ?? ""}`, clear: { close: "any" } });
	if (filters.value !== "any") chips.push({ key: "value", label: `Value: ${VALUE_OPTIONS.find((o) => o.value === filters.value)?.label ?? ""}`, clear: { value: "any" } });

	return (
		<div className="flex min-w-0 flex-col gap-2.5">
			<div className="flex min-w-0 flex-wrap items-center gap-2">
				<SearchInput
					label="Search deals or companies"
					placeholder="Search deals or companies"
					value={filters.search}
					onChange={(event) => onChange({ search: event.target.value })}
					className="min-w-0 flex-1 md:max-w-xs md:flex-none md:basis-64 xl:basis-72"
				/>
				<div className="hidden items-center gap-2 xl:flex">
					{showPeople ? (
						<>
							<OwnerSelect aria-label="Owner" value={filters.ownerId} onChange={(ownerId) => onChange({ ownerId })} reps={reps} className="w-44" />
							<TeamSelect aria-label="Team" value={filters.teamId} onChange={(teamId) => onChange({ teamId })} teams={teams} className="w-36" />
						</>
					) : null}
					<Select aria-label="Close date" value={filters.close} onChange={(event) => onChange({ close: event.target.value as CloseFilter })} className="w-40">
						{CLOSE_OPTIONS.map((o) => (
							<option key={o.value} value={o.value}>
								{o.label}
							</option>
						))}
					</Select>
					<Select aria-label="Deal value" value={filters.value} onChange={(event) => onChange({ value: event.target.value as ValueFilter })} className="w-40">
						{VALUE_OPTIONS.map((o) => (
							<option key={o.value} value={o.value}>
								{o.label}
							</option>
						))}
					</Select>
				</div>
				<Button
					icon={<SlidersHorizontal aria-hidden />}
					onClick={() => setDrawer(true)}
					aria-haspopup="dialog"
					className="xl:hidden"
					aria-label={count ? `Filters, ${count} active` : "Filters"}
				>
					<span aria-hidden>Filters</span>
					{count ? (
						<span className="grid min-w-5 place-items-center rounded-full bg-brand-600 px-1 text-2xs font-semibold tabular-nums text-white" aria-hidden>
							{count}
						</span>
					) : null}
				</Button>
				<div className="ml-auto hidden md:flex">
					<ClosedToggle compact checked={filters.showClosed} onChange={(showClosed) => onChange({ showClosed })} />
				</div>
			</div>

			<div className="flex min-h-6 min-w-0 flex-wrap items-center gap-x-3 gap-y-2 text-xs text-muted">
				<span className="tabular-nums" aria-live="polite">
					{resultLabel}
				</span>
				{chips.length ? (
					<ul className="flex flex-wrap items-center gap-1.5" aria-label="Active filters">
						{chips.map((chip) => (
							<li key={chip.key}>
								<button
									type="button"
									onClick={() => onChange(chip.clear)}
									aria-label={`Remove filter ${chip.label}`}
									className="group inline-flex h-6 max-w-[16rem] items-center gap-1 rounded-full bg-accent-soft pl-2.5 pr-1.5 text-xs font-medium text-accent ring-1 ring-inset ring-brand-200 transition-colors hover:bg-brand-100 active:translate-y-px pointer-coarse:h-9 dark:ring-brand-500/30 dark:hover:bg-brand-500/25"
								>
									<span className="truncate">{chip.label}</span>
									<X className="size-3.5 shrink-0 opacity-70 group-hover:opacity-100" aria-hidden />
								</button>
							</li>
						))}
						<li>
							<button
								type="button"
								onClick={() => onChange({ ...DEFAULT_FILTERS, showClosed: filters.showClosed })}
								className="h-6 rounded-md px-1.5 text-xs font-medium text-muted underline-offset-2 hover:text-fg hover:underline pointer-coarse:h-9"
							>
								Clear all
							</button>
						</li>
					</ul>
				) : null}
				{!filters.showClosed ? <span className="hidden text-subtle lg:inline">Won and Lost show deals closed in the last {CLOSED_WINDOW_DAYS} days.</span> : null}
			</div>

			<Drawer
				open={drawer}
				onClose={() => setDrawer(false)}
				title="Filter deals"
				description="Narrow the pipeline by owner, close date and value."
				footer={
					<>
						<Button className="flex-1" onClick={() => onChange({ ...DEFAULT_FILTERS, search: filters.search })}>
							Reset
						</Button>
						<Button variant="primary" className="flex-1" onClick={() => setDrawer(false)}>
							Show results
						</Button>
					</>
				}
			>
				<div className="space-y-5 px-5 py-5">
					{showPeople ? (
						<>
							<Field label="Owner">{(p) => <OwnerSelect {...p} value={filters.ownerId} onChange={(ownerId) => onChange({ ownerId })} reps={reps} />}</Field>
							<Field label="Team">{(p) => <TeamSelect {...p} value={filters.teamId} onChange={(teamId) => onChange({ teamId })} teams={teams} />}</Field>
						</>
					) : null}
					<Field label="Close date">
						{(p) => (
							<Select {...p} value={filters.close} onChange={(event) => onChange({ close: event.target.value as CloseFilter })}>
								{CLOSE_OPTIONS.map((o) => (
									<option key={o.value} value={o.value}>
										{o.label}
									</option>
								))}
							</Select>
						)}
					</Field>
					<Field label="Deal value">
						{(p) => (
							<Select {...p} value={filters.value} onChange={(event) => onChange({ value: event.target.value as ValueFilter })}>
								{VALUE_OPTIONS.map((o) => (
									<option key={o.value} value={o.value}>
										{o.label}
									</option>
								))}
							</Select>
						)}
					</Field>
					<div className="rounded-lg border border-line p-3.5">
						<ClosedToggle checked={filters.showClosed} onChange={(showClosed) => onChange({ showClosed })} />
						<p className="mt-1.5 text-xs text-muted">Off: Won and Lost only show deals closed in the last {CLOSED_WINDOW_DAYS} days.</p>
					</div>
				</div>
			</Drawer>
		</div>
	);
}
