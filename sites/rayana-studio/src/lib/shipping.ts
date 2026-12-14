/**
 * Shipping from the Bekasi workshop: destination zones, couriers, rates and
 * arrival estimates. The product page, bag, checkout, help page and llms.txt
 * all price delivery here, so a rate is the same everywhere.
 */

export type Zone = 0 | 1 | 2 | 3 | 4 | 5;

export const ZONE_LABEL: Record<Zone, string> = {
	0: "Jakarta and Bekasi",
	1: "Rest of Jabodetabek and Bandung",
	2: "Rest of Java",
	3: "Bali and Sumatra",
	4: "Kalimantan and Sulawesi",
	5: "Nusa Tenggara, Maluku and Papua",
};

export const CITIES: { name: string; zone: Zone }[] = [
	{ name: "Bekasi", zone: 0 },
	{ name: "Jakarta", zone: 0 },
	{ name: "Bogor", zone: 1 },
	{ name: "Depok", zone: 1 },
	{ name: "Tangerang", zone: 1 },
	{ name: "Tangerang Selatan", zone: 1 },
	{ name: "Karawang", zone: 1 },
	{ name: "Bandung", zone: 1 },
	{ name: "Cirebon", zone: 2 },
	{ name: "Semarang", zone: 2 },
	{ name: "Yogyakarta", zone: 2 },
	{ name: "Surakarta (Solo)", zone: 2 },
	{ name: "Surabaya", zone: 2 },
	{ name: "Malang", zone: 2 },
	{ name: "Denpasar", zone: 3 },
	{ name: "Medan", zone: 3 },
	{ name: "Palembang", zone: 3 },
	{ name: "Padang", zone: 3 },
	{ name: "Pekanbaru", zone: 3 },
	{ name: "Bandar Lampung", zone: 3 },
	{ name: "Balikpapan", zone: 4 },
	{ name: "Banjarmasin", zone: 4 },
	{ name: "Pontianak", zone: 4 },
	{ name: "Makassar", zone: 4 },
	{ name: "Manado", zone: 4 },
	{ name: "Kupang", zone: 5 },
	{ name: "Ambon", zone: 5 },
	{ name: "Jayapura", zone: 5 },
];

export type CourierId = "jne-reg" | "jne-yes" | "jnt" | "sicepat" | "anteraja" | "gosend" | "grab";

export interface Rate {
	price: number;
	/** Delivery days after dispatch [min, max]; 0 means the same day. */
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
	rates: Partial<Record<Zone, Rate>>;
}

export const COURIERS: Courier[] = [
	{
		id: "jne-reg",
		name: "JNE REG",
		note: "Regular, tracked",
		standard: true,
		cod: false,
		rates: { 0: { price: 10_000, days: [1, 2] }, 1: { price: 14_000, days: [2, 3] }, 2: { price: 21_000, days: [2, 4] }, 3: { price: 34_000, days: [3, 5] }, 4: { price: 46_000, days: [4, 6] }, 5: { price: 72_000, days: [5, 8] } },
	},
	{
		id: "jnt",
		name: "J&T Express EZ",
		note: "Regular, tracked, COD available",
		standard: true,
		cod: true,
		rates: { 0: { price: 10_000, days: [1, 2] }, 1: { price: 13_000, days: [2, 3] }, 2: { price: 20_000, days: [2, 4] }, 3: { price: 33_000, days: [3, 5] }, 4: { price: 45_000, days: [4, 6] }, 5: { price: 70_000, days: [5, 8] } },
	},
	{
		id: "sicepat",
		name: "SiCepat REG",
		note: "Regular, tracked, COD available",
		standard: true,
		cod: true,
		rates: { 0: { price: 9_000, days: [1, 2] }, 1: { price: 13_000, days: [2, 3] }, 2: { price: 19_000, days: [2, 4] }, 3: { price: 32_000, days: [3, 5] }, 4: { price: 44_000, days: [4, 7] } },
	},
	{
		id: "anteraja",
		name: "AnterAja Reguler",
		note: "Regular, tracked",
		standard: true,
		cod: false,
		rates: { 0: { price: 9_000, days: [1, 2] }, 1: { price: 12_000, days: [2, 3] }, 2: { price: 19_000, days: [3, 4] }, 3: { price: 31_000, days: [3, 6] }, 4: { price: 43_000, days: [4, 7] } },
	},
	{
		id: "jne-yes",
		name: "JNE YES",
		note: "Next-day express",
		standard: false,
		cod: false,
		rates: { 0: { price: 19_000, days: [1, 1] }, 1: { price: 26_000, days: [1, 1] }, 2: { price: 38_000, days: [1, 1] }, 3: { price: 62_000, days: [1, 2] }, 4: { price: 84_000, days: [2, 2] } },
	},
	{
		id: "gosend",
		name: "GoSend Same Day",
		note: "Jakarta and Bekasi, order before 14.00 WIB",
		standard: false,
		cod: false,
		rates: { 0: { price: 28_000, days: [0, 0] } },
	},
	{
		id: "grab",
		name: "GrabExpress Same Day",
		note: "Jakarta and Bekasi, order before 14.00 WIB",
		standard: false,
		cod: false,
		rates: { 0: { price: 27_000, days: [0, 0] } },
	},
];

export const zoneFor = (city: string): Zone | null => CITIES.find((entry) => entry.name === city)?.zone ?? null;

/** Couriers that deliver to a city, with their rate there. */
export function couriersFor(city: string): { courier: Courier; rate: Rate }[] {
	const zone = zoneFor(city);
	if (zone === null) return [];
	return COURIERS.flatMap((courier) => {
		const rate = courier.rates[zone];
		return rate ? [{ courier, rate }] : [];
	});
}

/** The charged price: standard couriers are free at or above the threshold. */
export function shippingPrice(courier: Courier, rate: Rate, merchandise: number, threshold: number): number {
	return courier.standard && merchandise >= threshold ? 0 : rate.price;
}

/** Adds delivery days, skipping Sundays when couriers do not deliver. */
function addDeliveryDays(from: Date, days: number): Date {
	const date = new Date(from);
	let added = 0;
	while (added < days) {
		date.setDate(date.getDate() + 1);
		if (date.getDay() !== 0) added += 1;
	}
	return date;
}

const DAY = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "Asia/Jakarta" });
export const formatDay = (date: Date) => DAY.format(date);

/** The day the parcel leaves the workshop: today before 14.00 WIB from Monday to Saturday, otherwise the next working day. */
export function dispatchDate(now = new Date()): Date {
	const dispatch = new Date(now);
	if (dispatch.getHours() >= 14 || dispatch.getDay() === 0) dispatch.setDate(dispatch.getDate() + (dispatch.getDay() === 6 ? 2 : 1));
	return dispatch;
}

/** The arrival window as dates, for example [Wed 16 Dec, Thu 17 Dec]. */
export function arrivalDates(days: [number, number], now = new Date()): [Date, Date] {
	const dispatch = dispatchDate(now);
	return [addDeliveryDays(dispatch, days[0]), addDeliveryDays(dispatch, days[1])];
}

/** The arrival window as text, for example "Wed 16 Dec to Thu 17 Dec". */
export function arrivalWindow(days: [number, number], now = new Date()): string {
	const [first, last] = arrivalDates(days, now);
	if (days[1] === 0) return first.toDateString() === now.toDateString() ? `Today, ${formatDay(now)}` : formatDay(first);
	return days[0] === days[1] ? formatDay(first) : `${formatDay(first)} to ${formatDay(last)}`;
}
