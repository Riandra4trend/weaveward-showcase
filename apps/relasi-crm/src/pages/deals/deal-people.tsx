import clsx from "clsx";
import { CalendarClock, ListChecks, Mail, Phone, Plus, UserPlus, Users, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import { logActivity, setActivityDone, updateDeal } from "../../db/actions";
import type { Activity, Contact, Deal, User } from "../../db/types";
import { addDays, fromDateInput, startOfDay, toDateInput } from "../../lib/dates";
import { formatDateShort, formatRelativeDay, formatTime } from "../../lib/format";
import { useCreate } from "../../components/create/CreateProvider";
import { ActivityIcon } from "../../components/activity";
import { useToast } from "../../state/toast";
import { Button, IconButton } from "../../ui/Button";
import { Avatar, Card, CardHeader, EmptyState } from "../../ui/display";
import { Checkbox, Input, Select } from "../../ui/forms";
import { contactName } from "./deal-parts";

/* Contacts involved */

export function DealContactsCard({ deal, contacts, companyContacts }: { deal: Deal; contacts: Contact[]; companyContacts: Contact[] | undefined }) {
	const toast = useToast();
	const create = useCreate();
	const available = (companyContacts ?? []).filter((c) => !deal.contactIds.includes(c.id));

	const add = async (contactId: string) => {
		const contact = available.find((c) => c.id === contactId);
		if (!contact) return;
		await updateDeal(deal.id, { contactIds: [...deal.contactIds, contactId] });
		toast({ title: `${contactName(contact)} added to the deal`, tone: "success" });
	};

	const remove = async (contact: Contact) => {
		const before = deal.contactIds;
		await updateDeal(deal.id, { contactIds: before.filter((id) => id !== contact.id) });
		toast({
			title: `${contactName(contact)} removed from the deal`,
			description: "They stay on the company record.",
			action: { label: "Undo", onClick: () => void updateDeal(deal.id, { contactIds: before }) },
		});
	};

	return (
		<Card aria-labelledby="deal-contacts-title">
			<CardHeader
				id="deal-contacts-title"
				title="Contacts involved"
				description={contacts.length ? `${contacts.length} of ${companyContacts?.length ?? contacts.length} at the company` : "Who is on the buying committee"}
				action={
					<Button size="sm" variant="ghost" icon={<UserPlus aria-hidden />} onClick={() => create("contact", { companyId: deal.companyId })}>
						New
					</Button>
				}
			/>
			{contacts.length === 0 ? (
				<EmptyState icon={<Users />} title="No contacts on this deal" description="Add the decision maker and the people who will use the system." className="py-8" />
			) : (
				<ul className="mt-3 divide-y divide-line border-y border-line">
					{contacts.map((contact) => (
						<li key={contact.id} className="group flex items-start gap-3 px-4 py-3 md:px-5">
							<Avatar name={contactName(contact)} size="md" />
							<div className="min-w-0 flex-1">
								<Link to={`/contacts/${contact.id}`} className="font-medium text-fg hover:text-accent hover:underline">
									{contactName(contact)}
								</Link>
								<p className="truncate text-xs text-muted">{contact.title}</p>
								<div className="mt-1 flex flex-col gap-0.5 text-xs text-subtle">
									<a href={`mailto:${contact.email}`} className="inline-flex min-w-0 items-center gap-1.5 hover:text-accent">
										<Mail className="size-3.5 shrink-0" aria-hidden />
										<span className="truncate">{contact.email}</span>
									</a>
									<a href={`tel:${contact.phone.replace(/\s+/g, "")}`} className="inline-flex items-center gap-1.5 tabular-nums hover:text-accent">
										<Phone className="size-3.5 shrink-0" aria-hidden />
										{contact.phone}
									</a>
								</div>
							</div>
							<IconButton label={`Remove ${contactName(contact)} from the deal`} size="sm" onClick={() => void remove(contact)} className="-mr-2 opacity-100 md:opacity-60 md:group-hover:opacity-100 md:focus-visible:opacity-100">
								<X aria-hidden />
							</IconButton>
						</li>
					))}
				</ul>
			)}
			<div className="p-4 md:px-5">
				<Select aria-label="Add a contact from the company" value="" onChange={(e) => void add(e.target.value)} disabled={available.length === 0}>
					<option value="" disabled>
						{available.length ? "Add a contact from the company" : "Everyone at the company is on this deal"}
					</option>
					{available.map((c) => (
						<option key={c.id} value={c.id}>
							{contactName(c)}, {c.title}
						</option>
					))}
				</Select>
			</div>
		</Card>
	);
}

/* Tasks */

export function DealTasksCard({ deal, activities, owner, contactId }: { deal: Deal; activities: Activity[]; owner: User | undefined; contactId: string | null }) {
	const toast = useToast();
	const [subject, setSubject] = useState("");
	const [due, setDue] = useState(() => toDateInput(addDays(Date.now(), 2)));
	const [error, setError] = useState<string | null>(null);
	const [saving, setSaving] = useState(false);
	const open = activities.filter((a) => !a.done).sort((a, b) => a.at - b.at);
	const today = startOfDay(Date.now());

	const toggle = async (activity: Activity) => {
		await setActivityDone(activity.id, true);
		toast({ title: "Marked as done", description: activity.subject, tone: "success", action: { label: "Undo", onClick: () => void setActivityDone(activity.id, false) } });
	};

	const submit = async (event: FormEvent) => {
		event.preventDefault();
		if (!subject.trim()) {
			setError("Describe the task first.");
			return;
		}
		if (!due) {
			setError("Pick a due date.");
			return;
		}
		setSaving(true);
		const at = fromDateInput(due);
		await logActivity({ type: "task", subject, ownerId: deal.ownerId, at, done: false, dealId: deal.id, companyId: deal.companyId, contactId });
		setSaving(false);
		setSubject("");
		setError(null);
		toast({ title: "Task added", description: `${subject.trim()}, due ${formatDateShort(at)}`, tone: "success" });
	};

	return (
		<Card aria-labelledby="deal-tasks-title">
			<CardHeader id="deal-tasks-title" title="Next steps" description={open.length ? `${open.length} open, assigned to ${owner?.name.split(" ")[0] ?? "the owner"}` : "Nothing scheduled"} />
			{open.length === 0 ? (
				<div className="mx-4 mt-3 flex items-center gap-3 rounded-lg border border-dashed border-line px-3 py-3 text-sm text-muted md:mx-5">
					<ListChecks className="size-4 shrink-0 text-subtle" aria-hidden />
					Every deal should have a next step. Add one below.
				</div>
			) : (
				<ul className="mt-3 divide-y divide-line border-y border-line">
					{open.map((a) => {
						const overdue = a.at < today;
						const isToday = !overdue && a.at < today + 86_400_000;
						return (
							<li key={a.id} className="flex items-start gap-3 px-4 py-2.5 md:px-5">
								<Checkbox checked={false} onChange={() => void toggle(a)} label={`Mark "${a.subject}" as done`} srLabel className="mt-1" />
								<div className="min-w-0 flex-1">
									<p className="text-sm font-medium text-fg">{a.subject}</p>
									<p className={clsx("mt-0.5 inline-flex items-center gap-1 text-xs font-medium", overdue ? "text-danger" : isToday ? "text-warning" : "text-subtle")}>
										<CalendarClock className="size-3.5" aria-hidden />
										{overdue ? `Overdue, due ${formatDateShort(a.at)}` : isToday ? `Today, ${formatTime(a.at)}` : `${formatDateShort(a.at)}, ${formatRelativeDay(a.at)}`}
									</p>
								</div>
								<ActivityIcon type={a.type} size="sm" className="mt-0.5" />
							</li>
						);
					})}
				</ul>
			)}
			<form onSubmit={submit} noValidate className="space-y-2 p-4 md:px-5">
				<Input
					aria-label="New task"
					aria-describedby={error ? "deal-task-error" : undefined}
					aria-invalid={error ? true : undefined}
					value={subject}
					onChange={(e) => setSubject(e.target.value)}
					placeholder="Add a task, e.g. Send revised quote"
					maxLength={120}
				/>
				<div className="flex gap-2">
					<Input type="date" aria-label="Task due date" value={due} min={toDateInput(Date.now())} onChange={(e) => setDue(e.target.value)} className="min-w-0 flex-1" />
					<Button type="submit" variant="secondary" icon={<Plus aria-hidden />} disabled={saving}>
						Add task
					</Button>
				</div>
				{error ? (
					<p id="deal-task-error" className="text-xs font-medium text-danger">
						{error}
					</p>
				) : null}
			</form>
		</Card>
	);
}
