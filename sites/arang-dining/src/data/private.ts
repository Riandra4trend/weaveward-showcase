/** Ruang Bara, the private dining room: facts, set menus and minimum spends. */

export const ROOM = {
	name: "Ruang Bara",
	seated: { min: 8, max: 18 },
	standing: 24,
	features: [
		"A single teak table for up to 18, or two tables for a more relaxed evening",
		"A glass wall onto the main grill, with a blind when you want privacy",
		"Its own entrance from the side garden and a private restroom",
		"A 65-inch screen, HDMI and wireless microphone for toasts and slides",
		"A dedicated host and a bartender for the evening",
	],
	minimumSpend: [
		{ label: "Tuesday to Thursday dinner", amount: 12000000 },
		{ label: "Friday and Saturday dinner", amount: 18000000 },
		{ label: "Sunday brunch", amount: 10000000 },
		{ label: "Sunday dinner", amount: 12000000 },
	],
	terms: "Minimum spends cover food and drink before 10% service and 10% PB1 tax. A 30% deposit secures the date; it is refundable up to 7 days before the event.",
} as const;

export interface SetMenu {
	id: string;
	name: string;
	price: number;
	style: string;
	courses: string[];
}

export const SET_MENUS: SetMenu[] = [
	{
		id: "banquet",
		name: "Grill Banquet",
		price: 650000,
		style: "Four rounds served to share",
		courses: ["Ember snacks and urap salad", "Chicken, goat and mushroom satay with lontong", "Iga bakar and lime leaf rice, with plecing", "Es teler, reimagined"],
	},
	{
		id: "feast",
		name: "Bara Feast",
		price: 850000,
		style: "Six rounds served to share",
		courses: ["Sate lilit and charred corn", "Grilled scallops in the shell", "Honey tiger prawns and eggplant balado", "Whole Jimbaran-style fish and smoked duck betutu", "The sambal flight", "Klepon tart and charred pineapple"],
	},
	{
		id: "tasting",
		name: "Chef's Tasting",
		price: 1150000,
		style: "Eight plated courses",
		courses: ["The Bara tasting menu, plated for each guest", "A vegetarian version for any guest who needs it", "A printed menu with your event's name"],
	},
];

export const DRINK_PACKAGES = [
	{ name: "Jamu free-flow, alcohol-free", price: 180000, note: "per guest, 3 hours" },
	{ name: "Arak and cocktail package", price: 550000, note: "per guest, 3 hours" },
	{ name: "Wine pairing with the tasting menu", price: 750000, note: "per guest, five glasses" },
];

export const BUDGETS = [
	{ value: "650-850", label: "Rp 650.000 to 850.000 per guest" },
	{ value: "850-1150", label: "Rp 850.000 to 1.150.000 per guest" },
	{ value: "1150+", label: "Above Rp 1.150.000 per guest" },
	{ value: "total", label: "We have a total budget in mind" },
] as const;
