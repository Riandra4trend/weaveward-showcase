import clsx from "clsx";
import { Braces, Eye, Mail, Send } from "lucide-react";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { logActivity } from "../../db/actions";
import type { Company, Contact, Deal, User } from "../../db/types";
import { formatDateLong, formatRupiah } from "../../lib/format";
import { useToast } from "../../state/toast";
import { Button } from "../../ui/Button";
import { Avatar, EmptyState } from "../../ui/display";
import { Field, Input, Select, Textarea } from "../../ui/forms";
import { contactName } from "./deal-parts";

interface EmailTemplate {
	id: string;
	name: string;
	subject: string;
	body: string;
}

const SIGNATURE = "\n\nBest regards,\n{{owner.name}}\nNusantara Cloud Solutions\n{{owner.phone}}";

export const EMAIL_TEMPLATES: EmailTemplate[] = [
	{
		id: "intro",
		name: "Intro after event",
		subject: "Great to meet you at the event, {{contact.firstName}}",
		body: "Hi {{contact.firstName}},\n\nThank you for stopping by our booth. It was good to hear how {{company.name}} is planning the next phase of its digital operations.\n\nAs promised, I would like to set up a short discovery call to understand your current systems and where we could help. Would Tuesday or Thursday next week work for 30 minutes?" + SIGNATURE,
	},
	{
		id: "proposal",
		name: "Proposal follow-up",
		subject: "Following up on our proposal for {{deal.name}}",
		body: "Hi {{contact.firstName}},\n\nI hope the team at {{company.name}} has had time to review our proposal for {{deal.name}}. The current scope comes to {{deal.value}} before PPN.\n\nIf any line items need adjusting, I am happy to walk through the options with you and your finance team. We are aiming to confirm everything by {{deal.closeDate}} so the implementation can start on schedule." + SIGNATURE,
	},
	{
		id: "recap",
		name: "Meeting recap",
		subject: "Recap of our meeting: {{company.name}} and Nusantara Cloud",
		body: "Hi {{contact.firstName}},\n\nThank you for your time today. A quick summary of what we agreed:\n\n1. We prepare a solution outline for {{deal.name}}.\n2. Your IT team shares the current system landscape and user counts.\n3. We meet again to review the outline and the investment, currently estimated at {{deal.value}}.\n\nLet me know if I missed anything." + SIGNATURE,
	},
	{
		id: "contract",
		name: "Contract reminder",
		subject: "Contract for {{deal.name}} ahead of {{deal.closeDate}}",
		body: "Hi {{contact.firstName}},\n\nA friendly reminder that the contract for {{deal.name}} is ready for signature. To keep the project start date, we need the signed agreement and the purchase order from {{company.name}} by {{deal.closeDate}}.\n\nThe agreed value is {{deal.value}} excluding PPN 11%. Our finance team will issue the invoice as soon as the PO arrives." + SIGNATURE,
	},
	{
		id: "checkin",
		name: "Check-in after a quiet spell",
		subject: "Checking in on {{deal.name}}",
		body: "Hi {{contact.firstName}},\n\nIt has been a few weeks since we last spoke about {{deal.name}}, so I wanted to check in. Has anything changed in the priorities at {{company.name}}?\n\nIf the timing is no longer right, just let me know and I will follow up next quarter instead." + SIGNATURE,
	},
];

const VARIABLES: { key: string; label: string }[] = [
	{ key: "contact.firstName", label: "Contact first name" },
	{ key: "company.name", label: "Company name" },
	{ key: "deal.name", label: "Deal name" },
	{ key: "deal.value", label: "Deal value" },
	{ key: "deal.closeDate", label: "Expected close date" },
	{ key: "owner.name", label: "Owner name" },
	{ key: "owner.phone", label: "Owner phone" },
];

const TOKEN = /(\{\{\s*[\w.]+\s*\}\})/g;
const TOKEN_KEY = /^\{\{\s*([\w.]+)\s*\}\}$/;

/** Suggests the template that fits the stage the deal is in. */
function templateForStage(stageName: string): EmailTemplate {
	const id = /negotiation/i.test(stageName) ? "contract" : /proposal/i.test(stageName) ? "proposal" : /discovery/i.test(stageName) ? "recap" : "intro";
	return EMAIL_TEMPLATES.find((t) => t.id === id) ?? (EMAIL_TEMPLATES[0] as EmailTemplate);
}

function resolve(text: string, values: Record<string, string | undefined>): string {
	return text.replace(TOKEN, (token) => values[TOKEN_KEY.exec(token)?.[1] ?? ""] ?? token);
}

/** Preview with each substituted value tinted so the user can see what the variables became. */
function highlighted(text: string, values: Record<string, string | undefined>): ReactNode[] {
	return text.split(TOKEN).map((part, i) => {
		const key = TOKEN_KEY.exec(part)?.[1];
		if (!key) return part;
		const value = values[key];
		return value ? (
			<mark key={i} className="rounded bg-brand-50 px-0.5 text-inherit dark:bg-brand-500/20">
				{value}
			</mark>
		) : (
			<mark key={i} className="rounded bg-danger-soft px-0.5 text-danger" title="No value for this variable">
				{part}
			</mark>
		);
	});
}

export function EmailComposer({ deal, company, owner, contacts, stageName, onSent }: { deal: Deal; company: Company | null | undefined; owner: User | undefined; contacts: Contact[]; stageName: string; onSent?: () => void }) {
	const toast = useToast();
	const initial = templateForStage(stageName);
	const [toId, setToId] = useState(contacts[0]?.id ?? "");
	const [templateId, setTemplateId] = useState(initial.id);
	const [subject, setSubject] = useState(initial.subject);
	const [body, setBody] = useState(initial.body);
	const [errors, setErrors] = useState<{ to?: string; subject?: string; body?: string }>({});
	const [sending, setSending] = useState(false);
	const subjectRef = useRef<HTMLInputElement>(null);
	const bodyRef = useRef<HTMLTextAreaElement>(null);
	const lastField = useRef<"subject" | "body">("body");

	const to = contacts.find((c) => c.id === toId) ?? contacts[0];
	const values: Record<string, string | undefined> = {
		"contact.firstName": to?.firstName,
		"company.name": company?.name,
		"deal.name": deal.name,
		"deal.value": formatRupiah(deal.value),
		"deal.closeDate": formatDateLong(deal.closeDate),
		"owner.name": owner?.name,
		"owner.phone": owner?.phone,
	};

	const applyTemplate = (id: string) => {
		setTemplateId(id);
		const template = EMAIL_TEMPLATES.find((t) => t.id === id);
		setSubject(template?.subject ?? "");
		setBody(template?.body ?? "");
		setErrors({});
	};

	const insert = (key: string) => {
		const token = `{{${key}}}`;
		const field = lastField.current;
		const el = field === "subject" ? subjectRef.current : bodyRef.current;
		const current = field === "subject" ? subject : body;
		const start = el?.selectionStart ?? current.length;
		const end = el?.selectionEnd ?? current.length;
		const next = current.slice(0, start) + token + current.slice(end);
		if (field === "subject") setSubject(next);
		else setBody(next);
		requestAnimationFrame(() => {
			el?.focus();
			el?.setSelectionRange(start + token.length, start + token.length);
		});
	};

	const send = async (event: FormEvent) => {
		event.preventDefault();
		const nextErrors = {
			to: to ? undefined : "Add a contact to the deal first.",
			subject: subject.trim() ? undefined : "Add a subject line.",
			body: body.trim() ? undefined : "Write a message or pick a template.",
		};
		setErrors(nextErrors);
		if (!to || nextErrors.subject || nextErrors.body) return;
		setSending(true);
		await logActivity({
			type: "email",
			subject: resolve(subject, values),
			body: resolve(body, values),
			ownerId: deal.ownerId,
			at: Date.now(),
			done: true,
			dealId: deal.id,
			contactId: to.id,
			companyId: deal.companyId,
			outcome: "Sent",
		});
		setSending(false);
		toast({ title: "Logged to the timeline. No email was sent in this demo.", description: `To ${contactName(to)}: ${resolve(subject, values)}`, tone: "success" });
		applyTemplate(templateId);
		onSent?.();
	};

	if (contacts.length === 0) {
		return (
			<EmptyState
				icon={<Mail />}
				title="Nobody to email yet"
				description="Add a contact to this deal in Contacts involved, then come back to write to them with a template."
				className="rounded-lg border border-dashed border-line"
			/>
		);
	}

	return (
		<div className="grid gap-5 lg:grid-cols-2">
			<form onSubmit={send} noValidate className="min-w-0 space-y-3">
				<div className="grid gap-3 sm:grid-cols-2">
					<Field label="To" error={errors.to}>
						{(props) => (
							<Select {...props} value={to?.id ?? ""} onChange={(e) => setToId(e.target.value)}>
								{contacts.map((c) => (
									<option key={c.id} value={c.id}>
										{contactName(c)}
									</option>
								))}
							</Select>
						)}
					</Field>
					<Field label="Template">
						{(props) => (
							<Select {...props} value={templateId} onChange={(e) => applyTemplate(e.target.value)}>
								{EMAIL_TEMPLATES.map((t) => (
									<option key={t.id} value={t.id}>
										{t.name}
									</option>
								))}
								<option value="">Blank email</option>
							</Select>
						)}
					</Field>
				</div>
				<Field label="Subject" error={errors.subject}>
					{(props) => <Input {...props} ref={subjectRef} value={subject} onFocus={() => (lastField.current = "subject")} onChange={(e) => setSubject(e.target.value)} maxLength={160} />}
				</Field>
				<div>
					<p id="deal-email-vars" className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-muted">
						<Braces className="size-3.5" aria-hidden />
						Insert a variable at the cursor
					</p>
					<div role="group" aria-labelledby="deal-email-vars" className="flex flex-wrap gap-1.5">
						{VARIABLES.map((v) => (
							<button
								key={v.key}
								type="button"
								onMouseDown={(e) => e.preventDefault()}
								onClick={() => insert(v.key)}
								title={`${v.label}: ${values[v.key] ?? "no value"}`}
								aria-label={`Insert ${v.label}`}
								className="inline-flex h-7 items-center rounded-md border border-line bg-sunken px-2 font-mono text-2xs text-muted transition-colors duration-150 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 active:translate-y-px dark:hover:border-brand-500/40 dark:hover:bg-brand-500/15 dark:hover:text-brand-200 pointer-coarse:h-10 pointer-coarse:px-2.5"
							>
								{v.key}
							</button>
						))}
					</div>
				</div>
				<Field label="Message" error={errors.body}>
					{(props) => <Textarea {...props} ref={bodyRef} value={body} onFocus={() => (lastField.current = "body")} onChange={(e) => setBody(e.target.value)} rows={11} className="font-normal" />}
				</Field>
				<div className="flex flex-col-reverse items-stretch gap-2 sm:flex-row sm:items-center sm:justify-between">
					<p className="text-xs text-subtle">Demo mode: sending logs the email on the timeline, nothing leaves the browser.</p>
					<Button type="submit" variant="primary" icon={<Send aria-hidden />} disabled={sending}>
						Send and log
					</Button>
				</div>
			</form>

			<section aria-labelledby="deal-email-preview" className="min-w-0">
				<h3 id="deal-email-preview" className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-muted">
					<Eye className="size-3.5" aria-hidden />
					Live preview
				</h3>
				<div className="overflow-hidden rounded-xl border border-line bg-surface shadow-card">
					<dl className="space-y-1.5 border-b border-line bg-sunken/60 px-4 py-3 text-xs">
						<div className="flex gap-2">
							<dt className="w-14 shrink-0 text-subtle">From</dt>
							<dd className="min-w-0 truncate text-fg">
								{owner?.name ?? "Deal owner"} <span className="text-muted">&lt;{owner?.email ?? "sales@nusantaracloud.example"}&gt;</span>
							</dd>
						</div>
						<div className="flex gap-2">
							<dt className="w-14 shrink-0 text-subtle">To</dt>
							<dd className="min-w-0 truncate text-fg">
								{to ? contactName(to) : "No contact"} <span className="text-muted">&lt;{to?.email}&gt;</span>
							</dd>
						</div>
					</dl>
					<div className="px-4 py-4">
						<div className="flex items-start gap-3">
							<Avatar name={owner?.name ?? "Nusantara Cloud"} tone={owner?.tone} size="md" />
							<div className="min-w-0 flex-1">
								<p className={clsx("font-semibold text-fg", !subject.trim() && "text-subtle")}>{subject.trim() ? highlighted(subject, values) : "No subject"}</p>
								<div className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-muted">{body.trim() ? highlighted(body, values) : "Your message appears here as the contact will read it."}</div>
							</div>
						</div>
					</div>
				</div>
			</section>
		</div>
	);
}
