import { POLICY } from "../data/site";

/** Cities offered at checkout and whether our own white-glove crews serve them. */
export const CITIES: { name: string; crew: boolean }[] = [
	{ name: "Jakarta", crew: true },
	{ name: "Bogor", crew: true },
	{ name: "Depok", crew: true },
	{ name: "Tangerang", crew: true },
	{ name: "Bekasi", crew: true },
	{ name: "Bandung", crew: true },
	{ name: "Semarang", crew: true },
	{ name: "Yogyakarta", crew: true },
	{ name: "Surabaya", crew: true },
	{ name: "Denpasar", crew: true },
	{ name: "Malang", crew: false },
	{ name: "Solo", crew: false },
	{ name: "Medan", crew: false },
	{ name: "Palembang", crew: false },
	{ name: "Makassar", crew: false },
	{ name: "Balikpapan", crew: false },
];

export interface DeliveryOption {
	id: string;
	label: string;
	detail: string;
	fee: number;
}

/** Delivery choices for a bag: white-glove when any piece needs our crew, courier otherwise. */
export function deliveryOptions(subtotal: number, needsCrew: boolean, city: string): DeliveryOption[] {
	const crewCity = CITIES.find((entry) => entry.name === city)?.crew ?? true;
	if (needsCrew) {
		const base = crewCity ? POLICY.whiteGloveFee : POLICY.whiteGloveFeeOutside;
		const free = subtotal >= POLICY.freeWhiteGloveFrom;
		return [
			{
				id: "white-glove",
				label: "White-glove delivery",
				detail: crewCity ? "Two-person crew carries it to the room you choose and takes the packaging away" : "Freight to your city, then a local two-person crew; add 7 to 14 days",
				fee: free ? 0 : base,
			},
			{
				id: "white-glove-weekend",
				label: "White-glove, weekend slot",
				detail: "Saturday or Sunday delivery with a two-hour window",
				fee: (free ? 0 : base) + 150000,
			},
		];
	}
	const free = subtotal >= POLICY.freeCourierFrom;
	return [
		{ id: "courier", label: "Regular courier", detail: `${POLICY.couriers.join(", ")}, 2 to 4 working days`, fee: free ? 0 : POLICY.courierFee },
		{ id: "courier-express", label: "Next-day courier", detail: "Order by 14:00 WIB; Java and Bali only", fee: (free ? 0 : POLICY.courierFee) + 30000 },
	];
}
