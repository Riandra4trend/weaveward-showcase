/** The atelier story and people. Every name and number is fictional. */
export const STORY = {
	intro:
		"Kirana Atelier began in 2019 in a rented pendopo in Prawirotaman, Yogyakarta, with two pembatik, one indigo vat and a single sewing machine. Our founder, Ayu Kirana Larasati, had spent eight years designing office wear in Jakarta and wanted clothes she could wear to a board meeting that still carried the hand of the people who made them.",
	paragraphs: [
		"Today fourteen pembatik and six tailors work at the Yogyakarta workshop. Every cloth is waxed, dyed and finished there, using natural indigo from a farming cooperative in Temanggung and soga bark from Central Java. We draw tulis for our kain and occasion pieces, and stamp cap with copper blocks for everyday shirts and dresses, so that batik made by hand is not only for special days.",
		"In 2021 we opened our Jakarta house on Jalan Senopati, a two-storey shophouse where most of our clients now meet us for fittings. The Yogyakarta boutique stayed at the front of the workshop, so you can still watch the canting at work on Saturday mornings.",
	],
	numbers: [
		{ value: "14", label: "pembatik at the Yogyakarta workshop" },
		{ value: "6", label: "tailors cutting and sewing in-house" },
		{ value: "11", label: "indigo dips for our deepest blue" },
		{ value: "6 wks", label: "to hand-draw one tulis kain" },
	],
	principles: [
		{ title: "Natural dye only", text: "Indigo, soga, secang and tegeran. No synthetic dyes in any cloth we make, and the spent indigo vat goes back to the farm as fertiliser." },
		{ title: "Fair, steady pay", text: "Our pembatik are paid a monthly salary above the Yogyakarta minimum wage plus a per-cloth bonus, not by the piece alone, and they work daytime hours." },
		{ title: "Signed cloth", text: "Every tulis kain is signed and dated on the selvedge by the pembatik who drew it. Ask in store and we will tell you who made yours." },
		{ title: "Made to last", text: "Free hemming for 30 days, alterations for life at cost, and re-dyeing of faded indigo pieces at the workshop." },
	],
};

export interface Artisan {
	name: string;
	role: string;
	since: string;
	quote: string;
	image: string;
	alt: string;
	position: string;
}

export const ARTISANS: Artisan[] = [
	{
		name: "Sri Wahyuni",
		role: "Master pembatik, tulis",
		since: "With us since 2019",
		quote: "The canting has to be the right heat. Too hot and the line runs, too cold and it sits on top of the cloth.",
		image: "artisan-sri",
		alt: "An elderly pembatik drawing wax onto cloth by lamplight",
		position: "62% 40%",
	},
	{
		name: "Murni Lestari",
		role: "Pembatik, sogan palette",
		since: "With us since 2020",
		quote: "I like soga best. It starts pale and every bath makes it warmer, like tea.",
		image: "artisan-workshop",
		alt: "A pembatik at work beside drying cloths in a sunlit workshop",
		position: "50% 55%",
	},
	{
		name: "Rina Hapsari",
		role: "Head of finishing and tailoring",
		since: "With us since 2019",
		quote: "A batik shirt should match at the placket. We cut every front by eye so the motif runs on.",
		image: "atelier-studio",
		alt: "A tailor measuring and cutting cloth at the atelier worktable",
		position: "50% 40%",
	},
	{
		name: "Dimas Prasetyo",
		role: "Dye master",
		since: "With us since 2021",
		quote: "I feed the indigo vat every two days. It has been alive since March 2024.",
		image: "artisan-hands",
		alt: "Hands guiding a canting over a cloth already part dyed",
		position: "50% 50%",
	},
];
