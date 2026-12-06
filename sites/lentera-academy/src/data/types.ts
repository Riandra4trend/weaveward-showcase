/** Shared shapes for the course catalogue. Every course, cohort, review and person is fictional. */

export type TrackId = "data" | "design" | "marketing" | "engineering" | "product";
export type Level = "Beginner" | "Intermediate" | "Advanced";
export type Format = "live" | "self-paced";
export type Schedule = "weekday-evenings" | "weekends";
export type City = "Jakarta" | "Yogyakarta";
export type MentorSlug =
	| "ayu-larasati"
	| "bagas-pratama"
	| "hendra-wijaya"
	| "rania-putri"
	| "sekar-wulandari"
	| "fajar-nugroho"
	| "raka-aditya"
	| "dewi-anggraini";

export interface Cohort {
	/** Unique across the site, for example "daf-jan27-online". */
	id: string;
	/** ISO dates, for example "2027-01-12". */
	start: string;
	end: string;
	schedule: Schedule;
	/** "Tuesday and Thursday" or "Saturday". */
	days: string;
	/** 24-hour times in WIB, for example "19:00" and "21:30". */
	startTime: string;
	endTime: string;
	/** Online cohorts meet on video; hybrid cohorts meet in the studio on Saturdays and online on weeknights. */
	mode: "online" | "hybrid";
	city?: City;
	seats: number;
	seatsLeft: number;
}

export interface SyllabusWeek {
	/** "1" or "3 to 4". */
	week: string;
	title: string;
	lessons: string[];
	/** A graded project or exercise finished that week. */
	project?: string;
}

export interface Review {
	author: string;
	/** Job title and city, for example "Operations analyst, Bandung". */
	role: string;
	rating: number;
	/** ISO date. */
	date: string;
	title: string;
	body: string;
}

export interface FaqItem {
	question: string;
	answer: string;
}

export interface Course {
	slug: string;
	title: string;
	track: TrackId;
	level: Level;
	format: Format;
	/** Live cohorts: length in weeks. Self-paced: the suggested pace in weeks. */
	weeks: number;
	hoursPerWeek: number;
	/** Full price in rupiah. */
	price: number;
	/** Live cohorts only: a lower price for anyone who enrols on or before `until` (ISO date). */
	earlyBird?: { price: number; until: string };
	/** The outcome-led hero headline, for example "Turn messy spreadsheets into decisions your team trusts". */
	outcome: string;
	/** One or two sentences for cards, meta descriptions and llms.txt. */
	summary: string;
	/** Four outcomes, each starting with a verb. */
	outcomes: string[];
	forWho: string[];
	prerequisites: string[];
	syllabus: SyllabusWeek[];
	mentors: MentorSlug[];
	tools: string[];
	sampleProject: { title: string; brief: string; deliverables: string[] };
	rating: number;
	reviewCount: number;
	learners: number;
	reviews: Review[];
	faq: FaqItem[];
	/** A file name in src/assets/photos without the extension. */
	photo: string;
	photoAlt: string;
	photoPosition?: string;
	/** Live courses: two to four cohorts. Self-paced: empty. */
	cohorts: Cohort[];
	/** Self-paced courses only: the access period and the monthly live Q&A. */
	selfPaced?: {
		accessMonths: number;
		/** The next live Q&A on video, used for the calendar invite. */
		nextQna: { date: string; startTime: string; endTime: string };
	};
}
