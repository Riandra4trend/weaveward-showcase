/** Copy for the home and corporate pages. The learner stories are fictional and covered by the demo notice. */

export const STATS = [
	{ value: "6.800+", label: "learners since 2021" },
	{ value: "4.8/5", label: "average course rating" },
	{ value: "8", label: "mentors who work in the field" },
	{ value: "2", label: "studios, Jakarta and Yogyakarta" },
];

export const HOW_IT_WORKS = [
	{
		id: "live",
		title: "Live classes, after work",
		text: "Two evenings a week from 19.00 WIB, or Saturdays online or in our Jakarta and Yogyakarta studios. Every class is recorded within 24 hours.",
		detail: "Groups of 20 to 40",
	},
	{
		id: "mentors",
		title: "Mentors who do the job",
		text: "Your mentors work as analysts, designers, marketers, engineers and product managers. They hold weekly office hours and give written feedback on every project.",
		detail: "Office hours every week",
	},
	{
		id: "projects",
		title: "Projects, not quizzes",
		text: "Each course is built around graded projects set in Indonesian businesses, ending in a capstone you can show in an interview.",
		detail: "3 to 6 projects per course",
	},
	{
		id: "career",
		title: "Career support, stated plainly",
		text: "A CV and LinkedIn review, two mock interviews and portfolio feedback, during the course and for 6 months after. We do not promise jobs; we help you prepare for them.",
		detail: "6 months after you finish",
	},
] as const;

export interface Story {
	name: string;
	before: string;
	after: string;
	course: string;
	quote: string;
	photo: string;
	photoAlt: string;
	photoPosition: string;
}

export const STORIES: Story[] = [
	{
		name: "Intan Permatasari",
		before: "Admin staff at a logistics firm, Bekasi",
		after: "Now a junior data analyst",
		course: "data-analytics-fundamentals",
		quote: "I took the Tuesday and Thursday cohort after work. My capstone on late deliveries became the thing every interviewer asked about.",
		photo: "learner-hijab",
		photoAlt: "Intan, wearing a white hijab, working on a laptop at a cafe table",
		photoPosition: "50% 30%",
	},
	{
		name: "Kevin Halim",
		before: "Retail store supervisor, Surabaya",
		after: "Now a front-end developer",
		course: "full-stack-web-development",
		quote: "Sixteen weeks of evenings was hard. Raka's code reviews were blunt and kind at the same time, and my pull requests got better every week.",
		photo: "learner-man",
		photoAlt: "Kevin, wearing glasses and a grey shirt, smiling at his laptop in a cafe",
		photoPosition: "70% 40%",
	},
	{
		name: "Larasati Dewanti",
		before: "Fresh graduate in communication, Yogyakarta",
		after: "Now a UI/UX designer at a local agency",
		course: "ui-ux-design-bootcamp",
		quote: "The Saturday classes at Kotabaru gave me a routine and classmates to work with. The critiques taught me to explain my design choices.",
		photo: "learner-smile",
		photoAlt: "Larasati, smiling at the camera while using a laptop",
		photoPosition: "50% 30%",
	},
];

export const CORPORATE = {
	formats: [
		{
			id: "private",
			title: "Private cohort",
			text: "A live course for your team only, scheduled around your calendar, online or at your office in Jakarta or Yogyakarta.",
			detail: "From 10 learners",
		},
		{
			id: "seats",
			title: "Reserved seats",
			text: "Send people to our public cohorts with one invoice and a monthly progress report for their managers.",
			detail: "From 3 learners",
		},
		{
			id: "workshop",
			title: "One-day workshop",
			text: "A focused day on one topic such as dashboards, UX research or paid ads, built around your own data or product.",
			detail: "Up to 30 people",
		},
	],
	steps: [
		"A 30-minute call to understand your team's goals and current skills",
		"A short skills survey for the people you plan to send",
		"A proposal with the format, schedule, mentors and a fixed price",
		"Monthly progress reports and a final review with team leads",
	],
	topics: ["Data analytics", "UI/UX design", "Digital marketing", "Web development", "Product management"],
	teamSizes: ["3 to 9 people", "10 to 24 people", "25 to 49 people", "50 people or more"],
};
