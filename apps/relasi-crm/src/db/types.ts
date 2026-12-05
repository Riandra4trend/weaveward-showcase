export type Role = "admin" | "manager" | "rep";

export interface Team {
	id: string;
	name: string;
	city: string;
	leadId: string;
}

export interface User {
	id: string;
	name: string;
	initials: string;
	email: string;
	phone: string;
	role: Role;
	/** Empty for people who sit above both teams (the sales manager and the admin). */
	teamId: string;
	title: string;
	/** Quarterly quota in rupiah; 0 for non-selling roles. */
	quota: number;
	/** Avatar hue key, see AVATAR_TONES. */
	tone: number;
	active: boolean;
}

export type Industry =
	| "Manufacturing"
	| "Logistics"
	| "Retail"
	| "Healthcare"
	| "Financial services"
	| "Education"
	| "Hospitality"
	| "Property"
	| "Agribusiness"
	| "Energy"
	| "Media"
	| "Professional services";

export interface Company {
	id: string;
	name: string;
	industry: Industry;
	city: string;
	address: string;
	employees: number;
	website: string;
	phone: string;
	ownerId: string;
	tags: string[];
	createdAt: number;
	/** Name typed in lower case, used for search and duplicate checks. */
	search: string;
}

export interface Contact {
	id: string;
	companyId: string;
	firstName: string;
	lastName: string;
	title: string;
	email: string;
	phone: string;
	ownerId: string;
	tags: string[];
	createdAt: number;
	lastContactedAt: number | null;
	search: string;
}

export type ProductCategory = "Licence" | "Implementation" | "Support" | "Training";

export interface Product {
	id: string;
	sku: string;
	name: string;
	category: ProductCategory;
	unitPrice: number;
	unit: string;
	description: string;
}

export interface LineItem {
	id: string;
	productId: string;
	quantity: number;
	unitPrice: number;
	/** Percentage, 0 to 50. */
	discount: number;
}

export type StageKind = "open" | "won" | "lost";

export interface Stage {
	id: string;
	name: string;
	/** Win probability in percent. */
	probability: number;
	order: number;
	kind: StageKind;
	/** Colour key, see STAGE_TONES in lib/stages.ts. */
	tone: StageTone;
}

export type StageTone = "slate" | "sky" | "violet" | "amber" | "orange" | "emerald" | "rose";

export interface StageEvent {
	stageId: string;
	at: number;
}

export type LeadSource = "Website" | "Referral" | "Event" | "WhatsApp" | "LinkedIn";

export interface Deal {
	id: string;
	name: string;
	companyId: string;
	contactIds: string[];
	ownerId: string;
	stageId: string;
	items: LineItem[];
	/** Net value before PPN, kept in sync with items by actions.ts. */
	value: number;
	closeDate: number;
	createdAt: number;
	updatedAt: number;
	stageChangedAt: number;
	stageHistory: StageEvent[];
	lastActivityAt: number | null;
	source: LeadSource;
	/** Set when the deal is won or lost. */
	closedAt: number | null;
	lostReason: string | null;
	lostNote: string | null;
	winReason: string | null;
	leadId: string | null;
}

export type LeadStatus = "New" | "Contacted" | "Qualified" | "Unqualified" | "Converted";

export interface Bant {
	budget: boolean;
	authority: boolean;
	need: boolean;
	timeline: boolean;
	notes: string;
}

export interface Lead {
	id: string;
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
	status: LeadStatus;
	/** Empty string means unassigned. */
	ownerId: string;
	interest: string;
	message: string;
	budgetEstimate: number;
	timeframe: string;
	bant: Bant;
	createdAt: number;
	lastTouchAt: number | null;
	convertedDealId: string | null;
	search: string;
}

export type ActivityType = "call" | "meeting" | "email" | "note" | "task";

export interface Activity {
	id: string;
	type: ActivityType;
	subject: string;
	body: string;
	ownerId: string;
	dealId: string | null;
	contactId: string | null;
	companyId: string | null;
	leadId: string | null;
	/** When it happened, or when it is due for open items. */
	at: number;
	durationMin: number;
	/** Logged history is done; scheduled calls, meetings and tasks are not. */
	done: boolean;
	completedAt: number | null;
	outcome: string;
	createdAt: number;
}

export type ScoringKind = "source" | "employeesMin" | "industry" | "seniority" | "bant" | "recentTouch" | "hasPhone";

export interface ScoringRule {
	id: string;
	label: string;
	kind: ScoringKind;
	/** Source name, minimum employees, comma-separated industries, BANT letter or day count. */
	param: string;
	points: number;
	enabled: boolean;
	order: number;
}

export interface AppNotification {
	id: string;
	at: number;
	title: string;
	body: string;
	href: string;
	read: boolean;
	/** Empty means everyone; otherwise only this user sees it. */
	userId: string;
	kind: "deal" | "lead" | "task" | "system";
}

export interface Meta {
	key: string;
	value: unknown;
}
