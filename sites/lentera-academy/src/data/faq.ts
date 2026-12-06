import type { FaqItem } from "./types";

export interface FaqGroup {
	id: string;
	title: string;
	items: FaqItem[];
}

export const FAQ: FaqGroup[] = [
	{
		id: "choosing",
		title: "Choosing a course",
		items: [
			{
				question: "What is the difference between a live cohort and a self-paced course?",
				answer: "A live cohort has a fixed start date, two evening classes or one Saturday class a week with a mentor, a small group of classmates and graded projects with written feedback. A self-paced course is recorded lessons and exercises you can start today, with 12 months of access and a live group Q&A once a month.",
			},
			{
				question: "I have no background in tech. Where should I start?",
				answer: "Every Beginner course assumes no prior experience in its subject. If you are unsure between two tracks, start with a self-paced course from Rp 890.000 to test your interest, or book a free 20-minute call with an advisor on WhatsApp.",
			},
			{
				question: "Do I get a certificate?",
				answer: "Yes, a Lentera certificate of completion when you finish the required projects. It is our own certificate, not a government or university credential. Most learners find the portfolio projects matter more to employers.",
			},
		],
	},
	{
		id: "schedule",
		title: "Classes and schedule",
		items: [
			{
				question: "When do live classes take place?",
				answer: "Weekday evening cohorts meet online twice a week from 19.00 to 21.30 WIB. Weekend cohorts meet on Saturday from 09.00 to 15.00 WIB, either online or in our studios in Jakarta (Cikini) and Yogyakarta (Kotabaru) for hybrid cohorts.",
			},
			{
				question: "How does a hybrid cohort work?",
				answer: "Hybrid cohorts meet in person at the studio on Saturdays and join a short online check-in on one weeknight. Learners who cannot come to the studio on a given Saturday can join that class on video.",
			},
			{
				question: "What if I miss a class?",
				answer: "Every live class is recorded and posted within 24 hours. You can ask questions in the cohort chat and at your mentor's weekly office hour.",
			},
		],
	},
	{
		id: "payment",
		title: "Payment and instalments",
		items: [
			{
				question: "Can I pay in instalments?",
				answer: "Yes. Courses from Rp 1.000.000 can be paid in 3 monthly instalments at 0% interest. Courses from Rp 3.000.000 can also be paid in 6 monthly instalments with a 4% service fee included in the total.",
			},
			{
				question: "Which payment methods do you accept?",
				answer: "QRIS, BCA, Mandiri and BNI virtual accounts, credit or debit cards, GoPay and OVO. Instalments are charged on the same date each month to the method you choose.",
			},
			{
				question: "Do you have discounts?",
				answer: "Live cohorts have an early-bird price until the date shown on each course. The code LENTERA20 gives 20% off self-paced courses only. Learning paths are 15% cheaper than buying the same courses one by one.",
			},
			{
				question: "What is your refund policy?",
				answer: "Live cohorts: a full refund if you withdraw within 7 days of the start date. Self-paced courses: a full refund within 7 days of purchase if you have watched less than 20% of the lessons.",
			},
		],
	},
	{
		id: "career",
		title: "Career support",
		items: [
			{
				question: "Do you guarantee a job after the course?",
				answer: "No. Nobody can honestly guarantee a job. What we do provide in every live cohort is a CV and LinkedIn review, two mock interviews, portfolio feedback from your mentor and access to our job-board digest.",
			},
			{
				question: "How long does career support last?",
				answer: "Career support is available during your cohort and for 6 months after you finish, including one extra mock interview and portfolio review on request.",
			},
		],
	},
];

export const ALL_FAQ: FaqItem[] = FAQ.flatMap((group) => group.items);

/** The questions shown on the home page. */
export const HOME_FAQ: FaqItem[] = [FAQ[0].items[0], FAQ[1].items[0], FAQ[2].items[0], FAQ[3].items[0], FAQ[2].items[3]];
