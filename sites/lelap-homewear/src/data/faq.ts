import { formatRupiah } from "@showcase/seo";
import { COD_FEE } from "../lib/orders";
import { CURRENCIES, RATES_UPDATED } from "../lib/pricing";
import { POLICY, SITE, TIERS } from "./site";

export interface FaqGroup {
	id: string;
	title: string;
	items: { id: string; question: string; answer: string }[];
}

const [, reseller, grosir, agen] = TIERS;

export const FAQ: FaqGroup[] = [
	{
		id: "ordering",
		title: "Ordering and payment",
		items: [
			{
				id: "how-pay",
				question: "How can I pay?",
				answer: `QRIS from any banking or e-wallet app, a BCA, Mandiri, BNI or BRI virtual account, GoPay, OVO, DANA or ShopeePay, a Visa, Mastercard or JCB card with a one-time code, or cash on delivery inside Indonesia. QRIS codes last 15 minutes, virtual accounts 24 hours and e-wallet requests 10 minutes.`,
			},
			{
				id: "cod",
				question: "Do you offer cash on delivery?",
				answer: `Yes, for addresses in Indonesia on orders up to ${formatRupiah(POLICY.codMax)}. The courier charges a ${formatRupiah(COD_FEE)} handling fee, shown at checkout. We confirm every COD order on WhatsApp before packing.`,
			},
			{
				id: "currency",
				question: "Can I see prices in ringgit or Singapore dollars?",
				answer: `Use the currency switch in the header. Prices convert from rupiah with one fixed rate table (RM 1 = ${formatRupiah(CURRENCIES.MYR.rupiahPerUnit)}, S$ 1 = ${formatRupiah(CURRENCIES.SGD.rupiahPerUnit)}, updated ${RATES_UPDATED}). Payment is always charged in rupiah, so your bank may show a slightly different amount.`,
			},
			{
				id: "promo",
				question: "Is there a discount for a first order?",
				answer: `Code ${POLICY.promo.code} gives ${POLICY.promo.note}. It does not combine with reseller or grosir tier prices, which are already lower.`,
			},
		],
	},
	{
		id: "shipping",
		title: "Shipping and delivery",
		items: [
			{
				id: "dispatch",
				question: "When will my order ship?",
				answer: `${POLICY.dispatch}. Orders paid later, or on Sunday and public holidays, leave the next working day. Every parcel gets a waybill number on the tracking page.`,
			},
			{
				id: "cost",
				question: "How much is shipping?",
				answer: `Shipping is priced per kilogram by destination. From Denpasar a 1 kg parcel costs Rp 7.000 to Rp 8.000 within Denpasar and Badung, Rp 17.000 to Rp 19.000 to Java and Jakarta and up to Rp 44.000 to eastern Indonesia with standard couriers. Standard shipping (JNE REG, J&T Express, SiCepat or AnterAja) is free in Indonesia on orders from ${formatRupiah(POLICY.freeShippingThreshold)}.`,
			},
			{
				id: "same-day",
				question: "Do you deliver the same day?",
				answer: "GrabExpress Same Day covers Denpasar and Badung for orders before 14.00 WITA. GoSend Same Day covers Jakarta from our Jakarta Timur stock point for orders before 14.00 WIB.",
			},
			{
				id: "international",
				question: "Do you ship to Malaysia and Singapore?",
				answer: "Yes, with J&T International (5 to 8 days to Malaysia, 4 to 7 to Singapore) or JNE International Express (3 to 5 days). Prices start at Rp 118.000 per kilogram. Import duties, if any, are paid by the receiver; homewear orders under the local thresholds usually pass without duty.",
			},
		],
	},
	{
		id: "returns",
		title: "Exchanges and returns",
		items: [
			{
				id: "exchange",
				question: "Can I exchange a size?",
				answer: `Yes, free within ${POLICY.exchangeDays} days of delivery for unworn pieces with the tag attached. Message us on WhatsApp with your order number; we send a pickup code for the courier and ship the new size once the return is scanned.`,
			},
			{
				id: "unboxing",
				question: "Why do you ask for an unboxing video?",
				answer: "If an item is wrong, missing or faulty, an uncut video of opening the parcel lets us approve the claim the same day. Without it we need photos and a few more questions.",
			},
			{
				id: "last-chance",
				question: "Can I return Last Chance pieces?",
				answer: "Last Chance pieces can be exchanged for another size of the same piece while stock lasts, but not refunded.",
			},
		],
	},
	{
		id: "sizing",
		title: "Sizing and fit",
		items: [
			{
				id: "all-size",
				question: "What does all size mean?",
				answer: "Our all size daster are cut to fit a bust of up to 120 cm (140 cm for the kaftan). Each product page lists the exact length so you can check it against your height.",
			},
			{
				id: "between",
				question: "I am between two sizes. Which should I choose?",
				answer: "Take the larger size for a relaxed sleeping fit, the smaller for a neater lounge look. The size guide calculator suggests a size from your bust or waist in centimetres.",
			},
		],
	},
	{
		id: "busui",
		title: "Nursing wear",
		items: [
			{
				id: "zips",
				question: "How do the busui zips work?",
				answer: "Every nursing piece has two vertical zips at the chest, hidden under a yoke, lace or pleats. Open one side to feed while the rest stays covered. The pulls have soft fabric tabs so they do not scratch the baby.",
			},
			{
				id: "pregnancy",
				question: "Can I wear nursing pieces during pregnancy?",
				answer: "Yes. The nursing daster are roomy from the second trimester, and the Champagne Satin Nursing Pajama Set has an adjustable waistband that sits under or over the bump.",
			},
		],
	},
	{
		id: "reseller-faq",
		title: "Reseller and grosir",
		items: [
			{
				id: "tiers",
				question: "How do reseller prices work?",
				answer: `Prices drop automatically in the bag: ${reseller.discount}% off every piece from ${reseller.min} pieces and ${grosir.discount}% off from ${grosir.min} pieces, mixed freely across products, colours and sizes. City agents taking ${agen.min} pieces a month get ${agen.discount}% off by application.`,
			},
			{
				id: "dropship",
				question: "Can you ship straight to my buyer?",
				answer: "Yes. Reseller and grosir parcels go out in a plain polybag with no invoice or price inside. Put your buyer's name and address at checkout and your shop name in the address line.",
			},
			{
				id: "photos",
				question: "Can I use your product photos?",
				answer: `Grosir and agent resellers get a folder of product photos and ready-to-post captions. Email ${SITE.resellerEmail} with your order number.`,
			},
		],
	},
];
