import { requireCourse } from "./courses";
import { POLICY } from "./site";
import type { Course, TrackId } from "./types";

export interface LearningPath {
	slug: string;
	title: string;
	track: TrackId;
	role: string;
	summary: string;
	/** Course slugs in the order they are taken. */
	courses: string[];
	/** What each step adds, in the same order as `courses`. */
	steps: string[];
	/** The portfolio a learner finishes the path with. */
	portfolio: string[];
}

export const PATHS: LearningPath[] = [
	{
		slug: "data-analyst-path",
		title: "Data Analyst Path",
		track: "data",
		role: "Junior data or business analyst",
		summary: "Three courses that take you from your first SQL query to Python notebooks, with a dashboard and two case studies for your portfolio.",
		courses: ["sql-for-business", "data-analytics-fundamentals", "python-data-analysis"],
		steps: [
			"Warm up at your own pace: SQL basics before the live cohort starts",
			"The core: spreadsheets, SQL, dashboards and a capstone case study with mentors",
			"Level up: Python and pandas for bigger, messier data",
		],
		portfolio: ["A Looker Studio dashboard", "A SQL case study with a recommendation", "A Python analysis notebook"],
	},
	{
		slug: "ui-ux-designer-path",
		title: "UI/UX Designer Path",
		track: "design",
		role: "Junior UI/UX or product designer",
		summary: "Learn Figma first, go through the full bootcamp, then sharpen your research so your case studies show how you think, not only what you drew.",
		courses: ["figma-essentials", "ui-ux-design-bootcamp", "ux-research-in-practice"],
		steps: [
			"Get fluent in Figma before day one of the bootcamp",
			"The core: research, flows, interface design and two case studies",
			"Go deeper on interviews and usability tests for stronger case studies",
		],
		portfolio: ["Two end-to-end case studies", "A clickable Figma prototype", "A usability test report"],
	},
	{
		slug: "digital-marketer-path",
		title: "Digital Marketer Path",
		track: "marketing",
		role: "Digital or growth marketer",
		summary: "Content first, then strategy, then paid ads with real budgets in a sandbox, so you can plan a campaign and prove whether it worked.",
		courses: ["content-and-social", "digital-marketing-strategy", "performance-ads"],
		steps: [
			"Build a content habit and a calendar you can keep",
			"The core: positioning, channels, funnels and a full marketing plan",
			"Run paid campaigns, read the numbers and defend a budget",
		],
		portfolio: ["A 30-day content calendar", "A channel strategy for a local brand", "A paid campaign report with a budget plan"],
	},
	{
		slug: "front-end-developer-path",
		title: "Front-end Developer Path",
		track: "engineering",
		role: "Junior front-end developer",
		summary: "JavaScript foundations, enough Figma to read a designer's file, then React with code reviews on every pull request.",
		courses: ["javascript-foundations", "figma-essentials", "react-frontend"],
		steps: [
			"Learn JavaScript properly, at your own pace",
			"Read and inspect design files the way front-end teams do",
			"Build and ship React apps with mentor code reviews",
		],
		portfolio: ["Three small JavaScript projects on GitHub", "A React app deployed to the web", "Reviewed pull requests you can link to"],
	},
	{
		slug: "product-manager-path",
		title: "Product Manager Path",
		track: "product",
		role: "Associate product manager",
		summary: "Product habits, research skills and the analytics to measure what shipped: the three things interviewers probe most for first product roles.",
		courses: ["product-management-essentials", "ux-research-in-practice", "product-analytics"],
		steps: [
			"The core: discovery, prioritisation, specs and roadmaps",
			"Talk to users well and turn findings into decisions",
			"Set metrics, read funnels and run experiments",
		],
		portfolio: ["A product spec and roadmap", "A research synthesis", "An experiment plan with success metrics"],
	},
];

export interface PathTotals {
	courses: Course[];
	fullPrice: number;
	price: number;
	saving: number;
	weeks: number;
	hours: number;
}

/** The combined price applies the path discount to the full course prices. */
export function pathTotals(path: LearningPath): PathTotals {
	const courses = path.courses.map(requireCourse);
	const fullPrice = courses.reduce((sum, course) => sum + course.price, 0);
	const price = Math.round((fullPrice * (1 - POLICY.pathDiscountPercent / 100)) / 1000) * 1000;
	return {
		courses,
		fullPrice,
		price,
		saving: fullPrice - price,
		weeks: courses.reduce((sum, course) => sum + course.weeks, 0),
		hours: courses.reduce((sum, course) => sum + course.weeks * course.hoursPerWeek, 0),
	};
}

export function pathBySlug(slug: string): LearningPath | undefined {
	return PATHS.find((path) => path.slug === slug);
}
