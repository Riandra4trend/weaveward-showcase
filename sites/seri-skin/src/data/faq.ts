/** Customer questions, grouped for the FAQ page. Facts are fictional. */
export interface FaqGroup {
	id: string;
	title: string;
	items: { question: string; answer: string }[];
}

export const FAQ: FaqGroup[] = [
	{
		id: "orders",
		title: "Orders and shipping",
		items: [
			{
				question: "How much is shipping, and when is it free?",
				answer: "Shipping is free across Indonesia on orders from Rp 350.000. Below that, JNE Regular costs Rp 18.000, J&T Express Rp 19.000, SiCepat BEST Rp 26.000 and GoSend Same Day Rp 32.000 (Jabodetabek only).",
			},
			{
				question: "How fast will my order arrive?",
				answer: "Orders placed before 14.00 WIB, Monday to Saturday, leave our Jakarta warehouse the same day. Delivery takes 1 to 2 working days in Java with SiCepat BEST and 2 to 4 working days elsewhere with JNE Regular. GoSend Same Day arrives the same afternoon in Jabodetabek.",
			},
			{
				question: "Which payment methods do you accept?",
				answer: "QRIS, BCA and Mandiri virtual accounts, GoPay, OVO, and Visa or Mastercard credit and debit cards. Virtual account payments must be completed within 24 hours.",
			},
			{
				question: "Do I get free samples?",
				answer: "Yes. Choose two free sample sachets in your bag before checkout, so you can try a moisturiser, serum or sunscreen before buying the full size.",
			},
		],
	},
	{
		id: "returns",
		title: "Returns and exchanges",
		items: [
			{
				question: "What is your return policy?",
				answer: "Unopened products in their original packaging can be returned within 30 days of delivery for a full refund. Contact customer care on WhatsApp or by email with your order number to arrange a free pickup.",
			},
			{
				question: "What if a product does not suit my skin?",
				answer: "If an opened product does not suit your skin, we will exchange it once for another product of similar value within 14 days of delivery. Tell us what happened and we will help you choose something gentler.",
			},
		],
	},
	{
		id: "products",
		title: "Products and ingredients",
		items: [
			{
				question: "What does clean mean at Seri Skin?",
				answer: "Every formula is free of added fragrance (except Pantai Body Sun Lotion, which is clearly labelled), drying alcohol, parabens and mineral oil. We publish the full ingredient list on every product page and explain each key ingredient in our glossary.",
			},
			{
				question: "Are your products suitable for sensitive skin?",
				answer: "Most of our range is fragrance-free and made with sensitive skin in mind, and each product page lists the skin types it suits. We still recommend patch testing any new product on your inner arm for 24 to 48 hours first.",
			},
			{
				question: "Can I use Seri Skin products while pregnant or breastfeeding?",
				answer: "Our products contain no retinoids, but every pregnancy is different. Please share the full ingredient list with your doctor or midwife before starting a new routine.",
			},
			{
				question: "Are the products registered with BPOM?",
				answer: "A real Indonesian brand must notify every cosmetic product with BPOM before selling it. Seri Skin is a fictional demo brand, so product pages show a clearly labelled sample notification number instead of a real one.",
			},
			{
				question: "Are your products halal or vegan?",
				answer: "Our formulas contain no animal-derived ingredients and no alcohol. Seri Skin is a fictional demo brand and holds no halal or vegan certification, so we do not show any certification marks.",
			},
			{
				question: "How long does a product last once opened?",
				answer: "Use cleansers, toners and moisturisers within 12 months of opening and serums and sunscreens within 6 to 9 months. The open-jar symbol on each pack shows the exact period. Store products below 30 degrees and out of direct sun.",
			},
		],
	},
	{
		id: "quiz",
		title: "Skin quiz and routines",
		items: [
			{
				question: "How does the skin quiz work?",
				answer: "Answer five questions about your skin type, concerns, sensitivity, sun and humidity exposure and the minutes you have. The quiz builds a morning and evening routine from our range, in the order you apply it, which you can add to your bag in one tap.",
			},
			{
				question: "How much do routine bundles save?",
				answer: "Routine bundles save 15 to 18% compared with buying the same products separately, and every bundle qualifies for free shipping.",
			},
			{
				question: "Can a skin quiz replace a dermatologist?",
				answer: "No. The quiz suggests cosmetic products for everyday skin concerns. For persistent acne, eczema, rosacea or any skin condition, please see a doctor or a dermatologist.",
			},
		],
	},
];

export const ALL_FAQ = FAQ.flatMap((group) => group.items);
