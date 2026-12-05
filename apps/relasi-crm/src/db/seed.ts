import { addDays, DAY, endOfQuarter, startOfDay, startOfQuarter } from "../lib/dates";
import { dealTotals } from "../lib/metrics";
import { createRng, type Rng } from "../lib/prng";
import {
	DEFAULT_SCORING_RULES,
	DEFAULT_STAGES,
	JAKARTA_CITIES,
	LOST_REASONS,
	PRODUCTS,
	SURABAYA_CITIES,
	TEAMS,
	USERS,
	WIN_REASONS,
} from "./catalog";
import { ALL_TABLES, db } from "./db";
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
	StageEvent,
	User,
} from "./types";

export const SEED_VERSION = 1;
const SEED = 20_261_206;

const FIRST_NAMES = [
	"Agus", "Ahmad", "Ayu", "Bambang", "Budi", "Dewi", "Dian", "Eko", "Fitri", "Hendro", "Indah", "Irfan", "Joko", "Kartika",
	"Lukman", "Maya", "Nadia", "Nur", "Putri", "Rahmat", "Ratna", "Reza", "Rizky", "Sari", "Siti", "Taufik", "Teguh", "Wahyu",
	"Wulan", "Yanti", "Yusuf", "Arief", "Bayu", "Clara", "Daniel", "Fransiska", "Gilang", "Hana", "Imam", "Januar", "Kevin",
	"Linda", "Michael", "Nanda", "Oktaviani", "Prasetyo", "Rudi", "Stefanus", "Vina", "Yohanes", "Made", "Ketut", "Andreas",
	"Melati", "Sekar", "Galih", "Larasati", "Ilham", "Anisa", "Robert",
];
const LAST_NAMES = [
	"Wijaya", "Santoso", "Halim", "Hidayat", "Kurniawan", "Setiawan", "Pratama", "Saputra", "Susanto", "Gunadi", "Siregar",
	"Nasution", "Harahap", "Simanjuntak", "Tanjung", "Lubis", "Sitompul", "Purba", "Hutapea", "Sinaga", "Wibisono", "Suryadi",
	"Hartono", "Utomo", "Rahman", "Hakim", "Syahputra", "Permana", "Ramadhan", "Anggraini", "Puspita", "Kusuma", "Wahyudi",
	"Firmansyah", "Nugraha", "Prakoso", "Daulay", "Pangaribuan", "Manurung", "Sembiring", "Ginting", "Tarigan", "Mahendra",
	"Adnyana", "Sudarsono", "Effendi",
];
const NAME_A = [
	"Sinar", "Mitra", "Cahaya", "Buana", "Karya", "Bumi", "Graha", "Tirta", "Samudra", "Pelita", "Bintang", "Surya", "Citra",
	"Wahana", "Kencana", "Dharma", "Arta", "Mega", "Inti", "Puri", "Panca", "Sumber", "Harapan", "Lintas", "Rajawali", "Sakti",
];
const NAME_B = [
	"Jaya", "Abadi", "Makmur", "Lestari", "Prima", "Utama", "Sejahtera", "Perkasa", "Mulia", "Gemilang", "Cemerlang", "Raya",
	"Agung", "Sentosa", "Indah", "Persada", "Semesta", "Andalan", "Mandala", "Bersama",
];
const INDUSTRY_WORDS: Record<Industry, string[]> = {
	Manufacturing: ["Manufaktur", "Industri", "Plastindo", "Logam", "Packaging", "Tekstil"],
	Logistics: ["Logistik", "Ekspedisi", "Kargo", "Transport"],
	Retail: ["Retailindo", "Swalayan", "Niaga", "Distribusi"],
	Healthcare: ["Medika", "Farma", "Husada", "Klinik"],
	"Financial services": ["Finance", "Multifinance", "Kapital", "Asuransi"],
	Education: ["Edukasi", "Pendidikan", "Cendekia"],
	Hospitality: ["Hotel", "Hospitality", "Resor"],
	Property: ["Properti", "Realty", "Land"],
	Agribusiness: ["Agro", "Agrindo", "Perkebunan"],
	Energy: ["Energi", "Daya", "Power"],
	Media: ["Media", "Kreasi", "Digital"],
	"Professional services": ["Konsultan", "Solusi", "Advisory"],
};
const INDUSTRY_WEIGHTS: [Industry, number][] = [
	["Manufacturing", 18], ["Logistics", 12], ["Retail", 11], ["Healthcare", 10], ["Financial services", 10], ["Education", 6],
	["Hospitality", 7], ["Property", 6], ["Agribusiness", 7], ["Energy", 5], ["Media", 4], ["Professional services", 6],
];
const STREETS = [
	"Jenderal Sudirman", "Gatot Subroto", "MH Thamrin", "HR Rasuna Said", "Pemuda", "Basuki Rahmat", "Diponegoro", "Ahmad Yani",
	"Asia Afrika", "Pahlawan", "Gajah Mada", "Raya Darmo", "Mayjen Sungkono", "Pandanaran", "Teuku Umar", "Industri Raya",
	"Kapten Tendean", "Imam Bonjol",
];
const TITLES_SENIOR = ["Chief Information Officer", "Finance Director", "Head of IT", "Operations Director", "HR Director", "Chief Financial Officer", "General Manager"];
const TITLES_OTHER = ["IT Manager", "Procurement Manager", "IT Infrastructure Lead", "Finance Manager", "HR Manager", "Digital Transformation Lead", "System Administrator", "Accounting Supervisor"];

type Theme = { interest: string; build: (rng: Rng, company: Company) => { name: string; items: LineItem[] } };

const item = (productId: string, quantity: number, discount = 0): LineItem => {
	const product = PRODUCTS.find((p) => p.id === productId);
	if (!product) throw new Error(`Unknown product ${productId}`);
	return { id: `li-${productId}`, productId, quantity, unitPrice: product.unitPrice, discount };
};

const THEMES: Theme[] = [
	{
		interest: "Cloud ERP",
		build(rng) {
			const users = rng.pick([15, 20, 25, 30, 40, 50, 60, 80, 120]);
			const discount = rng.weighted([[0, 5], [5, 2], [10, 2], [15, 1]] as const);
			const items = [item("p-erp-user", users, discount), item(users < 60 ? "p-impl-std" : "p-impl-ent", 1)];
			if (rng.chance(0.6)) items.push(item("p-migration", 1));
			if (rng.chance(0.5)) items.push(item("p-train-admin", 1));
			return { name: `Cloud ERP rollout, ${users} users`, items };
		},
	},
	{
		interest: "HRIS and payroll",
		build(rng, company) {
			const staff = Math.max(80, Math.round((company.employees * rng.int(70, 100)) / 100 / 10) * 10);
			const items = [item("p-hris", staff, rng.pick([0, 0, 5, 10]))];
			if (rng.chance(0.5)) items.push(item("p-migration", 1));
			items.push(item("p-train-user", rng.int(1, 4)));
			return { name: `HRIS and payroll for ${staff} staff`, items };
		},
	},
	{
		interest: "Endpoint security",
		build(rng, company) {
			const devices = Math.max(50, Math.round((company.employees * rng.int(40, 80)) / 100 / 10) * 10);
			const items = [item("p-endpoint", devices, rng.pick([0, 5, 10]))];
			if (rng.chance(0.4)) items.push(item("p-support-silver", 1));
			return { name: `Endpoint security, ${devices} devices`, items };
		},
	},
	{
		interest: "SD-WAN",
		build(rng) {
			const sites = rng.int(4, 28);
			return { name: `SD-WAN for ${sites} branches`, items: [item("p-sdwan", sites, rng.pick([0, 5, 10])), item("p-rollout", sites)] };
		},
	},
	{
		interest: "Cloud backup",
		build(rng) {
			const tb = rng.pick([4, 6, 8, 10, 12, 16, 20, 30, 40]);
			const items = [item("p-assess", 1), item("p-backup", tb)];
			if (rng.chance(0.5)) items.push(item("p-migration", 1));
			return { name: `Cloud backup and migration, ${tb} TB`, items };
		},
	},
	{
		interest: "Document management",
		build(rng) {
			const users = rng.pick([30, 40, 60, 80, 100, 150, 200, 300]);
			return { name: `Document management, ${users} users`, items: [item("p-dms", users, rng.pick([0, 5])), item("p-train-user", rng.int(1, 2))] };
		},
	},
	{
		interest: "Managed support",
		build(rng) {
			const gold = rng.chance(0.45);
			return { name: `Support ${gold ? "Gold" : "Silver"} renewal 2027`, items: [item(gold ? "p-support-gold" : "p-support-silver", 1)] };
		},
	},
];

const ACTIVITY_COPY: Record<ActivityType, { subjects: string[]; bodies: string[]; outcomes: string[] }> = {
	call: {
		subjects: ["Discovery call with {first}", "Follow-up call on the proposal", "Check-in on the timeline", "Call to confirm budget approval", "Pricing clarification call", "Intro call with {first}", "Call about pilot results"],
		bodies: [
			"Spoke with {first} for 20 minutes. They want to go live before Lebaran and need a phased plan.",
			"{first} confirmed the evaluation team: IT, finance and the plant manager. Next step is a demo.",
			"Walked through the pricing. {first} asked whether licences can be billed quarterly.",
			"{first} is waiting for the board to approve next year's IT budget.",
			"Reviewed the pilot. Users at the {city} office are happy with the speed.",
		],
		outcomes: ["Connected", "Connected", "Connected", "Left voicemail", "No answer", "Rescheduled"],
	},
	meeting: {
		subjects: ["On-site demo at the {city} office", "Solution workshop with the IT team", "Commercial review meeting", "Project kick-off", "Steering committee presentation", "Online demo over video call"],
		bodies: [
			"Demo went well. The finance team asked for e-Faktur export and multi-currency reports.",
			"Workshop with six people from IT. Mapped current servers and the two branch offices.",
			"Reviewed the commercial terms line by line. They want a 10 percent discount on year one.",
			"Presented the roadmap to the steering committee. Decision expected within two weeks.",
		],
		outcomes: ["Positive", "Positive", "Neutral", "Needs follow-up"],
	},
	email: {
		subjects: ["Sent proposal v{n}", "Shared case study and references", "Sent pricing breakdown", "Follow-up after the demo", "Sent draft contract for review", "Shared implementation timeline"],
		bodies: [
			"Sent the updated proposal with the revised line items and payment terms.",
			"Shared two case studies from the same industry and offered a reference call.",
			"Followed up with the recording of the demo and the security questionnaire answers.",
			"Sent the draft contract. Legal at {company} will review it this week.",
		],
		outcomes: ["Sent", "Opened", "Replied"],
	},
	note: {
		subjects: ["Procurement needs three quotations", "Budget approved for next quarter", "Competitor quoted lower", "Prefers a local data centre", "Decision after the board meeting", "Champion changing roles in January"],
		bodies: [
			"Procurement policy requires three quotations above Rp 250 juta. We are one of three vendors.",
			"{first} mentioned another vendor quoted about 12 percent lower but with no local support team.",
			"Data must stay in Indonesia. Our Jakarta data centre is a strong point here.",
			"The board meets on the last Thursday of the month; decision comes after that.",
		],
		outcomes: [""],
	},
	task: {
		subjects: ["Prepare the revised quote", "Send the NDA for signature", "Book the demo room", "Update forecast notes", "Confirm the PO number with finance", "Prepare a reference call", "Send meeting recap to {first}"],
		bodies: ["", "Include the volume discount we discussed.", "Coordinate with presales for the environment.", "Ask finance for the vendor registration form."],
		outcomes: [""],
	},
};

export interface SeedData {
	companies: Company[];
	contacts: Contact[];
	deals: Deal[];
	leads: Lead[];
	activities: Activity[];
	users: User[];
	notifications: AppNotification[];
}

function slug(text: string): string {
	return text.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

function phone(rng: Rng): string {
	return `+62 21 0${rng.int(100, 999)} ${rng.int(1000, 9999)}`;
}

/** A moment during office hours on the given day, moved off weekends. */
function workMoment(rng: Rng, day: number): number {
	const d = new Date(day);
	if (d.getDay() === 0) d.setDate(d.getDate() + 1);
	if (d.getDay() === 6) d.setDate(d.getDate() - 1);
	d.setHours(rng.int(8, 16), rng.pick([0, 0, 15, 30, 30, 45]), 0, 0);
	return d.getTime();
}

function fill(template: string, vars: Record<string, string>): string {
	return template.replace(/\{(\w+)\}/g, (_, key: string) => vars[key] ?? "");
}

export function generateSeed(nowTs = Date.now()): SeedData {
	const rng = createRng(SEED);
	const today = startOfDay(nowTs);
	const reps = USERS.filter((u) => u.role === "rep");
	const jakartaReps = reps.filter((u) => u.teamId === "t-jkt");
	const surabayaReps = reps.filter((u) => u.teamId === "t-sby");
	const sixMonthsAgo = addDays(today, -182);

	/* Companies */
	const usedNames = new Set<string>();
	const companies: Company[] = [];
	for (let i = 0; i < 150; i += 1) {
		const industry = rng.weighted(INDUSTRY_WEIGHTS);
		let core = "";
		let name = "";
		do {
			core = `${rng.pick(NAME_A)} ${rng.pick(NAME_B)} ${rng.pick(INDUSTRY_WORDS[industry])}`;
			const legal = industry === "Education" ? "Yayasan" : industry === "Healthcare" && rng.chance(0.3) ? "RS" : rng.chance(0.88) ? "PT" : "CV";
			name = `${legal} ${core}`;
		} while (usedNames.has(core));
		usedNames.add(core);
		const east = rng.chance(0.42);
		const city = rng.pick(east ? SURABAYA_CITIES : JAKARTA_CITIES);
		const employees = rng.weighted([
			[rng.int(40, 199), 30],
			[rng.int(200, 990), 45],
			[rng.int(1000, 6000), 25],
		] as const);
		const sizeTag = employees >= 1000 ? "Enterprise" : employees >= 200 ? "Mid-market" : "SMB";
		const tags = [sizeTag];
		if (rng.chance(0.25)) tags.push("Existing customer");
		if (employees >= 1000 && rng.chance(0.4)) tags.push("Strategic");
		if (rng.chance(0.2)) tags.push("Multi-site");
		companies.push({
			id: `c-${String(i + 1).padStart(3, "0")}`,
			name,
			industry,
			city,
			address: `Jl. ${rng.pick(STREETS)} No. ${rng.int(2, 188)}, ${city}`,
			employees,
			website: `${slug(core)}.example`,
			phone: phone(rng),
			ownerId: rng.pick(east ? surabayaReps : jakartaReps).id,
			tags,
			createdAt: addDays(today, -rng.int(200, 900)),
			search: name.toLowerCase(),
		});
	}

	/* Contacts: two per company, then 100 more for the larger accounts */
	const contacts: Contact[] = [];
	const usedPeople = new Set<string>();
	const makeContact = (company: Company, senior: boolean): Contact => {
		let first = "";
		let last = "";
		do {
			first = rng.pick(FIRST_NAMES);
			last = rng.pick(LAST_NAMES);
		} while (usedPeople.has(`${first} ${last}`));
		usedPeople.add(`${first} ${last}`);
		const tags: string[] = [];
		if (senior) tags.push("Decision maker");
		if (rng.chance(0.2)) tags.push(rng.pick(["Champion", "Technical", "Finance", "Procurement", "Event 2026"]));
		return {
			id: `ct-${String(contacts.length + 1).padStart(3, "0")}`,
			companyId: company.id,
			firstName: first,
			lastName: last,
			title: rng.pick(senior ? TITLES_SENIOR : TITLES_OTHER),
			email: `${slug(first)}.${slug(last)}@${company.website}`,
			phone: phone(rng),
			ownerId: company.ownerId,
			tags,
			createdAt: addDays(company.createdAt, rng.int(0, 60)),
			lastContactedAt: null,
			search: `${first} ${last} ${company.name}`.toLowerCase(),
		};
	};
	for (const company of companies) {
		contacts.push(makeContact(company, true));
		contacts.push(makeContact(company, false));
	}
	const bigCompanies = companies.filter((c) => c.employees >= 200);
	while (contacts.length < 400) contacts.push(makeContact(rng.pick(bigCompanies), rng.chance(0.3)));
	const contactsByCompany = new Map<string, Contact[]>();
	for (const contact of contacts) {
		const list = contactsByCompany.get(contact.companyId) ?? [];
		list.push(contact);
		contactsByCompany.set(contact.companyId, list);
	}

	/* Deals */
	const stageById = new Map(DEFAULT_STAGES.map((s) => [s.id, s]));
	const openStages = DEFAULT_STAGES.filter((s) => s.kind === "open");
	const plan: string[] = [];
	const counts: [string, number][] = [
		["s-new", 24], ["s-qualified", 28], ["s-discovery", 32], ["s-proposal", 30], ["s-negotiation", 22], ["s-won", 52], ["s-lost", 32],
	];
	for (const [stageId, count] of counts) for (let i = 0; i < count; i += 1) plan.push(stageId);
	const stagePlan = rng.sample(plan, plan.length);
	const deals: Deal[] = [];
	const dealCompanies = [...rng.sample(companies, companies.length), ...rng.sample(bigCompanies, 70)];
	stagePlan.forEach((stageId, index) => {
		const company = dealCompanies[index % dealCompanies.length] as Company;
		const theme = rng.weighted(THEMES.map((t, i) => [t, [22, 14, 14, 12, 14, 10, 14][i] ?? 10] as const));
		const { name, items } = theme.build(rng, company);
		const value = dealTotals(items).net;
		const stage = stageById.get(stageId);
		if (!stage) throw new Error(stageId);
		const sameTeam = reps.filter((r) => r.teamId === reps.find((x) => x.id === company.ownerId)?.teamId);
		const ownerId = rng.chance(0.85) ? company.ownerId : rng.pick(sameTeam).id;
		const companyContacts = contactsByCompany.get(company.id) ?? [];
		const contactIds = rng.sample(companyContacts, Math.min(companyContacts.length, rng.int(1, 3))).map((c) => c.id);

		let createdAt: number;
		let closedAt: number | null = null;
		let closeDate: number;
		let path: string[];
		let endOfWork: number;
		if (stage.kind === "open") {
			const depth = openStages.indexOf(stage);
			createdAt = workMoment(rng, addDays(today, -rng.int(5 + depth * 10, 40 + depth * 25)));
			const window: Record<string, [number, number]> = {
				"s-new": [25, 120], "s-qualified": [18, 110], "s-discovery": [10, 90], "s-proposal": [-4, 60], "s-negotiation": [-8, 30],
			};
			const [lo, hi] = window[stageId] ?? [10, 90];
			closeDate = addDays(today, rng.int(lo, hi)) + 12 * 3_600_000;
			path = openStages.slice(0, depth + 1).map((s) => s.id);
			endOfWork = today - rng.int(0, 6) * DAY;
		} else {
			closedAt = workMoment(rng, addDays(today, -Math.floor(178 * rng.next() ** 1.15) - 1));
			const cycle = rng.int(24, 115);
			createdAt = workMoment(rng, closedAt - cycle * DAY);
			closeDate = closedAt;
			const lostAt = rng.weighted([[0, 2], [1, 3], [2, 5], [3, 6], [4, 4]] as const);
			path = [...openStages.slice(0, stage.kind === "won" ? openStages.length : lostAt + 1).map((s) => s.id), stageId];
			endOfWork = closedAt;
		}
		const span = Math.max(DAY, endOfWork - createdAt);
		const stageHistory: StageEvent[] = path.map((id, i) => ({
			stageId: id,
			at: i === 0 ? createdAt : i === path.length - 1 && closedAt ? closedAt : createdAt + Math.round((span * i) / path.length + rng.int(-2, 2) * 3_600_000),
		}));
		const stageChangedAt = stageHistory[stageHistory.length - 1]?.at ?? createdAt;
		deals.push({
			id: `d-${String(index + 1).padStart(3, "0")}`,
			name,
			companyId: company.id,
			contactIds,
			ownerId,
			stageId,
			items: items.map((li, i) => ({ ...li, id: `li-${index + 1}-${i}` })),
			value,
			closeDate,
			createdAt,
			updatedAt: stageChangedAt,
			stageChangedAt,
			stageHistory,
			lastActivityAt: null,
			source: rng.weighted([["Website", 28], ["Referral", 20], ["Event", 16], ["WhatsApp", 16], ["LinkedIn", 20]] as const),
			closedAt,
			lostReason: stage.kind === "lost" ? rng.weighted(LOST_REASONS.map((r, i) => [r, [7, 6, 5, 4, 3, 2][i] ?? 1] as const)) : null,
			lostNote: null,
			winReason: stage.kind === "won" ? rng.weighted(WIN_REASONS.map((r, i) => [r, [7, 5, 4, 4, 3][i] ?? 1] as const)) : null,
			leadId: null,
		});
	});

	/* Leads */
	const leads: Lead[] = [];
	const leadCompanyNames = new Set<string>();
	const interests = THEMES.map((t) => t.interest);
	const leadStatusPlan: LeadStatus[] = [];
	for (const [status, n] of [["New", 32], ["Contacted", 34], ["Qualified", 22], ["Unqualified", 14], ["Converted", 18]] as const) {
		for (let i = 0; i < n; i += 1) leadStatusPlan.push(status);
	}
	const convertible = rng.sample(
		deals.filter((d) => d.stageId !== "s-lost" && d.createdAt > addDays(today, -150)),
		18,
	);
	const messages: Record<LeadSource, string[]> = {
		Website: [
			"We are evaluating {interest} for our offices and would like pricing for about {size} users.",
			"Please send a quotation and an implementation timeline for {interest}.",
			"Requested a demo through the website form. Interested in {interest}.",
		],
		Referral: ["Referred by an existing customer who runs your ERP. Interested in {interest}.", "Introduced by a partner consultant. Wants a call about {interest} this month."],
		Event: ["Visited our booth at the Jakarta cloud summit and asked about {interest}.", "Attended the Surabaya roadshow breakfast. Wants a follow-up on {interest}."],
		WhatsApp: ["Sent a WhatsApp message asking for {interest} pricing for {size} staff.", "Asked over WhatsApp whether {interest} can run from a local data centre."],
		LinkedIn: ["Replied to our LinkedIn post on {interest} and asked for a case study.", "Connected on LinkedIn after the webinar; asked about {interest}."],
	};
	const timeframes = ["This quarter", "Next quarter", "Within 6 months", "Exploring"];
	rng.sample(leadStatusPlan, leadStatusPlan.length).forEach((status, i) => {
		const converted = status === "Converted" ? convertible.pop() : undefined;
		const source: LeadSource = converted
			? converted.source
			: rng.weighted([["Website", 30], ["Referral", 14], ["Event", 16], ["WhatsApp", 20], ["LinkedIn", 20]] as const);
		let first = rng.pick(FIRST_NAMES);
		let last = rng.pick(LAST_NAMES);
		let companyName: string;
		let industry: Industry;
		let city: string;
		let employees: number;
		let title = rng.chance(0.45) ? rng.pick(TITLES_SENIOR) : rng.pick(TITLES_OTHER);
		if (converted) {
			const company = companies.find((c) => c.id === converted.companyId) as Company;
			const person = contacts.find((c) => c.id === converted.contactIds[0]);
			if (person) {
				first = person.firstName;
				last = person.lastName;
				title = person.title;
			}
			companyName = company.name;
			industry = company.industry;
			city = company.city;
			employees = company.employees;
		} else {
			industry = rng.weighted(INDUSTRY_WEIGHTS);
			let core: string;
			do core = `${rng.pick(NAME_A)} ${rng.pick(NAME_B)} ${rng.pick(INDUSTRY_WORDS[industry])}`;
			while (usedNames.has(core) || leadCompanyNames.has(core));
			leadCompanyNames.add(core);
			companyName = `${rng.chance(0.75) ? "PT" : "CV"} ${core}`;
			city = rng.pick(rng.chance(0.45) ? SURABAYA_CITIES : JAKARTA_CITIES);
			employees = rng.weighted([[rng.int(15, 199), 45], [rng.int(200, 900), 40], [rng.int(1000, 3000), 15]] as const);
		}
		const interest = rng.pick(interests);
		const createdAt = converted ? Math.max(addDays(converted.createdAt, -rng.int(3, 12)), sixMonthsAgo) : workMoment(rng, addDays(today, -rng.int(0, 70)));
		const yes = (p: number) => rng.chance(p);
		const bantLevel: Record<LeadStatus, number> = { New: 0.1, Contacted: 0.35, Qualified: 0.8, Unqualified: 0.15, Converted: 0.9 };
		const p = bantLevel[status];
		const bant: Bant = {
			budget: yes(p),
			authority: yes(p),
			need: yes(Math.min(1, p + 0.15)),
			timeline: yes(p),
			notes:
				status === "Unqualified"
					? rng.pick(["No budget until 2027.", "Only needs ten licences; better served by a reseller.", "Already signed with another vendor for three years."])
					: status === "Qualified" || status === "Converted"
						? rng.pick(["Budget sits with the finance director; board sign-off needed above Rp 500 juta.", "Wants to go live before the new fiscal year.", "Current system is out of support in March."])
						: "",
		};
		const hasPhone = source === "WhatsApp" || rng.chance(0.8);
		const assigned = status !== "New" || rng.chance(0.55);
		const sameRegion = SURABAYA_CITIES.includes(city) ? surabayaReps : jakartaReps;
		const ownerId = converted ? converted.ownerId : assigned ? rng.pick(sameRegion).id : "";
		const lead: Lead = {
			id: `l-${String(i + 1).padStart(3, "0")}`,
			firstName: first,
			lastName: last,
			title,
			companyName,
			industry,
			city,
			employees,
			email: `${slug(first)}@${slug(companyName.replace(/^(PT|CV|RS|Yayasan) /, ""))}.example`,
			phone: hasPhone ? phone(rng) : "",
			source,
			status,
			ownerId,
			interest,
			message: fill(rng.pick(messages[source]), { interest: interest.toLowerCase(), size: String(Math.max(20, Math.round(employees / 2 / 10) * 10)) }),
			budgetEstimate: Math.round(rng.int(6, 90) * 10) * 1_000_000,
			timeframe: rng.pick(timeframes),
			bant,
			createdAt,
			lastTouchAt: null,
			convertedDealId: converted?.id ?? null,
			search: `${first} ${last} ${companyName}`.toLowerCase(),
		};
		if (converted) converted.leadId = lead.id;
		leads.push(lead);
	});

	/* Activities */
	const activities: Activity[] = [];
	const companyById = new Map(companies.map((c) => [c.id, c]));
	const contactById = new Map(contacts.map((c) => [c.id, c]));
	const addActivity = (a: Omit<Activity, "id" | "createdAt" | "completedAt" | "durationMin" | "outcome"> & Partial<Pick<Activity, "outcome" | "durationMin">>) => {
		const copy = ACTIVITY_COPY[a.type];
		const activity: Activity = {
			id: `a-${String(activities.length + 1).padStart(4, "0")}`,
			createdAt: a.done ? a.at : Math.min(a.at, today) - rng.int(1, 6) * DAY,
			completedAt: a.done ? a.at : null,
			durationMin: a.type === "meeting" ? rng.pick([30, 45, 60, 90]) : a.type === "call" ? rng.pick([10, 15, 20, 30]) : 0,
			outcome: a.done ? rng.pick(copy.outcomes) : "",
			...a,
		};
		activities.push(activity);
		return activity;
	};
	const copyFor = (type: ActivityType, contact: Contact | undefined, company: Company | undefined) => {
		const vars = { first: contact?.firstName ?? "the team", city: company?.city ?? "Jakarta", company: company?.name ?? "the client", n: String(rng.int(2, 3)) };
		const copy = ACTIVITY_COPY[type];
		return { subject: fill(rng.pick(copy.subjects), vars), body: fill(rng.pick(copy.bodies), vars) };
	};
	const doneType = () => rng.weighted([["call", 36], ["email", 30], ["meeting", 16], ["note", 10], ["task", 8]] as const);

	const staleIds = new Set(rng.sample(deals.filter((d) => d.closedAt === null), 24).map((d) => d.id));
	for (const deal of deals) {
		const stage = stageById.get(deal.stageId);
		const depth = deal.stageHistory.length;
		const company = companyById.get(deal.companyId);
		const start = Math.max(deal.createdAt, sixMonthsAgo);
		const end = deal.closedAt ?? (staleIds.has(deal.id) ? addDays(today, -rng.int(16, 40)) : addDays(today, -rng.int(0, 4)));
		const n = Math.max(1, Math.round(depth * 0.9 + rng.int(0, 3)));
		for (let i = 0; i < n; i += 1) {
			const at = i === n - 1 ? workMoment(rng, end) : workMoment(rng, start + rng.next() * Math.max(DAY, end - start));
			if (at > nowTs) continue;
			const contact = contactById.get(rng.pick(deal.contactIds.length ? deal.contactIds : [""]));
			const type = doneType();
			addActivity({ type, ...copyFor(type, contact, company), ownerId: deal.ownerId, dealId: deal.id, contactId: contact?.id ?? null, companyId: deal.companyId, leadId: null, at, done: true });
		}
		if (stage?.kind === "open" && !staleIds.has(deal.id)) {
			const contact = contactById.get(deal.contactIds[0] ?? "");
			if (rng.chance(0.72)) {
				const type = rng.weighted([["call", 4], ["meeting", 3], ["task", 4]] as const);
				addActivity({ type, ...copyFor(type, contact, company), ownerId: deal.ownerId, dealId: deal.id, contactId: contact?.id ?? null, companyId: deal.companyId, leadId: null, at: workMoment(rng, addDays(today, rng.int(1, 12))), done: false });
			} else if (rng.chance(0.35)) {
				addActivity({ type: "task", ...copyFor("task", contact, company), ownerId: deal.ownerId, dealId: deal.id, contactId: contact?.id ?? null, companyId: deal.companyId, leadId: null, at: workMoment(rng, addDays(today, -rng.int(1, 6))), done: false });
			}
		}
	}

	for (const lead of leads) {
		if (lead.status === "New" || lead.status === "Converted") continue;
		const n = rng.int(1, 3);
		for (let i = 0; i < n; i += 1) {
			const type = rng.weighted([["call", 5], ["email", 4], ["note", 1]] as const);
			const at = workMoment(rng, lead.createdAt + rng.next() * Math.max(DAY, today - lead.createdAt));
			if (at > nowTs) continue;
			const vars = { first: lead.firstName, city: lead.city, company: lead.companyName, n: "1" };
			const subject = type === "call" ? `Qualification call with ${lead.firstName}` : type === "email" ? "Sent product overview" : "Qualification notes";
			addActivity({ type, subject, body: fill(rng.pick(ACTIVITY_COPY[type].bodies), vars), ownerId: lead.ownerId || "u-rina", dealId: null, contactId: null, companyId: null, leadId: lead.id, at, done: true });
			lead.lastTouchAt = Math.max(lead.lastTouchAt ?? 0, at);
		}
	}

	/* Today's agenda: every rep has something due today, the manager runs the forecast rhythm. */
	const todayPlans: [string, ActivityType, string, number, number][] = [
		["u-rina", "meeting", "Q4 commit review with the Surabaya team", 9, 30],
		["u-rina", "task", "Approve discount request above 15 percent", 13, 0],
		["u-rina", "call", "Forecast call with the Jakarta team", 16, 0],
		["u-hendra", "task", "Audit owner assignment for unassigned leads", 10, 0],
	];
	for (const rep of reps) {
		const openDeals = deals.filter((d) => d.ownerId === rep.id && d.closedAt === null && !staleIds.has(d.id));
		const picks = rng.sample(openDeals, rep.id === "u-andi" ? 4 : rng.int(1, 3));
		for (const deal of picks) {
			const type = rng.weighted([["call", 4], ["meeting", 2], ["task", 4]] as const);
			const contact = contactById.get(deal.contactIds[0] ?? "");
			const company = companyById.get(deal.companyId);
			const at = new Date(today);
			at.setHours(rng.int(9, 16), rng.pick([0, 30]), 0, 0);
			addActivity({ type, ...copyFor(type, contact, company), ownerId: rep.id, dealId: deal.id, contactId: contact?.id ?? null, companyId: deal.companyId, leadId: null, at: at.getTime(), done: false });
		}
	}
	for (const [ownerId, type, subject, h, m] of todayPlans) {
		const at = new Date(today);
		at.setHours(h, m, 0, 0);
		addActivity({ type, subject, body: "", ownerId, dealId: null, contactId: null, companyId: null, leadId: null, at: at.getTime(), done: false });
	}

	/* Account management with existing customers fills the log up to 1,500. */
	const customers = companies.filter((c) => c.tags.includes("Existing customer"));
	while (activities.length < 1500) {
		const company = rng.pick(customers.length ? customers : companies);
		const contact = rng.pick(contactsByCompany.get(company.id) ?? []);
		const type = rng.weighted([["call", 4], ["email", 4], ["meeting", 2], ["note", 2]] as const);
		const at = workMoment(rng, sixMonthsAgo + rng.next() * (today - sixMonthsAgo));
		if (at > nowTs) continue;
		const subjects: Record<string, string> = {
			call: `Quarterly check-in with ${contact.firstName}`,
			email: "Sent the service report for last month",
			meeting: `Account review at the ${company.city} office`,
			note: "Asked about adding licences next year",
		};
		addActivity({ type, subject: subjects[type] ?? "Account check-in", body: fill(rng.pick(ACTIVITY_COPY[type].bodies), { first: contact.firstName, city: company.city, company: company.name, n: "2" }), ownerId: company.ownerId, dealId: null, contactId: contact.id, companyId: company.id, leadId: null, at, done: true });
	}

	/* Derived fields */
	for (const a of activities) {
		if (!a.done) continue;
		if (a.dealId) {
			const deal = deals.find((d) => d.id === a.dealId);
			if (deal) deal.lastActivityAt = Math.max(deal.lastActivityAt ?? 0, a.at);
		}
		if (a.contactId) {
			const contact = contactById.get(a.contactId);
			if (contact) contact.lastContactedAt = Math.max(contact.lastContactedAt ?? 0, a.at);
		}
	}

	/* Quotas: the team's realistic quarter plus 15 percent stretch, split by seniority. */
	const qStart = startOfQuarter(nowTs);
	const qEnd = endOfQuarter(nowTs);
	const users = USERS.map((u) => ({ ...u }));
	const teamWon = deals.filter((d) => d.stageId === "s-won" && (d.closedAt ?? 0) >= qStart).reduce((s, d) => s + d.value, 0);
	const teamWeighted = deals
		.filter((d) => d.closedAt === null && d.closeDate <= qEnd)
		.reduce((s, d) => s + d.value * ((stageById.get(d.stageId)?.probability ?? 0) / 100), 0);
	const repUsers = users.filter((u) => u.role === "rep");
	const weights = repUsers.map((u) => (u.title.startsWith("Senior") ? 1.25 : 1));
	const weightSum = weights.reduce((s, w) => s + w, 0);
	const teamTarget = (teamWon + teamWeighted) * 1.15;
	repUsers.forEach((user, i) => {
		user.quota = Math.max(500_000_000, Math.round((teamTarget * (weights[i] ?? 1)) / weightSum / 250_000_000) * 250_000_000);
	});

	/* Notifications */
	const won = deals.filter((d) => d.stageId === "s-won").sort((a, b) => (b.closedAt ?? 0) - (a.closedAt ?? 0));
	const unassigned = leads.filter((l) => !l.ownerId).sort((a, b) => b.createdAt - a.createdAt);
	const hot = deals.filter((d) => d.stageId === "s-negotiation").sort((a, b) => b.value - a.value);
	const userName = (id: string) => users.find((u) => u.id === id)?.name.split(" ")[0] ?? "A rep";
	const companyName = (id: string) => companyById.get(id)?.name ?? "a client";
	const notifications: AppNotification[] = [];
	const notify = (n: Omit<AppNotification, "id">) => notifications.push({ id: `n-${notifications.length + 1}`, ...n });
	if (won[0]) notify({ at: won[0].closedAt ?? today, title: `${userName(won[0].ownerId)} won ${companyName(won[0].companyId)}`, body: won[0].name, href: `/deals/${won[0].id}`, read: false, userId: "", kind: "deal" });
	if (unassigned[0]) notify({ at: unassigned[0].createdAt, title: `New ${unassigned[0].source} lead is unassigned`, body: `${unassigned[0].firstName} ${unassigned[0].lastName}, ${unassigned[0].companyName}`, href: `/leads/${unassigned[0].id}`, read: false, userId: "", kind: "lead" });
	if (hot[0]) notify({ at: hot[0].stageChangedAt, title: `${companyName(hot[0].companyId)} moved to Negotiation`, body: hot[0].name, href: `/deals/${hot[0].id}`, read: false, userId: "", kind: "deal" });
	notify({ at: today + 7 * 3_600_000, title: "Tasks due today", body: "Your agenda for today is ready in Activities.", href: "/activities", read: false, userId: "", kind: "task" });
	if (won[1]) notify({ at: won[1].closedAt ?? today, title: `${userName(won[1].ownerId)} won ${companyName(won[1].companyId)}`, body: won[1].name, href: `/deals/${won[1].id}`, read: true, userId: "", kind: "deal" });
	if (hot[1]) notify({ at: hot[1].stageChangedAt, title: `${companyName(hot[1].companyId)} moved to Negotiation`, body: hot[1].name, href: `/deals/${hot[1].id}`, read: true, userId: "", kind: "deal" });
	notify({ at: addDays(today, -3) + 9 * 3_600_000, title: "Lead scoring rules updated", body: "Referral leads now score 20 points.", href: "/settings", read: true, userId: "", kind: "system" });

	return { companies, contacts, deals, leads, activities, users, notifications };
}

/** Wipes every table and writes a fresh, deterministic demo tenant. */
export async function seedDatabase(nowTs = Date.now()): Promise<void> {
	const data = generateSeed(nowTs);
	await db.transaction("rw", ALL_TABLES.map((t) => db[t]), async () => {
		await Promise.all(ALL_TABLES.map((t) => db[t].clear()));
		await Promise.all([
			db.users.bulkAdd(data.users),
			db.teams.bulkAdd(TEAMS),
			db.products.bulkAdd(PRODUCTS),
			db.stages.bulkAdd(DEFAULT_STAGES),
			db.scoringRules.bulkAdd(DEFAULT_SCORING_RULES),
			db.companies.bulkAdd(data.companies),
			db.contacts.bulkAdd(data.contacts),
			db.deals.bulkAdd(data.deals),
			db.leads.bulkAdd(data.leads),
			db.activities.bulkAdd(data.activities),
			db.notifications.bulkAdd(data.notifications),
			db.meta.bulkAdd([
				{ key: "seedVersion", value: SEED_VERSION },
				{ key: "seededAt", value: nowTs },
			]),
		]);
	});
}
