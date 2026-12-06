/**
 * The quote engine: volumetric and chargeable weight, CBM and W/M, lane rates,
 * surcharges, add-ons, PPN and transit time. Pure functions, shared by the
 * quote tool, the home page widget and the pages that print example rates.
 */
import { formatRupiah } from "@showcase/seo";
import { hub } from "../data/hubs";
import { CITY_BY_ID, findLane, isTruckable, roadKm, truckDays, type Lane } from "../data/network";
import type { City, HubCode, ModeKey } from "../data/types";

export const PPN_RATE = 0.11;
export const INSURANCE_RATE = 0.002;
export const INSURANCE_MIN = 100_000;

export interface ModeInfo {
	key: ModeKey;
	label: string;
	short: string;
	family: "sea" | "truck" | "air";
	basis: string;
	/** Volumetric divisor in cm³ per kg, or null when the mode does not use one. */
	divisor: number | null;
	maxPiece: { length: number; width: number; height: number; weight: number } | null;
	minimum: string;
}

export const MODES: ModeInfo[] = [
	{
		key: "sea-lcl",
		label: "Sea freight, LCL",
		short: "Sea LCL",
		family: "sea",
		basis: "Charged per W/M: the greater of cubic metres and gross tonnes",
		divisor: null,
		maxPiece: { length: 1200, width: 240, height: 240, weight: 5000 },
		minimum: "Minimum 1 W/M",
	},
	{
		key: "sea-fcl",
		label: "Sea freight, FCL",
		short: "Sea FCL",
		family: "sea",
		basis: "Charged per container, port to port",
		divisor: null,
		maxPiece: null,
		minimum: "One container",
	},
	{
		key: "truck-ltl",
		label: "Trucking, LTL",
		short: "Truck LTL",
		family: "truck",
		basis: "Charged per chargeable kg: actual or L × W × H ÷ 4000, whichever is greater",
		divisor: 4000,
		maxPiece: { length: 600, width: 240, height: 240, weight: 3000 },
		minimum: "Minimum 50 kg",
	},
	{
		key: "truck-ftl",
		label: "Trucking, FTL",
		short: "Truck FTL",
		family: "truck",
		basis: "Charged per truck by road distance",
		divisor: null,
		maxPiece: null,
		minimum: "One truck",
	},
	{
		key: "air",
		label: "Air cargo",
		short: "Air",
		family: "air",
		basis: "Charged per chargeable kg: actual or L × W × H ÷ 6000, whichever is greater",
		divisor: 6000,
		maxPiece: { length: 300, width: 240, height: 160, weight: 1500 },
		minimum: "Minimum 10 kg",
	},
];

export const MODE_BY_KEY = Object.fromEntries(MODES.map((mode) => [mode.key, mode])) as Record<ModeKey, ModeInfo>;

export type ContainerId = "20gp" | "40gp" | "40hc" | "20rf";

export interface ContainerType {
	id: ContainerId;
	label: string;
	maxKg: number;
	cbm: number;
	inside: string;
	rate: "fcl20" | "fcl40";
	factor: number;
	thc: number;
}

export const CONTAINERS: ContainerType[] = [
	{ id: "20gp", label: "20' GP", maxKg: 21_700, cbm: 33, inside: "5.90 × 2.35 × 2.39 m", rate: "fcl20", factor: 1, thc: 1_150_000 },
	{ id: "40gp", label: "40' GP", maxKg: 26_500, cbm: 67, inside: "12.03 × 2.35 × 2.39 m", rate: "fcl40", factor: 1, thc: 1_750_000 },
	{ id: "40hc", label: "40' HC", maxKg: 26_400, cbm: 76, inside: "12.03 × 2.35 × 2.69 m", rate: "fcl40", factor: 1.08, thc: 1_750_000 },
	{ id: "20rf", label: "20' Reefer", maxKg: 20_000, cbm: 28, inside: "5.44 × 2.29 × 2.27 m, -25 to +25 °C", rate: "fcl20", factor: 1.65, thc: 1_450_000 },
];

export type TruckId = "cde" | "cdd" | "fuso" | "tronton" | "trailer";

export interface TruckType {
	id: TruckId;
	label: string;
	maxKg: number;
	cbm: number;
	deck: string;
	base: number;
	perKm: number;
	tollPerKm: number;
	ferry: number;
}

export const TRUCKS: TruckType[] = [
	{ id: "cde", label: "CDE (engkel)", maxKg: 2_500, cbm: 12, deck: "3.1 × 1.7 × 1.7 m box", base: 800_000, perKm: 6_500, tollPerKm: 900, ferry: 850_000 },
	{ id: "cdd", label: "CDD", maxKg: 4_500, cbm: 18, deck: "4.2 × 1.9 × 2.0 m box", base: 1_000_000, perKm: 8_000, tollPerKm: 900, ferry: 850_000 },
	{ id: "fuso", label: "Fuso", maxKg: 8_000, cbm: 32, deck: "5.8 × 2.3 × 2.4 m box", base: 1_200_000, perKm: 10_500, tollPerKm: 1_400, ferry: 1_600_000 },
	{ id: "tronton", label: "Tronton wingbox", maxKg: 15_000, cbm: 45, deck: "9.4 × 2.4 × 2.4 m wingbox", base: 1_500_000, perKm: 13_000, tollPerKm: 1_400, ferry: 1_600_000 },
	{ id: "trailer", label: "Trailer 40 ft", maxKg: 25_000, cbm: 67, deck: "12.0 × 2.4 × 2.6 m flatbed or box", base: 2_000_000, perKm: 16_500, tollPerKm: 1_800, ferry: 2_400_000 },
];

export interface DgClass {
	id: string;
	label: string;
	blocked: boolean;
}

export const DG_CLASSES: DgClass[] = [
	{ id: "2", label: "Class 2: gases, aerosols", blocked: false },
	{ id: "3", label: "Class 3: flammable liquids, paints, solvents", blocked: false },
	{ id: "4", label: "Class 4: flammable solids", blocked: false },
	{ id: "5", label: "Class 5: oxidisers and organic peroxides", blocked: false },
	{ id: "6", label: "Class 6: toxic substances", blocked: false },
	{ id: "8", label: "Class 8: corrosives, acids, batteries with acid", blocked: false },
	{ id: "9", label: "Class 9: miscellaneous, including lithium batteries", blocked: false },
	{ id: "1", label: "Class 1: explosives", blocked: true },
	{ id: "7", label: "Class 7: radioactive material", blocked: true },
];

export interface PackageLine {
	qty: number;
	/** Centimetres. */
	length: number;
	width: number;
	height: number;
	/** Kilograms per piece. */
	weight: number;
}

export interface Addons {
	insurance: boolean;
	packing: boolean;
	customs: boolean;
	pickup: boolean;
	delivery: boolean;
}

export interface QuoteInput {
	origin: string;
	destination: string;
	mode: ModeKey | "";
	packages: PackageLine[];
	container: ContainerId;
	containerCount: number;
	/** Gross cargo weight per container, kg. */
	containerWeight: number;
	truck: TruckId;
	truckCount: number;
	/** Total gross weight across all trucks, kg. */
	truckWeight: number;
	commodity: string;
	dg: boolean;
	dgClass: string;
	declaredValue: number;
	addons: Addons;
}

export interface Measures {
	pieces: number;
	actualKg: number;
	volumeCbm: number;
	/** Volumetric kg at the mode's divisor; 0 when the mode has none. */
	volumetricKg: number;
	/** Chargeable kg for air and LTL, after rounding and minimum. */
	chargeableKg: number;
	/** Revenue tonnes for LCL, after rounding and minimum. */
	wm: number;
}

export interface Issue {
	field: string;
	message: string;
}

export interface Line {
	id: string;
	label: string;
	detail: string;
	amount: number;
	group: "freight" | "surcharge" | "addon";
	/** PPN applies; insurance premiums are outside PPN. */
	taxable: boolean;
}

export interface Estimate {
	/** Route and mode chosen and valid. */
	routeOk: boolean;
	/** Everything valid: the breakdown can be trusted. */
	ok: boolean;
	issues: Issue[];
	notes: string[];
	origin?: City;
	destination?: City;
	originHub?: HubCode;
	destinationHub?: HubCode;
	lane?: Lane;
	roadKm?: number;
	measures: Measures;
	lines: Line[];
	freight: number;
	surcharges: number;
	addonsTotal: number;
	subtotal: number;
	ppnBase: number;
	ppn: number;
	total: number;
	transit: [number, number] | null;
	transitBasis: string;
	/** Indicative cost of the same cargo as one 20' FCL, shown when LCL gets large. */
	fclComparison?: number;
}

export interface ModeAvailability {
	ok: boolean;
	reason?: string;
}

const roundTo = (value: number, step: number) => Math.round(value / step) * step;
const ceilTo = (value: number, step: number) => Math.ceil(value / step - 1e-9) * step;

export const formatNumber = (value: number, digits = 0): string =>
	new Intl.NumberFormat("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);


export function daysLabel([min, max]: [number, number]): string {
	if (min === max) return `${min} ${min === 1 ? "day" : "days"}`;
	return `${min} to ${max} days`;
}

export function cityLabel(city: City): string {
	return `${city.name}, ${city.province}`;
}

/** Which modes can run between two cities, with the reason when one cannot. */
export function availability(originId: string, destinationId: string): Record<ModeKey, ModeAvailability> {
	const origin = CITY_BY_ID[originId];
	const destination = CITY_BY_ID[destinationId];
	const all = (reason?: string): Record<ModeKey, ModeAvailability> => ({
		"sea-lcl": { ok: !reason, reason },
		"sea-fcl": { ok: !reason, reason },
		"truck-ltl": { ok: !reason, reason },
		"truck-ftl": { ok: !reason, reason },
		air: { ok: !reason, reason },
	});
	if (!origin || !destination) return all();
	if (origin.id === destination.id) return all("Origin and destination are the same city");
	const sameHub = origin.hub === destination.hub;
	const road = isTruckable(origin) && isTruckable(destination);
	const hubReason = `${origin.name} and ${destination.name} are both served from the ${hub(origin.hub).city} hub, so this lane runs by truck`;
	const roadReason = `Trucking covers Java and Bali. ${isTruckable(origin) ? destination.name : origin.name} is reached by sea or air`;
	const sameHubNoRoad = `${origin.name} and ${destination.name} share the ${hub(origin.hub).city} hub; ask the hub team for local delivery`;
	const seaAir: ModeAvailability = sameHub ? { ok: false, reason: road ? hubReason : sameHubNoRoad } : { ok: true };
	const truck: ModeAvailability = road ? { ok: true } : { ok: false, reason: roadReason };
	return { "sea-lcl": seaAir, "sea-fcl": seaAir, air: seaAir, "truck-ltl": truck, "truck-ftl": truck };
}

/** Pieces, weight, volume, volumetric and chargeable weight for a list of packages. */
export function measure(packages: readonly PackageLine[], mode: ModeKey | ""): Measures {
	let pieces = 0;
	let actualKg = 0;
	let volumeCm3 = 0;
	for (const line of packages) {
		const qty = Math.max(0, Math.floor(line.qty || 0));
		const cm3 = Math.max(0, line.length || 0) * Math.max(0, line.width || 0) * Math.max(0, line.height || 0);
		pieces += qty;
		actualKg += qty * Math.max(0, line.weight || 0);
		volumeCm3 += qty * cm3;
	}
	const info = mode ? MODE_BY_KEY[mode] : undefined;
	const volumeCbm = volumeCm3 / 1_000_000;
	const volumetricKg = info?.divisor ? volumeCm3 / info.divisor : 0;
	let chargeableKg = 0;
	let wm = 0;
	if (mode === "air") chargeableKg = Math.max(10, ceilTo(Math.max(actualKg, volumetricKg), 0.5));
	if (mode === "truck-ltl") chargeableKg = Math.max(50, Math.ceil(Math.max(actualKg, volumetricKg) - 1e-9));
	if (mode === "sea-lcl") wm = Math.max(1, ceilTo(Math.max(volumeCbm, actualKg / 1000), 0.01));
	return { pieces, actualKg, volumeCbm, volumetricKg, chargeableKg, wm };
}

/** Volumetric kg of one piece at a divisor, for the per-row readout. */
export function pieceVolumetric(line: PackageLine, divisor: number): number {
	return (line.length * line.width * line.height) / divisor;
}

const isPositive = (value: number) => Number.isFinite(value) && value > 0;

function validatePackages(input: QuoteInput, info: ModeInfo, issues: Issue[]): void {
	if (!input.packages.length) issues.push({ field: "packages", message: "Add at least one package line" });
	const max = info.maxPiece;
	input.packages.forEach((line, index) => {
		const at = (key: string) => `packages.${index}.${key}`;
		if (!Number.isInteger(line.qty) || line.qty < 1 || line.qty > 999) issues.push({ field: at("qty"), message: "Pieces must be a whole number from 1 to 999" });
		for (const key of ["length", "width", "height"] as const) {
			const value = line[key];
			if (!isPositive(value)) issues.push({ field: at(key), message: `Enter the ${key} in cm` });
			else if (max && value > max[key]) issues.push({ field: at(key), message: `${info.short} takes pieces up to ${formatNumber(max[key])} cm ${key === "length" ? "long" : key === "width" ? "wide" : "high"}` });
		}
		if (!isPositive(line.weight)) issues.push({ field: at("weight"), message: "Enter the weight of one piece in kg" });
		else if (max && line.weight > max.weight) issues.push({ field: at("weight"), message: `${info.short} takes pieces up to ${formatNumber(max.weight)} kg` });
	});
}

/** Prices a quote. Returns every issue so the form can show them next to the fields. */
export function estimate(input: QuoteInput): Estimate {
	const issues: Issue[] = [];
	const notes: string[] = [];
	const lines: Line[] = [];
	const origin = CITY_BY_ID[input.origin];
	const destination = CITY_BY_ID[input.destination];
	const mode = input.mode;
	const info = mode ? MODE_BY_KEY[mode] : undefined;
	const measures = measure(input.packages, mode);
	const empty: Estimate = {
		routeOk: false,
		ok: false,
		issues,
		notes,
		origin,
		destination,
		measures,
		lines,
		freight: 0,
		surcharges: 0,
		addonsTotal: 0,
		subtotal: 0,
		ppnBase: 0,
		ppn: 0,
		total: 0,
		transit: null,
		transitBasis: "",
	};

	if (!origin) issues.push({ field: "origin", message: "Choose where the cargo starts" });
	if (!destination) issues.push({ field: "destination", message: "Choose where the cargo goes" });
	if (origin && destination && origin.id === destination.id) issues.push({ field: "destination", message: "Origin and destination are the same city" });
	if (!mode || !info) issues.push({ field: "mode", message: "Choose a transport mode" });
	if (issues.length || !origin || !destination || !mode || !info) return empty;

	const avail = availability(origin.id, destination.id)[mode];
	if (!avail.ok) {
		issues.push({ field: "mode", message: avail.reason ?? "This mode does not run on this lane" });
		return empty;
	}

	const originHub = origin.hub;
	const destinationHub = destination.hub;
	const lane = info.family === "truck" ? undefined : findLane(originHub, destinationHub);
	const km = info.family === "truck" ? roadKm(origin, destination) : undefined;
	const crossesToBali = info.family === "truck" && (origin.island === "Bali") !== (destination.island === "Bali");
	const result: Estimate = { ...empty, routeOk: true, originHub, destinationHub, lane, roadKm: km };

	/* ---------- cargo validation ---------- */
	if (mode === "sea-lcl" || mode === "air" || mode === "truck-ltl") validatePackages(input, info, issues);
	const container = CONTAINERS.find((item) => item.id === input.container) ?? CONTAINERS[0]!;
	const truck = TRUCKS.find((item) => item.id === input.truck) ?? TRUCKS[0]!;
	if (mode === "sea-fcl") {
		if (!Number.isInteger(input.containerCount) || input.containerCount < 1 || input.containerCount > 50) {
			issues.push({ field: "containerCount", message: "Containers must be a whole number from 1 to 50" });
		}
		if (!isPositive(input.containerWeight)) issues.push({ field: "containerWeight", message: "Enter the cargo weight per container in kg" });
		else if (input.containerWeight > container.maxKg) {
			issues.push({ field: "containerWeight", message: `A ${container.label} takes up to ${formatNumber(container.maxKg)} kg of cargo` });
		}
	}
	if (mode === "truck-ftl") {
		if (!Number.isInteger(input.truckCount) || input.truckCount < 1 || input.truckCount > 20) {
			issues.push({ field: "truckCount", message: "Trucks must be a whole number from 1 to 20" });
		}
		if (!isPositive(input.truckWeight)) issues.push({ field: "truckWeight", message: "Enter the total cargo weight in kg" });
		else if (input.truckWeight > truck.maxKg * Math.max(1, input.truckCount)) {
			const needed = Math.ceil(input.truckWeight / truck.maxKg);
			issues.push({ field: "truckWeight", message: `${formatNumber(input.truckWeight)} kg needs at least ${needed} ${truck.label} trucks, or a bigger truck` });
		}
	}
	if (mode === "air" && measures.actualKg > 3000) issues.push({ field: "packages", message: "Over 3,000 kg by air goes to our charter desk. Call +62 21 0450 1100" });
	if (input.commodity.trim().length < 3) issues.push({ field: "commodity", message: "Describe the goods, for example \"packaged snacks in cartons\"" });
	if (input.dg) {
		const dgClass = DG_CLASSES.find((item) => item.id === input.dgClass);
		if (!dgClass) issues.push({ field: "dgClass", message: "Choose the UN hazard class from the MSDS" });
		else if (dgClass.blocked) issues.push({ field: "dgClass", message: `${dgClass.label.split(":")[0]} cargo is quoted by our project desk after a survey, not online` });
	}
	if (input.addons.insurance && !isPositive(input.declaredValue)) {
		issues.push({ field: "declaredValue", message: "Enter the declared value to price insurance" });
	}

	/* ---------- freight and surcharges ---------- */
	const add = (line: Line) => {
		if (line.amount > 0) lines.push({ ...line, amount: Math.round(line.amount) });
	};
	let base = 0;
	let transit: [number, number] = [0, 0];
	let transitBasis = "";

	if (mode === "sea-lcl" && lane) {
		const wm = measures.wm;
		base = wm * lane.lclPerWm;
		add({ id: "base", group: "freight", taxable: true, label: "Ocean freight, LCL", detail: `${formatNumber(wm, 2)} W/M × ${formatRupiah(lane.lclPerWm)}`, amount: base });
		add({ id: "baf", group: "surcharge", taxable: true, label: "Bunker adjustment (BAF)", detail: "9% of ocean freight", amount: base * 0.09 });
		add({ id: "cfs-o", group: "surcharge", taxable: true, label: `CFS handling, ${hub(originHub).port}`, detail: `${formatNumber(wm, 2)} W/M × Rp 95.000`, amount: wm * 95_000 });
		add({ id: "cfs-d", group: "surcharge", taxable: true, label: `CFS handling, ${hub(destinationHub).port}`, detail: `${formatNumber(wm, 2)} W/M × Rp 95.000`, amount: wm * 95_000 });
		add({ id: "doc", group: "surcharge", taxable: true, label: "Bill of lading and documents", detail: "Per shipment", amount: 150_000 });
		transit = [lane.seaDays[0] + 1, lane.seaDays[1] + 2];
		transitBasis = `${daysLabel(lane.seaDays)} port to port, plus CFS stuffing and devanning. ${lane.sailingsPerWeek} sailing${lane.sailingsPerWeek > 1 ? "s" : ""} a week${lane.via ? `, via ${hub(lane.via).city}` : ""}`;
		const fcl = lane.fcl20 + lane.fcl20 * 0.09 + 2 * 1_150_000 + 75_000 + 250_000;
		const lcl = base * 1.09 + wm * 190_000 + 150_000;
		if (measures.volumeCbm >= 12 || lcl > fcl * 0.85) {
			result.fclComparison = Math.round(fcl);
			notes.push(
				lcl >= fcl
					? `A 20' FCL container would cost about ${formatRupiah(fcl)} on this lane before add-ons, less than LCL. Switch to Sea FCL.`
					: `At this volume a 20' FCL container (about ${formatRupiah(fcl)} before add-ons) is close in price and avoids CFS handling.`,
			);
		}
	}

	if (mode === "sea-fcl" && lane) {
		const count = Math.max(1, Math.floor(input.containerCount || 1));
		const rate = roundTo(lane[container.rate] * container.factor, 1000);
		base = rate * count;
		add({ id: "base", group: "freight", taxable: true, label: `Ocean freight, ${container.label}`, detail: `${count} × ${formatRupiah(rate)}`, amount: base });
		add({ id: "baf", group: "surcharge", taxable: true, label: "Bunker adjustment (BAF)", detail: "9% of ocean freight", amount: base * 0.09 });
		add({ id: "thc-o", group: "surcharge", taxable: true, label: `Terminal handling, ${hub(originHub).port}`, detail: `${count} × ${formatRupiah(container.thc)}`, amount: count * container.thc });
		add({ id: "thc-d", group: "surcharge", taxable: true, label: `Terminal handling, ${hub(destinationHub).port}`, detail: `${count} × ${formatRupiah(container.thc)}`, amount: count * container.thc });
		add({ id: "seal", group: "surcharge", taxable: true, label: "Container seal", detail: `${count} × Rp 75.000`, amount: count * 75_000 });
		add({ id: "doc", group: "surcharge", taxable: true, label: "Bill of lading and documents", detail: "Per shipment", amount: 250_000 });
		transit = [lane.seaDays[0], lane.seaDays[1]];
		transitBasis = `${daysLabel(lane.seaDays)} port to port. ${lane.sailingsPerWeek} sailing${lane.sailingsPerWeek > 1 ? "s" : ""} a week${lane.via ? `, via ${hub(lane.via).city}` : ""}`;
	}

	if (mode === "air" && lane) {
		const kg = measures.chargeableKg;
		base = kg * lane.airPerKg;
		add({ id: "base", group: "freight", taxable: true, label: "Air freight", detail: `${formatNumber(kg, kg % 1 ? 1 : 0)} kg × ${formatRupiah(lane.airPerKg)}`, amount: base });
		add({ id: "fsc", group: "surcharge", taxable: true, label: "Fuel surcharge (FSC)", detail: `${formatNumber(kg, kg % 1 ? 1 : 0)} kg × Rp 2.400`, amount: kg * 2_400 });
		add({ id: "ra", group: "surcharge", taxable: true, label: "Regulated agent screening", detail: `${formatNumber(kg, kg % 1 ? 1 : 0)} kg × Rp 950`, amount: kg * 950 });
		add({ id: "awb", group: "surcharge", taxable: true, label: "Air waybill (SMU)", detail: "Per shipment", amount: 75_000 });
		transit = [lane.airDays[0], lane.airDays[1]];
		const freighter = input.packages.some((line) => line.weight > 150 || line.height > 160);
		if (freighter) {
			transit = [transit[0] + 1, transit[1] + 1];
			notes.push("Pieces over 150 kg or 160 cm high fly on freighter services, which adds a day.");
		}
		transitBasis = `${daysLabel(lane.airDays)} airport to airport, ${hub(originHub).airport} to ${hub(destinationHub).airport}${freighter ? ", freighter service" : ""}`;
	}

	if (mode === "truck-ltl" && km !== undefined) {
		const kg = measures.chargeableKg;
		const rate = roundTo(600 + 2.2 * km, 10);
		base = Math.max(250_000, kg * rate);
		add({ id: "base", group: "freight", taxable: true, label: "Road freight, LTL", detail: kg * rate < 250_000 ? "Minimum charge Rp 250.000" : `${formatNumber(kg)} kg × ${formatRupiah(rate)} (${formatNumber(km)} km)`, amount: base });
		add({ id: "fuel", group: "surcharge", taxable: true, label: "Fuel adjustment", detail: "8% of road freight", amount: base * 0.08 });
		add({ id: "handling", group: "surcharge", taxable: true, label: "Terminal handling, both ends", detail: `${formatNumber(kg)} kg × Rp 350`, amount: kg * 350 });
		add({ id: "doc", group: "surcharge", taxable: true, label: "Surat jalan and POD", detail: "Per shipment", amount: 50_000 });
		if (crossesToBali) add({ id: "ferry", group: "surcharge", taxable: true, label: "Ketapang to Gilimanuk ferry", detail: `${formatNumber(kg)} kg × Rp 250`, amount: kg * 250 });
		transit = truckDays(km, "truck-ltl");
		transitBasis = `${formatNumber(km)} km by road, door to door, including a consolidation day`;
		if (measures.actualKg > 5000) notes.push("Over 5,000 kg a full truck is usually cheaper. Try Truck FTL.");
	}

	if (mode === "truck-ftl" && km !== undefined) {
		const count = Math.max(1, Math.floor(input.truckCount || 1));
		const rate = roundTo(truck.base + truck.perKm * km, 1000);
		base = rate * count;
		add({ id: "base", group: "freight", taxable: true, label: `Road freight, ${truck.label}`, detail: `${count} × ${formatRupiah(rate)} (${formatNumber(km)} km)`, amount: base });
		add({ id: "fuel", group: "surcharge", taxable: true, label: "Fuel adjustment", detail: "7% of road freight", amount: base * 0.07 });
		add({ id: "toll", group: "surcharge", taxable: true, label: "Toll roads", detail: `${count} × ${formatNumber(km)} km × ${formatRupiah(truck.tollPerKm)}`, amount: count * km * truck.tollPerKm });
		add({ id: "doc", group: "surcharge", taxable: true, label: "Surat jalan and POD", detail: "Per shipment", amount: 75_000 });
		if (crossesToBali) add({ id: "ferry", group: "surcharge", taxable: true, label: "Ketapang to Gilimanuk ferry", detail: `${count} × ${formatRupiah(truck.ferry)}`, amount: count * truck.ferry });
		transit = truckDays(km, "truck-ftl");
		transitBasis = `${formatNumber(km)} km by road, door to door, one driver change on runs over 550 km`;
	}

	if (crossesToBali) transit = [transit[0] + 1, transit[1] + 1];

	if (input.dg && DG_CLASSES.find((item) => item.id === input.dgClass && !item.blocked)) {
		const pct = info.family === "air" ? 0.5 : info.family === "sea" ? 0.4 : 0.3;
		add({ id: "dg", group: "surcharge", taxable: true, label: `Dangerous goods, class ${input.dgClass}`, detail: `${pct * 100}% of freight`, amount: base * pct });
		add({ id: "dg-doc", group: "surcharge", taxable: true, label: "DG declaration and acceptance check", detail: "Per shipment", amount: info.family === "air" ? 450_000 : 350_000 });
		if (input.dgClass === "9" && mode === "air") notes.push("Lithium batteries by air need the UN38.3 test summary with the booking.");
	}

	/* ---------- add-ons ---------- */
	const door = info.family !== "truck";
	const kgBasis = mode === "sea-lcl" ? measures.wm * 1000 : measures.chargeableKg;
	const doorFee = (city: City, hubCode: HubCode) => {
		const distance = roadKm(city, hub(hubCode));
		if (mode === "sea-fcl") {
			const count = Math.max(1, Math.floor(input.containerCount || 1));
			return { amount: count * (1_400_000 + 12_000 * distance), detail: `${count} container${count > 1 ? "s" : ""}, ${formatNumber(distance)} km from the hub` };
		}
		return { amount: 350_000 + 3_500 * distance + 120 * kgBasis, detail: `${formatNumber(distance)} km from the hub, by weight` };
	};
	if (input.addons.pickup && door) {
		const fee = doorFee(origin, originHub);
		add({ id: "pickup", group: "addon", taxable: true, label: `Door pickup in ${origin.name}`, detail: fee.detail, amount: fee.amount });
		transit = [transit[0], transit[1] + 1];
	}
	if (input.addons.delivery && door) {
		const fee = doorFee(destination, destinationHub);
		add({ id: "delivery", group: "addon", taxable: true, label: `Door delivery in ${destination.name}`, detail: fee.detail, amount: fee.amount });
		transit = [transit[0], transit[1] + 1];
	}
	if (input.addons.packing) {
		if (mode === "sea-fcl") {
			const count = Math.max(1, Math.floor(input.containerCount || 1));
			add({ id: "packing", group: "addon", taxable: true, label: "Lashing and dunnage", detail: `${count} × Rp 600.000`, amount: count * 600_000 });
		} else if (mode === "truck-ftl") {
			const count = Math.max(1, Math.floor(input.truckCount || 1));
			add({ id: "packing", group: "addon", taxable: true, label: "Stretch wrap and corner protection", detail: `${count} × Rp 400.000`, amount: count * 400_000 });
		} else {
			const crate = measures.volumeCbm * 450_000;
			add({
				id: "packing",
				group: "addon",
				taxable: true,
				label: "Wooden crating",
				detail: crate < 250_000 ? "Minimum charge" : `${formatNumber(measures.volumeCbm, 2)} CBM × Rp 450.000`,
				amount: Math.max(250_000, crate),
			});
		}
	}
	if (input.addons.customs) add({ id: "customs", group: "addon", taxable: true, label: "Customs and permit handling", detail: "Bonded zone release, quarantine and port permits", amount: 1_250_000 });
	if (input.addons.insurance && isPositive(input.declaredValue)) {
		const premium = Math.max(INSURANCE_MIN, input.declaredValue * INSURANCE_RATE);
		add({ id: "insurance", group: "addon", taxable: false, label: "Cargo insurance", detail: premium === INSURANCE_MIN ? "Minimum premium" : `0.2% of ${formatRupiah(input.declaredValue)}`, amount: premium });
	}

	const sum = (group: Line["group"]) => lines.filter((line) => line.group === group).reduce((total, line) => total + line.amount, 0);
	result.freight = sum("freight");
	result.surcharges = sum("surcharge");
	result.addonsTotal = sum("addon");
	result.subtotal = result.freight + result.surcharges + result.addonsTotal;
	result.ppnBase = lines.filter((line) => line.taxable).reduce((total, line) => total + line.amount, 0);
	result.ppn = Math.round(result.ppnBase * PPN_RATE);
	result.total = result.subtotal + result.ppn;
	result.transit = transit;
	result.transitBasis = transitBasis;
	result.ok = issues.length === 0;
	return result;
}

/** Turns a weight and volume from the home page widget into standard pallets the quote tool can start from. */
export function palletsFrom(weightKg: number, volumeCbm: number): PackageLine {
	const footprint = 1.2 * 1.0;
	const count = Math.max(1, Math.ceil(volumeCbm / 1.8), Math.ceil(weightKg / 1000));
	const height = volumeCbm > 0 ? Math.min(200, Math.max(20, Math.round(((volumeCbm / count / footprint) * 100) / 5) * 5)) : 120;
	const weight = weightKg > 0 ? Math.round((weightKg / count) * 10) / 10 : 250;
	return { qty: count, length: 120, width: 100, height, weight };
}

/** A quote reference such as AQ-2612-48K7Q, readable over the phone (no 0, O, 1 or I). */
export function quoteReference(date = new Date()): string {
	const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
	let code = "";
	for (let index = 0; index < 5; index += 1) code += alphabet[Math.floor(Math.random() * alphabet.length)];
	const yymm = `${String(date.getFullYear()).slice(2)}${String(date.getMonth() + 1).padStart(2, "0")}`;
	return `AQ-${yymm}-${code}`;
}

export function emptyInput(): QuoteInput {
	return {
		origin: "",
		destination: "",
		mode: "",
		packages: [{ qty: 1, length: 0, width: 0, height: 0, weight: 0 }],
		container: "20gp",
		containerCount: 1,
		containerWeight: 0,
		truck: "cdd",
		truckCount: 1,
		truckWeight: 0,
		commodity: "",
		dg: false,
		dgClass: "",
		declaredValue: 0,
		addons: { insurance: false, packing: false, customs: false, pickup: false, delivery: false },
	};
}
