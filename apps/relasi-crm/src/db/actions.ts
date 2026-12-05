import { dealTotals } from "../lib/metrics";
import { db, newId } from "./db";
import { seedDatabase } from "./seed";
import type {
	Activity,
	ActivityType,
	AppNotification,
	Bant,
	Company,
	Contact,
	Deal,
	Industry,
	Lead,
	LeadSource,
	LeadStatus,
	LineItem,
	ScoringRule,
	Stage,
	User,
} from "./types";

/* Deals */

export interface StageMoveOptions {
	lostReason?: string;
	lostNote?: string;
	winReason?: string;
}

/**
 * Moves a deal to another stage. Won and Lost close the deal (closedAt, reasons) and
 * reopening clears them, so dashboard, reports and the timeline stay consistent.
 */
export async function moveDealStage(dealId: string, stageId: string, options: StageMoveOptions = {}): Promise<Deal | undefined> {
	return db.transaction("rw", db.deals, db.stages, db.notifications, db.users, db.companies, async () => {
		const deal = await db.deals.get(dealId);
		const stage = await db.stages.get(stageId);
		if (!deal || !stage || deal.stageId === stageId) return deal;
		const now = Date.now();
		const closing = stage.kind !== "open";
		const patch: Partial<Deal> = {
			stageId,
			stageChangedAt: now,
			updatedAt: now,
			stageHistory: [...deal.stageHistory, { stageId, at: now }],
			closedAt: closing ? now : null,
			lostReason: stage.kind === "lost" ? (options.lostReason ?? "No decision made") : null,
			lostNote: stage.kind === "lost" ? (options.lostNote ?? null) : null,
			winReason: stage.kind === "won" ? (options.winReason ?? null) : null,
		};
		if (closing) patch.closeDate = now;
		await db.deals.update(dealId, patch);
		if (stage.kind === "won") {
			const owner = await db.users.get(deal.ownerId);
			const company = await db.companies.get(deal.companyId);
			await pushNotification({
				title: `${owner?.name.split(" ")[0] ?? "The team"} won ${company?.name ?? "a deal"}`,
				body: deal.name,
				href: `/deals/${deal.id}`,
				kind: "deal",
			});
		}
		return { ...deal, ...patch };
	});
}

export async function updateDeal(dealId: string, patch: Partial<Omit<Deal, "id" | "items" | "value">>): Promise<void> {
	await db.deals.update(dealId, { ...patch, updatedAt: Date.now() });
}

/** Saves line items and keeps the deal value equal to their net total. */
export async function setDealItems(dealId: string, items: LineItem[]): Promise<void> {
	const deal = await db.deals.get(dealId);
	if (!deal) return;
	const value = items.length ? dealTotals(items).net : deal.value;
	await db.deals.update(dealId, { items, value, updatedAt: Date.now() });
}

export interface NewDealInput {
	name: string;
	companyId: string;
	contactIds: string[];
	ownerId: string;
	stageId: string;
	value: number;
	closeDate: number;
	source: LeadSource;
	items?: LineItem[];
	leadId?: string | null;
}

export async function createDeal(input: NewDealInput): Promise<string> {
	const now = Date.now();
	const id = newId("d");
	const items = input.items ?? [];
	await db.deals.add({
		id,
		name: input.name,
		companyId: input.companyId,
		contactIds: input.contactIds,
		ownerId: input.ownerId,
		stageId: input.stageId,
		items,
		value: items.length ? dealTotals(items).net : input.value,
		closeDate: input.closeDate,
		createdAt: now,
		updatedAt: now,
		stageChangedAt: now,
		stageHistory: [{ stageId: input.stageId, at: now }],
		lastActivityAt: null,
		source: input.source,
		closedAt: null,
		lostReason: null,
		lostNote: null,
		winReason: null,
		leadId: input.leadId ?? null,
	});
	return id;
}

export async function deleteDeal(dealId: string): Promise<void> {
	await db.transaction("rw", db.deals, db.activities, async () => {
		await db.activities.where("dealId").equals(dealId).modify({ dealId: null });
		await db.deals.delete(dealId);
	});
}

/* Activities */

export interface ActivityInput {
	type: ActivityType;
	subject: string;
	body?: string;
	ownerId: string;
	at: number;
	done: boolean;
	dealId?: string | null;
	contactId?: string | null;
	companyId?: string | null;
	leadId?: string | null;
	durationMin?: number;
	outcome?: string;
}

/** Touch timestamps that the dashboard, stale flags and lead scoring read. */
async function touchRelated(activity: Pick<Activity, "dealId" | "contactId" | "leadId">, at: number): Promise<void> {
	if (activity.dealId) {
		const deal = await db.deals.get(activity.dealId);
		if (deal) await db.deals.update(deal.id, { lastActivityAt: Math.max(deal.lastActivityAt ?? 0, at), updatedAt: Date.now() });
	}
	if (activity.contactId) {
		const contact = await db.contacts.get(activity.contactId);
		if (contact) await db.contacts.update(contact.id, { lastContactedAt: Math.max(contact.lastContactedAt ?? 0, at) });
	}
	if (activity.leadId) {
		const lead = await db.leads.get(activity.leadId);
		if (lead) {
			await db.leads.update(lead.id, {
				lastTouchAt: Math.max(lead.lastTouchAt ?? 0, at),
				status: lead.status === "New" ? "Contacted" : lead.status,
			});
		}
	}
}

export async function logActivity(input: ActivityInput): Promise<string> {
	const id = newId("a");
	const now = Date.now();
	let companyId = input.companyId ?? null;
	await db.transaction("rw", db.activities, db.deals, db.contacts, db.leads, async () => {
		if (!companyId && input.dealId) companyId = (await db.deals.get(input.dealId))?.companyId ?? null;
		if (!companyId && input.contactId) companyId = (await db.contacts.get(input.contactId))?.companyId ?? null;
		const activity: Activity = {
			id,
			type: input.type,
			subject: input.subject.trim(),
			body: input.body?.trim() ?? "",
			ownerId: input.ownerId,
			dealId: input.dealId ?? null,
			contactId: input.contactId ?? null,
			companyId,
			leadId: input.leadId ?? null,
			at: input.at,
			durationMin: input.durationMin ?? 0,
			done: input.done,
			completedAt: input.done ? Math.min(input.at, now) : null,
			outcome: input.outcome ?? "",
			createdAt: now,
		};
		await db.activities.add(activity);
		if (input.done) await touchRelated(activity, Math.min(input.at, now));
	});
	return id;
}

export async function setActivityDone(activityId: string, done: boolean): Promise<void> {
	await db.transaction("rw", db.activities, db.deals, db.contacts, db.leads, async () => {
		const activity = await db.activities.get(activityId);
		if (!activity) return;
		const now = Date.now();
		await db.activities.update(activityId, { done, completedAt: done ? now : null });
		if (done) await touchRelated(activity, now);
	});
}

export async function updateActivity(activityId: string, patch: Partial<Omit<Activity, "id">>): Promise<void> {
	await db.activities.update(activityId, patch);
}

export async function deleteActivity(activityId: string): Promise<void> {
	await db.activities.delete(activityId);
}

/* Leads */

export interface NewLeadInput {
	firstName: string;
	lastName: string;
	title: string;
	companyName: string;
	industry: Industry;
	city: string;
	employees: number;
	email: string;
	phone: string;
	source: LeadSource;
	ownerId: string;
	interest: string;
	message: string;
	budgetEstimate?: number;
	timeframe?: string;
}

function leadRecord(input: NewLeadInput, now: number): Lead {
	return {
		id: newId("l"),
		...input,
		budgetEstimate: input.budgetEstimate ?? 0,
		timeframe: input.timeframe ?? "Exploring",
		status: "New",
		bant: { budget: false, authority: false, need: false, timeline: false, notes: "" },
		createdAt: now,
		lastTouchAt: null,
		convertedDealId: null,
		search: `${input.firstName} ${input.lastName} ${input.companyName}`.toLowerCase(),
	};
}

export async function createLead(input: NewLeadInput): Promise<string> {
	const lead = leadRecord(input, Date.now());
	await db.leads.add(lead);
	if (lead.ownerId) {
		await pushNotification({ title: `New lead assigned: ${lead.firstName} ${lead.lastName}`, body: lead.companyName, href: `/leads/${lead.id}`, kind: "lead", userId: lead.ownerId });
	}
	return lead.id;
}

export async function importLeads(inputs: NewLeadInput[]): Promise<number> {
	const now = Date.now();
	const records = inputs.map((input, i) => leadRecord(input, now - i));
	await db.leads.bulkAdd(records);
	await pushNotification({ title: `${records.length} leads imported from CSV`, body: "They are waiting in Leads with status New.", href: "/leads", kind: "lead" });
	return records.length;
}

export async function updateLead(leadId: string, patch: Partial<Omit<Lead, "id">>): Promise<void> {
	const lead = await db.leads.get(leadId);
	if (!lead) return;
	const next = { ...lead, ...patch };
	await db.leads.update(leadId, { ...patch, search: `${next.firstName} ${next.lastName} ${next.companyName}`.toLowerCase() });
}

export async function updateBant(leadId: string, bant: Bant): Promise<void> {
	await db.leads.update(leadId, { bant });
}

export async function bulkUpdateLeads(ids: string[], patch: { ownerId?: string; status?: LeadStatus }): Promise<void> {
	await db.leads.where("id").anyOf(ids).modify(patch);
	if (patch.ownerId) {
		await pushNotification({ title: `${ids.length} leads assigned to you`, body: "Open Leads to start qualifying them.", href: "/leads", kind: "lead", userId: patch.ownerId });
	}
}

export async function deleteLeads(ids: string[]): Promise<void> {
	await db.transaction("rw", db.leads, db.activities, async () => {
		await db.activities.where("leadId").anyOf(ids).delete();
		await db.leads.bulkDelete(ids);
	});
}

export interface ConvertLeadInput {
	/** Existing company to attach to; when empty a new company is created from the lead. */
	companyId: string | null;
	dealName: string;
	value: number;
	stageId: string;
	closeDate: number;
	ownerId: string;
}

export interface ConvertResult {
	companyId: string;
	contactId: string;
	dealId: string;
}

/** Creates (or reuses) the company, creates the contact and the deal, and marks the lead converted. */
export async function convertLead(leadId: string, input: ConvertLeadInput): Promise<ConvertResult> {
	return db.transaction("rw", [db.leads, db.companies, db.contacts, db.deals, db.activities, db.notifications], async () => {
		const lead = await db.leads.get(leadId);
		if (!lead) throw new Error("This lead no longer exists.");
		const now = Date.now();
		let companyId = input.companyId;
		if (!companyId) {
			companyId = newId("c");
			const website = `${lead.companyName.replace(/^(PT|CV|RS|Yayasan)\s+/i, "").toLowerCase().replace(/[^a-z0-9]+/g, "")}.example`;
			const company: Company = {
				id: companyId,
				name: lead.companyName,
				industry: lead.industry,
				city: lead.city,
				address: lead.city,
				employees: lead.employees,
				website,
				phone: lead.phone,
				ownerId: input.ownerId,
				tags: [lead.employees >= 1000 ? "Enterprise" : lead.employees >= 200 ? "Mid-market" : "SMB"],
				createdAt: now,
				search: lead.companyName.toLowerCase(),
			};
			await db.companies.add(company);
		}
		const contactId = newId("ct");
		const contact: Contact = {
			id: contactId,
			companyId,
			firstName: lead.firstName,
			lastName: lead.lastName,
			title: lead.title,
			email: lead.email,
			phone: lead.phone,
			ownerId: input.ownerId,
			tags: lead.bant.authority ? ["Decision maker"] : [],
			createdAt: now,
			lastContactedAt: lead.lastTouchAt,
			search: `${lead.firstName} ${lead.lastName} ${lead.companyName}`.toLowerCase(),
		};
		await db.contacts.add(contact);
		const dealId = await createDeal({
			name: input.dealName,
			companyId,
			contactIds: [contactId],
			ownerId: input.ownerId,
			stageId: input.stageId,
			value: input.value,
			closeDate: input.closeDate,
			source: lead.source,
			leadId,
		});
		await db.deals.update(dealId, { lastActivityAt: lead.lastTouchAt });
		await db.activities.where("leadId").equals(leadId).modify({ dealId, contactId, companyId });
		await db.leads.update(leadId, { status: "Converted", convertedDealId: dealId, ownerId: input.ownerId });
		await pushNotification({ title: `Lead converted: ${lead.companyName}`, body: input.dealName, href: `/deals/${dealId}`, kind: "deal" });
		return { companyId, contactId, dealId };
	});
}

/* Companies and contacts */

export async function createCompany(input: Omit<Company, "id" | "createdAt" | "search">): Promise<string> {
	const id = newId("c");
	await db.companies.add({ ...input, id, createdAt: Date.now(), search: input.name.toLowerCase() });
	return id;
}

export async function updateCompany(id: string, patch: Partial<Omit<Company, "id">>): Promise<void> {
	const company = await db.companies.get(id);
	if (!company) return;
	await db.companies.update(id, { ...patch, search: (patch.name ?? company.name).toLowerCase() });
}

export async function createContact(input: Omit<Contact, "id" | "createdAt" | "search" | "lastContactedAt">): Promise<string> {
	const id = newId("ct");
	const company = await db.companies.get(input.companyId);
	await db.contacts.add({
		...input,
		id,
		createdAt: Date.now(),
		lastContactedAt: null,
		search: `${input.firstName} ${input.lastName} ${company?.name ?? ""}`.toLowerCase(),
	});
	return id;
}

export async function updateContact(id: string, patch: Partial<Omit<Contact, "id">>): Promise<void> {
	const contact = await db.contacts.get(id);
	if (!contact) return;
	const next = { ...contact, ...patch };
	const company = await db.companies.get(next.companyId);
	await db.contacts.update(id, { ...patch, search: `${next.firstName} ${next.lastName} ${company?.name ?? ""}`.toLowerCase() });
}

/* Settings */

export async function updateStage(id: string, patch: Partial<Pick<Stage, "name" | "probability" | "tone">>): Promise<void> {
	await db.stages.update(id, patch);
}

/** Saves a new order for the open stages; Won and Lost always stay last. */
export async function reorderStages(orderedIds: string[]): Promise<void> {
	await db.transaction("rw", db.stages, async () => {
		const stages = await db.stages.toArray();
		const open = orderedIds.filter((id) => stages.find((s) => s.id === id)?.kind === "open");
		const closed = stages.filter((s) => s.kind !== "open").sort((a, b) => a.order - b.order);
		await Promise.all([...open.map((id, order) => db.stages.update(id, { order })), ...closed.map((s, i) => db.stages.update(s.id, { order: open.length + i }))]);
	});
}

export async function updateScoringRule(id: string, patch: Partial<Omit<ScoringRule, "id">>): Promise<void> {
	await db.scoringRules.update(id, patch);
}

export async function updateUser(id: string, patch: Partial<Omit<User, "id">>): Promise<void> {
	await db.users.update(id, patch);
}

/* Notifications */

export async function pushNotification(input: { title: string; body: string; href: string; kind: AppNotification["kind"]; userId?: string }): Promise<void> {
	await db.notifications.add({ ...input, id: newId("n"), at: Date.now(), read: false, userId: input.userId ?? "" });
}

export async function markNotificationsRead(ids: string[]): Promise<void> {
	await db.notifications.where("id").anyOf(ids).modify({ read: true });
}

/* Demo data */

export async function resetDemoData(): Promise<void> {
	await seedDatabase();
}
