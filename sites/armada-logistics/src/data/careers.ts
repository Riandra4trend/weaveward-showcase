import type { Faq, Role } from "./types";

export const ROLES: Role[] = [
	{
		id: "operations-coordinator-sea-freight-jkt",
		title: "Operations Coordinator, Sea Freight",
		team: "Sea freight operations",
		hub: "JKT",
		employmentType: "FULL_TIME",
		salary: { min: 7_500_000, max: 10_000_000 },
		datePosted: "2026-11-10",
		validThrough: "2027-01-31",
		summary:
			"Run daily FCL and LCL bookings out of Tanjung Priok: confirm space with carriers, plan CFS stuffing, and keep customers informed until cargo is delivered at the other hub.",
		responsibilities: [
			"Book container space on domestic sailings and confirm cut-offs with customers",
			"Plan CFS stuffing for LCL consolidations and check Packing Lists against received cargo",
			"Coordinate empty pickup, gate-in and laden return with our trucking team",
			"Issue Bills of Lading and send pre-alerts to destination hubs",
			"Handle delays, rollovers and claims with the customer and the carrier",
			"Keep shipment status in our system accurate to the hour",
		],
		requirements: [
			"Diploma or bachelor's degree, any field",
			"At least 2 years in freight forwarding, shipping lines or port operations",
			"Working knowledge of Bill of Lading, Surat Jalan and DG documents",
			"Comfortable with spreadsheets and a transport management system",
			"Clear written English and Bahasa Indonesia",
			"Able to work one Saturday shift in three",
		],
		benefits: [
			"BPJS Kesehatan and BPJS Ketenagakerjaan",
			"THR of one month's salary",
			"Private health cover for you and your family",
			"Shift meal and transport allowance",
			"Annual training budget of Rp 5.000.000",
		],
	},
	{
		id: "warehouse-shift-supervisor-sub",
		title: "Warehouse Shift Supervisor",
		team: "Fulfilment, Surabaya Margomulyo",
		hub: "SUB",
		employmentType: "FULL_TIME",
		salary: { min: 6_500_000, max: 8_500_000 },
		datePosted: "2026-11-18",
		validThrough: "2027-02-15",
		summary:
			"Lead a shift of 25 to 35 pickers, packers and forklift operators at our 12,000 m² Margomulyo fulfilment centre, and make sure every order received by 14:00 WIB leaves the same day.",
		responsibilities: [
			"Plan staffing for each shift against order forecasts and inbound schedules",
			"Hit same-day dispatch for every order received by 14:00 WIB",
			"Run courier handovers to JNE, J&T Express, SiCepat, Anteraja and Paxel",
			"Lead daily safety briefings and forklift checks",
			"Investigate stock discrepancies and pick errors, and fix the cause",
		],
		requirements: [
			"At least 3 years in warehouse operations, including 1 year leading a team",
			"Experience with a warehouse management system and handheld scanners",
			"Understanding of FEFO picking and cycle counting",
			"Willing to work rotating morning and afternoon shifts",
			"Lives within commuting distance of Margomulyo, Surabaya",
		],
		benefits: [
			"BPJS Kesehatan and BPJS Ketenagakerjaan",
			"THR of one month's salary",
			"Shift allowance and overtime paid per Ministry of Manpower rules",
			"Quarterly performance bonus",
		],
	},
	{
		id: "account-executive-eastern-indonesia-mks",
		title: "Account Executive, Eastern Indonesia",
		team: "Sales",
		hub: "MKS",
		employmentType: "FULL_TIME",
		salary: { min: 9_000_000, max: 13_000_000 },
		datePosted: "2026-11-24",
		validThrough: "2027-02-28",
		summary:
			"Grow our customer base across Sulawesi, Maluku and Papua: distributors, contractors and mining suppliers who ship between Java and the east.",
		responsibilities: [
			"Find and win new shippers across Sulawesi, Maluku and Papua",
			"Prepare sea, air and project cargo proposals with our pricing team",
			"Visit customers and sites regularly, including travel to Jayapura and Kendari",
			"Review volumes with key accounts each quarter",
			"Keep the CRM pipeline and forecasts up to date",
		],
		requirements: [
			"At least 3 years in B2B sales, ideally logistics or industrial goods",
			"Network among distributors or contractors in eastern Indonesia",
			"Able to explain W/M, volumetric weight and FCL pricing to customers",
			"Driving licence (SIM A) and willingness to travel about one week a month",
			"Fluent Bahasa Indonesia and good business English",
		],
		benefits: [
			"BPJS Kesehatan and BPJS Ketenagakerjaan",
			"THR of one month's salary",
			"Monthly sales commission on gross margin",
			"Company laptop and phone allowance",
			"Travel and accommodation paid for customer visits",
		],
	},
];

export const CAREER_FAQS: Faq[] = [
	{
		question: "How do I apply?",
		answer: "Send your CV and a short note on why the role fits you to careers@armada.example, with the role title in the subject line.",
	},
	{
		question: "How long does the process take?",
		answer: "Usually 3 to 4 weeks from application to offer. We reply to every applicant within 10 working days.",
	},
	{
		question: "Do you hire people without logistics experience?",
		answer: "For warehouse and junior operations roles, yes. Supervisor and sales roles need the experience listed in the advert.",
	},
	{
		question: "Do you ever charge recruitment fees?",
		answer: "Never. Armada does not ask applicants for money at any stage. Report any request like this to careers@armada.example.",
	},
];

export const HIRING_STEPS: { title: string; body: string }[] = [
	{ title: "Application review", body: "Our people team reads every CV and replies within 10 working days." },
	{ title: "Phone screen", body: "A 30 minute call about your experience, salary expectations and availability." },
	{ title: "Interview and site visit", body: "Meet your future manager at the hub, see the operation and work through a practical case." },
	{ title: "Offer and onboarding", body: "Written offer within a week of the interview, then two weeks of onboarding with a buddy." },
];
