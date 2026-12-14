/** Help and FAQ content, also used for the FAQPage JSON-LD and llms-full.txt. */
import { formatRupiah } from "@showcase/seo";
import { POLICY } from "./site";

export interface FaqItem {
	id: string;
	question: string;
	answer: string;
}

export interface FaqGroup {
	id: string;
	title: string;
	items: FaqItem[];
}

export const FAQ: FaqGroup[] = [
	{
		id: "shipping",
		title: "Shipping",
		items: [
			{
				id: "ship-when",
				question: "When will my order leave the studio?",
				answer: `${POLICY.dispatch}. Orders paid after 15.00 WIB or on Sunday leave on the next working day. You get a tracking number by email and WhatsApp as soon as the parcel is collected.`,
			},
			{
				id: "ship-cost",
				question: "How much is shipping?",
				answer: `Shipping is calculated by city at checkout. Regular couriers (JNE REG, J&T Express, SiCepat and AnterAja) cost Rp 7.000 to Rp 45.000 and are free on orders of ${formatRupiah(POLICY.freeShippingThreshold)} or more after discounts. JNE YES next day costs Rp 15.000 to Rp 79.000.`,
			},
			{
				id: "ship-same-day",
				question: "Do you deliver the same day?",
				answer: "Yes, in Bandung, Cimahi and Jakarta with GoSend Same Day or GrabExpress Same Day, for orders paid before 13.00 WIB from Monday to Saturday. Jakarta same-day orders leave our small stock room in Kemang.",
			},
			{
				id: "ship-abroad",
				question: "Do you ship to Saudi Arabia, Qatar or Malaysia?",
				answer: "Retail checkout ships within Indonesia only. Shoppers abroad can buy through our resellers in Riyadh, Jeddah and Doha, or order wholesale from 60 pieces through the Export and reseller page. Prices can be shown in SAR or QAR with the currency switch in the header.",
			},
		],
	},
	{
		id: "returns",
		title: "Returns and claims",
		items: [
			{
				id: "returns-window",
				question: "Can I return or exchange a hijab?",
				answer: `Yes, within ${POLICY.returnDays} days of delivery for unworn, unwashed pieces with the tag still attached. Exchanges for a different colour or size are free; for refunds, return shipping is on us when the item is faulty.`,
			},
			{
				id: "returns-video",
				question: "Why do you ask for an unboxing video?",
				answer: "For claims about a missing, wrong or damaged item, please record one continuous, unedited video while opening the parcel. It lets us approve the claim the same day without asking you to send anything back first.",
			},
			{
				id: "returns-colour",
				question: "The colour looks slightly different from the photo. Is that a fault?",
				answer: "Screens and lighting change how colours look, so small differences are not a fault. We photograph every colourway in daylight and under ring lights for the live. If the difference is larger than you can accept, you can exchange it within the return window.",
			},
			{
				id: "returns-sale",
				question: "Can I return a live drop item?",
				answer: "Yes. Live drop prices follow the same return and exchange rules as everything else.",
			},
		],
	},
	{
		id: "payment",
		title: "Payment",
		items: [
			{
				id: "pay-methods",
				question: "Which payment methods do you accept?",
				answer: `QRIS, bank virtual accounts (BCA, Mandiri, BNI and BRI), e-wallets (GoPay, OVO, DANA and ShopeePay), credit and debit cards with 3-D Secure, and cash on delivery with J&T Express or SiCepat for orders up to ${formatRupiah(POLICY.codMax)}. COD carries a fee of ${formatRupiah(POLICY.codFee)}.`,
			},
			{
				id: "pay-window",
				question: "How long do I have to pay?",
				answer: `QRIS, virtual account and e-wallet payments stay open for ${POLICY.paymentWindowMinutes} minutes. If the window closes, the order is released and you can place it again from your bag.`,
			},
			{
				id: "pay-promo",
				question: "How do live codes work?",
				answer: `During every live the host reads out the code ${POLICY.promo.code}, which gives ${POLICY.promo.percent}% off the pieces in your bag. Enter it in the bag. One code per order.`,
			},
		],
	},
	{
		id: "sizing",
		title: "Sizing and fabric",
		items: [
			{
				id: "size-bergo",
				question: "How do I choose my bergo size?",
				answer: "Measure around your face, from the chin over the top of the head, where the bergo opening will sit. Use the size guide on any bergo page: it suggests a size from that measurement and your height. Between sizes, choose the larger one.",
			},
			{
				id: "size-girls",
				question: "How do Sekar Kecil sizes work?",
				answer: "Girls' sizes go by age, from 2 to 4 years up to 11 to 12 years, with a head measurement for each. If your daughter is between two sizes, size up so it lasts longer.",
			},
			{
				id: "size-voal",
				question: "What is the difference between voal, satin and ceruty?",
				answer: "Voal is a fine, crisp weave that holds a front fold without pins. Satin is smooth with a soft sheen and drapes in a fluid line, best over a knit inner. Ceruty is a matte crepe that grips well and is easy to style as a pashmina.",
			},
			{
				id: "size-opaque",
				question: "Are your hijab see-through?",
				answer: "No. Every voal, satin and jersey is tested for opacity on a light ground. The blush and white printed squares are the lightest, so we recommend a matching inner with them.",
			},
		],
	},
	{
		id: "live",
		title: "Live drops",
		items: [
			{
				id: "live-when",
				question: "When are the live drops?",
				answer: "Every day at 10.00, 15.00 and 20.00 WIB, on our own site and on TikTok and Instagram. The 20.00 live is where new colourways and last pieces drop. The full weekly schedule is on the Live page, with a reminder button for each session.",
			},
			{
				id: "live-buy",
				question: "Can I buy during the live without the app?",
				answer: "Yes. Every product shown on the live is linked on the Live page and in the shop. Add it to your bag here and use the live code at checkout.",
			},
		],
	},
];

export const ALL_FAQ: FaqItem[] = FAQ.flatMap((group) => group.items);
