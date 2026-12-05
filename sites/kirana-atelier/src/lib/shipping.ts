/**
 * Shipping zones, couriers and delivery estimates shared by the product page,
 * the bag, checkout, the help page and llms.txt.
 */

export type Zone = 0 | 1 | 2 | 3 | 4;

export const CITIES: { name: string; zone: Zone }[] = [
	{ name: "Jakarta", zone: 0 },
	{ name: "Bogor", zone: 1 },
	{ name: "Depok", zone: 1 },
	{ name: "Tangerang", zone: 1 },
	{ name: "Tangerang Selatan", zone: 1 },
	{ name: "Bekasi", zone: 1 },
	{ name: "Bandung", zone: 1 },
	{ name: "Yogyakarta", zone: 2 },
	{ name: "Semarang", zone: 2 },
	{ name: "Surakarta (Solo)", zone: 2 },
	{ name: "Surabaya", zone: 2 },
	{ name: "Malang", zone: 2 },
	{ name: "Cirebon", zone: 2 },
	{ name: "Denpasar", zone: 3 },
	{ name: "Medan", zone: 3 },
	{ name: "Palembang", zone: 3 },
	{ name: "Bandar Lampung", zone: 3 },
	{ name: "Pekanbaru", zone: 3 },
	{ name: "Padang", zone: 3 },
	{ name: "Balikpapan", zone: 4 },
	{ name: "Samarinda", zone: 4 },
	{ name: "Pontianak", zone: 4 },
	{ name: "Banjarmasin", zone: 4 },
	{ name: "Makassar", zone: 4 },
	{ name: "Manado", zone: 4 },
];

export type CourierId = "jne-reg" | "jne-yes" | "sicepat" | "gosend";

export interface Courier {
	id: CourierId;
	name: string;
	note: string;
	/** Standard couriers ship free above the threshold; express services are always charged. */
	standard: boolean;
	/** Per zone: price in rupiah and delivery days [min, max], or null if not offered. */
	rates: Record<Zone, { price: number; days: [number, number] } | null>;
}

export const COURIERS: Courier[] = [
	{
		id: "jne-reg",
		name: "JNE REG",
		note: "Regular service, tracked",
		standard: true,
		rates: {
			0: { price: 12_000, days: [1, 2] },
			1: { price: 18_000, days: [2, 3] },
			2: { price: 24_000, days: [2, 3] },
			3: { price: 38_000, days: [3, 4] },
			4: { price: 52_000, days: [4, 6] },
		},
	},
	{
		id: "sicepat",
		name: "SiCepat REG",
		note: "Regular service, tracked",
		standard: true,
		rates: {
			0: { price: 11_000, days: [1, 2] },
			1: { price: 17_000, days: [2, 3] },
			2: { price: 22_000, days: [2, 4] },
			3: { price: 35_000, days: [3, 5] },
			4: { price: 48_000, days: [4, 6] },
		},
	},
	{
		id: "jne-yes",
		name: "JNE YES",
		note: "Next-day express",
		standard: false,
		rates: {
			0: { price: 22_000, days: [1, 1] },
			1: { price: 32_000, days: [1, 1] },
			2: { price: 42_000, days: [1, 1] },
			3: { price: 68_000, days: [1, 2] },
			4: { price: 89_000, days: [2, 3] },
		},
	},
	{
		id: "gosend",
		name: "GoSend Same Day",
		note: "Jakarta only, order before 14.00 WIB",
		standard: false,
		rates: { 0: { price: 35_000, days: [0, 0] }, 1: null, 2: null, 3: null, 4: null },
	},
];

export function zoneFor(city: string): Zone | null {
	return CITIES.find((entry) => entry.name === city)?.zone ?? null;
}

export function couriersFor(city: string) {
	const zone = zoneFor(city);
	if (zone === null) return [];
	return COURIERS.flatMap((courier) => {
		const rate = courier.rates[zone];
		return rate ? [{ courier, rate }] : [];
	});
}

export function shippingPrice(courier: Courier, zone: Zone, subtotal: number, threshold: number): number {
	const rate = courier.rates[zone];
	if (!rate) return 0;
	return courier.standard && subtotal >= threshold ? 0 : rate.price;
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

/** The arrival window as text, for example "Wed 9 Dec to Thu 10 Dec". */
export function arrivalWindow(days: [number, number], now = new Date()): string {
	const dispatch = new Date(now);
	if (dispatch.getHours() >= 14 || dispatch.getDay() === 0) dispatch.setDate(dispatch.getDate() + (dispatch.getDay() === 6 ? 2 : 1));
	if (days[1] === 0) return dispatch.getDate() === now.getDate() ? `Today, ${formatDay(now)}` : formatDay(dispatch);
	const first = addDeliveryDays(dispatch, days[0]);
	const last = addDeliveryDays(dispatch, days[1]);
	return days[0] === days[1] ? formatDay(first) : `${formatDay(first)} to ${formatDay(last)}`;
}
