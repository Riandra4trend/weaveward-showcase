import clsx from "clsx";
import { Check, Minus, ShieldCheck, UserCog, UserRound } from "lucide-react";
import type { ReactNode } from "react";
import { PERMISSIONS, ROLE_LABELS, ROLE_USERS } from "../../db/catalog";
import { useUserMap } from "../../db/hooks";
import type { Role } from "../../db/types";
import { useSession } from "../../state/session";
import { useToast } from "../../state/toast";
import { Button } from "../../ui/Button";
import { Card, CardHeader, UserAvatar } from "../../ui/display";

const ROLES: Role[] = ["admin", "manager", "rep"];

const ROLE_INFO: Record<Role, { icon: ReactNode; summary: string }> = {
	admin: { icon: <ShieldCheck aria-hidden />, summary: "Runs the CRM: users, teams, pipeline and scoring." },
	manager: { icon: <UserCog aria-hidden />, summary: "Sees both teams, coaches reps and owns the forecast." },
	rep: { icon: <UserRound aria-hidden />, summary: "Works their own leads, deals and tasks." },
};

function Allowed({ allowed, role, permission }: { allowed: boolean; role: Role; permission: string }) {
	return (
		<span className="inline-flex items-center justify-center" title={`${ROLE_LABELS[role]}: ${allowed ? "allowed" : "not allowed"}`}>
			{allowed ? (
				<span className="grid size-6 place-items-center rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300" aria-hidden>
					<Check className="size-3.5" strokeWidth={3} />
				</span>
			) : (
				<span className="grid size-6 place-items-center rounded-full bg-sunken text-subtle" aria-hidden>
					<Minus className="size-3.5" />
				</span>
			)}
			<span className="sr-only">{`${ROLE_LABELS[role]} ${allowed ? "can" : "cannot"} ${permission.charAt(0).toLowerCase()}${permission.slice(1)}`}</span>
		</span>
	);
}

export function RolesTab() {
	const { role, setRole } = useSession();
	const users = useUserMap();
	const toast = useToast();

	const switchTo = (next: Role) => {
		setRole(next);
		const person = users?.get(ROLE_USERS[next]);
		toast({
			title: `Now viewing as ${ROLE_LABELS[next]}`,
			description: person ? `Signed in as ${person.name}. Lists, dashboards and permissions follow this role.` : "Lists, dashboards and permissions follow this role.",
			tone: "success",
		});
	};

	return (
		<div className="space-y-5">
			<Card aria-labelledby="roles-switch-title">
				<CardHeader
					id="roles-switch-title"
					title="Try the demo as another role"
					description="The user menu in the top right corner switches roles at any time. You can also switch right here."
				/>
				<div className="grid gap-3 p-4 md:grid-cols-3 md:p-5">
					{ROLES.map((r) => {
						const person = users?.get(ROLE_USERS[r]);
						const current = r === role;
						return (
							<div
								key={r}
								className={clsx(
									"flex flex-col rounded-xl border p-4 transition-colors",
									current ? "border-brand-500 bg-accent-soft/60 ring-1 ring-brand-500/30" : "border-line bg-surface hover:border-line-strong",
								)}
							>
								<div className="flex items-center gap-2.5">
									<span className="grid size-8 place-items-center rounded-lg bg-sunken text-muted [&_svg]:size-4">{ROLE_INFO[r].icon}</span>
									<h3 className="text-sm font-semibold text-fg">{ROLE_LABELS[r]}</h3>
								</div>
								<p className="mt-2 flex-1 text-xs text-muted">{ROLE_INFO[r].summary}</p>
								<div className="mt-3 flex items-center gap-2 text-xs text-muted">
									<UserAvatar user={person} size="xs" />
									<span className="truncate">{person?.name ?? ""}</span>
								</div>
								<Button className="mt-3 w-full" size="sm" variant={current ? "secondary" : "primary"} disabled={current} onClick={() => switchTo(r)}>
									{current ? "Current role" : `Switch to ${ROLE_LABELS[r]}`}
								</Button>
							</div>
						);
					})}
				</div>
			</Card>

			<Card aria-labelledby="roles-matrix-title">
				<CardHeader id="roles-matrix-title" title="Permissions" description="What each role can do. Reps only ever see their own deals, leads and activities." />
				<div className="mt-3 overflow-x-auto border-t border-line scrollbar-thin">
					<table className="w-full min-w-[30rem] text-sm">
						<caption className="sr-only">Permissions by role</caption>
						<thead>
							<tr className="border-b border-line bg-sunken/40 text-left">
								<th scope="col" className="px-4 py-2.5 text-2xs font-semibold uppercase tracking-wider text-subtle md:px-5">
									Permission
								</th>
								{ROLES.map((r) => (
									<th key={r} scope="col" className={clsx("w-24 px-2 py-2.5 text-center text-xs font-semibold md:w-32", r === role ? "text-accent" : "text-fg")}>
										{ROLE_LABELS[r]}
										{r === role ? <span className="block text-2xs font-medium text-subtle">You</span> : null}
									</th>
								))}
							</tr>
						</thead>
						<tbody className="divide-y divide-line">
							{PERMISSIONS.map((p) => (
								<tr key={p.label} className="transition-colors hover:bg-hover/50">
									<th scope="row" className="px-4 py-2.5 text-left font-normal text-fg md:px-5">
										{p.label}
									</th>
									{ROLES.map((r) => (
										<td key={r} className={clsx("px-2 py-2.5 text-center", r === role && "bg-accent-soft/40")}>
											<Allowed allowed={p[r]} role={r} permission={p.label} />
										</td>
									))}
								</tr>
							))}
						</tbody>
					</table>
				</div>
			</Card>
		</div>
	);
}
