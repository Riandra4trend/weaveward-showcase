import { formatRupiah } from "@showcase/seo";
import { POLICIES } from "./site";

export interface FaqGroup {
	title: string;
	items: { question: string; answer: string }[];
}

export const FAQ: FaqGroup[] = [
	{
		title: "Orders and shipping",
		items: [
			{
				question: "When do you roast and ship?",
				answer:
					"We roast every Tuesday and Friday morning in Bandung. Orders placed before 13:00 WIB on a working day ship the same day, and we never send beans more than 10 days past their roast date.",
			},
			{
				question: "Which couriers do you use and what does shipping cost?",
				answer: `JNE Reguler costs Rp 18.000 and takes 2 to 3 working days across Indonesia; it is free on orders from ${formatRupiah(POLICIES.freeShippingFrom)}. SiCepat BEST costs Rp 24.000 and reaches Java and Bali in 1 to 2 working days. In Bandung you can choose GoSend Instant for Rp 28.000 and receive your coffee within two hours.`,
			},
			{
				question: "How can I pay?",
				answer:
					"You can pay with QRIS from any bank or e-wallet app, by bank virtual account (BCA, Mandiri, BNI, BRI or Permata) or with GoPay, OVO, DANA or ShopeePay.",
			},
			{
				question: "Do you ship outside Indonesia?",
				answer: "Not yet. We ship to every Indonesian province, including Papua and Maluku, where JNE takes 4 to 7 working days.",
			},
		],
	},
	{
		title: "Coffee and freshness",
		items: [
			{
				question: "Whole bean or ground: which should I choose?",
				answer:
					"Whole bean stays fresh for about six weeks after roasting; ground coffee for about two. If you do not have a grinder, choose the grind for your brewer and we grind it on roast day for a small fee: Rp 5.000 per 200 g for V60 or French press and Rp 8.000 for espresso.",
			},
			{
				question: "How should I store my coffee?",
				answer:
					"Keep the bag sealed with its one way valve, away from light and heat, at room temperature. Do not keep it in the fridge: it picks up moisture and smells. Coffee tastes best between 5 and 30 days after roasting.",
			},
			{
				question: "What do washed, natural, honey and wet-hulled mean?",
				answer:
					"They describe how the coffee fruit is removed. Washed coffee has the fruit removed before drying and tastes clean and bright. Natural coffee dries inside the whole cherry and tastes fruity and jammy. Honey sits in between, dried with some sticky fruit left on. Wet-hulled, or giling basah, is the Sumatran and Sulawesi way: hulled half dry, which gives an earthy, syrupy cup.",
			},
			{
				question: "How do you pay farmers?",
				answer:
					"We buy directly or through one named collector in each region and pay at least 30 percent above the local cherry price for the lots we choose. Every bag names the producer, and we publish the price paid on each producer page during harvest.",
			},
		],
	},
	{
		title: "Subscriptions",
		items: [
			{
				question: "How does the subscription work?",
				answer: `Choose a coffee or let our roasters choose, pick a bag size, a grind and how often: every 1, 2 or 4 weeks. Every delivery ships free on roast day and costs 10 to 15 percent less than buying the bag on its own.`,
			},
			{
				question: "Can I pause, skip or cancel?",
				answer:
					"Yes, any time before the next roast day, from the link in every shipping email or by messaging us. There is no minimum number of deliveries and no cancellation fee.",
			},
			{
				question: "What is the roaster's choice?",
				answer:
					"Each delivery is a different single origin picked by our head roaster, with a card about the producer and a recipe. We follow your roast preference and never send the same coffee twice in a row.",
			},
		],
	},
	{
		title: "Returns and the cafe",
		items: [
			{
				question: "What is your return policy?",
				answer: POLICIES.returns + ".",
			},
			{
				question: "Can I pick up my order at the roastery cafe?",
				answer:
					"Yes. Choose GoSend at checkout and write 'pick up' in the delivery notes, or simply message us. Pick up orders are ready from 10:00 on roast days at Jl. Bukit Pakar Timur 41, Bandung.",
			},
			{
				question: "Do you supply cafes and offices?",
				answer:
					"We roast for a small number of cafes and offices in Bandung and Jakarta, with training for your team. Email wholesale@lereng.example with your weekly volume and brewing setup.",
			},
		],
	},
];

export const ALL_FAQ = FAQ.flatMap((group) => group.items);

export interface MenuItem {
	name: string;
	price: number;
	note: string;
	tag?: string;
}

export const CAFE_MENU: { title: string; items: MenuItem[] }[] = [
	{
		title: "Espresso bar",
		items: [
			{ name: "Es kopi susu Lereng", price: 32000, note: "Slope Espresso, fresh milk, gula aren from Garut, over ice", tag: "Most ordered" },
			{ name: "Flat white", price: 38000, note: "Double ristretto with silky milk" },
			{ name: "Kopi pandan latte", price: 42000, note: "House pandan syrup, steamed milk, double shot" },
			{ name: "Espresso tonic", price: 40000, note: "Kintamani natural over tonic and orange peel" },
		],
	},
	{
		title: "Brew bar",
		items: [
			{ name: "Single origin V60", price: 45000, note: "Any coffee from our shelf, brewed at the bar", tag: "Ask for a flight" },
			{ name: "Tasting flight", price: 85000, note: "Three origins side by side, with tasting notes" },
			{ name: "Kopi tubruk", price: 25000, note: "Toraja Sapan, palm sugar on the side" },
			{ name: "Cold brew", price: 36000, note: "Steeped 16 hours, served with or without milk" },
		],
	},
	{
		title: "From the kitchen",
		items: [
			{ name: "Banana bread with gula aren butter", price: 32000, note: "Baked every morning" },
			{ name: "Pisang goreng with salted palm caramel", price: 28000, note: "Crisp fried banana, a cafe favourite" },
			{ name: "Roti bakar srikaya", price: 30000, note: "Thick toast, homemade pandan kaya" },
			{ name: "Nasi goreng kampung", price: 55000, note: "With fried egg, kerupuk and acar" },
		],
	},
];
