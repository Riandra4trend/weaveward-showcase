import { KeyRound, Lock, Mail, MapPin, Pencil, RotateCcw, ShieldCheck, UserPlus, Users } from "lucide-react";
import { type FormEvent, useId, useMemo, useState } from "react";
import { DEFAULT_CONFIG } from "../../db/catalog";
import { useCatalog } from "../../db/hooks";
import { ALL_PERMISSIONS, type Config, type OutletId, type Permission, type Role, ROLE_LABEL, type Staff } from "../../db/schema";
import { savePermissions, saveStaff, StaffError } from "../../db/settings";
import { num, uid } from "../../lib/format";
import { useSession } from "../../state/session";
import { Dialog, useToast } from "../../ui/overlay";
import { Avatar, Badge, Button, Card, CardHeader, clsx, EmptyState, Field, IconButton, Input, MQ, Segmented, Skeleton, Switch, useMediaQuery } from "../../ui/primitives";
import { Checkbox, FormFooter, RowSwitch } from "./parts";

const ROLES: Role[] = ["owner", "manager", "cashier"];
const ROLE_TONE: Record<Role, "dark" | "brand" | "neutral"> = { owner: "dark", manager: "brand", cashier: "neutral" };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/* Staff */

type StaffField = "name" | "email" | "outlets" | "pin" | "role" | "active";

function StaffDialog({ member, onClose }: { member: Staff | null; onClose: () => void }) {
	const catalog = useCatalog();
	const toast = useToast();
	const id = useId();
	const [name, setName] = useState(member?.name ?? "");
	const [email, setEmail] = useState(member?.email ?? "");
	const [role, setRole] = useState<Role>(member?.role ?? "cashier");
	const [outlets, setOutlets] = useState<OutletId[]>(member?.outlets ?? ["kemang"]);
	const [pin, setPin] = useState(member?.pin ?? "");
	const [active, setActive] = useState(member?.active ?? true);
	const [errors, setErrors] = useState<Partial<Record<StaffField, string>>>({});
	const [saving, setSaving] = useState(false);
	const clear = (field: StaffField) => errors[field] && setErrors((current) => ({ ...current, [field]: undefined }));

	const submit = async (event: FormEvent) => {
		event.preventDefault();
		const found: Partial<Record<StaffField, string>> = {};
		const others = catalog.staff.filter((other) => other.id !== member?.id);
		if (name.trim().length < 3) found.name = "Enter the full name, at least 3 characters";
		if (!EMAIL.test(email.trim())) found.email = "Enter a valid email address, for example nadia@lumbung.example";
		else if (others.some((other) => other.email.toLowerCase() === email.trim().toLowerCase())) found.email = "Another team member already uses this email";
		if (!outlets.length) found.outlets = "Choose at least one outlet";
		if (!/^\d{4}$/.test(pin)) found.pin = "The PIN must be exactly 4 digits";
		else {
			const clash = others.find((other) => other.pin === pin);
			if (clash) found.pin = `${clash.name} already uses this PIN. Choose another one.`;
		}
		setErrors(found);
		if (Object.keys(found).length) return;
		setSaving(true);
		try {
			const next: Staff = { id: member?.id ?? uid("st"), name: name.trim(), email: email.trim().toLowerCase(), role, outlets, pin, active };
			await saveStaff(next);
			toast({
				title: member ? `${next.name} updated` : `${next.name} added`,
				description: member ? "Changes apply to the next sign-in and PIN approval." : `${ROLE_LABEL[role]} at ${outlets.map((outlet) => catalog.outletMap.get(outlet)?.shortName).join(" and ")}. They sign in with their PIN.`,
				tone: "success",
			});
			onClose();
		} catch (error) {
			if (error instanceof StaffError) setErrors({ [error.field]: error.message });
			else toast({ title: "Could not save this team member", description: "Try again in a moment.", tone: "error" });
		} finally {
			setSaving(false);
		}
	};

	return (
		<Dialog
			open
			onClose={onClose}
			variant="responsive-right"
			width="30rem"
			title={member ? `Edit ${member.name}` : "Add a team member"}
			description={member ? "Role, outlets, email and PIN" : "They can sign in and approve with their own PIN"}
			footer={
				<div className="flex gap-2 sm:justify-end">
					<Button variant="secondary" onClick={onClose} className="flex-1 sm:flex-none">
						Cancel
					</Button>
					<Button type="submit" form={`${id}-form`} variant="primary" disabled={saving} className="flex-1 sm:flex-none">
						{saving ? "Saving" : member ? "Save changes" : "Add team member"}
					</Button>
				</div>
			}
		>
			<form id={`${id}-form`} onSubmit={submit} noValidate className="flex flex-col gap-5">
				<Field label="Full name" htmlFor={`${id}-name`} error={errors.name}>
					<Input
						id={`${id}-name`}
						value={name}
						autoComplete="name"
						invalid={Boolean(errors.name)}
						onChange={(event) => {
							setName(event.target.value);
							clear("name");
						}}
					/>
				</Field>
				<Field label="Email" htmlFor={`${id}-email`} error={errors.email} hint="Shown in the user menu when they sign in">
					<Input
						id={`${id}-email`}
						type="email"
						value={email}
						autoComplete="email"
						invalid={Boolean(errors.email)}
						onChange={(event) => {
							setEmail(event.target.value);
							clear("email");
						}}
					/>
				</Field>
				<fieldset className="flex flex-col gap-1.5">
					<legend className="mb-1.5 text-sm font-medium text-ink-2">Role</legend>
					<Segmented
						label="Role"
						value={role}
						onChange={(value) => {
							setRole(value);
							clear("role");
						}}
						options={ROLES.map((value) => ({ value, label: ROLE_LABEL[value] }))}
						size="lg"
						className="w-full"
					/>
					{errors.role ? (
						<p role="alert" className="text-[13px] font-medium text-danger">
							{errors.role}
						</p>
					) : (
						<p className="text-[13px] text-ink-4">
							{role === "owner" ? "Full access to both outlets and every setting" : role === "manager" ? "Back office access and approves discounts and refunds" : "Register, orders, shifts and customers"}
						</p>
					)}
				</fieldset>
				<fieldset>
					<legend className="mb-1 text-sm font-medium text-ink-2">Outlets</legend>
					<div className="flex flex-col">
						{catalog.outlets.map((outlet) => (
							<Checkbox
								key={outlet.id}
								label={outlet.name}
								description={outlet.city}
								checked={outlets.includes(outlet.id)}
								onChange={(checked) => {
									setOutlets((current) => (checked ? [...current, outlet.id] : current.filter((value) => value !== outlet.id)));
									clear("outlets");
								}}
							/>
						))}
					</div>
					{errors.outlets && (
						<p role="alert" className="mt-1 text-[13px] font-medium text-danger">
							{errors.outlets}
						</p>
					)}
				</fieldset>
				<Field label="4-digit PIN" htmlFor={`${id}-pin`} error={errors.pin} hint="Unique per person. Used to sign in and approve discounts and refunds.">
					<Input
						id={`${id}-pin`}
						inputMode="numeric"
						autoComplete="off"
						maxLength={4}
						value={pin}
						invalid={Boolean(errors.pin)}
						className="money max-w-40 text-center text-lg font-semibold tracking-[0.5em]"
						onChange={(event) => {
							setPin(event.target.value.replace(/\D/g, "").slice(0, 4));
							clear("pin");
						}}
					/>
				</Field>
				<div>
					<Switch
						checked={active}
						onChange={(value) => {
							setActive(value);
							clear("active");
						}}
						label="Active"
						description="Inactive staff cannot sign in or approve with their PIN"
					/>
					{errors.active && (
						<p role="alert" className="mt-1 text-[13px] font-medium text-danger">
							{errors.active}
						</p>
					)}
				</div>
			</form>
		</Dialog>
	);
}

export function StaffPanel() {
	const catalog = useCatalog();
	const session = useSession();
	const toast = useToast();
	const md = useMediaQuery(MQ.md);
	const [editing, setEditing] = useState<Staff | "new" | null>(null);
	const people = useMemo(
		() => [...catalog.staff].sort((a, b) => ROLES.indexOf(a.role) - ROLES.indexOf(b.role) || Number(b.active) - Number(a.active) || a.name.localeCompare(b.name)),
		[catalog.staff],
	);
	const activeCount = people.filter((member) => member.active).length;

	const toggle = async (member: Staff, active: boolean) => {
		try {
			await saveStaff({ ...member, active });
			toast({
				title: `${member.name} ${active ? "reactivated" : "deactivated"}`,
				description: active ? "They can sign in and approve with their PIN again." : "They can no longer sign in or approve with their PIN.",
				tone: "success",
			});
		} catch (error) {
			toast({ title: "Could not change this account", description: error instanceof StaffError ? error.message : "Try again in a moment.", tone: "error" });
		}
	};

	const lockReason = (member: Staff) => (member.id === session.staffId ? "You are signed in as this person" : undefined);
	const outletNames = (member: Staff) => member.outlets.map((outlet) => catalog.outletMap.get(outlet)?.shortName ?? outlet);

	if (!catalog.ready) return <Skeleton className="h-96" />;

	return (
		<Card aria-labelledby="staff-title">
			<CardHeader
				id="staff-title"
				title="Staff"
				icon={Users}
				description={`${num(activeCount)} active of ${num(people.length)} team members across both outlets`}
				action={
					<Button variant="primary" size="sm" icon={UserPlus} onClick={() => setEditing("new")}>
						Add staff
					</Button>
				}
			/>
			<div className="pt-4">
				{!people.length ? (
					<EmptyState icon={Users} title="No team members yet" action={<Button variant="primary" icon={UserPlus} onClick={() => setEditing("new")}>Add staff</Button>}>
						Add the people who run the register so each sale and approval is recorded against them.
					</EmptyState>
				) : md ? (
					<div className="scrollbar-thin overflow-x-auto">
						<table className="w-full min-w-[40rem] border-collapse text-sm">
							<caption className="sr-only">Team members</caption>
							<thead>
								<tr className="border-y border-line bg-slate-50/80 text-left text-[13px] text-ink-3">
									<th scope="col" className="h-11 pr-3 pl-5 font-semibold">
										Name
									</th>
									<th scope="col" className="px-3 font-semibold">
										Role
									</th>
									<th scope="col" className="px-3 font-semibold">
										Outlets
									</th>
									<th scope="col" className="hidden px-3 font-semibold xl:table-cell">
										Email
									</th>
									<th scope="col" className="px-3 text-center font-semibold">
										Active
									</th>
									<th scope="col" className="pr-5 pl-3 text-right font-semibold">
										<span className="sr-only">Actions</span>
									</th>
								</tr>
							</thead>
							<tbody>
								{people.map((member) => (
									<tr key={member.id} className={clsx("border-b border-line last:border-b-0 hover:bg-slate-50/70", !member.active && "bg-slate-50/50")}>
										<th scope="row" className="py-3 pr-3 pl-5 text-left font-normal">
											<span className="flex items-center gap-3">
												<Avatar name={member.name} tone={member.active ? "brand" : "light"} />
												<span className="min-w-0">
													<span className={clsx("block font-semibold", member.active ? "text-ink" : "text-ink-3")}>{member.name}</span>
													<span className="block truncate text-[13px] text-ink-3 xl:hidden">{member.email}</span>
												</span>
											</span>
										</th>
										<td className="px-3">
											<Badge tone={ROLE_TONE[member.role]}>{ROLE_LABEL[member.role]}</Badge>
										</td>
										<td className="px-3">
											<span className="flex flex-wrap gap-1">
												{outletNames(member).map((outlet) => (
													<Badge key={outlet}>{outlet}</Badge>
												))}
											</span>
										</td>
										<td className="hidden px-3 text-ink-2 xl:table-cell">{member.email}</td>
										<td className="px-3 text-center">
											<RowSwitch
												checked={member.active}
												onChange={(value) => void toggle(member, value)}
												label={`${member.name} active`}
												disabled={Boolean(lockReason(member))}
												title={lockReason(member)}
											/>
										</td>
										<td className="pr-5 pl-3 text-right">
											<IconButton icon={Pencil} label={`Edit ${member.name}`} onClick={() => setEditing(member)} />
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				) : (
					<ul className="flex flex-col gap-2 px-4 pb-4">
						{people.map((member) => (
							<li key={member.id} className={clsx("rounded-lg border border-line p-3.5", !member.active && "bg-slate-50")}>
								<div className="flex items-start gap-3">
									<Avatar name={member.name} tone={member.active ? "brand" : "light"} className="size-10 text-sm" />
									<div className="min-w-0 flex-1">
										<div className="flex flex-wrap items-center gap-2">
											<p className={clsx("text-base font-semibold", member.active ? "text-ink" : "text-ink-3")}>{member.name}</p>
											<Badge tone={ROLE_TONE[member.role]}>{ROLE_LABEL[member.role]}</Badge>
										</div>
										<p className="mt-1 flex items-center gap-1.5 truncate text-sm text-ink-3">
											<Mail aria-hidden className="size-3.5 shrink-0" />
											{member.email}
										</p>
										<p className="mt-0.5 flex items-center gap-1.5 text-sm text-ink-3">
											<MapPin aria-hidden className="size-3.5 shrink-0" />
											{outletNames(member).join(", ")}
										</p>
									</div>
								</div>
								<div className="mt-2 flex items-center justify-between border-t border-line pt-1">
									<span className="flex items-center text-sm font-medium text-ink-2">
										<RowSwitch
											checked={member.active}
											onChange={(value) => void toggle(member, value)}
											label={`${member.name} active`}
											disabled={Boolean(lockReason(member))}
											title={lockReason(member)}
										/>
										{member.active ? "Active" : "Inactive"}
									</span>
									<Button size="sm" variant="ghost" icon={Pencil} onClick={() => setEditing(member)} aria-label={`Edit ${member.name}`}>
										Edit
									</Button>
								</div>
							</li>
						))}
					</ul>
				)}
			</div>
			{editing && <StaffDialog member={editing === "new" ? null : editing} onClose={() => setEditing(null)} />}
		</Card>
	);
}

/* Roles */

const GROUPS = [...new Set(ALL_PERMISSIONS.map((item) => item.group))];

type Draft = Record<"manager" | "cashier", Permission[]>;

export function RolesPanel() {
	const catalog = useCatalog();
	if (!catalog.ready) return <Skeleton className="h-[36rem]" />;
	return <RolesForm config={catalog.config} />;
}

function RolesForm({ config }: { config: Config }) {
	const session = useSession();
	const toast = useToast();
	const md = useMediaQuery(MQ.md);
	const initial: Draft = { manager: config.permissions.manager, cashier: config.permissions.cashier };
	const [draft, setDraft] = useState<Draft>(initial);
	const [view, setView] = useState<Role>("cashier");
	const [saving, setSaving] = useState(false);
	const same = (a: Permission[], b: Permission[]) => a.length === b.length && a.every((key) => b.includes(key));
	const dirty = !same(draft.manager, initial.manager) || !same(draft.cashier, initial.cashier);
	const isDefault = same(draft.manager, DEFAULT_CONFIG.permissions.manager) && same(draft.cashier, DEFAULT_CONFIG.permissions.cashier);
	const has = (role: Role, key: Permission) => role === "owner" || draft[role].includes(key);
	const count = (role: Role) => (role === "owner" ? ALL_PERMISSIONS.length : draft[role].length);
	const set = (role: "manager" | "cashier", key: Permission, value: boolean) =>
		setDraft((current) => ({ ...current, [role]: value ? [...current[role], key] : current[role].filter((item) => item !== key) }));
	const losingSettings = session.role !== "owner" && !draft[session.role].includes("settings.manage");

	const submit = async (event: FormEvent) => {
		event.preventDefault();
		setSaving(true);
		try {
			await savePermissions(draft.manager, draft.cashier);
			toast({
				title: "Permissions saved",
				description: `Managers have ${num(draft.manager.length)} and cashiers ${num(draft.cashier.length)} of ${num(ALL_PERMISSIONS.length)} permissions. The change applies straight away.`,
				tone: "success",
			});
		} catch {
			toast({ title: "Could not save permissions", description: "Try again in a moment.", tone: "error" });
		} finally {
			setSaving(false);
		}
	};

	const summaries: { role: Role; text: string }[] = [
		{ role: "owner", text: "Everything at both outlets. Always on, so the business can never lock itself out." },
		{ role: "manager", text: "Runs the back office and approves discounts and refunds with a PIN." },
		{
			role: "cashier",
			text: `Sells at the register. Cannot open reports or settings, and needs a manager PIN for discounts above ${num(config.largeDiscountPct)}% and for refunds.`,
		},
	];

	return (
		<div className="flex flex-col gap-4 md:gap-6">
			<Card aria-labelledby="roles-intro-title" className="p-4 md:p-5">
				<h2 id="roles-intro-title" className="flex items-center gap-2 text-base font-semibold text-ink">
					<ShieldCheck aria-hidden className="size-[18px] text-brand" />
					How roles work
				</h2>
				<p className="mt-1 text-sm text-ink-3">
					Each sign-in has a role. When someone tries an action their role lacks, Kasira asks for the PIN of a manager or owner who has it, and records who approved.
				</p>
				<ul className="mt-4 grid gap-3 md:grid-cols-3">
					{summaries.map((item) => (
						<li key={item.role} className="rounded-lg border border-line p-3.5">
							<div className="flex items-center justify-between gap-2">
								<Badge tone={ROLE_TONE[item.role]}>{ROLE_LABEL[item.role]}</Badge>
								<span className="money text-[13px] text-ink-3">
									{num(count(item.role))} of {num(ALL_PERMISSIONS.length)}
								</span>
							</div>
							<p className="mt-2 text-sm text-ink-2">{item.text}</p>
						</li>
					))}
				</ul>
			</Card>

			<Card aria-labelledby="roles-matrix-title">
				<form onSubmit={submit} noValidate>
					<CardHeader
						id="roles-matrix-title"
						title="Permissions matrix"
						icon={KeyRound}
						description="Tick what each role may do without asking for a PIN"
						action={
							<Button size="sm" variant="ghost" icon={RotateCcw} disabled={isDefault} onClick={() => setDraft({ manager: DEFAULT_CONFIG.permissions.manager, cashier: DEFAULT_CONFIG.permissions.cashier })}>
								<span className="hidden sm:inline">Restore defaults</span>
								<span className="sm:hidden">Defaults</span>
							</Button>
						}
					/>
					{md ? (
						<div className="scrollbar-thin mt-4 overflow-x-auto">
							<table className="w-full min-w-[36rem] border-collapse text-sm">
								<caption className="sr-only">Permissions for each role</caption>
								<thead>
									<tr className="border-y border-line bg-slate-50/80">
										<th scope="col" className="h-14 pr-3 pl-5 text-left text-[13px] font-semibold text-ink-3">
											Permission
										</th>
										{ROLES.map((role) => (
											<th key={role} scope="col" className="w-28 px-2 text-center xl:w-36">
												<span className="flex flex-col items-center gap-0.5">
													<span className="inline-flex items-center gap-1 text-sm font-semibold text-ink">
														{role === "owner" && <Lock aria-hidden className="size-3.5 text-ink-3" />}
														{ROLE_LABEL[role]}
													</span>
													<span className="money text-xs font-medium text-ink-3">
														{num(count(role))} of {num(ALL_PERMISSIONS.length)}
													</span>
												</span>
											</th>
										))}
									</tr>
								</thead>
								{GROUPS.map((group) => (
									<tbody key={group}>
										<tr>
											<th scope="colgroup" colSpan={4} className="border-b border-line bg-white pt-4 pb-2 pl-5 text-left text-xs font-semibold tracking-[0.06em] text-ink-3 uppercase">
												{group}
											</th>
										</tr>
										{ALL_PERMISSIONS.filter((item) => item.group === group).map((item) => (
											<tr key={item.key} className="border-b border-line transition-colors hover:bg-slate-50/70">
												<th scope="row" className="py-1 pr-3 pl-5 text-left font-normal">
													<span className="block text-[15px] text-ink">{item.label}</span>
												</th>
												{ROLES.map((role) => (
													<td key={role} className="px-2 text-center">
														<Checkbox
															hideLabel
															label={`${ROLE_LABEL[role]}: ${item.label}`}
															checked={has(role, item.key)}
															disabled={role === "owner"}
															onChange={(value) => role !== "owner" && set(role, item.key, value)}
															className="justify-center"
														/>
													</td>
												))}
											</tr>
										))}
									</tbody>
								))}
							</table>
							<p className="flex items-center gap-1.5 px-5 pt-3 text-[13px] text-ink-3">
								<Lock aria-hidden className="size-3.5" />
								The owner column is locked on: the owner always keeps every permission.
							</p>
						</div>
					) : (
						<div className="mt-4 px-4">
							<Segmented
								label="Role to edit"
								value={view}
								onChange={setView}
								size="lg"
								className="w-full"
								options={ROLES.map((role) => ({ value: role, label: ROLE_LABEL[role] }))}
							/>
							<p className="money mt-2 text-[13px] text-ink-3">
								{ROLE_LABEL[view]} has {num(count(view))} of {num(ALL_PERMISSIONS.length)} permissions
							</p>
							{view === "owner" && (
								<p className="mt-3 flex items-start gap-2 rounded-lg bg-slate-50 p-3 text-sm text-ink-2">
									<Lock aria-hidden className="mt-0.5 size-4 shrink-0 text-ink-3" />
									The owner always keeps every permission, so these are locked on.
								</p>
							)}
							{GROUPS.map((group) => (
								<div key={group} className="mt-4">
									<h3 className="text-xs font-semibold tracking-[0.06em] text-ink-3 uppercase">{group}</h3>
									<ul className="mt-1 divide-y divide-line">
										{ALL_PERMISSIONS.filter((item) => item.group === group).map((item) => (
											<li key={item.key}>
												<Checkbox
													label={item.label}
													checked={has(view, item.key)}
													disabled={view === "owner"}
													onChange={(value) => view !== "owner" && set(view, item.key, value)}
													className="w-full py-1"
												/>
											</li>
										))}
									</ul>
								</div>
							))}
						</div>
					)}
					<div className="mt-4">
						<FormFooter
							dirty={dirty}
							saving={saving}
							saveLabel="Save permissions"
							onDiscard={() => setDraft(initial)}
							note={losingSettings ? <span className="font-medium text-warn">Saving removes your own access to Settings</span> : undefined}
						/>
					</div>
				</form>
			</Card>
		</div>
	);
}
