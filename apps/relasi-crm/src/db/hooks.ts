import { useLiveQuery } from "dexie-react-hooks";
import { useMemo } from "react";
import { stageMapOf, type StageMap } from "../lib/metrics";
import { useSession } from "../state/session";
import { db } from "./db";
import type { Activity, AppNotification, Company, Contact, Deal, Lead, Product, ScoringRule, Stage, Team, User } from "./types";

/*
 * Every hook returns undefined while IndexedDB loads, so screens can show a skeleton.
 * Deal, lead and activity hooks are scoped: a rep only gets their own records.
 */

export function useStages(): Stage[] | undefined {
	return useLiveQuery(() => db.stages.orderBy("order").toArray(), []);
}

export function useStageMap(): StageMap | undefined {
	const stages = useStages();
	return useMemo(() => (stages ? stageMapOf(stages) : undefined), [stages]);
}

export function useUsers(): User[] | undefined {
	return useLiveQuery(() => db.users.toArray(), []);
}

/** Active sales reps, for owner pickers and leaderboards. */
export function useReps(): User[] | undefined {
	return useLiveQuery(() => db.users.where("role").equals("rep").toArray(), []);
}

export function useUserMap(): Map<string, User> | undefined {
	const users = useUsers();
	return useMemo(() => (users ? new Map(users.map((u) => [u.id, u])) : undefined), [users]);
}

export function useTeams(): Team[] | undefined {
	return useLiveQuery(() => db.teams.toArray(), []);
}

export function useProducts(): Product[] | undefined {
	return useLiveQuery(() => db.products.toArray(), []);
}

export function useScoringRules(): ScoringRule[] | undefined {
	return useLiveQuery(() => db.scoringRules.orderBy("order").toArray(), []);
}

export function useCompanies(): Company[] | undefined {
	return useLiveQuery(() => db.companies.orderBy("name").toArray(), []);
}

export function useCompanyMap(): Map<string, Company> | undefined {
	const companies = useCompanies();
	return useMemo(() => (companies ? new Map(companies.map((c) => [c.id, c])) : undefined), [companies]);
}

export function useContacts(): Contact[] | undefined {
	return useLiveQuery(() => db.contacts.toArray(), []);
}

export function useContactMap(): Map<string, Contact> | undefined {
	const contacts = useContacts();
	return useMemo(() => (contacts ? new Map(contacts.map((c) => [c.id, c])) : undefined), [contacts]);
}

/** Deals the signed-in person may see. */
export function useDeals(): Deal[] | undefined {
	const { isRep, userId } = useSession();
	return useLiveQuery(() => (isRep ? db.deals.where("ownerId").equals(userId).toArray() : db.deals.toArray()), [isRep, userId]);
}

/** Every deal regardless of role, for team-wide numbers such as the leaderboard. */
export function useAllDeals(): Deal[] | undefined {
	return useLiveQuery(() => db.deals.toArray(), []);
}

export function useDeal(id: string | undefined): Deal | null | undefined {
	return useLiveQuery(async () => (id ? ((await db.deals.get(id)) ?? null) : null), [id]);
}

export function useLeads(): Lead[] | undefined {
	const { isRep, userId } = useSession();
	return useLiveQuery(() => (isRep ? db.leads.where("ownerId").equals(userId).toArray() : db.leads.toArray()), [isRep, userId]);
}

export function useLead(id: string | undefined): Lead | null | undefined {
	return useLiveQuery(async () => (id ? ((await db.leads.get(id)) ?? null) : null), [id]);
}

export function useActivities(): Activity[] | undefined {
	const { isRep, userId } = useSession();
	return useLiveQuery(() => (isRep ? db.activities.where("ownerId").equals(userId).toArray() : db.activities.toArray()), [isRep, userId]);
}

export function useActivitiesFor(field: "dealId" | "contactId" | "companyId" | "leadId", id: string | undefined): Activity[] | undefined {
	return useLiveQuery(
		async () => (id ? (await db.activities.where(field).equals(id).toArray()).sort((a, b) => b.at - a.at) : []),
		[field, id],
	);
}

export function useNotifications(): AppNotification[] | undefined {
	const { userId } = useSession();
	return useLiveQuery(
		async () => (await db.notifications.orderBy("at").reverse().toArray()).filter((n) => !n.userId || n.userId === userId),
		[userId],
	);
}
