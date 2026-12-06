/**
 * Unit types, the stacking plan and prices for Arunika Residences. Every unit,
 * price and sales status is fictional and generated from fixed rules, so the
 * home page, unit finder, JSON-LD and llms.txt always agree.
 */

export type ViewKey = "skyline" | "mountain" | "lake" | "golf";
export type Status = "available" | "reserved" | "sold";
export type Side = "top" | "right" | "bottom" | "left";
export type TypeCode = "A" | "B" | "B2" | "C" | "PH";

export const VIEWS: Record<ViewKey, { label: string; note: string }> = {
	skyline: { label: "City skyline", note: "North towards the BSD business district and, on clear evenings, the lights of Jakarta" },
	mountain: { label: "Mount Salak", note: "South over low-rise Serpong to Mount Salak, clearest in the dry-season mornings" },
	lake: { label: "Lake park", note: "East over the 9 hectare lake park and its jogging loop" },
	golf: { label: "Golf greens", note: "West over the fairways of the neighbouring golf course" },
};

export interface Room {
	name: string;
	x: number;
	y: number;
	w: number;
	h: number;
	kind?: "wet" | "outdoor" | "service";
	/** Hide the dimension line on rooms too small to carry it. */
	compact?: boolean;
}

export interface UnitType {
	code: TypeCode;
	slug: string;
	name: string;
	label: string;
	bedrooms: number;
	bathrooms: number;
	/** Semi-gross area in m2, the figure quoted on the price list. */
	size: number;
	internal: number;
	balcony: number;
	width: number;
	depth: number;
	ceiling: number;
	pricePerM2: number;
	summary: string;
	features: string[];
	windows: Side[];
	rooms: Room[];
	photo: string;
	photoAlt: string;
	floorsLabel: string;
}

export const UNIT_TYPES: UnitType[] = [
	{
		code: "A",
		slug: "fajar-1-bedroom",
		name: "Fajar",
		label: "1 bedroom",
		bedrooms: 1,
		bathrooms: 1,
		size: 45,
		internal: 40,
		balcony: 5,
		width: 5,
		depth: 8,
		ceiling: 3,
		pricePerM2: 31_500_000,
		summary: "A one bedroom with a walk-in wardrobe and a living room that opens fully to the balcony. Two per floor, facing the skyline or Mount Salak.",
		features: ["Walk-in wardrobe between bedroom and bath", "Full-height sliding glass to a 5 m2 balcony", "Induction hob and built-in oven", "Washer-dryer space in the bathroom"],
		windows: ["bottom"],
		rooms: [
			{ name: "Bath", x: 0, y: 0, w: 1.8, h: 2.4, kind: "wet" },
			{ name: "Entry", x: 1.8, y: 0, w: 1.2, h: 2.4, kind: "service", compact: true },
			{ name: "Kitchen", x: 3, y: 0, w: 2, h: 2.4 },
			{ name: "Wardrobe", x: 0, y: 2.4, w: 2.6, h: 1.6, kind: "service" },
			{ name: "Bedroom", x: 0, y: 4, w: 2.6, h: 4 },
			{ name: "Living and dining", x: 2.6, y: 2.4, w: 2.4, h: 5.6 },
			{ name: "Balcony", x: 0, y: 8, w: 5, h: 1, kind: "outdoor" },
		],
		photo: "bedroom",
		photoAlt: "A calm bedroom with a teal bedspread, sheer curtains and a full-height window",
		floorsLabel: "Levels 5 to 24",
	},
	{
		code: "B",
		slug: "senja-2-bedroom",
		name: "Senja",
		label: "2 bedroom",
		bedrooms: 2,
		bathrooms: 2,
		size: 72,
		internal: 66.6,
		balcony: 5.4,
		width: 9,
		depth: 7.4,
		ceiling: 3,
		pricePerM2: 30_000_000,
		summary: "Two bedrooms either side of a bright living room, each with its own window to the view. The master has an ensuite; the second bath also serves guests.",
		features: ["Both bedrooms on the facade, none borrowing light", "Ensuite master with a walk-in shower", "Galley kitchen with a stone counter", "9 m wide frontage onto the balcony"],
		windows: ["bottom"],
		rooms: [
			{ name: "Entry", x: 0, y: 0, w: 1.6, h: 2.4, kind: "service", compact: true },
			{ name: "Bath", x: 1.6, y: 0, w: 1.8, h: 2.4, kind: "wet" },
			{ name: "Kitchen", x: 3.4, y: 0, w: 2.6, h: 2.4 },
			{ name: "Ensuite", x: 6, y: 0, w: 3, h: 2.4, kind: "wet" },
			{ name: "Bedroom 2", x: 0, y: 2.4, w: 2.8, h: 5 },
			{ name: "Living and dining", x: 2.8, y: 2.4, w: 3.2, h: 5 },
			{ name: "Master bedroom", x: 6, y: 2.4, w: 3, h: 5 },
			{ name: "Balcony", x: 0, y: 7.4, w: 9, h: 0.6, kind: "outdoor" },
		],
		photo: "living-chairs",
		photoAlt: "Two armchairs and a side table in front of floor-to-ceiling windows with a city skyline beyond",
		floorsLabel: "Levels 5 to 24",
	},
	{
		code: "B2",
		slug: "cakrawala-2-bedroom-corner",
		name: "Cakrawala",
		label: "2 bedroom corner",
		bedrooms: 2,
		bathrooms: 2,
		size: 84,
		internal: 76.8,
		balcony: 7.2,
		width: 9.6,
		depth: 8,
		ceiling: 3,
		pricePerM2: 31_000_000,
		summary: "The corner two bedroom: glass on two sides, a wider living room and a master suite that wraps the corner for a second view.",
		features: ["Dual aspect master suite on the corner", "Living room 3.6 m wide with a 7 m2 balcony", "Ensuite with a double vanity", "Kitchen with space for a breakfast bar"],
		windows: ["bottom", "left"],
		rooms: [
			{ name: "Ensuite", x: 0, y: 0, w: 3, h: 2.4, kind: "wet" },
			{ name: "Kitchen", x: 3, y: 0, w: 2.9, h: 2.4 },
			{ name: "Bath", x: 5.9, y: 0, w: 1.9, h: 2.4, kind: "wet" },
			{ name: "Entry", x: 7.8, y: 0, w: 1.8, h: 2.4, kind: "service", compact: true },
			{ name: "Master bedroom", x: 0, y: 2.4, w: 3, h: 5.6 },
			{ name: "Living and dining", x: 3, y: 2.4, w: 3.6, h: 5.6 },
			{ name: "Bedroom 2", x: 6.6, y: 2.4, w: 3, h: 5.6 },
			{ name: "Balcony", x: 0, y: 8, w: 9.6, h: 0.75, kind: "outdoor" },
		],
		photo: "living-warm",
		photoAlt: "A living room with a long beige sofa, a rust armchair, a timber coffee table and a wide window",
		floorsLabel: "Levels 5 to 24",
	},
	{
		code: "C",
		slug: "lazuardi-3-bedroom",
		name: "Lazuardi",
		label: "3 bedroom corner",
		bedrooms: 3,
		bathrooms: 3,
		size: 118,
		internal: 108,
		balcony: 10,
		width: 12,
		depth: 9,
		ceiling: 3,
		pricePerM2: 31_500_000,
		summary: "A family corner residence with a 38 m2 living and dining room, a utility room with its own entrance and two children's bedrooms sharing the side facade.",
		features: ["Living and dining of 38 m2 with a 12 m wide balcony", "Utility room and service bath off the kitchen", "Master suite with ensuite and dressing wall", "Bedrooms 2 and 3 on the side facade"],
		windows: ["bottom", "right"],
		rooms: [
			{ name: "Ensuite", x: 0, y: 0, w: 3, h: 2.6, kind: "wet" },
			{ name: "Utility", x: 3, y: 0, w: 2, h: 2.6, kind: "service" },
			{ name: "Kitchen", x: 5, y: 0, w: 3.2, h: 2.6 },
			{ name: "Entry", x: 8.2, y: 0, w: 1.8, h: 2.6, kind: "service", compact: true },
			{ name: "Bath", x: 10, y: 0, w: 2, h: 2.6, kind: "wet" },
			{ name: "Master bedroom", x: 0, y: 2.6, w: 3, h: 6.4 },
			{ name: "Living and dining", x: 3, y: 2.6, w: 6, h: 6.4 },
			{ name: "Bedroom 2", x: 9, y: 2.6, w: 3, h: 3.2 },
			{ name: "Bedroom 3", x: 9, y: 5.8, w: 3, h: 3.2 },
			{ name: "Balcony", x: 0, y: 9, w: 12, h: 0.85, kind: "outdoor" },
		],
		photo: "kitchen",
		photoAlt: "An open kitchen with a grey marble island, a steel hood and glass pendant lights",
		floorsLabel: "Levels 5 to 24",
	},
	{
		code: "PH",
		slug: "langit-penthouse",
		name: "Langit",
		label: "Penthouse",
		bedrooms: 3,
		bathrooms: 4,
		size: 236,
		internal: 216,
		balcony: 20,
		width: 16,
		depth: 13.5,
		ceiling: 3.6,
		pricePerM2: 39_000_000,
		summary: "Two penthouses on each of the top two levels, reached by a private lift lobby. Glass on three sides, 3.6 m ceilings and a 20 m2 terrace along the facade.",
		features: ["Private lift lobby and service entrance", "3.6 m ceilings and glass on three sides", "Master suite with a walk-in wardrobe", "20 m2 terrace and three allocated parking bays"],
		windows: ["bottom", "left", "right"],
		rooms: [
			{ name: "Lift lobby", x: 0, y: 0, w: 2.6, h: 3, kind: "service" },
			{ name: "Powder", x: 2.6, y: 0, w: 1.6, h: 3, kind: "wet", compact: true },
			{ name: "Kitchen", x: 4.2, y: 0, w: 4.4, h: 3 },
			{ name: "Service and utility", x: 8.6, y: 0, w: 2.6, h: 3, kind: "service" },
			{ name: "Ensuite", x: 11.2, y: 0, w: 4.8, h: 3, kind: "wet" },
			{ name: "Bedroom 2", x: 0, y: 3, w: 3.8, h: 4 },
			{ name: "Bath", x: 0, y: 7, w: 3.8, h: 2.2, kind: "wet" },
			{ name: "Bedroom 3", x: 0, y: 9.2, w: 3.8, h: 4.3 },
			{ name: "Dining", x: 3.8, y: 3, w: 7.4, h: 4 },
			{ name: "Living", x: 3.8, y: 7, w: 7.4, h: 6.5 },
			{ name: "Walk-in wardrobe", x: 11.2, y: 3, w: 4.8, h: 2.6, kind: "service" },
			{ name: "Master bedroom", x: 11.2, y: 5.6, w: 4.8, h: 7.9 },
			{ name: "Terrace", x: 0, y: 13.5, w: 16, h: 1.25, kind: "outdoor" },
		],
		photo: "penthouse-lounge",
		photoAlt: "A double-height lounge with velvet armchairs, a glass chandelier and a wall of windows onto towers",
		floorsLabel: "Levels 25 and 26",
	},
];

export const TYPE_BY_CODE = Object.fromEntries(UNIT_TYPES.map((type) => [type.code, type])) as Record<TypeCode, UnitType>;

/* ---------- the floor plate ---------- */

export interface Position {
	pos: string;
	type: TypeCode;
	facing: "North" | "South";
	corner: boolean;
	views: ViewKey[];
}

/** Typical levels 5 to 24: four residences face north, four face south. */
export const TYPICAL_POSITIONS: Position[] = [
	{ pos: "01", type: "C", facing: "North", corner: true, views: ["skyline", "golf"] },
	{ pos: "02", type: "A", facing: "North", corner: false, views: ["skyline"] },
	{ pos: "03", type: "B", facing: "North", corner: false, views: ["skyline"] },
	{ pos: "04", type: "B2", facing: "North", corner: true, views: ["skyline", "lake"] },
	{ pos: "05", type: "C", facing: "South", corner: true, views: ["mountain", "lake"] },
	{ pos: "06", type: "A", facing: "South", corner: false, views: ["mountain"] },
	{ pos: "07", type: "B", facing: "South", corner: false, views: ["mountain"] },
	{ pos: "08", type: "B2", facing: "South", corner: true, views: ["mountain", "golf"] },
];

/** Penthouse levels 25 and 26: one residence on each side of the core. */
export const PENTHOUSE_POSITIONS: Position[] = [
	{ pos: "01", type: "PH", facing: "North", corner: true, views: ["skyline", "golf", "mountain"] },
	{ pos: "02", type: "PH", facing: "South", corner: true, views: ["mountain", "lake", "skyline"] },
];

export const FIRST_RESIDENTIAL_FLOOR = 5;
export const TOP_FLOOR = 26;
export const PODIUM = [
	{ level: "1", use: "Arrival lobby, drop-off, concierge and parcel room" },
	{ level: "2 and 3", use: "Residents' parking, 24 EV charging bays and bicycle store" },
	{ level: "4", use: "Facilities deck: 25 m lap pool, gym, library lounge, children's room and garden" },
];

export interface Unit {
	id: string;
	label: string;
	floor: number;
	pos: string;
	type: TypeCode;
	facing: "North" | "South";
	corner: boolean;
	views: ViewKey[];
	size: number;
	bedrooms: number;
	price: number;
	status: Status;
}

/** Small deterministic generator so the sales status never changes between builds. */
function mulberry32(seed: number) {
	let state = seed;
	return () => {
		state |= 0;
		state = (state + 0x6d2b79f5) | 0;
		let t = Math.imul(state ^ (state >>> 15), 1 | state);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

function priceFor(type: UnitType, floor: number, position: Position): number {
	const floorFactor = 1 + 0.0105 * (floor - FIRST_RESIDENTIAL_FLOOR);
	const viewFactor = position.facing === "North" ? 1.03 : 1;
	const raw = type.size * type.pricePerM2 * floorFactor * viewFactor;
	return Math.round(raw / 5_000_000) * 5_000_000;
}

const PENTHOUSE_STATUS: Record<string, Status> = { "2501": "sold", "2502": "reserved", "2601": "available", "2602": "available" };

function buildUnits(): Unit[] {
	const random = mulberry32(20261206);
	const units: Unit[] = [];
	for (let floor = TOP_FLOOR; floor >= FIRST_RESIDENTIAL_FLOOR; floor -= 1) {
		const positions = floor >= 25 ? PENTHOUSE_POSITIONS : TYPICAL_POSITIONS;
		for (const position of positions) {
			const type = TYPE_BY_CODE[position.type];
			const id = `${floor}${position.pos}`;
			let status: Status;
			if (type.code === "PH") {
				status = PENTHOUSE_STATUS[id] ?? "available";
			} else {
				const roll = random();
				/* Skyline-facing and lower-priced homes sold first in the launch phase. */
				const soldShare = 0.36 + (position.facing === "North" ? 0.1 : 0) + (type.code === "A" ? 0.08 : 0) - (floor > 20 ? 0.08 : 0);
				status = roll < soldShare ? "sold" : roll < soldShare + 0.13 ? "reserved" : "available";
			}
			units.push({
				id,
				label: `${floor}.${position.pos}`,
				floor,
				pos: position.pos,
				type: type.code,
				facing: position.facing,
				corner: position.corner,
				views: position.views,
				size: type.size,
				bedrooms: type.bedrooms,
				price: priceFor(type, floor, position),
				status,
			});
		}
	}
	return units;
}

export const UNITS: Unit[] = buildUnits();

export const FLOORS: number[] = Array.from({ length: TOP_FLOOR - FIRST_RESIDENTIAL_FLOOR + 1 }, (_, index) => TOP_FLOOR - index);

export function unitsOnFloor(floor: number): Unit[] {
	return UNITS.filter((unit) => unit.floor === floor);
}

export function priceFrom(code: TypeCode): number {
	return Math.min(...UNITS.filter((unit) => unit.type === code).map((unit) => unit.price));
}

export function priceTo(code: TypeCode): number {
	return Math.max(...UNITS.filter((unit) => unit.type === code).map((unit) => unit.price));
}

export function countByStatus(units: readonly Unit[] = UNITS): Record<Status, number> {
	const counts: Record<Status, number> = { available: 0, reserved: 0, sold: 0 };
	for (const unit of units) counts[unit.status] += 1;
	return counts;
}

export function typeCount(code: TypeCode): number {
	return UNITS.filter((unit) => unit.type === code).length;
}

export function viewsLabel(views: readonly ViewKey[]): string {
	const labels = views.map((view) => VIEWS[view].label);
	return labels.length > 1 ? `${labels.slice(0, -1).join(", ")} and ${labels.at(-1)}` : labels[0];
}

export const STATUS_LABEL: Record<Status, string> = { available: "Available", reserved: "Reserved", sold: "Sold" };

/** Compact rupiah for tight spaces: Rp 1,42 M for miliar, Rp 950 jt for juta. */
export function shortRupiah(value: number): string {
	if (value >= 1_000_000_000) {
		return `Rp ${(value / 1_000_000_000).toLocaleString("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} M`;
	}
	return `Rp ${Math.round(value / 1_000_000).toLocaleString("id-ID")} jt`;
}
