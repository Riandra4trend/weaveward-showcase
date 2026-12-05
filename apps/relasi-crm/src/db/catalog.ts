import type { ActivityType, Industry, LeadSource, LeadStatus, Product, ScoringRule, Stage, Team, User } from "./types";

export const TENANT = {
	name: "Nusantara Cloud Solutions",
	shortName: "Nusantara Cloud",
	domain: "nusantaracloud.example",
	city: "Jakarta",
};

export const INDUSTRIES: Industry[] = [
	"Manufacturing",
	"Logistics",
	"Retail",
	"Healthcare",
	"Financial services",
	"Education",
	"Hospitality",
	"Property",
	"Agribusiness",
	"Energy",
	"Media",
	"Professional services",
];

export const LEAD_SOURCES: LeadSource[] = ["Website", "Referral", "Event", "WhatsApp", "LinkedIn"];

export const LEAD_STATUSES: LeadStatus[] = ["New", "Contacted", "Qualified", "Unqualified", "Converted"];

export const LOST_REASONS = [
	"Price too high",
	"Chose a competitor",
	"No budget this year",
	"Project postponed",
	"No decision made",
	"Missing feature",
] as const;

export const WIN_REASONS = [
	"Local support team",
	"Implementation speed",
	"Total cost of ownership",
	"Product fit",
	"Existing relationship",
] as const;

export const ACTIVITY_TYPES: ActivityType[] = ["call", "meeting", "email", "note", "task"];

export const ACTIVITY_LABELS: Record<ActivityType, string> = {
	call: "Call",
	meeting: "Meeting",
	email: "Email",
	note: "Note",
	task: "Task",
};

export const COMPANY_TAGS = ["Enterprise", "Mid-market", "SMB", "Existing customer", "Strategic", "Multi-site"] as const;
export const CONTACT_TAGS = ["Decision maker", "Champion", "Technical", "Finance", "Procurement", "Event 2026"] as const;

export const JAKARTA_CITIES = ["Jakarta", "Tangerang", "Bekasi", "Bandung", "Semarang", "Medan", "Palembang", "Yogyakarta"];
export const SURABAYA_CITIES = ["Surabaya", "Sidoarjo", "Gresik", "Malang", "Denpasar", "Makassar", "Balikpapan"];

export const TEAMS: Team[] = [
	{ id: "t-jkt", name: "Jakarta", city: "Jakarta", leadId: "u-andi" },
	{ id: "t-sby", name: "Surabaya", city: "Surabaya", leadId: "u-eka" },
];

export const USERS: User[] = [
	{ id: "u-rina", name: "Rina Kusumawardani", initials: "RK", email: "rina.kusumawardani@nusantaracloud.example", phone: "+62 21 0550 1100", role: "manager", teamId: "", title: "Head of Sales", quota: 0, tone: 0, active: true },
	{ id: "u-hendra", name: "Hendra Gunawan", initials: "HG", email: "hendra.gunawan@nusantaracloud.example", phone: "+62 21 0550 1101", role: "admin", teamId: "", title: "Revenue Operations Lead", quota: 0, tone: 7, active: true },
	{ id: "u-andi", name: "Andi Pratama", initials: "AP", email: "andi.pratama@nusantaracloud.example", phone: "+62 21 0550 1210", role: "rep", teamId: "t-jkt", title: "Senior Account Executive", quota: 0, tone: 1, active: true },
	{ id: "u-bunga", name: "Bunga Lestari", initials: "BL", email: "bunga.lestari@nusantaracloud.example", phone: "+62 21 0550 1211", role: "rep", teamId: "t-jkt", title: "Account Executive", quota: 0, tone: 4, active: true },
	{ id: "u-citra", name: "Citra Maharani", initials: "CM", email: "citra.maharani@nusantaracloud.example", phone: "+62 21 0550 1212", role: "rep", teamId: "t-jkt", title: "Account Executive", quota: 0, tone: 5, active: true },
	{ id: "u-dedi", name: "Dedi Santoso", initials: "DS", email: "dedi.santoso@nusantaracloud.example", phone: "+62 21 0550 1213", role: "rep", teamId: "t-jkt", title: "Account Executive", quota: 0, tone: 3, active: true },
	{ id: "u-eka", name: "Eka Saputra", initials: "ES", email: "eka.saputra@nusantaracloud.example", phone: "+62 21 0550 1320", role: "rep", teamId: "t-sby", title: "Senior Account Executive", quota: 0, tone: 2, active: true },
	{ id: "u-fajar", name: "Fajar Nugroho", initials: "FN", email: "fajar.nugroho@nusantaracloud.example", phone: "+62 21 0550 1321", role: "rep", teamId: "t-sby", title: "Account Executive", quota: 0, tone: 6, active: true },
	{ id: "u-gita", name: "Gita Permatasari", initials: "GP", email: "gita.permatasari@nusantaracloud.example", phone: "+62 21 0550 1322", role: "rep", teamId: "t-sby", title: "Account Executive", quota: 0, tone: 8, active: true },
	{ id: "u-hadi", name: "Hadi Wibowo", initials: "HW", email: "hadi.wibowo@nusantaracloud.example", phone: "+62 21 0550 1323", role: "rep", teamId: "t-sby", title: "Account Executive", quota: 0, tone: 9, active: true },
];

/** The signed-in person for each role the user menu can switch to. */
export const ROLE_USERS: Record<User["role"], string> = {
	manager: "u-rina",
	admin: "u-hendra",
	rep: "u-andi",
};

export const ROLE_LABELS: Record<User["role"], string> = {
	manager: "Sales manager",
	admin: "Admin",
	rep: "Sales rep",
};

export const DEFAULT_STAGES: Stage[] = [
	{ id: "s-new", name: "New", probability: 10, order: 0, kind: "open", tone: "slate" },
	{ id: "s-qualified", name: "Qualified", probability: 20, order: 1, kind: "open", tone: "sky" },
	{ id: "s-discovery", name: "Discovery", probability: 35, order: 2, kind: "open", tone: "violet" },
	{ id: "s-proposal", name: "Proposal", probability: 55, order: 3, kind: "open", tone: "amber" },
	{ id: "s-negotiation", name: "Negotiation", probability: 75, order: 4, kind: "open", tone: "orange" },
	{ id: "s-won", name: "Won", probability: 100, order: 5, kind: "won", tone: "emerald" },
	{ id: "s-lost", name: "Lost", probability: 0, order: 6, kind: "lost", tone: "rose" },
];

export const PRODUCTS: Product[] = [
	{ id: "p-erp-user", sku: "LIC-ERP-U", name: "Awan ERP Cloud licence", category: "Licence", unitPrice: 4_800_000, unit: "per user per year", description: "Finance, inventory and purchasing in one cloud ERP." },
	{ id: "p-hris", sku: "LIC-HRIS-E", name: "Awan HRIS licence", category: "Licence", unitPrice: 360_000, unit: "per employee per year", description: "Payroll with BPJS and PPh 21 calculation, attendance and leave." },
	{ id: "p-endpoint", sku: "LIC-SEC-D", name: "Sentinel Endpoint Security", category: "Licence", unitPrice: 540_000, unit: "per device per year", description: "Managed antivirus, disk encryption and patching." },
	{ id: "p-dms", sku: "LIC-DMS-U", name: "Arsip Document Management", category: "Licence", unitPrice: 1_200_000, unit: "per user per year", description: "Digital archive with e-signature workflows." },
	{ id: "p-sdwan", sku: "LIC-NET-S", name: "Lintas SD-WAN licence", category: "Licence", unitPrice: 18_000_000, unit: "per site per year", description: "Branch networking with failover between ISPs." },
	{ id: "p-backup", sku: "SVC-BAK-TB", name: "Managed Cloud Backup", category: "Support", unitPrice: 11_400_000, unit: "per TB per year", description: "Daily backup to a Jakarta data centre with monthly restore tests." },
	{ id: "p-impl-std", sku: "IMP-ERP-STD", name: "ERP implementation, Standard", category: "Implementation", unitPrice: 185_000_000, unit: "package", description: "Twelve-week rollout for one legal entity." },
	{ id: "p-impl-ent", sku: "IMP-ERP-ENT", name: "ERP implementation, Enterprise", category: "Implementation", unitPrice: 420_000_000, unit: "package", description: "Multi-entity rollout with consolidation and integrations." },
	{ id: "p-migration", sku: "IMP-DATA", name: "Data migration package", category: "Implementation", unitPrice: 45_000_000, unit: "package", description: "Cleansing and migration of master data and open balances." },
	{ id: "p-assess", sku: "IMP-CLOUD-AS", name: "Cloud migration assessment", category: "Implementation", unitPrice: 28_000_000, unit: "package", description: "Two-week assessment with a migration roadmap." },
	{ id: "p-rollout", sku: "IMP-NET-SITE", name: "Network rollout", category: "Implementation", unitPrice: 12_500_000, unit: "per site", description: "On-site installation and cut-over for one branch." },
	{ id: "p-support-silver", sku: "SUP-SLV", name: "Support Silver, 8x5", category: "Support", unitPrice: 60_000_000, unit: "per year", description: "Business-hours helpdesk with a four-hour response target." },
	{ id: "p-support-gold", sku: "SUP-GLD", name: "Support Gold, 24x7", category: "Support", unitPrice: 144_000_000, unit: "per year", description: "Round-the-clock helpdesk with a one-hour response target." },
	{ id: "p-train-admin", sku: "TRN-ADM", name: "Administrator training", category: "Training", unitPrice: 15_000_000, unit: "2-day class", description: "Hands-on training for up to eight administrators." },
	{ id: "p-train-user", sku: "TRN-USR", name: "End-user training session", category: "Training", unitPrice: 6_500_000, unit: "per session", description: "Half-day session for up to twenty staff, on site or online." },
];

export const DEFAULT_SCORING_RULES: ScoringRule[] = [
	{ id: "r-referral", label: "Came through a referral", kind: "source", param: "Referral", points: 20, enabled: true, order: 0 },
	{ id: "r-event", label: "Met at an event", kind: "source", param: "Event", points: 10, enabled: true, order: 1 },
	{ id: "r-size", label: "Company has 200 or more employees", kind: "employeesMin", param: "200", points: 15, enabled: true, order: 2 },
	{ id: "r-industry", label: "Focus industry", kind: "industry", param: "Manufacturing, Logistics, Financial services, Healthcare", points: 10, enabled: true, order: 3 },
	{ id: "r-senior", label: "Senior decision maker", kind: "seniority", param: "", points: 15, enabled: true, order: 4 },
	{ id: "r-budget", label: "Budget confirmed", kind: "bant", param: "budget", points: 10, enabled: true, order: 5 },
	{ id: "r-authority", label: "Authority confirmed", kind: "bant", param: "authority", points: 5, enabled: true, order: 6 },
	{ id: "r-need", label: "Need confirmed", kind: "bant", param: "need", points: 10, enabled: true, order: 7 },
	{ id: "r-timeline", label: "Timeline confirmed", kind: "bant", param: "timeline", points: 5, enabled: true, order: 8 },
	{ id: "r-recent", label: "Replied in the last 7 days", kind: "recentTouch", param: "7", points: 10, enabled: true, order: 9 },
	{ id: "r-phone", label: "Has a WhatsApp or phone number", kind: "hasPhone", param: "", points: 5, enabled: true, order: 10 },
];

/** Permissions shown in Settings > Roles and enforced by the session scope. */
export const PERMISSIONS: { label: string; admin: boolean; manager: boolean; rep: boolean }[] = [
	{ label: "See every deal and lead", admin: true, manager: true, rep: false },
	{ label: "Work own deals, leads and tasks", admin: true, manager: true, rep: true },
	{ label: "Reassign owners and bulk edit leads", admin: true, manager: true, rep: false },
	{ label: "Import leads from CSV", admin: true, manager: true, rep: true },
	{ label: "Edit pipeline stages and probabilities", admin: true, manager: true, rep: false },
	{ label: "Edit lead scoring rules", admin: true, manager: true, rep: false },
	{ label: "Manage users, teams and roles", admin: true, manager: false, rep: false },
	{ label: "Export reports to CSV", admin: true, manager: true, rep: true },
	{ label: "Reset demo data", admin: true, manager: true, rep: true },
];
