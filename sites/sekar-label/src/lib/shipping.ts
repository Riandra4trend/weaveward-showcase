/**
 * Shipping zones, couriers and delivery estimates shared by the product page,
 * the bag, checkout, tracking, the help page and llms.txt. Parcels leave the
 * Bandung studio; same-day orders in Jakarta leave our Kemang stock room.
 */

export type Zone = 0 | 1 | 2 | 3 | 4;

export const ZONE_LABEL: Record<Zone, string> = {
	0: "Bandung Raya",
	1: "Jakarta and West Java",
	2: "Central Java, Yogyakarta and East Java",
	3: "Bali and Sumatra",
	4: "Kalimantan and Sulawesi",
};

export const CITIES: { name: string; zone: Zone }[] = [
	{ name: "Bandung", zone: 0 },
	{ name: "Cimahi", zone: 0 },
	{ name: "Jakarta", zone: 1 },
	{ name: "Bogor", zone: 1 },
	{ name: "Depok", zone: 1 },
	{ name: "Tangerang", zone: 1 },
	{ name: "Tangerang Selatan", zone: 1 },
	{ name: "Bekasi", zone: 1 },
	{ name: "Karawang", zone: 1 },
	{ name: "Garut", zone: 1 },
	{ name: "Sumedang", zone: 1 },
	{ name: "Tasikmalaya", zone: 1 },
	{ name: "Cirebon", zone: 1 },
	{ name: "Yogyakarta", zone: 2 },
	{ name: "Semarang", zone: 2 },
	{ name: "Surakarta (Solo)", zone: 2 },
	{ name: "Surabaya", zone: 2 },
	{ name: "Malang", zone: 2 },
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

export type CourierId = "jne-reg" | "jne-yes" | "jnt" | "sicepat" | "anteraja" | "gosend" | "grab";

export interface Rate {
	price: number;
	/** Delivery days [min, max]; [0, 0] is same day. */
	days: [number, number];
}

export interface Courier {
	id: CourierId;
	name: string;
	note: string;
	/** Standard couriers ship free above the threshold; express and same-day services are always charged. */
	standard: boolean;
	/** Cash on delivery is offered with this courier. */
	cod: boolean;
	rates: Record<Zone, Rate | null>;
	/** Same-day services only run in these cities. */
	cities?: string[];
}

export const COURIERS: Courier[] = [
	{
		id: "jne-reg",
		name: "JNE REG",
		note: "Regular service, tracked",
		standard: true,
		cod: false,
		rates: {
			0: { price: 8_000, days: [1, 1] },
			1: { price: 12_000, days: [1, 2] },
			2: { price: 18_000, days: [2, 3] },
			3: { price: 32_000, days: [3, 4] },
			4: { price: 45_000, days: [4, 6] },
		},
	},
	{
		id: "jnt",
		name: "J&T Express EZ",
		note: "Regular service, cash on delivery available",
		standard: true,
		cod: true,
		rates: {
			0: { price: 8_000, days: [1, 1] },
			1: { price: 11_000, days: [1, 2] },
			2: { price: 17_000, days: [2, 3] },
			3: { price: 30_000, days: [3, 5] },
			4: { price: 43_000, days: [4, 6] },
		},
	},
	{
		id: "sicepat",
		name: "SiCepat REG",
		note: "Regular service, cash on delivery available",
		standard: true,
		cod: true,
		rates: {
			0: { price: 7_000, days: [1, 1] },
			1: { price: 11_000, days: [1, 2] },
			2: { price: 16_000, days: [2, 3] },
			3: { price: 29_000, days: [3, 5] },
			4: { price: 42_000, days: [4, 6] },
		},
	},
	{
		id: "anteraja",
		name: "AnterAja Reguler",
		note: "Regular service, tracked",
		standard: true,
		cod: false,
		rates: {
			0: { price: 7_000, days: [1, 2] },
			1: { price: 10_000, days: [2, 3] },
			2: { price: 16_000, days: [2, 4] },
			3: { price: 28_000, days: [3, 5] },
			4: { price: 41_000, days: [5, 7] },
		},
	},
	{
		id: "jne-yes",
		name: "JNE YES",
		note: "Next-day express",
		standard: false,
		cod: false,
		rates: {
			0: { price: 15_000, days: [1, 1] },
			1: { price: 22_000, days: [1, 1] },
			2: { price: 34_000, days: [1, 1] },
			3: { price: 58_000, days: [1, 2] },
			4: { price: 79_000, days: [2, 3] },
		},
	},
	{
		id: "gosend",
		name: "GoSend Same Day",
		note: "Bandung and Jakarta, paid before 13.00 WIB",
		standard: false,
		cod: false,
		cities: ["Bandung", "Cimahi", "Jakarta"],
		rates: { 0: { price: 25_000, days: [0, 0] }, 1: { price: 32_000, days: [0, 0] }, 2: null, 3: null, 4: null },
	},
	{
		id: "grab",
		name: "GrabExpress Same Day",
		note: "Bandung and Jakarta, paid before 13.00 WIB",
		standard: false,
		cod: false,
		cities: ["Bandung", "Cimahi", "Jakarta"],
		rates: { 0: { price: 24_000, days: [0, 0] }, 1: { price: 31_000, days: [0, 0] }, 2: null, 3: null, 4: null },
	},
];

export function zoneFor(city: string): Zone | null {
	return CITIES.find((entry) => entry.name === city)?.zone ?? null;
}

export function couriersFor(city: string): { courier: Courier; rate: Rate }[] {
	const zone = zoneFor(city);
	if (zone === null) return [];
	return COURIERS.flatMap((courier) => {
		const rate = courier.rates[zone];
		if (!rate) return [];
		if (courier.cities && !courier.cities.includes(city)) return [];
		return [{ courier, rate }];
	});
}

export function courierById(id: string): Courier | undefined {
	return COURIERS.find((courier) => courier.id === id);
}

export function shippingPrice(courier: Courier, rate: Rate, subtotal: number, threshold: number): number {
	return courier.standard && subtotal >= threshold ? 0 : rate.price;
}

/** Cheapest standard rate for a city, for the product page estimate. */
export function cheapestRate(city: string): { courier: Courier; rate: Rate } | null {
	const options = couriersFor(city).filter((option) => option.courier.standard);
	return options.sort((a, b) => a.rate.price - b.rate.price)[0] ?? null;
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

/** The day the parcel leaves the studio: same day before 15.00 WIB, Monday to Saturday. */
export function dispatchDate(now = new Date()): Date {
	const dispatch = new Date(now);
	if (dispatch.getHours() >= 15 || dispatch.getDay() === 0) {
		dispatch.setDate(dispatch.getDate() + 1);
		if (dispatch.getDay() === 0) dispatch.setDate(dispatch.getDate() + 1);
	}
	return dispatch;
}

/** The arrival window as text, for example "Wed 16 Dec to Thu 17 Dec". */
export function arrivalWindow(days: [number, number], now = new Date()): string {
	if (days[1] === 0) {
		const sameDay = now.getHours() < 13 && now.getDay() !== 0;
		return sameDay ? `Today, ${formatDay(now)}` : formatDay(dispatchDate(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 9)));
	}
	const dispatch = dispatchDate(now);
	const first = addDeliveryDays(dispatch, days[0]);
	const last = addDeliveryDays(dispatch, days[1]);
	return days[0] === days[1] ? formatDay(first) : `${formatDay(first)} to ${formatDay(last)}`;
}

/** Days range as words, for tables: "Same day", "1 day", "2 to 3 days". */
export function daysLabel(days: [number, number]): string {
	if (days[1] === 0) return "Same day";
	if (days[0] === days[1]) return `${days[0]} ${days[0] === 1 ? "day" : "days"}`;
	return `${days[0]} to ${days[1]} days`;
}
