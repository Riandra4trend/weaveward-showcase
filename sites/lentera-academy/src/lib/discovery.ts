/** Facts and page text for llms.txt and llms-full.txt, built from the same data the pages render. */
import type { LlmsDocument, LlmsLink } from "@showcase/seo";
import { articleMarkdown, ARTICLES } from "../data/blog";
import { CORPORATE, HOW_IT_WORKS, STORIES } from "../data/content";
import { cohortPlace, COURSES, FORMAT_LABEL, upcomingCohorts } from "../data/courses";
import { FAQ } from "../data/faq";
import { MENTORS, requireMentor } from "../data/mentors";
import { PATHS, pathTotals } from "../data/paths";
import { CAMPUSES, PAYMENT_METHODS, POLICY, SITE } from "../data/site";
import { TRACKS, trackById } from "../data/tracks";
import type { Course } from "../data/types";
import { basePrice, dayDate, isEarlyBird, longDate, quotePlans, rupiah, scheduleText, wibRange } from "./pricing";

const live = COURSES.filter((course) => course.format === "live");
const selfPaced = COURSES.filter((course) => course.format === "self-paced");

export const KEY_FACTS: string[] = [
	`Business: ${SITE.name}, an ${SITE.schemaType} founded in ${SITE.founded}, teaching working professionals and fresh graduates in Indonesia. Classes are in English with Indonesian support.`,
	`Tracks: ${TRACKS.map((track) => `${track.label} (${track.role})`).join(", ")}.`,
	`Courses: ${COURSES.length} in total, ${live.length} live cohorts and ${selfPaced.length} self-paced courses, priced ${rupiah(Math.min(...COURSES.map((c) => c.price)))} to ${rupiah(Math.max(...COURSES.map((c) => c.price)))}.`,
	"Live schedule: weekday evening cohorts meet online twice a week, 19.00 to 21.30 WIB. Weekend cohorts meet on Saturday, 09.00 to 15.00 WIB, online or hybrid at the Jakarta or Yogyakarta studio. Every class is recorded within 24 hours.",
	`Self-paced: lessons unlock on enrolment, 12 months access and a monthly live Q&A on video.`,
	`Instalments: 3 monthly payments at 0% interest on courses from ${rupiah(POLICY.threeMonthMin)}; 6 monthly payments with a ${POLICY.sixMonthFeePercent}% service fee on courses from ${rupiah(POLICY.sixMonthMin)}.`,
	`Discounts: early-bird prices on live cohorts until the date shown on each course. Promo code ${POLICY.promo.code} gives ${POLICY.promo.percent}% off ${POLICY.promo.appliesTo}. Learning paths cost ${POLICY.pathDiscountPercent}% less than their courses bought separately.`,
	`Payment methods: ${PAYMENT_METHODS.join(", ")}.`,
	`Refunds: live cohorts are fully refunded within ${POLICY.refundDays} days of the start date; self-paced courses within ${POLICY.refundDays} days of purchase if less than 20% of lessons were watched.`,
	"Career support: CV and LinkedIn review, two mock interviews and portfolio feedback in every live cohort, for 6 months after finishing. Lentera does not guarantee jobs.",
	"Certificates: a Lentera certificate of completion, not a government or university credential.",
	...CAMPUSES.map((campus) => `${campus.name}: ${campus.streetAddress}, ${campus.addressLocality} ${campus.postalCode}, ${campus.addressRegion}. Hours: ${campus.hours}. ${campus.note}.`),
	`Contact: ${SITE.email}, telephone ${SITE.telephone}, WhatsApp ${SITE.whatsapp} (weekdays 09.00 to 21.00 WIB). Team training: ${SITE.corporateEmail}.`,
];

const priceLine = (course: Course) => {
	const price = basePrice(course, SITE.today);
	const plans = quotePlans(price);
	const early = isEarlyBird(course, SITE.today) && course.earlyBird ? ` (early bird until ${longDate(course.earlyBird.until)}, then ${rupiah(course.price)})` : "";
	const instalments = plans
		.filter((plan) => plan.id !== "full" && plan.available)
		.map((plan) => scheduleText(plan))
		.join(" or ");
	return `${rupiah(price)}${early}${instalments ? `; instalments ${instalments}` : ""}${course.format === "self-paced" ? `; ${POLICY.promo.code} gives ${POLICY.promo.percent}% off` : ""}`;
};

const courseMarkdown = (course: Course) => {
	const cohorts = upcomingCohorts(course);
	const schedule =
		course.format === "live"
			? cohorts
					.map(
						(cohort) =>
							`- ${dayDate(cohort.start)} to ${dayDate(cohort.end)}, ${cohortPlace(cohort)}, ${cohort.days} ${wibRange(cohort.startTime, cohort.endTime)}, ${cohort.seatsLeft === 0 ? "fully booked" : `${cohort.seatsLeft} of ${cohort.seats} seats left`}`,
					)
					.join("\n")
			: `- Self-paced, ${course.selfPaced?.accessMonths ?? 12} months access. Next live Q&A ${dayDate(course.selfPaced?.nextQna.date ?? SITE.today)}, ${wibRange(course.selfPaced?.nextQna.startTime ?? "10:00", course.selfPaced?.nextQna.endTime ?? "11:00")}`;
	return [
		`${course.outcome}. ${course.summary}`,
		`Track: ${trackById(course.track).label}. Level: ${course.level}. Format: ${FORMAT_LABEL[course.format]}. Length: ${course.weeks} weeks, about ${course.hoursPerWeek} hours a week. Rating ${course.rating} from ${course.reviewCount} reviews.`,
		`Price: ${priceLine(course)}.`,
		`Mentors: ${course.mentors.map((slug) => `${requireMentor(slug).name} (${requireMentor(slug).title})`).join(", ")}.`,
		`Tools: ${course.tools.join(", ")}.`,
		`Who it is for:\n${course.forWho.map((item) => `- ${item}`).join("\n")}`,
		`Prerequisites:\n${course.prerequisites.map((item) => `- ${item}`).join("\n")}`,
		`Outcomes:\n${course.outcomes.map((item) => `- ${item}`).join("\n")}`,
		`Schedule:\n${schedule}`,
		`Syllabus:\n${course.syllabus.map((week) => `- Week ${week.week}, ${week.title}: ${week.lessons.join("; ")}${week.project ? `. Project: ${week.project}` : ""}`).join("\n")}`,
		`Sample project, ${course.sampleProject.title}: ${course.sampleProject.brief}`,
		`FAQ:\n${course.faq.map((item) => `**${item.question}** ${item.answer}`).join("\n\n")}`,
	].join("\n\n");
};

export const LLMS_SECTIONS: { title: string; links: LlmsLink[] }[] = [
	{
		title: "Start here",
		links: [
			{ title: "Home", path: "/", description: "Tracks, upcoming cohorts with seats left, how learning works, pricing and FAQ" },
			{ title: "All courses", path: "/courses/", description: `Catalogue of ${COURSES.length} courses with filters for track, level, format, duration, price, schedule and city; search with ?q=` },
			{ title: "Learning paths", path: "/paths/", description: "Bundles of three courses with a combined price and timeline" },
			{ title: "Compare courses", path: "/compare/", description: "Side-by-side comparison of up to three courses; preselect with ?courses=a,b,c" },
			{ title: "FAQ", path: "/faq/", description: "Schedules, instalments, refunds, certificates and career support" },
		],
	},
	{
		title: "Courses",
		links: COURSES.map((course) => ({
			title: course.title,
			path: `/courses/${course.slug}/`,
			description: `${FORMAT_LABEL[course.format]}, ${course.level}, ${course.weeks} weeks, ${rupiah(basePrice(course, SITE.today))}`,
		})),
	},
	{
		title: "Mentors",
		links: [
			{ title: "All mentors", path: "/mentors/", description: "Eight practitioners who teach part time" },
			...MENTORS.map((mentor) => ({ title: mentor.name, path: `/mentors/${mentor.slug}/`, description: mentor.title })),
		],
	},
	{
		title: "For teams and reading",
		links: [
			{ title: "Training for teams", path: "/corporate/", description: "Private cohorts, reserved seats and one-day workshops with an enquiry form" },
			{ title: "Blog", path: "/blog/", description: "Practical guides on careers in tech" },
			...ARTICLES.map((article) => ({ title: article.title, path: `/blog/${article.slug}/`, description: article.dek })),
		],
	},
];

export function fullDocuments(): LlmsDocument[] {
	return [
		{
			title: "Home",
			path: "/",
			markdown: `${SITE.description}\n\n${KEY_FACTS.map((fact) => `- ${fact}`).join("\n")}\n\nHow learning works:\n${HOW_IT_WORKS.map((step) => `- ${step.title}: ${step.text}`).join("\n")}\n\nLearner stories (fictional examples):\n${STORIES.map((story) => `- ${story.name}, ${story.before}. ${story.after}. "${story.quote}"`).join("\n")}`,
		},
		{
			title: "Course catalogue",
			path: "/courses/",
			markdown: TRACKS.map(
				(track) =>
					`### ${track.label}\n\n${COURSES.filter((course) => course.track === track.id)
						.map((course) => `- **${course.title}** (${FORMAT_LABEL[course.format]}, ${course.level}, ${course.weeks} weeks): ${priceLine(course)}. ${course.summary}`)
						.join("\n")}`,
			).join("\n\n"),
		},
		...COURSES.map((course) => ({ title: course.title, path: `/courses/${course.slug}/`, markdown: courseMarkdown(course) })),
		{
			title: "Learning paths",
			path: "/paths/",
			markdown: PATHS.map((path) => {
				const totals = pathTotals(path);
				return `### ${path.title}\n\n${path.summary} For: ${path.role}. Courses in order: ${totals.courses.map((course) => course.title).join(", ")}. Combined price ${rupiah(totals.price)} instead of ${rupiah(totals.fullPrice)} (save ${rupiah(totals.saving)}). About ${totals.weeks} weeks and ${totals.hours} hours in total. Portfolio: ${path.portfolio.join(", ")}.`;
			}).join("\n\n"),
		},
		{
			title: "Mentors",
			path: "/mentors/",
			markdown: MENTORS.map(
				(mentor) =>
					`### ${mentor.name}\n\n${mentor.title}. ${mentor.dayJob}. Based in ${mentor.city}; ${mentor.years} years in the field; ${mentor.learnersMentored} learners mentored. ${mentor.bio.join(" ")} Expertise: ${mentor.expertise.join(", ")}. Office hours: ${mentor.officeHours}.`,
			).join("\n\n"),
		},
		{
			title: "Training for teams",
			path: "/corporate/",
			markdown: `Formats:\n${CORPORATE.formats.map((format) => `- ${format.title} (${format.detail}): ${format.text}`).join("\n")}\n\nIndicative prices: private cohorts from Rp 4.500.000 per learner with a minimum of 10; reserved seats at the public cohort price minus 10% from 3 learners; one-day workshops from Rp 18.000.000 for up to 30 people. Invoices with 30-day payment terms.\n\nProcess:\n${CORPORATE.steps.map((step) => `- ${step}`).join("\n")}\n\nEnquiries: ${SITE.corporateEmail}.`,
		},
		...ARTICLES.map((article) => ({
			title: article.title,
			path: `/blog/${article.slug}/`,
			markdown: `By ${requireMentor(article.author).name}, ${requireMentor(article.author).title}. Published ${longDate(article.date)}.\n\n${articleMarkdown(article)}`,
		})),
		{
			title: "FAQ",
			path: "/faq/",
			markdown: FAQ.map((group) => `### ${group.title}\n\n${group.items.map((item) => `**${item.question}**\n\n${item.answer}`).join("\n\n")}`).join("\n\n"),
		},
	];
}
