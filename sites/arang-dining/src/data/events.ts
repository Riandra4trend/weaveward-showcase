/** Upcoming events. Dates are local Jakarta time (UTC+7). */

export interface ArangEvent {
	slug: string;
	name: string;
	kicker: string;
	summary: string;
	description: string[];
	photo: string;
	photoAlt: string;
	gallery: { src: string; alt: string }[];
	/** ISO date, yyyy-mm-dd. */
	date: string;
	dateLabel: string;
	start: string;
	end: string;
	price: number;
	priceNote: string;
	seats: number;
	seatsLeft: number;
	seating: "dining" | "counter" | "terrace" | "private";
	host: string;
	recurring?: string;
	programme: { time?: string; title: string; detail: string }[];
	includes: string[];
	goodToKnow: string[];
}

export const EVENTS: ArangEvent[] = [
	{
		slug: "chefs-table-night",
		name: "Chef's Table Night",
		kicker: "Ten seats at the grill",
		summary: "Ten guests at the counter while Chef Raka cooks a nine-course menu over the coals, talking you through every fire, sambal and producer.",
		description: [
			"Once a month we close the counter to walk-ins and hand it to ten guests. Chef Raka Wiradinata cooks a menu that changes with what the boats and farms send that week, plating each course across the pass himself.",
			"Expect dishes that never make the main menu: smoked eel from Cilacap, wagyu tongue sate, a sambal ground at your seat. Conversation is part of the dinner; ask anything.",
		],
		photo: "chef-flame",
		photoAlt: "A chef in black gloves working a grill as flames leap up behind the pass",
		gallery: [
			{ src: "chefs-skewers", alt: "Two cooks turning rows of skewers on a long charcoal grill" },
			{ src: "chef-plating", alt: "A chef's hands finishing a plate at the pass" },
		],
		date: "2026-12-17",
		dateLabel: "Thursday 17 December 2026",
		start: "19:00",
		end: "22:30",
		price: 1450000,
		priceNote: "per guest, nine courses, pairing from Rp 550.000",
		seats: 10,
		seatsLeft: 3,
		seating: "counter",
		host: "Chef Raka Wiradinata",
		programme: [
			{ time: "19:00", title: "Welcome at the counter", detail: "Kunyit asam spritz and ember snacks while the grill comes up to heat" },
			{ time: "19:30", title: "Five courses from the coals", detail: "Seafood and vegetables first, each cooked on a different part of the grill" },
			{ time: "20:45", title: "The sambal moment", detail: "Chef grinds a sambal at your seat and you choose the chilli" },
			{ time: "21:15", title: "Meat course and desserts", detail: "Whole-roasted cut carved at the pass, then two desserts" },
		],
		includes: ["Nine courses cooked in front of you", "Welcome drink and filtered water", "A printed menu signed by the kitchen", "Service charge and PB1 tax"],
		goodToKnow: [
			"The counter menu cannot be made vegetarian; for dietary needs tell us at booking and we will advise",
			"Guests must be 18 or older",
			"Seats are sold individually, so you may sit beside other guests",
		],
	},
	{
		slug: "arak-pairing-dinner",
		name: "Arak Pairing Dinner",
		kicker: "Bali's spirit, poured properly",
		summary: "A six-course dinner paired with arak from a small Karangasem distillery, hosted by the distiller and our bar lead Sekar Ayuningtyas.",
		description: [
			"Arak is Bali's palm and rice spirit, and good arak is nothing like the rough stuff from a roadside bottle. For one night Made Arsana of Tirta Sidemen brings four of his small-batch spirits to Senopati and tells their story.",
			"Sekar Ayuningtyas builds a cocktail or a neat pour around each course, from a smoked cinnamon Negroni with the iga bakar to a coffee arak with dessert.",
		],
		photo: "cocktail-smoke",
		photoAlt: "A smoky amber cocktail in a coupe glass under low light",
		gallery: [
			{ src: "bartender", alt: "A bartender in a dark jacket adding a citrus twist to a coupe" },
			{ src: "bartender-pour", alt: "A bartender pouring a long stream of liquid behind a back bar of bottles" },
		],
		date: "2026-12-19",
		dateLabel: "Saturday 19 December 2026",
		start: "19:00",
		end: "22:30",
		price: 1250000,
		priceNote: "per guest, six courses and six pours",
		seats: 24,
		seatsLeft: 9,
		seating: "dining",
		host: "Made Arsana and Sekar Ayuningtyas",
		programme: [
			{ time: "19:00", title: "Arak welcome", detail: "Neat tasting of three ages of arak with salted lime" },
			{ time: "19:30", title: "Courses one to three", detail: "Sate lilit, grilled scallop and prawn, each with its cocktail" },
			{ time: "20:45", title: "Distiller's talk", detail: "Made explains palm tapping, fermentation and the copper still" },
			{ time: "21:15", title: "Iga bakar and dessert", detail: "Short rib with the Bara Negroni, es teler with coffee arak" },
		],
		includes: ["Six courses and six pours", "A 100 ml bottle of Tirta Sidemen arak to take home", "Service charge and PB1 tax"],
		goodToKnow: ["Guests must be 21 or older", "An alcohol-free jamu pairing can replace the pours at the same price", "Ride-hailing pick-up is right at our door; valet is available"],
	},
	{
		slug: "sunday-grill-brunch",
		name: "Sunday Grill Brunch",
		kicker: "Every Sunday, 11:00 to 15:00",
		summary: "A long, slow Sunday: the grill lit from late morning, a sharing menu of skewers, whole fish and sambal, jamu on tap and a set price for the table.",
		description: [
			"Sunday is the one day we light the grills before noon. Brunch is a set sharing menu brought to the table in rounds: cold plates, skewers, a whole Jimbaran-style fish or iga for the table, then es teler.",
			"Children are welcome all day and get their own smaller menu. The terrace is at its best before the afternoon heat.",
		],
		photo: "spread",
		photoAlt: "An Indonesian spread of grilled dishes, sambal and rice laid across a dark wooden table",
		gallery: [
			{ src: "sambal-flight", alt: "A row of bowls holding red and green sambal on a wooden table" },
			{ src: "terrace", alt: "A candle-lit table with wine glasses on an outdoor terrace" },
		],
		date: "2026-12-13",
		dateLabel: "Sunday 13 December 2026",
		start: "11:00",
		end: "15:00",
		price: 495000,
		priceNote: "per adult, Rp 195.000 for children aged 5 to 12, under 5 free",
		seats: 80,
		seatsLeft: 22,
		seating: "terrace",
		host: "The Arang kitchen",
		recurring: "Every Sunday, last seating 13:30",
		programme: [
			{ time: "Round 1", title: "Cold plates", detail: "Urap, pickles, rempeyek and a jamu shot" },
			{ time: "Round 2", title: "Skewers", detail: "Chicken, goat and mushroom satay with lontong" },
			{ time: "Round 3", title: "For the table", detail: "Whole Jimbaran-style fish or iga bakar with rice and plecing" },
			{ time: "Round 4", title: "Something sweet", detail: "Es teler and grilled pineapple" },
		],
		includes: ["Four rounds of the sharing menu", "Free-flow jamu and iced tea", "Children's menu for under 12s"],
		goodToKnow: ["Add free-flow cocktails for Rp 350.000 per adult", "A vegetarian table menu is available on request", "High chairs and a changing table are available"],
	},
];

export function eventBySlug(slug: string): ArangEvent | undefined {
	return EVENTS.find((event) => event.slug === slug);
}

/** ISO 8601 with the Jakarta offset, for JSON-LD. */
export function eventDateTime(date: string, time: string): string {
	return `${date}T${time}:00+07:00`;
}
