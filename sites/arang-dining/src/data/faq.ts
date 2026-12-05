import { POLICIES, SITE } from "./site";

export interface Faq {
	question: string;
	answer: string;
}

export const FAQ: Faq[] = [
	{
		question: "What are your opening hours?",
		answer:
			"Dinner runs Tuesday to Thursday 17:30 to 23:00 and Friday to Saturday 17:30 to midnight, with the last seating at 21:30. On Sunday we serve grill brunch from 11:00 to 15:00 (last seating 13:30) and dinner from 17:30 to 22:30. We are closed on Mondays.",
	},
	{
		question: "Do I need a reservation?",
		answer:
			"We keep the four counter seats by the grill and part of the terrace for walk-ins every night, but Friday and Saturday evenings are usually fully booked a week ahead. Book online up to 60 days in advance.",
	},
	{
		question: "How long do you hold a table, and how do I cancel?",
		answer: `${POLICIES.hold} ${POLICIES.cancel}`,
	},
	{
		question: "Is there a dress code?",
		answer: POLICIES.dress,
	},
	{
		question: "Where do I park?",
		answer: `${POLICIES.valet} Self-parking is available in the Senopati Square building next door at Rp 5.000 per hour. Ride-hailing drivers can stop directly at our door.`,
	},
	{
		question: "Can you cater for vegetarians and allergies?",
		answer:
			"Yes. About a third of the menu is vegetarian, the tasting menu has a full vegetarian version at Rp 950.000, and every dish on our menu page is marked for spice, nuts and seafood. Our kitchen handles nuts, shellfish, gluten and soy, so tell us about allergies when you book.",
	},
	{
		question: "Is the food halal?",
		answer:
			"We do not serve pork or lard and our meat comes from halal-slaughtered suppliers, but we serve alcohol and do not hold a halal certificate. Ask us for supplier details if you need them.",
	},
	{
		question: "Are children welcome?",
		answer: POLICIES.children,
	},
	{
		question: "How much does dinner cost?",
		answer: `Most guests spend ${SITE.priceRange} with drinks. The Bara tasting menu is Rp 1.150.000 per guest. ${SITE.pricesNote}`,
	},
	{
		question: "Which payments do you accept?",
		answer: `${SITE.payments.join(", ")}. We do not split a bill more than four ways on Friday and Saturday evenings.`,
	},
	{
		question: "Is Arang wheelchair accessible?",
		answer:
			"The dining room, terrace and an accessible restroom are on the ground floor with a step-free entrance from the valet bay. The private room has two steps; tell us when you book and we will set a ramp.",
	},
];
