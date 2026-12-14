/**
 * Shipping from Gudang Raya in Sragen: destination zones, couriers, weight-based
 * rates and delivery estimates. Shared by the product page, bag, checkout, help
 * page and llms.txt so every price and estimate agrees.
 */

/** 0 Solo Raya, 1 Central Java and Yogyakarta, 2 the rest of Java, 3 Bali and Sumatra, 4 Kalimantan and Sulawesi. */
export type Zone = 0 | 1 | 2 | 3 | 4;

export const ZONE_LABEL: Record<Zone, string> = {
	0: "Solo Raya",
	1: "Central Java and Yogyakarta",
	2: "Jakarta, West and East Java",
	3: "Bali and Sumatra",
	4: "Kalimantan and Sulawesi",
};

export const CITIES: { name: string; zone: Zone }[] = [
	{ name: "Sragen", zone: 0 },
	{ name: "Surakarta (Solo)", zone: 0 },
	{ name: "Karanganyar", zone: 0 },
	{ name: "Sukoharjo", zone: 0 },
	{ name: "Klaten", zone: 0 },
	{ name: "Boyolali", zone: 0 },
	{ name: "Semarang", zone: 1 },
	{ name: "Yogyakarta", zone: 1 },
	{ name: "Magelang", zone: 1 },
	{ name: "Pekalongan", zone: 1 },
	{ name: "Purwokerto", zone: 1 },
	{ name: "Jakarta", zone: 2 },
	{ name: "Bogor", zone: 2 },
	{ name: "Depok", zone: 2 },
	{ name: "Tangerang", zone: 2 },
	{ name: "Bekasi", zone: 2 },
	{ name: "Bandung", zone: 2 },
	{ name: "Tasikmalaya", zone: 2 },
	{ name: "Surabaya", zone: 2 },
	{ name: "Malang", zone: 2 },
	{ name: "Madiun", zone: 2 },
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
];

export type CourierId = "jne-reg" | "jne-yes" | "jnt" | "sicepat" | "anteraja" | "gosend";

export interface Courier {
	id: CourierId;
	name: string;
	/** Rate per kilogram for each zone; null where the service does not run. */
	perKg: [number, number, number, number, number] | null;
	/** Flat price for same-day services. */
	flat?: number;
	days: [number, number][];
	cod: boolean;
	note: string;
	jakartaOnly?: boolean;
}

export const COURIERS: Courier[] = [
	{
		id: "jne-reg",
		name: "JNE REG",
		perKg: [8000, 11000, 15000, 32000, 48000],
		days: [[1, 2], [2, 3], [2, 4], [3, 5], [4, 7]],
		cod: false,
		note: "Regular service to every city, Rp 8.000 to Rp 48.000 per kg",
	},
	{
		id: "jne-yes",
		name: "JNE YES",
		perKg: [14000, 19000, 26000, 52000, 78000],
		days: [[1, 1], [1, 1], [1, 1], [1, 2], [2, 2]],
		cod: false,
		note: "Next day to Java, Rp 14.000 to Rp 78.000 per kg",
	},
	{
		id: "jnt",
		name: "J&T Express",
		perKg: [8000, 10500, 14500, 31000, 46000],
		days: [[1, 2], [2, 3], [2, 4], [3, 5], [4, 7]],
		cod: true,
		note: "Regular service with COD on Java, Rp 8.000 to Rp 46.000 per kg",
	},
	{
		id: "sicepat",
		name: "SiCepat REG",
		perKg: [7500, 10000, 14000, 30000, 45000],
		days: [[1, 2], [2, 3], [2, 3], [3, 5], [4, 6]],
		cod: true,
		note: "Regular service with COD on Java, Rp 7.500 to Rp 45.000 per kg",
	},
	{
		id: "anteraja",
		name: "AnterAja Reguler",
		perKg: [7500, 10000, 14000, 30500, 46000],
		days: [[1, 2], [2, 3], [2, 4], [3, 5], [4, 7]],
		cod: true,
		note: "Regular service with COD on Java, Rp 7.500 to Rp 46.000 per kg",
	},
	{
		id: "gosend",
		name: "GoSend Same Day",
		perKg: null,
		flat: 32000,
		days: [[0, 0]],
		cod: false,
		jakartaOnly: true,
		note: "Jakarta only, from the Raya pick-up point in Cakung: Rp 32.000 per parcel up to 5 kg for orders paid before 12.00 WIB",
	},
];

export function zoneFor(city: string): Zone | null {
	return CITIES.find((entry) => entry.name === city)?.zone ?? null;
}

/** Billable weight: items plus 10% packaging, rounded up to whole kilograms, minimum 1 kg. */
export function billableKg(grams: number): number {
	return Math.max(1, Math.ceil((grams * 1.1) / 1000));
}

export function couriersFor(city: string): Courier[] {
	const zone = zoneFor(city);
	if (zone === null) return [];
	return COURIERS.filter((courier) => (courier.jakartaOnly ? city === "Jakarta" : courier.perKg !== null));
}

export function shippingPrice(courier: Courier, city: string, grams: number): number {
	const zone = zoneFor(city);
	if (zone === null) return 0;
	const kg = billableKg(grams);
	if (courier.flat !== undefined) return courier.flat * Math.ceil(kg / 5);
	return (courier.perKg?.[zone] ?? 0) * kg;
}

export function courierDays(courier: Courier, city: string): [number, number] {
	const zone = zoneFor(city) ?? 2;
	return courier.days[Math.min(zone, courier.days.length - 1)];
}

/** Adds delivery days, skipping Sundays when couriers do not deliver. */
export function addDeliveryDays(from: Date, days: number): Date {
	const date = new Date(from);
	let left = days;
	while (left > 0) {
		date.setDate(date.getDate() + 1);
		if (date.getDay() !== 0) left -= 1;
	}
	return date;
}

const DAY = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short" });

export function formatDay(date: Date): string {
	return DAY.format(date);
}

/**
 * When Gudang Raya starts on an order: right away Monday to Saturday between 08.00 and the
 * 15.00 cut-off, otherwise at 08.00 on the next working day.
 */
export function dispatchStart(paid: Date): Date {
	const date = new Date(paid);
	const hour = date.getHours();
	if (date.getDay() !== 0 && hour >= 8 && hour < 15) return date;
	if (hour >= 15 || date.getDay() === 0) date.setDate(date.getDate() + 1);
	if (date.getDay() === 0) date.setDate(date.getDate() + 1);
	date.setHours(8, 0, 0, 0);
	return date;
}

/** Same-day couriers take orders paid Monday to Saturday before 12.00 WIB; later ones go out the next working morning. */
export function sameDayStart(paid: Date): Date {
	if (paid.getDay() !== 0 && paid.getHours() < 12) return dispatchStart(paid);
	return dispatchStart(new Date(new Date(paid).setHours(15, 0, 0, 0)));
}

/** The arrival window as text from the dispatch day, for example "Wed 16 Dec to Thu 17 Dec". */
export function arrivalWindow(days: [number, number], now = new Date()): string {
	if (days[1] === 0) {
		const start = sameDayStart(now);
		return start.toDateString() === now.toDateString() ? "Today" : formatDay(start);
	}
	const from = dispatchStart(now);
	const first = formatDay(addDeliveryDays(from, days[0]));
	const last = formatDay(addDeliveryDays(from, days[1]));
	return first === last ? first : `${first} to ${last}`;
}
