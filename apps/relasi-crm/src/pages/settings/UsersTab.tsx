import clsx from "clsx";
import { Check, Pencil, X } from "lucide-react";
import { useState } from "react";
import { updateUser } from "../../db/actions";
import { ROLE_LABELS } from "../../db/catalog";
import { useTeams, useUsers } from "../../db/hooks";
import type { Team, User } from "../../db/types";
import { formatRupiah } from "../../lib/format";
import { useSession } from "../../state/session";
import { useToast } from "../../state/toast";
import { IconButton } from "../../ui/Button";
import { Avatar, Badge, Card, CardHeader, Money, Skeleton } from "../../ui/display";
import { Input, Select, Switch } from "../../ui/forms";
import { ReadOnlyNote } from "./parts";

const REP_TITLES = ["Sales Development Representative", "Account Executive", "Senior Account Executive", "Key Account Manager"];
/** Quotas are typed in juta (millions of rupiah), the unit sales teams quote targets in. */
const JUTA = 1_000_000;
const QUOTA_MAX_JUTA = 100_000;

function QuotaEditor({ user, editable }: { user: User; editable: boolean }) {
	const toast = useToast();
	const [editing, setEditing] = useState(false);
	const [value, setValue] = useState("");
	const parsed = Number(value);
	const error = value.trim() === "" || !Number.isInteger(parsed) || parsed < 0 || parsed > QUOTA_MAX_JUTA ? `Use a whole number from 0 to ${QUOTA_MAX_JUTA.toLocaleString("en-US")}.` : null;
	const errorId = `${user.id}-quota-error`;
	const hintId = `${user.id}-quota-hint`;

	const save = async () => {
		if (error) return;
		try {
			await updateUser(user.id, { quota: parsed * JUTA });
			setEditing(false);
			toast({ title: "Quota updated", description: `${user.name}: ${formatRupiah(parsed * JUTA)} per quarter.`, tone: "success" });
		} catch {
			toast({ title: "Could not update the quota", description: "Please try again.", tone: "error" });
		}
	};

	if (!editing) {
		return (
			<div className="flex items-center gap-1">
				<div className="text-right">
					<p className="text-2xs text-subtle">Quarterly quota</p>
					<Money value={user.quota} compact className="text-sm font-semibold text-fg" />
				</div>
				{editable ? (
					<IconButton
						label={`Edit quota for ${user.name}`}
						size="sm"
						onClick={() => {
							setValue(String(Math.round(user.quota / JUTA)));
							setEditing(true);
						}}
					>
						<Pencil aria-hidden />
					</IconButton>
				) : null}
			</div>
		);
	}

	return (
		<div className="w-full sm:w-auto">
			<div className="flex items-center gap-1">
				<div className="relative w-full sm:w-40">
					<span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-subtle">Rp</span>
					<Input
						type="number"
						inputMode="numeric"
						min={0}
						step={50}
						autoFocus
						value={value}
						onChange={(event) => setValue(event.target.value)}
						onKeyDown={(event) => {
							if (event.key === "Enter") void save();
							if (event.key === "Escape") {
								event.stopPropagation();
								setEditing(false);
							}
						}}
						aria-label={`Quarterly quota for ${user.name}, in juta rupiah`}
						aria-invalid={error ? true : undefined}
						aria-describedby={error ? errorId : hintId}
						className="pl-9 pr-9 tabular-nums"
					/>
					<span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-subtle">jt</span>
				</div>
				<IconButton label="Save quota" size="sm" variant="secondary" onClick={() => void save()} disabled={Boolean(error)}>
					<Check aria-hidden />
				</IconButton>
				<IconButton label="Cancel editing quota" size="sm" onClick={() => setEditing(false)}>
					<X aria-hidden />
				</IconButton>
			</div>
			{error ? (
				<p id={errorId} className="mt-1 text-xs font-medium text-danger">
					{error}
				</p>
			) : (
				<p id={hintId} className="mt-1 text-xs tabular-nums text-subtle">
					{formatRupiah(parsed * JUTA)}
				</p>
			)}
		</div>
	);
}

function MemberRow({ user, teams, team, isAdmin, isSelf }: { user: User; teams: Team[]; team: Team | undefined; isAdmin: boolean; isSelf: boolean }) {
	const toast = useToast();
	const isRep = user.role === "rep";
	const titles = REP_TITLES.includes(user.title) ? REP_TITLES : [user.title, ...REP_TITLES];

	const change = async (patch: Partial<User>, title: string, description: string) => {
		try {
			await updateUser(user.id, patch);
			toast({ title, description, tone: "success" });
		} catch {
			toast({ title: "Could not update the user", description: "Please try again.", tone: "error" });
		}
	};

	return (
		<li className={clsx("flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3.5 md:px-5", !user.active && "bg-sunken/50")}>
			<div className={clsx("flex min-w-0 flex-1 basis-60 items-center gap-3", !user.active && "opacity-70")}>
				<Avatar name={user.name} tone={user.tone} size="md" />
				<div className="min-w-0">
					<p className="flex flex-wrap items-center gap-1.5 text-sm font-medium text-fg">
						<span className="truncate">{user.name}</span>
						{team?.leadId === user.id ? <Badge tone="brand">Team lead</Badge> : null}
						{isSelf ? <Badge tone="info">You</Badge> : null}
						{!user.active ? <Badge tone="warning">Inactive</Badge> : null}
					</p>
					<p className="truncate text-xs text-muted">{isRep && isAdmin ? ROLE_LABELS[user.role] : user.title}</p>
					<a href={`mailto:${user.email}`} className="block truncate text-xs text-subtle hover:text-accent hover:underline">
						{user.email}
					</a>
				</div>
			</div>

			<div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:flex-nowrap">
				{isRep && isAdmin ? (
					<>
						<Select
							aria-label={`Job title for ${user.name}`}
							value={user.title}
							onChange={(event) => void change({ title: event.target.value }, "Title updated", `${user.name} is now ${event.target.value}.`)}
							className="min-w-0 flex-1 sm:w-52 sm:flex-none"
						>
							{titles.map((title) => (
								<option key={title} value={title}>
									{title}
								</option>
							))}
						</Select>
						<Select
							aria-label={`Team for ${user.name}`}
							value={user.teamId}
							onChange={(event) => {
								const next = teams.find((t) => t.id === event.target.value);
								void change({ teamId: event.target.value }, "Team changed", `${user.name} moved to the ${next?.name ?? "new"} team.`);
							}}
							className="w-32"
						>
							{teams.map((t) => (
								<option key={t.id} value={t.id}>
									{t.name}
								</option>
							))}
						</Select>
					</>
				) : (
					<Badge>{ROLE_LABELS[user.role]}</Badge>
				)}
			</div>

			{isRep ? (
				<div className="flex items-center gap-4">
					<QuotaEditor user={user} editable={isAdmin} />
				</div>
			) : null}

			{isAdmin && !isSelf ? (
				<div className="flex items-center gap-2">
					<span className="text-xs text-muted" aria-hidden>
						{user.active ? "Active" : "Off"}
					</span>
					<Switch
						checked={user.active}
						label={`${user.name} is active`}
						onChange={(active) =>
							void change(
								{ active },
								active ? `${user.name} reactivated` : `${user.name} deactivated`,
								active ? "They can sign in and own records again." : "Their deals, leads and history stay as they are.",
							)
						}
					/>
				</div>
			) : null}
		</li>
	);
}

export function UsersTab() {
	const users = useUsers();
	const teams = useTeams();
	const { canManageUsers, userId } = useSession();

	if (!users || !teams) {
		return (
			<div className="space-y-4" role="status" aria-label="Loading users">
				<Skeleton className="h-64 rounded-xl" />
				<Skeleton className="h-64 rounded-xl" />
			</div>
		);
	}

	const leadership = users.filter((u) => u.role !== "rep").sort((a, b) => a.role.localeCompare(b.role) * -1);

	return (
		<div className="space-y-5">
			{canManageUsers ? null : <ReadOnlyNote switchTo="admin">Only admins can manage users. You can see the teams, titles and quotas here.</ReadOnlyNote>}

			{teams.map((team) => {
				const members = users.filter((u) => u.teamId === team.id && u.role === "rep").sort((a, b) => (a.id === team.leadId ? -1 : b.id === team.leadId ? 1 : a.name.localeCompare(b.name)));
				const lead = members.find((u) => u.id === team.leadId);
				const quota = members.filter((m) => m.active).reduce((sum, m) => sum + m.quota, 0);
				return (
					<Card key={team.id} aria-labelledby={`team-${team.id}`}>
						<CardHeader
							id={`team-${team.id}`}
							title={`${team.name} team`}
							description={`${team.city} office, ${members.length} ${members.length === 1 ? "rep" : "reps"}${lead ? `, led by ${lead.name}` : ""}`}
							action={
								<div className="text-right">
									<p className="text-2xs text-subtle">Team quota</p>
									<Money value={quota} compact className="text-sm font-semibold text-fg" />
								</div>
							}
						/>
						<ul className="mt-3 divide-y divide-line border-t border-line">
							{members.length ? (
								members.map((user) => <MemberRow key={user.id} user={user} teams={teams} team={team} isAdmin={canManageUsers} isSelf={user.id === userId} />)
							) : (
								<li className="px-5 py-6 text-center text-sm text-muted">No reps in this team. Move someone here from the other team.</li>
							)}
						</ul>
					</Card>
				);
			})}

			<Card aria-labelledby="leadership-title">
				<CardHeader id="leadership-title" title="Leadership and operations" description="Sit above both teams and see every deal and lead." />
				<ul className="mt-3 divide-y divide-line border-t border-line">
					{leadership.map((user) => (
						<MemberRow key={user.id} user={user} teams={teams} team={undefined} isAdmin={canManageUsers} isSelf={user.id === userId} />
					))}
				</ul>
			</Card>
		</div>
	);
}
