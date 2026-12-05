import clsx from "clsx";
import { Building, Handshake, TriangleExclamationPoint, UserRound } from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
import { useNavigate } from "react-router";
import { CITIES, OwnerSelect } from "../../components/create/CreateProvider";
import { convertLead, updateLead } from "../../db/actions";
import { INDUSTRIES, LEAD_SOURCES } from "../../db/catalog";
import { useCompanies, useStages } from "../../db/hooks";
import type { Industry, Lead, LeadSource } from "../../db/types";
import { fromDateInput, toDateInput } from "../../lib/dates";
import { formatRupiah } from "../../lib/format";
import { BANT_KEYS } from "../../lib/scoring";
import { useSession } from "../../state/session";
import { useToast } from "../../state/toast";
import { Button } from "../../ui/Button";
import { Dialog } from "../../ui/Dialog";
import { Field, Input, Select, Textarea } from "../../ui/forms";
import { EMAIL_PATTERN, LEAD_INTERESTS, LEAD_TIMEFRAMES, closeDateForTimeframe, leadName, shortCompanyName } from "./parts";

interface DialogProps {
	lead: Lead;
	open: boolean;
	onClose: () => void;
}

interface ConvertForm {
	mode: "new" | "existing";
	companyId: string;
	dealName: string;
	value: string;
	stageId: string;
	closeDate: string;
	ownerId: string;
}

interface EditForm {
	firstName: string;
	lastName: string;
	title: string;
	companyName: string;
	industry: string;
	city: string;
	employees: string;
	email: string;
	phone: string;
	source: string;
	interest: string;
	budgetEstimate: string;
	timeframe: string;
	message: string;
}

/** Turns a qualified lead into company, contact and deal in one step, then opens the deal. */
export function ConvertLeadDialog({ lead, open, onClose }: DialogProps) {
	const companies = useCompanies();
	const stages = useStages();
	const { userId, isRep } = useSession();
	const navigate = useNavigate();
	const toast = useToast();
	const openStages = (stages ?? []).filter((s) => s.kind === "open");
	const match = companies?.find((c) => c.search === lead.companyName.trim().toLowerCase() || shortCompanyName(c.name).toLowerCase() === shortCompanyName(lead.companyName).toLowerCase());

	const initial = (): ConvertForm => ({
		mode: match ? "existing" : "new",
		companyId: match?.id ?? "",
		dealName: `${lead.interest} for ${shortCompanyName(lead.companyName)}`,
		value: lead.budgetEstimate ? String(lead.budgetEstimate) : "",
		stageId: openStages[1]?.id ?? openStages[0]?.id ?? "",
		closeDate: toDateInput(closeDateForTimeframe(lead.timeframe)),
		ownerId: lead.ownerId || (isRep ? userId : "u-andi"),
	});
	const [form, setForm] = useState(initial);
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [busy, setBusy] = useState(false);
	const [lastOpen, setLastOpen] = useState(false);
	if (open !== lastOpen) {
		setLastOpen(open);
		if (open) {
			setForm(initial());
			setErrors({});
		}
	}
	const set = <K extends keyof ConvertForm>(key: K, value: ConvertForm[K]) => setForm((f) => ({ ...f, [key]: value }));

	const confirmed = BANT_KEYS.filter((k) => lead.bant[k]).length;
	const valueNumber = Number(form.value.replace(/[^\d]/g, ""));
	const stageName = openStages.find((s) => s.id === form.stageId)?.name ?? "the pipeline";
	const companyName = form.mode === "existing" ? (companies?.find((c) => c.id === form.companyId)?.name ?? "the selected company") : lead.companyName;

	const submit = async (event: FormEvent) => {
		event.preventDefault();
		const next: Record<string, string> = {};
		if (form.mode === "existing" && !form.companyId) next.companyId = "Choose the company this deal belongs to.";
		if (!form.dealName.trim()) next.dealName = "Give the deal a name.";
		if (!valueNumber) next.value = "Enter the expected value in rupiah, for example 250000000.";
		if (!form.stageId) next.stageId = "Choose a stage.";
		if (!form.closeDate) next.closeDate = "Pick an expected close date.";
		if (!form.ownerId) next.ownerId = "Choose who owns the deal.";
		setErrors(next);
		if (Object.keys(next).length) return;
		setBusy(true);
		try {
			const result = await convertLead(lead.id, {
				companyId: form.mode === "existing" ? form.companyId : null,
				dealName: form.dealName.trim(),
				value: valueNumber,
				stageId: form.stageId,
				closeDate: fromDateInput(form.closeDate),
				ownerId: form.ownerId,
			});
			onClose();
			toast({ title: "Lead converted to a deal", description: `${form.dealName.trim()} is now in ${stageName}.` });
			navigate(`/deals/${result.dealId}`);
		} catch (error) {
			toast({ title: "Could not convert the lead", description: error instanceof Error ? error.message : "Please try again.", tone: "error" });
		} finally {
			setBusy(false);
		}
	};

	return (
		<Dialog
			open={open}
			onClose={onClose}
			size="lg"
			title={`Convert ${leadName(lead)}`}
			description="Creates the contact and an open deal; the lead's calls and notes move to the deal timeline."
			footer={
				<>
					<Button variant="ghost" onClick={onClose}>
						Cancel
					</Button>
					<Button variant="primary" type="submit" form="convert-lead-form" icon={<Handshake aria-hidden />} disabled={busy}>
						{busy ? "Converting" : "Convert to deal"}
					</Button>
				</>
			}
		>
			<form id="convert-lead-form" onSubmit={submit} noValidate className="space-y-5">
				{confirmed < 2 ? (
					<p className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-warning-soft px-3.5 py-3 text-sm text-fg dark:border-amber-500/30">
						<TriangleExclamationPoint className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />
						<span>
							Only {confirmed} of 4 BANT items are confirmed. You can still convert, but deals from unqualified leads close less often.
						</span>
					</p>
				) : null}

				<fieldset>
					<legend className="mb-2 text-xs font-medium text-muted">Company</legend>
					<div className="grid gap-2 sm:grid-cols-2">
						<ModeOption checked={form.mode === "new"} onChange={() => set("mode", "new")} title="Create a new company" detail={`${lead.companyName}, ${lead.city}`} icon={<Building aria-hidden />} />
						<ModeOption
							checked={form.mode === "existing"}
							onChange={() => set("mode", "existing")}
							title="Link to an existing company"
							detail={match ? `Suggested: ${match.name}` : "Pick from your accounts"}
							icon={<UserRound aria-hidden />}
						/>
					</div>
					{form.mode === "existing" ? (
						<Field label="Existing company" error={errors.companyId} className="mt-3 animate-fade-in">
							{(p) => (
								<Select {...p} value={form.companyId} onChange={(e) => set("companyId", e.target.value)}>
									<option value="">Choose a company</option>
									{companies?.map((c) => (
										<option key={c.id} value={c.id}>
											{c.name}, {c.city}
										</option>
									))}
								</Select>
							)}
						</Field>
					) : null}
				</fieldset>

				<div className="grid gap-4 sm:grid-cols-2">
					<Field label="Deal name" error={errors.dealName} className="sm:col-span-2">
						{(p) => <Input {...p} value={form.dealName} onChange={(e) => set("dealName", e.target.value)} data-autofocus />}
					</Field>
					<Field label="Expected value" error={errors.value} hint={valueNumber ? `${formatRupiah(valueNumber)} before 11% PPN` : "Net value before PPN; line items can be added on the deal."}>
						{(p) => <Input {...p} inputMode="numeric" value={form.value} onChange={(e) => set("value", e.target.value)} placeholder="250000000" className="tabular-nums" />}
					</Field>
					<Field label="Stage" error={errors.stageId}>
						{(p) => (
							<Select {...p} value={form.stageId} onChange={(e) => set("stageId", e.target.value)}>
								{openStages.map((s) => (
									<option key={s.id} value={s.id}>
										{s.name} ({s.probability}%)
									</option>
								))}
							</Select>
						)}
					</Field>
					<Field label="Expected close" error={errors.closeDate} hint={`Lead said: ${lead.timeframe.toLowerCase()}`}>
						{(p) => <Input {...p} type="date" value={form.closeDate} onChange={(e) => set("closeDate", e.target.value)} />}
					</Field>
					<Field label="Deal owner" error={errors.ownerId}>
						{(p) => <OwnerSelect {...p} value={form.ownerId} onChange={(v) => set("ownerId", v)} />}
					</Field>
				</div>

				<div className="rounded-lg border border-line bg-sunken/60 p-4 text-sm">
					<p className="font-medium text-fg">What happens</p>
					<ul className="mt-2 space-y-1.5 text-muted">
						<li>
							{form.mode === "new" ? "New company" : "Linked to"} <span className="font-medium text-fg">{companyName}</span>
						</li>
						<li>
							New contact <span className="font-medium text-fg">{leadName(lead)}</span>
							{lead.title ? `, ${lead.title}` : ""}
						</li>
						<li>
							New deal in <span className="font-medium text-fg">{stageName}</span>
							{valueNumber ? (
								<>
									{" "}
									worth <span className="font-medium tabular-nums text-fg">{formatRupiah(valueNumber)}</span>
								</>
							) : null}
						</li>
						<li>Lead status becomes Converted</li>
					</ul>
				</div>
			</form>
		</Dialog>
	);
}

function ModeOption({ checked, onChange, title, detail, icon }: { checked: boolean; onChange: () => void; title: string; detail: string; icon: ReactNode }) {
	return (
		<label
			className={clsx(
				"flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors duration-150 focus-within:ring-3 focus-within:ring-brand-500/20",
				checked ? "border-brand-500 bg-brand-50/70 dark:border-brand-400 dark:bg-brand-500/10" : "border-line hover:border-line-strong hover:bg-hover",
			)}
		>
			<input type="radio" name="convert-company-mode" checked={checked} onChange={onChange} className="mt-1 size-4 shrink-0 accent-brand-600" />
			<span className="min-w-0">
				<span className="flex items-center gap-1.5 text-sm font-medium text-fg [&_svg]:size-4 [&_svg]:text-subtle">
					{icon}
					{title}
				</span>
				<span className="mt-0.5 block truncate text-xs text-muted">{detail}</span>
			</span>
		</label>
	);
}

/** Edits the lead's contact details and enquiry. */
export function EditLeadDialog({ lead, open, onClose }: DialogProps) {
	const toast = useToast();
	const initial = (): EditForm => ({
		firstName: lead.firstName,
		lastName: lead.lastName,
		title: lead.title,
		companyName: lead.companyName,
		industry: lead.industry,
		city: lead.city,
		employees: lead.employees ? String(lead.employees) : "",
		email: lead.email,
		phone: lead.phone,
		source: lead.source,
		interest: lead.interest,
		budgetEstimate: lead.budgetEstimate ? String(lead.budgetEstimate) : "",
		timeframe: lead.timeframe,
		message: lead.message,
	});
	const [form, setForm] = useState(initial);
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [lastOpen, setLastOpen] = useState(false);
	if (open !== lastOpen) {
		setLastOpen(open);
		if (open) {
			setForm(initial());
			setErrors({});
		}
	}
	const set = (key: keyof EditForm, value: string) => setForm((f) => ({ ...f, [key]: value }));

	const submit = async (event: FormEvent) => {
		event.preventDefault();
		const next: Record<string, string> = {};
		if (!form.firstName.trim()) next.firstName = "Enter a first name.";
		if (!form.companyName.trim()) next.companyName = "Enter the company name.";
		if (!EMAIL_PATTERN.test(form.email.trim())) next.email = "Enter a valid email, for example nama@perusahaan.example.";
		if (form.employees && !/^\d+$/.test(form.employees)) next.employees = "Use a whole number.";
		if (form.budgetEstimate && !/^\d+$/.test(form.budgetEstimate.replace(/[.\s]/g, ""))) next.budgetEstimate = "Use digits only, for example 150000000.";
		setErrors(next);
		if (Object.keys(next).length) return;
		await updateLead(lead.id, {
			firstName: form.firstName.trim(),
			lastName: form.lastName.trim(),
			title: form.title.trim(),
			companyName: form.companyName.trim(),
			industry: form.industry as Industry,
			city: form.city,
			employees: Number(form.employees) || 0,
			email: form.email.trim(),
			phone: form.phone.trim(),
			source: form.source as LeadSource,
			interest: form.interest,
			budgetEstimate: Number(form.budgetEstimate.replace(/[.\s]/g, "")) || 0,
			timeframe: form.timeframe,
			message: form.message.trim(),
		});
		onClose();
		toast({ title: "Lead updated", description: "The score was recalculated with your rules." });
	};

	const cities = CITIES.includes(form.city) ? CITIES : [form.city, ...CITIES];

	return (
		<Dialog
			open={open}
			onClose={onClose}
			size="lg"
			title="Edit lead"
			description={`${leadName(lead)}, ${lead.companyName}`}
			footer={
				<>
					<Button variant="ghost" onClick={onClose}>
						Cancel
					</Button>
					<Button variant="primary" type="submit" form="edit-lead-form">
						Save changes
					</Button>
				</>
			}
		>
			<form id="edit-lead-form" onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
				<Field label="First name" error={errors.firstName}>
					{(p) => <Input {...p} value={form.firstName} onChange={(e) => set("firstName", e.target.value)} autoComplete="off" data-autofocus />}
				</Field>
				<Field label="Last name" optional>
					{(p) => <Input {...p} value={form.lastName} onChange={(e) => set("lastName", e.target.value)} autoComplete="off" />}
				</Field>
				<Field label="Job title" optional>
					{(p) => <Input {...p} value={form.title} onChange={(e) => set("title", e.target.value)} />}
				</Field>
				<Field label="Company" error={errors.companyName}>
					{(p) => <Input {...p} value={form.companyName} onChange={(e) => set("companyName", e.target.value)} />}
				</Field>
				<Field label="Email" error={errors.email}>
					{(p) => <Input {...p} type="email" value={form.email} onChange={(e) => set("email", e.target.value)} />}
				</Field>
				<Field label="Phone or WhatsApp" optional>
					{(p) => <Input {...p} type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} />}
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
							{cities.map((c) => (
								<option key={c}>{c}</option>
							))}
						</Select>
					)}
				</Field>
				<Field label="Employees" error={errors.employees} optional>
					{(p) => <Input {...p} inputMode="numeric" value={form.employees} onChange={(e) => set("employees", e.target.value)} />}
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
							{(LEAD_INTERESTS.includes(form.interest) ? LEAD_INTERESTS : [form.interest, ...LEAD_INTERESTS]).map((i) => (
								<option key={i}>{i}</option>
							))}
						</Select>
					)}
				</Field>
				<Field label="Timeframe">
					{(p) => (
						<Select {...p} value={form.timeframe} onChange={(e) => set("timeframe", e.target.value)}>
							{(LEAD_TIMEFRAMES.includes(form.timeframe) ? LEAD_TIMEFRAMES : [form.timeframe, ...LEAD_TIMEFRAMES]).map((t) => (
								<option key={t}>{t}</option>
							))}
						</Select>
					)}
				</Field>
				<Field label="Budget estimate (Rp)" error={errors.budgetEstimate} optional className="sm:col-span-2">
					{(p) => <Input {...p} inputMode="numeric" value={form.budgetEstimate} onChange={(e) => set("budgetEstimate", e.target.value)} placeholder="150000000" className="tabular-nums" />}
				</Field>
				<Field label="Message" optional className="sm:col-span-2">
					{(p) => <Textarea {...p} rows={3} value={form.message} onChange={(e) => set("message", e.target.value)} />}
				</Field>
			</form>
		</Dialog>
	);
}
