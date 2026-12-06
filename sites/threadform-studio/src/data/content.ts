/** Copy shared by pages, JSON-LD and llms.txt: FAQs, the how-it-works steps, fabric facts, couriers and payments. */
import { SITE } from "./site";

export interface Faq {
	question: string;
	answer: string;
	topic: "Design and print" | "Orders and pricing" | "Shipping and returns" | "Fabric and care";
}

export const FAQS: Faq[] = [
	{
		topic: "Design and print",
		question: "Can I upload my own artwork?",
		answer: "Yes. Upload a PNG or JPG in the configurator and place it on the front, back or left sleeve. The file is read in your browser and stays on your device until you order; we ask for the print file by email after checkout. Use at least 2400 px on the long side for a sharp A3-size print, and a transparent PNG if you do not want a box around it.",
	},
	{
		topic: "Design and print",
		question: "What is the difference between DTG and screen print?",
		answer: "DTG (direct to garment) prints full colour with water-based ink, with no minimum, so it suits photos, gradients and single pieces. Screen print pushes plastisol ink through a mesh, one screen per colour, so it suits bold graphics in up to 4 colours and is cheaper from 24 pieces per design.",
	},
	{
		topic: "Design and print",
		question: "How big can a print be?",
		answer: "The front zone is up to 28 x 34 cm on tees (30 x 34 cm on the boxy tee, 28 x 22 cm above the pocket on hoodies), the back zone up to 30 x 40 cm on tees and long sleeves (32 x 40 cm on the boxy tee, 32 x 34 cm below the hood on hoodies) and the left sleeve 9 x 9 cm on short sleeves or 8 x 24 cm down the forearm on long sleeves and hoodies.",
	},
	{
		topic: "Design and print",
		question: "Will the printed shirt look like the 3D preview?",
		answer: "Placement and scale match the preview to within about 1 cm. Colours on screens vary, so we send a flat proof by email before printing any order of 24 pieces or more, and you can visit the Cihapit studio to see fabric swatches.",
	},
	{
		topic: "Orders and pricing",
		question: "How do the price tiers work?",
		answer: "The price per piece drops as one design reaches 12, 24 and 48 pieces in total, mixed across sizes: 10% off from 12, 17% off from 24 and 25% off from 48. XXL adds Rp 10.000 per piece. The configurator shows the live tier as you change quantities.",
	},
	{
		topic: "Orders and pricing",
		question: "Is there a minimum order?",
		answer: "DTG has no minimum: one shirt is fine. Screen print starts at 24 pieces per design because each colour needs its own screen.",
	},
	{
		topic: "Orders and pricing",
		question: "Which payment methods do you accept?",
		answer: "QRIS, bank virtual accounts (BCA, Mandiri, BNI and BRI) and e-wallets (GoPay, OVO, DANA and ShopeePay). Bulk orders can also pay a 50% deposit by bank transfer.",
	},
	{
		topic: "Shipping and returns",
		question: "How long until my order arrives?",
		answer: "DTG orders are printed in 3 to 5 working days and screen print orders in 7 to 10, then shipped from Bandung. JNE REG and SiCepat REG take 2 to 4 days to most of Java, JNE YES arrives the next day, and GoSend Same Day delivers within Bandung.",
	},
	{
		topic: "Shipping and returns",
		question: "How much is shipping?",
		answer: "From Rp 20.000 with SiCepat REG. Orders above Rp 750.000 ship free with JNE REG or SiCepat REG anywhere in Indonesia. GoSend Same Day within Bandung is Rp 25.000.",
	},
	{
		topic: "Shipping and returns",
		question: "What if something is wrong with my order?",
		answer: "If a print is faulty, misplaced or the wrong size was sent, we remake it free within 14 days of delivery. Because every piece is printed to order, custom designs cannot be returned for a change of mind; ready-made drops can be exchanged for another size within 14 days if unworn.",
	},
	{
		topic: "Fabric and care",
		question: "What fabric do you use?",
		answer: "Combed cotton single jersey in 240 gsm (Daily) and 280 gsm (Heavy) for tees and long sleeves, knitted and dyed in Bandung. Hoodies come in 280 gsm French terry or 330 gsm brushed fleece. All blanks are pre-shrunk to under 3%.",
	},
	{
		topic: "Fabric and care",
		question: "How should I wash a printed shirt?",
		answer: "Turn it inside out, wash at 30 C, skip bleach and the dryer, and iron on the reverse. DTG prints soften slightly over the first few washes; screen prints stay glossy.",
	},
];

export const HOME_FAQ = FAQS.filter((_, index) => [0, 1, 4, 7, 10].includes(index));

export const HOW_IT_WORKS = [
	{
		title: "Design it in 3D",
		body: "Pick a base, a fabric weight and one of 10 colours, then add your artwork, our presets or your own words. Spin the shirt to check every angle.",
		meta: "5 minutes",
		icon: "cube",
	},
	{
		title: "We print in Bandung",
		body: "Your order goes to our Cihapit studio, where we print by DTG or screen, cure, check every piece against your design and fold it by hand.",
		meta: "3 to 5 working days",
		icon: "printer",
	},
	{
		title: "Shipped to your door",
		body: "Packed in a recycled mailer and sent with JNE or SiCepat across Indonesia, or GoSend Same Day if you are in Bandung.",
		meta: "From Rp 20.000",
		icon: "truck",
	},
] as const;

/** The configurator flow as HowTo steps for JSON-LD and the customise page. */
export const HOWTO_STEPS = [
	{ name: "Choose a base", text: "Choose a Classic Tee, Boxy Tee, Long Sleeve or Hoodie and a fabric weight." },
	{ name: "Pick a colour", text: "Pick one of 10 fabric colours; the 3D shirt changes live." },
	{ name: "Add your print", text: "Add a preset graphic, upload a PNG or JPG, or write text on the front, back or left sleeve." },
	{ name: "Place it", text: "Drag the print on the placement map, then use the scale slider and rotate control until the 3D view looks right." },
	{ name: "Choose method and sizes", text: "Choose DTG or screen print and enter quantities from S to XXL; the price tier updates at 12, 24 and 48 pieces." },
	{ name: "Save or order", text: "Save the design to My designs, copy a share link, or add it to the bag with a rendered thumbnail and check out." },
];

export const FABRIC_FACTS = [
	{ value: "240", unit: "gsm", title: "Daily", body: "Combed cotton 30s, single jersey. Soft, structured and light enough for 32 C afternoons." },
	{ value: "280", unit: "gsm", title: "Heavy", body: "Combed cotton 24s with a dense, dry hand and the drape of a proper heavyweight." },
	{ value: "100", unit: "%", title: "Cotton face", body: "Every tee is 100% cotton; hoodies add a 20% polyester back so prints stay crisp." },
	{ value: "<3", unit: "%", title: "Shrinkage", body: "Blanks are pre-shrunk and tested after five washes at 30 C before a colour goes on sale." },
];

export const COURIERS = [
	{ id: "jne-reg", name: "JNE REG", eta: "2 to 4 days", price: 22000, freeOver: SITE.facts.freeShipping, bandungOnly: false },
	{ id: "jne-yes", name: "JNE YES", eta: "Next day", price: 38000, bandungOnly: false },
	{ id: "sicepat-reg", name: "SiCepat REG", eta: "2 to 4 days", price: 20000, freeOver: SITE.facts.freeShipping, bandungOnly: false },
	{ id: "gosend", name: "GoSend Same Day", eta: "Today, Bandung only", price: 25000, bandungOnly: true },
] as const;

export const PAYMENTS = [
	{ id: "qris", name: "QRIS", detail: "Scan with any banking or e-wallet app", options: [] as string[] },
	{ id: "va", name: "Virtual account", detail: "Pay by bank transfer to a one-time account number", options: ["BCA", "Mandiri", "BNI", "BRI"] },
	{ id: "ewallet", name: "E-wallet", detail: "Approve the payment in your wallet app", options: ["GoPay", "OVO", "DANA", "ShopeePay"] },
] as const;

export const BULK_TIERS = [
	{ range: "12 to 23 pcs", off: "10% off", lead: "5 to 7 working days", note: "DTG only, any number of colours" },
	{ range: "24 to 47 pcs", off: "17% off", lead: "7 to 10 working days", note: "DTG or screen print, free flat proof" },
	{ range: "48 to 99 pcs", off: "25% off", lead: "10 to 12 working days", note: "Free sample piece before the run" },
	{ range: "100+ pcs", off: "Quoted", lead: "12 to 15 working days", note: "Custom neck labels and individual packing" },
];
