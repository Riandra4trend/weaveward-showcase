/**
 * The one shipping module: destination zones, couriers, prices and delivery
 * estimates shared by the product page, bag, checkout, help page and llms.txt.
 * Parcels leave the Tasikmalaya workshop; same-day services run from the
 * Jakarta stock room in Cipinang.
 */

export type Zone = 0 | 1 | 2 | 3 | 4 | 5;

export const ZONE_LABEL: Record<Zone, string> = {
	0: "Priangan Timur (Tasikmalaya, Ciamis, Garut, Banjar)",
	1: "Bandung and Cirebon",
	2: "Jakarta and Bodetabek",
	3: "Central and East Java, Yogyakarta",
	4: "Sumatra, Bali and Nusa Tenggara",
	5: "Kalimantan, Sulawesi, Maluku and Papua",
};

export const CITIES: { name: string; zone: Zone }[] = [
	{ name: "Tasikmalaya", zone: 0 },
	{ name: "Ciamis", zone: 0 },
	{ name: "Garut", zone: 0 },
	{ name: "Banjar", zone: 0 },
	{ name: "Bandung", zone: 1 },
	{ name: "Cimahi", zone: 1 },
	{ name: "Sumedang", zone: 1 },
	{ name: "Cirebon", zone: 1 },
	{ name: "Jakarta", zone: 2 },
	{ name: "Bogor", zone: 2 },
	{ name: "Depok", zone: 2 },
	{ name: "Tangerang", zone: 2 },
	{ name: "Tangerang Selatan", zone: 2 },
	{ name: "Bekasi", zone: 2 },
	{ name: "Semarang", zone: 3 },
	{ name: "Yogyakarta", zone: 3 },
	{ name: "Surakarta (Solo)", zone: 3 },
	{ name: "Purwokerto", zone: 3 },
	{ name: "Surabaya", zone: 3 },
	{ name: "Malang", zone: 3 },
	{ name: "Medan", zone: 4 },
	{ name: "Palembang", zone: 4 },
	{ name: "Pekanbaru", zone: 4 },
	{ name: "Padang", zone: 4 },
	{ name: "Bandar Lampung", zone: 4 },
	{ name: "Denpasar", zone: 4 },
	{ name: "Mataram", zone: 4 },
	{ name: "Balikpapan", zone: 5 },
	{ name: "Samarinda", zone: 5 },
	{ name: "Pontianak", zone: 5 },
	{ name: "Banjarmasin", zone: 5 },
	{ name: "Makassar", zone: 5 },
	{ name: "Manado", zone: 5 },
	{ name: "Jayapura", zone: 5 },
];

export type CourierId = "jne-reg" | "jne-yes" | "jnt" | "sicepat" | "anteraja" | "gosend" | "grab";

export interface Rate {
	price: number;
	days: [number, number];
}

export interface Courier {
	id: CourierId;
	name: string;
	note: string;
	/** Standard couriers ship free above the threshold; express and same-day services are always charged. */
	standard: boolean;
	/** Couriers that collect cash on delivery. */
	cod: boolean;
	rates: Record<Zone, Rate | null>;
}

const SAME_DAY_JAKARTA: Record<Zone, Rate | null> = { 0: null, 1: null, 2: { price: 32_000, days: [0, 0] }, 3: null, 4: null, 5: null };

export const COURIERS: Courier[] = [
	{
		id: "jne-reg",
		name: "JNE REG",
		note: "Regular, tracked",
		standard: true,
		cod: true,
		rates: {
			0: { price: 8_000, days: [1, 1] },
			1: { price: 11_000, days: [1, 2] },
			2: { price: 14_000, days: [2, 3] },
			3: { price: 18_000, days: [2, 4] },
			4: { price: 34_000, days: [3, 5] },
			5: { price: 49_000, days: [4, 7] },
		},
	},
	{
		id: "jnt",
		name: "J&T Express EZ",
		note: "Regular, tracked, delivers on Sunday",
		standard: true,
		cod: true,
		rates: {
			0: { price: 8_000, days: [1, 1] },
			1: { price: 10_000, days: [1, 2] },
			2: { price: 13_000, days: [2, 3] },
			3: { price: 17_000, days: [2, 4] },
			4: { price: 32_000, days: [3, 5] },
			5: { price: 47_000, days: [4, 7] },
		},
	},
	{
		id: "sicepat",
		name: "SiCepat REG",
		note: "Regular, tracked",
		standard: true,
		cod: true,
		rates: {
			0: { price: 7_000, days: [1, 2] },
			1: { price: 10_000, days: [1, 2] },
			2: { price: 12_000, days: [2, 3] },
			3: { price: 16_000, days: [2, 4] },
			4: { price: 30_000, days: [3, 6] },
			5: { price: 45_000, days: [4, 7] },
		},
	},
	{
		id: "anteraja",
		name: "AnterAja Regular",
		note: "Regular, tracked",
		standard: true,
		cod: false,
		rates: {
			0: { price: 7_000, days: [1, 2] },
			1: { price: 10_000, days: [2, 3] },
			2: { price: 12_000, days: [2, 3] },
			3: { price: 16_000, days: [3, 4] },
			4: { price: 29_000, days: [3, 6] },
			5: { price: 44_000, days: [5, 8] },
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
			2: { price: 26_000, days: [1, 1] },
			3: { price: 34_000, days: [1, 1] },
			4: { price: 58_000, days: [1, 2] },
			5: { price: 79_000, days: [2, 3] },
		},
	},
	{ id: "gosend", name: "GoSend Same Day", note: "Jakarta only, from our Cipinang stock room, pay before 14.00 WIB", standard: false, cod: false, rates: SAME_DAY_JAKARTA },
	{ id: "grab", name: "GrabExpress Same Day", note: "Jakarta only, from our Cipinang stock room, pay before 14.00 WIB", standard: false, cod: false, rates: SAME_DAY_JAKARTA },
];

export function zoneFor(city: string): Zone | null {
	return CITIES.find((entry) => entry.name === city)?.zone ?? null;
}

export interface CourierOption {
	courier: Courier;
	rate: Rate;
	price: number;
}

/** Every courier that serves a city, with the price after the free-shipping rule. */
export function couriersFor(city: string, merchandise: number, threshold: number): CourierOption[] {
	const zone = zoneFor(city);
	if (zone === null) return [];
	return COURIERS.flatMap((courier) => {
		const rate = courier.rates[zone];
		if (!rate) return [];
		const price = courier.standard && merchandise >= threshold ? 0 : rate.price;
		return [{ courier, rate, price }];
	});
}

/** Adds delivery days, skipping Sundays when most couriers do not deliver. */
export function addDeliveryDays(from: Date, days: number): Date {
	const date = new Date(from);
	let added = 0;
	while (added < days) {
		date.setDate(date.getDate() + 1);
		if (date.getDay() !== 0) added += 1;
	}
	return date;
}

const DAY = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "Asia/Jakarta" });

export function formatDay(date: Date): string {
	return DAY.format(date);
}

/** The arrival window as text, for example "Wed 16 Dec to Thu 17 Dec". Orders after 15.00 WIB or on Sunday leave the next working day. */
export function arrivalWindow(days: [number, number], now = new Date()): string {
	const dispatch = new Date(now);
	if (dispatch.getHours() >= 15 || dispatch.getDay() === 0) dispatch.setDate(dispatch.getDate() + (dispatch.getDay() === 6 ? 2 : 1));
	if (days[1] === 0) return now.getHours() < 14 && now.getDay() !== 0 ? `Today, ${formatDay(now)}` : formatDay(addDeliveryDays(now, 1));
	const first = addDeliveryDays(dispatch, days[0]);
	const last = addDeliveryDays(dispatch, days[1]);
	return days[0] === days[1] ? formatDay(first) : `${formatDay(first)} to ${formatDay(last)}`;
}
