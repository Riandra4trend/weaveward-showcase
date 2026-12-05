import { POLICIES, SITE } from "./site";

export interface HelpGroup {
	id: string;
	title: string;
	items: { question: string; answer: string }[];
}

/** The help centre, also used for llms-full.txt. */
export const HELP: HelpGroup[] = [
	{
		id: "prices",
		title: "Prices and booking",
		items: [
			{ question: "Does the price include everything?", answer: POLICIES.pricing },
			{
				question: "How do child and infant prices work?",
				answer:
					"Adults are 12 and over. Children aged 4 to 11 pay the child price shown on each trip. Infants under 4 travel on a lap, usually free, and don't take a seat. Some trips have a minimum age; it is shown next to the participant prices.",
			},
			{
				question: "Why does the price change by date?",
				answer:
					"Operators charge about 10% more on weekends and in July and August, and about 20% more from 20 December to 4 January. The calendar shows the price for every date before you choose it.",
			},
			{ question: "Are the seats left real?", answer: POLICIES.seats },
			{
				question: "Is my booking confirmed straight away?",
				answer:
					"Yes. Seats are held as soon as payment goes through, and the voucher appears at once. For virtual account and QRIS payments, the seats are held until the payment deadline shown on the voucher.",
			},
		],
	},
	{
		id: "pickup",
		title: "Pickup and meeting points",
		items: [
			{
				question: "How do I know if pickup reaches my hotel?",
				answer:
					"Every trip with pickup has a checker: type your hotel or area and it tells you the pickup time and whether there's a fee. Areas outside the list are not covered, and the checker says so before you book.",
			},
			{
				question: "When will the driver arrive?",
				answer:
					"The trip page shows the pickup time for each area. The driver or guide confirms the exact time by WhatsApp the evening before; please wait in the lobby from that time.",
			},
			{
				question: "What if I can't find the meeting point?",
				answer: "Your voucher has the operator's 24-hour field number. Call or message it and the guide will find you.",
			},
		],
	},
	{
		id: "cancellation",
		title: "Cancellation and changes",
		items: [
			{ question: "Can I cancel for free?", answer: POLICIES.cancellation },
			{ question: "What happens if the weather is bad?", answer: POLICIES.weather },
			{
				question: "Can I change the date?",
				answer:
					"Yes, before the free cancellation cut-off, as long as the new date has seats. If the new date costs more you pay the difference; if it costs less we refund it.",
			},
		],
	},
	{
		id: "payment",
		title: "Payment",
		items: [
			{
				question: "Which payment methods can I use?",
				answer: `${SITE.payments.join(", ")}. Card payments are charged in rupiah; your bank sets the exchange rate for foreign cards.`,
			},
			{
				question: "How long do I have to pay by virtual account or QRIS?",
				answer: "Two hours for a bank virtual account and 15 minutes for QRIS. The deadline is on your voucher; after it the seats are released.",
			},
		],
	},
	{
		id: "on-the-day",
		title: "On the day",
		items: [
			{
				question: "Do I need to print the voucher?",
				answer: "No. Show the QR code on your phone. Parks that check names at the gate use the names you entered at checkout.",
			},
			{
				question: "Should I tip?",
				answer: "Tips are never expected and never included. If you want to, Rp 50.000 to Rp 100.000 per guest for a day trip is generous; porters and boat crews share what you give.",
			},
			{
				question: "What does the difficulty rating mean?",
				answer:
					"Easy means short walks on mostly level ground. Moderate means a few hours on your feet, steps or a bumpy boat crossing. Challenging means long climbs, night hikes or open-water diving; you need good fitness, and each trip page explains exactly why.",
			},
		],
	},
	{
		id: "about",
		title: "About Jelajah",
		items: [
			{
				question: "Who runs the trips?",
				answer: "Local operators based where the trip happens. Each trip page links to the operator's profile: who founded it, how many guides they employ and how they pay their crew.",
			},
			{ question: "How do I contact you?", answer: `${POLICIES.support} Email ${SITE.email} or call ${SITE.telephone}.` },
		],
	},
];
