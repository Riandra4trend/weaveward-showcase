/**
 * Destinations, couriers and shipping prices, shared by the product page, the
 * bag, checkout, the help page and llms.txt. Parcels leave the Kembangan
 * studio in Jakarta Barat; prices are per started kilogram.
 */

export type Zone = 0 | 1 | 2 | 3 | 4 | 5;

export const ZONE_LABEL: Record<Zone, string> = {
	0: "Jakarta",
	1: "Bogor, Depok, Tangerang, Bekasi and Bandung",
	2: "Rest of Java",
	3: "Sumatra, Bali and Nusa Tenggara Barat",
	4: "Kalimantan and Sulawesi",
	5: "Maluku, Papua and Nusa Tenggara Timur",
};

export const CITIES: { name: string; zone: Zone }[] = [
	{ name: "Jakarta Barat", zone: 0 },
	{ name: "Jakarta Pusat", zone: 0 },
	{ name: "Jakarta Selatan", zone: 0 },
	{ name: "Jakarta Timur", zone: 0 },
	{ name: "Jakarta Utara", zone: 0 },
	{ name: "Bogor", zone: 1 },
	{ name: "Depok", zone: 1 },
	{ name: "Tangerang", zone: 1 },
	{ name: "Tangerang Selatan", zone: 1 },
	{ name: "Bekasi", zone: 1 },
	{ name: "Bandung", zone: 1 },
	{ name: "Cirebon", zone: 2 },
	{ name: "Semarang", zone: 2 },
	{ name: "Yogyakarta", zone: 2 },
	{ name: "Surakarta (Solo)", zone: 2 },
	{ name: "Surabaya", zone: 2 },
	{ name: "Malang", zone: 2 },
	{ name: "Denpasar", zone: 3 },
	{ name: "Mataram", zone: 3 },
	{ name: "Medan", zone: 3 },
	{ name: "Palembang", zone: 3 },
	{ name: "Pekanbaru", zone: 3 },
	{ name: "Padang", zone: 3 },
	{ name: "Bandar Lampung", zone: 3 },
	{ name: "Balikpapan", zone: 4 },
	{ name: "Pontianak", zone: 4 },
	{ name: "Banjarmasin", zone: 4 },
	{ name: "Makassar", zone: 4 },
	{ name: "Manado", zone: 4 },
	{ name: "Kupang", zone: 5 },
	{ name: "Ambon", zone: 5 },
	{ name: "Jayapura", zone: 5 },
];

export type CourierId = "jne-reg" | "jne-yes" | "jnt" | "sicepat" | "anteraja" | "gosend" | "grab";

export interface Courier {
	id: CourierId;
	label: string;
	service: string;
	/** Regular couriers qualify for the free shipping allowance. */
	regular: boolean;
	/** Same day couriers only serve Jakarta. */
	sameDay: boolean;
	/** Price per started kilogram by zone; null where the service does not run. */
	rates: Record<Zone, number | null>;
	/** Delivery days by zone, as [fastest, slowest] working days. */
	days: Record<Zone, [number, number] | null>;
}

export const COURIERS: Courier[] = [
	{
		id: "jne-reg",
		label: "JNE REG",
		service: "Regular",
		regular: true,
		sameDay: false,
		rates: { 0: 10000, 1: 12000, 2: 18000, 3: 32000, 4: 42000, 5: 68000 },
		days: { 0: [1, 2], 1: [1, 2], 2: [2, 3], 3: [3, 4], 4: [4, 6], 5: [5, 8] },
	},
	{
		id: "jne-yes",
		label: "JNE YES",
		service: "Next day",
		regular: false,
		sameDay: false,
		rates: { 0: 18000, 1: 22000, 2: 32000, 3: 52000, 4: 68000, 5: null },
		days: { 0: [1, 1], 1: [1, 1], 2: [1, 1], 3: [1, 2], 4: [2, 2], 5: null },
	},
	{
		id: "jnt",
		label: "J&T Express",
		service: "EZ",
		regular: true,
		sameDay: false,
		rates: { 0: 10000, 1: 12000, 2: 19000, 3: 33000, 4: 44000, 5: 70000 },
		days: { 0: [1, 2], 1: [1, 2], 2: [2, 3], 3: [3, 5], 4: [4, 6], 5: [5, 9] },
	},
	{
		id: "sicepat",
		label: "SiCepat",
		service: "REG",
		regular: true,
		sameDay: false,
		rates: { 0: 9000, 1: 11000, 2: 17000, 3: 30000, 4: 40000, 5: 65000 },
		days: { 0: [1, 2], 1: [1, 2], 2: [2, 3], 3: [3, 4], 4: [4, 6], 5: [6, 9] },
	},
	{
		id: "anteraja",
		label: "AnterAja",
		service: "Reguler",
		regular: true,
		sameDay: false,
		rates: { 0: 9000, 1: 11000, 2: 17000, 3: 31000, 4: 41000, 5: null },
		days: { 0: [1, 2], 1: [1, 2], 2: [2, 4], 3: [3, 5], 4: [4, 7], 5: null },
	},
	{
		id: "gosend",
		label: "GoSend Same Day",
		service: "Same day, Jakarta only",
		regular: false,
		sameDay: true,
		rates: { 0: 25000, 1: null, 2: null, 3: null, 4: null, 5: null },
		days: { 0: [0, 0], 1: null, 2: null, 3: null, 4: null, 5: null },
	},
	{
		id: "grab",
		label: "GrabExpress Same Day",
		service: "Same day, Jakarta only",
		regular: false,
		sameDay: true,
		rates: { 0: 24000, 1: null, 2: null, 3: null, 4: null, 5: null },
		days: { 0: [0, 0], 1: null, 2: null, 3: null, 4: null, 5: null },
	},
];

/** Regular shipping is free up to this amount once the subtotal reaches the threshold. */
export const FREE_SHIPPING_CAP = 30000;
/** Same day orders must be paid before this hour (WIB) to arrive today. */
export const SAME_DAY_CUTOFF = 14;
/** Packaging weight added to every parcel, in grams. */
export const PACKAGING_GRAMS = 100;
/** Cash on delivery runs in Jakarta and the surrounding cities only. */
export const COD_ZONES: Zone[] = [0, 1];
export const COD_FEE = 4000;

export function zoneFor(city: string): Zone | null {
	return CITIES.find((entry) => entry.name === city)?.zone ?? null;
}

export function kilograms(grams: number): number {
	return Math.max(1, Math.ceil((grams + PACKAGING_GRAMS) / 1000));
}

export interface Quote {
	courier: Courier;
	/** What the customer pays after the free shipping allowance. */
	price: number;
	/** The courier's price before the allowance. */
	fullPrice: number;
	days: [number, number];
	arrival: string;
}

/** Every courier that serves a city, cheapest first, with the free shipping allowance applied. */
export function quotes(city: string, grams: number, subtotal: number, threshold: number, now = new Date()): Quote[] {
	const zone = zoneFor(city);
	if (zone === null) return [];
	const kg = kilograms(grams);
	return COURIERS.flatMap((courier) => {
		const rate = courier.rates[zone];
		const days = courier.days[zone];
		if (rate === null || days === null) return [];
		const fullPrice = rate * kg;
		const allowance = courier.regular && subtotal >= threshold ? Math.min(FREE_SHIPPING_CAP, fullPrice) : 0;
		return [{ courier, price: fullPrice - allowance, fullPrice, days, arrival: arrivalWindow(days, now) }];
	}).sort((a, b) => a.price - b.price || a.days[0] - b.days[0]);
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

const DAY = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "Asia/Jakarta" });

export function formatDay(date: Date): string {
	return DAY.format(date);
}

/** The arrival window as text, for example "Wed 16 Dec to Thu 17 Dec"; same day reads "Today". */
export function arrivalWindow(days: [number, number], now = new Date()): string {
	const [fast, slow] = days;
	if (fast === 0 && slow === 0) return now.getHours() < SAME_DAY_CUTOFF ? "Today" : `Tomorrow, ${formatDay(addDeliveryDays(now, 1))}`;
	const first = formatDay(addDeliveryDays(now, fast));
	const last = formatDay(addDeliveryDays(now, slow));
	return first === last ? first : `${first} to ${last}`;
}

export function rupiah(value: number): string {
	return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);
}

/** The cheapest regular price per zone, for the help page rate table and llms.txt. */
export function rateTable(): { zone: Zone; label: string; from: number; days: string }[] {
	return ([0, 1, 2, 3, 4, 5] as Zone[]).map((zone) => {
		const regular = COURIERS.filter((courier) => courier.regular && courier.rates[zone] !== null);
		const from = Math.min(...regular.map((courier) => courier.rates[zone] as number));
		const spans = regular.map((courier) => courier.days[zone] as [number, number]);
		const min = Math.min(...spans.map((span) => span[0]));
		const max = Math.max(...spans.map((span) => span[1]));
		return { zone, label: ZONE_LABEL[zone], from, days: `${min} to ${max} working days` };
	});
}
