/** Help centre questions, shared by the help page, its FAQPage JSON-LD and llms-full.txt. */
export interface FaqGroup {
	id: string;
	title: string;
	items: { question: string; answer: string }[];
}

export const FAQ: FaqGroup[] = [
	{
		id: "ordering",
		title: "Ordering and grosir",
		items: [
			{
				question: "Can I buy from several sellers in one order?",
				answer: "Yes. Add pieces from any seller to one bag and pay once. Sellers send their items to Gudang Raya in Sragen, where we check them and pack one parcel for you.",
			},
			{
				question: "How do grosir prices work?",
				answer: "Each product has a grosir price from 6 pieces and a lower price from 1 lusin (12) or 1 kodi (20). Mix colours and sizes of the same product to reach a tier; the bag updates the price per piece as you change quantities.",
			},
			{
				question: "Which vouchers can I use?",
				answer: "RAYABARU gives Raya Members 10% off the first order, up to Rp 50.000, from Rp 150.000. ONGKIRHEMAT takes up to Rp 20.000 off shipping from Rp 100.000. GROSIR25 takes Rp 25.000 off orders of Rp 750.000 or more. One voucher per order.",
			},
			{
				question: "Can I change or cancel an order?",
				answer: "Until it is packed, yes. WhatsApp customer care with your order number within two hours of paying and we will change sizes, colours or the address, or cancel and refund in full.",
			},
		],
	},
	{
		id: "shipping",
		title: "Shipping",
		items: [
			{
				question: "When will my order ship?",
				answer: "Orders paid before 15.00 WIB, Monday to Saturday, leave Gudang Raya in Sragen the same day. Orders paid later, or on Sunday and public holidays, ship the next working day.",
			},
			{
				question: "How much is shipping?",
				answer: "Shipping is charged by weight from Sragen: Rp 7.500 to Rp 8.000 per kg to Solo Raya, Rp 10.000 to Rp 11.000 to the rest of Central Java and Yogyakarta, Rp 14.000 to Rp 15.000 to Jakarta and West and East Java, and more to other islands. Checkout shows every courier's exact price.",
			},
			{
				question: "Do you deliver the same day?",
				answer: "In Jakarta, GoSend Same Day delivers from our pick-up point in Cakung for Rp 32.000 per parcel up to 5 kg, for orders paid before 12.00 WIB.",
			},
		],
	},
	{
		id: "payment",
		title: "Payment",
		items: [
			{
				question: "How can I pay?",
				answer: "QRIS, virtual account at BCA, Mandiri, BNI or BRI, GoPay, OVO, DANA or ShopeePay, Visa or Mastercard with a one-time code, or cash on delivery on Java for orders up to Rp 1.000.000 with J&T Express, SiCepat or AnterAja.",
			},
			{
				question: "How long do I have to pay?",
				answer: "15 minutes for QRIS, 10 minutes for e-wallets, 5 minutes to enter a card's one-time code and 24 hours for a virtual account. After that the stock is released and you can choose another method.",
			},
		],
	},
	{
		id: "returns",
		title: "Returns and exchanges",
		items: [
			{
				question: "What is the returns policy?",
				answer: "Return unworn pieces with tags attached within 14 days of delivery, from any seller, for free. Request the return from your order and a courier collects it; refunds reach your original payment method within 3 working days of arriving at Gudang Raya.",
			},
			{
				question: "Can I exchange a size?",
				answer: "Yes, size and colour exchanges are free within 14 days while stock lasts. Hijab and mukena can be returned only if the seal on the pouch is unbroken.",
			},
			{
				question: "Do grosir orders have the same returns?",
				answer: "Yes, for faulty pieces. For change-of-mind returns on grosir orders, return the whole tier quantity or the remaining pieces are recalculated at the lower tier or retail price.",
			},
		],
	},
	{
		id: "sellers",
		title: "Sellers and quality",
		items: [
			{
				question: "Who are the sellers?",
				answer: "Eight independent shops in Sragen, Solo, Bandung, Yogyakarta, Tasikmalaya, Pekalongan and Klaten. Each makes or sources its own pieces and has a shop page with its story and ratings.",
			},
			{
				question: "How do you check quality?",
				answer: "Every piece is counted and inspected at Gudang Raya before packing: stitching, colour against the listing, stains and size labels. Faulty pieces go back to the seller and we tell you before shipping.",
			},
		],
	},
];
