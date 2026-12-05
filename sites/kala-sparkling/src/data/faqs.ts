export interface Faq {
	question: string;
	answer: string;
	topic: "The drink" | "Orders and delivery" | "Stockists and wholesale";
	/** Shown in the short FAQ on the home page. */
	home?: boolean;
}

export const FAQS: Faq[] = [
	{
		topic: "The drink",
		home: true,
		question: "How much sugar is in a can of Kala?",
		answer:
			"Between 4 and 7 grams per 330 ml can, depending on the flavour: Serai Pandan 4 g, Rosella 5 g, Jahe Lemon 6 g and Markisa 7 g. A typical regular cola carries around 35 g in the same size can.",
	},
	{
		topic: "The drink",
		home: true,
		question: "Do you use artificial sweeteners or colours?",
		answer:
			"No. The sweetness comes from the fruit and a little cane sugar, and the colour comes from the botanicals themselves: roselle for the ruby Rosella, pandan for the pale green Serai Pandan.",
	},
	{
		topic: "The drink",
		question: "Does Kala contain caffeine or alcohol?",
		answer: "Neither. All four flavours are caffeine-free and alcohol-free, so they work as well at lunch as they do at a late dinner.",
	},
	{
		topic: "The drink",
		question: "How long does a can keep?",
		answer:
			"12 months from the canning date printed on the base. Store cans out of direct sun and serve them cold, between 2 and 6 °C. Once opened, finish the can within a few hours for the best fizz.",
	},
	{
		topic: "The drink",
		question: "Where do the botanicals come from?",
		answer:
			"From named growers across Indonesia: ginger from Boyolali, lemons from Batu, passion fruit from Berastagi, roselle from Bondowoso, cinnamon from Kerinci, lemongrass from Bogor and pandan from Tabanan. Everything is brewed and canned at our brewhouse in Bandung.",
	},
	{
		topic: "Orders and delivery",
		home: true,
		question: "Where do you ship and how much does it cost?",
		answer:
			"Anywhere in Indonesia by JNE REG or SiCepat REG: Rp 20.000 on Java and Rp 35.000 elsewhere, and free on orders from Rp 200.000. GoSend Same Day costs Rp 25.000 in Jakarta and Bandung for orders paid before 13.00 WIB.",
	},
	{
		topic: "Orders and delivery",
		home: true,
		question: "Can I mix flavours in one pack?",
		answer:
			"Yes. The Discovery Four has one can of each flavour, the Mixed Dozen has three of each and the Gathering Crate has six of each. You can also add single cans of any flavour to the same order.",
	},
	{
		topic: "Orders and delivery",
		question: "Which payment methods do you accept?",
		answer: "QRIS, BCA, Mandiri and BNI virtual accounts, GoPay, OVO and ShopeePay. You choose the method at checkout and receive the payment instructions on the confirmation page.",
	},
	{
		topic: "Orders and delivery",
		question: "What if a can arrives dented or leaking?",
		answer:
			"Send a photo to hello@kala.example within 7 days of delivery and we replace the can free of charge, either with your next order or in its own parcel.",
	},
	{
		topic: "Stockists and wholesale",
		home: true,
		question: "Where can I buy Kala near me?",
		answer:
			"Kala is in cafes, restaurants and grocers in Jakarta, Bandung, Surabaya, Yogyakarta, Bali, Medan and Makassar. The stockists page lists every venue with its address and opening hours, filtered by city.",
	},
	{
		topic: "Stockists and wholesale",
		question: "Do you supply cafes and restaurants?",
		answer:
			"Yes. Wholesale orders start at five cases of 24 cans, delivered chilled in Jakarta and Bandung. Write to wholesale@kala.example with your venue name and city for the price list.",
	},
	{
		topic: "Stockists and wholesale",
		question: "Are the cans recyclable?",
		answer:
			"Aluminium cans can be recycled again and again without losing quality. Rinse the can, keep the tab on and drop it in your local bank sampah or recycling point.",
	},
];
