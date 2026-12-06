/**
 * A compact copy of the catalogue for the browser: the enrolment form, the confirmation page,
 * the compare table and the learner dashboard all read it from one JSON script tag.
 */
import { cohortPlace, COURSES, upcomingCohorts } from "../data/courses";
import { requireMentor } from "../data/mentors";
import { CAMPUSES, SITE } from "../data/site";
import { trackById } from "../data/tracks";
import type { Course } from "../data/types";
import { basePrice, dayDate, isEarlyBird, wibRange } from "./pricing";

export interface ClientCohort {
	id: string;
	start: string;
	end: string;
	label: string;
	place: string;
	days: string;
	startTime: string;
	endTime: string;
	time: string;
	mode: "online" | "hybrid";
	schedule: string;
	seatsLeft: number;
	seats: number;
	address?: string;
}

export interface ClientCourse {
	slug: string;
	title: string;
	track: string;
	trackLabel: string;
	level: string;
	format: "live" | "self-paced";
	weeks: number;
	hoursPerWeek: number;
	price: number;
	listPrice: number;
	earlyBirdUntil?: string;
	rating: number;
	reviewCount: number;
	learners: number;
	projects: number;
	tools: string[];
	outcome: string;
	mentors: string[];
	certificate: string;
	cohorts: ClientCohort[];
	nextQna?: { date: string; startTime: string; endTime: string };
	accessMonths?: number;
	syllabus: { week: string; title: string; lessons: string[]; project?: string }[];
}

function toClient(course: Course): ClientCourse {
	const early = isEarlyBird(course, SITE.today);
	return {
		slug: course.slug,
		title: course.title,
		track: course.track,
		trackLabel: trackById(course.track).label,
		level: course.level,
		format: course.format,
		weeks: course.weeks,
		hoursPerWeek: course.hoursPerWeek,
		price: basePrice(course, SITE.today),
		listPrice: course.price,
		earlyBirdUntil: early ? course.earlyBird?.until : undefined,
		rating: course.rating,
		reviewCount: course.reviewCount,
		learners: course.learners,
		projects: course.syllabus.filter((week) => week.project).length,
		tools: course.tools,
		outcome: course.outcome,
		mentors: course.mentors.map((slug) => requireMentor(slug).name),
		certificate: "Lentera certificate of completion",
		cohorts: upcomingCohorts(course).map((cohort) => {
			const campus = CAMPUSES.find((candidate) => candidate.city === cohort.city);
			return {
				id: cohort.id,
				start: cohort.start,
				end: cohort.end,
				label: `${dayDate(cohort.start)}, ${cohortPlace(cohort)}`,
				place: cohortPlace(cohort),
				days: cohort.days,
				startTime: cohort.startTime,
				endTime: cohort.endTime,
				time: `${cohort.days}, ${wibRange(cohort.startTime, cohort.endTime)}`,
				mode: cohort.mode,
				schedule: cohort.schedule,
				seatsLeft: cohort.seatsLeft,
				seats: cohort.seats,
				address: cohort.mode === "hybrid" && campus ? `${campus.name}, ${campus.streetAddress}, ${campus.addressLocality} ${campus.postalCode}` : undefined,
			};
		}),
		nextQna: course.selfPaced?.nextQna,
		accessMonths: course.selfPaced?.accessMonths,
		syllabus: course.syllabus.map((week) => ({ week: week.week, title: week.title, lessons: week.lessons, project: week.project })),
	};
}

export function clientCatalog(): { today: string; courses: ClientCourse[] } {
	return { today: SITE.today, courses: COURSES.map(toClient) };
}
