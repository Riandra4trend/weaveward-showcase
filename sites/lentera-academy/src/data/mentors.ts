import type { MentorSlug, TrackId } from "./types";

export interface Mentor {
	slug: MentorSlug;
	name: string;
	/** What they teach at Lentera. */
	title: string;
	/** Their day job, at a fictional company. */
	dayJob: string;
	city: string;
	track: TrackId;
	years: number;
	learnersMentored: number;
	rating: number;
	bio: string[];
	expertise: string[];
	/** A line in their own words, shown as a pull quote. */
	quote: string;
	/** Office hours for enrolled learners. */
	officeHours: string;
	photo: string;
	photoPosition: string;
}

export const MENTORS: Mentor[] = [
	{
		slug: "ayu-larasati",
		name: "Ayu Larasati",
		title: "Data analytics lead mentor",
		dayJob: "Head of Analytics at Pasar Sore, a fictional grocery delivery app",
		city: "Jakarta",
		track: "data",
		years: 9,
		learnersMentored: 640,
		rating: 4.9,
		bio: [
			"Ayu started in a bank's credit operations team, copying numbers between spreadsheets every month-end. She taught herself SQL to stop doing that, and nine years later runs an analytics team of twelve.",
			"At Lentera she designed the Data Analytics Fundamentals syllabus around the questions her own team gets asked every week: why did sales drop, which customers are leaving, and is this promotion worth it.",
		],
		expertise: ["SQL and BigQuery", "Retention and cohort analysis", "Dashboard design", "Hiring junior analysts"],
		quote: "Nobody hires you for knowing a formula. They hire you because you can explain what the number means for Monday's decision.",
		officeHours: "Wednesday 20.00 to 21.00 WIB on video",
		photo: "mentor-ayu",
		photoPosition: "50% 22%",
	},
	{
		slug: "bagas-pratama",
		name: "Bagas Pratama",
		title: "Python and data engineering mentor",
		dayJob: "Senior Data Engineer at Rantai Logistik, a fictional freight platform",
		city: "Yogyakarta",
		track: "data",
		years: 8,
		learnersMentored: 410,
		rating: 4.8,
		bio: [
			"Bagas studied physics at a university in Yogyakarta and fell into data while automating lab reports in Python. He now builds the pipelines that track tens of thousands of shipments a day across Java and Sumatra.",
			"He teaches Python the way he wishes he had learned it: with messy real-shaped data first and theory second, and with every notebook reviewed line by line.",
		],
		expertise: ["Python and pandas", "Data cleaning at scale", "Automation and scheduling", "Code review for analysts"],
		quote: "Your first notebook will be ugly. Your fifth will be readable. That is the whole point of doing five.",
		officeHours: "Saturday 13.00 to 14.00 WIB at Lentera Studio Kotabaru and on video",
		photo: "mentor-bagas",
		photoPosition: "50% 30%",
	},
	{
		slug: "hendra-wijaya",
		name: "Hendra Wijaya",
		title: "UI and product design mentor",
		dayJob: "Lead Product Designer at Kantong, a fictional e-wallet",
		city: "Jakarta",
		track: "design",
		years: 10,
		learnersMentored: 520,
		rating: 4.9,
		bio: [
			"Hendra designed print layouts for a Surabaya newspaper before moving to apps. He has since shipped payment, onboarding and merchant flows used by millions of people in Indonesia.",
			"He runs the weekly design critiques in the UI/UX Design Bootcamp and is known for asking one question about every screen: what is the person trying to finish here?",
		],
		expertise: ["Interface design systems", "Figma components and prototyping", "Design critique", "Mobile payment flows"],
		quote: "Pretty screens get likes. Clear screens get used. Learn the second one first.",
		officeHours: "Thursday 20.00 to 21.00 WIB on video",
		photo: "mentor-hendra",
		photoPosition: "50% 22%",
	},
	{
		slug: "rania-putri",
		name: "Rania Putri",
		title: "UX research lead mentor",
		dayJob: "Principal UX Researcher at Klinik Saku, a fictional telehealth app",
		city: "Yogyakarta",
		track: "design",
		years: 8,
		learnersMentored: 380,
		rating: 4.8,
		bio: [
			"Rania trained as a psychologist and spent her first years running field interviews for a public health programme in Central Java. She now leads research for a health app with users from Aceh to Papua.",
			"She teaches research as a practical habit: short interviews, honest synthesis and findings that a product team can act on the same week.",
		],
		expertise: ["User interviews", "Usability testing", "Research synthesis", "Portfolio reviews"],
		quote: "Five honest interviews beat fifty survey answers you never read properly.",
		officeHours: "Tuesday 20.00 to 21.00 WIB on video",
		photo: "mentor-rania",
		photoPosition: "38% 30%",
	},
	{
		slug: "sekar-wulandari",
		name: "Sekar Wulandari",
		title: "Content and social media mentor",
		dayJob: "Content Lead at Rumah Tenun, a fictional homeware brand",
		city: "Jakarta",
		track: "marketing",
		years: 7,
		learnersMentored: 450,
		rating: 4.8,
		bio: [
			"Sekar grew a small batik reseller's Instagram from a few hundred followers to a community that sells out weekly drops. She now runs content for a homeware brand with stores in four cities.",
			"Her lessons focus on content calendars a small team can keep up with, and on reading the numbers that actually show whether content sells.",
		],
		expertise: ["Content strategy", "Short-form video", "Community building", "Social media analytics"],
		quote: "Post less, but post things people would miss if you stopped.",
		officeHours: "Monday 20.00 to 21.00 WIB on video",
		photo: "mentor-sekar",
		photoPosition: "50% 28%",
	},
	{
		slug: "fajar-nugroho",
		name: "Fajar Nugroho",
		title: "Performance marketing mentor",
		dayJob: "Growth Marketing Manager at Jalan Pulang, a fictional travel app",
		city: "Jakarta",
		track: "marketing",
		years: 9,
		learnersMentored: 360,
		rating: 4.7,
		bio: [
			"Fajar has managed paid media budgets for travel, fintech and fashion brands, and has made, by his own count, every expensive mistake at least once.",
			"He teaches the mechanics of ads platforms alongside the maths of whether a campaign pays for itself, so learners can defend a budget in front of a finance team.",
		],
		expertise: ["Search and social ads", "Measurement and attribution", "Landing page testing", "Marketing budgets"],
		quote: "A cheap click that never buys is the most expensive thing in marketing.",
		officeHours: "Wednesday 20.00 to 21.00 WIB on video",
		photo: "mentor-fajar",
		photoPosition: "50% 20%",
	},
	{
		slug: "raka-aditya",
		name: "Raka Aditya",
		title: "Web development lead mentor",
		dayJob: "Staff Engineer at Kasir Kita, a fictional point-of-sale startup",
		city: "Bandung",
		track: "engineering",
		years: 11,
		learnersMentored: 590,
		rating: 4.9,
		bio: [
			"Raka wrote his first website for his uncle's printing shop in Bandung and never stopped. He has built web apps for retailers, a ride-hailing start-up and a point-of-sale company used by small shops across Indonesia.",
			"He leads the Full-Stack Web Development cohort, reviews every capstone pull request himself and runs a Saturday debugging clinic that learners say is the best hour of the week.",
		],
		expertise: ["JavaScript and TypeScript", "React", "Node.js and PostgreSQL", "Code review"],
		quote: "Reading error messages slowly is a superpower. Most bugs tell you exactly where they live.",
		officeHours: "Saturday 15.30 to 16.30 WIB on video",
		photo: "mentor-raka",
		photoPosition: "50% 28%",
	},
	{
		slug: "dewi-anggraini",
		name: "Dewi Anggraini",
		title: "Product management lead mentor",
		dayJob: "Group Product Manager at Pelita Edu, a fictional education platform",
		city: "Jakarta",
		track: "product",
		years: 10,
		learnersMentored: 430,
		rating: 4.8,
		bio: [
			"Dewi moved into product from customer support, where she learned what users really complain about. She has led teams building payments, marketplace search and learning apps.",
			"At Lentera she teaches product management as a set of habits: talk to users, write things down, choose what not to build, and measure whether it worked.",
		],
		expertise: ["Product discovery", "Roadmaps and prioritisation", "Metrics and experiments", "Stakeholder communication"],
		quote: "The roadmap is not a promise. It is the best bet you can explain today.",
		officeHours: "Tuesday 20.00 to 21.00 WIB on video",
		photo: "mentor-dewi",
		photoPosition: "50% 26%",
	},
];

export function mentorBySlug(slug: string): Mentor | undefined {
	return MENTORS.find((mentor) => mentor.slug === slug);
}

export function requireMentor(slug: MentorSlug): Mentor {
	const mentor = mentorBySlug(slug);
	if (!mentor) throw new Error(`Unknown mentor ${slug}`);
	return mentor;
}
