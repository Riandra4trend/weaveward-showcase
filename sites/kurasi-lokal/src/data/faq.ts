/** Help centre questions, shared by the help page, its FAQPage JSON-LD and llms-full.txt. */
import { POINTS, POLICY } from "./site";

export interface FaqGroup {
	id: string;
	title: string;
	items: { question: string; answer: string }[];
}

const rp = (value: number) => `Rp ${value.toLocaleString("id-ID")}`;

export const FAQ: FaqGroup[] = [
	{
		id: "orders",
		title: "Orders and payment",
		items: [
			{
				question: "Which payment methods can I use?",
				answer: "QRIS from any bank or e-wallet app, virtual accounts at BCA, Mandiri, BNI and BRI, GoPay, OVO, DANA and ShopeePay, Visa, Mastercard and JCB cards with 3-D Secure, and cash on delivery for eligible orders.",
			},
			{
				question: "How long do I have to pay?",
				answer: "QRIS and e-wallet requests stay open for 15 minutes, card verification for 10 minutes and virtual accounts for 24 hours. If the time runs out you can create a new code for the same order from the payment page.",
			},
			{
				question: "When can I pay cash on delivery?",
				answer: `Cash on delivery is available on ready-stock orders up to ${rp(POLICY.codLimit)} shipped with J&T Express, SiCepat or AnterAja. The courier collects a ${rp(POLICY.codFee)} fee. Pre-order pieces must be paid online.`,
			},
			{
				question: "Can I change or cancel an order?",
				answer: "Message us within one hour of paying and we will change the size, colour or address before the label packs it. Pre-orders can be cancelled for a full refund until the batch ships.",
			},
		],
	},
	{
		id: "shipping",
		title: "Shipping",
		items: [
			{
				question: "How much is shipping?",
				answer: `Standard shipping with JNE REG, J&T Express, SiCepat and AnterAja costs Rp 10.000 to Rp 52.000 depending on your city, and is free on orders of ${rp(POLICY.freeShippingThreshold)} or more. Kerabat and Kurator members always ship free. JNE YES next day costs Rp 22.000 to Rp 86.000.`,
			},
			{
				question: "Can I get same-day delivery?",
				answer: "Yes, in Jakarta. GoSend Same Day (Rp 32.000) and GrabExpress Same Day (Rp 30.000) deliver ready-stock orders paid before 14.00 WIB the same day.",
			},
			{
				question: "Why do items in one order arrive separately?",
				answer: "Each label ships from its own workshop, so an order with pieces from two labels arrives in two parcels. You pay shipping once.",
			},
		],
	},
	{
		id: "preorder",
		title: "Pre-orders",
		items: [
			{
				question: "How do pre-orders work?",
				answer: "Some pieces are made in batches. When you pre-order, you pay in full and reserve a piece from the next batch. The estimated ship date is shown on the product page, in your bag, at checkout and on your confirmation.",
			},
			{
				question: "What if a pre-order is late?",
				answer: "If a batch ships more than seven days after the estimated date, we email you and you can cancel for a full refund, including shipping.",
			},
			{
				question: "Can I combine pre-orders and ready-stock pieces?",
				answer: "Yes. Ready-stock pieces ship straight away from their workshop, and pre-order pieces ship when their batch is ready, at no extra shipping cost.",
			},
		],
	},
	{
		id: "returns",
		title: "Returns and exchanges",
		items: [
			{
				question: "What is the returns policy?",
				answer: `Return unworn pieces with their tags within ${POLICY.returnDays} days of delivery for a full refund to your original payment method. Returns are free: we send a courier to collect.`,
			},
			{
				question: "Can I exchange shoes for another size?",
				answer: "Yes, size exchanges on shoes are free. Start an exchange from your order and we collect the first pair when we deliver the next size.",
			},
			{
				question: "Which pieces cannot be returned?",
				answer: "For hygiene, worn mukena and children's hijab cannot be returned unless faulty. Silk squares can be returned unworn in their gift box.",
			},
		],
	},
	{
		id: "points",
		title: "Kurasi Points",
		items: [
			{
				question: "How do Kurasi Points work?",
				answer: `Signed-in members earn 1%, 2% or 3% of every order back in points depending on tier. One point is worth Rp 1, points are credited ${POINTS.creditDays} days after delivery and stay valid for ${POINTS.validMonths} months.`,
			},
			{
				question: "How do I use my points?",
				answer: `At checkout, tick Use my Kurasi Points. Points can pay for up to ${POINTS.maxShare}% of the merchandise total of an order.`,
			},
		],
	},
];
