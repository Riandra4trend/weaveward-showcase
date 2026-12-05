/**
 * Questions and answers for /support/ and /trade-in/, written from the same
 * policy numbers the rest of the site uses so llms-full.txt can reuse them.
 */
import { formatRupiah } from "@showcase/seo";
import { CITIES, COURIERS, PAYMENT_METHODS, POLICY, SERVICE_CENTRES } from "./site";
import { TRADEIN_RULES } from "./tradein";

export interface FaqItem {
	question: string;
	answer: string;
}

export interface FaqGroup {
	/** Anchor-safe id, used for the accordion panels. */
	id: string;
	topic: string;
	items: FaqItem[];
}

const courierLine = COURIERS.map((courier) => {
	const span = courier.days[1] === 0 ? "within 3 hours, Jakarta only" : `${courier.days[0]} to ${courier.days[1]} working days`;
	return `${courier.name} ${formatRupiah(courier.fee)} (${span})`;
}).join(", ");
const freeCouriers = COURIERS.filter((courier) => courier.freeEligible).map((courier) => courier.name);
const gosend = COURIERS.find((courier) => courier.id === "gosend-instant")!;
const maxZone = Math.max(...CITIES.map((city) => city.zone));
const gradingCities = Array.from(new Set(SERVICE_CENTRES.filter((centre) => (centre.services as readonly string[]).includes("Trade-in grading")).map((centre) => centre.city)));
const instalmentMonths = POLICY.instalmentMonths.join(", ").replace(/, (\d+)$/, " or $1");
const exampleItem = 1_899_000;

export const TRADEIN_FAQ: FaqItem[] = [
	{
		question: "How long is my trade-in estimate valid?",
		answer: `${TRADEIN_RULES.validDays} days from the day you save it. Bring the device and your TI reference to a service centre that offers trade-in grading (${gradingCities.join(", ")}) before the date shown on the estimate. After that, run the estimator again: prices follow the second-hand market and can change.`,
	},
	{
		question: "What if my device does not power on?",
		answer: `We cannot grade a device that does not switch on, so it can only go to recycling. We pay up to ${formatRupiah(TRADEIN_RULES.recycleMax)} for usable parts depending on the device, or recycle it free of charge, and the ${formatRupiah(TRADEIN_RULES.nyalaBonus)} Nyala bonus does not apply.`,
	},
	{
		question: "How is my device graded in store?",
		answer: "A technician checks it in about 15 minutes while you wait: that it powers on, the screen and touch, buttons, ports, cameras, speakers, battery health and marks on the body. If the grade matches what you chose online, the offer lands inside your estimate range; if it does not, we show you exactly which check changed it and you can say no.",
	},
	{
		question: `How do I get the ${formatRupiah(TRADEIN_RULES.nyalaBonus)} bonus?`,
		answer: `Put the credit towards any Nyala-brand product, such as Pulse Buds Pro or Orbit Watch 2, and we add ${formatRupiah(TRADEIN_RULES.nyalaBonus)} on top of the graded value at the counter. Ombak Acoustics and Kilat Labs products still accept the credit, without the bonus.`,
	},
	{
		question: "What should I do before I trade in a device?",
		answer: "Back up your data, sign out of your accounts, turn off find-my-device or activation lock, and take out SIM and memory cards. We factory reset the device in front of you before it leaves your hands.",
	},
	{
		question: "Can I take cash instead of store credit?",
		answer: "No. Trade-in value is paid as Nyala store credit only. Use it the same day in store, or take a single-use voucher code for the online shop that stays valid for 30 days.",
	},
];

export const SUPPORT_FAQ: FaqGroup[] = [
	{
		id: "delivery",
		topic: "Delivery",
		items: [
			{
				question: "How much does delivery cost?",
				answer: `${courierLine}. ${freeCouriers.join(" and ")} are free on orders from ${formatRupiah(POLICY.freeShippingFrom)}.`,
			},
			{
				question: "Can I get same-day delivery in Jakarta?",
				answer: `Yes. Choose ${gosend.name} at checkout and order before ${POLICY.sameDayCutoff}: a rider brings it within 3 hours for ${formatRupiah(gosend.fee)}. It is available for Jakarta addresses only; orders after ${POLICY.sameDayCutoff} go out the next morning.`,
			},
			{
				question: "When does my order leave the warehouse?",
				answer: `Orders paid before ${POLICY.dispatchCutoff} on a working day leave our Cikarang warehouse the same day; later orders leave the next working day. Jabodetabek follows the courier window, other cities add 1 to ${maxZone} working days depending on distance.`,
			},
			{
				question: "How do I track my order?",
				answer: "Open the order tracking page and enter your order number, which starts with NY, and the email you used at checkout. You also get the courier tracking number by email as soon as the parcel is handed over.",
			},
		],
	},
	{
		id: "returns",
		topic: "Returns and refunds",
		items: [
			{
				question: "What is your return policy?",
				answer: `You can return any item within ${POLICY.returnDays} days of delivery if it is unopened, faulty or not what you ordered. Start the return from your order and we collect it from your door in Java and Bali; elsewhere you drop it at the nearest JNE counter with the label we email you.`,
			},
			{
				question: "How long do refunds take?",
				answer: "We refund to the original payment method within 3 to 7 working days after the return reaches us and passes inspection. Card instalment plans are cancelled and any instalments already paid come back to the card; PayLater refunds go back to your PayLater balance.",
			},
			{
				question: "Do I pay for return shipping?",
				answer: `Returns are free when an item is faulty, damaged in transit or not what you ordered. For a change of mind on an unopened item we deduct ${formatRupiah(COURIERS[0].fee)}, the cost of the ${COURIERS[0].name} pickup, from the refund.`,
			},
		],
	},
	{
		id: "warranty",
		topic: "Warranty and repairs",
		items: [
			{
				question: "How long is the warranty?",
				answer: `${POLICY.warrantyHouseMonths} months on Nyala products and ${POLICY.warrantyPartnerMonths} months on Ombak Acoustics and Kilat Labs products, counted from the delivery date. It covers faults in materials and workmanship, including a battery that drops below 80% capacity. It does not cover drops, cracked glass or liquid damage beyond the stated water rating.`,
			},
			{
				question: "Do I need to register my product?",
				answer: "Not if you bought it from Nyala online: your order already holds the warranty. Register it if you bought it in a store or from another retailer, so your service centre can find the product and its end date without a paper receipt.",
			},
			{
				question: "How do I make a warranty claim?",
				answer: `Bring the product to any of our ${SERVICE_CENTRES.length} service centres, or contact us and we send a free JNE pickup. Diagnosis takes up to 3 working days, and we repair or replace it within 14 days of receiving it; if we cannot, you get a full refund.`,
			},
		],
	},
	{
		id: "payments",
		topic: "Payments and instalments",
		items: [
			{
				question: "Which payment methods do you accept?",
				answer: `${PAYMENT_METHODS.map((method) => `${method.name}: ${method.note}`).join(". ")}. We never ask for a card PIN or one-time code by chat or phone.`,
			},
			{
				question: "How do 0% instalments work?",
				answer: `Pay over ${instalmentMonths} months at 0% interest with the ${POLICY.cardProgramme} on any order from ${formatRupiah(POLICY.instalmentMin)}. For example, ${formatRupiah(exampleItem)} over 12 months is ${formatRupiah(Math.ceil(exampleItem / 12))} a month, with no admin fee from us.`,
			},
			{
				question: "What is PayLater?",
				answer: "PayLater is a payment option at checkout that splits your order into a single payment after 30 days or into monthly payments. Approval, limits and any fees are set by the PayLater provider and shown to you before you confirm.",
			},
		],
	},
	{
		id: "trade-in",
		topic: "Trade-in",
		items: [TRADEIN_FAQ[0]!, TRADEIN_FAQ[1]!],
	},
];

/** Every support question in one list, for the FAQPage node and llms-full.txt. */
export const SUPPORT_FAQ_ALL: FaqItem[] = SUPPORT_FAQ.flatMap((group) => group.items);
