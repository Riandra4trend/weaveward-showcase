/**
 * Shipping zones, couriers and delivery estimates shared by the product page,
 * the bag, checkout, the help page and llms.txt. Rates are fictional.
 */

export type Zone = 0 | 1 | 2 | 3 | 4;

export const ZONE_LABEL: Record<Zone, string> = {
	0: "Jakarta",
	1: "Greater Jakarta and Bandung",
	2: "Rest of Java",
	3: "Bali and Sumatra",
	4: "Kalimantan, Sulawesi and eastern Indonesia",
};

export const CITIES: { name: string; zone: Zone }[] = [
	{ name: "Jakarta", zone: 0 },
	{ name: "Bogor", zone: 1 },
	{ name: "Depok", zone: 1 },
	{ name: "Tangerang", zone: 1 },
	{ name: "Tangerang Selatan", zone: 1 },
	{ name: "Bekasi", zone: 1 },
	{ name: "Bandung", zone: 1 },
	{ name: "Cirebon", zone: 2 },
	{ name: "Tasikmalaya", zone: 2 },
	{ name: "Semarang", zone: 2 },
	{ name: "Yogyakarta", zone: 2 },
	{ name: "Surakarta (Solo)", zone: 2 },
	{ name: "Surabaya", zone: 2 },
	{ name: "Malang", zone: 2 },
	{ name: "Denpasar", zone: 3 },
	{ name: "Medan", zone: 3 },
	{ name: "Palembang", zone: 3 },
	{ name: "Pekanbaru", zone: 3 },
	{ name: "Padang", zone: 3 },
	{ name: "Bandar Lampung", zone: 3 },
	{ name: "Balikpapan", zone: 4 },
	{ name: "Banjarmasin", zone: 4 },
	{ name: "Pontianak", zone: 4 },
	{ name: "Makassar", zone: 4 },
	{ name: "Manado", zone: 4 },
	{ name: "Jayapura", zone: 4 },
];

export type CourierId = "jne-reg" | "jne-yes" | "jnt" | "sicepat" | "anteraja" | "gosend" | "grab";

type Rate = { price: number; days: [number, number] } | null;

export interface Courier {
	id: CourierId;
	name: string;
	note: string;
	/** Standard couriers ship free above the threshold; express and same-day services are always charged. */
	standard: boolean;
	/** Cash on delivery can be collected by this courier. */
	cod: boolean;
	rates: Record<Zone, Rate>;
}

const r = (price: number, min: number, max: number): Rate => ({ price, days: [min, max] });

export const COURIERS: Courier[] = [
	{ id: "jne-reg", name: "JNE REG", note: "Regular, tracked", standard: true, cod: false, rates: { 0: r(11_000, 1, 2), 1: r(16_000, 2, 3), 2: r(22_000, 2, 4), 3: r(36_000, 3, 5), 4: r(52_000, 4, 7) } },
	{ id: "jnt", name: "J&T Express EZ", note: "Regular, tracked, cash on delivery available", standard: true, cod: true, rates: { 0: r(10_000, 1, 2), 1: r(15_000, 2, 3), 2: r(21_000, 2, 4), 3: r(35_000, 3, 5), 4: r(50_000, 4, 7) } },
	{ id: "sicepat", name: "SiCepat REG", note: "Regular, tracked, cash on delivery available", standard: true, cod: true, rates: { 0: r(10_000, 1, 2), 1: r(15_000, 2, 3), 2: r(20_000, 2, 4), 3: r(34_000, 3, 5), 4: r(49_000, 4, 6) } },
	{ id: "anteraja", name: "AnterAja Regular", note: "Regular, tracked, cash on delivery available", standard: true, cod: true, rates: { 0: r(10_000, 1, 2), 1: r(15_000, 2, 3), 2: r(21_000, 3, 4), 3: r(36_000, 3, 6), 4: r(51_000, 5, 7) } },
	{ id: "jne-yes", name: "JNE YES", note: "Next-day express", standard: false, cod: false, rates: { 0: r(22_000, 1, 1), 1: r(30_000, 1, 1), 2: r(40_000, 1, 1), 3: r(64_000, 1, 2), 4: r(86_000, 2, 3) } },
	{ id: "gosend", name: "GoSend Same Day", note: "Jakarta only, order before 14.00 WIB", standard: false, cod: false, rates: { 0: r(32_000, 0, 0), 1: null, 2: null, 3: null, 4: null } },
	{ id: "grab", name: "GrabExpress Same Day", note: "Jakarta only, order before 14.00 WIB", standard: false, cod: false, rates: { 0: r(30_000, 0, 0), 1: null, 2: null, 3: null, 4: null } },
];

export function zoneFor(city: string): Zone | null {
	return CITIES.find((entry) => entry.name === city)?.zone ?? null;
}

export function couriersFor(city: string) {
	const zone = zoneFor(city);
	if (zone === null) return [];
	return COURIERS.flatMap((courier) => {
		const rate = courier.rates[zone];
		return rate ? [{ courier, rate, zone }] : [];
	});
}

/** Shipping for one courier and destination; standard couriers are free above the threshold or for tiers with free shipping. */
export function shippingPrice(courier: Courier, zone: Zone, merchandise: number, threshold: number, freeShipping = false): number {
	const rate = courier.rates[zone];
	if (!rate) return 0;
	return courier.standard && (freeShipping || merchandise >= threshold) ? 0 : rate.price;
}

/** Adds working days, skipping Sundays when couriers do not deliver. */
export function addDeliveryDays(from: Date, days: number): Date {
	const date = new Date(from);
	let added = 0;
	while (added < days) {
		date.setDate(date.getDate() + 1);
		if (date.getDay() !== 0) added += 1;
	}
	return date;
}

const DAY = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short" });

export function formatDay(date: Date): string {
	return DAY.format(date);
}

/** The arrival window as text, for example "Wed 16 Dec to Thu 17 Dec". */
export function arrivalWindow(days: [number, number], now = new Date()): string {
	const dispatch = new Date(now);
	if (dispatch.getHours() >= 14 || dispatch.getDay() === 0) dispatch.setDate(dispatch.getDate() + (dispatch.getDay() === 6 ? 2 : 1));
	if (days[1] === 0) return dispatch.getDate() === now.getDate() ? `Today, ${formatDay(now)}` : formatDay(dispatch);
	const first = addDeliveryDays(dispatch, days[0]);
	const last = addDeliveryDays(dispatch, days[1]);
	return days[0] === days[1] ? formatDay(first) : `${formatDay(first)} to ${formatDay(last)}`;
}

/** Cheapest and dearest standard rate across zones, for copy such as llms.txt and the help page. */
export function rateRange(ids: CourierId[]): [number, number] {
	const prices = COURIERS.filter((c) => ids.includes(c.id)).flatMap((c) => Object.values(c.rates).flatMap((rate) => (rate ? [rate.price] : [])));
	return [Math.min(...prices), Math.max(...prices)];
}
