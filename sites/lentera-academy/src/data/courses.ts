import { DATA_COURSES } from "./courses/data";
import { DESIGN_COURSES } from "./courses/design";
import { ENGINEERING_COURSES } from "./courses/engineering";
import { MARKETING_COURSES } from "./courses/marketing";
import { PRODUCT_COURSES } from "./courses/product";
import { SITE } from "./site";
import type { Cohort, Course } from "./types";

export const COURSES: Course[] = [...DATA_COURSES, ...DESIGN_COURSES, ...MARKETING_COURSES, ...ENGINEERING_COURSES, ...PRODUCT_COURSES];

export function courseBySlug(slug: string): Course | undefined {
	return COURSES.find((course) => course.slug === slug);
}

export function requireCourse(slug: string): Course {
	const course = courseBySlug(slug);
	if (!course) throw new Error(`Unknown course ${slug}`);
	return course;
}

/** Cohorts that have not started yet, soonest first. */
export function upcomingCohorts(course: Course): Cohort[] {
	return course.cohorts.filter((cohort) => cohort.start > SITE.today).sort((a, b) => a.start.localeCompare(b.start));
}

/** The first cohort with a free seat, or undefined for self-paced and fully booked courses. */
export function nextOpenCohort(course: Course): Cohort | undefined {
	return upcomingCohorts(course).find((cohort) => cohort.seatsLeft > 0);
}

/** Every open cohort across the catalogue, soonest first, for the home page. */
export function cohortCalendar(): { course: Course; cohort: Cohort }[] {
	return COURSES.flatMap((course) => upcomingCohorts(course).map((cohort) => ({ course, cohort }))).sort((a, b) =>
		a.cohort.start.localeCompare(b.cohort.start),
	);
}

export const LEVEL_ORDER = { Beginner: 0, Intermediate: 1, Advanced: 2 } as const;

/** Duration bands used by the catalogue filter. */
export const DURATIONS = [
	{ id: "short", label: "Up to 4 weeks", test: (weeks: number) => weeks <= 4 },
	{ id: "medium", label: "5 to 8 weeks", test: (weeks: number) => weeks >= 5 && weeks <= 8 },
	{ id: "long", label: "9 weeks or more", test: (weeks: number) => weeks >= 9 },
] as const;

export const PRICE_BANDS = [
	{ id: "under-2", label: "Under Rp 2 juta", max: 2_000_000, min: 0 },
	{ id: "2-6", label: "Rp 2 to 6 juta", max: 6_000_000, min: 2_000_000 },
	{ id: "over-6", label: "Over Rp 6 juta", max: Number.POSITIVE_INFINITY, min: 6_000_000 },
] as const;

export const SCHEDULE_LABEL = { "weekday-evenings": "Weekday evenings", weekends: "Weekends" } as const;
export const FORMAT_LABEL = { live: "Live cohort", "self-paced": "Self-paced" } as const;

export function cohortPlace(cohort: Cohort): string {
	return cohort.mode === "hybrid" ? `Hybrid, ${cohort.city}` : "Online";
}

/** How many syllabus weeks end in a graded project. */
export function projectCount(course: Course): number {
	return course.syllabus.filter((week) => week.project).length;
}

/** ISO 8601 duration for schema.org timeRequired, for example PT80H. */
export function timeRequired(course: Course): string {
	return `PT${course.weeks * course.hoursPerWeek}H`;
}
