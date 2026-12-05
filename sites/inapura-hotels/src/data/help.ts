import type { Faq } from "./types";

export interface HelpTopic {
	id: string;
	title: string;
	icon: "receipt" | "card" | "calendar" | "hotel" | "shield" | "info";
	items: Faq[];
}

/** Help centre content; also feeds the FAQPage JSON-LD and llms-full.txt. */
export const HELP_TOPICS: HelpTopic[] = [
	{
		id: "prices",
		title: "Prices, tax and service",
		icon: "receipt",
		items: [
			{
				question: "Do Inapura prices include tax?",
				answer: "Yes. Every price on Inapura includes the room rate plus the 21 percent hotel tax and service charge (10 percent service, then 10 percent government tax on top). The price on the search card is the price on the booking page and the price you pay.",
			},
			{
				question: "What is the difference between the per-night and total-stay view?",
				answer: "Per night divides the all-in total by the number of nights. Total stay shows the whole amount for every night and every room you selected. Switch between them on the results and hotel pages; your choice is remembered on this device.",
			},
			{
				question: "Why does the price change when I pick other dates?",
				answer: "Hotels charge more on Friday and Saturday nights in leisure destinations, during Indonesian school holidays and between Christmas and New Year. City hotels in Jakarta and Surabaya are often cheaper at weekends. The price calendar on each hotel page shows these differences for the weeks around your dates.",
			},
			{
				question: "Are there booking fees or card surcharges?",
				answer: "No. Inapura does not add booking fees, and paying by card, virtual account or QRIS costs the same. Hotels may take a refundable deposit at check-in, which is listed under House policies on every hotel page.",
			},
		],
	},
	{
		id: "payment",
		title: "Booking and payment",
		icon: "card",
		items: [
			{
				question: "Which payment methods can I use?",
				answer: "Credit and debit cards (Visa, Mastercard, JCB), bank virtual accounts from BCA, Mandiri, BNI, BRI and Permata, QRIS from any bank or e-wallet app, and paying at the hotel on flexible rates where the hotel allows it.",
			},
			{
				question: "How long do I have to pay by virtual account or QRIS?",
				answer: "A virtual account number stays valid for 6 hours and a QRIS code for 30 minutes. The room is held for that time; if payment does not arrive, the booking is released and nothing is charged.",
			},
			{
				question: "What does pay at the hotel mean?",
				answer: "Your room is confirmed now and you pay the all-in total at check-in, in rupiah, by card or cash. Some hotels ask for a card to guarantee the booking. Saver rates are always paid at booking.",
			},
			{
				question: "Can I book for someone else?",
				answer: "Yes. Enter the guest's name in the guest details; the hotel will ask that person for ID at check-in. Use the special requests box if you want the confirmation copied to the guest.",
			},
		],
	},
	{
		id: "cancellation",
		title: "Cancellation and changes",
		icon: "calendar",
		items: [
			{
				question: "How does the cancellation timeline work?",
				answer: "Each flexible rate has up to three stages: free cancellation until a date, then a partial charge (the first night or half the stay, depending on the hotel), then no refund. Every date is shown in the hotel's local time, WIB or WITA, before you book and again on your confirmation.",
			},
			{
				question: "How do I cancel a booking?",
				answer: "Open My trips, choose the booking and select Cancel booking. You will see exactly what you get back before you confirm. Refunds to cards take 5 to 14 working days; virtual account and QRIS refunds go to the bank account you name.",
			},
			{
				question: "Can I change my dates instead of cancelling?",
				answer: "On flexible rates, cancel during the free period and book the new dates; the price calendar helps you find a cheaper stay. Saver rates cannot be changed.",
			},
			{
				question: "What if the hotel cancels on me?",
				answer: "You get a full refund, and our support team will offer comparable rooms nearby at the same all-in price or lower for the same dates.",
			},
		],
	},
	{
		id: "stay",
		title: "At the hotel",
		icon: "hotel",
		items: [
			{
				question: "What do I need at check-in?",
				answer: "A KTP, SIM or passport matching the guest name, and the booking id from your confirmation. Some hotels take a refundable deposit by card or cash; the amount is on the hotel page.",
			},
			{
				question: "Can I check in early or check out late?",
				answer: "Ask in the special requests when you book. Hotels confirm on the day depending on availability; many let you use the pool and showers while you wait.",
			},
			{
				question: "Are children welcome?",
				answer: "Most hotels welcome children, and children 12 and under pay half for breakfast on Inapura. A few villas are adults only; this is shown under House policies before you book.",
			},
		],
	},
	{
		id: "trust",
		title: "Honesty and reviews",
		icon: "shield",
		items: [
			{
				question: "Why are there no countdown timers on Inapura?",
				answer: "Because they are mostly invented. We show that rooms are scarce only when the hotel's own inventory feed says three or fewer are left, and we say where that number comes from.",
			},
			{
				question: "Who writes the reviews?",
				answer: "Only guests who completed a stay booked through Inapura can review it, within 60 days of check-out. We publish low scores and complaints as written, apart from personal details and abuse.",
			},
			{
				question: "What do the review scores mean?",
				answer: "Scores are out of 10. The overall score is the average of every review; cleanliness, location, service and value are scored separately, and you can see how families, couples, solo and business travellers rated a stay.",
			},
		],
	},
	{
		id: "demo",
		title: "About this demo",
		icon: "info",
		items: [
			{
				question: "Is Inapura a real company?",
				answer: "No. Inapura is a concept site by Weaveward. The brand, hotels, people, prices and reviews are fictional, and no booking or payment is ever made. The places, airports and landmarks are real.",
			},
			{
				question: "Where is my data stored?",
				answer: "Only in this browser's local storage: your compare list, recently viewed hotels, saved searches, price view and demo bookings. Nothing is sent to a server. Clearing your browser data removes it.",
			},
		],
	},
];
