/**
 * Destinations, couriers and rates shared by the product page, bag, checkout,
 * help page and llms.txt. Parcels leave Denpasar; same-day Jakarta orders
 * leave the Jakarta Timur stock point. Prices are per kilogram, rounded up.
 */

export type Country = "Indonesia" | "Malaysia" | "Singapore";
/** 0 Denpasar and Badung, 1 Bali, Lombok and East Java, 2 Central and West Java with Jakarta, 3 Sumatra and Kalimantan, 4 eastern Indonesia, 5 Malaysia, 6 Singapore. */
export type Zone = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface City {
	name: string;
	country: Country;
	zone: Zone;
}

export const CITIES: City[] = [
	{ name: "Denpasar", country: "Indonesia", zone: 0 },
	{ name: "Badung", country: "Indonesia", zone: 0 },
	{ name: "Gianyar", country: "Indonesia", zone: 1 },
	{ name: "Tabanan", country: "Indonesia", zone: 1 },
	{ name: "Singaraja", country: "Indonesia", zone: 1 },
	{ name: "Mataram", country: "Indonesia", zone: 1 },
	{ name: "Banyuwangi", country: "Indonesia", zone: 1 },
	{ name: "Surabaya", country: "Indonesia", zone: 1 },
	{ name: "Malang", country: "Indonesia", zone: 1 },
	{ name: "Surakarta (Solo)", country: "Indonesia", zone: 2 },
	{ name: "Yogyakarta", country: "Indonesia", zone: 2 },
	{ name: "Semarang", country: "Indonesia", zone: 2 },
	{ name: "Bandung", country: "Indonesia", zone: 2 },
	{ name: "Jakarta", country: "Indonesia", zone: 2 },
	{ name: "Bogor", country: "Indonesia", zone: 2 },
	{ name: "Depok", country: "Indonesia", zone: 2 },
	{ name: "Tangerang", country: "Indonesia", zone: 2 },
	{ name: "Bekasi", country: "Indonesia", zone: 2 },
	{ name: "Medan", country: "Indonesia", zone: 3 },
	{ name: "Palembang", country: "Indonesia", zone: 3 },
	{ name: "Pekanbaru", country: "Indonesia", zone: 3 },
	{ name: "Padang", country: "Indonesia", zone: 3 },
	{ name: "Balikpapan", country: "Indonesia", zone: 3 },
	{ name: "Pontianak", country: "Indonesia", zone: 3 },
	{ name: "Makassar", country: "Indonesia", zone: 4 },
	{ name: "Manado", country: "Indonesia", zone: 4 },
	{ name: "Kupang", country: "Indonesia", zone: 4 },
	{ name: "Jayapura", country: "Indonesia", zone: 4 },
	{ name: "Kuala Lumpur", country: "Malaysia", zone: 5 },
	{ name: "Johor Bahru", country: "Malaysia", zone: 5 },
	{ name: "Penang", country: "Malaysia", zone: 5 },
	{ name: "Kota Kinabalu", country: "Malaysia", zone: 5 },
	{ name: "Singapore", country: "Singapore", zone: 6 },
];

export const COUNTRIES: Country[] = ["Indonesia", "Malaysia", "Singapore"];

export type CourierId = "jne-reg" | "jne-yes" | "jnt" | "sicepat" | "anteraja" | "gosend" | "grab" | "jnt-intl" | "jne-intl";

interface Rate {
	/** Rupiah per kilogram, rounded up per parcel. */
	perKg: number;
	days: [number, number];
}

export interface Courier {
	id: CourierId;
	name: string;
	note: string;
	/** Standard domestic couriers ship free above the threshold. */
	standard: boolean;
	/** Same-day couriers serve only these cities. */
	cities?: string[];
	rates: Partial<Record<Zone, Rate>>;
}

export const COURIERS: Courier[] = [
	{
		id: "jne-reg",
		name: "JNE REG",
		note: "Regular, tracked",
		standard: true,
		rates: { 0: { perKg: 8_000, days: [1, 1] }, 1: { perKg: 14_000, days: [1, 2] }, 2: { perKg: 19_000, days: [2, 3] }, 3: { perKg: 32_000, days: [3, 5] }, 4: { perKg: 44_000, days: [4, 6] } },
	},
	{
		id: "jnt",
		name: "J&T Express",
		note: "Regular, tracked",
		standard: true,
		rates: { 0: { perKg: 8_000, days: [1, 1] }, 1: { perKg: 13_000, days: [1, 2] }, 2: { perKg: 18_000, days: [2, 3] }, 3: { perKg: 31_000, days: [3, 5] }, 4: { perKg: 42_000, days: [4, 7] } },
	},
	{
		id: "sicepat",
		name: "SiCepat REG",
		note: "Regular, tracked",
		standard: true,
		rates: { 0: { perKg: 7_000, days: [1, 1] }, 1: { perKg: 13_000, days: [1, 2] }, 2: { perKg: 17_000, days: [2, 4] }, 3: { perKg: 30_000, days: [3, 5] }, 4: { perKg: 41_000, days: [4, 7] } },
	},
	{
		id: "anteraja",
		name: "AnterAja Regular",
		note: "Regular, tracked",
		standard: true,
		rates: { 0: { perKg: 7_000, days: [1, 2] }, 1: { perKg: 12_000, days: [2, 3] }, 2: { perKg: 17_000, days: [2, 4] }, 3: { perKg: 29_000, days: [4, 6] }, 4: { perKg: 40_000, days: [5, 7] } },
	},
	{
		id: "jne-yes",
		name: "JNE YES",
		note: "Next-day express",
		standard: false,
		rates: { 0: { perKg: 15_000, days: [1, 1] }, 1: { perKg: 24_000, days: [1, 1] }, 2: { perKg: 34_000, days: [1, 1] }, 3: { perKg: 56_000, days: [1, 2] }, 4: { perKg: 78_000, days: [2, 3] } },
	},
	{
		id: "grab",
		name: "GrabExpress Same Day",
		note: "Denpasar and Badung, order before 14.00 WITA",
		standard: false,
		cities: ["Denpasar", "Badung"],
		rates: { 0: { perKg: 24_000, days: [0, 0] } },
	},
	{
		id: "gosend",
		name: "GoSend Same Day",
		note: "Jakarta, from our Jakarta Timur stock point, order before 14.00 WIB",
		standard: false,
		cities: ["Jakarta"],
		rates: { 2: { perKg: 30_000, days: [0, 0] } },
	},
	{
		id: "jnt-intl",
		name: "J&T International",
		note: "Tracked to the door, duties paid by the receiver",
		standard: false,
		rates: { 5: { perKg: 118_000, days: [5, 8] }, 6: { perKg: 132_000, days: [4, 7] } },
	},
	{
		id: "jne-intl",
		name: "JNE International Express",
		note: "Faster, tracked, duties paid by the receiver",
		standard: false,
		rates: { 5: { perKg: 165_000, days: [3, 5] }, 6: { perKg: 178_000, days: [3, 4] } },
	},
];

export function cityByName(name: string): City | undefined {
	return CITIES.find((city) => city.name === name);
}

export function citiesIn(country: Country): City[] {
	return CITIES.filter((city) => city.country === country);
}

/** Billable kilograms: the parcel weight rounded up, at least one. */
export function billableKg(grams: number): number {
	return Math.max(1, Math.ceil(grams / 1000));
}

export interface CourierQuote {
	courier: Courier;
	days: [number, number];
	/** Price before any free-shipping rule. */
	listPrice: number;
	price: number;
	free: boolean;
}

/** Every courier that reaches the city, priced for the parcel weight and the merchandise value. */
export function quotesFor(cityName: string, grams: number, merchandise: number, threshold: number): CourierQuote[] {
	const city = cityByName(cityName);
	if (!city) return [];
	const kg = billableKg(grams);
	return COURIERS.flatMap((courier) => {
		const rate = courier.rates[city.zone];
		if (!rate) return [];
		if (courier.cities && !courier.cities.includes(city.name)) return [];
		const listPrice = rate.perKg * kg;
		const free = courier.standard && city.country === "Indonesia" && merchandise >= threshold;
		return [{ courier, days: rate.days, listPrice, price: free ? 0 : listPrice, free }];
	});
}

/** "Today", "1 day", "2 to 3 days". */
export function daysLabel(days: [number, number]): string {
	if (days[1] === 0) return "Today";
	if (days[0] === days[1]) return `${days[0]} ${days[0] === 1 ? "day" : "days"}`;
	return `${days[0]} to ${days[1]} days`;
}

const DAY = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short" });

/** Adds working days, skipping Sundays. */
export function addWorkingDays(from: Date, days: number): Date {
	const date = new Date(from);
	let added = 0;
	while (added < days) {
		date.setDate(date.getDate() + 1);
		if (date.getDay() !== 0) added += 1;
	}
	return date;
}

/** The arrival window as text, for example "Wed 16 Dec to Thu 17 Dec". */
export function arrivalWindow(days: [number, number], now = new Date()): string {
	if (days[1] === 0) return `Today, ${DAY.format(now)}`;
	const first = addWorkingDays(now, days[0]);
	const last = addWorkingDays(now, days[1]);
	return days[0] === days[1] ? DAY.format(first) : `${DAY.format(first)} to ${DAY.format(last)}`;
}

/** Price range per zone across standard couriers, for the help page and llms.txt. */
export function zoneSummary(): { zone: Zone; label: string; from: number; to: number; days: string }[] {
	const labels: Record<Zone, string> = {
		0: "Denpasar and Badung",
		1: "Rest of Bali, Lombok and East Java",
		2: "Central Java, West Java and Jakarta",
		3: "Sumatra and Kalimantan",
		4: "Sulawesi, Nusa Tenggara, Maluku and Papua",
		5: "Malaysia",
		6: "Singapore",
	};
	return ([0, 1, 2, 3, 4, 5, 6] as Zone[]).map((zone) => {
		const rates = COURIERS.filter((courier) => !courier.cities).flatMap((courier) => (courier.rates[zone] ? [courier.rates[zone]] : []));
		const prices = rates.map((rate) => rate.perKg);
		const minDays = Math.min(...rates.map((rate) => rate.days[0]));
		const maxDays = Math.max(...rates.map((rate) => rate.days[1]));
		return { zone, label: labels[zone], from: Math.min(...prices), to: Math.max(...prices), days: daysLabel([minDays, maxDays]) };
	});
}
