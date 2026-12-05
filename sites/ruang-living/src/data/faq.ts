import { formatRupiah } from "@showcase/seo";
import { POLICY, SITE } from "./site";

export interface FaqGroup {
	id: string;
	title: string;
	items: { question: string; answer: string }[];
}

export const FAQ: FaqGroup[] = [
	{
		id: "3d-and-ar",
		title: "3D and AR",
		items: [
			{
				question: "How do I see a piece in my room?",
				answer:
					"Open a product marked 3D and AR on a phone or tablet and tap View in your room. Android phones with ARCore use Scene Viewer or WebXR, and iPhones and iPads use AR Quick Look. The piece appears at true scale on your floor, or on your wall for sconces.",
			},
			{
				question: "Is the 3D model the exact piece I will receive?",
				answer:
					"It shows the shape, proportions and colour of the design at true size. Teak, leather and hand-carved details vary from piece to piece, so expect small differences in grain and carving.",
			},
			{
				question: "Why is the View in your room button missing?",
				answer:
					"The button only appears when your device supports augmented reality. On a laptop you can still turn, zoom and measure the piece with the dimensions overlay.",
			},
		],
	},
	{
		id: "delivery",
		title: "Delivery and assembly",
		items: [
			{
				question: "Where do you deliver and how much does it cost?",
				answer: `Our own white-glove crews deliver furniture in ${POLICY.whiteGloveCities.join(", ")} for ${formatRupiah(POLICY.whiteGloveFee)}, and other Indonesian cities by freight for ${formatRupiah(POLICY.whiteGloveFeeOutside)}. White-glove delivery is free on orders over ${formatRupiah(POLICY.freeWhiteGloveFrom)}. Small pieces travel by ${POLICY.couriers.join(", ")} for ${formatRupiah(POLICY.courierFee)}, free over ${formatRupiah(POLICY.freeCourierFrom)}.`,
			},
			{
				question: "How long does delivery take?",
				answer:
					"Pieces in stock in Jakarta arrive in 3 to 7 days. Made-to-order furniture leaves Jepara in 4 to 6 weeks, and hand-carved pieces such as the Lawang sofa take 6 to 8 weeks. You pick a delivery date at checkout.",
			},
			{
				question: "Do you assemble the furniture?",
				answer: `Yes. Add assembly at checkout for ${formatRupiah(POLICY.assemblyFee)} per order and the crew fits legs and backs, levels each piece, places it in the room you choose and takes all packaging away.`,
			},
			{
				question: "Will a sofa fit through my door and lift?",
				answer:
					"Check the dimensions on the product page against your narrowest door, corridor and lift. Most of our sofas need an opening of at least 80 cm. If you are unsure, send us photos and measurements and we will check before you order.",
			},
		],
	},
	{
		id: "returns",
		title: "Returns and warranty",
		items: [
			{
				question: "What is your return policy?",
				answer: `You have ${POLICY.returnDays} days from delivery to return any piece in its original condition. We collect it free in white-glove cities and refund to your original payment method within 7 working days of collection.`,
			},
			{
				question: "What does the warranty cover?",
				answer: `Every solid teak frame carries a ${POLICY.warrantyYears}-year warranty against joint and structural failure. Upholstery, foam and finishes are covered for 2 years against manufacturing defects.`,
			},
		],
	},
	{
		id: "payment",
		title: "Payment",
		items: [
			{
				question: "How can I pay?",
				answer: `We accept ${POLICY.payments.join(", ")}. Virtual accounts must be paid within 24 hours; QRIS and e-wallet payments within 15 minutes.`,
			},
			{
				question: "Do prices include tax?",
				answer: "Yes. All prices are in rupiah and include 11% VAT. Delivery and assembly are shown separately at checkout before you pay.",
			},
		],
	},
	{
		id: "craft",
		title: "Materials and care",
		items: [
			{
				question: "Where does your teak come from?",
				answer:
					"From managed plantation forests in Central and East Java, harvested at 25 years or older. We kiln dry it to 10 to 12% moisture before it reaches our workshop in Desa Tahunan, Jepara.",
			},
			{
				question: "Can teak furniture go outside?",
				answer:
					"Solid teak pieces such as the Bale daybed can live on a covered terrace. Left untreated, teak weathers to a soft silver; oil it once a year to keep the honey colour. Upholstered pieces are for indoor use only.",
			},
			{
				question: "Can I visit the showroom?",
				answer: `Yes. Our showroom is at ${SITE.address.streetAddress}, ${SITE.address.addressLocality}, open daily from 10:00 to 20:00 WIB. Every 3D piece on the site is on the floor to sit on.`,
			},
		],
	},
];
