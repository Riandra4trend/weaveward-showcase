import type { Concern } from "../data/products";

/** The five skin quiz questions and the rules that turn answers into a routine. Shared by the page and its script. */
export type SkinAnswer = "oily" | "combination" | "normal" | "dry" | "unsure";
export type Sensitivity = "rarely" | "sometimes" | "often";
export type Exposure = "indoors" | "commute" | "outdoors";
export type Minutes = "2" | "5" | "10";

export interface QuizAnswers {
	skin: SkinAnswer;
	concerns: Concern[];
	sensitivity: Sensitivity;
	exposure: Exposure;
	minutes: Minutes;
}

export interface QuizOption {
	value: string;
	label: string;
	hint: string;
}

export interface QuizQuestion {
	id: keyof QuizAnswers;
	title: string;
	help: string;
	multiple?: number;
	options: QuizOption[];
}

export const QUESTIONS: QuizQuestion[] = [
	{
		id: "skin",
		title: "How does your skin feel by midday?",
		help: "Think of a normal weekday, a few hours after your morning routine.",
		options: [
			{ value: "oily", label: "Shiny all over", hint: "I blot or powder more than once a day" },
			{ value: "combination", label: "Shiny T-zone, normal cheeks", hint: "Forehead and nose get oily, the rest is fine" },
			{ value: "normal", label: "Comfortable", hint: "Rarely tight, rarely shiny" },
			{ value: "dry", label: "Tight or flaky", hint: "I reach for moisturiser during the day" },
			{ value: "unsure", label: "I am not sure", hint: "We will start with a balanced routine" },
		],
	},
	{
		id: "concerns",
		title: "What would you most like to change?",
		help: "Pick up to two. We will focus your serums and treatments on these.",
		multiple: 2,
		options: [
			{ value: "acne", label: "Breakouts and pores", hint: "Spots, blackheads, visible pores" },
			{ value: "dullness", label: "Dullness and dark marks", hint: "Tired look, uneven tone, post-blemish marks" },
			{ value: "dehydration", label: "Dehydration", hint: "Tight after AC, fine dry lines, makeup clings" },
			{ value: "sensitivity", label: "Redness and sensitivity", hint: "Flushing, stinging, reacts easily" },
			{ value: "sun", label: "Sun protection", hint: "I want a sunscreen I will actually wear" },
		],
	},
	{
		id: "sensitivity",
		title: "How often does a new product sting or make you red?",
		help: "This decides how gentle your routine needs to be.",
		options: [
			{ value: "rarely", label: "Rarely or never", hint: "My skin tolerates most things" },
			{ value: "sometimes", label: "Sometimes", hint: "Strong acids or fragrance can bother me" },
			{ value: "often", label: "Often", hint: "I flush, itch or sting easily" },
		],
	},
	{
		id: "exposure",
		title: "How much sun and humidity does your day hold?",
		help: "Including your commute and time by a window.",
		options: [
			{ value: "indoors", label: "Mostly indoors with AC", hint: "Office or home, short trips outside" },
			{ value: "commute", label: "A daily commute outdoors", hint: "Motorbike, KRL, TransJakarta or walking" },
			{ value: "outdoors", label: "Outdoors for hours", hint: "Field work, sport, beach or kids' activities" },
		],
	},
	{
		id: "minutes",
		title: "How many minutes can you give each routine?",
		help: "Be honest. A routine you keep beats a perfect one you skip.",
		options: [
			{ value: "2", label: "About 2 minutes", hint: "The essentials only" },
			{ value: "5", label: "About 5 minutes", hint: "Essentials plus a targeted serum" },
			{ value: "10", label: "10 minutes or more", hint: "The full ritual, with weekly treatments" },
		],
	},
];

export interface RoutineStep {
	slug: string;
	why: string;
	/** A note such as "Twice a week". */
	note?: string;
}

export interface Routine {
	am: RoutineStep[];
	pm: RoutineStep[];
	headline: string;
	summary: string;
}

const SKIN_WORDS: Record<Exclude<SkinAnswer, "unsure">, string> = {
	oily: "oily",
	combination: "combination",
	normal: "normal",
	dry: "dry",
};

const CONCERN_WORDS: Record<Concern, string> = {
	acne: "breakouts",
	dullness: "dullness",
	dehydration: "dehydration",
	sensitivity: "redness",
	sun: "sun protection",
};

export function buildRoutine(answers: QuizAnswers): Routine {
	const skin = answers.skin === "unsure" ? "combination" : answers.skin;
	const reactive = answers.sensitivity === "often";
	const minutes = Number(answers.minutes);
	const fallback: Concern = skin === "dry" ? "dehydration" : skin === "oily" ? "acne" : "dullness";
	const targeted = answers.concerns.filter((concern) => concern !== "sun");
	const primary: Concern = targeted[0] ?? fallback;
	const secondary: Concern | undefined = targeted[1];

	const moisturiser: RoutineStep =
		skin === "dry" || (reactive && skin === "normal") || (skin === "normal" && primary === "dehydration")
			? { slug: "pagar-barrier-cream", why: "Ceramides and oat keep drier skin supple and comfortable all day" }
			: { slug: "embun-gel-cream", why: "Hydrates like a cream but melts like water, so it stays light in humidity" };

	const toner: RoutineStep =
		primary === "dullness" && !reactive
			? { slug: "beras-rice-essence", why: "Fermented rice softens texture and helps skin look brighter" }
			: { slug: "pegagan-centella-toner", why: "Centella calms the look of redness and preps skin for the next step" };

	const serumFor = (concern: Concern, time: "am" | "pm"): RoutineStep | undefined => {
		if (concern === "acne" || concern === "sensitivity" || (concern === "dullness" && reactive)) {
			return {
				slug: "tenang-centella-serum",
				why: concern === "acne" ? "5% niacinamide and zinc refine the look of pores and balance shine" : "Niacinamide and madecassoside calm the look of redness, gently",
			};
		}
		if (concern === "dullness") {
			return time === "am"
				? { slug: "kunyit-glow-serum", why: "Turmeric and a stable vitamin C brighten, and work best under daily SPF" }
				: undefined;
		}
		if (concern === "dehydration") {
			return { slug: "hujan-hydra-serum", why: "Three hyaluronic acids plump skin that feels tight after AC" };
		}
		return undefined;
	};

	const sunscreen: RoutineStep = reactive
		? { slug: "payung-tinted-sun-veil", why: "Mineral zinc oxide is often kinder to reactive skin, with a sheer tint" }
		: { slug: "payung-daily-sun-fluid", why: "SPF 50 PA++++ in a watery fluid that stays comfortable in the heat" };
	if (answers.exposure === "outdoors") sunscreen.note = "Reapply every 2 to 3 hours outdoors";

	const am: RoutineStep[] = [{ slug: "padi-rice-water-cleanser", why: "A low-foam wash that clears overnight oil without the squeak" }];
	if (minutes >= 5) am.push(toner);
	const amSerum = serumFor(primary, "am");
	if (amSerum && minutes >= 5) am.push(amSerum);
	am.push(moisturiser);
	am.push(sunscreen);
	if (answers.exposure === "outdoors") {
		am.push({ slug: "pantai-body-sun-lotion", why: "Covers arms, neck and legs that face sunscreen misses", note: "Before heading out" });
	}

	const pm: RoutineStep[] = [];
	if (minutes >= 5 && answers.exposure !== "indoors") {
		pm.push({ slug: "nyamplung-cleansing-balm", why: "Melts sweat-proof sunscreen first, so your cleanser can do its job" });
	}
	pm.push({ slug: "padi-rice-water-cleanser", why: "Your second cleanse, gentle enough to use twice a day" });
	if (minutes >= 5) pm.push(toner);
	const pmSerum = serumFor(secondary ?? primary, "pm") ?? (secondary ? serumFor(primary, "pm") : undefined);
	if (pmSerum && (minutes >= 5 || !amSerum)) pm.push(pmSerum);
	if (minutes >= 10 && skin === "dry") {
		pm.push({ slug: "nyamplung-recovery-oil", why: "Two drops of tamanu oil to nourish dry patches overnight" });
	}
	pm.push(minutes >= 10 || skin !== "oily" ? moisturiser : { ...moisturiser, why: "A thin layer is enough at night for oily skin" });
	if (minutes >= 10) {
		const treatment: RoutineStep =
			primary === "acne"
				? { slug: "kaolin-kunyit-clay-mask", why: "Kaolin lifts excess oil from pores", note: "Twice a week, before toner" }
				: primary === "dullness"
					? { slug: "malam-rice-sleeping-mask", why: "Wake up to softer, brighter-looking skin", note: "Two to three nights a week, as your last step" }
					: { slug: "sejuk-centella-gel-mask", why: "Cools and calms hot, flushed skin after a long day", note: "Whenever skin feels hot or tight" };
		pm.push(treatment);
	} else if (primary === "dullness" && !pmSerum) {
		pm.push({ slug: "malam-rice-sleeping-mask", why: "Brightens overnight in place of a serum", note: "Two nights a week, as your last step" });
	}

	const concernText = [primary, secondary].filter(Boolean).map((concern) => CONCERN_WORDS[concern as Concern]);
	const headline = `A ${answers.minutes}-minute routine for ${SKIN_WORDS[skin]}${reactive ? ", sensitive" : ""} skin`;
	const summary = `Built around ${concernText.join(" and ")}${answers.concerns.includes("sun") || answers.exposure !== "indoors" ? ", with sunscreen you will want to wear" : ""}. Apply in this order, thinnest to richest, and give it four weeks before judging the results.`;

	return { am, pm, headline, summary };
}

/** Every product in a routine, once, in the order it first appears. */
export const routineProducts = (routine: Routine): string[] => [...new Set([...routine.am, ...routine.pm].map((step) => step.slug))];

export const SAMPLE_ANSWERS: QuizAnswers = {
	skin: "combination",
	concerns: ["dullness", "acne"],
	sensitivity: "sometimes",
	exposure: "commute",
	minutes: "10",
};
