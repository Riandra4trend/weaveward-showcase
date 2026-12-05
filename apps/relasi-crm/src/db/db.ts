import Dexie, { type EntityTable } from "dexie";
import type {
	Activity,
	AppNotification,
	Company,
	Contact,
	Deal,
	Lead,
	Meta,
	Product,
	ScoringRule,
	Stage,
	Team,
	User,
} from "./types";

export class RelasiDb extends Dexie {
	users!: EntityTable<User, "id">;
	teams!: EntityTable<Team, "id">;
	companies!: EntityTable<Company, "id">;
	contacts!: EntityTable<Contact, "id">;
	products!: EntityTable<Product, "id">;
	stages!: EntityTable<Stage, "id">;
	deals!: EntityTable<Deal, "id">;
	leads!: EntityTable<Lead, "id">;
	activities!: EntityTable<Activity, "id">;
	scoringRules!: EntityTable<ScoringRule, "id">;
	notifications!: EntityTable<AppNotification, "id">;
	meta!: EntityTable<Meta, "key">;

	constructor() {
		super("relasi-crm");
		/* Only the fields screens query by are indexed: fewer indexes keep the first-load seed fast. */
		this.version(2).stores({
			users: "id, role",
			teams: "id",
			companies: "id, name",
			contacts: "id, companyId",
			products: "id",
			stages: "id, order",
			deals: "id, ownerId",
			leads: "id, ownerId",
			activities: "id, dealId, contactId, companyId, leadId, ownerId",
			scoringRules: "id, order",
			notifications: "id, at",
			meta: "key",
		});
	}
}

export const db = new RelasiDb();

export const ALL_TABLES = [
	"users",
	"teams",
	"companies",
	"contacts",
	"products",
	"stages",
	"deals",
	"leads",
	"activities",
	"scoringRules",
	"notifications",
	"meta",
] as const;

export async function getMeta<T>(key: string, fallback: T): Promise<T> {
	const row = await db.meta.get(key);
	return row ? (row.value as T) : fallback;
}

export function newId(prefix: string): string {
	return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}
