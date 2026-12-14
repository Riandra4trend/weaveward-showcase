/** Help page questions, also used for the FAQPage JSON-LD and llms-full.txt. */
import { POLICY } from "./site";

export interface FaqGroup {
	id: string;
	title: string;
	items: { question: string; answer: string }[];
}

const rp = (value: number) => `Rp ${value.toLocaleString("id-ID")}`;

export const FAQ: FaqGroup[] = [
	{
		id: "sizing",
		title: "Sizing",
		items: [
			{
				question: "How do Mungil sizes work?",
				answer:
					"Every piece is sized by age, from 0-3M for newborns to 6Y, with a height and weight range for each size. Height is the most reliable guide; if your child is between sizes or near the top of a range, choose the next size up for growing room.",
			},
			{
				question: "My baby was born big. Should I skip 0-3M?",
				answer:
					"If your newborn is over 56 cm or about 4.5 kg at birth, 0-3M will fit for only a few weeks. Many parents start at 3-6M for sleepsuits and keep 0-3M for swaddle pods, which are cut to hold baby snugly.",
			},
			{
				question: "Do pajamas run small?",
				answer:
					"Our cotton pajamas have a snug sleep fit by design, which keeps loose fabric away from little faces at night. They are true to the size chart; if you prefer a looser fit for lounging, size up.",
			},
		],
	},
	{
		id: "shipping",
		title: "Shipping",
		items: [
			{
				question: "When will my order ship?",
				answer: `${POLICY.dispatch}. Orders paid later, on Sundays or on public holidays ship the next working day from our Kembangan studio in Jakarta Barat.`,
			},
			{
				question: "Which couriers do you use and how much is shipping?",
				answer: `We ship with JNE REG and YES, J&T Express, SiCepat and AnterAja anywhere in Indonesia, and GoSend or GrabExpress same day within Jakarta. Regular shipping starts at Rp 9.000 per kilogram in Jakarta. From ${rp(POLICY.freeShippingThreshold)}, regular shipping is free up to Rp 30.000, which covers Jakarta and most of Java.`,
			},
			{
				question: "Do you ship outside Indonesia?",
				answer: "Not yet. We ship to every province in Indonesia with JNE, J&T Express, SiCepat and AnterAja. For family abroad, many customers send a gift box to a relative in Indonesia who passes it on.",
			},
		],
	},
	{
		id: "payment",
		title: "Ordering and payment",
		items: [
			{
				question: "How can I pay?",
				answer:
					"QRIS from any banking or e-wallet app, BCA, Mandiri, BNI or BRI virtual account, GoPay, OVO, DANA or ShopeePay, Visa, Mastercard or JCB cards with 3-D Secure, and cash on delivery in Jakarta, Bogor, Depok, Tangerang, Bekasi and Bandung for a Rp 4.000 fee.",
			},
			{
				question: "How long do I have to pay?",
				answer: "A QRIS code is valid for 15 minutes, e-wallet requests for 10 minutes, card verification for 5 minutes and a virtual account for 24 hours. If the time runs out you can get a new code or switch method; your pieces stay reserved for another 24 hours.",
			},
			{
				question: "Do you have a first order discount?",
				answer: `Yes: the code ${POLICY.promoCode} takes ${POLICY.promoPercent}% off single pieces on your first order. It does not combine with the 10% gift box saving.`,
			},
		],
	},
	{
		id: "returns",
		title: "Exchanges and returns",
		items: [
			{
				question: "Can I exchange a size?",
				answer: `Yes, free, within ${POLICY.exchangeDays} days of delivery for unworn, unwashed pieces with tags on. Message us on WhatsApp with your order number and the size you need; we send a free pick-up in Jakarta, or a prepaid label elsewhere.`,
			},
			{
				question: "What is your return policy?",
				answer: `You can return pieces for a refund within ${POLICY.returnDays} days of delivery. Refunds go back to the original payment method within 3 working days of the parcel reaching us. Swaddles and sleepwear that have been used cannot be returned for hygiene reasons.`,
			},
			{
				question: "Something was missing or damaged. What do I do?",
				answer: "Please record a continuous, unedited unboxing video when you open the parcel and send it to us within 2 days. We replace the piece or refund it, with no need to send anything back.",
			},
		],
	},
	{
		id: "care",
		title: "Fabrics and care",
		items: [
			{
				question: "Why bamboo?",
				answer:
					"Bamboo viscose is very soft, drapes close without clinging and handles heat and moisture well, which suits tropical nights. It needs a gentle cold wash without fabric softener and should dry in the shade.",
			},
			{
				question: "Are your clothes washed before they ship?",
				answer: "Yes. Every piece is washed once at our studio with a baby-safe detergent and dried in the shade, so it arrives soft and already pre-shrunk. You can still give it a rinse before first wear if you like.",
			},
		],
	},
	{
		id: "gifts",
		title: "Gifts",
		items: [
			{
				question: "How does the gift box work?",
				answer:
					"Pick any three pieces in the sizes you want, choose a rose paper wrap (Rp 20.000), a dusty blue cloth wrap (Rp 35.000) or a woven pandan basket (Rp 45.000), and write a card message of up to 160 characters. The three pieces are 10% off and prices are never shown inside.",
			},
			{
				question: "Can I send a gift straight to the new parents?",
				answer: "Yes. Enter their address at checkout and your own email and phone. The packing slip shows no prices, and the card message is handwritten by our team.",
			},
		],
	},
];

export const ALL_FAQ = FAQ.flatMap((group) => group.items);
