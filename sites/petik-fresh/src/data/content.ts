/** FAQ, weekly promotions and delivery rules, shared by the pages, JSON-LD and llms.txt. */
import { formatRupiah } from "@showcase/seo";
import { AREAS, WINDOW_CAPACITY } from "../lib/delivery";
import { POLICIES, SITE } from "./site";

export interface FaqGroup {
	key: string;
	title: string;
	items: { question: string; answer: string }[];
}

const areaList = AREAS.map((area) => area.name).join(", ");

export const FAQ: readonly FaqGroup[] = [
	{
		key: "delivery",
		title: "Delivery and slots",
		items: [
			{
				question: "Where does Petik Fresh deliver?",
				answer: `We deliver to ${areaList}. Most districts are covered; Cengkareng, Kalideres, Serpong Utara, Setu, Cimanggis, Tapos, Bekasi Utara and Mustika Jaya are not covered yet. Pick your district in the delivery area picker to check.`,
			},
			{
				question: "How do delivery slots work?",
				answer: `You choose a 2-hour window up to three days ahead. Jakarta Selatan and Jakarta Barat get windows from 07:00 to 21:00; Tangerang Selatan, Depok and Bekasi from 09:00 to 19:00. Each window takes ${WINDOW_CAPACITY} orders, so a full window is greyed out.`,
			},
			{
				question: "How late can I order for today?",
				answer: "Order at least 2 hours before your window starts in Jakarta Selatan and Jakarta Barat, and 3 hours before in Tangerang Selatan, Depok and Bekasi. A 16:00 to 18:00 slot in Kebayoran Baru, for example, can be booked until 14:00.",
			},
			{
				question: "How much is delivery?",
				answer: `Delivery costs ${AREAS.map((area) => `${formatRupiah(area.fee)} to ${area.name}`).join(", ")}. It is free on orders over ${formatRupiah(POLICIES.freeDeliveryFrom)}. The minimum order is ${formatRupiah(POLICIES.minimumOrder)}.`,
			},
		],
	},
	{
		key: "freshness",
		title: "Freshness and weighed items",
		items: [
			{
				question: "What if something arrives damaged or not fresh?",
				answer: POLICIES.freshness,
			},
			{
				question: "Why can the price of produce change after I order?",
				answer: POLICIES.weighed,
			},
			{
				question: "Where does the produce come from?",
				answer: `Most vegetables come from growers in Lembang (West Java) and the Dieng Plateau (Central Java); fruit comes from Malang and Batu (East Java). Every product page names its origin, and fresh produce is cut or picked within 48 hours of your slot.`,
			},
			{
				question: "How are chilled and frozen items kept cold?",
				answer: "Meat, fish and dairy travel in insulated bags with ice packs at 0 to 4 °C, packed last and handed over first. Riders carry a thermometer and log the temperature at handover.",
			},
		],
	},
	{
		key: "orders",
		title: "Orders, substitutions and payment",
		items: [
			{
				question: "What happens if an item is out of stock?",
				answer: POLICIES.substitution,
			},
			{
				question: "Which payment methods can I use?",
				answer: `QRIS, bank virtual accounts (BCA, Mandiri, BNI, BRI), e-wallets (GoPay, OVO, DANA, ShopeePay) and cash on delivery for orders up to ${formatRupiah(POLICIES.codLimit)}.`,
			},
			{
				question: "Do you have a promo code?",
				answer: `Use ${POLICIES.promo.code} at the cart for ${POLICIES.promo.percent} percent off your groceries, up to ${formatRupiah(POLICIES.promo.cap)} per order.`,
			},
			{
				question: "Do you charge for bags?",
				answer: `By default we pack in returnable crates that the rider takes back at the door, at no charge. If you would rather keep the packaging, choose paper bags at the cart for ${formatRupiah(POLICIES.bagFee)} per order.`,
			},
			{
				question: "How do I reorder my usual groceries?",
				answer: "Your past orders are saved on this device under Orders. Press Reorder to put every item back in the cart, or use Buy again on the home page for single items.",
			},
		],
	},
	{
		key: "contact",
		title: "Contact",
		items: [
			{
				question: "How do I reach customer care?",
				answer: `Call ${SITE.telephone}, message us on WhatsApp at ${SITE.whatsapp} or email ${SITE.email}. Customer care answers ${SITE.hours.label.toLowerCase()}.`,
			},
		],
	},
];

export const DELIVERY_RULES = [
	"Slots are 2-hour windows, bookable up to three days ahead",
	"Order 2 hours before your window in Jakarta Selatan and Jakarta Barat, 3 hours before elsewhere",
	`Each window takes ${WINDOW_CAPACITY} orders; full windows cannot be booked`,
	`Minimum order ${formatRupiah(POLICIES.minimumOrder)}; free delivery over ${formatRupiah(POLICIES.freeDeliveryFrom)}`,
	"Riders call when they are 10 minutes away and wait up to 10 minutes at the door",
];
