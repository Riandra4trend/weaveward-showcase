import type { MentorSlug } from "./types";

/** One block of article body copy. */
export type Block =
	| { type: "p"; text: string }
	| { type: "h2"; text: string }
	| { type: "list"; items: string[] }
	| { type: "quote"; text: string; cite: string }
	| { type: "callout"; title: string; text: string };

export interface Article {
	slug: string;
	title: string;
	/** One sentence, 70 to 160 characters, also used as the meta description. */
	dek: string;
	author: MentorSlug;
	/** ISO date. */
	date: string;
	readMinutes: number;
	/** A file name in src/assets/photos without the extension. */
	photo: string;
	photoAlt: string;
	photoPosition?: string;
	tags: string[];
	/** Course slugs. */
	relatedCourses: string[];
	body: Block[];
}

export const ARTICLES: Article[] = [
	{
		slug: "getting-into-data-analytics",
		title: "How to get into data analytics in Indonesia, from zero",
		dek: "A practical route into data analytics from zero: which skills to learn first, how to build proof, and how to read Indonesian job listings.",
		author: "ayu-larasati",
		date: "2026-10-14",
		readMinutes: 6,
		photo: "class-data",
		photoAlt: "A woman presenting a world map infographic on a large screen to a class",
		photoPosition: "50% 40%",
		tags: ["Data analytics", "Career change", "Beginners"],
		relatedCourses: ["data-analytics-fundamentals", "sql-for-business", "python-data-analysis"],
		body: [
			{
				type: "p",
				text: "Most people who ask me how to get into data analytics expect a list of courses. The honest answer is shorter and harder: learn a small set of tools well, use them on questions that look like real business problems, and show that work in a way a busy hiring manager can check in five minutes. Everything below is what I tell learners in their first week at Lentera, whether they come from accounting, teaching, retail or a fresh degree in something unrelated.",
			},
			{ type: "h2", text: "What a data analyst actually does all week" },
			{
				type: "p",
				text: "Job titles vary. You will see data analyst, business analyst, business intelligence analyst, reporting analyst and insights analyst, often describing the same work. In most Indonesian companies, especially mid-sized ones, that work looks like this: someone in sales, operations or marketing asks a question, you find the data, clean it, answer the question, and explain the answer in a way that leads to a decision.",
			},
			{
				type: "p",
				text: "That last step matters more than beginners expect. An analyst at a distribution company in Surabaya once told our class that half her job was turning a manager's vague worry (\"why does Medan feel slow this quarter?\") into a question the data could answer. The SQL took an hour. Agreeing on what \"slow\" meant took two meetings.",
			},
			{ type: "h2", text: "Learn in this order: spreadsheets, SQL, then a dashboard tool" },
			{
				type: "p",
				text: "There is a lot of noise online about which language to learn first. For a first analyst role in Indonesia, the order below covers what most job listings ask for, and each step builds on the one before.",
			},
			{
				type: "list",
				items: [
					"Spreadsheets: lookups, pivot tables, cleaning dates and rupiah amounts, and checking your totals, because many teams still run on Google Sheets and Excel and interviewers often test here first",
					"SQL: filtering, grouping and joins first, then CTEs and window functions, the skill that most clearly separates an analyst from a strong spreadsheet user",
					"A dashboard tool: Looker Studio, Power BI or Tableau, so pick one and learn to design a page someone can read in two minutes",
					"Basic statistics: medians, distributions, sampling and how to read an A/B test result without overclaiming",
					"Python, later: useful for automation and larger datasets, but rarely the first thing an entry-level interviewer checks",
				],
			},
			{
				type: "p",
				text: "Give yourself roughly two to three months for the first two steps if you study eight hours a week. SQL is where most people stall, usually around joins, because a wrong join gives you a confident wrong number. Practice on datasets where you already know roughly what the answer should be, so you notice when a total suddenly doubles.",
			},
			{
				type: "callout",
				title: "What about Python?",
				text: "Python is worth learning, and we teach it for a reason. But if you are starting from zero, learning Python before SQL tends to mean months of syntax with nothing to show an employer. Get comfortable with SQL first, then add Python when you hit a problem that spreadsheets and SQL cannot handle.",
			},
			{ type: "h2", text: "Build proof, not certificates" },
			{
				type: "p",
				text: "Certificates show you finished something. Hiring managers want to see how you think. The strongest beginner portfolios I review have two or three case studies, each built around a business question rather than a technique. \"Analysis of a sales dataset\" is a technique. \"Why do repeat orders drop after Lebaran at a frozen food reseller?\" is a question, and it forces you to make choices you can talk about in an interview.",
			},
			{
				type: "p",
				text: "For each case study, show the question, the data and its problems, the two or three queries that mattered, one clear chart, and what you would recommend. Keep it to one page or one short notebook. If you used a public dataset, say so, and explain what you would need from a real company to be more confident in your answer.",
			},
			{
				type: "quote",
				text: "I stopped adding new projects and rewrote my best one three times. In interviews, nobody asked about my certificates. They asked why I excluded the returned orders, and I had an answer.",
				cite: "Nadia Rahmawati, Data Analytics Fundamentals learner, Bandung",
			},
			{ type: "h2", text: "Reading job listings without losing heart" },
			{
				type: "p",
				text: "Entry-level listings often ask for two years of experience, three tools and a degree in statistics. Treat those lists as a wish list, not a filter. If you match most of the core skills (spreadsheets, SQL, one dashboard tool) and can show a case study, apply. Internal moves are also common: many analysts start in finance, operations or customer support and move across once they have built reports their team relies on.",
			},
			{
				type: "p",
				text: "Pay is the question everyone asks, and I cannot give you a number that holds. Salaries vary widely by city, company size and industry, and the same title can pay very differently in Jakarta and in Yogyakarta. Before you plan a career change around money, look at current listings and salary surveys for your city, and talk to two or three people doing the job now.",
			},
			{ type: "h2", text: "A realistic first six months" },
			{
				type: "p",
				text: "If you work full time, here is a pace our learners can usually sustain without burning out. Adjust it to your own week, not to someone else's highlight reel.",
			},
			{
				type: "list",
				items: [
					"Month 1: spreadsheet cleaning and pivot tables on one dataset you find interesting",
					"Months 2 and 3: SQL every week, with one small business question answered each week",
					"Month 4: one dashboard and your first written case study",
					"Month 5: a second case study on a different kind of business, plus feedback from someone who works with data",
					"Month 6: CV, LinkedIn profile and practice interviews, then steady applications",
				],
			},
			{
				type: "p",
				text: "That timeline assumes around eight hours a week. Some people move faster, many move slower, and both are fine. What predicts progress is not talent. It is whether you keep showing up after the first frustrating week of joins.",
			},
			{
				type: "p",
				text: "If you want structure, a mentor and a cohort to keep you going, that is what our live courses are for, and you will leave with a portfolio case study, a reviewed CV and mock interviews. If you prefer to start alone, open a spreadsheet this weekend and pick one question about a business you know well. Either way, start with a question, not a tool.",
			},
		],
	},
	{
		slug: "building-a-ux-portfolio",
		title: "Building a UX portfolio that hiring managers actually read",
		dek: "How to structure a UX portfolio that a busy hiring manager can skim in ten minutes and still remember, with a case study outline you can reuse.",
		author: "rania-putri",
		date: "2026-10-28",
		readMinutes: 6,
		photo: "learner-study",
		photoAlt: "A young woman taking notes in a notebook beside a laptop at a cafe table",
		photoPosition: "50% 45%",
		tags: ["UX design", "Portfolio", "Career change"],
		relatedCourses: ["ui-ux-design-bootcamp", "ux-research-in-practice", "figma-essentials"],
		body: [
			{
				type: "p",
				text: "I review a lot of UX portfolios: for our bootcamp graduates, for friends of friends, and as part of hiring panels in my previous roles. The pattern is consistent. Most portfolios are built to impress, and the ones that lead to interviews are built to be read quickly. This article is the advice I give every learner in the last two weeks of the bootcamp, when the pressure to make everything look polished is highest.",
			},
			{ type: "h2", text: "How hiring managers actually read a portfolio" },
			{
				type: "p",
				text: "Assume your first reader has ten minutes and twelve other portfolios open. They skim the first screen, open one case study, and decide whether to read further. They are looking for three things: can you frame a problem, can you make and defend decisions, and can you work with other people. Visual polish helps, but it rarely rescues a weak case study.",
			},
			{
				type: "p",
				text: "So design for the skim. Your home page should say who you are, what kind of work you want, and link straight to your two or three best projects. Skip the long animated intro and the skill bars that rate your Figma at 90 percent. Nobody knows what 90 percent of Figma means, including the person who drew the bar.",
			},
			{ type: "h2", text: "Two or three case studies, not ten" },
			{
				type: "p",
				text: "Beginners often include every class exercise. Pick the two or three projects where you made the most interesting decisions, ideally with real users involved. One strong end-to-end project beats five screen redesigns. An unsolicited redesign of a popular app with no research behind it is the most common portfolio piece we see, and it tells a reader very little about how you work.",
			},
			{
				type: "p",
				text: "If you do not have client work yet, look closer to home. A family business, a community organization, your campus student union or a neighborhood laundry with a confusing ordering process will give you real constraints and real people to interview. That is worth more than an imaginary brief, and it gives you a story nobody else in the pile has.",
			},
			{ type: "h2", text: "A case study structure that works" },
			{
				type: "p",
				text: "There is no single correct template, but this order answers the questions a reader has in the order they have them.",
			},
			{
				type: "list",
				items: [
					"The problem in one or two sentences, and who it affects",
					"Your role, the team, the timeline and the constraints you worked within",
					"What you learned from research, with one or two direct quotes from users",
					"The key decisions, including the options you rejected and why",
					"The final design, shown in context rather than as floating screens",
					"What changed as a result, or what you would measure if it shipped",
					"What you would do differently next time",
				],
			},
			{
				type: "p",
				text: "Keep each case study to something a reader can finish in five to seven minutes. Lead each section with the point, then show the evidence. Hiring managers read headings first, so make your headings say something: \"Riders skipped the tip screen because it appeared after payment\" beats \"Research findings\" every time.",
			},
			{ type: "h2", text: "Show the messy middle" },
			{
				type: "p",
				text: "The most useful part of a case study is usually the part people cut: the early sketches that did not work, the usability test where three of five participants got lost, the conversation with an engineer that changed your layout. That is where a reader sees your judgment. A portfolio that shows only final screens looks like a gallery, not a design process.",
			},
			{
				type: "quote",
				text: "My first portfolio was all final screens. When I added the usability test where my checkout flow failed, two interviewers asked about that page first. It became the story I told in every interview.",
				cite: "Gilang Permana, UI/UX Design Bootcamp graduate, Yogyakarta",
			},
			{
				type: "p",
				text: "Be honest about scale and outcomes. If your project was a class assignment, say so. If you tested with five friends, say that too, then explain what you would do with more time and budget. Inflated claims are easy to spot, and they make readers doubt everything else on the page.",
			},
			{ type: "h2", text: "English, Bahasa Indonesia, or both?" },
			{
				type: "p",
				text: "Many of our learners in Jakarta and Yogyakarta ask this. If you are applying to teams that work in English, or to companies with regional teams, write in clear, simple English. If your target companies work mostly in Bahasa Indonesia, a Bahasa portfolio is perfectly fine. What matters is that the writing is clear: short sentences, plain words, and no phrasing that reads like a translation tool. Ask a friend to read one case study aloud, and wherever they stumble, rewrite.",
			},
			{
				type: "callout",
				title: "Check it on a phone first",
				text: "Open your portfolio on a phone over mobile data, the way a recruiter might between meetings or on a crowded commuter line. If images take more than a few seconds to load or the text is too small to read, fix that before you polish anything else.",
			},
			{
				type: "p",
				text: "Then check your links. A surprising number of portfolios we review point to a Figma file that asks for access, or a prototype that no longer loads. Set sharing to view only, test every link in a private browser window, and keep a PDF of each case study in case a reader cannot open the live version.",
			},
			{
				type: "p",
				text: "Before you send your portfolio to anyone, run through this short list. It takes twenty minutes and catches most of the problems I see in reviews.",
			},
			{
				type: "list",
				items: [
					"Your best case study is linked from the first screen",
					"Every image has a caption that says what the reader should notice",
					"Your contact details and a PDF version are easy to find",
					"Confidential client details are removed or blurred",
					"Someone outside design has read it and can explain your project back to you",
				],
			},
			{
				type: "p",
				text: "A portfolio is never finished, and that is fine. Send it when it is clear and honest, then improve it based on the questions people ask in interviews. Those questions tell you exactly what your readers want to know, and no template can do that for you.",
			},
		],
	},
	{
		slug: "learning-while-working-full-time",
		title: "Learning while working full time: a realistic weekly plan",
		dek: "A weekly study plan for working professionals in Jakarta and Yogyakarta, built around commutes, evening classes and protected Saturday mornings.",
		author: "dewi-anggraini",
		date: "2026-11-18",
		readMinutes: 6,
		photo: "learner-park",
		photoAlt: "A smiling woman working on a laptop outdoors in a park",
		photoPosition: "50% 40%",
		tags: ["Study habits", "Working professionals", "Career change"],
		relatedCourses: ["data-analytics-fundamentals", "product-management-essentials", "digital-marketing-strategy"],
		body: [
			{
				type: "p",
				text: "Most of our learners have a full-time job, a commute and a family that expects to see them occasionally. I was one of them: I took my first product course while working in operations, sitting in traffic on the way home from Kuningan two evenings a week. The plan below is what I wish someone had given me then, and it is roughly what we suggest to every learner before their cohort starts.",
			},
			{ type: "h2", text: "Start with your real week, not your ideal one" },
			{
				type: "p",
				text: "Before you plan study time, write down what your week actually looked like for the last seven days. Include the commute, the overtime that happens more often than you admit, family dinners, Friday prayers or Sunday service, and the nights you were simply too tired to think. Most people discover they have far less free time than they assumed. That is useful information, not a reason to give up.",
			},
			{
				type: "p",
				text: "Write the audit down in a simple table: day, fixed commitments, travel time, and the hours left over. Share it with whoever you live with. A partner or parent who knows that two evenings a week are class nights is far more likely to help protect them, and you are far less likely to quietly give them away to a late meeting or a long group chat.",
			},
			{
				type: "p",
				text: "Then decide on a realistic number of hours. Most of our live courses ask for 7 to 8 hours a week. If your honest audit shows four free hours, choose a self-paced course or a later cohort, rather than starting a course you will fall behind in by week three.",
			},
			{ type: "h2", text: "A weekly plan that holds up" },
			{
				type: "p",
				text: "Here is a plan built around a weekday evening cohort that meets on Monday and Wednesday from 19.00 to 21.30 WIB. Swap the days if your cohort meets on Tuesday and Thursday.",
			},
			{
				type: "list",
				items: [
					"Monday evening: live class, camera on, questions in the chat as they come up",
					"Tuesday commute: 20 to 30 minutes reviewing Monday's notes or rewatching the hardest part of the recording",
					"Wednesday evening: live class",
					"Thursday and Friday: rest, or a short catch-up if work was quiet",
					"Saturday morning: two to three hours on the weekly project, before the day fills up",
					"Sunday: off, apart from a 15-minute look at next week's materials",
				],
			},
			{
				type: "p",
				text: "That adds up to roughly seven or eight hours, with two free evenings and most of the weekend left. The rest days are not a luxury. Learners who try to study every evening usually crash around week four, often right when work gets busy.",
			},
			{
				type: "callout",
				title: "Eat before class",
				text: "It sounds trivial, but hunger is the most common reason people drop off camera at 19.30. If you get home late, pack or order something you can eat quickly at your desk by 18.45, and keep water and a notebook within reach.",
			},
			{ type: "h2", text: "Use the dead time: commute, lunch, waiting" },
			{
				type: "p",
				text: "If you ride the commuter line from Bogor or Bekasi, or sit in Jakarta traffic on the way home, that is often 60 to 90 minutes a day. You cannot do deep work there, but you can do the small things that keep you moving: rewatch a ten-minute section of a recording, review your notes, read a short article, or draft the questions you want to ask in the next class. Download recordings over office Wi-Fi so you are not relying on patchy mobile data between stations.",
			},
			{
				type: "p",
				text: "Lunch breaks work the same way. Fifteen minutes of reading three times a week is almost an hour you did not have to find in the evening. Keep a short list of these small tasks in your phone's notes, so you never spend the first ten minutes of a break deciding what to do.",
			},
			{ type: "h2", text: "Protect Saturday morning, but not all of Saturday" },
			{
				type: "p",
				text: "Saturday morning is when most learners do their best work. Our hybrid cohorts meet in the Jakarta and Yogyakarta studios on Saturdays from 09.00 to 15.00 for that reason: people are rested and work messages are quiet. If you are in an online cohort, treat Saturday morning the same way. Pick a fixed start time, leave your phone in another room, and work on the project rather than on catching up with videos.",
			},
			{
				type: "p",
				text: "Then stop. Keep Saturday evening and Sunday for family, friends and rest. The learners who finish strong are rarely the ones who study the most hours. They are the ones who still want to open their laptop in week seven.",
			},
			{ type: "h2", text: "When a week falls apart" },
			{
				type: "p",
				text: "It will happen. Month-end closing, a sick child, a product launch, or a flood that turns your commute into a three-hour trip. Plan for it rather than pretending it will not happen. The rule we suggest is simple: when you miss a week, do not try to catch up on everything. Watch the recording of the class that matters most for the project, skip the optional reading, and tell your mentor. Mentors see this every cohort and would much rather adjust a deadline than watch you disappear quietly.",
			},
			{
				type: "quote",
				text: "I missed almost all of week five because of a system migration at work. I told my mentor on Monday, watched one recording on the train, and handed in a smaller project. Nobody minded. What would have hurt was saying nothing.",
				cite: "Rizky Ramadhan, Product Management Essentials learner, Jakarta",
			},
			{
				type: "p",
				text: "Talk to your manager early, too. Many managers are supportive when they see the course connects to your work, and some teams can offer flexible hours on class nights or a small learning budget. Ask before the course starts, not in the middle of a crisis. Even if the answer is no, they will understand why you leave on time on class nights.",
			},
			{
				type: "p",
				text: "A course lasts a few months. Plan it like a project with a fixed scope, protect the hours you have, and accept that some weeks will be lighter than others. Steady and slightly boring beats intense and abandoned, every time.",
			},
		],
	},
];

export function articleBySlug(slug: string): Article | undefined {
	return ARTICLES.find((article) => article.slug === slug);
}

/** The article body as Markdown, for llms.txt and plain-text exports. */
export function articleMarkdown(article: Article): string {
	return article.body
		.map((block) => {
			switch (block.type) {
				case "p":
					return block.text;
				case "h2":
					return `### ${block.text}`;
				case "list":
					return block.items.map((item) => `- ${item}`).join("\n");
				case "quote":
					return `> ${block.text} (${block.cite})`;
				case "callout":
					return `**${block.title}**: ${block.text}`;
			}
		})
		.join("\n\n");
}
