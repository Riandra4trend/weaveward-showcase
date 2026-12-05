import { createContext, useCallback, useContext, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { useNavigate } from "react-router";
import { createCompany, createContact, createDeal, createLead } from "../../db/actions";
import { INDUSTRIES, JAKARTA_CITIES, LEAD_SOURCES, SURABAYA_CITIES } from "../../db/catalog";
import { useCompanies, useContacts, useReps, useStages } from "../../db/hooks";
import type { ActivityType, Industry, LeadSource } from "../../db/types";
import { addDays, fromDateInput, toDateInput } from "../../lib/dates";
import { formatRupiah } from "../../lib/format";
import { useSession } from "../../state/session";
import { useToast } from "../../state/toast";
import { Button } from "../../ui/Button";
import { Dialog } from "../../ui/Dialog";
import { Field, Input, Select, Textarea } from "../../ui/forms";
import { LogActivityForm } from "../LogActivityForm";

export type CreateKind = "deal" | "lead" | "contact" | "company" | "activity";

export interface CreateDefaults {
	companyId?: string;
	dealId?: string;
	contactId?: string;
	stageId?: string;
	activityType?: ActivityType;
}

type Opener = (kind: CreateKind, defaults?: CreateDefaults) => void;

const CreateContext = createContext<Opener | null>(null);

export const CITIES = [...JAKARTA_CITIES, ...SURABAYA_CITIES].sort();
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Owns the New deal / lead / contact / company and Log activity dialogs used by pages and the command palette. */
export function CreateProvider({ children }: { children: ReactNode }) {
	const [state, setState] = useState<{ kind: CreateKind; defaults: CreateDefaults } | null>(null);
	const open = useCallback<Opener>((kind, defaults = {}) => setState({ kind, defaults }), []);
	const close = useCallback(() => setState(null), []);
	const value = useMemo(() => open, [open]);
	return (
		<CreateContext.Provider value={value}>
			{children}
			<NewDealDialog open={state?.kind === "deal"} defaults={state?.defaults ?? {}} onClose={close} />
			<NewLeadDialog open={state?.kind === "lead"} onClose={close} />
			<NewContactDialog open={state?.kind === "contact"} defaults={state?.defaults ?? {}} onClose={close} />
			<NewCompanyDialog open={state?.kind === "company"} onClose={close} />
			<Dialog open={state?.kind === "activity"} onClose={close} title={state?.defaults.activityType === "task" ? "New task" : "Log activity"} description="Saved to the timeline and the activities calendar.">
				<LogActivityForm
					key={state?.defaults.activityType}
					defaultType={state?.defaults.activityType ?? "call"}
					dealId={state?.defaults.dealId}
					contactId={state?.defaults.contactId}
					companyId={state?.defaults.companyId}
					onLogged={close}
					onCancel={close}
				/>
			</Dialog>
		</CreateContext.Provider>
	);
}

export function useCreate(): Opener {
	const open = useContext(CreateContext);
	if (!open) throw new Error("useCreate must be used inside CreateProvider");
	return open;
}

export function OwnerSelect({ value, onChange, allowUnassigned, id, ...aria }: { value: string; onChange: (id: string) => void; allowUnassigned?: boolean; id?: string; "aria-describedby"?: string; "aria-invalid"?: true; "aria-label"?: string }) {
	const reps = useReps();
	const { isRep, user } = useSession();
	return (
		<Select id={id} {...aria} value={value} onChange={(e) => onChange(e.target.value)} disabled={isRep}>
			{allowUnassigned ? <option value="">Unassigned</option> : null}
			{isRep && user ? <option value={user.id}>{user.name}</option> : null}
			{!isRep
				? ["t-jkt", "t-sby"].map((team) => (
						<optgroup key={team} label={team === "t-jkt" ? "Jakarta team" : "Surabaya team"}>
							{reps
								?.filter((r) => r.teamId === team)
								.map((r) => (
									<option key={r.id} value={r.id}>
										{r.name}
									</option>
								))}
						</optgroup>
					))
				: null}
		</Select>
	);
}

function NewDealDialog({ open, defaults, onClose }: { open: boolean; defaults: CreateDefaults; onClose: () => void }) {
	const { userId, isRep } = useSession();
	const companies = useCompanies();
	const contacts = useContacts();
	const stages = useStages();
	const navigate = useNavigate();
	const toast = useToast();
	const [form, setForm] = useState({ name: "", companyId: "", contactId: "", ownerId: "", stageId: "", value: "", closeDate: toDateInput(addDays(Date.now(), 45)), source: "Website" as LeadSource });
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [lastOpen, setLastOpen] = useState(false);
	if (open !== lastOpen) {
		setLastOpen(open);
		if (open) {
			const companyId = defaults.companyId ?? "";
			setForm({ name: "", companyId, contactId: "", ownerId: isRep ? userId : (companies?.find((c) => c.id === companyId)?.ownerId ?? "u-andi"), stageId: defaults.stageId ?? "s-new", value: "", closeDate: toDateInput(addDays(Date.now(), 45)), source: "Website" });
			setErrors({});
		}
	}
	const companyContacts = contacts?.filter((c) => c.companyId === form.companyId) ?? [];
	const set = (key: keyof typeof form, value: string) => setForm((f) => ({ ...f, [key]: value }));
	const amount = Number(form.value.replace(/\D/g, ""));

	const submit = async (event: FormEvent) => {
		event.preventDefault();
		const next: Record<string, string> = {};
		if (!form.name.trim()) next.name = "Give the deal a name, for example the project or product.";
		if (!form.companyId) next.companyId = "Choose the company this deal is with.";
		if (!amount) next.value = "Enter an estimated value in rupiah.";
		if (!form.closeDate) next.closeDate = "Pick an expected close date.";
		setErrors(next);
		if (Object.keys(next).length) return;
		const id = await createDeal({
			name: form.name.trim(),
			companyId: form.companyId,
			contactIds: form.contactId ? [form.contactId] : [],
			ownerId: form.ownerId || userId,
			stageId: form.stageId,
			value: amount,
			closeDate: fromDateInput(form.closeDate),
			source: form.source,
		});
		onClose();
		toast({ title: "Deal created", description: `${form.name.trim()}, ${formatRupiah(amount)}`, action: { label: "Open deal", onClick: () => navigate(`/deals/${id}`) } });
	};

	return (
		<Dialog
			open={open}
			onClose={onClose}
			title="New deal"
			description="Starts in the pipeline with the stage you choose. Add line items on the deal page."
			footer={
				<>
					<Button variant="ghost" onClick={onClose}>
						Cancel
					</Button>
					<Button variant="primary" type="submit" form="new-deal-form">
						Create deal
					</Button>
				</>
			}
		>
			<form id="new-deal-form" onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
				<Field label="Deal name" error={errors.name} className="sm:col-span-2">
					{(p) => <Input {...p} value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="Cloud ERP rollout, 40 users" data-autofocus />}
				</Field>
				<Field label="Company" error={errors.companyId}>
					{(p) => (
						<Select {...p} value={form.companyId} onChange={(e) => setForm((f) => ({ ...f, companyId: e.target.value, contactId: "", ownerId: isRep ? userId : (companies?.find((c) => c.id === e.target.value)?.ownerId ?? f.ownerId) }))}>
							<option value="">Choose a company</option>
							{companies?.map((c) => (
								<option key={c.id} value={c.id}>
									{c.name}
								</option>
							))}
						</Select>
					)}
				</Field>
				<Field label="Main contact" optional>
					{(p) => (
						<Select {...p} value={form.contactId} onChange={(e) => set("contactId", e.target.value)} disabled={!form.companyId}>
							<option value="">{form.companyId ? "No contact yet" : "Choose a company first"}</option>
							{companyContacts.map((c) => (
								<option key={c.id} value={c.id}>
									{c.firstName} {c.lastName}, {c.title}
								</option>
							))}
						</Select>
					)}
				</Field>
				<Field label="Estimated value (Rp)" error={errors.value} hint={amount ? formatRupiah(amount) : "Before PPN"}>
					{(p) => <Input {...p} inputMode="numeric" value={form.value} onChange={(e) => set("value", e.target.value.replace(/[^\d.]/g, ""))} placeholder="250000000" />}
				</Field>
				<Field label="Expected close" error={errors.closeDate}>
					{(p) => <Input {...p} type="date" value={form.closeDate} onChange={(e) => set("closeDate", e.target.value)} />}
				</Field>
				<Field label="Stage">
					{(p) => (
						<Select {...p} value={form.stageId} onChange={(e) => set("stageId", e.target.value)}>
							{stages
								?.filter((s) => s.kind === "open")
								.map((s) => (
									<option key={s.id} value={s.id}>
										{s.name} ({s.probability}%)
									</option>
								))}
						</Select>
					)}
				</Field>
				<Field label="Owner">{(p) => <OwnerSelect {...p} value={form.ownerId} onChange={(v) => set("ownerId", v)} />}</Field>
				<Field label="Source" className="sm:col-span-2">
					{(p) => (
						<Select {...p} value={form.source} onChange={(e) => set("source", e.target.value)}>
							{LEAD_SOURCES.map((s) => (
								<option key={s}>{s}</option>
							))}
						</Select>
					)}
				</Field>
			</form>
		</Dialog>
	);
}

function NewLeadDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
	const { userId, isRep } = useSession();
	const navigate = useNavigate();
	const toast = useToast();
	const blank = { firstName: "", lastName: "", title: "", companyName: "", industry: "Manufacturing" as Industry, city: "Jakarta", employees: "", email: "", phone: "", source: "Website" as LeadSource, ownerId: "", interest: "Cloud ERP", message: "" };
	const [form, setForm] = useState(blank);
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [lastOpen, setLastOpen] = useState(false);
	if (open !== lastOpen) {
		setLastOpen(open);
		if (open) {
			setForm({ ...blank, ownerId: isRep ? userId : "" });
			setErrors({});
		}
	}
	const set = (key: keyof typeof form, value: string) => setForm((f) => ({ ...f, [key]: value }));
	const submit = async (event: FormEvent) => {
		event.preventDefault();
		const next: Record<string, string> = {};
		if (!form.firstName.trim()) next.firstName = "Enter a first name.";
		if (!form.companyName.trim()) next.companyName = "Enter the company name.";
		if (!EMAIL.test(form.email.trim())) next.email = "Enter a valid email, for example nama@perusahaan.example.";
		if (form.employees && !/^\d+$/.test(form.employees)) next.employees = "Use a whole number.";
		setErrors(next);
		if (Object.keys(next).length) return;
		const id = await createLead({ ...form, firstName: form.firstName.trim(), lastName: form.lastName.trim(), companyName: form.companyName.trim(), email: form.email.trim(), employees: Number(form.employees) || 0 });
		onClose();
		toast({ title: "Lead added", description: `${form.firstName.trim()} ${form.lastName.trim()}, ${form.companyName.trim()}`, action: { label: "Open lead", onClick: () => navigate(`/leads/${id}`) } });
	};
	return (
		<Dialog
			open={open}
			onClose={onClose}
			size="lg"
			title="New lead"
			description="Scored automatically with your lead scoring rules."
			footer={
				<>
					<Button variant="ghost" onClick={onClose}>
						Cancel
					</Button>
					<Button variant="primary" type="submit" form="new-lead-form">
						Add lead
					</Button>
				</>
			}
		>
			<form id="new-lead-form" onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
				<Field label="First name" error={errors.firstName}>
					{(p) => <Input {...p} value={form.firstName} onChange={(e) => set("firstName", e.target.value)} autoComplete="off" data-autofocus />}
				</Field>
				<Field label="Last name" optional>
					{(p) => <Input {...p} value={form.lastName} onChange={(e) => set("lastName", e.target.value)} autoComplete="off" />}
				</Field>
				<Field label="Job title" optional>
					{(p) => <Input {...p} value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="Head of IT" />}
				</Field>
				<Field label="Company" error={errors.companyName}>
					{(p) => <Input {...p} value={form.companyName} onChange={(e) => set("companyName", e.target.value)} placeholder="PT Sinar Abadi Logistik" />}
				</Field>
				<Field label="Email" error={errors.email}>
					{(p) => <Input {...p} type="email" value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="nama@perusahaan.example" />}
				</Field>
				<Field label="Phone or WhatsApp" optional>
					{(p) => <Input {...p} type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+62 21 0..." />}
				</Field>
				<Field label="Industry">
					{(p) => (
						<Select {...p} value={form.industry} onChange={(e) => set("industry", e.target.value)}>
							{INDUSTRIES.map((i) => (
								<option key={i}>{i}</option>
							))}
						</Select>
					)}
				</Field>
				<Field label="City">
					{(p) => (
						<Select {...p} value={form.city} onChange={(e) => set("city", e.target.value)}>
							{CITIES.map((c) => (
								<option key={c}>{c}</option>
							))}
						</Select>
					)}
				</Field>
				<Field label="Employees" error={errors.employees} optional>
					{(p) => <Input {...p} inputMode="numeric" value={form.employees} onChange={(e) => set("employees", e.target.value)} placeholder="250" />}
				</Field>
				<Field label="Source">
					{(p) => (
						<Select {...p} value={form.source} onChange={(e) => set("source", e.target.value)}>
							{LEAD_SOURCES.map((s) => (
								<option key={s}>{s}</option>
							))}
						</Select>
					)}
				</Field>
				<Field label="Interested in">
					{(p) => (
						<Select {...p} value={form.interest} onChange={(e) => set("interest", e.target.value)}>
							{["Cloud ERP", "HRIS and payroll", "Endpoint security", "SD-WAN", "Cloud backup", "Document management", "Managed support"].map((i) => (
								<option key={i}>{i}</option>
							))}
						</Select>
					)}
				</Field>
				<Field label="Owner">{(p) => <OwnerSelect {...p} value={form.ownerId} onChange={(v) => set("ownerId", v)} allowUnassigned />}</Field>
				<Field label="First message" optional className="sm:col-span-2">
					{(p) => <Textarea {...p} rows={3} value={form.message} onChange={(e) => set("message", e.target.value)} placeholder="What did they ask for?" />}
				</Field>
			</form>
		</Dialog>
	);
}

function NewContactDialog({ open, defaults, onClose }: { open: boolean; defaults: CreateDefaults; onClose: () => void }) {
	const { userId } = useSession();
	const companies = useCompanies();
	const navigate = useNavigate();
	const toast = useToast();
	const [form, setForm] = useState({ firstName: "", lastName: "", title: "", companyId: "", email: "", phone: "", tags: "" });
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [lastOpen, setLastOpen] = useState(false);
	if (open !== lastOpen) {
		setLastOpen(open);
		if (open) {
			setForm({ firstName: "", lastName: "", title: "", companyId: defaults.companyId ?? "", email: "", phone: "", tags: "" });
			setErrors({});
		}
	}
	const set = (key: keyof typeof form, value: string) => setForm((f) => ({ ...f, [key]: value }));
	const submit = async (event: FormEvent) => {
		event.preventDefault();
		const next: Record<string, string> = {};
		if (!form.firstName.trim()) next.firstName = "Enter a first name.";
		if (!form.companyId) next.companyId = "Choose a company.";
		if (form.email && !EMAIL.test(form.email.trim())) next.email = "Enter a valid email address.";
		setErrors(next);
		if (Object.keys(next).length) return;
		const company = companies?.find((c) => c.id === form.companyId);
		const id = await createContact({
			companyId: form.companyId,
			firstName: form.firstName.trim(),
			lastName: form.lastName.trim(),
			title: form.title.trim(),
			email: form.email.trim(),
			phone: form.phone.trim(),
			ownerId: company?.ownerId ?? userId,
			tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
		});
		onClose();
		toast({ title: "Contact added", description: `${form.firstName.trim()} ${form.lastName.trim()}`, action: { label: "Open contact", onClick: () => navigate(`/contacts/${id}`) } });
	};
	return (
		<Dialog
			open={open}
			onClose={onClose}
			title="New contact"
			footer={
				<>
					<Button variant="ghost" onClick={onClose}>
						Cancel
					</Button>
					<Button variant="primary" type="submit" form="new-contact-form">
						Add contact
					</Button>
				</>
			}
		>
			<form id="new-contact-form" onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
				<Field label="First name" error={errors.firstName}>
					{(p) => <Input {...p} value={form.firstName} onChange={(e) => set("firstName", e.target.value)} data-autofocus />}
				</Field>
				<Field label="Last name" optional>
					{(p) => <Input {...p} value={form.lastName} onChange={(e) => set("lastName", e.target.value)} />}
				</Field>
				<Field label="Company" error={errors.companyId} className="sm:col-span-2">
					{(p) => (
						<Select {...p} value={form.companyId} onChange={(e) => set("companyId", e.target.value)}>
							<option value="">Choose a company</option>
							{companies?.map((c) => (
								<option key={c.id} value={c.id}>
									{c.name}
								</option>
							))}
						</Select>
					)}
				</Field>
				<Field label="Job title" optional>
					{(p) => <Input {...p} value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="IT Manager" />}
				</Field>
				<Field label="Email" error={errors.email} optional>
					{(p) => <Input {...p} type="email" value={form.email} onChange={(e) => set("email", e.target.value)} />}
				</Field>
				<Field label="Phone or WhatsApp" optional>
					{(p) => <Input {...p} type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+62 21 0..." />}
				</Field>
				<Field label="Tags" hint="Separate with commas" optional>
					{(p) => <Input {...p} value={form.tags} onChange={(e) => set("tags", e.target.value)} placeholder="Decision maker, Finance" />}
				</Field>
			</form>
		</Dialog>
	);
}

function NewCompanyDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
	const { userId, isRep } = useSession();
	const companies = useCompanies();
	const navigate = useNavigate();
	const toast = useToast();
	const blank = { name: "", industry: "Manufacturing" as Industry, city: "Jakarta", employees: "", website: "", phone: "", ownerId: "", tags: "" };
	const [form, setForm] = useState(blank);
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [lastOpen, setLastOpen] = useState(false);
	if (open !== lastOpen) {
		setLastOpen(open);
		if (open) {
			setForm({ ...blank, ownerId: isRep ? userId : "u-andi" });
			setErrors({});
		}
	}
	const set = (key: keyof typeof form, value: string) => setForm((f) => ({ ...f, [key]: value }));
	const submit = async (event: FormEvent) => {
		event.preventDefault();
		const next: Record<string, string> = {};
		const name = form.name.trim();
		if (!name) next.name = "Enter the company name.";
		else if (companies?.some((c) => c.name.toLowerCase() === name.toLowerCase())) next.name = "A company with this name already exists.";
		if (form.employees && !/^\d+$/.test(form.employees)) next.employees = "Use a whole number.";
		setErrors(next);
		if (Object.keys(next).length) return;
		const employees = Number(form.employees) || 0;
		const id = await createCompany({
			name,
			industry: form.industry,
			city: form.city,
			address: form.city,
			employees,
			website: form.website.trim(),
			phone: form.phone.trim(),
			ownerId: form.ownerId || userId,
			tags: [employees >= 1000 ? "Enterprise" : employees >= 200 ? "Mid-market" : "SMB", ...form.tags.split(",").map((t) => t.trim()).filter(Boolean)],
		});
		onClose();
		toast({ title: "Company added", description: name, action: { label: "Open company", onClick: () => navigate(`/companies/${id}`) } });
	};
	return (
		<Dialog
			open={open}
			onClose={onClose}
			title="New company"
			footer={
				<>
					<Button variant="ghost" onClick={onClose}>
						Cancel
					</Button>
					<Button variant="primary" type="submit" form="new-company-form">
						Add company
					</Button>
				</>
			}
		>
			<form id="new-company-form" onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
				<Field label="Company name" error={errors.name} className="sm:col-span-2">
					{(p) => <Input {...p} value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="PT Cahaya Prima Logistik" data-autofocus />}
				</Field>
				<Field label="Industry">
					{(p) => (
						<Select {...p} value={form.industry} onChange={(e) => set("industry", e.target.value)}>
							{INDUSTRIES.map((i) => (
								<option key={i}>{i}</option>
							))}
						</Select>
					)}
				</Field>
				<Field label="City">
					{(p) => (
						<Select {...p} value={form.city} onChange={(e) => set("city", e.target.value)}>
							{CITIES.map((c) => (
								<option key={c}>{c}</option>
							))}
						</Select>
					)}
				</Field>
				<Field label="Employees" error={errors.employees} optional>
					{(p) => <Input {...p} inputMode="numeric" value={form.employees} onChange={(e) => set("employees", e.target.value)} />}
				</Field>
				<Field label="Website" optional>
					{(p) => <Input {...p} value={form.website} onChange={(e) => set("website", e.target.value)} placeholder="perusahaan.example" />}
				</Field>
				<Field label="Phone" optional>
					{(p) => <Input {...p} type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+62 21 0..." />}
				</Field>
				<Field label="Account owner">{(p) => <OwnerSelect {...p} value={form.ownerId} onChange={(v) => set("ownerId", v)} />}</Field>
				<Field label="Tags" hint="Separate with commas" optional className="sm:col-span-2">
					{(p) => <Input {...p} value={form.tags} onChange={(e) => set("tags", e.target.value)} placeholder="Strategic, Multi-site" />}
				</Field>
			</form>
		</Dialog>
	);
}
