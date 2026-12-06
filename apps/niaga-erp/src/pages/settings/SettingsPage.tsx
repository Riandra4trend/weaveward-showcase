import clsx from "clsx";
import { Building2, Check, Database, Lock, Minus, Percent, RotateCcw, ShieldCheck, UserRound } from "lucide-react";
import { type FormEvent, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router";
import { updateSettings } from "../../db/actions";
import { ROLE_LABEL, USERS } from "../../db/catalog";
import { resetDemoData } from "../../db/seed";
import type { Role, Series, Settings, User } from "../../db/types";
import { PPN_RATE } from "../../lib/calc";
import { fmtDate, TODAY } from "../../lib/dates";
import { counterKey, DEFAULT_PREFIXES, docNumber, SERIES_LABEL } from "../../lib/domain";
import { num, pct, rp } from "../../lib/format";
import { commission } from "../../lib/metrics";
import { ALL_PERMISSIONS, PERMISSION_LABEL, rolesFor } from "../../lib/permissions";
import type { Tone } from "../../lib/status";
import { useGuard } from "../../state/guard";
import { useSession } from "../../state/session";
import { useStore } from "../../state/store";
import { Button } from "../../ui/Button";
import { Chip } from "../../ui/Chip";
import { Dialog } from "../../ui/Dialog";
import { Field, Input, Textarea } from "../../ui/Field";
import { Avatar, Card, CardHeader, KeyValues, PageHeader, TabLinks, td, th } from "../../ui/kit";
import { useToast } from "../../ui/Toast";

const TABS = ["numbering", "approvals", "users", "data"] as const;
const ROLES: Role[] = ["director", "admin", "finance", "sales"];
const ROLE_TONE: Record<Role, Tone> = { director: "progress", admin: "info", finance: "ok", sales: "hold" };
const SERIES_KEYS = Object.keys(SERIES_LABEL) as Series[];

export function SettingsPage() {
	const { tab } = useParams();
	const { allowed } = useGuard();
	if (tab !== undefined && !(TABS as readonly string[]).includes(tab)) return <Navigate to="/settings" replace />;
	const editable = allowed("settings");
	return (
		<div className="space-y-5 md:space-y-6">
			<PageHeader title="Settings" description="Company details, document numbering, approval rules, roles and the demo dataset." />
			<TabLinks
				label="Settings"
				tabs={[
					{ to: "/settings", label: "Company", end: true },
					{ to: "/settings/numbering", label: "Numbering and tax" },
					{ to: "/settings/approvals", label: "Approval rules" },
					{ to: "/settings/users", label: "Users and roles" },
					{ to: "/settings/data", label: "Demo data" },
				]}
			/>
			{tab === "numbering" ? (
				<NumberingTab editable={editable} />
			) : tab === "approvals" ? (
				<ApprovalsTab editable={editable} />
			) : tab === "users" ? (
				<UsersTab />
			) : tab === "data" ? (
				<DataTab />
			) : (
				<CompanyTab editable={editable} />
			)}
		</div>
	);
}

/* Shared */

function useSignIn() {
	const { setRole } = useSession();
	const toast = useToast();
	return (user: User) => {
		setRole(user.role);
		toast.info(`Signed in as ${user.name}`, `${user.title}. The menus and permissions now follow this role.`);
	};
}

function ReadOnlyNote() {
	const { role } = useSession();
	const signIn = useSignIn();
	const admin = USERS.find((user) => user.role === "admin");
	return (
		<div className="flex flex-col gap-3 rounded-xl bg-hold-50 px-4 py-3 ring-1 ring-inset ring-hold-200 md:flex-row md:items-center">
			<Lock className="hidden size-5 shrink-0 text-hold-700 md:block" aria-hidden />
			<p className="flex-1 text-hold-800">
				Read only. Only the Admin can change these settings; you are signed in as {ROLE_LABEL[role]}.
			</p>
			{admin && (
				<Button size="sm" variant="secondary" icon={<ShieldCheck className="size-4" aria-hidden />} onClick={() => signIn(admin)}>
					Sign in as {admin.name.split(" ")[0]} (Admin)
				</Button>
			)}
		</div>
	);
}

function SaveBar({ dirty, saving, editable, onDiscard, label }: { dirty: boolean; saving: boolean; editable: boolean; onDiscard: () => void; label: string }) {
	if (!editable) return null;
	return (
		<div className="flex flex-col-reverse gap-2 border-t border-ink-100 px-4 py-3 md:flex-row md:items-center md:justify-end md:px-5">
			<p className="text-sm text-ink-600 md:mr-auto">{dirty ? "You have unsaved changes" : "All changes saved"}</p>
			<Button variant="ghost" onClick={onDiscard} disabled={!dirty || saving}>
				Discard changes
			</Button>
			<Button variant="primary" type="submit" loading={saving} disabled={!dirty}>
				{label}
			</Button>
		</div>
	);
}

/** Runs a settings write behind the settings permission with a toast, and tracks the busy state. */
function useSettingsSave() {
	const { guard } = useGuard();
	const toast = useToast();
	const [saving, setSaving] = useState(false);
	const save = (patch: Partial<Omit<Settings, "id">>, title: string, body: string) =>
		guard("settings", () => {
			setSaving(true);
			void toast.run(() => updateSettings(patch), title, body).finally(() => setSaving(false));
		});
	return { saving, save };
}

/* Company */

type CompanyForm = Settings["company"];

function CompanyTab({ editable }: { editable: boolean }) {
	const { settings } = useStore();
	const { saving, save } = useSettingsSave();
	const [form, setForm] = useState<CompanyForm>(settings.company);
	const [errors, setErrors] = useState<Partial<Record<keyof CompanyForm, string>>>({});
	const dirty = (Object.keys(form) as (keyof CompanyForm)[]).some((key) => form[key] !== settings.company[key]);
	const update = (key: keyof CompanyForm, value: string) => setForm((current) => ({ ...current, [key]: value }));

	const submit = (event: FormEvent) => {
		event.preventDefault();
		const next: CompanyForm = { name: form.name.trim(), npwp: form.npwp.trim(), address: form.address.trim(), phone: form.phone.trim(), email: form.email.trim(), bank: form.bank.trim() };
		const found: Partial<Record<keyof CompanyForm, string>> = {};
		if (!next.name) found.name = "Enter the legal company name";
		if (!next.address) found.address = "Enter the address printed on documents";
		if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(next.email)) found.email = "Enter an email address like finance@company.example";
		setErrors(found);
		if (Object.keys(found).length) return;
		setForm(next);
		save({ company: next }, "Company details saved", "Letterheads on quotations, invoices and statements now use these details.");
	};

	const fields: { key: keyof CompanyForm; label: string; hint?: string; type?: string; wide?: boolean }[] = [
		{ key: "name", label: "Legal name", wide: true },
		{ key: "npwp", label: "NPWP (tax ID)", hint: "Sample number for the demo, not a registered taxpayer" },
		{ key: "phone", label: "Phone", type: "tel" },
		{ key: "email", label: "Finance email", type: "email" },
		{ key: "bank", label: "Bank account for payments", hint: "Printed on invoices and statements" },
	];

	return (
		<div className="space-y-4">
			{!editable && <ReadOnlyNote />}
			<div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_24rem] xl:items-start">
				<Card>
					<form onSubmit={submit} noValidate>
						<CardHeader title="Company details" subtitle="Used on the letterhead of every printed document" />
						<div className="grid gap-4 p-4 md:grid-cols-2 md:p-5">
							{fields.map((field) => (
								<Field key={field.key} label={field.label} hint={field.hint} error={errors[field.key]} className={field.wide ? "md:col-span-2" : undefined}>
									{(props) => <Input {...props} type={field.type ?? "text"} value={form[field.key]} disabled={!editable} onChange={(event) => update(field.key, event.target.value)} />}
								</Field>
							))}
							<Field label="Address" error={errors.address} className="md:col-span-2">
								{(props) => <Textarea {...props} rows={3} value={form.address} disabled={!editable} onChange={(event) => update("address", event.target.value)} />}
							</Field>
						</div>
						<SaveBar
							dirty={dirty}
							saving={saving}
							editable={editable}
							label="Save company details"
							onDiscard={() => {
								setForm(settings.company);
								setErrors({});
							}}
						/>
					</form>
				</Card>
				<Card as="aside" aria-label="Letterhead preview">
					<CardHeader title="Letterhead preview" subtitle="Live, as printed on A4 documents" />
					<div className="m-4 rounded-lg border border-ink-200 bg-white p-4 md:m-5">
						<div className="flex items-start gap-3 border-b-2 border-primary-800 pb-3">
							<span className="grid size-10 shrink-0 place-items-center rounded-md bg-primary-800 text-white">
								<Building2 className="size-5" aria-hidden />
							</span>
							<div className="min-w-0">
								<p className="font-semibold text-ink-900">{form.name || "Company name"}</p>
								<p className="text-sm text-ink-600">{form.address}</p>
							</div>
						</div>
						<KeyValues
							className="mt-3"
							columns={1}
							items={[
								{ label: "NPWP", value: form.npwp },
								{ label: "Phone and email", value: `${form.phone}, ${form.email}` },
								{ label: "Pay to", value: form.bank },
							]}
						/>
					</div>
				</Card>
			</div>
		</div>
	);
}

/* Numbering and tax */

const PREFIX_PATTERN = /^[A-Z0-9][A-Z0-9-]{0,11}$/;

function NumberingTab({ editable }: { editable: boolean }) {
	const { settings } = useStore();
	const { saving, save } = useSettingsSave();
	const [prefixes, setPrefixes] = useState<Record<Series, string>>(settings.prefixes);
	const dirty = SERIES_KEYS.some((series) => prefixes[series] !== settings.prefixes[series]);

	const errors: Partial<Record<Series, string>> = {};
	for (const series of SERIES_KEYS) {
		const value = prefixes[series];
		if (!PREFIX_PATTERN.test(value)) errors[series] = "Use 1 to 12 capital letters, digits or hyphens";
		else if (SERIES_KEYS.some((other) => other !== series && prefixes[other] === value)) errors[series] = "Already used by another series";
	}
	const valid = Object.keys(errors).length === 0;

	const submit = (event: FormEvent) => {
		event.preventDefault();
		if (!valid) return;
		save({ prefixes }, "Numbering saved", "New documents use the updated prefixes; existing numbers stay as issued.");
	};

	return (
		<div className="space-y-4">
			{!editable && <ReadOnlyNote />}
			<div className="grid gap-5 xl:grid-cols-[22rem_minmax(0,1fr)] xl:items-start">
				<div className="grid gap-5 md:grid-cols-2 xl:grid-cols-1">
					<Card>
						<CardHeader title="PPN (VAT)" subtitle="Read only" action={<Percent className="size-5 text-primary-700" aria-hidden />} />
						<div className="p-4 md:p-5">
							<p className="num text-hero font-semibold text-ink-900">{pct(PPN_RATE, 0)}</p>
							<p className="mt-2 text-ink-700">
								Every quotation, order, invoice and credit note shows the tax base (DPP) and PPN separately. PPN is charged on the DPP after line and header discounts; revenue and margin reports use the DPP only.
							</p>
						</div>
					</Card>
					<Card>
						<CardHeader title="Tax invoice series" subtitle="Faktur pajak numbering" />
						<div className="space-y-2 p-4 text-ink-700 md:p-5">
							<p>
								TX-DEMO is a clearly fictional sample series, not issued by DJP. Tax invoice numbers run per year, while every other series restarts each month.
							</p>
							<p className="num text-sm text-ink-600">Next tax invoice: {docNumber("TAX", settings.prefixes.TAX, TODAY, (settings.counters[counterKey("TAX", TODAY)] ?? 0) + 1)}</p>
						</div>
					</Card>
				</div>

				<Card>
					<form onSubmit={submit} noValidate>
						<CardHeader title="Document series" subtitle={`Next numbers for ${fmtDate(TODAY).slice(3)}. Changing a prefix keeps the running sequence.`} />
						<div className="mt-3 hidden grid-cols-[minmax(0,1fr)_10rem_6rem_minmax(0,13rem)] gap-3 border-y border-ink-200 bg-ink-50 px-5 py-2.5 text-xs font-semibold uppercase tracking-wide text-ink-600 md:grid">
							<span>Document</span>
							<span>Prefix</span>
							<span className="text-right">Next</span>
							<span>Example</span>
						</div>
						<ul className="mt-3 divide-y divide-ink-100 border-t border-ink-100 md:mt-0 md:border-t-0">
							{SERIES_KEYS.map((series) => {
								const next = (settings.counters[counterKey(series, TODAY)] ?? 0) + 1;
								const error = errors[series];
								return (
									<li key={series} className="grid grid-cols-2 items-start gap-x-3 gap-y-2 px-4 py-3 md:grid-cols-[minmax(0,1fr)_10rem_6rem_minmax(0,13rem)] md:items-center md:px-5">
										<div className="col-span-2 min-w-0 md:col-span-1">
											<p className="font-medium text-ink-900">{SERIES_LABEL[series]}</p>
											<p className="text-sm text-ink-600">
												{series === "TAX" ? "Resets yearly" : "Resets monthly"}, default {DEFAULT_PREFIXES[series]}
											</p>
										</div>
										<div className="min-w-0">
											<label htmlFor={`prefix-${series}`} className="mb-1 block text-sm font-medium text-ink-800 md:sr-only">
												{SERIES_LABEL[series]} prefix
											</label>
											<Input
												id={`prefix-${series}`}
												value={prefixes[series]}
												disabled={!editable}
												aria-invalid={error ? true : undefined}
												aria-describedby={error ? `prefix-${series}-error` : undefined}
												className="num uppercase"
												maxLength={12}
												onChange={(event) => setPrefixes((current) => ({ ...current, [series]: event.target.value.toUpperCase() }))}
											/>
											{error && (
												<p id={`prefix-${series}-error`} className="mt-1 text-sm text-bad-700">
													{error}
												</p>
											)}
										</div>
										<p className="num self-end pb-2.5 text-right text-ink-700 md:self-auto md:pb-0">
											<span className="text-sm text-ink-600 md:hidden">Next </span>
											{num(next)}
										</p>
										<p className="num col-span-2 truncate rounded-md bg-ink-50 px-2.5 py-1.5 font-medium text-ink-900 ring-1 ring-inset ring-ink-200 md:col-span-1">
											{docNumber(series, PREFIX_PATTERN.test(prefixes[series]) ? prefixes[series] : settings.prefixes[series], TODAY, next)}
										</p>
									</li>
								);
							})}
						</ul>
						<SaveBar dirty={dirty} saving={saving} editable={editable} label="Save numbering" onDiscard={() => setPrefixes(settings.prefixes)} />
					</form>
				</Card>
			</div>
		</div>
	);
}

/* Approval rules */

function NumberField({ label, hint, value, onChange, disabled, error, step = 0.5, max = 100 }: { label: string; hint?: string; value: string; onChange: (value: string) => void; disabled: boolean; error?: string; step?: number; max?: number }) {
	return (
		<Field label={label} hint={hint} error={error}>
			{(props) => (
				<div className="relative">
					<Input {...props} type="number" inputMode="decimal" min={0} max={max} step={step} value={value} disabled={disabled} className="num pr-9 text-right" onChange={(event) => onChange(event.target.value)} />
					<span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-500">%</span>
				</div>
			)}
		</Field>
	);
}

function RoleChecks({ legend, hint, value, onChange, disabled, error }: { legend: string; hint: string; value: Role[]; onChange: (value: Role[]) => void; disabled: boolean; error?: string }) {
	return (
		<fieldset className="min-w-0">
			<legend className="text-sm font-medium text-ink-800">{legend}</legend>
			<p className="mt-0.5 text-sm text-ink-600">{hint}</p>
			<div className="mt-2 grid grid-cols-2 gap-2">
				{ROLES.map((role) => {
					const checked = value.includes(role);
					return (
						<label
							key={role}
							className={clsx(
								"flex min-h-11 cursor-pointer items-center gap-2.5 rounded-md px-3 ring-1 ring-inset transition-colors duration-150 md:min-h-9",
								checked ? "bg-primary-50 ring-primary-200" : "bg-white ring-ink-200 hover:bg-ink-50",
								disabled && "cursor-default opacity-80",
							)}
						>
							<input
								type="checkbox"
								className="size-4 accent-primary-800"
								checked={checked}
								disabled={disabled}
								onChange={() => onChange(checked ? value.filter((item) => item !== role) : ROLES.filter((item) => item === role || value.includes(item)))}
							/>
							<span className="text-ink-900">{ROLE_LABEL[role]}</span>
						</label>
					);
				})}
			</div>
			{error && <p className="mt-1.5 text-sm text-bad-700">{error}</p>}
		</fieldset>
	);
}

interface ApprovalForm {
	discountPct: string;
	discountApprovers: Role[];
	creditApprovers: Role[];
	floorPct: string;
	baseRate: string;
	acceleratedRate: string;
}

function approvalForm(settings: Settings): ApprovalForm {
	return {
		discountPct: String(settings.approval.discountPct),
		discountApprovers: settings.approval.discountApprovers,
		creditApprovers: settings.approval.creditApprovers,
		floorPct: String(settings.commission.floorPct),
		baseRate: String(settings.commission.baseRate),
		acceleratedRate: String(settings.commission.acceleratedRate),
	};
}

function ApprovalsTab({ editable }: { editable: boolean }) {
	const { settings } = useStore();
	const { saving, save } = useSettingsSave();
	const [form, setForm] = useState<ApprovalForm>(() => approvalForm(settings));
	const [submitted, setSubmitted] = useState(false);
	const saved = approvalForm(settings);
	const dirty = JSON.stringify(form) !== JSON.stringify(saved);
	const set = <K extends keyof ApprovalForm>(key: K, value: ApprovalForm[K]) => setForm((current) => ({ ...current, [key]: value }));

	const discount = Number(form.discountPct);
	const floor = Number(form.floorPct);
	const base = Number(form.baseRate);
	const accelerated = Number(form.acceleratedRate);
	const errors: Partial<Record<keyof ApprovalForm, string>> = {};
	if (form.discountPct === "" || !(discount > 0 && discount <= 100)) errors.discountPct = "Enter a percentage above 0 and up to 100";
	if (!form.discountApprovers.length) errors.discountApprovers = "Choose at least one role";
	if (!form.creditApprovers.length) errors.creditApprovers = "Choose at least one role";
	if (form.floorPct === "" || !(floor >= 0 && floor < 100)) errors.floorPct = "Enter a percentage from 0 to 99";
	if (form.baseRate === "" || !(base >= 0 && base <= 20)) errors.baseRate = "Enter a rate from 0 to 20";
	if (form.acceleratedRate === "" || !(accelerated >= base && accelerated <= 20)) errors.acceleratedRate = "Must be at least the base rate and at most 20";
	const shown: typeof errors = submitted ? errors : {};
	const draft: Settings = { ...settings, commission: { floorPct: floor, baseRate: base, acceleratedRate: accelerated } };

	const submit = (event: FormEvent) => {
		event.preventDefault();
		setSubmitted(true);
		if (Object.keys(errors).length) return;
		save(
			{
				approval: { discountPct: discount, discountApprovers: form.discountApprovers, creditApprovers: form.creditApprovers },
				commission: { floorPct: floor, baseRate: base, acceleratedRate: accelerated },
			},
			"Approval rules saved",
			"New orders and the commission figures on Targets use the updated rules.",
		);
	};

	return (
		<div className="space-y-4">
			{!editable && <ReadOnlyNote />}
			<form onSubmit={submit} noValidate>
				<div className="grid gap-5 lg:grid-cols-2 lg:items-start">
					<Card>
						<CardHeader title="Discount approval" subtitle="Orders above the threshold wait for approval before stock is reserved" />
						<div className="space-y-5 p-4 md:p-5">
							<div className="md:max-w-60">
								<NumberField
									label="Approval threshold"
									hint="Largest combined line and header discount allowed without approval"
									value={form.discountPct}
									onChange={(value) => set("discountPct", value)}
									disabled={!editable}
									error={shown.discountPct}
								/>
							</div>
							<RoleChecks
								legend="Roles that approve discounts"
								hint="Shown an approval queue and the Approve button on held orders"
								value={form.discountApprovers}
								onChange={(value) => set("discountApprovers", value)}
								disabled={!editable}
								error={shown.discountApprovers}
							/>
						</div>
					</Card>

					<Card>
						<CardHeader title="Credit check" subtitle="Runs when an order is confirmed" />
						<div className="space-y-5 p-4 md:p-5">
							<div className="rounded-lg bg-ink-50 p-3.5 ring-1 ring-inset ring-ink-200">
								<p className="font-medium text-ink-900">Outstanding receivables + uninvoiced open orders + this order, compared with the credit limit</p>
								<p className="mt-1.5 text-sm text-ink-700">
									Amounts include PPN. When the total exceeds the limit the order goes on credit hold until a permitted role releases it. Cash on delivery customers have no limit and skip the check.
								</p>
							</div>
							<RoleChecks
								legend="Roles that release credit holds"
								hint="They see the Release button on orders on credit hold"
								value={form.creditApprovers}
								onChange={(value) => set("creditApprovers", value)}
								disabled={!editable}
								error={shown.creditApprovers}
							/>
						</div>
					</Card>

					<Card className="lg:col-span-2">
						<CardHeader title="Sales commission" subtitle="Applied per salesperson per month on invoiced revenue less credit notes" />
						<div className="grid gap-4 p-4 md:grid-cols-3 md:p-5">
							<NumberField label="Floor, % of target" hint="No commission below this achievement" value={form.floorPct} onChange={(value) => set("floorPct", value)} disabled={!editable} error={shown.floorPct} step={1} />
							<NumberField label="Base rate" hint="From the floor up to 100% of target" value={form.baseRate} onChange={(value) => set("baseRate", value)} disabled={!editable} error={shown.baseRate} step={0.1} max={20} />
							<NumberField label="Accelerated rate" hint="On all revenue once the target is reached" value={form.acceleratedRate} onChange={(value) => set("acceleratedRate", value)} disabled={!editable} error={shown.acceleratedRate} step={0.1} max={20} />
						</div>
						<p className="px-4 pb-4 text-sm text-ink-600 md:px-5">
							{errors.floorPct || errors.baseRate || errors.acceleratedRate
								? "Fix the rates above to see an example. "
								: `Example on a Rp 500 jt target: Rp 450 jt (90%) earns ${rp(commission(450e6, 500e6, draft).amount)}, Rp 520 jt (104%) earns ${rp(commission(520e6, 500e6, draft).amount)}. `}
							See the effect on the{" "}
							<Link to="/targets" className="font-medium text-primary-800 hover:underline">
								targets page
							</Link>
							.
						</p>
						<SaveBar
							dirty={dirty}
							saving={saving}
							editable={editable}
							label="Save approval rules"
							onDiscard={() => {
								setForm(approvalForm(settings));
								setSubmitted(false);
							}}
						/>
					</Card>
				</div>
			</form>
		</div>
	);
}

/* Users and roles */

function UsersTab() {
	const { settings } = useStore();
	const { role } = useSession();
	const signIn = useSignIn();

	const signInButton = (user: User, className?: string) =>
		user.role === role ? (
			<Chip tone="ok" className={className}>
				Signed in
			</Chip>
		) : (
			<Button size="sm" variant="secondary" icon={<UserRound className="size-4" aria-hidden />} className={className} onClick={() => signIn(user)}>
				Sign in as {user.name.split(" ")[0]}
			</Button>
		);

	return (
		<div className="space-y-5">
			<Card className="min-w-0 overflow-hidden">
				<CardHeader title="Users" subtitle="One demo user per role. Switching role changes menus, scoping and what each button allows." />
				<ul className="mt-3 divide-y divide-ink-100 border-t border-ink-100 md:hidden">
					{USERS.map((user) => (
						<li key={user.role} className={clsx("space-y-3 px-4 py-3", user.role === role && "bg-primary-50/60")}>
							<div className="flex items-center gap-3">
								<Avatar name={user.name} className="size-10" />
								<div className="min-w-0 flex-1">
									<p className="font-medium text-ink-900">{user.name}</p>
									<p className="text-sm text-ink-600">{user.title}</p>
								</div>
								<Chip tone={ROLE_TONE[user.role]}>{ROLE_LABEL[user.role]}</Chip>
							</div>
							<p className="truncate text-sm text-ink-600">{user.email}</p>
							{user.role === role ? <p className="text-sm font-medium text-ok-700">You are signed in as this user</p> : signInButton(user, "w-full")}
						</li>
					))}
				</ul>
				<div className="scroll-thin relative mt-3 hidden overflow-x-auto md:block">
					<table className="w-full text-left">
						<thead>
							<tr>
								<th scope="col" className={th}>
									Name
								</th>
								<th scope="col" className={th}>
									Email
								</th>
								<th scope="col" className={th}>
									Role
								</th>
								<th scope="col" className={clsx(th, "text-right")}>
									<span className="sr-only">Sign in</span>
								</th>
							</tr>
						</thead>
						<tbody>
							{USERS.map((user) => (
								<tr key={user.role} className={clsx(user.role === role ? "bg-primary-50/60" : "hover:bg-ink-50/70")}>
									<td className={td}>
										<div className="flex items-center gap-2.5">
											<Avatar name={user.name} />
											<div>
												<p className="font-medium text-ink-900">
													{user.name}
													{user.role === role && <span className="ml-2 text-xs font-semibold uppercase tracking-wide text-primary-700">You</span>}
												</p>
												<p className="text-xs text-ink-600">{user.title}</p>
											</div>
										</div>
									</td>
									<td className={clsx(td, "text-ink-700")}>{user.email}</td>
									<td className={td}>
										<Chip tone={ROLE_TONE[user.role]}>{ROLE_LABEL[user.role]}</Chip>
									</td>
									<td className={clsx(td, "text-right")}>{signInButton(user)}</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			</Card>

			<Card className="min-w-0 overflow-hidden">
				<CardHeader
					title="Permission matrix"
					subtitle={
						<>
							Who may do what. Discount and credit approvers follow the <Link to="/settings/approvals" className="font-medium text-primary-800 hover:underline">approval rules</Link>.
						</>
					}
				/>
				<div className="scroll-thin relative mt-3 overflow-x-auto">
					<table className="w-full text-left">
						<thead>
							<tr>
								<th scope="col" className={clsx(th, "left-0 z-20 md:static")}>
									Permission
								</th>
								{ROLES.map((item) => (
									<th key={item} scope="col" className={clsx(th, "text-center", item === role && "text-primary-800")}>
										{ROLE_LABEL[item]}
									</th>
								))}
							</tr>
						</thead>
						<tbody>
							{ALL_PERMISSIONS.map((permission) => {
								const roles = rolesFor(permission, settings);
								return (
									<tr key={permission} className="hover:bg-ink-50/70">
										<th scope="row" className={clsx(td, "sticky left-0 z-[1] max-w-48 whitespace-normal! bg-white font-normal text-ink-900 md:static md:max-w-none")}>
											{PERMISSION_LABEL[permission]}
										</th>
										{ROLES.map((item) => (
											<td key={item} className={clsx(td, "text-center", item === role && "bg-primary-50/50")}>
												{roles.includes(item) ? (
													<span className="inline-grid size-6 place-items-center rounded-full bg-ok-100 text-ok-700">
														<Check className="size-4" aria-hidden />
														<span className="sr-only">Allowed</span>
													</span>
												) : (
													<span className="inline-grid size-6 place-items-center text-ink-300">
														<Minus className="size-4" aria-hidden />
														<span className="sr-only">Not allowed</span>
													</span>
												)}
											</td>
										))}
									</tr>
								);
							})}
						</tbody>
					</table>
				</div>
			</Card>
		</div>
	);
}

/* Demo data */

function DataTab() {
	const store = useStore();
	const toast = useToast();
	const navigate = useNavigate();
	const [open, setOpen] = useState(false);
	const [busy, setBusy] = useState(false);

	const documents: { label: string; count: number }[] = [
		{ label: "Quotations", count: store.quotations.length },
		{ label: "Sales orders", count: store.orders.length },
		{ label: "Delivery orders", count: store.deliveries.length },
		{ label: "Invoices", count: store.invoices.length },
		{ label: "Payments", count: store.payments.length },
		{ label: "Returns", count: store.returns.length },
		{ label: "Stock transfers", count: store.transfers.length },
	];
	const totalDocuments = documents.reduce((sum, item) => sum + item.count, 0);
	const master: { label: string; count: number }[] = [
		{ label: "Products (SKUs)", count: store.products.length },
		{ label: "Customers", count: store.customers.length },
		{ label: "Stock lots", count: store.lots.length },
		{ label: "Monthly targets", count: store.targets.length },
	];

	const reset = async () => {
		setBusy(true);
		const done = await toast.run(
			async () => {
				await resetDemoData();
				return true;
			},
			"Demo data reset",
			"Every document is back to the original dataset as of 15 Dec 2026.",
		);
		setBusy(false);
		if (done) {
			setOpen(false);
			navigate("/");
		}
	};

	return (
		<div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start">
			<Card>
				<CardHeader title="What this demo contains" action={<Database className="size-5 text-primary-700" aria-hidden />} />
				<div className="space-y-3 p-4 text-ink-700 md:p-5">
					<p>A generated, fictional tenant for PT Sinar Niaga Distribusi, built the same way on every reset:</p>
					<ul className="list-disc space-y-1.5 pl-5">
						<li>302 SKUs across beverages, snacks, household and personal care, stocked in Cikarang and Sidoarjo with expiry-dated lots</li>
						<li>180 B2B customers (minimarkets, grocery stores, horeca, wholesalers and sub-distributors) in four territories</li>
						<li>12 salespeople with monthly targets from August to December 2026</li>
						<li>About 2,800 documents dated 3 Aug to 15 Dec 2026: quotations, orders, deliveries, invoices, payments, returns and transfers</li>
					</ul>
					<p>Everything is stored only in this browser's IndexedDB. Nothing is sent to a server, and other visitors never see your changes.</p>
				</div>
			</Card>

			<div className="space-y-5">
				<Card>
					<CardHeader title="Live counts" subtitle={`${num(totalDocuments)} documents in this browser now`} />
					<div className="grid gap-px bg-ink-100 sm:grid-cols-2">
						<dl className="space-y-2 bg-white p-4 md:p-5">
							{master.map((item) => (
								<div key={item.label} className="flex items-baseline justify-between gap-3">
									<dt className="text-ink-600">{item.label}</dt>
									<dd className="num font-semibold text-ink-900">{num(item.count)}</dd>
								</div>
							))}
						</dl>
						<dl className="space-y-2 bg-white p-4 md:p-5">
							{documents.map((item) => (
								<div key={item.label} className="flex items-baseline justify-between gap-3">
									<dt className="text-ink-600">{item.label}</dt>
									<dd className="num font-semibold text-ink-900">{num(item.count)}</dd>
								</div>
							))}
						</dl>
					</div>
				</Card>

				<Card className="p-4 md:p-5">
					<h2 className="font-semibold text-ink-900">Start over</h2>
					<p className="mt-1 text-ink-700">Removes every change made in this browser and writes the original dataset again. Available to every role.</p>
					<Button variant="danger" className="mt-4" icon={<RotateCcw className="size-4" aria-hidden />} onClick={() => setOpen(true)}>
						Reset demo data
					</Button>
				</Card>
			</div>

			<Dialog
				open={open}
				onClose={() => !busy && setOpen(false)}
				size="sm"
				title="Reset demo data?"
				description="All quotations, orders, payments and settings you changed in this browser are replaced by the original dataset."
				footer={
					<>
						<Button variant="ghost" onClick={() => setOpen(false)} disabled={busy}>
							Keep my data
						</Button>
						<Button variant="primary" icon={<RotateCcw className="size-4" aria-hidden />} loading={busy} onClick={() => void reset()}>
							Reset and go to dashboard
						</Button>
					</>
				}
			>
				<p className="text-ink-700">Generating the dataset takes a few seconds. You will land on the dashboard when it is ready.</p>
			</Dialog>
		</div>
	);
}
