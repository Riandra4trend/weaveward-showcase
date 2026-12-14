/** Help centre questions, shown on /help/, in FAQPage JSON-LD and in llms-full.txt. */
import { formatRupiah } from "@showcase/seo";
import { POLICY } from "./site";

export interface FaqGroup {
	id: string;
	title: string;
	items: { id: string; question: string; answer: string }[];
}

export const FAQ: FaqGroup[] = [
	{
		id: "ordering",
		title: "Ordering and payment",
		items: [
			{
				id: "payment-methods",
				question: "How can I pay?",
				answer:
					"By QRIS from any banking or e-wallet app, by BCA, Mandiri, BNI or BRI virtual account, by GoPay, OVO, DANA or ShopeePay, by Visa or Mastercard with 3-D Secure, or cash on delivery with J&T Express and SiCepat for orders up to Rp 1.000.000.",
			},
			{
				id: "payment-time",
				question: "How long do I have to pay?",
				answer: "QRIS codes are valid for 15 minutes, e-wallet requests for 10 minutes, card verification for 5 minutes and virtual accounts for 24 hours. If the time runs out the order is cancelled and you can start again with any method.",
			},
			{
				id: "voucher",
				question: "Do you have a voucher code?",
				answer: `${POLICY.promo.code} takes ${POLICY.promo.percent}% off orders from ${formatRupiah(POLICY.promo.minimum)}. Enter it in your bag. It does not combine with Last Chance To Buy prices beyond the shown discount.`,
			},
			{
				id: "change-order",
				question: "Can I change my order after paying?",
				answer: "Message us on WhatsApp within an hour of paying and we can change a size or colour before the parcel is packed. After it is handed to the courier, use a size exchange instead.",
			},
		],
	},
	{
		id: "shipping",
		title: "Shipping",
		items: [
			{
				id: "dispatch",
				question: "When will my order ship?",
				answer: `${POLICY.dispatch}. We do not ship on Sundays and national holidays.`,
			},
			{
				id: "free-shipping",
				question: "Is shipping free?",
				answer: `Standard shipping with JNE REG, J&T Express, SiCepat REG and AnterAja is free on orders of ${formatRupiah(POLICY.freeShippingThreshold)} or more after vouchers. JNE YES and same-day services are always charged.`,
			},
			{
				id: "same-day",
				question: "Can I get it today?",
				answer: "In Jakarta and Bekasi, choose GoSend or GrabExpress Same Day and pay before 14.00 WIB. The driver collects from our Bekasi workshop and usually arrives within three hours.",
			},
			{
				id: "tracking",
				question: "How do I track my parcel?",
				answer: "Open Track my order and enter your order number with your email or WhatsApp number. You also receive the courier tracking number on WhatsApp when the parcel is handed over.",
			},
		],
	},
	{
		id: "returns",
		title: "Returns and exchanges",
		items: [
			{
				id: "exchange",
				question: "Can I exchange for another size?",
				answer: `Yes, within ${POLICY.returnDays} days of delivery, unworn and unwashed with the tag attached. Send it back with any courier or bring it to one of our three stores; we send the new size free of charge.`,
			},
			{
				id: "refund",
				question: "Can I return a piece for a refund?",
				answer: `Full-price pieces can be returned within ${POLICY.returnDays} days for a refund to your bank account within 3 working days. Last Chance To Buy pieces can be exchanged for size but not refunded.`,
			},
			{
				id: "damaged",
				question: "What if a piece arrives damaged or wrong?",
				answer: "Message us within 2 days with your unedited unboxing video and we will send a replacement and pay for the return. Without the video we can still help, but it takes longer to check.",
			},
		],
	},
	{
		id: "sizing",
		title: "Sizing and fit",
		items: [
			{
				id: "which-size",
				question: "Which size should I take?",
				answer: "Use the size finder in the size guide below: enter your bust and hips in centimetres and it suggests a size for sets, blouses and kulot, and all size or jumbo for hommy pants and tunics. Between two sizes, take the larger for blouses and the smaller for kulot.",
			},
			{
				id: "all-size",
				question: "What does all size mean?",
				answer: "All size fits bust 80 to 104 cm and hips 86 to 108 cm, roughly S to L. Jumbo fits bust 100 to 120 cm and hips 104 to 124 cm, roughly XL to XXXL.",
			},
			{
				id: "hemming",
				question: "My kulot are too long. Can you shorten them?",
				answer: "Bring them to our Bekasi store and we hem them free in about 30 minutes, or on Saturdays in Tebet. Online, add a note on WhatsApp after ordering and we hem before shipping.",
			},
		],
	},
	{
		id: "care",
		title: "Fabric and care",
		items: [
			{
				id: "rayon",
				question: "What is rayon and will it shrink?",
				answer: "Rayon (viscose) is a fibre made from wood pulp. It breathes like cotton and drapes softly. We wash every roll before cutting, so a Rayana piece shrinks less than 2% if you wash it cold and dry it in the shade.",
			},
			{
				id: "wash",
				question: "How do I wash rayon?",
				answer: "Cold water on a gentle cycle, inside out, without wringing. Dry in the shade and iron on low heat while still slightly damp. Crinkle pieces should never be ironed.",
			},
		],
	},
	{
		id: "stores",
		title: "Stores and wholesale",
		items: [
			{
				id: "pickup",
				question: "Can I pick up an online order at a store?",
				answer: "Not yet at checkout, but message us on WhatsApp after ordering and we will hold it at Bekasi, Tebet or Bandung for 7 days, with no shipping cost.",
			},
			{
				id: "wholesale",
				question: "Do you sell wholesale to resellers?",
				answer: "Yes, from 12 pieces per style, mixed sizes and colours. Wholesale prices and a reseller catalogue are available from our Bekasi workshop store or by email.",
			},
		],
	},
];
