import { formatRupiah } from "@showcase/seo";
import { POLICY } from "./site";

export interface FaqGroup {
	id: string;
	title: string;
	items: { question: string; answer: string }[];
}

const free = formatRupiah(POLICY.freeShippingThreshold);

export const FAQ: FaqGroup[] = [
	{
		id: "shipping",
		title: "Shipping",
		items: [
			{
				question: "How much does shipping cost?",
				answer: `Standard shipping with JNE REG or SiCepat REG is free on orders of ${free} or more. Below that it costs Rp 11.000 to Rp 52.000 depending on your city. Express JNE YES costs Rp 22.000 to Rp 89.000 and GoSend Same Day in Jakarta costs Rp 35.000; express services are always charged.`,
			},
			{
				question: "How long will my order take?",
				answer: "Orders placed before 14.00 WIB on a working day leave the atelier the same day. Jakarta takes 1 to 2 days, the rest of Java 2 to 3 days, Bali and Sumatra 3 to 5 days, and Kalimantan and Sulawesi 4 to 6 days with standard couriers. JNE YES delivers the next day to most cities.",
			},
			{
				question: "Do you offer same-day delivery?",
				answer: "Yes, in Jakarta. Choose GoSend Same Day at checkout before 14.00 WIB and your order arrives the same evening from our Senopati boutique.",
			},
			{
				question: "Do you ship outside Indonesia?",
				answer: "Not yet from the website. For orders to Singapore, Malaysia or further, email hello@kirana.example and we will quote DHL Express by hand.",
			},
		],
	},
	{
		id: "returns",
		title: "Returns",
		items: [
			{
				question: "What is your returns policy?",
				answer: `You can return unworn pieces with their tags within ${POLICY.returnDays} days of delivery for a full refund to your original payment method. Return shipping is free with our prepaid JNE label. Kain panjang and scarves can be returned if they are unworn and in their cotton bag.`,
			},
			{
				question: "How do I start a return?",
				answer: "Email hello@kirana.example or message us on WhatsApp with your order number. We send a prepaid JNE label within one working day. Refunds reach QRIS, e-wallets and virtual accounts within 3 working days of the parcel arriving at the atelier, and cards within 7 to 14 days.",
			},
			{
				question: "Can I return something bought in a boutique?",
				answer: "Yes. Bring it to either boutique within 14 days with the receipt, or post it back using the same process as online orders.",
			},
		],
	},
	{
		id: "exchanges",
		title: "Exchanges",
		items: [
			{
				question: "Can I exchange for a different size?",
				answer: "Yes, free of charge within 14 days. Tell us the size you need and we reserve it while your original piece travels back. If the new size is sold out we refund you in full.",
			},
			{
				question: "Can I exchange for a different product?",
				answer: "Yes. We refund the original and you place a new order, or the boutique team can do it for you in one step. If the new piece costs more, you pay the difference.",
			},
		],
	},
	{
		id: "care",
		title: "Care",
		items: [
			{
				question: "How do I wash natural-dyed batik?",
				answer: "Hand wash cold, inside out, with a mild detergent such as lerak (soap nut). Press out water in a towel, dry in the shade and iron on the reverse. Never bleach or tumble dry. Indigo may release a little colour in the first two washes, so wash it alone at first.",
			},
			{
				question: "Will the colour fade?",
				answer: "Natural indigo and soga soften gently over years, especially if dried in the sun. Dry in the shade and the colour will stay deep for a long time. We re-dye faded indigo pieces at our Yogyakarta workshop; ask in store for a quote.",
			},
			{
				question: "Do you offer alterations?",
				answer: "Yes. The Senopati boutique finishes alterations in three working days and Prawirotaman in four. Hemming and simple adjustments are free within 30 days of purchase.",
			},
		],
	},
	{
		id: "sizing",
		title: "Sizing",
		items: [
			{
				question: "How do Kirana sizes fit?",
				answer: "Women's pieces run XS to XL and men's S to XXL, cut to Indonesian body measurements. A size M woman's piece fits a chest of 88 to 94 cm and a waist of 70 to 76 cm; a size M man's shirt fits a chest of 96 to 102 cm. Kimono and wrap kain come in two relaxed sizes, S/M and L/XL.",
			},
			{
				question: "How do I find my size?",
				answer: "Open the size guide on any product page, enter your chest and waist in centimetres and it suggests the right Kirana size. If you are between sizes, take the larger one for shirts and outerwear and the smaller one for dresses with a gathered waist.",
			},
			{
				question: "Can I try pieces on before buying?",
				answer: "Yes. Book a private fitting at Senopati, Jakarta, or Prawirotaman, Yogyakarta, and we prepare your sizes before you arrive. Walk-ins are always welcome too.",
			},
		],
	},
];

export const FAQ_FLAT = FAQ.flatMap((group) => group.items);
