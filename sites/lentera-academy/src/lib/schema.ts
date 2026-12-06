/** JSON-LD builders for the academy's own entities: courses with their cohorts, and mentors. */
import { absoluteUrl, type JsonLdNode, nodeId } from "@showcase/seo";
import { getImage } from "astro:assets";
import { cohortPlace, timeRequired } from "../data/courses";
import { requireMentor, type Mentor } from "../data/mentors";
import { photo } from "../data/photos";
import { CAMPUSES, SITE } from "../data/site";
import type { Cohort, Course } from "../data/types";
import { basePrice } from "./pricing";

const ORG = { "@id": nodeId("/", "organization") };

const DAY_URL: Record<string, string> = {
	Monday: "https://schema.org/Monday",
	Tuesday: "https://schema.org/Tuesday",
	Wednesday: "https://schema.org/Wednesday",
	Thursday: "https://schema.org/Thursday",
	Saturday: "https://schema.org/Saturday",
};

/** A WebP rendition of a downloaded photo, for JSON-LD and Open Graph. */
export async function photoUrl(name: string, width = 1200): Promise<string> {
	const image = await getImage({ src: photo(name), width, format: "webp" });
	return image.src;
}

export function mentorRef(slug: Mentor["slug"]): JsonLdNode {
	return { "@id": nodeId(`/mentors/${slug}/`, "person") };
}

function cohortNode(course: Course, cohort: Cohort): JsonLdNode {
	const campus = CAMPUSES.find((candidate) => candidate.city === cohort.city);
	return {
		"@type": "CourseInstance",
		"@id": nodeId(`/courses/${course.slug}/`, cohort.id),
		name: `${course.title}, ${cohortPlace(cohort)}, from ${cohort.start}`,
		courseMode: cohort.mode === "hybrid" ? ["Blended", "Onsite", "Online"] : "Online",
		startDate: cohort.start,
		endDate: cohort.end,
		courseSchedule: {
			"@type": "Schedule",
			repeatFrequency: "P1W",
			byDay: cohort.days.split(" and ").map((day) => DAY_URL[day]),
			startDate: cohort.start,
			endDate: cohort.end,
			startTime: cohort.startTime,
			endTime: cohort.endTime,
			scheduleTimezone: "Asia/Jakarta",
		},
		courseWorkload: `PT${course.hoursPerWeek}H`,
		location:
			cohort.mode === "hybrid" && campus
				? { "@id": nodeId("/", `campus-${campus.slug}`) }
				: { "@type": "VirtualLocation", url: absoluteUrl(`/courses/${course.slug}/`) },
		instructor: course.mentors.map(mentorRef),
		maximumAttendeeCapacity: cohort.seats,
		remainingAttendeeCapacity: cohort.seatsLeft,
		offers: {
			"@type": "Offer",
			price: basePrice(course, SITE.today).toFixed(0),
			priceCurrency: "IDR",
			availability: cohort.seatsLeft > 0 ? "https://schema.org/InStock" : "https://schema.org/SoldOut",
			url: absoluteUrl(`/courses/${course.slug}/`),
		},
	};
}

export function courseNode(course: Course, image?: string, withReviews = false): JsonLdNode {
	const path = `/courses/${course.slug}/`;
	const instances: JsonLdNode[] =
		course.format === "live"
			? course.cohorts.map((cohort) => cohortNode(course, cohort))
			: [
					{
						"@type": "CourseInstance",
						"@id": nodeId(path, "self-paced"),
						name: `${course.title}, self-paced`,
						courseMode: "Online",
						courseWorkload: timeRequired(course),
						location: { "@type": "VirtualLocation", url: absoluteUrl(path) },
						instructor: course.mentors.map(mentorRef),
					},
				];
	return {
		"@type": "Course",
		"@id": nodeId(path, "course"),
		name: course.title,
		description: course.summary,
		url: absoluteUrl(path),
		image: image ? absoluteUrl(image) : undefined,
		provider: ORG,
		inLanguage: "en",
		educationalLevel: course.level,
		timeRequired: timeRequired(course),
		teaches: course.outcomes,
		coursePrerequisites: course.prerequisites,
		availableLanguage: ["en", "id"],
		offers: {
			"@type": "Offer",
			category: "Paid",
			price: basePrice(course, SITE.today).toFixed(0),
			priceCurrency: "IDR",
			availability: "https://schema.org/InStock",
			url: absoluteUrl(path),
			seller: ORG,
			...(course.earlyBird && SITE.today <= course.earlyBird.until ? { priceValidUntil: course.earlyBird.until } : {}),
		},
		hasCourseInstance: instances,
		aggregateRating: { "@type": "AggregateRating", ratingValue: course.rating, reviewCount: course.reviewCount, bestRating: 5, worstRating: 1 },
		review: withReviews
			? course.reviews.map((review) => ({
					"@type": "Review",
					author: { "@type": "Person", name: review.author },
					datePublished: review.date,
					name: review.title,
					reviewBody: review.body,
					reviewRating: { "@type": "Rating", ratingValue: review.rating, bestRating: 5, worstRating: 1 },
				}))
			: undefined,
	};
}

export function personNode(slug: Mentor["slug"], image?: string): JsonLdNode {
	const mentor = requireMentor(slug);
	const path = `/mentors/${mentor.slug}/`;
	return {
		"@type": "Person",
		"@id": nodeId(path, "person"),
		name: mentor.name,
		jobTitle: mentor.title,
		description: mentor.bio[0],
		url: absoluteUrl(path),
		image: image ? absoluteUrl(image) : undefined,
		knowsAbout: mentor.expertise,
		affiliation: ORG,
		homeLocation: { "@type": "Place", name: `${mentor.city}, Indonesia` },
	};
}
