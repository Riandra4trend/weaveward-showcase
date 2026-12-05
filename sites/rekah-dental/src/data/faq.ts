import type { FaqItem } from "./treatments";

export interface FaqGroup {
	id: string;
	title: string;
	items: FaqItem[];
}

export const FAQ_GROUPS: FaqGroup[] = [
	{
		id: "booking",
		title: "Booking and visits",
		items: [
			{
				question: "How do I book an appointment?",
				answer: "Book online in about two minutes: choose a treatment, clinic, dentist or first available, and a time. You can also call Kemang on +62 21 0451 2800 or Dago on +62 22 0250 4142.",
			},
			{
				question: "How far ahead can I book?",
				answer: "Online booking shows the next eight weeks. Appointments need at least 90 minutes' notice online; for anything sooner, call the clinic.",
			},
			{
				question: "How do I cancel or reschedule?",
				answer: "Use the link in your confirmation or call the clinic. Please give us 24 hours' notice so another patient can have the slot. We do not charge cancellation fees.",
			},
			{
				question: "What should I bring to my first visit?",
				answer: "Your KTP or passport, your insurance card if you plan to claim, any recent dental X-rays and a list of the medicines you take. Arrive ten minutes early to fill in a short health form.",
			},
			{
				question: "Can I choose my dentist?",
				answer: "Yes. Pick a dentist in the booking wizard or choose first available to see whoever has the earliest slot for that treatment.",
			},
		],
	},
	{
		id: "payment",
		title: "Prices, payment and insurance",
		items: [
			{
				question: "How much does a check-up cost?",
				answer: "A check-up costs Rp 350.000. With scaling, polishing and bitewing X-rays it is Rp 650.000. A general consultation without treatment is Rp 250.000.",
			},
			{
				question: "Which payment methods do you accept?",
				answer: "Cash, debit cards, Visa and Mastercard credit cards, QRIS and bank transfer. Orthodontic treatment can be paid in 0 percent instalments over 3, 6 or 12 months with participating credit cards.",
			},
			{
				question: "Do you accept insurance?",
				answer: "We do not bill insurers directly. You pay at the clinic and we give you an itemised receipt, the diagnosis and treatment codes and a dentist's statement, which most private insurers and company health benefits accept for reimbursement.",
			},
			{
				question: "Will I get a price before treatment starts?",
				answer: "Always. Any treatment beyond the appointment you booked is written down and priced first, and you can take the plan home to think about it.",
			},
		],
	},
	{
		id: "treatment",
		title: "Treatment and comfort",
		items: [
			{
				question: "I am nervous about the dentist. Can you help?",
				answer: "Yes, and you are not alone. Tell us when you book. We allow extra time, explain each step before we do it and agree a stop signal so you are in control.",
			},
			{
				question: "Do you use digital X-rays?",
				answer: "Yes. Both clinics use low-dose digital X-rays, and Kemang has panoramic and 3D cone beam imaging on site.",
			},
			{
				question: "How do you keep instruments clean?",
				answer: "Every instrument is cleaned, bagged and sterilised in an autoclave between patients, and each cycle is logged. Single-use items are never reused.",
			},
		],
	},
	{
		id: "children",
		title: "Children",
		items: [
			{
				question: "From what age do you see children?",
				answer: "From the first tooth. We recommend a first visit by the first birthday. Our paediatric dentist sees children up to 17.",
			},
			{
				question: "Can parents stay in the treatment room?",
				answer: "Yes. Parents are welcome, and toddlers are often examined while sitting on a parent's lap.",
			},
		],
	},
	{
		id: "emergency",
		title: "Emergencies",
		items: [
			{
				question: "What should I do in a dental emergency?",
				answer: "Call our emergency line on +62 21 0451 2911, answered 07:00 to 22:00 every day, or book the first emergency slot online. If swelling affects your breathing or swallowing, go to a hospital emergency department.",
			},
			{
				question: "Are you open on Sundays?",
				answer: "Rekah Dental Kemang is open on Sundays from 09:00 to 14:00, with emergency slots. Rekah Dental Dago is closed on Sundays.",
			},
		],
	},
];

/** The questions shown on the home page. */
export const HOME_FAQ: FaqItem[] = [
	FAQ_GROUPS[1]!.items[0]!,
	FAQ_GROUPS[1]!.items[2]!,
	FAQ_GROUPS[0]!.items[2]!,
	FAQ_GROUPS[2]!.items[0]!,
	FAQ_GROUPS[4]!.items[1]!,
];
