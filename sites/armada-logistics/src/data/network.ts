import type { City, HubCode } from "./types";

/** Cities the quote tool accepts. Each one is served from its nearest hub. */
export const CITIES: City[] = [
	{ id: "jakarta", name: "Jakarta", province: "DKI Jakarta", island: "Java", hub: "JKT", lat: -6.2, lon: 106.82 },
	{ id: "tangerang", name: "Tangerang", province: "Banten", island: "Java", hub: "JKT", lat: -6.18, lon: 106.63 },
	{ id: "bekasi", name: "Bekasi", province: "Jawa Barat", island: "Java", hub: "JKT", lat: -6.24, lon: 106.99 },
	{ id: "cikarang", name: "Cikarang", province: "Jawa Barat", island: "Java", hub: "JKT", lat: -6.31, lon: 107.15 },
	{ id: "bogor", name: "Bogor", province: "Jawa Barat", island: "Java", hub: "JKT", lat: -6.6, lon: 106.8 },
	{ id: "karawang", name: "Karawang", province: "Jawa Barat", island: "Java", hub: "JKT", lat: -6.32, lon: 107.34 },
	{ id: "bandung", name: "Bandung", province: "Jawa Barat", island: "Java", hub: "JKT", lat: -6.91, lon: 107.61 },
	{ id: "cirebon", name: "Cirebon", province: "Jawa Barat", island: "Java", hub: "JKT", lat: -6.73, lon: 108.55 },
	{ id: "semarang", name: "Semarang", province: "Jawa Tengah", island: "Java", hub: "SUB", lat: -6.97, lon: 110.42 },
	{ id: "solo", name: "Solo", province: "Jawa Tengah", island: "Java", hub: "SUB", lat: -7.57, lon: 110.82 },
	{ id: "yogyakarta", name: "Yogyakarta", province: "DI Yogyakarta", island: "Java", hub: "SUB", lat: -7.8, lon: 110.37 },
	{ id: "surabaya", name: "Surabaya", province: "Jawa Timur", island: "Java", hub: "SUB", lat: -7.26, lon: 112.75 },
	{ id: "gresik", name: "Gresik", province: "Jawa Timur", island: "Java", hub: "SUB", lat: -7.16, lon: 112.65 },
	{ id: "sidoarjo", name: "Sidoarjo", province: "Jawa Timur", island: "Java", hub: "SUB", lat: -7.45, lon: 112.72 },
	{ id: "malang", name: "Malang", province: "Jawa Timur", island: "Java", hub: "SUB", lat: -7.98, lon: 112.63 },
	{ id: "denpasar", name: "Denpasar", province: "Bali", island: "Bali", hub: "SUB", lat: -8.65, lon: 115.22 },
	{ id: "medan", name: "Medan", province: "Sumatera Utara", island: "Sumatra", hub: "MDN", lat: 3.59, lon: 98.67 },
	{ id: "pekanbaru", name: "Pekanbaru", province: "Riau", island: "Sumatra", hub: "MDN", lat: 0.51, lon: 101.45 },
	{ id: "balikpapan", name: "Balikpapan", province: "Kalimantan Timur", island: "Kalimantan", hub: "BPN", lat: -1.24, lon: 116.85 },
	{ id: "samarinda", name: "Samarinda", province: "Kalimantan Timur", island: "Kalimantan", hub: "BPN", lat: -0.5, lon: 117.15 },
	{ id: "makassar", name: "Makassar", province: "Sulawesi Selatan", island: "Sulawesi", hub: "MKS", lat: -5.14, lon: 119.42 },
	{ id: "parepare", name: "Parepare", province: "Sulawesi Selatan", island: "Sulawesi", hub: "MKS", lat: -4.01, lon: 119.62 },
	{ id: "jayapura", name: "Jayapura", province: "Papua", island: "Papua", hub: "DJJ", lat: -2.54, lon: 140.71 },
	{ id: "sentani", name: "Sentani", province: "Papua", island: "Papua", hub: "DJJ", lat: -2.57, lon: 140.51 },
];

export const CITY_BY_ID: Record<string, City> = Object.fromEntries(CITIES.map((city) => [city.id, city]));

/** The road network reaches Java, plus Bali over the Ketapang to Gilimanuk ferry. */
export function isTruckable(city: City): boolean {
	return city.island === "Java" || city.island === "Bali";
}

export interface Lane {
	a: HubCode;
	b: HubCode;
	/** Port to port transit in days, [fastest, slowest]. */
	seaDays: [number, number];
	sailingsPerWeek: number;
	/** Transhipment hub when there is no direct sailing. */
	via?: HubCode;
	/** LCL rate per W/M (one tonne or one cubic metre, whichever is greater). */
	lclPerWm: number;
	/** FCL ocean freight per container, port to port. */
	fcl20: number;
	fcl40: number;
	/** Airport to airport transit in days, [fastest, slowest]. */
	airDays: [number, number];
	/** Air rate per chargeable kilogram. */
	airPerKg: number;
}

/** Every hub pair, both directions at the same rate. Rates are fictional and valid for December 2026 to March 2027. */
export const LANES: Lane[] = [
	{ a: "JKT", b: "SUB", seaDays: [2, 3], sailingsPerWeek: 6, lclPerWm: 450_000, fcl20: 4_600_000, fcl40: 7_400_000, airDays: [1, 1], airPerKg: 12_500 },
	{ a: "JKT", b: "MKS", seaDays: [4, 5], sailingsPerWeek: 4, lclPerWm: 780_000, fcl20: 8_900_000, fcl40: 14_200_000, airDays: [1, 2], airPerKg: 19_500 },
	{ a: "JKT", b: "MDN", seaDays: [4, 5], sailingsPerWeek: 3, lclPerWm: 720_000, fcl20: 8_400_000, fcl40: 13_400_000, airDays: [1, 2], airPerKg: 18_000 },
	{ a: "JKT", b: "BPN", seaDays: [4, 5], sailingsPerWeek: 3, lclPerWm: 760_000, fcl20: 8_700_000, fcl40: 13_900_000, airDays: [1, 2], airPerKg: 19_000 },
	{ a: "JKT", b: "DJJ", seaDays: [11, 13], sailingsPerWeek: 1, lclPerWm: 2_350_000, fcl20: 24_500_000, fcl40: 39_500_000, airDays: [2, 3], airPerKg: 46_000 },
	{ a: "SUB", b: "MKS", seaDays: [2, 3], sailingsPerWeek: 5, lclPerWm: 560_000, fcl20: 6_400_000, fcl40: 10_200_000, airDays: [1, 1], airPerKg: 15_000 },
	{ a: "SUB", b: "MDN", seaDays: [6, 7], sailingsPerWeek: 2, lclPerWm: 980_000, fcl20: 11_600_000, fcl40: 18_500_000, airDays: [2, 2], airPerKg: 24_000 },
	{ a: "SUB", b: "BPN", seaDays: [3, 4], sailingsPerWeek: 4, lclPerWm: 620_000, fcl20: 7_100_000, fcl40: 11_300_000, airDays: [1, 1], airPerKg: 15_500 },
	{ a: "SUB", b: "DJJ", seaDays: [9, 11], sailingsPerWeek: 1, lclPerWm: 2_050_000, fcl20: 21_800_000, fcl40: 35_400_000, airDays: [2, 3], airPerKg: 41_000 },
	{ a: "MKS", b: "MDN", seaDays: [8, 10], sailingsPerWeek: 1, via: "SUB", lclPerWm: 1_400_000, fcl20: 15_900_000, fcl40: 25_800_000, airDays: [2, 3], airPerKg: 29_000 },
	{ a: "MKS", b: "BPN", seaDays: [2, 3], sailingsPerWeek: 2, lclPerWm: 540_000, fcl20: 6_100_000, fcl40: 9_800_000, airDays: [1, 1], airPerKg: 14_000 },
	{ a: "MKS", b: "DJJ", seaDays: [6, 8], sailingsPerWeek: 2, lclPerWm: 1_600_000, fcl20: 17_200_000, fcl40: 27_600_000, airDays: [1, 2], airPerKg: 33_000 },
	{ a: "MDN", b: "BPN", seaDays: [8, 9], sailingsPerWeek: 1, via: "JKT", lclPerWm: 1_350_000, fcl20: 15_200_000, fcl40: 24_600_000, airDays: [2, 3], airPerKg: 28_000 },
	{ a: "MDN", b: "DJJ", seaDays: [14, 16], sailingsPerWeek: 1, via: "JKT", lclPerWm: 2_900_000, fcl20: 31_500_000, fcl40: 50_200_000, airDays: [3, 4], airPerKg: 55_000 },
	{ a: "BPN", b: "DJJ", seaDays: [7, 9], sailingsPerWeek: 1, via: "MKS", lclPerWm: 1_750_000, fcl20: 18_800_000, fcl40: 30_100_000, airDays: [2, 3], airPerKg: 36_000 },
];

export function findLane(from: HubCode, to: HubCode): Lane | undefined {
	return LANES.find((lane) => (lane.a === from && lane.b === to) || (lane.a === to && lane.b === from));
}

/** Great-circle distance in kilometres. */
export function haversineKm(a: { lat: number; lon: number }, b: { lat: number; lon: number }): number {
	const rad = Math.PI / 180;
	const dLat = (b.lat - a.lat) * rad;
	const dLon = (b.lon - a.lon) * rad;
	const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2;
	return 2 * 6371 * Math.asin(Math.sqrt(h));
}

/** Road distance estimate: straight-line distance times 1.3 for Java's road network, at least 15 km. */
export function roadKm(a: { lat: number; lon: number }, b: { lat: number; lon: number }): number {
	return Math.max(15, Math.round(haversineKm(a, b) * 1.3));
}

/** Trucking lanes along Java and to Bali, used on the trucking page and in the lanes table. */
export const TRUCK_LANES: { from: string; to: string }[] = [
	{ from: "jakarta", to: "bandung" },
	{ from: "jakarta", to: "semarang" },
	{ from: "jakarta", to: "yogyakarta" },
	{ from: "jakarta", to: "surabaya" },
	{ from: "cikarang", to: "surabaya" },
	{ from: "surabaya", to: "malang" },
	{ from: "surabaya", to: "semarang" },
	{ from: "surabaya", to: "denpasar" },
];

/** Truck transit in days for a road distance: one day per 550 km for a full truck, plus a consolidation day for LTL. */
export function truckDays(km: number, mode: "truck-ftl" | "truck-ltl"): [number, number] {
	const drive = Math.max(1, Math.ceil(km / 550));
	return mode === "truck-ftl" ? [drive, drive + 1] : [drive + 1, drive + 2];
}
