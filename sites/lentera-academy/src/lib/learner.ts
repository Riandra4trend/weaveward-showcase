/** Browser-side learner state: enrolments, lesson progress and calendar files. Everything stays in localStorage. */
import type { ClientCohort, ClientCourse } from "./catalog";

export interface Enrolment {
	reference: string;
	course: string;
	cohort?: string;
	plan: "full" | "3" | "6";
	method: string;
	promo?: string;
	amountToday: number;
	total: number;
	monthly: number;
	/** The final instalment, which absorbs rounding; older saved enrolments may lack it. */
	lastMonthly?: number;
	name: string;
	email: string;
	phone: string;
	city: string;
	createdAt: string;
}

const ENROLMENTS = "lentera-enrolments";
const LAST = "lentera-last-enrolment";
const progressKey = (slug: string) => `lentera-progress:${slug}`;

export function readCatalog(): { today: string; courses: ClientCourse[] } {
	const node = document.getElementById("lentera-catalog");
	return JSON.parse(node?.textContent ?? '{"today":"","courses":[]}');
}

export function readEnrolments(): Enrolment[] {
	try {
		const value = JSON.parse(localStorage.getItem(ENROLMENTS) ?? "[]");
		return Array.isArray(value) ? value : [];
	} catch {
		return [];
	}
}

export function saveEnrolment(enrolment: Enrolment): void {
	const list = readEnrolments().filter((item) => item.course !== enrolment.course);
	localStorage.setItem(ENROLMENTS, JSON.stringify([enrolment, ...list]));
	localStorage.setItem(LAST, enrolment.reference);
}

export function lastEnrolment(): Enrolment | undefined {
	const reference = localStorage.getItem(LAST);
	return readEnrolments().find((item) => item.reference === reference);
}

export function readProgress(slug: string): string[] {
	try {
		const value = JSON.parse(localStorage.getItem(progressKey(slug)) ?? "[]");
		return Array.isArray(value) ? value : [];
	} catch {
		return [];
	}
}

export function writeProgress(slug: string, done: string[]): void {
	localStorage.setItem(progressKey(slug), JSON.stringify(done));
}

export function makeReference(): string {
	const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
	const random = Array.from(crypto.getRandomValues(new Uint8Array(6)), (byte) => alphabet[byte % alphabet.length]).join("");
	return `LA-${random.slice(0, 3)}-${random.slice(3)}`;
}

const DAY_INDEX: Record<string, number> = { Sunday: 0, Monday: 1, Tuesday: 2, Wednesday: 3, Thursday: 4, Friday: 5, Saturday: 6 };

/** The first class on or after `from` for a cohort, as an ISO date. */
export function nextClassDate(cohort: ClientCohort, from: string): string {
	const start = from > cohort.start ? from : cohort.start;
	const days = cohort.days.split(" and ").map((day) => DAY_INDEX[day]);
	const [y, m, d] = start.split("-").map(Number);
	for (let offset = 0; offset < 14; offset += 1) {
		const date = new Date(Date.UTC(y, m - 1, d + offset));
		if (days.includes(date.getUTCDay())) return date.toISOString().slice(0, 10);
	}
	return cohort.start;
}

export interface CalendarEvent {
	uid: string;
	title: string;
	date: string;
	startTime: string;
	endTime: string;
	location: string;
	description: string;
}

const icsText = (value: string) => value.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");

/** A standards-compliant .ics file with the time in Asia/Jakarta (UTC+7, no daylight saving). */
export function buildIcs(event: CalendarEvent): string {
	const stamp = (date: string, time: string) => `${date.replaceAll("-", "")}T${time.replace(":", "")}00`;
	const now = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
	return [
		"BEGIN:VCALENDAR",
		"VERSION:2.0",
		"PRODID:-//Lentera Academy//Concept demo//EN",
		"CALSCALE:GREGORIAN",
		"METHOD:PUBLISH",
		"BEGIN:VTIMEZONE",
		"TZID:Asia/Jakarta",
		"BEGIN:STANDARD",
		"DTSTART:19700101T000000",
		"TZOFFSETFROM:+0700",
		"TZOFFSETTO:+0700",
		"TZNAME:WIB",
		"END:STANDARD",
		"END:VTIMEZONE",
		"BEGIN:VEVENT",
		`UID:${event.uid}@lentera.example`,
		`DTSTAMP:${now}`,
		`DTSTART;TZID=Asia/Jakarta:${stamp(event.date, event.startTime)}`,
		`DTEND;TZID=Asia/Jakarta:${stamp(event.date, event.endTime)}`,
		`SUMMARY:${icsText(event.title)}`,
		`LOCATION:${icsText(event.location)}`,
		`DESCRIPTION:${icsText(event.description)}`,
		"BEGIN:VALARM",
		"TRIGGER:-PT1H",
		"ACTION:DISPLAY",
		`DESCRIPTION:${icsText(event.title)}`,
		"END:VALARM",
		"END:VEVENT",
		"END:VCALENDAR",
		"",
	].join("\r\n");
}

/** Points a link at a downloadable .ics file. */
export function wireIcsLink(link: HTMLAnchorElement, event: CalendarEvent, filename: string): void {
	const blob = new Blob([buildIcs(event)], { type: "text/calendar;charset=utf-8" });
	if (link.dataset.blob) URL.revokeObjectURL(link.dataset.blob);
	const url = URL.createObjectURL(blob);
	link.dataset.blob = url;
	link.href = url;
	link.download = filename;
}

/** The first live session a learner should put in their calendar: the cohort's first class or the next self-paced Q&A. */
export function firstSession(course: ClientCourse, cohortId: string | undefined, today: string): CalendarEvent | undefined {
	const cohort = course.cohorts.find((item) => item.id === cohortId);
	if (cohort) {
		const date = nextClassDate(cohort, today);
		return {
			uid: `${cohort.id}-${date}`,
			title: `${course.title}: live class`,
			date,
			startTime: cohort.startTime,
			endTime: cohort.endTime,
			location: cohort.address ?? "Online. The video link is sent to your email 24 hours before class",
			description: `${course.title}, ${cohort.place} cohort. ${cohort.time}. Lentera Academy concept demo: no seat was booked.`,
		};
	}
	if (course.nextQna) {
		return {
			uid: `${course.slug}-qna-${course.nextQna.date}`,
			title: `${course.title}: live Q&A`,
			date: course.nextQna.date,
			startTime: course.nextQna.startTime,
			endTime: course.nextQna.endTime,
			location: "Online. The video link is sent to your email 24 hours before the session",
			description: `Monthly live Q&A for ${course.title} learners. Lentera Academy concept demo: nothing was purchased.`,
		};
	}
	return undefined;
}
