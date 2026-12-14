import type { CourierId } from "../db/schema";
import { addDays, fmtRange, startOfDay } from "./format";

/** Every order ships from the HOLLM workshop in Jakarta Selatan. */
export const ORIGIN = {
	name: "HOLLM Studio",
	street: "Jl. Wolter Monginsidi No. 12",
	city: "Jakarta Selatan",
	phone: "+62 21 0811 2233",
};

export type Zone = "jakarta" | "jabodetabek" | "jawa" | "luar-jawa";

const ZONE_BY_CITY: Record<string, Zone> = {
	"Jakarta Selatan": "jakarta",
	"Jakarta Barat": "jakarta",
	"Jakarta Timur": "jakarta",
	"Jakarta Pusat": "jakarta",
	"Jakarta Utara": "jakarta",
	Depok: "jabodetabek",
	Bekasi: "jabodetabek",
	Bogor: "jabodetabek",
	Tangerang: "jabodetabek",
	"Tangerang Selatan": "jabodetabek",
	Bandung: "jawa",
	Semarang: "jawa",
	Yogyakarta: "jawa",
	Surabaya: "jawa",
	Malang: "jawa",
	Solo: "jawa",
};

export function zoneOf(city: string): Zone {
	return ZONE_BY_CITY[city] ?? "luar-jawa";
}

export interface Courier {
	id: CourierId;
	name: string;
	service: string;
	/** Two-letter text mark shown in the courier tile (no third-party logos). */
	mark: string;
	group: "reguler" | "kilat" | "kargo";
	/** Rupiah per kg, by zone. Zero means the service does not reach that zone. */
	perKg: Record<Zone, number>;
	/** Delivery days after pickup, by zone: [min, max]. */
	days: Record<Zone, [number, number]>;
	/** Minimum billable weight in kg. */
	minKg: number;
	/** Heaviest parcel the service accepts. */
	maxKg: number;
}

export const COURIERS: Courier[] = [
	{ id: "jne-reg", name: "JNE", service: "REG", mark: "JN", group: "reguler", perKg: { jakarta: 10000, jabodetabek: 11000, jawa: 17000, "luar-jawa": 32000 }, days: { jakarta: [3, 4], jabodetabek: [3, 4], jawa: [3, 5], "luar-jawa": [4, 7] }, minKg: 1, maxKg: 50 },
	{ id: "jnt-ez", name: "J&T Express", service: "EZ", mark: "J&", group: "reguler", perKg: { jakarta: 9000, jabodetabek: 10000, jawa: 16000, "luar-jawa": 30000 }, days: { jakarta: [2, 3], jabodetabek: [2, 3], jawa: [2, 4], "luar-jawa": [4, 6] }, minKg: 1, maxKg: 50 },
	{ id: "sicepat-reg", name: "SiCepat", service: "REG", mark: "SI", group: "reguler", perKg: { jakarta: 9500, jabodetabek: 10500, jawa: 16000, "luar-jawa": 31000 }, days: { jakarta: [2, 4], jabodetabek: [2, 4], jawa: [3, 5], "luar-jawa": [4, 7] }, minKg: 1, maxKg: 50 },
	{ id: "anteraja-reg", name: "AnterAja", service: "Reguler", mark: "AA", group: "reguler", perKg: { jakarta: 9500, jabodetabek: 10000, jawa: 15500, "luar-jawa": 29000 }, days: { jakarta: [2, 4], jabodetabek: [2, 4], jawa: [3, 5], "luar-jawa": [5, 7] }, minKg: 1, maxKg: 50 },
	{ id: "jne-yes", name: "JNE", service: "YES", mark: "JN", group: "kilat", perKg: { jakarta: 18000, jabodetabek: 20000, jawa: 29000, "luar-jawa": 52000 }, days: { jakarta: [1, 1], jabodetabek: [1, 1], jawa: [1, 1], "luar-jawa": [1, 2] }, minKg: 1, maxKg: 30 },
	{ id: "gosend", name: "GoSend", service: "Same Day", mark: "GO", group: "kilat", perKg: { jakarta: 42000, jabodetabek: 0, jawa: 0, "luar-jawa": 0 }, days: { jakarta: [0, 0], jabodetabek: [0, 0], jawa: [0, 0], "luar-jawa": [0, 0] }, minKg: 1, maxKg: 20 },
	{ id: "jnt-cargo", name: "J&T Cargo", service: "Kargo", mark: "J&", group: "kargo", perKg: { jakarta: 4500, jabodetabek: 5000, jawa: 7500, "luar-jawa": 12000 }, days: { jakarta: [4, 6], jabodetabek: [4, 6], jawa: [4, 7], "luar-jawa": [6, 10] }, minKg: 10, maxKg: 500 },
];

export const COURIER_MAP = new Map(COURIERS.map((courier) => [courier.id, courier]));

export const GROUP_LABEL: Record<Courier["group"], string> = { reguler: "Reguler", kilat: "Kilat", kargo: "Kargo (barang berat)" };

export function courierLabel(id: CourierId): string {
	const courier = COURIER_MAP.get(id);
	return courier ? `${courier.name} · ${courier.service}` : id;
}

/** Short label without the dot, for receipts: "J&T Express EZ". */
export function courierShort(id: CourierId): string {
	const courier = COURIER_MAP.get(id);
	return courier ? `${courier.name} ${courier.service}` : id;
}

/** Shipping cost for a parcel: billable weight rounds up to whole kg, never below the service minimum. GoSend is a flat fare up to 5 kg. */
export function shippingCost(id: CourierId, city: string, weightKg: number): number | null {
	const courier = COURIER_MAP.get(id);
	if (!courier) return null;
	const zone = zoneOf(city);
	const rate = courier.perKg[zone];
	if (!rate || weightKg > courier.maxKg) return null;
	const billable = Math.max(courier.minKg, Math.ceil(weightKg));
	if (id === "gosend") return rate + Math.max(0, billable - 5) * 5000;
	return rate * billable;
}

export interface ShippingQuote {
	courier: Courier;
	cost: number;
	etaFrom: number;
	etaTo: number;
	etaLabel: string;
}

/** Every service that reaches the city for this weight, with the delivery window counted from the next pickup. */
export function quotes(city: string, weightKg: number, now = Date.now()): ShippingQuote[] {
	const zone = zoneOf(city);
	const today = startOfDay(now);
	const pickupToday = new Date(now).getHours() < 15;
	const pickup = pickupToday ? today : addDays(today, 1);
	const result: ShippingQuote[] = [];
	for (const courier of COURIERS) {
		const cost = shippingCost(courier.id, city, weightKg);
		if (cost === null) continue;
		if (courier.id === "gosend" && !pickupToday) continue;
		const [min, max] = courier.days[zone];
		const etaFrom = addDays(pickup, min);
		const etaTo = addDays(pickup, max);
		result.push({ courier, cost, etaFrom, etaTo, etaLabel: etaText(etaFrom, etaTo, now) });
	}
	return result;
}

export function etaText(from: number, to: number, now = Date.now()): string {
	const today = startOfDay(now);
	if (to === today) return "Hari ini";
	if (from === addDays(today, 1) && to === from) return "Besok";
	const days = Math.round((to - from) / 86_400_000);
	if (days >= 2 && from - today > 3 * 86_400_000) return `${Math.round((from - today) / 86_400_000)}-${Math.round((to - today) / 86_400_000)} hari`;
	return fmtRange(from, to);
}

/** Insurance: 0,25% of the goods value, at least Rp2.500. */
export function insuranceFee(subtotal: number): number {
	return Math.max(2500, Math.round((subtotal * 0.0025) / 500) * 500);
}

/** Default service for a parcel: J&T Express EZ when it fits, cargo for machines. */
export function defaultCourier(weightKg: number): CourierId {
	return weightKg > 50 ? "jnt-cargo" : "jnt-ez";
}

/** Resi numbers look like each courier's format but are made up. */
export function makeResi(id: CourierId, seed: number): string {
	const digits = String(Math.abs(seed * 7919 + 104729)).padStart(10, "0").slice(-10);
	if (id.startsWith("jne")) return `CGK1A${digits.slice(0, 8)}`;
	if (id === "jnt-cargo") return `JC${digits.slice(0, 8)}`;
	if (id === "jnt-ez") return `JX${digits}`;
	if (id === "sicepat-reg") return `00${digits}`;
	if (id === "anteraja-reg") return `AA${digits}`;
	return `GK-${digits.slice(0, 8)}`;
}
