/** Help centre questions, also published as FAQPage JSON-LD and in llms-full.txt. */
import { formatRupiah } from "@showcase/seo";
import { POLICY, SITE, WHOLESALE_TIERS } from "./site";

export interface FaqGroup {
	id: string;
	title: string;
	items: { question: string; answer: string }[];
}

export const FAQ: FaqGroup[] = [
	{
		id: "orders",
		title: "Orders and payment",
		items: [
			{
				question: "Which payment methods can I use?",
				answer: `QRIS from any banking or e-wallet app, a BCA, Mandiri, BNI or BRI virtual account, GoPay, OVO, DANA or ShopeePay, a Visa, Mastercard or JCB card with 3-D Secure, and cash on delivery for orders up to ${formatRupiah(POLICY.codLimit)}.`,
			},
			{
				question: "How long do I have to pay?",
				answer: "A QRIS code and an e-wallet request stay open for 15 minutes, a virtual account for 24 hours and a card verification for 10 minutes. If the window closes you can create a new code from the payment page without placing the order again.",
			},
			{
				question: "Is there a fee for cash on delivery?",
				answer: `COD adds ${formatRupiah(POLICY.codFee)} per order, collected by JNE, J&T Express or SiCepat with the parcel. Please have the exact amount ready.`,
			},
			{
				question: "Do you have a promo code?",
				answer: `Code ${POLICY.promo.code} takes ${POLICY.promo.percent}% off your first order, on everything except wholesale packs.`,
			},
		],
	},
	{
		id: "shipping",
		title: "Shipping",
		items: [
			{
				question: "Where do orders ship from and how fast?",
				answer: `From our workshop in Tasikmalaya. ${POLICY.dispatch}. Delivery takes 1 day within Priangan Timur, 1 to 3 days to Bandung and Jakarta, 2 to 4 days across Java and 3 to 7 days to other islands.`,
			},
			{
				question: "When is shipping free?",
				answer: `JNE REG, J&T Express, SiCepat and AnterAja are free on orders of ${formatRupiah(POLICY.freeShippingThreshold)} or more after discounts. Below that, regular shipping costs Rp 7.000 to Rp 49.000 depending on the city.`,
			},
			{
				question: "Can I get same-day delivery?",
				answer: "In Jakarta, yes: GoSend and GrabExpress Same Day run from our Cipinang stock room for Rp 32.000 when you pay before 14.00 WIB. JNE YES next-day delivery is available everywhere else.",
			},
		],
	},
	{
		id: "returns",
		title: "Returns and exchanges",
		items: [
			{
				question: "Can I exchange a size?",
				answer: `Yes, free of charge within ${POLICY.returnDays} days of delivery, as long as the piece is unworn with its tag. Message us on WhatsApp with your order number and we send the new size when yours is on its way back.`,
			},
			{
				question: "Can I return something for a refund?",
				answer: `Unworn pieces can be returned within ${POLICY.returnDays} days for a refund to your original payment method or bank account within 3 working days of arrival. Pieces with a name and number print cannot be refunded unless they arrive faulty.`,
			},
			{
				question: "My parcel arrived damaged or wrong. What now?",
				answer: "Send us an unboxing video or photo on WhatsApp within 48 hours. We send a replacement the same day at our cost.",
			},
		],
	},
	{
		id: "sizing",
		title: "Sizing and care",
		items: [
			{
				question: "How do your sizes run?",
				answer: "Training pants, joggers and track jackets are true to our chart. Oversized tees are cut roomy on purpose; size down for a regular fit. Jerseys and running shorts are athletic, so take the larger size if you are between two.",
			},
			{
				question: "Will the pants shrink?",
				answer: "Our babyterry and fleece are pre-shrunk, so expect less than 2% in length after washing cold. Hot washes and tumble drying shrink cotton faster.",
			},
			{
				question: "How do I keep prints from cracking?",
				answer: "Wash inside out in cold water, dry in the shade and never iron directly on the print.",
			},
		],
	},
	{
		id: "wholesale",
		title: "Wholesale and team orders",
		items: [
			{
				question: "What are the wholesale prices?",
				answer: WHOLESALE_TIERS.map((tier) => `${tier.name}: ${tier.min} pieces or more, ${tier.percent}% off retail. ${tier.note}`).join(". ") + ".",
			},
			{
				question: "How long does a team order take?",
				answer: "Plain packs ship in 2 working days. Jerseys with names and numbers take 7 to 10 working days from the approved roster; custom sublimation artwork takes 14 working days.",
			},
			{
				question: "Can I resell GERAK in my own shop?",
				answer: `Yes. Resellers order from 12 pieces, mixed sizes and styles, and may use our product photos. Write to ${SITE.wholesaleEmail} or use the team order form.`,
			},
		],
	},
];
