import { useState, type FormEvent } from "react";
import { logActivity } from "../db/actions";
import { ACTIVITY_LABELS } from "../db/catalog";
import type { ActivityType, Contact } from "../db/types";
import { fromDateTimeInput, toDateTimeInput } from "../lib/dates";
import { useSession } from "../state/session";
import { useToast } from "../state/toast";
import { Button } from "../ui/Button";
import { Field, Input, Select, Textarea } from "../ui/forms";
import { ACTIVITY_ICONS } from "./activity";

export interface LogActivityFormProps {
	dealId?: string | null;
	contactId?: string | null;
	companyId?: string | null;
	leadId?: string | null;
	/** Offer a contact picker (deal and company pages). */
	contacts?: Contact[];
	defaultType?: ActivityType;
	onLogged?: (activityId: string) => void;
	onCancel?: () => void;
}

const TYPES: ActivityType[] = ["call", "meeting", "email", "note", "task"];
const OUTCOMES: Partial<Record<ActivityType, string[]>> = {
	call: ["Connected", "Left voicemail", "No answer", "Rescheduled"],
	meeting: ["Positive", "Neutral", "Needs follow-up"],
	email: ["Sent", "Replied"],
};
const PLACEHOLDERS: Record<ActivityType, string> = {
	call: "Follow-up call about the proposal",
	meeting: "Solution workshop with the IT team",
	email: "Sent revised pricing",
	note: "Procurement needs three quotations",
	task: "Prepare the revised quote",
};

/**
 * Logs a call, meeting, email or note (done) or schedules one in the future (open).
 * Tasks are always open until ticked off.
 */
export function LogActivityForm({ dealId, contactId, companyId, leadId, contacts, defaultType = "call", onLogged, onCancel }: LogActivityFormProps) {
	const { userId } = useSession();
	const toast = useToast();
	const [type, setType] = useState<ActivityType>(defaultType);
	const [subject, setSubject] = useState("");
	const [body, setBody] = useState("");
	const [when, setWhen] = useState(() => toDateTimeInput(Date.now()));
	const [outcome, setOutcome] = useState("");
	const [contact, setContact] = useState(contactId ?? contacts?.[0]?.id ?? "");
	const [error, setError] = useState<string | null>(null);
	const [saving, setSaving] = useState(false);

	const submit = async (event: FormEvent) => {
		event.preventDefault();
		if (!subject.trim()) {
			setError("Add a short subject so the team knows what happened.");
			return;
		}
		const at = fromDateTimeInput(when);
		if (Number.isNaN(at)) {
			setError("Pick a valid date and time.");
			return;
		}
		setSaving(true);
		const scheduled = type === "task" || at > Date.now() + 60_000;
		const id = await logActivity({
			type,
			subject,
			body,
			ownerId: userId,
			at,
			done: !scheduled,
			dealId: dealId ?? null,
			contactId: contact || contactId || null,
			companyId: companyId ?? null,
			leadId: leadId ?? null,
			durationMin: type === "meeting" ? 60 : type === "call" ? 15 : 0,
			outcome: scheduled ? "" : outcome,
		});
		setSaving(false);
		toast({ title: scheduled ? `${ACTIVITY_LABELS[type]} scheduled` : `${ACTIVITY_LABELS[type]} logged`, description: subject.trim() });
		setSubject("");
		setBody("");
		setOutcome("");
		setError(null);
		onLogged?.(id);
	};

	const scheduledPreview = type === "task" || fromDateTimeInput(when) > Date.now() + 60_000;

	return (
		<form onSubmit={submit} className="space-y-3" noValidate>
			<div role="radiogroup" aria-label="Activity type" className="flex flex-wrap gap-1.5">
				{TYPES.map((t) => {
					const Icon = ACTIVITY_ICONS[t];
					return (
						<button
							key={t}
							type="button"
							role="radio"
							aria-checked={type === t}
							onClick={() => setType(t)}
							className="inline-flex h-8 items-center gap-1.5 rounded-md border border-line bg-surface px-2.5 text-xs font-medium text-muted transition-colors hover:border-line-strong hover:text-fg aria-checked:border-brand-600 aria-checked:bg-brand-50 aria-checked:text-brand-700 dark:aria-checked:border-brand-400 dark:aria-checked:bg-brand-500/15 dark:aria-checked:text-brand-200 pointer-coarse:h-10 pointer-coarse:px-3 pointer-coarse:text-sm"
						>
							<Icon className="size-3.5" aria-hidden />
							{ACTIVITY_LABELS[t]}
						</button>
					);
				})}
			</div>
			<Field label="Subject" error={error}>
				{(props) => <Input {...props} value={subject} onChange={(e) => setSubject(e.target.value)} placeholder={PLACEHOLDERS[type]} maxLength={120} />}
			</Field>
			<Field label="Notes" optional>
				{(props) => <Textarea {...props} value={body} onChange={(e) => setBody(e.target.value)} rows={3} placeholder="What was agreed, objections, next step" />}
			</Field>
			<div className="grid gap-3 sm:grid-cols-2">
				<Field label={type === "task" ? "Due" : "When"} hint={scheduledPreview ? "Saved as an open item on the calendar" : "Logged to the timeline as done"}>
					{(props) => <Input {...props} type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} />}
				</Field>
				{OUTCOMES[type] && !scheduledPreview ? (
					<Field label="Outcome" optional>
						{(props) => (
							<Select {...props} value={outcome} onChange={(e) => setOutcome(e.target.value)}>
								<option value="">No outcome</option>
								{OUTCOMES[type]?.map((o) => (
									<option key={o}>{o}</option>
								))}
							</Select>
						)}
					</Field>
				) : null}
				{contacts && contacts.length > 0 ? (
					<Field label="Contact" optional>
						{(props) => (
							<Select {...props} value={contact} onChange={(e) => setContact(e.target.value)}>
								<option value="">No contact</option>
								{contacts.map((c) => (
									<option key={c.id} value={c.id}>
										{c.firstName} {c.lastName}
									</option>
								))}
							</Select>
						)}
					</Field>
				) : null}
			</div>
			<div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
				{onCancel ? (
					<Button variant="ghost" onClick={onCancel}>
						Cancel
					</Button>
				) : null}
				<Button type="submit" variant="primary" disabled={saving}>
					{scheduledPreview ? `Schedule ${ACTIVITY_LABELS[type].toLowerCase()}` : `Log ${ACTIVITY_LABELS[type].toLowerCase()}`}
				</Button>
			</div>
		</form>
	);
}
